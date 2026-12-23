/* ---------------------------------------------------------------------------------------- */
/* Dos armazones: el del catálogo y el de una herramienta                                       */
/* ---------------------------------------------------------------------------------------- */
/*
 * Las pantallas de ejemplo (#pantalla-…) se ven como las vería quien trabaja con ellas: su menú, su
 * miga y su buscador. Un atributo en .ob-app dice en cuál se está y el estilo esconde lo del otro.
 */
const app = $("[data-ob-app]");
const enHerramienta = () => app.dataset.catModo === "herramienta";
let ultimaDelCatalogo = "inicio";

let modoPedido = "catalogo";
function ponerModo(modo, animado) {
  if (modo === modoPedido && app.dataset.catModo === modo) return;
  modoPedido = modo;
  const nav = (m) => $(`.ob-lateral__nav[data-cat-solo="${m}"]`);
  const cambiar = () => {
    // Si mientras tanto se pidió otro, manda el último
    if (app.dataset.catModo === modoPedido) return;
    app.dataset.catModo = modoPedido;
    $(".ob-buscador").setAttribute("aria-label", enHerramienta() ? "Buscar pedido, cliente o pantalla (Ctrl K)" : "Buscar o ir a… (Ctrl K)");
    O.recolocar();
    if (!animado || quieto()) return;
    // Se mueve lo de adentro del enlace, no el enlace: el indicador mide su sitio mientras tanto
    $$(".ob-lateral__enlace", nav(modoPedido)).forEach((enlace, i) =>
      [...enlace.children].forEach((el) =>
        el.animate([{ opacity: 0, translate: "8px 0" }, { opacity: 1, translate: "0 0" }], { duration: 240, delay: Math.min(i, 10) * 26, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" })
      )
    );
  };
  // Un menú se retira hacia la izquierda y el otro llega, enlace por enlace, desde la derecha
  const sale = animado && !quieto() && nav(app.dataset.catModo);
  if (!sale) return cambiar();
  sale.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "-8px 0" }], { duration: 140, easing: "ease-in" }).finished.then(cambiar, cambiar);
}
/** El número al lado de una sección: cuántas cosas hay ahí. */
const ponerCuenta = (cual, n) => $$(`[data-cat-cuenta="${cual}"]`).forEach((x) => (x.textContent = n ? formatear(n, 0) : ""));
ponerCuenta("pedidos", D.pedidos.length);
doc.addEventListener("cat:pedidos", () => ponerCuenta("pedidos", D.pedidos.length));

let primeraVista = true;
doc.addEventListener("ob:vista", (e) => {
  const esPantalla = e.detail.id.startsWith("pantalla-");
  if (!esPantalla) ultimaDelCatalogo = e.detail.id;
  $("[data-cat-volver]").setAttribute("href", `#${ultimaDelCatalogo}`);
  ponerModo(esPantalla ? "herramienta" : "catalogo", !primeraVista);
  primeraVista = false;
});

/* ---------------------------------------------------------------------------------------- */
/* Con movimiento o sin él                                                                     */
/* ---------------------------------------------------------------------------------------- */
/*
 * El botón dice lo que va a pasar. Muchos Windows de oficina traen las animaciones apagadas para todo el
 * equipo: ahí el catálogo sale quieto, y el mismo botón las enciende solo para esta página.
 */
const enciende = matchMedia("(prefers-reduced-motion: reduce)");
function pintarMovimiento() {
  const texto = quieto() ? "Ver las animaciones" : "Reducir movimiento";
  $$("[data-cat-reducir]").forEach((b) => {
    if (b.dataset.obPista) b.dataset.obPista = texto;
    $(".ob-lateral__accion-texto", b)?.replaceChildren(texto);
  });
  $$("[data-cat-apagadas]").forEach((x) => (x.hidden = !(enciende.matches && quieto())));
}
doc.addEventListener("click", (e) => {
  if (!e.target.closest("[data-cat-reducir]")) return;
  raiz.dataset.movimiento = quieto() ? "pleno" : "reducido";
});
new MutationObserver(pintarMovimiento).observe(raiz, { attributes: true, attributeFilter: ["data-movimiento"] });
enciende.addEventListener("change", pintarMovimiento);
doc.addEventListener("ob:vista", pintarMovimiento);
pintarMovimiento();
