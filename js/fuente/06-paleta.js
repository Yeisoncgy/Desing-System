/* ========================================================================================== */
/* Paleta de comandos (Ctrl K, ⌘ K)                                                              */
/* ========================================================================================== */
const CLAVE_RECIENTES = "obsidiana:recientes";
const MAX_POR_GRUPO = 8;
let paleta = null;
let paletaVelo = null;
let paletaAbierta = false;
let paletaDisparador = null;
let paletaGrupos = [];
let paletaActivo = 0;
let paletaVisibles = [];

const leerRecientes = () => {
  try {
    return JSON.parse(almacen.leer(CLAVE_RECIENTES) || "[]");
  } catch {
    return [];
  }
};
const claveDe = (g, el) => `${g.titulo}›${el.id || el.titulo}`;

/*
 * Búsqueda que perdona: primero el texto seguido; si no está, las letras en orden aunque haya otras
 * en medio, siempre que cada salto caiga al empezar una palabra o siga una racha. Así «pedalt»
 * encuentra «Pedidos de Altamira» y no cualquier frase larga que tenga esas letras regadas.
 * Devuelve { puntos, tramos: [[inicio, fin], …] } sobre el título, o null.
 */
function coincidencia(titulo, termino, extra = "") {
  const t = normalizar(titulo);
  if (!termino) return { puntos: 0, tramos: [] };
  const seguido = t.indexOf(termino);
  if (seguido >= 0) {
    const alInicio = seguido === 0 ? 40 : t[seguido - 1] === " " ? 20 : 0;
    return { puntos: 100 + alInicio - Math.min(20, t.length / 6), tramos: [[seguido, seguido + termino.length]] };
  }
  const letras = termino.replace(/\s/g, "");
  const tramos = [];
  let i = 0;
  let desde = 0;
  while (i < letras.length) {
    let mejor = null;
    // La racha más larga que empieza en la frontera de una palabra (o justo donde íbamos)
    for (let p = desde; p < t.length; p++) {
      if (t[p] !== letras[i] || (p > 0 && t[p - 1] !== " " && p !== desde)) continue;
      let n = 1;
      while (i + n < letras.length && t[p + n] === letras[i + n]) n++;
      if (!mejor || n > mejor[1]) mejor = [p, n];
    }
    if (!mejor) break;
    tramos.push([mejor[0], mejor[0] + mejor[1]]);
    desde = mejor[0] + mejor[1];
    i += mejor[1];
  }
  if (i === letras.length && letras.length > 1) return { puntos: 70 - tramos.length * 8, tramos };
  if (extra && normalizar(extra).includes(termino)) return { puntos: 20, tramos: [] };
  return null;
}
function resaltar(titulo, tramos) {
  // normalizar conserva la longitud en el texto latino habitual; si no, se deja sin resaltar
  if (!tramos.length || normalizar(titulo).length !== titulo.length) return escapar(titulo);
  let html = "";
  let fin = 0;
  tramos.forEach(([a, b]) => {
    html += `${escapar(titulo.slice(fin, a))}<mark>${escapar(titulo.slice(a, b))}</mark>`;
    fin = b;
  });
  return html + escapar(titulo.slice(fin));
}

function gruposPorDefecto() {
  // Primero el menú que se está viendo; un destino que sale en dos menús cuenta una vez
  const destinos = new Map();
  $$(".ob-lateral__enlace[href]")
    .sort((a, b) => visible(b) - visible(a))
    .forEach((a) => destinos.has(a.getAttribute("href")) || destinos.set(a.getAttribute("href"), a));
  const ir = [...destinos.values()].map((a) => {
    const ic = $(".ob-lateral__icono svg, svg", a);
    return {
      titulo: ($(".ob-lateral__texto", a) || a).textContent.trim(),
      iconoHtml: ic ? ic.outerHTML : "",
      claves: a.getAttribute("data-claves") || "",
      detalle: icono("flecha", 14),
      alElegir: () => a.click()
    };
  });
  const claro = temaActual() === "claro";
  const acciones = [
    { id: "tema", titulo: claro ? "Cambiar a tema oscuro" : "Cambiar a tema claro", icono: claro ? "luna" : "sol", claves: "tema apariencia modo claro oscuro", encima: true, alElegir: O.tema.alternar }
  ];
  if (appRaiz()) {
    acciones.push({
      id: "lateral",
      titulo: estaPlegada() ? "Desplegar barra lateral" : "Plegar barra lateral",
      icono: "lateral",
      claves: "barra lateral menú navegación",
      atajo: ["Ctrl", "B"],
      alElegir: O.lateral.alternar
    });
  }
  const grupos = [];
  if (ir.length) grupos.push({ titulo: "Ir a", elementos: ir, fijo: true });
  grupos.push({ titulo: "Acciones", elementos: acciones, fijo: true });
  return grupos;
}

/** Lo que se puede hacer justo aquí: con lo elegido y con los botones de la cabecera de la página. */
function gruposDeAqui() {
  const deBoton = (b) => ({
    id: `aqui-${nombreDe(b)}`,
    titulo: nombreDe(b),
    iconoHtml: $("svg", b)?.outerHTML || "",
    atajo: b.getAttribute("data-ob-atajo")?.split(/\s+/),
    alElegir: () => b.click() // el botón de verdad: así lo que nazca sale de su sitio
  });
  const principal = (x) => x.classList.contains("ob-boton--primario");
  const botones = (caja, sel) => $$(sel, caja).filter((x) => visible(x) && !x.disabled && nombreDe(x)).sort((x, y) => principal(y) - principal(x)).map(deBoton);
  const lote = $$(".ob-lote:not([hidden])").filter(visible).pop();
  const cabeza = $$(".ob-pagina__acciones").filter(visible).pop();
  return [
    lote && { titulo: `Con ${$(".ob-lote__cuenta", lote)?.textContent.trim().toLowerCase() || "lo elegido"}`, elementos: botones(lote, ".ob-boton:not([data-ob-lote-soltar])"), fijo: true },
    cabeza && { titulo: "En esta pantalla", elementos: botones(cabeza, ".ob-boton"), fijo: true }
  ].filter((g) => g?.elementos.length);
}

function construirPaleta() {
  if (paleta) return;
  paletaVelo = crear("div", "ob-velo ob-velo--paleta");
  paletaVelo.hidden = true;
  paletaVelo.setAttribute("aria-hidden", "true");
  paletaVelo.addEventListener("pointerdown", cerrarPaleta);
  paleta = crear("div", "ob-paleta");
  paleta.hidden = true;
  paleta.setAttribute("role", "dialog");
  paleta.setAttribute("aria-modal", "true");
  paleta.setAttribute("aria-label", "Paleta de comandos");
  const idLista = uid("paleta-lista");
  paleta.innerHTML =
    `<div class="ob-paleta__buscar">${icono("buscar", 18)}` +
    `<input class="ob-paleta__entrada" type="text" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${idLista}" ` +
    'aria-label="Buscar o ir a" autocomplete="off" spellcheck="false" placeholder="Buscar o ir a">' +
    '<kbd class="ob-tecla ob-tecla--sm">Esc</kbd></div>' +
    `<div class="ob-paleta__lista" role="listbox" id="${idLista}" aria-label="Resultados"></div>` +
    '<div class="ob-paleta__pie">' +
    '<span><kbd class="ob-tecla ob-tecla--sm">↑</kbd><kbd class="ob-tecla ob-tecla--sm">↓</kbd>para moverte</span>' +
    '<span><kbd class="ob-tecla ob-tecla--sm">Enter</kbd>para elegir</span>' +
    `<span>${htmlTeclas(["Ctrl", "K"])}abre y cierra</span></div>`;
  doc.body.append(paletaVelo, paleta);

  const entrada = $(".ob-paleta__entrada", paleta);
  entrada.addEventListener("input", () => {
    paletaActivo = 0;
    pintarPaleta();
  });
  entrada.addEventListener("keydown", (e) => {
    const n = paletaVisibles.length;
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n) {
      e.preventDefault();
      paletaActivo = (paletaActivo + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
      marcarActivo(true);
    } else if (e.key === "Enter") {
      e.preventDefault();
      elegirPaleta(paletaActivo);
    } else if (e.key === "Tab") e.preventDefault(); // la búsqueda es el único control con foco
  });
  const lista = $(".ob-paleta__lista", paleta);
  const indiceDe = (e) => {
    const it = e.target.closest(".ob-paleta__elemento");
    return it ? Number(it.getAttribute("data-indice")) : -1;
  };
  lista.addEventListener("pointermove", (e) => {
    const i = indiceDe(e);
    if (i < 0 || i === paletaActivo) return;
    paletaActivo = i;
    marcarActivo(false);
  });
  lista.addEventListener("click", (e) => indiceDe(e) >= 0 && elegirPaleta(indiceDe(e)));
}

function htmlElemento(el, tramos) {
  const i = paletaVisibles.length;
  paletaVisibles.push(el);
  const ic = el.iconoHtml || (el.icono ? icono(el.icono, 16) : "");
  return (
    `<div class="ob-paleta__elemento" role="option" id="ob-pal-${i}" data-indice="${i}" aria-selected="false">` +
    (ic ? `<span class="ob-paleta__icono">${ic}</span>` : "") +
    `<span class="ob-paleta__titulo${el.tenue ? " ob-texto-2" : ""}">${resaltar(el.titulo, tramos)}</span>` +
    (el.subtitulo ? `<span class="ob-paleta__subtitulo">${escapar(el.subtitulo)}</span>` : "") +
    `<span class="ob-paleta__detalle">${el.detalle || ""}</span>` +
    (el.atajo ? htmlTeclas(el.atajo) : "") +
    "</div>"
  );
}

function pintarPaleta() {
  const entrada = $(".ob-paleta__entrada", paleta);
  const lista = $(".ob-paleta__lista", paleta);
  const termino = normalizar(entrada.value);
  const propios = paletaGrupos.map((g) => (typeof g === "function" ? g(termino) : g));
  const grupos = [...gruposDeAqui(), ...propios.filter((g) => g?.primero), ...gruposPorDefecto(), ...propios.filter((g) => g && !g.primero)].filter((g) => g?.elementos);
  const recientes = leerRecientes();
  let resultado = [];

  if (!termino && recientes.length) {
    const todos = new Map();
    grupos.forEach((g) => g.elementos.forEach((el) => todos.set(claveDe(g, el), { g, el })));
    const items = recientes.map((c) => todos.get(c)).filter(Boolean).slice(0, 4);
    if (items.length) resultado.push({ g: { titulo: "Reciente" }, items: items.map((x) => ({ el: x.el, clave: claveDe(x.g, x.el), tramos: [] })), total: items.length });
  }
  const yaPuestos = new Set(resultado.flatMap((r) => r.items.map((x) => x.clave)));
  grupos.forEach((g) => {
    if (!termino && !g.fijo && !g.sinTermino) return;
    const items = g.elementos
      .map((el) => {
        const clave = claveDe(g, el);
        const c = coincidencia(el.titulo, termino, `${el.subtitulo || ""} ${el.claves || ""}`);
        return c && { el, clave, tramos: c.tramos, puntos: c.puntos + (recientes.includes(clave) ? 6 : 0) };
      })
      .filter((x) => x && !yaPuestos.has(x.clave));
    if (termino) items.sort((a, b) => b.puntos - a.puntos);
    if (items.length) resultado.push({ g, items: items.slice(0, g.max || MAX_POR_GRUPO), total: items.length, mejor: items[0].puntos });
  });
  // Con un término, el grupo que mejor coincide encabeza. Los de consulta (iconos, tokens) van de últimos
  if (termino) resultado.sort((a, b) => !!a.g.ultimo - !!b.g.ultimo || b.mejor - a.mejor);

  paletaVisibles = [];
  lista.innerHTML =
    resultado
      .map((r) => {
        const idG = uid("grupo");
        let html = `<div class="ob-paleta__grupo" role="group" aria-labelledby="${idG}"><div class="ob-paleta__grupo-titulo" id="${idG}">${escapar(r.g.titulo)}</div>`;
        html += r.items.map((x) => htmlElemento({ ...x.el, clave: x.clave }, x.tramos)).join("");
        if (r.total > r.items.length && r.g.verTodos) {
          html += htmlElemento({
            titulo: `Ver las ${formatear(r.total, 0)} coincidencias en ${r.g.titulo.toLowerCase()}`,
            icono: "buscar",
            tenue: true,
            detalle: icono("flecha", 14),
            alElegir: () => r.g.verTodos(entrada.value.trim())
          }, []);
        }
        return `${html}</div>`;
      })
      .join("") || `<div class="ob-paleta__vacio">Nada coincide con «${escapar(entrada.value.trim())}»</div>`;
  paletaActivo = limitar(paletaActivo, 0, Math.max(0, paletaVisibles.length - 1));
  marcarActivo(true);
}
function marcarActivo(desplazar) {
  const entrada = $(".ob-paleta__entrada", paleta);
  $$(".ob-paleta__elemento", paleta).forEach((it) => {
    const activo = Number(it.getAttribute("data-indice")) === paletaActivo;
    it.setAttribute("aria-selected", activo ? "true" : "false");
    if (!activo) return;
    entrada.setAttribute("aria-activedescendant", it.id);
    if (desplazar) it.scrollIntoView({ block: "nearest" });
  });
  if (!paletaVisibles.length) entrada.removeAttribute("aria-activedescendant");
}
async function elegirPaleta(i) {
  const el = paletaVisibles[i];
  if (!el) return;
  if (el.clave) almacen.guardar(CLAVE_RECIENTES, JSON.stringify([el.clave, ...leerRecientes().filter((c) => c !== el.clave)].slice(0, 12)));
  cerrarPaleta();
  // Lo elegido pasa en la página: si hay una ventana abierta se cierra antes, y si tiene cambios sin guardar pregunta
  while (modales.length && !el.encima) if (!(await cerrarModal(modales.at(-1).el))) return;
  // La acción corre después de cerrar, para que el foco vuelva antes a su sitio.
  requestAnimationFrame(() => el.alElegir?.());
}
function abrirPaleta() {
  construirPaleta();
  if (paletaAbierta) return;
  cerrarFlotantes();
  cerrarLateralMovil();
  ocultarPista(true);
  paletaDisparador = doc.activeElement;
  paletaAbierta = true;
  paletaVelo.hidden = false;
  paleta.hidden = false;
  inertizarFuera([paleta, paletaVelo]);
  [paleta, paletaVelo].forEach((x) => x.removeAttribute("inert")); // la ventana que esté abierta la dejó inerte
  const entrada = $(".ob-paleta__entrada", paleta);
  entrada.value = "";
  paletaActivo = 0;
  pintarPaleta();
  enfocar(entrada);
}
function cerrarPaleta() {
  if (!paletaAbierta) return;
  paletaAbierta = false;
  paleta.hidden = true;
  paletaVelo.hidden = true;
  restaurarInerte();
  if (paletaDisparador?.isConnected) enfocar(paletaDisparador);
}
O.paleta = {
  abrir: abrirPaleta,
  cerrar: cerrarPaleta,
  alternar: () => (paletaAbierta ? cerrarPaleta() : abrirPaleta()),
  /**
   * Añade un grupo: { titulo, elementos: [{ id, titulo, subtitulo, icono, iconoHtml, claves, atajo, alElegir }],
   * sinTermino (mostrarlo sin búsqueda), primero (antes de «Ir a»), ultimo (al final aunque coincida
   * mejor), max, verTodos(termino) } o una función (termino) => grupo.
   */
  registrar: (grupo) => paletaGrupos.push(grupo),
  limpiar: () => (paletaGrupos = []),
  /** La misma búsqueda que perdona, para una lista propia: { puntos, html } con las letras encontradas marcadas, o null. */
  buscar(titulo, termino, claves) {
    const c = coincidencia(titulo, normalizar(termino), claves);
    return c && { puntos: c.puntos, html: resaltar(titulo, c.tramos) };
  }
};

/* Atajos globales: Ctrl K (paleta) y Ctrl B (barra lateral), también desde los campos (solo sin React) */
doc.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
  const k = (e.key || "").toLowerCase();
  if (k === "k" && O.config.paleta !== false) {
    e.preventDefault();
    O.paleta.alternar();
  } else if (k === "b" && appRaiz() && !paletaAbierta && !modales.length) {
    e.preventDefault();
    plegarLateral();
  }
});
// solo sin React
doc.addEventListener("click", (e) => {
  if (!e.target.closest?.("[data-ob-paleta-abrir]")) return;
  e.preventDefault();
  abrirPaleta();
});
