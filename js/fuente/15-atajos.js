/* ========================================================================================== */
/* Teclas: cada botón dice la suya y responde a ella                                             */
/* ========================================================================================== */
/*
 *   <button … data-ob-atajo="N">Nuevo pedido</button>        una letra suelta, fuera de los campos
 *   <button … data-ob-atajo="Ctrl Enter">Enviar</button>     con Ctrl (⌘ en un Mac), también dentro de un campo
 *   <input … data-ob-atajo="/">                              en un campo, la tecla lleva el foco
 *
 * De ahí salen solas la tecla de su pista, la del menú y la de la paleta. Al dejar Ctrl (⌘) pulsado un
 * momento, cada control a la vista enseña su tecla; con «?» sale la lista completa.
 * Con Ctrl usa pocas: casi todas son del navegador (Ctrl R recarga, Ctrl D guarda la página…).
 */
const ATAJOS_FIJOS = [
  ["[data-ob-paleta-abrir]", "Ctrl K", "Buscar o ir a"],
  ["[data-ob-plegar]", "Ctrl B", "Plegar la barra lateral"]
];
// Donde una letra ya quiere decir algo: un campo, o una lista en la que salta a la opción que empieza por ella
const ESCRIBE = 'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"]), textarea, select, [contenteditable="true"], [role="menu"], [role="listbox"], [role="combobox"]';
const loQueDice = (el) => {
  const copia = el.cloneNode(true);
  $$("[hidden], .ob-boton__contador", copia).forEach((x) => x.remove());
  return copia.textContent;
};
const nombreDe = (el) => (el.getAttribute("aria-label") || el.getAttribute("data-ob-pista") || $(".ob-menu__texto, .ob-boton__cara--reposo", el)?.textContent || el.labels?.[0]?.textContent || loQueDice(el)).trim().replace(/\s+/g, " ");
const aLaMano = (el) => visible(el) && !el.disabled && el.getAttribute("aria-disabled") !== "true" && !el.closest("[inert], [data-estado='cerrando']");
const conAtajo = () => $$("[data-ob-atajo]").filter(aLaMano);

function iniciarAtajo(el) {
  const atajo = el.getAttribute("data-ob-atajo");
  el.setAttribute("aria-keyshortcuts", atajo.replace("Ctrl", esMac ? "Meta" : "Control").replace(/\s+/g, "+"));
  if (el.hasAttribute("data-ob-pista") && !el.hasAttribute("data-pista-atajo")) el.setAttribute("data-pista-atajo", atajo);
  if (el.closest(".ob-menu") && !$(".ob-menu__meta", el)) el.insertAdjacentHTML("beforeend", `<span class="ob-menu__meta">${escapar(atajo.split(/\s+/).map(tecla).join(esMac ? "" : " "))}</span>`);
}

/* --- Responder ---------------------------------------------------------------------------------- */
doc.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.altKey || e.isComposing || paletaAbierta) return;
  const ctrl = e.ctrlKey || e.metaKey;
  if (!ctrl && (e.target.closest?.(ESCRIBE) || flotantes.length)) return; // un menú abierto usa las letras para buscar
  const pulsada = `${ctrl ? "Ctrl " : ""}${e.key.length === 1 ? e.key.toUpperCase() : e.key}`;
  if (pulsada === "?" && !doc.querySelector(".ob-dialogo[data-ob-atajos]")) {
    e.preventDefault();
    return listaDeAtajos();
  }
  const el = conAtajo().find((x) => x.getAttribute("data-ob-atajo").replace(/\s+/g, " ").toUpperCase() === pulsada.toUpperCase());
  if (!el) return;
  e.preventDefault();
  // La tecla se hunde igual que con el ratón: se ve cuál respondió
  if (!reducido()) animar(el, [{ translate: "0 1px" }, { translate: "0 1px", offset: 0.4 }, { translate: "0 0" }], { duration: 180, easing: "ease-out" });
  if (el.matches("input, textarea")) enfocar(el);
  else el.click();
});

/* --- Enseñarse ---------------------------------------------------------------------------------- */
let capaTeclas = null;
let esperaTeclas = 0;
function ensenarTeclas() {
  const lista = [...ATAJOS_FIJOS.flatMap(([sel, atajo]) => $$(sel).filter(aLaMano).slice(0, 1).map((el) => [el, atajo])), ...conAtajo().map((el) => [el, el.getAttribute("data-ob-atajo")])];
  if (!lista.length) return;
  ocultarPista(true);
  capaTeclas = crear("div", "ob-atajos");
  capaTeclas.setAttribute("aria-hidden", "true");
  lista.forEach(([el, atajo], i) => {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const caja = crear("span", "ob-atajos__tecla", htmlTeclas(atajo.split(/\s+/)));
    caja.style.cssText = `left:${limitar(r.right, 30, raiz.clientWidth - 6)}px;top:${Math.max(4, r.top - 9)}px;--ob-i:${Math.min(i, 12)}`;
    capaTeclas.appendChild(caja);
  });
  doc.body.appendChild(capaTeclas);
}
function esconderTeclas() {
  clearTimeout(esperaTeclas);
  capaTeclas?.remove();
  capaTeclas = null;
}
doc.addEventListener("keydown", (e) => {
  const sola = e.key === (esMac ? "Meta" : "Control");
  if (!sola) return esconderTeclas();
  if (e.repeat || capaTeclas) return;
  clearTimeout(esperaTeclas);
  esperaTeclas = setTimeout(ensenarTeclas, 600);
});
doc.addEventListener("keyup", esconderTeclas);
["pointerdown", "wheel"].forEach((t) => doc.addEventListener(t, esconderTeclas, { passive: true, capture: true }));
window.addEventListener("blur", esconderTeclas);

/** Todas las teclas que responden en esta pantalla. */
function listaDeAtajos() {
  const fila = ([que, atajo]) => `<div class="ob-descripcion__par"><dt>${escapar(que)}</dt><dd>${htmlTeclas(atajo.split(/\s+/))}</dd></div>`;
  const aqui = conAtajo().map((el) => [nombreDe(el), el.getAttribute("data-ob-atajo")]);
  const siempre = [
    ...ATAJOS_FIJOS.filter(([sel]) => $(sel)).map(([, atajo, que]) => [que, atajo]),
    ...(deshacibles.length ? [["Deshacer lo último", "Ctrl Z"]] : []),
    ["Ir a los avisos", "F6"],
    ["Cerrar lo que está encima", "Esc"]
  ];
  const d = crear("div", "ob-dialogo");
  d.setAttribute("data-ob-atajos", "");
  d.setAttribute("data-ob-efimero", "");
  d.hidden = true;
  const grupo = (titulo, filas) => (filas.length ? `<h3 class="ob-atajos__titulo">${titulo}</h3><dl class="ob-descripcion ob-descripcion--filas">${filas.map(fila).join("")}</dl>` : "");
  d.innerHTML =
    '<div class="ob-dialogo__encabezado"><div class="ob-dialogo__textos"><h2 class="ob-dialogo__titulo">Teclas</h2>' +
    `<p class="ob-dialogo__descripcion">Deja pulsado ${tecla("Ctrl")} y cada botón enseña la suya.</p></div></div>` +
    `<div class="ob-dialogo__cuerpo">${grupo("En esta pantalla", aqui)}${grupo("Siempre", siempre)}</div>` +
    '<div class="ob-dialogo__pie"><div class="ob-dialogo__pie-acciones"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar data-ob-foco-inicial>Cerrar</button></div></div>';
  doc.body.appendChild(d);
  abrirModal(d);
}
/** `deAqui()`: lo que se puede hacer en esta pantalla, por grupos: lo elegido y los botones de la cabecera. */
O.atajos = { lista: listaDeAtajos, deAqui: gruposDeAqui };
