/* ========================================================================================== */
/* Pestañas (también el carril de la ventana de detalle)                                         */
/* ========================================================================================== */
function iniciarPestanas(lista) {
  const carril = lista.classList.contains("ob-ventana__pestanas");
  const vertical = () => (carril && !enCelular.matches) || (!carril && lista.getAttribute("aria-orientation") === "vertical");
  if (vertical()) lista.setAttribute("aria-orientation", "vertical");
  lista.setAttribute("role", "tablist");
  const tabs = () => $$('[role="tab"]', lista);
  const activa = () => $('[role="tab"][aria-selected="true"]', lista);
  if (!activa()) tabs()[0]?.setAttribute("aria-selected", "true");
  const sincronizar = () =>
    tabs().forEach((t) => {
      const elegida = t.getAttribute("aria-selected") === "true";
      if (!elegida) t.setAttribute("aria-selected", "false");
      t.tabIndex = elegida ? 0 : -1;
      const panel = doc.getElementById(t.getAttribute("aria-controls"));
      if (!panel) return;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", asegurarId(t, "pestana"));
      if (!panel.hasAttribute("tabindex")) panel.tabIndex = 0;
      panel.hidden = !elegida;
    });
  sincronizar();
  const linea = !carril && !lista.classList.contains("ob-pestanas--pildora");
  const g = indicador(lista, carril ? "ob-ventana__indicador" : "ob-pestanas__indicador", activa, linea ? "linea" : "caja");
  /** Si la fila no cabe, la elegida se lleva a la vista. */
  const aLaVista = (t) => {
    if (lista.scrollWidth <= lista.clientWidth) return;
    const x = t.offsetLeft - (lista.clientWidth - t.offsetWidth) / 2;
    lista.scrollTo({ left: x, behavior: reducido() ? "auto" : "smooth" });
  };
  const elegir = (t, foco) => {
    if (!t || t.disabled) return;
    if (foco) enfocar(t);
    if (t.getAttribute("aria-selected") === "true") return;
    const lado = tabs().indexOf(t) > tabs().indexOf(activa()) ? 1 : -1;
    const panel = doc.getElementById(t.getAttribute("aria-controls"));
    panel?.style.setProperty("--ob-dx", vertical() ? 0 : lado);
    panel?.style.setProperty("--ob-dy", vertical() ? lado : 0);
    tabs().forEach((x) => x.setAttribute("aria-selected", x === t ? "true" : "false"));
    sincronizar();
    colocarIndicador(g, true);
    aLaVista(t);
    emitir(lista, "cambio", { id: t.getAttribute("aria-controls") || t.id, pestana: t });
  };
  lista.addEventListener("click", (e) => {
    const t = e.target.closest('[role="tab"]');
    if (t && lista.contains(t)) elegir(t, false);
  });
  lista.addEventListener("keydown", (e) => {
    const v = vertical();
    const destino = destinoFlechas(e, tabs().filter((t) => !t.disabled), { vertical: v, horizontal: !v });
    if (!destino) return;
    e.preventDefault();
    elegir(destino, true);
  });
}
O.pestanas = { elegir: (pestana) => elemento(pestana)?.click() };

/* ========================================================================================== */
/* Secciones de una página larga: el guion avanza con la lectura                                 */
/* ========================================================================================== */
function iniciarSecciones(nav) {
  const pares = $$('a[href^="#"]', nav)
    .map((a) => [a, doc.getElementById(decodeURIComponent(a.hash.slice(1)))])
    .filter(([, seccion]) => seccion);
  if (!pares.length) return;
  let caja = null;
  for (let p = pares[0][1].parentElement; p && p !== doc.body && !caja; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) caja = p;
  const rueda = () => caja || doc.scrollingElement;
  const actual = () => $('a[aria-current="true"]', nav);
  const g = indicador(nav, "ob-subnav__indicador", actual, "linea");
  let elegido = null; // el que se pulsó manda hasta que la persona vuelva a desplazar
  const marcar = (a, animada) => {
    if (actual() === a) return;
    pares.forEach(([x]) => (x === a ? x.setAttribute("aria-current", "true") : x.removeAttribute("aria-current")));
    colocarIndicador(g, animada);
    if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: reducido() ? "auto" : "smooth" });
  };
  const leer = (animada = true) => {
    if (elegido) return;
    if (!visible(nav)) return actual() || marcar(pares[0][0], false); // todavía sin mostrar: empieza por la primera
    const el = rueda();
    if (el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2) return marcar(pares[pares.length - 1][0], animada);
    const techo = (caja ? caja.getBoundingClientRect().top : 0) + nav.offsetHeight + 28;
    const [a] = pares.filter(([, s]) => s.getBoundingClientRect().top <= techo).pop() || pares[0];
    marcar(a, animada);
  };
  let cuadro = 0;
  (caja || window).addEventListener("scroll", () => (cuadro ||= requestAnimationFrame(() => ((cuadro = 0), leer()))), { passive: true });
  for (const gesto of ["wheel", "touchmove", "keydown"]) (caja || window).addEventListener(gesto, (e) => nav.contains(e.target) && gesto === "keydown" || (elegido = null), { passive: true });
  nav.addEventListener("click", (e) => {
    const par = pares.find(([a]) => a === e.target.closest("a"));
    if (!par || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const [a, seccion] = par;
    elegido = a;
    marcar(a, true);
    const el = rueda();
    const alto = seccion.getBoundingClientRect().top - (caja ? caja.getBoundingClientRect().top : 0) - nav.offsetHeight;
    el.scrollTo({ top: el.scrollTop + alto, behavior: reducido() ? "auto" : "smooth" });
    if (!seccion.hasAttribute("tabindex")) seccion.tabIndex = -1;
    seccion.focus({ preventScroll: true });
  });
  leer(false);
}

/* ========================================================================================== */
/* Grupos de una sola opción con indicador: segmentado y tira de cifras                          */
/* ========================================================================================== */
function iniciarSegmentado(grupo) {
  const opciones = () => $$(".ob-segmentado__opcion", grupo);
  const radio = opciones()[0]?.getAttribute("role") === "radio";
  if (radio) grupo.setAttribute("role", "radiogroup");
  const atributo = radio ? "aria-checked" : "aria-pressed";
  const activa = () => $(`.ob-segmentado__opcion[${atributo}="true"]`, grupo);
  if (!activa()) opciones()[0]?.setAttribute(atributo, "true");
  const sincronizar = () => radio && opciones().forEach((o) => (o.tabIndex = o.getAttribute(atributo) === "true" ? 0 : -1));
  sincronizar();
  const g = indicador(grupo, "ob-segmentado__indicador", activa, "caja");
  const elegir = (o, foco) => {
    if (!o || o.disabled) return;
    if (foco) enfocar(o);
    if (o.getAttribute(atributo) === "true") return;
    opciones().forEach((x) => x.setAttribute(atributo, x === o ? "true" : "false"));
    sincronizar();
    colocarIndicador(g, true);
    emitir(grupo, "cambio", { valor: o.getAttribute("data-valor") || o.textContent.trim(), opcion: o });
  };
  grupo.addEventListener("click", (e) => {
    const o = e.target.closest(".ob-segmentado__opcion");
    if (o && grupo.contains(o)) elegir(o, false);
  });
  grupo.addEventListener("keydown", (e) => {
    if (!radio) return;
    const destino = destinoFlechas(e, opciones(), { horizontal: true });
    if (!destino) return;
    e.preventDefault();
    elegir(destino, true);
  });
  grupo.__obElegir = elegir;
}
O.segmentado = {
  elegir(cual, valor) {
    const grupo = elemento(cual);
    const o = $$(".ob-segmentado__opcion", grupo).find((x) => (x.getAttribute("data-valor") || x.textContent.trim()) === valor);
    if (o) grupo.__obElegir?.(o, false);
  }
};

function iniciarTira(tira) {
  const botones = () => $$("button.ob-tira__elemento", tira);
  if (!botones().length) return false;
  const activa = () => $('button.ob-tira__elemento[aria-pressed="true"]', tira);
  botones().forEach((b) => b.hasAttribute("aria-pressed") || b.setAttribute("aria-pressed", "false"));
  const g = indicador(tira, "ob-tira__indicador", activa, "caja");
  tira.addEventListener("click", (e) => {
    const b = e.target.closest("button.ob-tira__elemento");
    if (!b || b.getAttribute("aria-pressed") === "true") return;
    botones().forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
    colocarIndicador(g, true);
    emitir(tira, "cambio", { valor: b.getAttribute("data-valor") || "", elemento: b });
  });
}

/* ========================================================================================== */
/* Tema: la luz barre la pantalla en diagonal                                                    */
/* ========================================================================================== */
const CLAVE_TEMA = "obsidiana:tema";
const temaActual = () => (raiz.getAttribute("data-theme") === "claro" ? "claro" : "oscuro");
let barridos = 0;

function fijarTema(tema, { animar: conLuz = true, desde = null } = {}) {
  if ((tema !== "claro" && tema !== "oscuro") || tema === temaActual()) return;
  const cambiar = () => {
    raiz.setAttribute("data-theme", tema);
    almacen.guardar(CLAVE_TEMA, tema);
  };
  barrer(cambiar, { conLuz, desde });
}
/** Cambia de color la página entera detrás de una luz que la cruza en diagonal: el tema, o la marca. */
let quitarMarca = 0;
function barrer(cambiar, { conLuz = true, desde = null } = {}) {
  const aplicar = () => {
    // El color cambia de una: debajo del barrido, cien transiciones sueltas son trabajo que nadie ve. La marca se
    // quita después, ya sin prisa: quitarla enseguida obligaría a calcular la página dos veces
    raiz.setAttribute("data-ob-tema-cambia", "");
    cambiar();
    clearTimeout(quitarMarca);
    quitarMarca = setTimeout(() => raiz.removeAttribute("data-ob-tema-cambia"), 900);
  };
  if (!conLuz || reducido() || typeof doc.startViewTransition !== "function") return aplicar();
  const turno = ++barridos;
  if (!efectosLigeros()) raiz.setAttribute("data-ob-barrido", ""); // sin él, los dos temas se funden
  if (desde) desde.style.viewTransitionName = "ob-tema";
  // Mientras dura, todo clic cae en <html>: se corta el barrido y el clic llega a donde iba
  const seguir = (e) => {
    if (e.target !== raiz) return;
    paso?.skipTransition();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const debajo = doc.elementFromPoint(e.clientX, e.clientY);
      if (debajo && debajo !== raiz) debajo.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, clientX: e.clientX, clientY: e.clientY }));
    }));
  };
  raiz.addEventListener("click", seguir);
  const quitar = () => {
    raiz.removeEventListener("click", seguir);
    if (desde) desde.style.viewTransitionName = "";
    if (turno === barridos) raiz.removeAttribute("data-ob-barrido");
  };
  let paso = null;
  try {
    paso = doc.startViewTransition(aplicar);
    paso.finished.then(quitar, quitar);
    paso.ready.catch(() => {});
  } catch {
    quitar();
    aplicar();
  }
}
O.tema = {
  actual: temaActual,
  fijar: fijarTema,
  /** El mismo barrido para otro cambio de toda la página: barrer(() => ponerMarca("cliente")). */
  barrer,
  alternar: () => fijarTema(temaActual() === "claro" ? "oscuro" : "claro")
};
function iniciarConmutadorTema(caja) {
  const opciones = $$("[data-tema]", caja);
  const sincronizar = () => opciones.forEach((o) => o.setAttribute("aria-pressed", o.getAttribute("data-tema") === temaActual() ? "true" : "false"));
  sincronizar();
  const g = indicador(caja, "ob-tema__pulgar", () => $(`[data-tema="${temaActual()}"]`, caja), "caja");
  caja.addEventListener("click", (e) => {
    const o = e.target.closest("[data-tema]");
    if (!o || o.getAttribute("data-tema") === temaActual()) return;
    o.setAttribute("data-gesto", "");
    setTimeout(() => o.removeAttribute("data-gesto"), 540);
    fijarTema(o.getAttribute("data-tema"), { desde: caja });
  });
  caja.__obSincronizar = () => {
    sincronizar();
    colocarIndicador(g, true);
  };
}
new MutationObserver((cambios) => {
  olvidarTokens();
  luz.renovar(); // los colores y los radios pueden ser otros
  if (!cambios.some((c) => c.attributeName === "data-theme")) return;
  $$("[data-ob-tema]").forEach((c) => c.__obSincronizar?.());
  emitir(doc, "tema", { tema: temaActual() });
}).observe(raiz, { attributes: true, attributeFilter: ["data-theme", "data-marca", "data-densidad", "style"] });

/* ========================================================================================== */
/* Armazón: barra lateral, panel del celular y vistas por ancla (#id)                           */
/* ========================================================================================== */
const CLAVE_LATERAL = "obsidiana:lateral";
const estrecha = window.matchMedia("(max-width: 1240px)"); // un portátil de 1440 al 125 % ya necesita ese sitio
const movil = window.matchMedia("(max-width: 760px)");
const appRaiz = () => $("[data-ob-app]");
const estaPlegada = () => appRaiz()?.getAttribute("data-lateral") === "plegada";

function ponerPlegada(app, plegada) {
  if (plegada) app.setAttribute("data-lateral", "plegada");
  else app.removeAttribute("data-lateral");
  $$("[data-ob-plegar]", app).forEach((b) => b.setAttribute("aria-expanded", plegada ? "false" : "true"));
  ocultarPista(true);
  recolocar();
}
function plegarLateral(plegar) {
  const app = appRaiz();
  if (!app) return;
  if (movil.matches) return abrirLateralMovil();
  const nuevo = plegar == null ? !estaPlegada() : !!plegar;
  if (nuevo === estaPlegada()) return;
  moverLateral(app, nuevo, () => ponerPlegada(app, nuevo));
  almacen.guardar(CLAVE_LATERAL, nuevo ? "plegada" : "abierta");
  emitir(app, "lateral", { plegada: nuevo });
}
/** Lo que se ve al plegar la barra. `cambiar` es quien la pliega: aquí un atributo, en el kit de React su estado. */
function moverLateral(app, plegar, cambiar) {
  // Solo se mueve el borde izquierdo de la hoja: la losa se estira o se encoge desde su lado derecho, que está pegado
  // a la ventana, y lo de adentro corre con ese borde. La campana y el tema se quedan quietos
  const hoja = $(".ob-app__principal", app);
  const lateral = $(".ob-lateral", app);
  const duracion = tiempo("--t-ventana", 380);
  const op = { duration: duracion, easing: curva("--curva-morfo") };
  const van = new DOMMatrix(getComputedStyle(hoja, "::before").transform).a; // por dónde va, si estaba a medio camino
  const borde = hoja.getBoundingClientRect().right - hoja.offsetWidth * van;
  // Viaja la fila entera, para que el nombre vaya pegado a su icono
  flip([...$$(":scope > .ob-app__contenido, :scope > .ob-superior > :not(.ob-superior__acciones)", hoja), ...$$(".ob-lateral__enlace, .ob-lateral__accion, .ob-lateral__indicador", app)].filter(visible), cambiar, { duracion });
  if (!reducido()) {
    const r = hoja.getBoundingClientRect();
    [hoja.__obLosa, lateral.__obAsoma].forEach((a) => a?.cancel());
    hoja.__obLosa = animar(hoja, [{ transform: `scaleX(${(r.right - borde) / r.width})` }, { transform: "scaleX(1)" }], { ...op, pseudoElement: "::before" });
    // Al abrirse, el borde de la hoja va destapando la barra
    lateral.__obAsoma = plegar ? null : animar(lateral, [{ clipPath: `inset(0 ${r.left - borde}px 0 0)` }, { clipPath: "inset(0 0px 0 0)" }], op);
    if (!plegar) $$(".ob-lateral__grupo-titulo", app).filter(visible).forEach((t) => animar(t, [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: duracion }));
  }
  asomarActivo();
}
O.movimiento.lateral = moverLateral;
/* El enlace activo queda siempre a la vista. Si hay que mover la lista se lleva al centro: así se ve
   también qué tiene antes y después */
function asomarActivo() {
  const aire = 40;
  $$(".ob-lateral__nav").forEach((nav) => {
    const a = $('.ob-lateral__enlace[aria-current="page"]', nav);
    if (!a || nav.scrollHeight <= nav.clientHeight) return;
    const n = nav.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    if (!r.height) return;
    if (r.top < n.top + aire || r.bottom > n.bottom - aire) nav.scrollTop += r.top + r.height / 2 - (n.top + n.height / 2);
  });
}
O.movimiento.asomar = asomarActivo;
/* Celular: la barra entra por la izquierda como un panel y se queda con el foco */
let lateralDevuelve = null;
function abrirLateralMovil() {
  const app = appRaiz();
  if (!app || app.hasAttribute("data-lateral-abierta")) return;
  lateralDevuelve = doc.activeElement;
  app.setAttribute("data-lateral-abierta", "");
  $$(".ob-superior, .ob-app__contenido", app).forEach((x) => x.setAttribute("inert", ""));
  const lateral = $(".ob-lateral", app);
  asomarActivo();
  enfocar($('.ob-lateral__enlace[aria-current="page"]', lateral) || enfocables(lateral)[0]);
  recolocar();
}
function cerrarLateralMovil() {
  const app = appRaiz();
  if (!app?.hasAttribute("data-lateral-abierta")) return false;
  app.removeAttribute("data-lateral-abierta");
  $$(".ob-superior, .ob-app__contenido", app).forEach((x) => x.removeAttribute("inert"));
  if (lateralDevuelve?.isConnected) enfocar(lateralDevuelve);
  lateralDevuelve = null;
  return true;
}
function iniciarApp(app) {
  const segunAncho = () => {
    if (!movil.matches) cerrarLateralMovil();
    ponerPlegada(app, !movil.matches && (estrecha.matches || almacen.leer(CLAVE_LATERAL) === "plegada"));
  };
  segunAncho();
  estrecha.addEventListener("change", segunAncho);
  movil.addEventListener("change", segunAncho);
  $$(".ob-lateral__nav", app).forEach((nav) => indicador(nav, "ob-lateral__indicador", () => $('.ob-lateral__enlace[aria-current="page"]', nav)));
  $$("[data-ob-plegar]", app).forEach((b) => b.addEventListener("click", () => plegarLateral()));

  // Botón del menú en el celular
  const superior = $(".ob-superior", app);
  if (superior && $(".ob-lateral", app) && !$(".ob-superior__menu", superior)) {
    const b = crear("button", "ob-boton ob-boton--icono ob-superior__menu", icono("menu", 18));
    b.type = "button";
    b.setAttribute("aria-label", "Abrir el menú");
    b.addEventListener("click", abrirLateralMovil);
    superior.insertBefore(b, superior.firstChild);
  }
  // El velo del panel es el ::after de .ob-app: un clic que llega a la propia .ob-app es fuera
  app.addEventListener("click", (e) => {
    if (e.target === app || e.target.closest(".ob-lateral__enlace")) cerrarLateralMovil();
  });
}
/** Marca el enlace activo de la barra lateral y desliza el indicador. */
function activarEnlace(href) {
  $$(".ob-lateral a.ob-lateral__enlace").forEach((a) => {
    if (a.getAttribute("href") === href) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  $$(".ob-lateral__nav").forEach((nav) => nav.__obIndicador && colocarIndicador(nav.__obIndicador, true));
  asomarActivo();
}
O.lateral = {
  plegar: () => plegarLateral(true),
  desplegar: () => plegarLateral(false),
  alternar: () => plegarLateral(),
  plegada: estaPlegada,
  activar: activarEnlace
};

/**
 * Deja la caja a esa altura. Si lo de adentro todavía no da (una gráfica que se está dibujando, datos
 * que llegan), lo intenta otra vez cada vez que crece, durante un momento.
 */
function llevarA(caja, contenido, altura) {
  caja.scrollTop = altura;
  if (caja.scrollTop >= altura - 1) return () => {};
  const ojo = new ResizeObserver(() => {
    caja.scrollTop = altura;
    if (caja.scrollTop >= altura - 1) ojo.disconnect();
  });
  ojo.observe(contenido);
  const reloj = setTimeout(() => ojo.disconnect(), 900);
  return () => (clearTimeout(reloj), ojo.disconnect());
}
O.movimiento.llevarA = llevarA;

/*
 * Vistas: [data-ob-vistas] con hijos [data-vista="id"]; los enlaces href="#id" las abren.
 * La navegación (enlace, miga) responde al instante; la vista saliente se funde y la entrante sube.
 * Si llega otro destino durante la salida solo cambia el destino: nunca se hace cola.
 * "#vista/ancla" abre la vista y lleva a [id="ancla"] dentro de ella.
 * data-ob-vistas="Mi herramienta" pone además el título de la pestaña: «Pedidos · Mi herramienta».
 * Una vista que solo contiene un <template> se arma la primera vez que se abre: la aplicación
 * carga igual de rápido con tres pantallas que con treinta. Se adelanta cuando la mano se detiene en
 * su enlace: al pulsar ya está lista.
 */
function iniciarVistas(cont) {
  const vistas = () => $$(":scope > [data-vista]", cont);
  const estrenadas = new WeakSet();
  const alturas = new Map(); // por dónde iba cada vista: Atrás la devuelve al mismo sitio
  const desplazable = () => cont.closest(".ob-app__contenido") || cont;
  const nombre = cont.getAttribute("data-ob-vistas");
  const tituloDeCasa = doc.title;
  let pendiente = null;
  let ultimoCambio = 0;
  let atras = false;
  window.navigation?.addEventListener("navigate", (e) => (atras = e.navigationType === "traverse"));

  const irAncla = (vista, ancla) => {
    const destino = ancla && doc.getElementById(ancla);
    if (!destino || !vista.contains(destino)) return false;
    destino.scrollIntoView({ block: "start", behavior: "auto" });
    return true;
  };
  /** La primera vez se arma y se mide sin verse, para que el trabajo no caiga con la hoja vacía. */
  const armar = (destino) => {
    const molde = $(":scope > template", destino);
    if (!molde) return;
    molde.replaceWith(molde.content.cloneNode(true));
    O.hidratarIconos?.(destino);
    iniciar(destino);
  };
  const asentar = (destino, animada, primera, ancla) => {
    armar(destino);
    const yaVisible = !destino.hidden && destino.getAttribute("data-ob-vista") !== "sale";
    vistas().forEach((v) => {
      if (v === destino) {
        v.hidden = false;
        v.setAttribute("data-ob-vista", animada ? "entra" : "");
        if (animada) reanimar(v);
      } else {
        v.hidden = true;
        v.removeAttribute("data-ob-vista");
      }
    });
    if (!irAncla(destino, ancla) && !primera) llevarA(desplazable(), destino, (atras && alturas.get(destino)) || 0);
    setTimeout(recolocar, 0);
    // Las cifras ruedan la primera vez que se ve la pantalla, no en cada visita
    if ((!yaVisible || primera) && !estrenadas.has(destino)) $$("[data-ob-cifra]", destino).forEach((c) => c.__obCifra?.reproducir());
    estrenadas.add(destino);
    emitir(cont, "vista", { id: destino.getAttribute("data-vista"), vista: destino });
  };
  // Al terminar la entrada se retira la marca: la vista no conserva ninguna animación aplicada.
  cont.addEventListener("animationend", (e) => {
    if (e.target.parentNode === cont && e.target.getAttribute("data-ob-vista") === "entra") e.target.setAttribute("data-ob-vista", "");
  });
  const mostrar = (id, primera, ancla) => {
    const lista = vistas();
    const destino = lista.find((v) => v.getAttribute("data-vista") === id) || lista[0];
    if (!destino) return;
    const href = `#${destino.getAttribute("data-vista")}`;
    activarEnlace(href);
    $$('.ob-subnav:not([data-ob-secciones]) > .ob-subnav__enlace[href^="#"], [data-ob-enlace-vista]').forEach((a) => {
      if (a.getAttribute("href") === href) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    const titulo = destino.getAttribute("data-titulo");
    if (titulo) $$("[data-ob-miga-actual]").forEach((m) => (m.textContent = titulo));
    if (nombre && titulo) doc.title = destino === lista[0] ? tituloDeCasa : `${titulo} · ${nombre}`;
    if (pendiente) {
      pendiente.destino = destino;
      pendiente.ancla = ancla;
      return;
    }
    const actual = lista.find((v) => !v.hidden && v !== destino);
    if (actual) alturas.set(actual, desplazable().scrollTop);
    // Entra por el lado hacia donde se va: hacia abajo en el menú, desde abajo; hacia arriba, desde arriba
    if (actual) destino.style.setProperty("--ob-dy", lista.indexOf(destino) > lista.indexOf(actual) ? 1 : -1);
    const ahora = Date.now();
    const seguida = ahora - ultimoCambio < tiempo("--t-vista", 220);
    ultimoCambio = ahora;
    if (primera || !actual || seguida || reducido()) return asentar(destino, !primera && !!actual, primera, ancla);
    const terminar = () => {
      if (!pendiente) return;
      const p = pendiente;
      pendiente = null;
      clearTimeout(p.temporizador);
      actual.removeEventListener("animationend", alTerminar);
      asentar(p.destino, true, false, p.ancla);
    };
    const alTerminar = (e) => e.target === actual && terminar();
    pendiente = { destino, ancla };
    // Primero contesta: el menú y la miga ya dicen a dónde se va. Armar la pantalla puede tomar varios
    // cuadros en un equipo lento, y va después de que eso se vea
    requestAnimationFrame(() =>
      setTimeout(() => {
        if (!pendiente) return;
        armar(pendiente.destino);
        pendiente.temporizador = setTimeout(terminar, tiempo("--t-vista-salida", 70) + 50);
        actual.addEventListener("animationend", alTerminar);
        actual.setAttribute("data-ob-vista", "sale");
        // Lo que iba volando se va con su página, no después
        $$(".ob-viajero[data-clave], .ob-grafica__aire").forEach((v) => animar(v, [{ opacity: 1 }, { opacity: 0 }], { duration: tiempo("--t-vista-salida", 70), fill: "forwards" }));
      })
    );
  };
  let antojo = 0;
  doc.addEventListener("pointerover", (e) => {
    clearTimeout(antojo);
    const id = e.target.closest?.('a[href^="#"]')?.getAttribute("href").slice(1).split("/")[0];
    const v = id && vistas().find((x) => x.hidden && x.getAttribute("data-vista") === id && $(":scope > template", x));
    if (v) antojo = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => !pendiente && armar(v)), 90);
  });
  cont.__obMostrar = mostrar;
  const desdeHash = (primera) => {
    const [id, ancla] = decodeURIComponent((location.hash || "").slice(1)).split("/");
    mostrar(id, primera, ancla);
  };
  window.addEventListener("hashchange", () => desdeHash(false));
  desdeHash(true);
}
/* Atrás (el botón del ratón, Alt ←, el gesto del trackpad) cierra primero lo que está encima: la página no
   cambia por debajo de una ventana. Con cambios sin guardar, la ventana pregunta como siempre (solo sin React) */
window.navigation?.addEventListener("navigate", (e) => {
  if (e.navigationType !== "traverse") return;
  if ((paletaAbierta || modales.length) && e.cancelable) {
    e.preventDefault();
    if (paletaAbierta) cerrarPaleta();
    else cerrarModal(modales.at(-1).el);
  } else cerrarFlotantes();
});
O.vistas = {
  ir(id) {
    if (location.hash === `#${id}`) $("[data-ob-vistas]")?.__obMostrar?.(...id.split("/").flatMap((x, i) => (i ? [false, x] : [x])));
    else location.hash = id;
  }
};
