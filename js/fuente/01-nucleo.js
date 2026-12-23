/* ========================================================================================== */
/* Núcleo: ayudantes, números, preferencias, iconos, foco y avisos por voz                       */
/* ========================================================================================== */
const O = (window.Obsidiana = window.Obsidiana || {});
O.version = "2.0.0";
O.config = O.config || {};

const doc = document;
const raiz = doc.documentElement;

const $ = (sel, ctx = doc) => ctx.querySelector(sel);
const $$ = (sel, ctx = doc) => Array.from(ctx.querySelectorAll(sel));
const elemento = (x) => (typeof x === "string" ? doc.getElementById(x) || $(x) : x);
/** accion: { texto, hacer }, igual en un aviso, un proceso y la campana. alHacer y alPulsar son los nombres de antes. */
const loQueHace = (accion) => accion?.hacer || accion?.alHacer || accion?.alPulsar;
const limitar = (v, min, max) => Math.min(Math.max(v, min), max);

function crear(etiqueta, clase, html) {
  const e = doc.createElement(etiqueta);
  if (clase) e.className = clase;
  if (html != null) e.innerHTML = html;
  return e;
}

let contadorId = 0;
const uid = (prefijo = "ob") => `${prefijo}-${(++contadorId).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
function asegurarId(el, prefijo) {
  if (!el.id) el.id = uid(prefijo);
  return el.id;
}

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapar = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ESCAPES[c]);

/** Texto sin mayúsculas ni tildes, para buscar como en las listas. */
const normalizar = (t) =>
  String(t ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Lanza "ob:nombre" en un elemento. Con `cancelable`, quien escucha puede impedir la acción. */
function emitir(el, nombre, detail, cancelable = false) {
  const ev = new CustomEvent(`ob:${nombre}`, { bubbles: true, cancelable, detail });
  el.dispatchEvent(ev);
  return ev;
}

/* --- Movimiento ---------------------------------------------------------------------------- */
const consultaReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
/** Manda lo que diga la herramienta (data-movimiento="reducido" o "pleno"). Si no dice nada, el equipo. */
const reducido = () => (raiz.getAttribute("data-movimiento") || (consultaReducido.matches ? "reducido" : "pleno")) === "reducido";
const visible = (el) => !!(el && el.getClientRects && el.getClientRects().length);
const reflujo = (el) => el.offsetWidth;

/* Píxeles del monitor. En Windows lo normal es 125 o 150 %: una pieza que cae en medio píxel reparte su
   canto de luz entre dos y se ve apagada. Lo que se coloca por código se redondea con esto. */
const pixel = (v) => Math.round(v * devicePixelRatio) / devicePixelRatio;
/** Corre `fn` cuando la ventana pasa a un monitor con otra escala o cambia el zoom. */
function alCambiarEscala(fn) {
  matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener("change", () => (fn(), alCambiarEscala(fn)), { once: true });
}

/** Vuelve a reproducir la animación CSS de un elemento. */
function reanimar(el) {
  if (!el) return;
  el.style.animation = "none";
  reflujo(el);
  el.style.animation = "";
}
/* Los tiempos y las curvas se leen una vez: leer un token en medio de un cambio obliga al navegador a
   calcular el estilo de la página entera en ese instante. Se olvidan si cambia el tema, la marca o la densidad */
let leidos = {};
const leerToken = (token) => (leidos[token] ??= getComputedStyle(raiz).getPropertyValue(token).trim());
const olvidarTokens = () => (leidos = {});
/** Una duración de los tokens, en milisegundos: tiempo("--t-vista", 240). */
function tiempo(token, respaldo = 0) {
  const v = leerToken(token);
  const n = parseFloat(v);
  if (!isFinite(n)) return respaldo;
  return /ms$/.test(v) ? n : n * 1000;
}
/** Una curva de los tokens (incluidas las de linear()). */
const curva = (token) => leerToken(token) || "cubic-bezier(0.16, 1, 0.3, 1)";
function animar(el, fotogramas, opciones) {
  if (!el.animate) return null;
  try {
    return el.animate(fotogramas, opciones);
  } catch {
    try {
      return el.animate(fotogramas, { ...opciones, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    } catch {
      return null;
    }
  }
}
const cuadro = () => new Promise(requestAnimationFrame);
/** Cada cuánto dibuja este equipo en reposo, en ms: 16,7 a 60 Hz; 33 si el navegador ahorra batería. */
async function ritmo() {
  const saltos = [];
  let antes = await cuadro();
  for (let i = 0; i < 40; i++) {
    const t = await cuadro();
    saltos.push(t - antes);
    antes = t;
  }
  return saltos.sort((a, b) => a - b)[20];
}
/** Cuenta los cuadros que se pierden mientras corre `hacer`. Devuelve { cuadros, perdidos, peor, saltos }. */
async function medir(hacer, periodo) {
  const cada = periodo || (await ritmo());
  const saltos = [];
  let vivo = true;
  let antes = await cuadro();
  requestAnimationFrame(function tic(t) {
    saltos.push(t - antes);
    antes = t;
    if (vivo) requestAnimationFrame(tic);
  });
  await hacer();
  vivo = false;
  const cuadros = saltos.reduce((s, d) => s + Math.max(1, Math.round(d / cada)), 0);
  return { cuadros, perdidos: cuadros - saltos.length, peor: Math.round(Math.max(0, ...saltos)), saltos };
}
O.movimiento = {
  reducido,
  tiempo,
  /** Reordena: cada elemento va de su sitio viejo al nuevo. deslizar(elementos, () => cambiar) */
  deslizar: (elementos, cambio) => flip(elementos, cambio),
  /** Una cara lisa va de un rectángulo a otro. viajar(de, a, { cara, llega, radio, retraso, duracion }) */
  viajar: (de, a, op) => viajar(de, a, op),
  /** La misma cosa en otra vista: lo que tenga el mismo data-id se convierte en lo otro. await mudar(desde, hacia, () => cambiar) */
  mudar: (desde, hacia, cambio) => mudar(desde, hacia, cambio),
  ritmo,
  medir
};

/* --- Preferencias guardadas ------------------------------------------------------------------ */
const almacen = {
  leer(clave) {
    try {
      return localStorage.getItem(clave);
    } catch {
      return null;
    }
  },
  guardar(clave, valor) {
    try {
      localStorage.setItem(clave, valor);
    } catch {
      /* almacenamiento bloqueado: la preferencia vive solo en esta sesión */
    }
  }
};

/* --- Números ----------------------------------------------------------------------------------- */
const LOCALE = raiz.getAttribute("data-locale") || "es-CO";
const formatos = {};
/** Los decimales se fijan siempre: cada navegador usa un valor por defecto distinto. */
function formatear(valor, decimales = -1) {
  const f = (formatos[decimales] ??= new Intl.NumberFormat(
    LOCALE,
    decimales < 0
      ? { minimumFractionDigits: 0, maximumFractionDigits: 2 }
      : { minimumFractionDigits: decimales, maximumFractionDigits: decimales }
  ));
  return f.format(valor).replace(/^-/, "−");
}
/** Lee un número escrito en formato colombiano ("1.234,5") o internacional ("1234.5"). */
function leerNumero(texto) {
  let t = String(texto ?? "").replace(/[−–]/g, "-").replace(/[^\d,.\-]/g, "");
  if (t === "" || t === "-") return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if ((t.match(/\./g) || []).length > 1 || /^-?\d{1,3}\.\d{3}$/.test(t)) t = t.replace(/\./g, "");
  const n = Number(t);
  return isFinite(n) ? n : null;
}

/** Una cuenta escrita en un campo: «1200+300», «12.480 + 19 %», «3 x 40». Da null si no es una cuenta. */
function calcular(texto) {
  const t = String(texto ?? "").trim().replace(/^=/, "").replace(/[×x]/gi, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/\s/g, "");
  const piezas = t.match(/\d[\d.,]*|[-+*/()%]/g);
  if (!piezas || piezas.join("") !== t || !/[\d%)][-+*/]/.test(t)) return null;
  let i = 0;
  const atomo = () => {
    if (piezas[i] === "-") return i++, { v: -atomo().v };
    if (piezas[i] === "(") {
      i++;
      const v = suma();
      if (piezas[i++] !== ")") throw 0;
      return { v };
    }
    const v = leerNumero(piezas[i++]);
    if (v == null) throw 0;
    return piezas[i] === "%" ? (i++, { v: v / 100, pct: true }) : { v };
  };
  const producto = () => {
    let a = atomo();
    while (piezas[i] === "*" || piezas[i] === "/") a = piezas[i++] === "*" ? { v: a.v * atomo().v } : { v: a.v / atomo().v };
    return a;
  };
  const suma = () => {
    let a = producto().v;
    while (piezas[i] === "+" || piezas[i] === "-") {
      const signo = piezas[i++] === "+" ? 1 : -1;
      const b = producto();
      a += signo * (b.pct ? a * b.v : b.v); // «12.480 + 19 %» suma el 19 % de lo que va
    }
    return a;
  };
  try {
    const r = suma();
    return i === piezas.length && isFinite(r) ? Math.round(r * 1e6) / 1e6 : null;
  } catch {
    return null;
  }
}

/* --- Teclas: en un Mac, Ctrl se lee ⌘ --------------------------------------------------------- */
const esMac = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform || navigator.platform || "");
const TECLAS_MAC = { Ctrl: "⌘", Alt: "⌥", Mayús: "⇧" };
const tecla = (t) => (esMac && TECLAS_MAC[t]) || t;
// Los símbolos (⌘, ⇧, flechas) no están en la letra de código: van con la del sistema y un punto más grandes
const esSimbolo = (t) => t.length === 1 && !/[\p{L}\p{N}]/u.test(t);
const htmlTeclas = (lista) =>
  `<span class="ob-teclas">${lista
    .map(tecla)
    .map((t) => `<kbd class="ob-tecla ob-tecla--sm"${esSimbolo(t) ? " data-simbolo" : ""}>${escapar(t)}</kbd>`)
    .join("")}</span>`;
function iniciarTecla(el) {
  const teclas = el.textContent.trim().split(/\s+/).map(tecla);
  el.textContent = teclas.join(esMac ? "" : " ");
  el.toggleAttribute("data-simbolo", teclas.length === 1 && esSimbolo(teclas[0]));
}
O.tecla = tecla;

/* --- Iconos internos: mismo trazo que el juego del sistema, por si iconos.js no está ---------- */
const TRAZOS = {
  "chevron-abajo": '<path d="M7.5 10 12 14.5 16.5 10"/>',
  "chevron-arriba": '<path d="M7.5 14 12 9.5l4.5 4.5"/>',
  "chevron-izquierda": '<path d="M14 7.5 9.5 12 14 16.5"/>',
  "chevron-derecha": '<path d="M10 7.5 14.5 12 10 16.5"/>',
  check: '<path d="M5 12.5 10 17.5 19 7"/>',
  cerrar: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  menos: '<path d="M5 12h14"/>',
  mas: '<path d="M12 5.5v13M5.5 12h13"/>',
  menu: '<path d="M4 7.5h16M4 12h16M4 16.5h10"/>',
  "mas-opciones": '<g fill="currentColor" stroke="none"><circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/></g>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  flechas: '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  exito: '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12"/><path d="m8.25 12.25 2.5 2.5 5-5.25"/>',
  error: '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12"/><path d="m9.25 9.25 5.5 5.5M14.75 9.25l-5.5 5.5"/>',
  alerta: '<path d="M10.27 4.5a2 2 0 0 1 3.46 0l7.02 12.05A2 2 0 0 1 19.02 19.5H4.98a2 2 0 0 1-1.73-2.95Z" fill="currentColor" fill-opacity="0.12"/><path d="M12 9.5v4"/><path d="M12 16.5h.01" stroke-width="2"/>',
  info: '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12"/><path d="M12 11v5"/><path d="M12 7.75h.01" stroke-width="2"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  "flecha-arriba": '<path d="M12 19V5M6.5 10.5 12 5l5.5 5.5" stroke-width="1.9"/>',
  documento: '<path d="M7 3.5h7l4.5 4.5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z"/><path d="M14 3.5V8h4.5M9 13h6M9 16.5h4"/>',
  tabla: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M3.5 10h17M9.5 10v9"/>',
  sol: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v1.8M12 19.2V21M3 12h1.8M19.2 12H21M5.6 5.6l1.3 1.3M17.1 17.1l1.3 1.3M5.6 18.4l1.3-1.3M17.1 6.9l1.3-1.3"/>',
  luna: '<path d="M19.5 14.6A7.5 7.5 0 0 1 9.4 4.5a7.5 7.5 0 1 0 10.1 10.1Z"/>',
  lateral: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>'
};
const iconoInterno = (nombre, tamano = 16) =>
  `<svg viewBox="0 0 24 24" width="${tamano}" height="${tamano}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${TRAZOS[nombre] || TRAZOS.info}</svg>`;
const iconoPublico = (nombre, op) => iconoInterno(nombre, op?.tamano);
/** SVG de un icono: el del juego del sistema si está cargado; si no, el interno. */
function icono(nombre, tamano = 16) {
  return O.iconos?.[nombre] ? O.icono(nombre, { tamano }) : iconoInterno(nombre, tamano);
}
// iconos.js sustituye esta función al cargar.
if (typeof O.icono !== "function") O.icono = iconoPublico;

/* --- Foco ------------------------------------------------------------------------------------- */
const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"], summary';
const enfocables = (ctx) => $$(ENFOCABLES, ctx).filter((el) => visible(el) && !el.closest("[inert], [hidden]") && el.tabIndex >= 0);
function enfocar(el) {
  if (el) el.focus({ preventScroll: true });
}
const conFocoVisible = (el) => {
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
};
/** Mueve el foco dentro de una lista con las flechas. Devuelve el elemento de destino o null. */
function destinoFlechas(e, lista, { vertical = true, horizontal = false, ciclo = true } = {}) {
  const i = lista.indexOf(doc.activeElement);
  const n = lista.length;
  if (!n) return null;
  const mover = (d) => (ciclo ? lista[(i + d + n) % n] : lista[limitar(i + d, 0, n - 1)]);
  if ((vertical && e.key === "ArrowDown") || (horizontal && e.key === "ArrowRight")) return mover(1);
  if ((vertical && e.key === "ArrowUp") || (horizontal && e.key === "ArrowLeft")) return i < 0 ? lista[n - 1] : mover(-1);
  if (e.key === "Home") return lista[0];
  if (e.key === "End") return lista[n - 1];
  return null;
}

/* Documento inerte detrás de una capa modal (se apilan) */
const pilaInerte = [];
function inertizarFuera(conservar) {
  const cambiados = Array.from(doc.body.children).filter(
    (h) => !conservar.includes(h) && !h.matches(".ob-avisos, .ob-pista, .ob-procesos, .ob-voz, script, style, [inert]")
  );
  cambiados.forEach((h) => h.setAttribute("inert", ""));
  pilaInerte.push(cambiados);
  luz.invalidar();
}
function restaurarInerte() {
  (pilaInerte.pop() || []).forEach((h) => h.removeAttribute("inert"));
  luz.invalidar();
}

/* --- Avisos por voz: lo que se ve cambiar también se oye con un lector de pantalla ----------- */
let voz = null;
function anunciar(texto) {
  if (!voz) {
    voz = crear("div", "ob-voz ob-solo-lector");
    voz.setAttribute("role", "status");
    voz.setAttribute("aria-live", "assertive");
    doc.body.appendChild(voz);
  }
  voz.textContent = "";
  setTimeout(() => (voz.textContent = texto), 30);
}
O.anunciar = anunciar;
