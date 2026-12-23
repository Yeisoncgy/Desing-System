/* ========================================================================================== */
/* Arranque: cada atributo con su iniciador                                                      */
/* ========================================================================================== */
/* Las vistas van al final: al mostrarse, lo de dentro ya está listo. */
const INICIADORES = [
  ["[data-ob-app]", iniciarApp],
  ["[data-ob-mod]", iniciarTecla],
  ["[data-ob-atajo]", iniciarAtajo],
  ["[data-ob-bandeja]", iniciarBandeja],
  [".ob-casilla > input", iniciarCasilla],
  [".ob-radio > input", iniciarRadio],
  [".ob-interruptor > input", iniciarInterruptor],
  ["[data-ob-menu]", iniciarDisparadorMenu],
  ["[data-ob-menu-contextual]", iniciarMenuContextual],
  ["[data-ob-popover]", iniciarPopover],
  ["[data-ob-emergente]", iniciarEmergente],
  ["[data-ob-pestanas]", iniciarPestanas],
  ["[data-ob-secciones]", iniciarSecciones],
  ["[data-ob-segmentado]", iniciarSegmentado],
  ["[data-ob-tira]", iniciarTira],
  ["[data-ob-tema]", iniciarConmutadorTema],
  ["select[data-ob-selector]", iniciarSelector],
  ["[data-ob-fecha]", iniciarFecha],
  ["[data-ob-deslizador]", iniciarDeslizador],
  ["[data-ob-numero]", iniciarNumero],
  ["[data-ob-pin]", iniciarPin],
  ["[data-ob-etiquetas]", iniciarEtiquetas],
  ["[data-ob-archivo]", iniciarArchivo],
  ["[data-ob-acordeon]", iniciarAcordeon],
  ["[data-ob-tabla]", iniciarTabla],
  ["[data-ob-lote]", iniciarLote],
  ["[data-ob-cuentas]", iniciarCuentas],
  ["[data-ob-filtros]", iniciarFiltros],
  ["[data-ob-cifra]", iniciarCifra],
  ["[data-ob-escalonar]", (el) => escalonar(el)],
  ["[data-ob-grafica]", iniciarGrafica],
  ["[data-ob-ver-tabla]", iniciarVerTabla],
  ["[data-ob-arbol]", iniciarArbol],
  ["[data-ob-division]", iniciarDivision],
  ["[data-ob-tablero]", iniciarTablero],
  ["[data-ob-cronograma]", iniciarCronograma],
  ["[data-ob-permiso]", iniciarPermiso],
  ["[data-ob-cita]", iniciarCita],
  ["[data-ob-hilo]", iniciarHilo],
  ["[data-ob-redactor]", iniciarRedactor],
  ["[data-ob-vistas]", iniciarVistas]
].map(([selector, fn]) => ({ selector, fn, hechos: new WeakSet() }));

let todos = INICIADORES.map((x) => x.selector).join(", ");
const vacias = new Map(); // piezas que llegaron sin nada adentro, con su iniciador: arrancan cuando se llenan

function arrancarPieza(el, quien) {
  if (quien.hechos.has(el)) return;
  quien.hechos.add(el);
  try {
    if (quien.fn(el) !== false) return;
    quien.hechos.delete(el);
    vacias.set(el, quien);
  } catch (error) {
    console.error(`Obsidiana: no se pudo iniciar ${quien.selector}`, el, error);
  }
}

/** Prepara lo que haya en un contexto. Repetirlo no hace nada: cada pieza arranca una sola vez. */
function iniciar(ctx = doc) {
  // Casi todo lo que se agrega (filas, opciones, trazos) no trae piezas, o trae una: se sabe con una sola
  // mirada, y a cada pieza se le busca su iniciador en vez de buscar cuarenta veces en cada fila
  const piezas = $$(todos, ctx);
  if (ctx !== doc && ctx.matches?.(todos)) piezas.unshift(ctx);
  if (piezas.length) for (const quien of INICIADORES) for (const el of piezas) if (el.matches(quien.selector)) arrancarPieza(el, quien);
  llenar(ctx);
  luz.observar(ctx);
}
/** Lo que llegó vacío arranca cuando le cae algo adentro. */
function llenar(ctx) {
  for (const [el, quien] of vacias) {
    if (el === ctx || !el.contains(ctx)) continue;
    vacias.delete(el);
    arrancarPieza(el, quien);
  }
}
O.iniciar = (ctx) => iniciar(ctx ? elemento(ctx) : doc);
/** Suma un componente propio: Obsidiana.registrar("[data-mi-pieza]", (el) => { … }). */
O.registrar = (selector, fn) => {
  INICIADORES.push({ selector, fn, hechos: new WeakSet() });
  todos += `, ${selector}`;
  if (raiz.hasAttribute("data-ob-listo")) iniciar();
};
O.utilidades = { normalizar, formatear, leerNumero, calcular, numeroEscrito, resultadoDe, escapar, icono, almacen, pixel };

function arrancar() {
  if (!raiz.getAttribute("data-theme")) raiz.setAttribute("data-theme", almacen.leer(CLAVE_TEMA) === "claro" ? "claro" : "oscuro");
  // Lo que se agregue después también arranca solo. Se mira desde antes de empezar: una vista puede
  // armarse mientras se abre, y eso ya cuenta como «después».
  let pendientes = [];
  const vistos = new WeakSet(); // ordenar una tabla vuelve a meter filas que ya se miraron
  new MutationObserver((cambios) => {
    const vacio = !pendientes.length;
    for (const c of cambios) for (const n of c.addedNodes) if (n.nodeType === 1 && !n.matches(".ob-pista, .ob-voz, svg, svg *")) pendientes.push(n);
    if (!vacio || !pendientes.length) return;
    queueMicrotask(() => {
      const lista = pendientes;
      pendientes = [];
      lista.forEach((n) => {
        if (!n.isConnected) return;
        if (vistos.has(n)) return llenar(n);
        vistos.add(n);
        iniciar(n);
      });
    });
  }).observe(doc.body, { childList: true, subtree: true });
  iniciar();
  doc.fonts?.ready.then(recolocar);
  raiz.setAttribute("data-ob-listo", "");
  emitir(doc, "listo", { version: O.version });
}
if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", arrancar);
else arrancar();
