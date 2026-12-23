/* ========================================================================================== */
/* Papel: Ctrl P da un documento, no una foto de la ventana (css/papel.css)                      */
/* ========================================================================================== */
/*
 * Antes de imprimir la página pasa a claro y se emite ob:imprimir en el documento, para que quien
 * tenga filas por páginas las ponga todas; al terminar, ob:impreso y todo vuelve a como estaba.
 */
let temaDePantalla = null;
window.addEventListener("beforeprint", () => {
  temaDePantalla = raiz.getAttribute("data-theme");
  raiz.setAttribute("data-theme", "claro");
  luz.apagar();
  emitir(doc, "imprimir", {});
});
window.addEventListener("afterprint", () => {
  if (temaDePantalla) raiz.setAttribute("data-theme", temaDePantalla);
  temaDePantalla = null;
  emitir(doc, "impreso", {});
});
