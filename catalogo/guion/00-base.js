const O = window.Obsidiana;
const D = window.CATALOGO;
const Color = window.ObsidianaColor;
// El catálogo vive en el día de sus datos: los calendarios y los cronogramas marcan ese como hoy
O.config.hoy = D.HOY;
const doc = document;
const raiz = doc.documentElement;
const $ = (s, c = doc) => c.querySelector(s);
const $$ = (s, c = doc) => [...c.querySelectorAll(s)];
const { escapar, formatear, normalizar } = O.utilidades;
const ic = (n, t = 16) => O.icono(n, t);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const quieto = () => O.movimiento.reducido();
const estilo = (el, n) => getComputedStyle(el).getPropertyValue(n).trim();

/* ---------------------------------------------------------------------------------------- */
/* Marca del catálogo                                                                         */
/* ---------------------------------------------------------------------------------------- */
const MARCAS = [
  // obsidiana-permitir-bloque: el color de cada marca es justo el dato que se escribe a mano
  { id: "subproceso", nombre: "Subproceso", color: "#4884ba" },
  { id: "turquesa", nombre: "Turquesa", color: "#238f8d", h: 205, c: 0.012 },
  { id: "bosque", nombre: "Bosque", color: "#3f8f63", h: 165, c: 0.01 },
  { id: "vino", nombre: "Vino", color: "#a83a5c", h: 340, c: 0.01 },
  { id: "grafito", nombre: "Grafito", color: "#858e9b", h: 264, c: 0.004 }
];
let marcaActual = MARCAS[0];
function aplicarMarca(m, el = raiz) {
  const casa = el === raiz && m.id === "subproceso" && !m.propia;
  const poner = (n, v) => (casa || v == null ? el.style.removeProperty(n) : el.style.setProperty(n, v));
  poner("--marca", m.color);
  poner("--neutro-h", m.h);
  poner("--neutro-c", m.c);
  ["mini", "elemento", "control", "interno", "tarjeta", "ventana", "hoja"].forEach((r) => poner(`--r-${r}`, m.radio == null || m.radio === 1 ? null : `${Math.round(RADIOS[r] * m.radio)}px`));
  if (el !== raiz) return;
  marcaActual = m;
  $$("[data-cat-marca-nombre]").forEach((x) => (x.textContent = m.nombre));
  $$("[data-marca-id]").forEach((x) => x.setAttribute(x.hasAttribute("aria-checked") ? "aria-checked" : "data-activa", String(x.dataset.marcaId === m.id)));
  doc.dispatchEvent(new CustomEvent("cat:marca", { detail: m }));
}
/** La marca de toda la página cambia como el tema: con la luz que la cruza. */
const cambiarMarca = (m) => m.id !== marcaActual.id && O.tema.barrer(() => aplicarMarca(m));
const RADIOS = { mini: 3, elemento: 5, control: 7, interno: 8, tarjeta: 12, ventana: 16, hoja: 16 };
const punto = (m) =>
  `<button type="button" class="cat-punto" role="radio" aria-checked="${m.id === marcaActual.id}" aria-label="${m.nombre}" data-ob-pista="${m.nombre}" data-marca-id="${m.id}" style="--punto: ${m.color}"></button>`;
const listaMarcas = $("[data-cat-marcas]");
listaMarcas.innerHTML = MARCAS.map(
  (m) => `<button type="button" class="ob-menu__elemento" role="radio" aria-checked="${m.id === marcaActual.id}" data-marca-id="${m.id}"><span class="cat-muestra-color" style="background: ${m.color}"></span><span class="ob-menu__texto">${m.nombre}</span></button>`
).join("");
doc.addEventListener("click", (e) => {
  const b = e.target.closest("[data-marca-id]");
  if (b && !b.closest("[data-cat-taller]")) cambiarMarca(MARCAS.find((m) => m.id === b.dataset.marcaId));
});

/* ---------------------------------------------------------------------------------------- */
/* Código de cada muestra                                                                      */
/* ---------------------------------------------------------------------------------------- */
doc.addEventListener("click", (e) => {
  const b = e.target.closest("[data-cat-codigo]");
  if (!b) return;
  const caja = doc.getElementById(b.getAttribute("aria-controls"));
  const abrir = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", String(abrir));
  caja.hidden = !abrir;
});
