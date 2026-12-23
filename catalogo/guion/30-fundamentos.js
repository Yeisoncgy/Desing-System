/* ---------------------------------------------------------------------------------------- */
/* Fundamentos                                                                                 */
/* ---------------------------------------------------------------------------------------- */
/* --- Por partes: abrir una página larga cuesta lo mismo que abrir una corta ------------------------ */
/*
 * Lo que se ve al entrar se arma al entrar. Lo demás va en un <template> dentro de su caja y se arma
 * cuando está por verse o, si nadie baja, en los ratos libres, de a una parte. Mientras corre la
 * entrada no se arma nada: así no le quita cuadros.
 */
const ENTRADA = 1300; // ms que se le dejan a la página para llegar
const faltan = []; // partes sin armar, en orden
let armando = false;
let ultima = 0;
let porMirar = null;
const rato = window.requestIdleCallback || ((hacer) => setTimeout(hacer, 80));
function seguirArmando() {
  if (!(armando = faltan.length > 0)) return;
  const falta = ultima + ENTRADA - performance.now();
  if (falta > 0) setTimeout(seguirArmando, falta);
  else rato(() => (faltan[0]?.(), seguirArmando()));
}
doc.addEventListener("ob:imprimir", () => [...faltan].forEach((armar) => armar()));
/** Arma una parte de la página cuando le toca. Devuelve cómo armarla antes de tiempo. */
function alAcercarse(el, preparar) {
  const hoja = el.closest(".ob-app__contenido");
  const sitio = el.closest(".cat-probar") || el; // esa fila no se dibuja de lejos: lo de adentro todavía no tiene lugar
  const ojo = new IntersectionObserver((vistos) => vistos.some((v) => v.isIntersecting) && armar(), { root: hoja, rootMargin: "240px 0px" });
  const armar = () => {
    ojo.disconnect();
    if (!faltan.includes(armar)) return;
    faltan.splice(faltan.indexOf(armar), 1);
    const molde = $(":scope > template", el);
    if (molde) {
      molde.replaceWith(molde.content.cloneNode(true));
      O.hidratarIconos(el);
    }
    preparar(el);
    el.style.minHeight = ""; // solo guardaba el sitio
  };
  const mirar = () => ojo.observe(sitio);
  hoja.addEventListener("scroll", mirar, { once: true, passive: true });
  setTimeout(mirar, ENTRADA);
  faltan.push(armar);
  ultima = performance.now();
  if (!armando) seguirArmando();
  // En una pantalla alta puede estar ya a la vista: se mira una sola vez, cuando la página terminó de escribirse
  if (!porMirar) {
    porMirar = [];
    queueMicrotask(() => {
      const visibles = porMirar.filter(([s]) => s.getBoundingClientRect().top < window.innerHeight);
      porMirar = null;
      visibles.forEach(([, armarla]) => armarla());
    });
  }
  porMirar.push([sitio, armar]);
  return armar;
}
/** Hace algo la primera vez que se ve. Mientras tanto lleva data-espera, y su hoja decide qué esconde. */
function alVer(el, hacer) {
  if (quieto()) return;
  const ojo = new IntersectionObserver((vistos) => {
    if (!vistos.some((v) => v.isIntersecting)) return;
    ojo.disconnect();
    el.removeAttribute("data-espera");
    hacer?.();
  }, { threshold: 0.3 });
  el.setAttribute("data-espera", "");
  ojo.observe(el);
  doc.addEventListener("ob:imprimir", () => (ojo.disconnect(), el.removeAttribute("data-espera"))); // en el papel no falta nada
}
/** Marca una escena mientras se despliega por primera vez. Al terminar no queda ninguna animación puesta. */
function estrenar(el, ms) {
  if (quieto()) return;
  el.setAttribute("data-estrena", "");
  setTimeout(() => el.removeAttribute("data-estrena"), ms);
}

/** Un dato de CATALOGO.resumen() escrito donde se pide: <span data-cat-dato="aTiempo"></span>. */
function ponerDatos(caja) {
  const r = D.resumen();
  $$("[data-cat-dato]", caja).forEach((x) => (x.textContent = formatear(r[x.dataset.catDato], 0)));
}
/** Al pasar por una fila con data-mira, o al llegar a ella con el teclado, se enciende dónde se usa. */
function senalar(lista, encender) {
  const de = (e) => e.target.closest?.("[data-mira]");
  lista.addEventListener("pointerover", (e) => de(e) && encender(de(e).dataset.mira));
  lista.addEventListener("focusin", (e) => de(e)?.matches(":focus-visible") && encender(de(e).dataset.mira));
  lista.addEventListener("click", (e) => de(e) && encender(de(e).dataset.mira)); // con el dedo no hay «pasar por encima»
  ["pointerleave", "focusout"].forEach((t) => lista.addEventListener(t, () => encender(null)));
}
const marcarFila = (lista, mira) => $$("[data-mira]", lista).forEach((x) => x.toggleAttribute("data-mirada", x.dataset.mira === mira));

/* --- Color --------------------------------------------------------------------------------------- */
const TEMAS = ["oscuro", "claro"];
/** De qué color es cada token en un tema (y con otra marca), sin tocar los de la página: se lee en una caja aparte y escondida. */
function tonosEn(tema, tokens, marca) {
  const caja = doc.createElement("div");
  caja.hidden = true;
  caja.dataset.theme = tema;
  if (marca) aplicarMarca({ ...marca, propia: true }, caja);
  caja.style.forcedColorAdjust = "none"; // con contraste alto se sigue midiendo el color del sistema, no el de la pantalla
  caja.innerHTML = tokens.map((t) => `<i style="color: var(${t})"></i>`).join("");
  doc.body.append(caja);
  const tonos = Object.fromEntries([...caja.children].map((x, i) => [tokens[i], Color.leer(getComputedStyle(x).color)]));
  caja.remove();
  return tonos;
}
let porMedir = null; // lo que se vuelve a leer al cambiar de tema o de marca
function pintarColores(vista) {
  if (porMedir) return porMedir.forEach((medir) => medir());
  porMedir = [];
  ponerDatos(vista);
  const parte = (preparar) => (caja) => {
    const medir = preparar(caja);
    medir();
    porMedir.push(medir);
  };
  const caja = (n) => $(`[data-cat-${n}]`, vista);
  parte(planos)(caja("planos"));
  alAcercarse(caja("contrastes"), parte((c) => () => medirContrastes(c, 4.5)));
  alAcercarse(caja("tonos"), parte(tonosDelAcento));
  alAcercarse(caja("estados"), parte(coloresDeEstado));
  alAcercarse(caja("series"), parte(coloresDeGrafica));
}
/** Los cinco planos: se levantan uno sobre otro y dicen cuánta luz lleva cada uno. */
function planos(caja) {
  const escalones = $$(".cat-escalon", caja);
  const tokens = escalones.map((b) => b.dataset.catToken);
  O.graficas.sparkline($("[data-cat-linea]", caja), { valores: D.porSemana().map((s) => s.n) });
  estrenar(caja, 1400);
  return () => {
    const tonos = tonosEn(O.tema.actual(), tokens);
    escalones.forEach((b) => ($("small", b).textContent = `luz ${Math.round(Color.aOklch(tonos[b.dataset.catToken])[0] * 100)} %`));
  };
}
/** El contraste de cada fila sobre una tarjeta, en los dos temas. Lo que no llega al mínimo sale en rojo. */
function medirContrastes(caja, minimo) {
  const filas = $$("button[data-cat-token]", caja);
  const temas = TEMAS.map((t) => tonosEn(t, ["--sup-1", ...filas.map((f) => f.dataset.catToken)]));
  filas.forEach((f) => {
    const cifras = temas.map((t) => Color.contraste(t[f.dataset.catToken], t["--sup-1"]));
    $("[data-cifras]", f).innerHTML = cifras.map((v) => `<i${v < minimo && !f.hasAttribute("data-adorno") ? " data-falla" : ""}>${formatear(v, 1)}</i>`).join("");
  });
}
/** El acento: todos los tonos salen del primero, al verlos y cada vez que cambia la marca. */
function tonosDelAcento(caja) {
  const muestras = $$(".cat-tono__color", caja);
  const token = (m) => m.dataset.de || m.parentNode.dataset.catToken;
  muestras.forEach((m) => m.style.setProperty("--c", `var(${token(m)})`));
  const repartir = () => {
    if (quieto()) return;
    const [marca, ...sitios] = muestras.map((m) => m.getBoundingClientRect());
    const curva = estilo(raiz, "--curva-morfo");
    // Cada una arranca encima de la marca, con su color, y viaja a su sitio cambiando de tono
    muestras.slice(1).forEach((m, i) => {
      const r = sitios[i];
      const op = { duration: 440, delay: i * 20, easing: curva, fill: "backwards" };
      m.animate([{ transform: `translate(${marca.left - r.left}px, ${marca.top - r.top}px) scale(${marca.width / r.width}, ${marca.height / r.height})` }, { transform: "none" }], op);
      m.animate([{ opacity: 1 }, { opacity: 0 }], { ...op, pseudoElement: "::after" });
    });
  };
  alVer(caja, repartir);
  doc.addEventListener("cat:marca", () => caja.offsetParent && !caja.hasAttribute("data-espera") && repartir());
  return () => {
    const tonos = tonosEn(O.tema.actual(), ["--sup-1", ...muestras.map(token)]);
    muestras.forEach((m) => {
      const [r, g, b, a] = tonos[token(m)];
      m.dataset.sobre = Color.contraste("#ffffff", Color.sobre([r, g, b, a], tonos["--sup-1"])) > 4.2 ? "claro" : "oscuro";
      m.textContent = `${Color.aHex([r, g, b])}${a < 1 ? ` al ${Math.round(a * 100)} %` : ""}`;
    });
  };
}
const MINERALES = [["ambar", "anillo", "Pendiente", "Ámbar"], ["acento", "medio", "En proceso", "La marca"], ["verde", "lleno", "Completado", "Malaquita"], ["rojo", "rombo", "Vencido", "Cinabrio"], ["gris", "guion", "Anulado", "Gris"]];
function coloresDeEstado(caja) {
  const token = (n) => (n === "gris" ? "--gris-estado" : `--${n}`);
  caja.innerHTML = MINERALES.map(
    ([n, forma, palabra, mineral]) =>
      `<button type="button" class="cat-estado" data-cat-token="${token(n)}" style="--tono: var(${token(n)}); --letra: var(--${n}-texto); --fondo: var(--fondo-${n}); --filo: var(--contorno-${n})">` +
      `<span class="cat-estado__caja"><span class="ob-glifo" data-forma="${forma}"></span>${palabra}</span><b>${mineral}</b><code>${token(n)}</code><span class="cat-estado__cifras"></span></button>`
  ).join("");
  const cifras = $$(".cat-estado__cifras", caja);
  const tokens = ["--sup-1", ...MINERALES.flatMap(([n]) => [`--${n}-texto`, `--fondo-${n}`])];
  return () => {
    const temas = TEMAS.map((t) => tonosEn(t, tokens));
    MINERALES.forEach(([n], i) => {
      const [oscuro, claro] = temas.map((t) => formatear(Color.contraste(t[`--${n}-texto`], Color.sobre(t[`--fondo-${n}`], t["--sup-1"])), 1));
      cifras[i].innerHTML = `<small>Oscuro</small>${oscuro}<small>Claro</small>${claro}`;
    });
  };
}
/** Así ve los colores quien confunde el rojo con el verde (deuteranopía: Machado, 2009). */
function conDaltonismo(rgb) {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const mezcla = [0.367 * r + 0.861 * g - 0.228 * b, 0.28 * r + 0.673 * g + 0.047 * b, -0.012 * r + 0.043 * g + 0.969 * b];
  return Color.aHex(mezcla.map((v) => Math.max(0, v)).map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));
}
const SERIES = ["Acero", "Latón", "Turquesa", "Amatista", "Granate", "Musgo"];
function coloresDeGrafica(caja) {
  const grafica = $(".ob-grafica", caja);
  const lista = $(".cat-contrastes", caja);
  const llave = $("[data-cat-daltonismo]", caja);
  const semanas = D.porSemana().map((s) => s.semana);
  const vendidos = D.todos.filter((p) => p.estado !== "anulado");
  const ciudades = D.cuenta(vendidos, "ciudad").sort((a, b) => b.valor - a.valor).slice(0, SERIES.length);
  const acumulado = (ciudad) => {
    let suma = 0;
    return semanas.map((s) => Math.round((suma += vendidos.reduce((t, p) => t + (p.ciudad === ciudad && p.semana === s ? p.valor : 0), 0)) / 1000));
  };
  $(".cat-series__barra", caja).innerHTML = ciudades.map((c, i) => `<i data-serie="${i + 1}" style="flex-grow: ${c.valor}"></i>`).join("");
  lista.innerHTML =
    '<p class="cat-contrastes__cabeza"><span>Oscuro</span><span>Claro</span></p>' +
    SERIES.map((n, i) => `<button type="button" data-cat-token="--grafica-${i + 1}" data-mira="${i + 1}"><i data-serie="${i + 1}"></i><b>${n}</b><code>--grafica-${i + 1}</code><span data-cifras></span></button>`).join("");
  O.graficas.lineas(grafica, { etiquetas: semanas, series: ciudades.map((c) => ({ nombre: c.nombre, valores: acumulado(c.nombre) })), prefijo: "USD", unidad: "mil" });
  alVer(caja, () => O.graficas.reproducir(grafica));
  senalar(lista, (n) => (n ? (caja.dataset.mira = n) : delete caja.dataset.mira));
  const tokens = SERIES.map((_, i) => `--grafica-${i + 1}`);
  const mirarAsi = () => {
    const tonos = llave.checked && tonosEn(O.tema.actual(), tokens);
    tokens.forEach((t) => (tonos ? caja.style.setProperty(t, conDaltonismo(tonos[t].slice(0, 3))) : caja.style.removeProperty(t)));
  };
  llave.addEventListener("change", mirarAsi);
  return () => {
    medirContrastes(lista, 3);
    mirarAsi();
  };
}
/* --- Letra --------------------------------------------------------------------------------------- */
const medidaDe = (token) => parseFloat(estilo(raiz, token));
/** Una frase que se estrecha. Su final, la raya que la mide y el mando son siempre el mismo punto. */
function letra(caja) {
  const parte = (n) => $(`[data-letra-${n}]`, caja);
  const [linea, frase, ahorro, menos, cota, fin, cuanto, mando, largo, peso] = ["linea", "frase", "ahorro", "menos", "cota", "fin", "cuanto", "ancho", "largo", "peso"].map(parte);
  const topes = $$("[data-letra-tope]", caja).map((el) => ({ el, ancho: medidaDe(el.dataset.letraTope) }));
  const r = D.resumen();
  const muestra = `${formatear(r.unidades, 0)} unidades${caja.clientWidth > 560 ? ` en ${r.total} pedidos` : ""}`;
  frase.textContent = muestra;
  if (!frase.isContentEditable) frase.contentEditable = "true"; // Firefox anterior al 136 no conoce «plaintext-only»
  topes.forEach((t) => (t.el.lastChild.textContent = `${t.ancho} %`));

  // El mismo texto a los tres anchos del eje, escondido: entre uno y otro el largo crece parejo
  const [deMuestra, ...moldes] = [125, 75, 100, 125].map((w) => {
    const m = doc.createElement("span");
    m.className = "cat-letra__molde";
    m.style.fontStretch = `${w}%`;
    m.textContent = muestra;
    linea.append(m);
    return m;
  });
  let largos = [];
  const finalDe = (w) => (w <= 100 ? largos[0] + ((w - 75) / 25) * (largos[1] - largos[0]) : largos[1] + ((w - 100) / 25) * (largos[2] - largos[1]));
  const anchoEn = (x) => (x <= largos[1] ? 75 + ((x - largos[0]) / (largos[1] - largos[0])) * 25 : 100 + ((x - largos[1]) / (largos[2] - largos[1])) * 25);
  const tope = (w) => topes.find((t) => Math.abs(t.ancho - w) < 0.8)?.ancho ?? w; // cerca de uno del sistema, se queda en él
  const pone = (el, vars) => Object.entries(vars).forEach(([k, v]) => el.style.setProperty(`--${k}`, `${v.toFixed(2)}px`));

  let ancho = 100;
  const poner = (w) => {
    ancho = Math.min(125, Math.max(75, w));
    const x = finalDe(ancho);
    const dif = Math.round(x - largos[1]);
    frase.style.fontStretch = `${ancho}%`;
    pone(caja, { x });
    mando.value = x;
    mando.setAttribute("aria-valuetext", `${Math.round(ancho)} %`);
    cuanto.textContent = `${Math.round(ancho)} %`;
    largo.textContent = `${Math.round(x)} px`;
    menos.textContent = Math.abs(dif) < 28 ? "" : `${dif < 0 ? "−" : "+"}${Math.abs(dif)}${Math.abs(dif) < 56 ? "" : " px"}`;
    topes.forEach((t) => t.el.setAttribute("aria-pressed", String(t.ancho === ancho)));
  };
  let cabe = 0;
  /** Con otra frase u otra pantalla cambia dónde termina cada ancho. Con otro peso no: en esta letra todos miden lo mismo. */
  const medir = () => {
    cabe = linea.clientWidth;
    moldes.forEach((m) => (m.textContent = frase.textContent || "a"));
    const [tope125, ...porPixel] = [deMuestra, ...moldes].map((m) => m.getBoundingClientRect().width / 100); // están escritos a 100 px
    const tamano = Math.max(20, cabe / Math.max(tope125, porPixel[2])); // que quepa hasta en lo más ancho
    largos = porPixel.map((v) => (v + 0.025) * tamano); // sin lo que se le quita a la última letra por ir apretada
    pone(caja, { tamano, x75: largos[0], x100: largos[1], x125: largos[2] });
    topes.forEach((t) => pone(t.el, { en: finalDe(t.ancho) }));
    mando.min = largos[0];
    mando.max = largos[2];
    caja.toggleAttribute("data-corta", finalDe(topes[0].ancho) - 110 < Math.min(cabe * 0.38, 400)); // los nombres caerían encima del peso
    poner(ancho);
  };
  /** Hasta un ancho del sistema se va de una vez: la frase, la raya y el mando llegan juntos. */
  const irA = (w) => {
    const antes = finalDe(ancho);
    poner(w);
    const ahora = finalDe(w);
    if (quieto() || Math.abs(antes - ahora) < 1) return;
    const op = { duration: 520, easing: estilo(raiz, "--curva-morfo") };
    const sobraba = Math.max(1, Math.abs(largos[1] - antes));
    const sobra = Math.max(1, Math.abs(largos[1] - ahora));
    for (const el of [frase, cota]) el.animate([{ transform: `scaleX(${antes / ahora})` }, { transform: "none" }], op);
    mando.animate([{ translate: `${antes - ahora}px 0` }, { translate: "0 0" }], op);
    fin.animate([{ translate: `${antes}px 0` }, { translate: `${ahora}px 0` }], op);
    ahorro.animate([{ transform: `scaleX(${sobraba / sobra})` }, { transform: "none" }], op);
    menos.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 380, fill: "backwards" });
  };

  frase.addEventListener("input", medir);
  frase.addEventListener("keydown", (e) => e.key === "Enter" && e.preventDefault());
  peso.addEventListener("input", () => caja.style.setProperty("--peso", peso.value));
  mando.addEventListener("input", () => poner(tope(anchoEn(Number(mando.value)))));
  mando.addEventListener("keydown", (e) => {
    const paso = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    poner(Math.round(ancho) + paso);
  });
  topes.forEach((t) => t.el.addEventListener("click", () => irA(t.ancho)));
  // La frase también se agarra de su final
  fin.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    fin.setPointerCapture(e.pointerId);
    const cero = e.clientX - finalDe(ancho);
    const seguir = (m) => poner(tope(anchoEn(m.clientX - cero)));
    fin.addEventListener("pointermove", seguir);
    fin.addEventListener("lostpointercapture", () => fin.removeEventListener("pointermove", seguir), { once: true });
  });
  new ResizeObserver(() => linea.clientWidth && linea.clientWidth !== cabe && medir()).observe(linea);
  if (doc.fonts.status !== "loaded") doc.fonts.ready.then(medir);

  // Llega al ancho del texto y se estrecha hasta el de los títulos: es la idea entera de la página
  medir();
  if (quieto()) poner(topes[1].ancho);
  else setTimeout(() => irA(topes[1].ancho), 560);

  const vista = caja.closest("[data-vista]");
  escala($("[data-letra-escala]", vista));
  alAcercarse($("[data-letra-numeros]", vista), numeros);
}
const ESCALA = [
  ["ob-t-portada", "Obsidiana", "La portada de un producto"],
  ["ob-t-titulo", "Despachos de la semana", "El nombre de la página, uno por pantalla"],
  ["ob-t-titulo-ventana", "Altamira, paneles acústicos", "Una ventana, una parte de la página"],
  ["ob-t-titulo-tarjeta", "Entregas por semana", "Una tarjeta, una gráfica, una pregunta"],
  ["ob-t-cifra", (r) => formatear(r.unidades, 0), "La cifra que manda, una sola"],
  ["ob-t-cifra-2", (r) => formatear(r.porCobrar.valor, 0), "Las demás cifras y las de una tira"],
  ["ob-t-cuerpo", "Avisamos al cliente cuando el pedido salga de la bodega.", "Lo que se lee: celdas, campos, párrafos"],
  ["ob-t-destacado", "Ana Navarro", "Lo que dice de quién o de qué es la fila"],
  ["ob-t-etiqueta", "Fecha de entrega", "Encima de un campo o de una cifra"],
  ["ob-t-columna", "Valor USD", "El encabezado de una tabla"],
  ["ob-t-mini", "hace 4 minutos", "La hora de un aviso, el eje de una gráfica"],
  ["ob-codigo", "PE-26014", "Referencias y códigos, con JetBrains Mono"]
];
/** Cada papel con su ejemplo. Las medidas no están escritas: se leen de la propia letra. */
function escala(caja) {
  const r = D.resumen();
  caja.innerHTML =
    `<p class="cat-papel ob-t-columna"><span>Ejemplo</span><small>Dónde va</small><code>Clase</code><i>Tamaño</i><i>Renglón</i><i>Peso</i><i>Ancho</i></p>` +
    ESCALA.map(([clase, texto, uso]) => `<button type="button" class="cat-papel" data-ob-copiar data-texto="${clase}"><span><span class="${clase}">${typeof texto === "string" ? texto : texto(r)}</span></span><small>${uso}</small><code>${clase}</code>${"<i></i>".repeat(4)}</button>`).join("");
  const filas = $$("button", caja).map((f) => [$("span > span", f), $$("i", f)]);
  const medir = () => {
    const medidas = filas.map(([ejemplo]) => {
      const { fontSize, lineHeight, fontWeight, fontStretch } = getComputedStyle(ejemplo);
      return [...[fontSize, lineHeight].map((v) => formatear(parseFloat(v), parseFloat(v) % 1 ? 1 : 0)), fontWeight, `${parseFloat(fontStretch)} %`];
    });
    filas.forEach(([, casillas], i) => casillas.forEach((c, k) => (c.textContent = medidas[i][k])));
  };
  medir();
  doc.addEventListener("ob:tema", medir); // de día el texto corriente pesa un poco más
}
/** Los números: cada dígito va en su casilla, y así se ve cuánto ocupa. */
function numeros(caja) {
  const casillas = (texto) => [...texto].map((c) => `<i>${c}</i>`).join("");
  const ciudades = D.cuenta(D.todos.filter((p) => p.estado !== "anulado"), "ciudad").sort((a, b) => b.valor - a.valor);
  const total = ciudades.reduce((t, c) => t + c.valor, 0);
  const columna = ciudades.filter((c) => ["Medellín", "Quito", "Cali", "Guadalajara"].includes(c.nombre)).map((c) => `<span>${c.nombre}</span><b>${casillas(formatear(c.valor, 0))}</b>`).join("");
  caja.innerHTML = [
    ["En una columna", "Todos los dígitos ocupan lo mismo: los miles caen en línea.", "--rasgos-cifras", "font-feature-settings: var(--rasgos-cifras)", `<span class="cat-numero__columna">${columna}</span>`],
    ["Suelto", "Cada dígito a su ancho: el 1 no deja un hueco al lado.", ".ob-t-cifra", "ob-t-cifra", `<span class="ob-t-cifra">${casillas(formatear(total, 0))}</span>`],
    ["En un código", "Otra letra: el cero lleva un punto y no se confunde con la O.", ".ob-codigo", "ob-codigo", `<span class="ob-codigo">${casillas("PE-26014")}</span>`]
  ]
    .map(([n, que, token, copia, muestra]) => `<button type="button" class="cat-numero" data-ob-copiar data-texto="${copia}"><span class="cat-bandeja cat-numero__muestra">${muestra}</span><b>${n}</b><small>${que}</small><code>${token}</code></button>`)
    .join("");
  // Al verlos, los de la columna dejan su ancho natural y se acomodan en fila
  const fila = $(".cat-numero__columna", caja);
  alVer(caja, () => {
    caja.setAttribute("data-espera", "");
    O.movimiento.deslizar($$("i", fila), () => caja.removeAttribute("data-espera"));
  });
}
/* --- Medidas ----------------------------------------------------------------------------------- */
/** Una fila de token: para qué sirve, cómo se llama y cuánto mide. Al tocarla se copia. */
const filaToken = (token, uso, valor, mira = token) =>
  `<button type="button" class="cat-token" data-cat-token="${token}" data-mira="${mira}"><b>${uso}</b><code>${token}</code><span>${valor}</span></button>`;

/* Las esquinas, una dentro de otra y a ocho veces su tamaño: [radio, espacio que la separa, uso, pieza que la lleva] */
const LUPA = 8;
const ENCAJE = [
  ["hoja", 0, "La hoja", () => `<span class="ob-dialogo" data-estatico><span class="ob-dialogo__titulo">¿Eliminar el pedido?</span><span class="cat-fila"><span class="ob-boton ob-boton--sm">Cancelar</span><span class="ob-boton ob-boton--destructivo ob-boton--sm">Eliminar</span></span></span>`],
  ["tarjeta", 4, "Tarjetas y tablas", () => `<span class="ob-tarjeta"><span class="ob-tarjeta__subtitulo">Entregas a tiempo</span><span class="ob-t-cifra-2">${D.resumen().aTiempo} %</span></span>`],
  ["interno", 4, "Dentro de una tarjeta", () => `<span class="ob-tira" style="--columnas: 2"><span class="ob-tira__elemento" aria-pressed="true"><span class="ob-tira__etiqueta">Todos</span><span class="ob-tira__numero">${D.resumen().total}</span></span><span class="ob-tira__elemento"><span class="ob-tira__etiqueta">Abiertos</span><span class="ob-tira__numero">${D.resumen().abiertos}</span></span></span>`],
  ["control", 1, "Botones y campos", () => `<span class="ob-selector__disparador">Altamira</span><span class="ob-boton ob-boton--primario">Guardar</span>`],
  ["elemento", 2, "Dentro de un control", () => `<span class="ob-segmentado"><span class="ob-segmentado__opcion">Día</span><span class="ob-segmentado__opcion" aria-pressed="true">Semana</span><span class="ob-segmentado__opcion">Mes</span></span>`],
  ["mini", 2, "Teclas e insignias", () => `<span class="ob-insignia" data-tono="acento">Nuevo</span><span class="ob-contador">3</span><kbd class="ob-tecla">Esc</kbd>`]
];
const TENSA = 0.5523; // una curva de Bézier que calza con un cuarto de círculo
function encaje(caja) {
  const escena = $(".cat-encaje__escena", caja);
  const lista = $(".cat-tokens", caja);
  const REPOSO = "interno"; // la cuenta que más se repite: 12 − 4 = 8
  let capas = [];
  let puesta = "";
  const trazar = (nombre) => {
    if (nombre === puesta) return;
    puesta = nombre;
    const i = capas.findIndex((c) => c.nombre === nombre);
    const c = capas[i];
    const antes = capas[i - 1];
    const cx = c.x + c.r;
    const cy = c.y + c.r;
    const k = c.r * (1 - TENSA);
    const giro = `M${c.x} ${cy}C${c.x} ${c.y + k} ${c.x + k} ${c.y} ${cx} ${c.y}`;
    const raya = (x, y0, y1) => `M${x} ${y0}V${y1}`;
    $("svg", escena).innerHTML =
      `<path class="cat-encaje__porcion" d="${giro}V${cy}Z"/>` +
      `<path class="cat-encaje__canto" d="M${c.x} 999V${cy}"/><path class="cat-encaje__canto" d="M${cx} ${c.y}H1999"/>` +
      `<path class="cat-encaje__arco" d="${giro}"/>` +
      `<path class="cat-encaje__cota" d="M${cx} ${cy}H${c.x}${raya(c.x, cy - 5, cy + 5)}"/>` +
      (antes ? `<path class="cat-encaje__cota" data-espacio d="M${c.x} ${cy}H${antes.x}${raya(antes.x, cy - 5, cy + 5)}"/><text x="${(c.x + antes.x) / 2}" y="${cy - 10}" text-anchor="middle">${c.espacio}</text>` : "") +
      `<circle cx="${cx}" cy="${cy}" r="3.5"/><text x="${cx + 10}" y="${cy + 4}">${c.radio}</text>`;
    capas.forEach((x) => {
      x.el.toggleAttribute("data-mirada", x === c);
      x.el.toggleAttribute("data-espacio", x === antes);
    });
    const cuadra = antes && antes.radio - c.espacio === c.radio;
    $(".cat-encaje__cuenta", escena).innerHTML = cuadra ? `${antes.radio}<i>−</i><mark>${c.espacio}</mark><i>=</i><b>${c.radio}</b>` : `<b>${c.radio}</b>`;
    $(".cat-encaje__piezas", escena).innerHTML = c.pieza();
    marcarFila(lista, nombre);
  };
  const armar = () => {
    let x = 24;
    const ventana = medidaDe("--r-ventana"); // se lee todo antes de escribir nada
    capas = ENCAJE.map(([nombre, espacio, uso, pieza]) => {
      x += espacio * LUPA;
      const radio = medidaDe(`--r-${nombre}`);
      return { nombre, espacio, uso, pieza, radio, x: x + 0.5, y: x + 0.5, r: radio * LUPA };
    });
    escena.innerHTML =
      capas.map((c, i) => `<div class="cat-capa ob-material" data-capa="${c.nombre}" style="--sale: ${(i ? c.espacio : 3) * LUPA}px; border-radius: ${c.r}px 0 0">`).join("") +
      "</div>".repeat(capas.length) +
      '<svg></svg><p class="cat-encaje__cuenta"></p><div class="cat-encaje__piezas" inert></div>';
    $$(".cat-capa", escena).forEach((el, i) => (capas[i].el = el));
    lista.innerHTML =
      filaToken("--r-ventana", "Ventanas", ventana, "hoja") + capas.map((c) => filaToken(`--r-${c.nombre}`, c.uso, c.radio, c.nombre)).join("");
    puesta = "";
    trazar(REPOSO);
  };
  armar();
  senalar(lista, (nombre) => trazar(nombre || REPOSO));
  escena.addEventListener("pointerover", (e) => {
    const capa = e.target.closest(".cat-capa");
    // El fondo de la última es donde se lee la cuenta: ahí no se cambia
    if (capa && !(capa === capas.at(-1).el && e.offsetX > 40 && e.offsetY > 40)) trazar(capa.dataset.capa);
  });
  escena.addEventListener("pointerleave", () => trazar(REPOSO));
  doc.addEventListener("cat:marca", armar); // el Taller puede cambiar los radios
  estrenar(escena, 1400);
}

/* Una pantalla de verdad con lo que la separa pintado encima. Todo se mide: nada está escrito */
const PASOS = [
  ["titulo", "Título y acciones", "Una sola principal, a la derecha"],
  ["contexto", "Contexto", "Cuántos y de cuándo"],
  ["tira", "Tira de cifras", "Al tocar una, filtra"],
  ["barra", "Barra de herramientas", "Buscar, filtrar y el conteo"],
  ["tabla", "Tabla, tablero o cronograma", "Lo que se vino a hacer"]
];
const ESPACIOS = [
  ["1", "Alrededor de la cifra elegida"],
  ["2", "Entre dos botones"],
  ["3", "A cada lado de una celda"],
  ["4", "Entre un bloque y otro"],
  ["6", "Debajo del encabezado"],
  ["7", "Arriba de la página"],
  ["8", "A los lados de la página"],
  ["14", "Al final de la página"]
];
function medida(caja) {
  const hoja = $(".cat-medida__hoja", caja);
  const capa = $(".cat-medida__bandas", caja);
  const parte = (n) => $(`[data-paso="${n}"]`, hoja);
  const mide = Object.fromEntries(["1", "2", "3", "4", "5", "6", "7", "8", "10", "12", "14", "20"].map((n) => [n, medidaDe(`--esp-${n}`)])); // antes de escribir nada
  // A los lados van 32 en un monitor, 24 en una tableta y 16 en el celular
  const lados = Object.keys(mide).find((n) => mide[n] === medidaDe("--relleno-pagina"));
  const usados = ESPACIOS.filter(([n]) => n !== "8" || lados === "8");
  const siguen = Object.keys(mide).filter((n) => !usados.some(([u]) => u === n));
  const r = D.resumen();
  parte("contexto").textContent = `${r.total} pedidos · diciembre de 2026`;
  $(".ob-barra-herramientas__texto", hoja).textContent = `${r.total} pedidos`;
  const cifra = (id, texto, n, u) =>
    `<div class="ob-tira__elemento"${id ? "" : ' aria-pressed="true"'}><span class="ob-tira__etiqueta">${id ? `<span class="ob-estado" data-estado="${id}"><span class="ob-glifo"></span></span>` : ""}${texto}</span><span class="ob-tira__valor"><span class="ob-tira__numero">${n}</span><span class="ob-tira__secundario">${formatear(u, 0)} u</span></span></div>`;
  parte("tira").innerHTML =
    cifra("", "Todos", r.total, r.unidades) + [["en-curso", "En curso"], ["pendiente", "Pendientes"], ["completado", "Completados"]].map(([id, t]) => cifra(id, t, r.porEstado[id].n, r.porEstado[id].unidades)).join("");
  $("tbody", hoja).innerHTML = D.pedidos
    .slice(0, 4)
    .map((p) => `<tr><td data-codigo>${p.id}</td><td>${p.cliente}</td><td>${estado(p.estado, p.estadoTexto)}</td><td data-alineacion="derecha">${formatear(p.valor, 0)}</td></tr>`)
    .join("");

  $(".cat-pasos", caja).innerHTML = PASOS.map(([id, n, que], i) => `<button type="button" class="cat-paso" data-mira="${id}"><i>${i + 1}</i><b>${n}</b><small>${que}</small></button>`).join("");
  $(".cat-tokens", caja).innerHTML =
    usados.map(([n, uso]) => filaToken(`--esp-${n}`, uso, mide[n])).join("") +
    `<p class="cat-tokens__mas">La escala sigue con ${siguen.map((n) => `<button type="button" data-cat-token="--esp-${n}">${mide[n]}</button>`).join(" ")}</p>`;

  const pintar = () => {
    const base = hoja.getBoundingClientRect();
    if (!base.width) return;
    const de = (el) => {
      const c = el.getBoundingClientRect();
      return { x: c.left - base.left, y: c.top - base.top, d: c.right - base.left, b: c.bottom - base.top };
    };
    const [cab, tira, barra, tabla] = [$(".cat-medida__cabeza", hoja), parte("tira"), parte("barra"), parte("tabla")].map(de);
    const [uno, dos] = $$(".cat-medida__acciones > *", hoja).map(de);
    const [busca, filtra] = [$(".ob-entrada-caja", hoja), $(".ob-barra-herramientas > .ob-boton", hoja)].map(de);
    const elegida = de($("[aria-pressed]", hoja));
    const ancho = cab.d - cab.x;
    const aire = elegida.x - tira.x - 1; // de la tira a su cifra elegida, sin contar el borde
    const celda = (th) => {
      const c = de(th);
      return ["3", c.x, c.y, parseFloat(getComputedStyle(th).paddingLeft), tabla.b - c.y - 1];
    };
    const bandas = [
      ["7", cab.x, 1, ancho, cab.y - 1],
      [lados, cab.d, cab.y, base.width - cab.d - 1, tabla.b - cab.y],
      [lados, 1, cab.y, cab.x - 1, tabla.b - cab.y],
      ["6", cab.x, cab.b, ancho, tira.y - cab.b],
      ["4", cab.x, tira.b, ancho, barra.y - tira.b],
      ["4", cab.x, barra.b, ancho, tabla.y - barra.b],
      ["14", cab.x, tabla.b, ancho, base.height - tabla.b - 1],
      ["2", uno.d, uno.y, dos.x - uno.d, uno.b - uno.y],
      ["2", busca.d, filtra.y, filtra.x - busca.d, filtra.b - filtra.y],
      ["1", tira.x + 1, elegida.y - aire, aire, elegida.b - elegida.y + aire * 2],
      ["1", elegida.x, elegida.y - aire, elegida.d - elegida.x, aire],
      ["1", elegida.x, elegida.b, elegida.d - elegida.x, aire],
      ...$$("th", hoja).slice(1, 3).map(celda)
    ];
    const vistos = new Set();
    capa.innerHTML =
      bandas
        .map(([n, x, y, w, h]) => {
          const valor = Math.round(Math.min(w, h)); // lo que separa es siempre el lado corto
          const nombre = vistos.has(n) ? "" : `<span${valor < 16 ? " data-fuera" : ""}>${valor}</span>`;
          vistos.add(n);
          return `<i class="cat-banda" data-de="--esp-${n}"${w < h ? " data-de-lado" : ""} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${nombre}</i>`;
        })
        .join("") +
      PASOS.map(([id], i) => {
        const c = de(parte(id));
        return `<b class="cat-medida__numero" data-de="${id}" style="top:${c.y}px;height:${Math.min(38, c.b - c.y)}px">${i + 1}</b>`;
      }).join("");
  };
  const mirar = (id) => {
    const paso = PASOS.some(([p]) => p === id);
    caja.toggleAttribute("data-mira-espacio", !!id && !paso);
    caja.toggleAttribute("data-mira-paso", paso);
    [...capa.children].forEach((x) => x.toggleAttribute("data-mirada", x.dataset.de === id));
    $$("[data-paso]", hoja).forEach((x) => x.toggleAttribute("data-mirada", x.dataset.paso === id));
    marcarFila(caja, id);
  };
  senalar($(".cat-medida__listas", caja), mirar);
  new ResizeObserver(pintar).observe(hoja);
  // La pantalla ya estaba: lo que se pinta encima, de afuera hacia adentro, es lo que la separa
  alVer(caja, () => {
    const easing = estilo(raiz, "--curva");
    $$(".cat-banda", capa).forEach((b, i) =>
      b.animate([{ transform: b.hasAttribute("data-de-lado") ? "scaleX(0)" : "scaleY(0)" }, { transform: "none" }], { duration: 320, delay: i * 18, easing, fill: "backwards", pseudoElement: "::before" })
    );
  });
}
function densidades(caja) {
  caja.innerHTML = [["compacta", "Compacta"], ["normal", "Normal"], ["amplia", "Amplia"]]
    .map(
      ([id, n]) => `<div data-densidad="${id}"><p><b>${n}</b><span></span></p><div class="ob-tabla-marco"><table class="ob-tabla"><thead><tr><th>Pedido</th><th>Cliente</th><th data-alineacion="derecha">Valor</th></tr></thead><tbody>${D.pedidos
        .slice(0, 3)
        .map((x) => `<tr><td data-codigo>${x.id}</td><td>${x.cliente}</td><td data-alineacion="derecha">${formatear(x.valor, 0)}</td></tr>`)
        .join("")}</tbody></table></div></div>`
    )
    .join("");
  $$("[data-densidad]", caja).forEach((d) => ($("p span", d).textContent = `filas de ${parseFloat(estilo(d, "--alto-fila"))}`));
}
function medidas(vista) {
  encaje($("[data-cat-encaje]", vista));
  alAcercarse($("[data-cat-medida]", vista), medida);
  alAcercarse($("[data-cat-alturas]", vista), (caja) => (ponerDatos(caja), alVer(caja)));
  alAcercarse($("[data-cat-densidades]", vista), densidades);
}

/* --- Iconos -------------------------------------------------------------------------------------- */
// Primero lo que más se busca; los módulos y los indicadores, al final
const GRUPOS_ICONOS = ["Acciones", "Navegación", "Interfaz", "Estado", "Archivos", "Comunicación", "Datos y análisis", "Operación", "Finanzas", "Personas", "Seguridad y sistemas", "Multimedia", "Tema", "Módulos", "Indicadores"];
const ALTO_ICONO = 88; // la celda y su aire
function iconos(caja) {
  const parte = (n) => $(`[data-iconos-${n}]`, caja);
  const [buscar, rejilla, vacio, cuenta] = ["buscar", "rejilla", "vacio", "cuenta"].map(parte);
  const lista = Object.entries(O.iconos)
    .filter(([n]) => n !== "flecha") // es otro nombre de «flecha-derecha», no otro dibujo
    .map(([nombre, d]) => ({ nombre, grupo: d.categoria, busca: normalizar(`${nombre} ${nombre.replaceAll("-", " ")} ${d.etiquetas.join(" ")} ${d.categoria}`) }))
    .sort((a, b) => GRUPOS_ICONOS.indexOf(a.grupo) - GRUPOS_ICONOS.indexOf(b.grupo));
  const curva = estilo(raiz, "--curva");
  const columnas = () => getComputedStyle(rejilla).gridTemplateColumns.split(" ").length;
  const alEntrar = columnas();

  // Primero los que llenan la pantalla; los demás, cuando haya un rato o alguien los pida
  const primeros = alEntrar * Math.ceil(window.innerHeight / ALTO_ICONO);
  const poner = (desde, hasta) => {
    rejilla.insertAdjacentHTML(
      "beforeend",
      lista
        .slice(desde, hasta)
        .map(({ nombre }) => `<button type="button" class="cat-icono" tabindex="-1" data-icono-copiar="${nombre}">${O.icono(nombre, { tamano: 24, progreso: nombre === "progreso" ? 62 : null })}<span>${nombre}</span></button>`)
        .join("")
    );
    [...rejilla.children].slice(desde).forEach((el, i) => (lista[desde + i].el = el));
  };
  rejilla.style.minHeight = `${Math.ceil(lista.length / alEntrar) * ALTO_ICONO}px`;
  poner(0, primeros);
  const resto = doc.createElement("i");
  rejilla.append(resto);
  const completar = alAcercarse(resto, () => {
    resto.remove();
    poner(primeros, lista.length);
    rejilla.style.minHeight = "";
  });

  parte("grupos").innerHTML =
    `<div class="cat-grupos" role="radiogroup" aria-label="Grupo" data-ob-segmentado>` +
    ["Todos", ...GRUPOS_ICONOS].map((g, i) => `<button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="${!i}" data-valor="${g}"><b>${g}</b><span></span></button>`).join("") +
    "</div>";
  const grupos = $(".cat-grupos", caja);

  let grupo = "Todos";
  let pasan = lista;
  let coinciden = lista; // con lo escrito, sin mirar el grupo
  const contar = () => {
    const escrito = buscar.value.trim();
    cuenta.innerHTML = `<b>${escrito ? `«${escapar(escrito)}»` : grupo}</b> ${pasan.length} ${pasan.length === 1 ? "icono" : "iconos"}`;
    $$("button", grupos).forEach((b) => {
      const n = coinciden.filter((x) => b.dataset.valor === "Todos" || x.grupo === b.dataset.valor).length;
      if (b.lastChild.textContent !== String(n)) b.lastChild.textContent = n;
      b.toggleAttribute("data-nada", !n);
    });
  };
  // La rejilla es una sola parada del tabulador: adentro se anda con las flechas
  let conTab = null;
  const parada = (x) => {
    if (conTab) conTab.el.tabIndex = -1;
    conTab = x;
    if (x) x.el.tabIndex = 0;
  };
  const enfocar = (x) => (parada(x), x.el.focus());
  const aLaVista = (x) => {
    const r = x.el.getBoundingClientRect();
    return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
  };
  /** Con `mover`, lo que sigue viaja a su sitio nuevo y lo que llega aparece. Solo cuenta lo que está a la vista. */
  const filtrar = (mover) => {
    completar();
    const texto = normalizar(buscar.value);
    coinciden = lista.filter((x) => x.busca.includes(texto));
    pasan = coinciden.filter((x) => grupo === "Todos" || x.grupo === grupo);
    const cambiar = () => {
      lista.forEach((x) => (x.el.hidden = !pasan.includes(x)));
      vacio.hidden = pasan.length > 0;
      if (mover && caja.getBoundingClientRect().top < 0) caja.scrollIntoView({ block: "start" });
    };
    if (mover) {
      const antes = lista.filter((x) => !x.el.hidden && aLaVista(x));
      O.movimiento.deslizar(antes.filter((x) => pasan.includes(x)).map((x) => x.el), cambiar);
      const llegan = quieto() ? [] : pasan.filter((x) => !antes.includes(x) && aLaVista(x));
      llegan.forEach((x, i) => x.el.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 240, delay: Math.min(i, 20) * 9, easing: curva, fill: "backwards" }));
    } else cambiar();
    if (!pasan.length && !vacio.firstChild)
      vacio.innerHTML = `<div class="ob-vacio">${O.vacio.dibujo("busqueda")}<div class="ob-vacio__textos"><p class="ob-vacio__titulo">Ningún icono se llama así</p><p class="ob-vacio__descripcion">Prueba con lo que hace: guardar, enviar, buscar.</p></div></div>`;
    parada(pasan[0]);
    contar();
  };
  // Escribir busca en todos los grupos y responde al instante; elegir un grupo sí se mueve
  buscar.addEventListener("input", () => {
    if (grupo !== "Todos") {
      grupo = "Todos";
      O.segmentado.elegir(grupos, grupo);
    }
    filtrar(false);
  });
  grupos.addEventListener("ob:cambio", (e) => {
    if (e.detail.valor === grupo) return;
    grupo = e.detail.valor;
    filtrar(true);
  });
  parte("tamano").addEventListener("ob:cambio", (e) => (rejilla.dataset.tamano = e.detail.valor));
  buscar.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" || !pasan.length) return;
    e.preventDefault();
    enfocar(pasan[0]);
  });
  rejilla.addEventListener("keydown", (e) => {
    const i = pasan.findIndex((x) => x.el === e.target);
    const paso = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columnas(), ArrowUp: -columnas(), Home: -i, End: pasan.length - 1 - i }[e.key];
    if (paso === undefined || i < 0) return;
    e.preventDefault();
    completar();
    if (pasan[i + paso]) enfocar(pasan[i + paso]);
    else if (e.key === "ArrowUp") buscar.focus();
  });
  rejilla.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-icono-copiar]");
    if (!b) return;
    const nombre = b.dataset.iconoCopiar;
    await O.copiar(`<span data-icono="${nombre}"></span>`);
    b.focus({ preventScroll: true }); // al copiar desde file:// el foco se va a un campo escondido
    O.anunciar(`Copiado: ${nombre}`);
    // Lo dice la propia celda: el nombre se vuelve «Copiado» un momento
    b.setAttribute("data-copiado", "");
    b.lastChild.textContent = "Copiado";
    clearTimeout(b.__catCopia);
    b.__catCopia = setTimeout(() => (b.removeAttribute("data-copiado"), (b.lastChild.textContent = nombre)), 1300);
  });
  contar();
  parada(lista[0]);

  // Al entrar cada uno hace su gesto una vez, en diagonal desde arriba a la izquierda, como los va encontrando la luz
  if (quieto()) return;
  const vivos = [...rejilla.children].slice(0, primeros);
  const pasada = Math.ceil(primeros / alEntrar) + alEntrar;
  for (let d = 0; d < pasada; d++) setTimeout(() => vivos.forEach((el, i) => (i % alEntrar) + Math.floor(i / alEntrar) === d && el.classList.add("ob-icono-reproducir")), 220 + d * 48);
  setTimeout(() => vivos.forEach((el) => el.classList.remove("ob-icono-reproducir")), 900 + pasada * 48);
}
/** Los dibujos de las pantallas vacías: se trazan otra vez al pasar por encima y se copian al tocar. */
function dibujos(caja) {
  alAcercarse(caja, () => {
    caja.innerHTML = Object.entries(O.ilustraciones)
      .map(([n, d]) => `<button type="button" class="cat-dibujo" data-dibujo="${n}">${O.ilustracion(n)}<b>${d.titulo}</b><small>${d.uso}</small></button>`)
      .join("");
    alVer(caja); // quietos hasta que se llega a ellos: entonces se trazan
  });
  caja.addEventListener("pointerover", (e) => {
    const b = e.target.closest(".cat-dibujo");
    if (b && !b.contains(e.relatedTarget)) O.reproducirIlustracion($("svg", b));
  });
  caja.addEventListener("click", async (e) => {
    const b = e.target.closest(".cat-dibujo");
    if (!b) return;
    await O.copiar(`<span class="ob-vacio__dibujo" data-ilustracion="${b.dataset.dibujo}"></span>`);
    O.aviso({ titulo: `Copiado: ${b.dataset.dibujo}`, tono: "exito", duracion: 2000 });
  });
}
