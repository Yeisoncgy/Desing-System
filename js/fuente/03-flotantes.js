/* ========================================================================================== */
/* Indicadores: la pieza que se desliza hasta lo elegido                                        */
/* ========================================================================================== */
/*
 * El borde de delante sale primero y el de atrás lo alcanza: la pieza se estira hacia donde va y
 * recupera su tamaño al llegar. Modo "caja": toma sitio y tamaño. Modo "linea": sitio y ancho.
 */
let indicadores = [];
const observadorTam = new ResizeObserver((entradas) => {
  for (const e of entradas) if (e.target.__obIndicador) colocarIndicador(e.target.__obIndicador, false);
});

function indicador(cont, clase, activo, modo = "caja") {
  if (cont.__obIndicador) return cont.__obIndicador;
  let ind = cont.querySelector(`:scope > .${clase}`);
  if (!ind) {
    ind = crear("span", clase);
    cont.insertBefore(ind, cont.firstChild);
  }
  ind.setAttribute("aria-hidden", "true");
  const g = { cont, ind, activo, modo, r: null, anim: null };
  cont.__obIndicador = g;
  cont.setAttribute("data-ob-listo", "");
  colocarIndicador(g, false);
  observadorTam.observe(cont);
  indicadores = indicadores.filter((x) => x.cont.isConnected);
  indicadores.push(g);
  return g;
}

const frenar = (t) => 1 - Math.pow(1 - limitar(t, 0, 1), 4);
/** Fotogramas del recorrido de un eje: [inicio, largo] en cada paso. */
function recorrido(a0, a1, b0, b1, t) {
  const adelante = b0 + b1 >= a0 + a1;
  const rapido = frenar(t * 1.12);
  const lento = frenar((t - 0.14) / 0.86);
  const inicio = a0 + (b0 - a0) * (adelante ? lento : rapido);
  const fin = a0 + a1 + (b0 + b1 - a0 - a1) * (adelante ? rapido : lento);
  // Estira, pero no tanto como para tapar a los vecinos
  const tope = Math.max(a1, b1) + Math.min(36, Math.abs(b0 - a0) * 0.35);
  const largo = Math.min(fin - inicio, tope);
  return [adelante ? fin - largo : inicio, largo];
}

/** Dónde va a quedar una pieza. Si está viajando (la barra que se pliega), no cuenta por dónde va. */
function enReposo(el) {
  const r = el.getBoundingClientRect();
  if (el.__obFlip?.playState !== "running") return r;
  const [dx, dy = 0] = getComputedStyle(el).translate.split(" ").map((v) => parseFloat(v) || 0);
  return { left: r.left - dx, top: r.top - dy, width: r.width, height: r.height };
}
function colocarIndicador(g, animarlo) {
  const { cont, ind, modo } = g;
  const dest = g.activo();
  if (!dest) {
    ind.style.opacity = "0";
    g.r = null;
    return;
  }
  if (!visible(dest) || !visible(cont)) return;
  const cr = cont.getBoundingClientRect();
  const dr = enReposo(dest);
  const escala = cr.width / (cont.offsetWidth || 1) || 1;
  const r = {
    x: pixel((dr.left - cr.left) / escala - cont.clientLeft + cont.scrollLeft),
    y: pixel((dr.top - cr.top) / escala - cont.clientTop + cont.scrollTop),
    w: pixel(dr.width / escala),
    h: pixel(dr.height / escala)
  };
  const viajando = g.anim?.playState === "running";
  if (!animarlo && viajando && g.r && Math.abs(g.r.x - r.x) + Math.abs(g.r.y - r.y) + Math.abs(g.r.w - r.w) + Math.abs(g.r.h - r.h) < 1) return;
  let previo = g.r;
  if (viajando) {
    // Interrumpido a mitad de camino: sale desde donde se ve
    const v = ind.getBoundingClientRect();
    previo = { x: (v.left - cr.left) / escala - cont.clientLeft + cont.scrollLeft, y: (v.top - cr.top) / escala - cont.clientTop + cont.scrollTop, w: v.width / escala, h: v.height / escala };
    if (modo === "linea") previo.y = r.y;
    g.anim.cancel();
  }
  ind.style.opacity = "";
  ind.style.width = `${r.w}px`;
  if (modo === "caja") ind.style.height = `${r.h}px`;
  ind.style.transform = modo === "linea" ? `translateX(${r.x}px)` : `translate(${r.x}px, ${r.y}px)`;
  g.r = r;
  if (!animarlo || !previo || reducido()) return;
  if (Math.abs(previo.x - r.x) + Math.abs(previo.y - r.y) + Math.abs(previo.w - r.w) < 0.5) return;
  const cuadros = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const [x, w] = recorrido(previo.x, previo.w, r.x, r.w, t);
    const [y, h] = recorrido(previo.y, previo.h, r.y, r.h, t);
    cuadros.push(
      modo === "linea"
        ? { transform: `translateX(${x}px) scaleX(${w / (r.w || 1)})` }
        : { transform: `translate(${x}px, ${y}px)`, width: `${w}px`, height: `${h}px` }
    );
  }
  g.anim = animar(ind, cuadros, { duration: tiempo("--t-resorte", 340), easing: "linear" });
}
/** Vuelve a colocar todos los indicadores sin animar (tras cambiar de vista o de tamaño). */
function recolocar() {
  indicadores = indicadores.filter((g) => g.cont.isConnected);
  indicadores.forEach((g) => colocarIndicador(g, false));
}
O.recolocar = recolocar;
/** Para quien lleva lo elegido por su cuenta (el kit de React): `poner` la prepara y `colocar(ella, true)` la desliza. */
O.indicador = { poner: indicador, colocar: colocarIndicador };
alCambiarEscala(recolocar);

/* ========================================================================================== */
/* Colocar algo junto a su ancla: voltea y se corre en los bordes                               */
/* ========================================================================================== */
function rectDe(ancla) {
  if (ancla?.getBoundingClientRect) return ancla.getBoundingClientRect();
  const x = ancla?.x ?? 0;
  const y = ancla?.y ?? 0;
  return { left: x, right: x, top: y, bottom: y, width: 0, height: 0 };
}
const OPUESTO = { top: "bottom", bottom: "top", left: "right", right: "left" };

/**
 * Coloca un elemento position: fixed junto a su ancla (elemento o punto {x, y}).
 * op: lado, alinear (start|center|end), separacion, margen, corrimiento, anchoAncla.
 */
function posicionar(flot, ancla, op = {}) {
  let lado = op.lado || "bottom";
  const alinear = op.alinear || "start";
  const sep = op.separacion ?? 6;
  const margen = op.margen ?? 12;
  const corr = op.corrimiento || 0;
  const r = rectDe(ancla);
  const vw = raiz.clientWidth;
  const vh = window.innerHeight;
  flot.style.left = "0px";
  flot.style.top = "0px";
  flot.style.maxHeight = "";
  if (op.anchoAncla) flot.style.minWidth = `${Math.round(r.width)}px`;
  const w = flot.offsetWidth;
  let h = flot.offsetHeight;
  const vertical = lado === "top" || lado === "bottom";
  const espacio = (l) => (l === "bottom" ? vh - r.bottom : l === "top" ? r.top : l === "right" ? vw - r.right : r.left);
  const necesario = (vertical ? h : w) + sep + margen;
  if (espacio(lado) < necesario && espacio(OPUESTO[lado]) > espacio(lado)) lado = OPUESTO[lado];
  let x;
  let y;
  if (vertical) {
    // Si por poco no cabe, se arrima más al borde antes que cortarse
    const disponible = espacio(lado) - sep - (h > espacio(lado) - sep - margen && h <= espacio(lado) - sep - 4 ? 4 : margen);
    // Con el zoom del 200 % no hay sitio ni arriba ni abajo: usa el alto entero, aunque tape a quien lo abrió
    const apretado = h > disponible && disponible < 260;
    if (h > disponible) {
      flot.style.maxHeight = `${apretado ? vh - margen * 2 : Math.max(120, disponible)}px`;
      h = flot.offsetHeight;
    }
    y = lado === "bottom" ? r.bottom + sep : r.top - sep - h;
    if (apretado) y = limitar(y, margen, Math.max(margen, vh - margen - h));
    x = (alinear === "end" ? r.right - w : alinear === "center" ? r.left + r.width / 2 - w / 2 : r.left) + corr;
    // Si no cabe hacia la derecha, un panel cae con el margen de su página (el canto de la tabla), no con el de la
    // ventana; y el menú de un clic, que no tiene página, se abre al otro lado del cursor
    let tope = vw - margen;
    if (alinear === "start") {
      const pagina = ancla?.closest?.(".ob-pagina");
      if (pagina) tope = Math.min(tope, pagina.getBoundingClientRect().right - parseFloat(getComputedStyle(pagina).paddingRight));
      else if (!r.width && x + w > tope && r.right - w >= margen) x = r.right - w;
    }
    x = limitar(x, margen, Math.max(margen, tope - w));
  } else {
    x = lado === "right" ? r.right + sep : r.left - sep - w;
    x = limitar(x, margen, Math.max(margen, vw - margen - w));
    y = (alinear === "end" ? r.bottom - h : alinear === "center" ? r.top + r.height / 2 - h / 2 : r.top) + corr;
    y = limitar(y, margen, Math.max(margen, vh - margen - h));
  }
  flot.style.left = `${Math.round(x)}px`;
  flot.style.top = `${Math.round(y)}px`;
  const ox = vertical ? limitar(r.left + r.width / 2 - x, 0, w) : lado === "right" ? 0 : w;
  const oy = vertical ? (lado === "bottom" ? 0 : h) : limitar(r.top + r.height / 2 - y, 0, h);
  flot.style.setProperty("--ob-origen", `${Math.round(ox)}px ${Math.round(oy)}px`);
  flot.setAttribute("data-lado", lado);
}
O.posicionar = posicionar;

/* ========================================================================================== */
/* Capa de flotantes: menú, submenú, popover, lista, calendario, tarjeta emergente              */
/* ========================================================================================== */
const flotantes = []; // { el, ancla, op }  op.padre: el flotante que lo abrió
const flotanteAbierto = (el) => flotantes.find((f) => f.el === el) || null;

function abrirFlotante(el, ancla, op = {}) {
  if (flotanteAbierto(el)) return;
  // Viven en <body>: así position: fixed no depende de ningún antecesor.
  if (el.parentNode !== doc.body) doc.body.appendChild(el);
  el.removeAttribute("inert");
  clearTimeout(el.__obCierre);
  el.__obCierre = null;
  el.hidden = false;
  el.removeAttribute("data-estado");
  posicionar(el, ancla, op);
  reflujo(el);
  el.setAttribute("data-estado", "abierto");
  if (op.expandir !== false) ancla?.setAttribute?.("aria-expanded", "true");
  flotantes.push({ el, ancla, op });
}
function cerrarFlotante(el, devolverFoco) {
  const f = flotanteAbierto(el);
  if (!f) return;
  flotantes.filter((h) => h.op.padre === el).forEach((h) => cerrarFlotante(h.el, false));
  flotantes.splice(flotantes.indexOf(f), 1);
  if (f.op.expandir !== false) f.ancla?.setAttribute?.("aria-expanded", "false");
  f.op.alCerrar?.();
  const terminar = () => {
    if (flotanteAbierto(el)) return;
    el.hidden = true;
    el.removeAttribute("data-estado");
    el.__obCierre = null;
    if (el.__obSuelto) el.remove(); // la lista de un selector, un calendario: solo están mientras se ven
  };
  if (reducido()) terminar();
  else {
    el.setAttribute("data-estado", "cerrando");
    el.__obCierre = setTimeout(terminar, tiempo("--t-salida", 140));
  }
  if (!devolverFoco) return;
  const vuelve = f.op.volverA || (f.ancla?.focus ? f.ancla : null);
  // «Todos menos Altamira» se lleva la fila donde se abrió el menú: el foco sigue en la primera que queda
  enfocar(vuelve && f.op.zona && !vuelve.getClientRects().length ? $("[tabindex='0']", f.op.zona) : vuelve);
}
function cerrarFlotantes(excepto) {
  flotantes.slice().forEach((f) => f.el !== excepto && cerrarFlotante(f.el, false));
}
function recolocarFlotantes() {
  flotantes.slice().forEach((f) => {
    if (f.ancla?.isConnected === false) return cerrarFlotante(f.el, false);
    if (f.ancla?.getBoundingClientRect) posicionar(f.el, f.ancla, f.op);
    else cerrarFlotante(f.el, false);
  });
}
O.flotante = { abrir: abrirFlotante, cerrar: cerrarFlotante, cerrarTodos: cerrarFlotantes };

/** ¿El nodo está dentro de este flotante o de alguno que nació de él? */
const dentroDe = (el, nodo) =>
  el.contains(nodo) || flotantes.some((f) => f.el !== el && (f.op.padre === el || el.contains(f.ancla)) && dentroDe(f.el, nodo));

/* Tab al salir de un popover o de un calendario: se cierra y el foco sigue desde su botón */
doc.addEventListener("keydown", (e) => {
  const f = flotantes.at(-1);
  if (e.key !== "Tab" || !f || f.el.getAttribute("role") !== "dialog" || !f.el.contains(doc.activeElement)) return;
  const lista = enfocables(f.el);
  if (doc.activeElement === (e.shiftKey ? lista[0] : lista.at(-1)) || (e.shiftKey && doc.activeElement === f.el)) cerrarFlotante(f.el, true);
});
/* Lo último que tuvo el foco fuera de avisos y procesos: ahí vuelve cuando ellos se van */
let fueraDeAvisos = null;
doc.addEventListener("focusin", (e) => {
  if (!e.target.closest(".ob-avisos, .ob-procesos")) fueraDeAvisos = e.target;
});
const regresarFoco = () => fueraDeAvisos?.isConnected && enfocar(fueraDeAvisos);

doc.addEventListener(
  "pointerdown",
  (e) => {
    flotantes.slice().forEach((f) => {
      if (dentroDe(f.el, e.target) || f.ancla?.contains?.(e.target)) return;
      cerrarFlotante(f.el, false);
    });
  },
  true
);
/* En una oficina mucha gente hace doble clic en todo: el segundo no es querer cerrar lo que abrió el primero.
   Cuenta también lo que abre el kit de React, que no pasa por aquí */
const cuantosAbiertos = () => flotantes.length + doc.querySelectorAll('[data-radix-popper-content-wrapper], [role$="dialog"][data-state="open"]').length;
let toque = null; // el anterior: { cuando, x, y, abiertos }
let sobra = false;
doc.addEventListener(
  "pointerdown",
  (e) => {
    sobra = !!toque && e.timeStamp - toque.cuando < 450 && Math.abs(e.clientX - toque.x) + Math.abs(e.clientY - toque.y) < 8 && cuantosAbiertos() > toque.abiertos;
    // Sin preventDefault el foco pasaría al botón, y lo que se abrió se cierra al perderlo
    if (sobra) return e.preventDefault(), e.stopImmediatePropagation();
    toque = { cuando: e.timeStamp, x: e.clientX, y: e.clientY, abiertos: cuantosAbiertos() };
  },
  true
);
doc.addEventListener(
  "click",
  (e) => {
    if (!sobra) return;
    sobra = false;
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener("resize", () => {
  recolocarFlotantes();
  ocultarPista(true);
});
doc.addEventListener(
  "scroll",
  (e) => {
    // un desplazamiento dentro del propio flotante no lo mueve
    if (flotantes.length && !flotantes.some((f) => f.el.contains(e.target))) recolocarFlotantes();
    ocultarPista(true);
  },
  true
);

/* ========================================================================================== */
/* Pista (tooltip)                                                                               */
/* ========================================================================================== */
let pista = null;
let pistaAncla = null;
let pistaEspera = 0;
let pistaUltima = 0;

function elementoPista() {
  if (!pista) {
    pista = crear("div", "ob-pista");
    pista.id = uid("pista");
    pista.setAttribute("role", "tooltip");
    pista.hidden = true;
    doc.body.appendChild(pista);
    luz.observar(pista); // el vigía del documento no la mira: sin esto la lámpara la raya
  }
  return pista;
}
function contenidoPista(el) {
  let html = escapar(el.getAttribute("data-ob-pista"));
  const sec = el.getAttribute("data-pista-secundario");
  const atajo = el.getAttribute("data-pista-atajo");
  if (sec) html += `<span class="ob-pista__secundario">${escapar(sec)}</span>`;
  if (atajo) html += htmlTeclas(atajo.split(/\s+/));
  return html;
}
/** Muestra la pista junto a un ancla (elemento o punto). */
function mostrarPista(ancla, html, op = {}) {
  const p = elementoPista();
  p.innerHTML = html;
  p.hidden = false;
  p.removeAttribute("data-estado");
  p.style.transition = op.inmediata ? "none" : "";
  posicionar(p, ancla, { lado: op.lado || "top", alinear: "center", separacion: op.separacion ?? 8, margen: 8 });
  reflujo(p);
  p.setAttribute("data-estado", "abierto");
  luz.invalidar(); // tapa la luz de lo que tiene debajo, también cuando sale sin transición
  pistaUltima = Date.now();
}
function ocultarPista(inmediata) {
  clearTimeout(pistaEspera);
  pistaEspera = 0;
  if (pistaAncla) {
    const resto = (pistaAncla.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== pista?.id);
    if (resto.length) pistaAncla.setAttribute("aria-describedby", resto.join(" "));
    else pistaAncla.removeAttribute("aria-describedby");
    pistaAncla = null;
    pistaUltima = Date.now();
  }
  if (!pista || pista.hidden) return;
  const terminar = () => {
    if (pistaAncla) return;
    pista.hidden = true;
    pista.removeAttribute("data-estado");
  };
  if (inmediata || reducido()) terminar();
  else {
    pista.setAttribute("data-estado", "cerrando");
    setTimeout(terminar, 100);
  }
}
function programarPista(el) {
  if (!el.getAttribute("data-ob-pista") || el.getAttribute("aria-expanded") === "true") return;
  if (el.getAttribute("data-pista-solo") === "plegada" && el.closest(".ob-app")?.getAttribute("data-lateral") !== "plegada") return;
  clearTimeout(pistaEspera);
  const seguida = Date.now() - pistaUltima < 250 || (pista && !pista.hidden);
  const mostrar = () => {
    if (!el.isConnected) return;
    const p = elementoPista();
    pistaAncla = el;
    const desc = el.getAttribute("aria-describedby");
    if (!desc?.split(" ").includes(p.id)) el.setAttribute("aria-describedby", (desc ? `${desc} ` : "") + p.id);
    mostrarPista(el, contenidoPista(el), { lado: el.getAttribute("data-pista-lado"), inmediata: seguida });
  };
  if (seguida) mostrar();
  else pistaEspera = setTimeout(mostrar, 450);
}
const conPista = (e) => e.target.closest?.("[data-ob-pista]");
doc.addEventListener("pointerover", (e) => {
  const el = conPista(e);
  if (e.pointerType !== "touch" && el && el !== pistaAncla) programarPista(el);
});
doc.addEventListener("pointerout", (e) => {
  const el = conPista(e);
  if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
  if (el === pistaAncla || pistaEspera) ocultarPista(false);
});
doc.addEventListener("focusin", (e) => {
  const el = conPista(e);
  if (el && conFocoVisible(el)) programarPista(el);
});
doc.addEventListener("focusout", (e) => {
  const el = conPista(e);
  if (el && (el === pistaAncla || pistaEspera)) ocultarPista(false);
});
doc.addEventListener("pointerdown", () => ocultarPista(true));
O.pista = { mostrar: mostrarPista, ocultar: ocultarPista };

/* ========================================================================================== */
/* Tarjeta emergente: vista previa al detenerse sobre un enlace                                  */
/* ========================================================================================== */
function iniciarEmergente(ancla) {
  const tarjeta = elemento(ancla.getAttribute("data-ob-emergente"));
  if (!tarjeta) return;
  tarjeta.hidden = true;
  let espera = 0;
  const abrir = (demora) => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (flotanteAbierto(tarjeta) || !ancla.isConnected) return;
      cerrarFlotantes();
      abrirFlotante(tarjeta, ancla, { lado: tarjeta.getAttribute("data-lado") || "bottom", alinear: "start", separacion: 8, expandir: false });
      emitir(tarjeta, "abrir", { ancla });
    }, demora);
  };
  // El cierre espera: da tiempo a pasar del enlace a la tarjeta.
  const cerrar = () => {
    clearTimeout(espera);
    espera = setTimeout(() => cerrarFlotante(tarjeta, false), 160);
  };
  ancla.addEventListener("pointerenter", (e) => e.pointerType !== "touch" && abrir(380));
  ancla.addEventListener("pointerleave", cerrar);
  ancla.addEventListener("focus", () => conFocoVisible(ancla) && abrir(200));
  ancla.addEventListener("blur", cerrar);
  tarjeta.addEventListener("pointerenter", () => clearTimeout(espera));
  tarjeta.addEventListener("pointerleave", cerrar);
}

/* ========================================================================================== */
/* Menú desplegable, submenú y menú contextual                                                   */
/* ========================================================================================== */
const elementosMenu = (menu) => $$('[role^="menuitem"]', menu).filter((el) => !el.disabled && el.getAttribute("aria-disabled") !== "true" && visible(el));

function abrirMenu(menu, ancla, foco, op = {}) {
  if (!op.padre) cerrarFlotantes();
  abrirFlotante(menu, ancla, {
    lado: menu.getAttribute("data-lado") || "bottom",
    alinear: menu.getAttribute("data-alinear") || "start",
    ...op
  });
  const items = elementosMenu(menu);
  items.forEach((it) => (it.tabIndex = -1));
  // Con el ratón, el foco va al menú (sin marcar nada); con el teclado, al primero o al último.
  if (foco) enfocar(foco === "ultimo" ? items.at(-1) : items[0]);
  else if (foco !== false) {
    menu.tabIndex = -1;
    enfocar(menu);
  }
}
function menuRaiz(menu) {
  let f = flotanteAbierto(menu);
  while (f?.op.padre) f = flotanteAbierto(f.op.padre);
  return f;
}

function iniciarDisparadorMenu(boton) {
  const menu = elemento(boton.getAttribute("data-ob-menu"));
  if (!menu) return;
  boton.setAttribute("aria-haspopup", "menu");
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", menu.id);
  iniciarMenu(menu, boton);
  boton.addEventListener("click", (e) => {
    if (flotanteAbierto(menu)) cerrarFlotante(menu, false);
    else abrirMenu(menu, boton, e.detail === 0 ? "primero" : null);
  });
  boton.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    abrirMenu(menu, boton, e.key === "ArrowUp" ? "ultimo" : "primero");
  });
}

/* De dónde vino lo último. Con la tecla Menú de Windows o Mayús F10 el navegador manda el centro de la
   fila, como si alguien hubiera pulsado ahí con el ratón: las coordenadas no lo dicen, esto sí */
let conTeclado = false;
doc.addEventListener("keydown", () => (conTeclado = true), true);
["pointerdown", "mousedown"].forEach((t) => doc.addEventListener(t, () => (conTeclado = false), true));
const delRaton = (e) => (e.button >= 0 || e.pointerType === "touch") && !conTeclado; // el dedo sostenido también manda -1
O.delRaton = delRaton;

/** Clic derecho (o la tecla Menú, o Mayús F10) sobre una zona. El menú recuerda sobre qué se abrió. */
function iniciarMenuContextual(zona) {
  const menu = elemento(zona.getAttribute("data-ob-menu-contextual"));
  if (!menu) return;
  iniciarMenu(menu);
  zona.addEventListener("contextmenu", (e) => {
    if (e.target.closest("input, textarea")) return;
    e.preventDefault();
    const objetivo = e.target.closest("[data-id], tr, li, [data-contexto]") || zona;
    const conRaton = delRaton(e);
    const r = objetivo.getBoundingClientRect();
    menu.__obContexto = { zona, objetivo };
    if (flotanteAbierto(menu)) cerrarFlotante(menu, false);
    if (!menu.hidden) {
      // Todavía se está yendo del otro punto: se corta ahí para que nazca en este
      menu.style.transition = "none";
      menu.removeAttribute("data-estado");
      reflujo(menu);
      menu.style.transition = "";
    }
    objetivo.setAttribute("data-con-menu", "");
    abrirMenu(menu, conRaton ? { x: e.clientX, y: e.clientY } : { x: r.left + 12, y: r.bottom - 6 }, conRaton ? null : "primero", {
      separacion: 2,
      expandir: false,
      zona,
      volverA: doc.activeElement === doc.body ? null : doc.activeElement,
      alCerrar: () => objetivo.removeAttribute("data-con-menu")
    });
    emitir(menu, "abrir", menu.__obContexto);
  });
}

function iniciarMenu(menu, boton) {
  if (menu.__obMenu) return;
  menu.__obMenu = true;
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  if (boton) menu.setAttribute("aria-labelledby", asegurarId(boton, "menu-disparador"));
  $$('[role="menuitemcheckbox"], [role="menuitemradio"]', menu).forEach((it) => {
    if (!it.querySelector(".ob-menu__marca")) it.insertAdjacentHTML("beforeend", `<span class="ob-menu__marca" aria-hidden="true">${icono("check", 14)}</span>`);
    if (!it.hasAttribute("aria-checked")) it.setAttribute("aria-checked", "false");
  });

  /* Submenús. El triángulo seguro: mientras la mano va en diagonal hacia el submenú, pasar por
     encima de otros elementos no lo cierra. */
  let espera = 0;
  let ultimo = { x: 0, y: 0 };
  const subDe = (it) => elemento(it?.getAttribute("data-ob-submenu"));
  const abrirSub = (it, foco) => {
    const sub = subDe(it);
    if (!sub || flotanteAbierto(sub)) return foco && enfocar(elementosMenu(sub)[0]);
    abrirMenu(sub, it, foco ? "primero" : false, { padre: menu, lado: "right", alinear: "start", separacion: 4, corrimiento: -7 });
  };
  const subAbierto = () => flotantes.find((f) => f.op.padre === menu);
  $$("[data-ob-submenu]", menu).forEach((it) => {
    const sub = subDe(it);
    if (!sub) return;
    it.setAttribute("aria-haspopup", "menu");
    it.setAttribute("aria-expanded", "false");
    it.setAttribute("aria-controls", sub.id);
    if (!it.querySelector(".ob-menu__flecha")) it.insertAdjacentHTML("beforeend", `<span class="ob-menu__flecha" aria-hidden="true">${icono("chevron-derecha", 14)}</span>`);
    iniciarMenu(sub, it);
  });
  const vaHaciaElSub = (e, f) => {
    const r = f.el.getBoundingClientRect();
    const lado = r.left >= ultimo.x ? r.left : r.right;
    const avance = (e.clientX - ultimo.x) / (lado - ultimo.x || 1);
    if (avance <= 0) return false;
    const y = ultimo.y + (e.clientY - ultimo.y) / avance;
    return y > r.top - 24 && y < r.bottom + 24;
  };

  let busqueda = "";
  let busquedaFin = 0;
  menu.addEventListener("keydown", (e) => {
    if (e.target.closest('[role="menu"]') !== menu) return;
    const items = elementosMenu(menu);
    const f = flotanteAbierto(menu);
    // El foco vuelve al botón y de ahí sigue el Tab: al control de al lado, no al final de la página
    if (e.key === "Tab") return cerrarFlotante(menuRaiz(menu)?.el || menu, true);
    if (e.key === "ArrowRight" && doc.activeElement.hasAttribute("data-ob-submenu")) {
      e.preventDefault();
      return abrirSub(doc.activeElement, true);
    }
    if (e.key === "ArrowLeft" && f?.op.padre) {
      e.preventDefault();
      e.stopPropagation();
      return cerrarFlotante(menu, true);
    }
    let destino = destinoFlechas(e, items);
    if (!destino && e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      clearTimeout(busquedaFin);
      busqueda += normalizar(e.key);
      busquedaFin = setTimeout(() => (busqueda = ""), 500);
      const i = items.indexOf(doc.activeElement);
      destino = [...items.slice(i + 1), ...items.slice(0, i + 1)].find((it) => normalizar(it.textContent).startsWith(busqueda));
    }
    if (destino) {
      e.preventDefault();
      enfocar(destino);
    }
  });
  menu.addEventListener("click", (e) => {
    const it = e.target.closest('[role^="menuitem"]');
    if (!it || it.closest('[role="menu"]') !== menu || it.disabled || it.getAttribute("aria-disabled") === "true") return;
    if (it.hasAttribute("data-ob-submenu")) return abrirSub(it, e.detail === 0);
    const rol = it.getAttribute("role");
    let mantener = it.hasAttribute("data-mantener");
    if (rol === "menuitemcheckbox") {
      it.setAttribute("aria-checked", it.getAttribute("aria-checked") === "true" ? "false" : "true");
      mantener = true;
    } else if (rol === "menuitemradio") {
      $$('[role="menuitemradio"]', it.closest('[role="group"]') || menu).forEach((r) => r.setAttribute("aria-checked", r === it ? "true" : "false"));
    }
    const base = menuRaiz(menu)?.el || menu;
    emitir(menu, "seleccion", {
      elemento: it,
      valor: it.getAttribute("data-valor") || (it.querySelector(".ob-menu__texto") || it).textContent.trim(),
      marcado: it.getAttribute("aria-checked") === "true",
      contexto: base.__obContexto || null
    });
    if (!mantener) cerrarFlotante(base, true);
  });
  menu.addEventListener("pointermove", (e) => {
    const it = e.target.closest('[role^="menuitem"]');
    const f = subAbierto();
    if (f && it && it !== f.ancla && vaHaciaElSub(e, f)) {
      // sigue abierto; si se detiene ahí, se cierra
      clearTimeout(espera);
      espera = setTimeout(() => cerrarFlotante(f.el, false), 320);
      return;
    }
    ultimo = { x: e.clientX, y: e.clientY };
    if (!it || it.closest('[role="menu"]') !== menu || it.disabled) return;
    if (doc.activeElement !== it) enfocar(it);
    if (f && f.ancla !== it) cerrarFlotante(f.el, false);
    if (it.hasAttribute("data-ob-submenu") && !flotanteAbierto(subDe(it))) {
      clearTimeout(espera);
      espera = setTimeout(() => doc.activeElement === it && abrirSub(it, false), 90);
    }
  });
}
O.menu = {
  abrir: (menu, ancla) => abrirMenu(elemento(menu), elemento(ancla) || ancla, null),
  cerrar: (menu) => cerrarFlotante(elemento(menu), true)
};

/* ========================================================================================== */
/* Popover                                                                                       */
/* ========================================================================================== */
function abrirPopover(pop, boton) {
  cerrarFlotantes();
  abrirFlotante(pop, boton, { lado: pop.getAttribute("data-lado") || "bottom", alinear: pop.getAttribute("data-alinear") || "start" });
  enfocar(pop.querySelector("[data-ob-foco-inicial]") || pop);
  emitir(pop, "abrir", { disparador: boton });
}
function iniciarPopover(boton) {
  const pop = elemento(boton.getAttribute("data-ob-popover"));
  if (!pop) return;
  pop.hidden = true;
  if (!pop.getAttribute("role")) pop.setAttribute("role", "dialog");
  if (!pop.hasAttribute("tabindex")) pop.tabIndex = -1;
  boton.setAttribute("aria-haspopup", "dialog");
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", pop.id);
  boton.addEventListener("click", () => (flotanteAbierto(pop) ? cerrarFlotante(pop, false) : abrirPopover(pop, boton)));
  if (pop.__obPop) return;
  pop.__obPop = true;
  // Tab fuera del popover lo cierra: no es modal.
  pop.addEventListener("focusout", (e) => {
    const f = flotanteAbierto(pop);
    if (!f || !e.relatedTarget || dentroDe(pop, e.relatedTarget) || f.ancla?.contains(e.relatedTarget)) return;
    cerrarFlotante(pop, false);
  });
  pop.addEventListener("click", (e) => e.target.closest("[data-ob-cerrar]") && cerrarFlotante(pop, true));
}
O.popover = {
  abrir: (pop, ancla) => abrirPopover(elemento(pop), ancla),
  cerrar: (pop) => cerrarFlotante(elemento(pop), true)
};
