/* ========================================================================================== */
/* Efectos: el equipo decide cuánto adorno caro lleva. Las animaciones quedan todas              */
/* ========================================================================================== */
/*
 * Lo único caro del sistema es el desenfoque de lo que queda detrás de una ventana: la tarjeta
 * gráfica lo calcula otra vez en cada cuadro mientras la ventana crece. Un equipo normal puede; uno
 * justo de gráfica pierde cuadros en la animación que más se ve. Por eso se mide al abrir las
 * primeras ventanas: si dos seguidas van a saltos, <html> queda con data-efectos="ligeros" y el
 * desenfoque se cambia por un velo más denso. Se recuerda una semana y se vuelve a mirar.
 *
 *   Obsidiana.efectos.nivel()             "plenos" o "ligeros"
 *   Obsidiana.efectos.fijar("ligeros")    lo decide la aplicación: "plenos", "ligeros" o "auto"
 */
const CLAVE_EFECTOS = "obsidiana:efectos";
const efectosLigeros = () => raiz.getAttribute("data-efectos") === "ligeros";
let aSaltos = 0; // ventanas seguidas que no fluyeron
let fluidas = 0; // con tres que fluyen ya no hace falta mirar
let midiendo = false;

function medirEfectos() {
  if (midiendo || fluidas > 2 || raiz.hasAttribute("data-efectos") || reducido()) return;
  midiendo = true;
  const cuadros = [];
  requestAnimationFrame(function paso(ahora) {
    cuadros.push(ahora);
    if (ahora - cuadros[0] < 420) return requestAnimationFrame(paso);
    midiendo = false;
    // Los dos primeros cuadros arman la ventana; lo que se juzga es el viaje
    const viaje = cuadros.slice(3).map((t, i) => t - cuadros[i + 2]);
    const total = viaje.reduce((s, ms) => s + ms, 0);
    const tarde = viaje.reduce((s, ms) => s + (ms > 25 ? ms : 0), 0);
    if (viaje.length > 3 && tarde / total < 0.4) {
      aSaltos = 0;
      fluidas++;
    } else if (++aSaltos > 1) {
      raiz.setAttribute("data-efectos", "ligeros");
      almacen.guardar(CLAVE_EFECTOS, `ligeros ${Date.now() + 6048e5}`);
    }
  });
}
O.efectos = {
  nivel: () => (efectosLigeros() ? "ligeros" : "plenos"),
  fijar(nivel) {
    aSaltos = fluidas = 0;
    if (nivel === "ligeros" || nivel === "plenos") raiz.setAttribute("data-efectos", nivel);
    else raiz.removeAttribute("data-efectos");
    almacen.guardar(CLAVE_EFECTOS, raiz.getAttribute("data-efectos") || "");
  }
};
{
  const [nivel, hasta] = (almacen.leer(CLAVE_EFECTOS) || "").split(" ");
  if (nivel && !raiz.hasAttribute("data-efectos") && !(hasta < Date.now())) raiz.setAttribute("data-efectos", nivel);
}
// El velo se enciende: una ventana está naciendo
doc.addEventListener("transitionrun", (e) => e.propertyName === "opacity" && e.target.classList?.contains("ob-velo") && e.target.getAttribute("data-estado") === "abierta" && medirEfectos());
