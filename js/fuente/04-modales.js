/* ========================================================================================== */
/* Nacer: una forma sale de lo que la llamó y vuelve ahí                                         */
/* ========================================================================================== */
/*
 * La pieza ya está en su sitio y a su tamaño; lo que se anima es el recorte por el que se ve: al
 * empezar mide lo mismo que el origen y está encima de él, y al terminar se abre del todo. El
 * contenido no se estira ni se aplasta. Con `curvo`, el viaje lleva un arco (la cápsula de proceso).
 */
function geometria(el, origen) {
  const f = el.getBoundingClientRect();
  const o = origen.rect;
  const w = Math.min(o.width, f.width);
  const h = Math.min(o.height, f.height);
  const x = (f.width - w) / 2;
  const y = (f.height - h) / 2;
  return {
    dx: o.left + o.width / 2 - (f.left + f.width / 2),
    dy: o.top + o.height / 2 - (f.top + f.height / 2),
    recorte: `inset(${y}px ${x}px ${y}px ${x}px round ${origen.radio}px)`
  };
}
/** Sitio y forma de lo que lanzó algo: un elemento, o un punto de la pantalla. */
function origenDe(cosa) {
  if (!cosa) return null;
  if (cosa.rect) return cosa;
  if (!cosa.getBoundingClientRect) return { rect: { left: cosa.x - 20, top: cosa.y - 12, width: 40, height: 24 }, radio: 8 };
  const rect = cosa.getBoundingClientRect();
  if (!rect.width || rect.bottom < 0 || rect.top > window.innerHeight) return null;
  const cs = getComputedStyle(cosa);
  const cara = cs.getPropertyValue("--cara").trim();
  return { rect, radio: parseFloat(cs.borderTopLeftRadius) || 8, cara: /^transparent$|[,/]\s*0\)$/.test(cara) ? "" : cara };
}
const ABIERTO = "inset(-64px -64px -64px -64px round 82px)";
/** El recorte cuando la forma llega a su sitio: justo su caja, con sus esquinas. */
const justo = (el) => `inset(0px 0px 0px 0px round ${parseFloat(getComputedStyle(el).borderTopLeftRadius) || 18}px)`;
/** Lo que se ve en este instante. Suelta lo que venía corriendo, para que lo nuevo salga de ahí. */
function enElCamino(el) {
  const viaje = el.__obViaje;
  if (!viaje) return null;
  const cs = getComputedStyle(el);
  const foto = { transform: cs.transform, clipPath: cs.clipPath === "none" ? justo(el) : cs.clipPath, opacity: cs.opacity };
  viaje.forEach((a) => a?.cancel());
  el.__obViaje = null;
  return foto;
}

function nacer(el, origen, { duracion, curvo = false } = {}) {
  const antes = enElCamino(el);
  // En el kit de React llega al documento ya abierta: se esconde un instante, sin pintarse, para que lo de adentro entre
  // después de la forma, como en una que estaba escondida
  if (!antes && el.getAttribute("data-estado") === "abierta" && el.getAttribute("data-nace") !== "") {
    el.style.display = "none";
    reflujo(el);
    el.setAttribute("data-nace", "");
    el.removeAttribute("data-estado");
    el.style.display = "";
    reflujo(el);
    el.setAttribute("data-estado", "abierta");
  }
  const g = geometria(el, origen);
  const op = { duration: duracion || tiempo("--t-ventana", 380), easing: curva("--curva-morfo") };
  el.setAttribute("data-nace", "");
  const anims = curvo
    ? [
        animar(el, [{ clipPath: g.recorte }, { clipPath: justo(el), offset: 0.84 }, { clipPath: ABIERTO }], op),
        // Dos curvas distintas, una por eje: el viaje se vuelve un arco
        animar(el, [{ transform: `translateX(${g.dx}px)` }, { transform: "translateX(0)" }], { ...op, easing: "cubic-bezier(0.3, 0, 0.1, 1)", composite: "add" }),
        animar(el, [{ transform: `translateY(${g.dy}px)` }, { transform: "translateY(0)" }], { ...op, easing: "cubic-bezier(0.55, 0, 0.2, 1)", composite: "add" })
      ]
    : [animar(el, [antes || { transform: `translate(${g.dx}px, ${g.dy}px)`, clipPath: g.recorte, opacity: 1 }, { clipPath: justo(el), offset: 0.84 }, { transform: "none", clipPath: ABIERTO, opacity: 1 }], op)];
  const fin = () => {
    if (el.__obViaje !== anims) return;
    el.setAttribute("data-nace", "hecho"); // ya nació: la entrada por escala no le toca
    el.__obViaje = null;
  };
  // La cara arranca con el color de lo que se pulsó (una propiedad registrada: se mezcla sola)
  if (origen.cara && !antes) anims.push(animar(el, [{ "--cara": origen.cara }, { "--cara": getComputedStyle(el).getPropertyValue("--cara") }], { duration: op.duration * 0.55, easing: "ease-out" }));
  el.__obViaje = anims;
  return Promise.all(anims.map((a) => a?.finished)).then(fin, () => {});
}
/** `seVe`: hasta qué parte del camino va entera. */
function volver(el, origen, { duracion = tiempo("--t-vista", 240), seVe = 0.85 } = {}) {
  const desde = enElCamino(el) || { transform: "none", clipPath: justo(el), opacity: 1 };
  el.setAttribute("data-nace", "");
  const g = geometria(el, origen);
  const a = animar(
    el,
    [desde, { opacity: desde.opacity, offset: seVe }, { transform: `translate(${g.dx}px, ${g.dy}px)`, clipPath: g.recorte, opacity: 0 }],
    { duration: duracion, easing: "cubic-bezier(0.4, 0, 0.1, 1)", fill: "forwards" }
  );
  el.__obViaje = [a];
  return a ? a.finished.then(() => true, () => false) : Promise.resolve(true); // false: la reabrieron a mitad
}

/**
 * La ventana se convierte en lo que acaba de crear: primero se van las letras y después se ensancha hasta
 * ser esa fila, que aparece justo cuando le llega.
 */
const CONVERTIRSE = 460;
function convertirse(el, destino) {
  const desde = enElCamino(el) || { transform: "none", clipPath: justo(el), opacity: 1 };
  const { rect: f, cara, radio } = origenDe(destino);
  el.setAttribute("data-nace", "");
  const p = el.getBoundingClientRect();
  const sobra = Math.max(0, (p.height - f.height) / 2);
  const fondo = getComputedStyle(destino.cells?.[0] || destino).backgroundColor;
  const alli = {
    transform: `translate(${f.left + f.width / 2 - p.left - p.width / 2}px, ${f.top + f.height / 2 - p.top - p.height / 2}px) scaleX(${f.width / p.width})`,
    clipPath: `inset(${sobra}px 0px ${sobra}px 0px round ${destino.cells ? 0 : radio}px)`,
    "--cara": cara || (/^transparent$|[,/]\s*0\)$/.test(fondo) ? "var(--sup-2)" : fondo)
  };
  const op = { duration: CONVERTIRSE, easing: curva("--curva-media") };
  animar(destino, [{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], op);
  const a = animar(el, [{ ...desde, "--cara": getComputedStyle(el).getPropertyValue("--cara") }, { ...alli, opacity: 1, offset: 0.84 }, { ...alli, opacity: 0 }], { ...op, fill: "forwards" });
  el.__obViaje = [a];
  return a ? a.finished.then(() => true, () => false) : Promise.resolve(true);
}

/* Lo mismo para una pieza propia, que ya está puesta en su sitio. Con movimiento reducido no hacen nada */
O.movimiento.origen = origenDe;
/** Sale de un botón, una fila o un punto. nacer(pieza, origen, { duracion, curvo }) */
O.movimiento.nacer = (el, origen, op) => {
  const de = !reducido() && origenDe(origen);
  return de ? nacer(el, de, op) : Promise.resolve();
};
/** Se recoge en otra; al terminar ya no se ve y se puede esconder. Da false si la reabrieron a mitad de camino. */
O.movimiento.volver = (el, destino) => {
  const a = !reducido() && origenDe(destino);
  return a ? volver(el, a) : Promise.resolve(true);
};
/** Se vuelve lo que creó: la ventana se ensancha hasta ser esa fila. Da null si la fila no se ve: ahí se cierra como siempre. */
O.movimiento.convertirse = (el, destino) => (!reducido() && origenDe(destino) ? convertirse(el, destino) : null);
/** Deja la pieza quieta, como si no hubiera nacido de nada: ya puede entrar o salir por escala. */
O.movimiento.soltar = (el) => {
  enElCamino(el);
  el.removeAttribute("data-nace");
};

/* ========================================================================================== */
/* Capas modales: ventana, diálogo, alerta y cajón                                               */
/* ========================================================================================== */
const modales = []; // { el, velo, disparador, nacio }
const modalAbierto = (el) => modales.find((m) => m.el === el) || null;
const enCelular = window.matchMedia("(max-width: 640px)");
const esAlerta = (el) => el.classList.contains("ob-dialogo--alerta") || el.getAttribute("role") === "alertdialog";

function veloDe(el) {
  if (el.__obVelo) return el.__obVelo;
  const velo = crear("div", "ob-velo");
  velo.setAttribute("aria-hidden", "true");
  velo.addEventListener("click", (e) => {
    if (modales.at(-1)?.el !== el) return;
    // El segundo clic de un doble clic en el botón que la abrió cae aquí: no es querer cerrarla
    if (e.detail > 1 || performance.now() - modales.at(-1).abrio < 320) return;
    if (esAlerta(el) || el.hasAttribute("data-ob-fijo")) {
      // Una alerta exige elegir: un gesto leve de «aquí» en lugar de cerrarse
      if (!reducido()) animar(el, [{ scale: "1" }, { scale: "1.012" }, { scale: "1" }], { duration: 220, easing: "ease-out" });
      return;
    }
    cerrarModal(el);
  });
  return (el.__obVelo = velo);
}

/** Abre una capa modal. op: disparador (a quién vuelve el foco), origen (elemento o punto del que nace). */
function abrirModal(cual, op = {}) {
  const el = elemento(cual);
  if (!el || modalAbierto(el)) return;
  // El sitio de origen se mide antes de cerrar menús: el elemento pulsado puede estar en uno.
  const cajon = el.classList.contains("ob-cajon");
  const origen = cajon || enCelular.matches || reducido() ? null : origenDe(op.origen || op.disparador);
  const enMenu = op.disparador?.closest?.('[role="menu"]');
  const disparador = (enMenu && menuRaiz(enMenu)?.ancla) || op.disparador || doc.activeElement;
  cerrarFlotantes();
  ocultarPista(true);

  if (el.parentNode !== doc.body) doc.body.appendChild(el);
  clearTimeout(el.__obCierre);
  el.__obCierre = null;
  if (!el.getAttribute("role")) el.setAttribute("role", esAlerta(el) ? "alertdialog" : "dialog");
  el.setAttribute("aria-modal", "true");
  if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
  const titulo = $(".ob-ventana__titulo, .ob-dialogo__titulo, .ob-cajon__titulo", el);
  if (titulo && !el.getAttribute("aria-labelledby") && !el.getAttribute("aria-label")) el.setAttribute("aria-labelledby", asegurarId(titulo, "titulo"));
  const desc = $(".ob-dialogo__descripcion, .ob-cajon__descripcion", el);
  if (desc && !el.getAttribute("aria-describedby")) el.setAttribute("aria-describedby", asegurarId(desc, "desc"));

  const velo = veloDe(el);
  const nivel = modales.length;
  velo.style.zIndex = String(50 + nivel * 2);
  el.style.zIndex = String(51 + nivel * 2);
  if (velo.nextElementSibling !== el) doc.body.insertBefore(velo, el);
  velo.hidden = false;
  el.hidden = false;
  [el, velo].forEach((x) => x.removeAttribute("inert")); // si ya estaba en la página, la ventana de abajo la dejó inerte
  if (origen) el.setAttribute("data-nace", "");
  else {
    enElCamino(el);
    el.removeAttribute("data-nace");
  }
  reflujo(el); // el estado de partida queda puesto: lo que sigue es una transición y se puede interrumpir
  velo.setAttribute("data-estado", "abierta");
  el.setAttribute("data-estado", "abierta");
  if (origen) nacer(el, origen);

  const estaba = !enMenu && doc.activeElement !== doc.body && !el.contains(doc.activeElement) ? doc.activeElement : null;
  const entrada = { el, velo, disparador, vuelve: estaba || disparador, nacio: origen ? op.origen || op.disparador : null, abrio: performance.now() };
  modales.push(entrada);
  inertizarFuera([el, velo]);

  // Foco inicial: el indicado; en una alerta, «Cancelar» (Enter nunca confirma por descuido);
  // en una ventana de detalle, la propia ventana; en el resto, el primer control del cuerpo.
  let inicial = $("[data-ob-foco-inicial]", el);
  if (!inicial && esAlerta(el)) inicial = $(".ob-dialogo__pie [data-ob-cerrar]", el);
  if (!inicial && !el.classList.contains("ob-ventana")) {
    const cuerpo = $(".ob-dialogo__cuerpo, .ob-cajon__cuerpo", el);
    inicial = cuerpo && enfocables(cuerpo)[0];
  }
  enfocar(inicial || el);
  recolocar();
  despejarPie();
  emitir(el, "abrir", { disparador });
}

/**
 * Cierra una capa. Con data-sucia pregunta antes de perder cambios. Promesa: true si se cerró.
 * `hacia`: la pieza en la que se convierte (la fila que acaba de crear); si no, vuelve a donde nació.
 */
function cerrarModal(cual, forzar, hacia) {
  const el = elemento(cual);
  const m = modalAbierto(el);
  if (!m) return Promise.resolve(false);
  if (!forzar && el.hasAttribute("data-sucia") && el.getAttribute("data-sucia") !== "false") {
    return O.confirmar({
      titulo: el.getAttribute("data-sucia-titulo") || "¿Descartar los cambios?",
      descripcion: el.getAttribute("data-sucia-texto") || "Hay cambios sin guardar en esta ventana. Si la cierras ahora, se perderán.",
      textoConfirmar: "Descartar cambios",
      textoCancelar: "Seguir editando",
      peligro: true
    }).then((si) => {
      if (!si) return false;
      el.removeAttribute("data-sucia");
      return cerrarModal(el, true, hacia);
    });
  }
  cerrarFlotantes();
  modales.splice(modales.indexOf(m), 1);
  restaurarInerte();
  const { velo } = m;
  const terminar = () => {
    if (modalAbierto(el)) return;
    clearTimeout(el.__obCierre);
    el.__obCierre = null;
    el.hidden = true;
    velo.hidden = true;
    [el, velo].forEach((x) => x.removeAttribute("data-estado"));
    enElCamino(el);
    el.removeAttribute("data-nace");
    if (el.hasAttribute("data-ob-efimero")) {
      el.remove();
      velo.remove();
    }
  };
  if (reducido()) terminar();
  else {
    // Vuelve a donde nació, si eso sigue en pantalla (pudo moverse: se mide otra vez).
    const nueva = !enCelular.matches && elemento(hacia);
    const origen = (nueva || m.nacio) && !enCelular.matches ? origenDe(nueva || m.nacio) || origenDe(m.disparador) : null;
    if (origen) {
      el.setAttribute("data-estado", "cerrando");
      (nueva && origenDe(nueva) ? convertirse(el, nueva) : volver(el, origen)).then((llego) => llego && terminar());
    } else {
      enElCamino(el);
      el.removeAttribute("data-nace");
      reflujo(el);
      el.setAttribute("data-estado", "cerrando");
    }
    velo.setAttribute("data-estado", "cerrando");
    const hoja = el.classList.contains("ob-cajon") || enCelular.matches;
    el.__obCierre = setTimeout(terminar, nueva ? CONVERTIRSE + 20 : origen || hoja ? tiempo("--t-vista", 240) + 20 : tiempo("--t-salida", 140));
  }
  const vuelve = [m.vuelve, m.disparador].find((x) => x?.isConnected && visible(x));
  if (vuelve?.focus) enfocar(vuelve);
  despejarPie();
  emitir(el, "cerrar", {});
  return Promise.resolve(true);
}
O.modal = {
  abrir: abrirModal,
  /** cerrar("id") · cerrar("id", true) sin preguntar · cerrar("id", { hacia: fila }) se convierte en esa fila */
  cerrar: (cual, op) => (op && typeof op === "object" ? cerrarModal(cual, op.forzar ?? true, op.hacia) : cerrarModal(cual, op))
};

// solo sin React
doc.addEventListener("click", (e) => {
  const abrir = e.target.closest?.("[data-ob-abrir]");
  if (abrir && !abrir.matches("tr")) {
    const destino = doc.getElementById(abrir.getAttribute("data-ob-abrir"));
    if (!destino) return;
    e.preventDefault();
    abrirModal(destino, { disparador: abrir });
    return;
  }
  const cerrar = e.target.closest?.("[data-ob-cerrar]");
  const capa = cerrar?.closest(".ob-ventana, .ob-dialogo, .ob-cajon");
  if (capa && modalAbierto(capa)) {
    e.preventDefault();
    cerrarModal(capa);
  }
});

/** Diálogo de confirmación creado al vuelo. Devuelve una promesa con true o false. */
O.confirmar = (op = {}) =>
  new Promise((resolver) => {
    const d = crear("div", `ob-dialogo ob-dialogo--alerta${op.peligro ? " ob-dialogo--peligro" : ""}`);
    d.setAttribute("role", "alertdialog");
    d.setAttribute("data-ob-efimero", "");
    d.hidden = true;
    d.innerHTML =
      '<div class="ob-dialogo__encabezado">' +
      `<span class="ob-dialogo__icono">${icono("alerta", 18)}</span>` +
      `<div class="ob-dialogo__textos"><h2 class="ob-dialogo__titulo">${escapar(op.titulo || "¿Confirmar?")}</h2>` +
      (op.descripcion ? `<p class="ob-dialogo__descripcion">${escapar(op.descripcion)}</p>` : "") +
      '</div></div><div class="ob-dialogo__pie"><div class="ob-dialogo__pie-acciones">' +
      `<button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar>${escapar(op.textoCancelar || "Cancelar")}</button>` +
      `<button type="button" class="ob-boton ${op.peligro ? "ob-boton--destructivo" : "ob-boton--primario"}" data-ob-confirmar>${escapar(op.textoConfirmar || "Confirmar")}</button></div></div>`;
    doc.body.appendChild(d);
    let resuelto = false;
    const fin = (v) => {
      if (!resuelto) resolver(v);
      resuelto = true;
    };
    d.addEventListener("ob:cerrar", () => fin(false));
    $("[data-ob-confirmar]", d).addEventListener("click", () => {
      fin(true);
      cerrarModal(d, true);
    });
    const quien = op.desde || doc.activeElement;
    abrirModal(d, { disparador: quien, origen: quien?.matches?.("button, a, [role='menuitem'], tr") ? quien : null });
  });

/* Trampa de foco y Escape: siempre la capa de arriba primero */
doc.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (e.defaultPrevented) return;
    ocultarPista(true);
    if (paletaAbierta) cerrarPaleta();
    else if (flotantes.length) cerrarFlotante(flotantes.at(-1).el, true);
    else if (modales.length) cerrarModal(modales.at(-1).el);
    else if (!cerrarLateralMovil() && !recogerProcesos()) return;
    e.preventDefault();
    return;
  }
  if (e.key !== "Tab" || !modales.length || paletaAbierta) return;
  const arriba = modales.at(-1).el;
  const lista = enfocables(arriba);
  const activo = doc.activeElement;
  let destino = null;
  if (!lista.length) destino = arriba;
  else if (e.shiftKey && (activo === lista[0] || activo === arriba)) destino = lista.at(-1);
  else if (!e.shiftKey && activo === lista.at(-1)) destino = lista[0];
  else if (!arriba.contains(activo) && !flotantes.length) destino = lista[0];
  if (destino) {
    e.preventDefault();
    enfocar(destino);
  }
});
