/* ========================================================================================== */
/* Gráficas: datos y escalas                                                                     */
/* ========================================================================================== */
/*
 * Datos de una gráfica, por atributos o por código:
 *   data-valores="12,18,9" data-etiquetas="Ene,Feb,Mar"            una serie
 *   data-comparacion="10,15,11" data-comparacion-nombre="2025"      la misma medida, antes
 *   data-datos='{"etiquetas":[…],"series":[{"nombre":"Oro","valores":[…]}, …]}'   varias
 *   data-referencia="15" data-referencia-nombre="Meta" · data-prefijo · data-unidad
 *   data-eje="Semana" (qué hay en el eje: encabeza la tabla y la pista) · data-hoy="7" (el guion va ahí)
 *   barras: data-apiladas · data-horizontal · data-resaltar="3" (o "4-8", un tramo) · data-dato="todos"
 *           data-previstos="0,0,4" (o "previstos" en una serie): cuánto de cada valor falta por pasar; va hueco
 *   líneas: data-directas (el nombre al final de cada línea, sin leyenda)
 *   data-serie, data-series o "serie": del 1 al 6, o el nombre de un estado («completado», «en-curso»…)
 *   data-margen="34" deja fijo el margen izquierdo: dos gráficas una bajo otra quedan en la misma vertical
 *   data-sin-datos="Sin entregas en enero": lo que dice cuando no hay nada que dibujar
 *   data-ob-lleva="pantalla-pedidos" · data-lleva-texto="Ver sus pedidos": tocar un dato lleva a esa vista
 *
 * Tocar un dato (clic, o Enter con las flechas) emite "ob:dato" con { i, etiqueta, serie, valor, elemento }.
 * preventDefault() impide que lleve a otra parte.
 */
const nums = (t) => (t ? t.split(",").map((x) => (x.trim() === "" ? null : Number(x))) : null);
function leerDatos(el, op = {}) {
  const at = (n) => el.getAttribute(`data-${n}`);
  const numero = (n) => (at(n) ? Number(at(n)) : null);
  let d = {};
  if (at("datos")) {
    try {
      d = JSON.parse(at("datos"));
    } catch (error) {
      console.error("Obsidiana: data-datos no es JSON válido", el, error);
    }
  }
  d = { ...d, ...op };
  let series = Array.isArray(d.series) && typeof d.series[0] === "object" ? d.series.map((s, i) => ({ serie: i + 1, ...s })) : null;
  if (!series) {
    series = [{ nombre: d.nombre || at("nombre") || "", valores: d.valores || nums(at("valores")) || [], previstos: d.previstos || nums(at("previstos")) }];
    const antes = d.comparacion || nums(at("comparacion"));
    if (antes) series.push({ nombre: d.comparacionNombre || at("comparacion-nombre") || "Antes", valores: antes, serie: "neutra", comparacion: true });
  }
  const etiquetas = d.etiquetas || at("etiquetas")?.split(",").map((x) => x.trim()) || [];
  const ref = d.referencia ?? numero("referencia");
  const tramo = at("resaltar")?.split("-").map(Number);
  return {
    series,
    etiquetas,
    eje: d.eje ?? at("eje") ?? "",
    hoy: d.hoy ?? numero("hoy"),
    margen: d.margen ?? numero("margen"),
    referencia: ref == null ? null : typeof ref === "object" ? ref : { valor: ref, nombre: d.referenciaNombre || at("referencia-nombre") || "Meta" },
    previstoNombre: d.previstoNombre || at("previsto-nombre") || "Previsto",
    sinDatos: d.sinDatos || at("sin-datos") || "Sin datos",
    prefijo: d.prefijo ?? at("prefijo") ?? "",
    unidad: d.unidad ?? at("unidad") ?? "",
    apiladas: d.apiladas ?? el.hasAttribute("data-apiladas"),
    horizontal: d.horizontal ?? el.hasAttribute("data-horizontal"),
    directas: d.directas ?? el.hasAttribute("data-directas"),
    resaltar: d.resaltar ?? (tramo?.length > 1 ? tramo : numero("resaltar")),
    dato: d.dato ?? at("dato"),
    min: d.min ?? 0, // una escala fija, para comparar una gráfica con otra
    max: d.max ?? 0,
    n: Math.max(0, ...series.map((s) => s.valores.length), etiquetas.length)
  };
}
/** Un valor con su unidad; con {} por datos, el número solo. */
const textoValor = (d, v) => (v == null ? "—" : `${d.prefijo ? `${d.prefijo} ` : ""}${formatear(v)}${d.unidad ? (d.unidad === "%" ? " %" : ` ${d.unidad}`) : ""}`);
/** Cifras cortas. En un eje todas llevan la misma unidad: la que le toca a la más grande (`tope`). */
function abreviar(v, tope = v) {
  const a = Math.abs(tope);
  const [cada, sigla] = a >= 1e9 ? [1e9, " mil M"] : a >= 1e6 ? [1e6, " M"] : a >= 1e4 ? [1e3, " mil"] : [1, ""];
  if (!v || cada === 1) return formatear(v);
  return `${formatear(v / cada, Number.isInteger(v / cada) ? 0 : 1)}${sigla}`;
}
/**
 * Marcas redondas que dejen poco aire arriba: de los pasos que dan más o menos `pasos` marcas, el que menos
 * se pasa. Lo que se cuenta entero no lleva medias marcas: nadie hizo 2,5 pedidos.
 */
function escala(min, max, pasos = 4, enteros = false) {
  if (min === max) max = min + 1;
  const mag = 10 ** Math.floor(Math.log10((max - min) / pasos));
  const largo = ([paso, a, b]) => (b - a) * paso;
  const lejos = ([, a, b]) => Math.abs(b - a - pasos);
  const [paso, desde, hasta] = [1, 2, 5, 4, 2.5, 3, 10, 20]
    .map((m) => Number((m * mag).toPrecision(6)))
    .filter((x) => !enteros || Number.isInteger(x))
    .map((x) => [x, Math.floor(min / x + 1e-9), Math.ceil(max / x - 1e-9)])
    .filter(([, a, b]) => b - a <= pasos + 1)
    .reduce((x, y) => (largo(y) < largo(x) || (largo(y) === largo(x) && lejos(y) < lejos(x)) ? y : x));
  const marcas = Array.from({ length: hasta - desde + 1 }, (_, i) => Number(((desde + i) * paso).toPrecision(12)));
  return { desde: marcas[0], hasta: marcas.at(-1), marcas };
}
const n1 = (v) => Math.round(v * 10) / 10;
const anchoTexto = (t) => String(t).length * 6.1;
const lienzo = (W, H, dentro, clase = "") => `<svg${clase ? ` class="${clase}"` : ""} viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" focusable="false">${dentro}</svg>`;
const tono = (s) => (s.serie ? ` data-serie="${s.serie}"` : "");
const sumaEn = (d, i, clave = "valores") => d.series.reduce((t, s) => t + (s[clave]?.[i] || 0), 0);
/** Lo que no se señala se apaga: una categoría, o todas las de un tramo. */
const apagada = (d, i) => d.resaltar != null && (Array.isArray(d.resaltar) ? i < d.resaltar[0] || i > d.resaltar[1] : i !== d.resaltar);
/** Una sola serie va con el color de la marca; dos o más, con el suyo cada una. */
const conTonos = (d) => (d.series.filter((s) => !s.comparacion).length > 1 ? d.series : d.series.map((s) => (s.comparacion ? s : { ...s, serie: null })));
/**
 * El nombre de cada categoría dentro de la gráfica. Al cambiar los datos, la que se llama igual es la
 * misma y viaja; si los nombres se repiten, cuenta el puesto.
 */
const clavesDe = (d) => (new Set(d.etiquetas).size === d.n ? d.etiquetas : Array.from({ length: d.n }, (_, i) => i)).map((c) => String(c).replaceAll("|", "/"));
/**
 * Dónde queda cada marca, anotado mientras se dibuja: para llevarla a otro sitio no hay que medir la página.
 * `k(clave, x, y, w, h)` lo guarda y devuelve el atributo. Claves: «b» barra, «p» lo previsto, «x» rótulo,
 * «d» el valor escrito, seguidas de la categoría; «s» el nombre de una serie, «n» un nivel del eje y «r» la
 * raya de la referencia.
 */
function anotar() {
  const cajas = new Map();
  return [cajas, (clave, x, y, w = 1, h = 1) => (cajas.set(clave, { x, y, w, h }), ` data-k="${escapar(clave)}"`)];
}

/** Rejilla, eje de valores y línea de referencia, comunes a barras y líneas. */
function ejes(d, W, H, k, { der = 0 } = {}) {
  const todos = d.apiladas
    ? Array.from({ length: d.n }, (_, i) => [0, 0].map((_, lado) => d.series.reduce((s, x) => s + (lado ? Math.min(0, x.valores[i] || 0) : Math.max(0, x.valores[i] || 0)), 0))).flat()
    : d.series.flatMap((s) => s.valores.filter((v) => v != null));
  const e = escala(Math.min(d.min, ...todos), Math.max(d.max, ...todos, d.referencia?.valor ?? 0), H < 130 ? 2 : H < 220 ? 3 : 4, todos.every(Number.isInteger));
  const tope = Math.max(...e.marcas.map(Math.abs));
  const izq = d.margen ?? Math.ceil(Math.max(...e.marcas.map((v) => anchoTexto(abreviar(v, tope))))) + 14;
  const arriba = d.referencia || d.dato || typeof d.resaltar === "number" ? 20 : 8;
  const abajo = d.etiquetas.length ? 24 : 8;
  const alto = H - arriba - abajo;
  const y = (v) => arriba + alto - ((v - e.desde) / (e.hasta - e.desde)) * alto;
  const vacia = !todos.length;
  const fondo = (vacia ? [0] : e.marcas)
    .map((v) => {
      const yy = Math.round(y(v)) + 0.5;
      return (
        `<g${k(`n|${v}`, 0, yy)}><line class="${v === 0 ? "ob-grafica__base" : "ob-grafica__rejilla"}" x1="${izq}" x2="${W}" y1="${yy}" y2="${yy}"/>` +
        `${vacia ? "" : `<text class="ob-grafica__eje" x="${izq - 10}" y="${yy + 4}" text-anchor="end">${abreviar(v, tope)}</text>`}</g>`
      );
    })
    .join("");
  let frente = "";
  if (d.referencia) {
    // Su nombre va arriba, con una muestra del trazo: sobre las barras no se leería. Del lado donde no hay otro número
    const yy = Math.round(y(d.referencia.valor)) + 0.5;
    const nombre = `${d.referencia.nombre} ${textoValor(d, d.referencia.valor)}`;
    const x0 = typeof d.resaltar === "number" && d.resaltar < d.n / 2 ? Math.round(W - der - anchoTexto(nombre) - 22) : izq;
    frente =
      `<line class="ob-grafica__referencia"${k("r", izq, yy)} x1="${izq}" x2="${W - der}" y1="${yy}" y2="${yy}"/>` +
      `<line class="ob-grafica__referencia" x1="${x0}" x2="${x0 + 14}" y1="7.5" y2="7.5"/><text class="ob-grafica__referencia-texto" x="${x0 + 20}" y="11">${escapar(nombre)}</text>`;
  }
  if (vacia) frente += `<text class="ob-grafica__vacia" x="${n1(izq + (W - izq) / 2)}" y="${n1(arriba + alto / 2)}" text-anchor="middle">${escapar(d.sinDatos)}</text>`;
  return { izq, arriba, alto, y, fondo, frente };
}
/** Etiquetas de abajo: solo las que caben, contadas desde la última para que esa siempre salga. Hoy sale siempre, con el guion debajo. */
function rotulosX(d, H, k, x, separacion) {
  if (!d.etiquetas.length) return "";
  const paso = Math.max(1, Math.ceil((Math.max(...d.etiquetas.map(anchoTexto)) + 10) / separacion));
  const claves = clavesDe(d);
  return d.etiquetas
    .map((t, i) => {
      const hoy = i === d.hoy;
      if (!hoy && ((d.n - 1 - i) % paso || (d.hoy != null && Math.abs(i - d.hoy) < paso))) return "";
      const texto = `<text class="ob-grafica__eje" x="${n1(x(i))}" y="${H - 8}" text-anchor="middle">${escapar(t)}</text>`;
      return `<g${hoy ? ' class="ob-grafica__hoy"' : ""}${k(`x|${claves[i]}`, x(i), H - 12)} data-c="${escapar(claves[i])}" data-i="${i}">${texto}${hoy ? `<rect x="${Math.round(x(i)) - 5}" y="${H - 3}" width="10" height="2.5"/>` : ""}</g>`;
    })
    .join("");
}
/** Barra con la base recta y la punta redondeada (hacia arriba o, si es negativa, hacia abajo). */
function trazoBarra(x, base, punta, w, radio) {
  const s = punta <= base ? 1 : -1;
  const r = Math.min(radio, w / 2, Math.abs(base - punta));
  return `M${n1(x)} ${n1(base)}V${n1(punta + s * r)}Q${n1(x)} ${n1(punta)} ${n1(x + r)} ${n1(punta)}H${n1(x + w - r)}Q${n1(x + w)} ${n1(punta)} ${n1(x + w)} ${n1(punta + s * r)}V${n1(base)}Z`;
}
/** De puntos a trazo: donde falta un dato, la línea se corta. */
const camino = (pts) => pts.map((p, i) => (p ? `${pts[i - 1] ? "L" : "M"}${n1(p[0])} ${n1(p[1])}` : "")).join("");
/** El área debajo de la línea, un pedazo por cada tramo sin cortes. */
function areaBajo(pts, base) {
  let area = "";
  pts.forEach((p, i) => {
    if (!p) return;
    if (!pts[i - 1]) area += `M${n1(p[0])} ${n1(base)}`;
    area += `L${n1(p[0])} ${n1(p[1])}`;
    if (!pts[i + 1]) area += `L${n1(p[0])} ${n1(base)}Z`;
  });
  return area;
}

/* ========================================================================================== */
/* Gráficas: dibujo. Cada una devuelve sus capas y cómo se recorre.                              */
/* ========================================================================================== */
/* `fondo` está quieto, `plano` es lo que se corre y `frente` va por encima (la referencia) */
const DIBUJOS_GRAFICA = {
  barras(d, W, H) {
    if (d.horizontal) return barrasHorizontales(d, W, H);
    const [cajas, k] = anotar();
    const { izq, y, fondo, frente, arriba, alto } = ejes(d, W, H, k);
    const series = conTonos(d);
    const claves = clavesDe(d);
    // Con muchas barras, se dejan a la derecha los píxeles que pide el último rótulo para salir entero
    const der = Math.max(0, (anchoTexto(d.etiquetas.at(-1) ?? "") - (W - izq) / Math.max(1, d.n)) / 2);
    const banda = (W - izq - der) / Math.max(1, d.n);
    const centro = (i) => izq + banda * (i + 0.5);
    const grupo = d.apiladas ? 1 : series.length;
    const ancho = Math.max(2, Math.min(24, Math.round((banda * 0.66 - 2 * (grupo - 1)) / grupo)));
    // A píxel entero: al 100 % de Windows una barra entre dos píxeles se ve borrosa
    const x0 = (i) => Math.round(centro(i) - (ancho * grupo + 2 * (grupo - 1)) / 2);
    const cero = Math.round(y(0));
    const radio = Math.min(4, ancho / 4);
    let grupos = "";
    let datos = "";
    const puntas = [];
    for (let i = 0; i < d.n; i++) {
      let mas = 0;
      let menos = 0;
      let trazos = "";
      puntas[i] = cero;
      const vivas = series.filter((s) => s.valores[i]);
      series.forEach((s, j) => {
        const v = s.valores[i];
        const x = x0(i) + (d.apiladas ? 0 : j * (ancho + 2));
        const barra = (letra, clase, base, punta, r) => {
          // El contorno de lo previsto va por dentro: hueca o llena, la barra mide lo mismo
          const [m, s1] = letra === "p" ? [0.75, Math.sign(base - punta)] : [0, 0];
          const caja = k(`${letra}|${claves[i]}|${j}`, x, Math.min(base, punta), ancho, Math.abs(base - punta));
          trazos += `<path class="ob-grafica__barra${clase}"${tono(s)} data-i="${i}" data-s="${j}"${caja} d="${trazoBarra(x + m, base - m * s1, punta + m * s1, ancho - 2 * m, Math.max(0, r - m))}"/>`;
        };
        // Un cero es un dato: queda su raya en la base. Donde no hay dato, no hay nada
        if (v === 0 && (d.apiladas ? !vivas.length && j === 0 : true)) barra("b", " ob-grafica__barra--cero", cero, cero - 2, 0);
        if (!v) return;
        const lado = v < 0 ? -1 : 1;
        const desde = d.apiladas ? (lado < 0 ? menos : mas) : 0;
        const hasta = desde + v;
        if (lado < 0) menos = hasta;
        else mas = hasta;
        // Solo la punta de afuera va redondeada
        const ultima = !d.apiladas || vivas.filter((o) => Math.sign(o.valores[i]) === lado).at(-1) === s;
        const corte = hasta - lado * limitar(s.previstos?.[i] || 0, 0, Math.abs(v));
        const tramo = (a, b, previsto) => {
          if (a === b) return;
          const base = Math.round(y(a)) - (a ? 2 * lado : 0); // 2 px de aire entre un tramo y el siguiente
          const punta = lado > 0 ? Math.min(Math.round(y(b)), base - 1) : Math.max(Math.round(y(b)), base + 1);
          puntas[i] = Math.min(puntas[i], punta);
          barra(previsto ? "p" : "b", `${lado < 0 ? " ob-grafica__barra--negativa" : ""}${previsto ? " ob-grafica__barra--prevista" : ""}`, base, punta, b === hasta && ultima ? radio : 0);
        };
        tramo(desde, corte, false);
        tramo(corte, hasta, true);
      });
      if (trazos) grupos += `<g class="ob-grafica__grupo${apagada(d, i) ? " ob-grafica__grupo--tenue" : ""}" data-c="${escapar(claves[i])}" data-i="${i}" style="--ob-i:${i}">${trazos}</g>`;
      const conDato = d.dato === "todos" || i === d.resaltar || (d.dato === "ultimo" && i === d.n - 1);
      if (conDato && series.length === 1 && series[0].valores[i] != null)
        datos += `<text class="ob-grafica__dato"${k(`d|${claves[i]}`, centro(i), puntas[i])} data-c="${escapar(claves[i])}" data-i="${i}" x="${n1(centro(i))}" y="${n1(puntas[i] - 7)}" text-anchor="middle">${escapar(formatear(series[0].valores[i]))}</text>`;
    }
    const columna = series.length > 1 ? `<rect class="ob-grafica__columna" x="0" y="${arriba}" width="${n1(banda)}" height="${alto}" rx="4"/>` : "";
    return {
      cajas,
      izq,
      cero,
      nivel: y,
      fondo: fondo + columna,
      plano: `<g style="--ob-cero:${cero}px">${grupos}</g>${datos}${rotulosX(d, H, k, centro, banda)}`,
      frente,
      indice: (x) => Math.floor((x - izq) / banda),
      ancla: (i) => ({ x: centro(i), y: puntas[i] }),
      activar: (i, caja) => $(".ob-grafica__columna", caja)?.setAttribute("x", n1(izq + banda * i))
    };
  },

  lineas(d, W, H) {
    const [cajas, k] = anotar();
    const series = conTonos(d);
    const der = d.directas ? Math.ceil(Math.max(...series.map((s) => anchoTexto(s.nombre)))) + 18 : Math.max(8, anchoTexto(d.etiquetas.at(-1) ?? "") / 2);
    const { izq, y, fondo, frente, arriba, alto } = ejes(d, W, H, k, { der });
    // Con un solo dato no hay línea: el punto va en el medio
    const x = (i) => (d.n > 1 ? izq + ((W - izq - der) * i) / (d.n - 1) : izq + (W - izq - der) / 2);
    const linea = trazosDeLinea(series, series.map((s) => Array.from({ length: d.n }, (_, i) => (s.valores[i] == null ? null : [x(i), y(s.valores[i])]))), y(0), 5);
    let nombres = "";
    if (d.directas) {
      // Los nombres al final de la línea, separados al menos 15 px entre sí
      const lista = series.map((s, j) => ({ s, j, y: linea.puntos[j].findLast(Boolean)?.[1] ?? 0 })).sort((a, b) => a.y - b.y);
      lista.forEach((p, i) => i && (p.y = Math.max(p.y, lista[i - 1].y + 15)));
      const sobra = (lista.at(-1)?.y ?? 0) - (arriba + alto);
      if (sobra > 0) lista.forEach((p) => (p.y -= sobra));
      nombres = lista.map((p) => `<text class="ob-grafica__dato"${k(`s|${p.j}`, W - der, p.y)} x="${W - der + 14}" y="${n1(p.y + 4)}">${escapar(p.s.nombre)}</text>`).join("");
    }
    return {
      ...linea,
      cajas,
      cero: y(0),
      nivel: y,
      fondo: `${fondo}<line class="ob-grafica__guia" x1="0" x2="0" y1="${arriba}" y2="${arriba + alto}"/>`,
      plano: linea.plano + nombres + rotulosX(d, H, k, x, (W - izq - der) / Math.max(1, d.n - 1)),
      frente,
      indice: (px) => (d.n > 1 ? Math.round(((px - izq) / (W - izq - der)) * (d.n - 1)) : 0)
    };
  },

  /** La tendencia al lado de una cifra: sin ejes, y el último punto es el valor de hoy. */
  sparkline(d, W, H) {
    const series = conTonos(d);
    const todos = series.flatMap((s) => s.valores.filter((v) => v != null));
    // Con un solo día no hay tendencia
    if (d.n < 2 || todos.length < 2 || W < 36) return { plano: "", cajas: new Map(), puntos: [], trazar() {}, indice: () => -1 };
    const min = Math.min(...todos);
    const rango = Math.max(...todos) - min || 1;
    const punto = (s) => (_, i) => (s.valores[i] == null ? null : [2 + (i / (d.n - 1)) * (W - 8), H - 5 - ((s.valores[i] - min) / rango) * (H - 10)]);
    return { ...trazosDeLinea(series, series.map((s) => Array.from({ length: d.n }, punto(s))), H, 4, false), cajas: new Map(), indice: (px) => Math.round(((px - 2) / (W - 8)) * (d.n - 1)) };
  }
};
/** Las líneas, su punto final y los marcadores del recorrido. `trazar` las lleva a otros puntos sin rehacer nada. */
function trazosDeLinea(series, puntos, base, radio, conArea = true) {
  const sola = conArea && series.filter((s) => !s.comparacion).length === 1;
  const orden = series.map((s, j) => [s, j]).sort(([a], [b]) => !!b.comparacion - !!a.comparacion); // las de comparación, debajo
  const plano =
    orden
      .map(([s, j]) => {
        const c = camino(puntos[j]);
        if (s.comparacion) return `<path class="ob-grafica__linea ob-grafica__linea--comparacion"${tono(s)} data-linea="${j}" d="${c}"/>`;
        const fin = puntos[j].findLast(Boolean);
        return (
          (sola ? `<path class="ob-grafica__area" data-area="${j}" d="${areaBajo(puntos[j], base)}"/>` : "") +
          `<path class="ob-grafica__linea"${tono(s)} data-linea="${j}" pathLength="1" d="${c}"/>` +
          (fin ? `<circle class="ob-grafica__punto--final"${tono(s)} data-fin="${j}" r="${radio}" cx="${n1(fin[0])}" cy="${n1(fin[1])}"/>` : "")
        );
      })
      .join("") + series.map((s, j) => `<circle class="ob-grafica__marcador"${tono(s)} data-s="${j}" r="${radio}"/>`).join("");
  const xDe = (i) => puntos.find((p) => p[i])?.[i][0] ?? 0;
  return {
    plano,
    puntos,
    ancla: (i) => ({ x: xDe(i), y: Math.min(...puntos.map((p) => p[i]?.[1] ?? Infinity)) }),
    activar(i, caja) {
      ["x1", "x2"].forEach((a) => $(".ob-grafica__guia", caja)?.setAttribute(a, n1(xDe(i))));
      $$(".ob-grafica__marcador", caja).forEach((c) => {
        const p = puntos[c.getAttribute("data-s")][i];
        c.style.display = p ? "" : "none";
        if (p) ["cx", "cy"].forEach((a, eje) => c.setAttribute(a, n1(p[eje])));
      });
    },
    trazar(caja, pts) {
      pts.forEach((p, j) => {
        const fin = p.findLast(Boolean);
        $(`[data-linea="${j}"]`, caja)?.setAttribute("d", camino(p));
        $(`[data-area="${j}"]`, caja)?.setAttribute("d", areaBajo(p, base));
        if (fin) ["cx", "cy"].forEach((a, eje) => $(`[data-fin="${j}"]`, caja)?.setAttribute(a, n1(fin[eje])));
      });
    }
  };
}
/** Categorías con nombre largo: una fila por categoría, el nombre a la izquierda y el valor al final. */
function barrasHorizontales(d, W, H) {
  const [cajas, k] = anotar();
  const s = conTonos(d)[0];
  const claves = clavesDe(d);
  const max = Math.max(...s.valores, 1);
  const izq = Math.round(Math.min(W * 0.4, Math.max(0, ...d.etiquetas.map(anchoTexto)) * 1.12 + 18));
  const der = Math.max(0, ...s.valores.map((v) => anchoTexto(textoValor(d, v)))) * 1.1 + 12;
  const fila = H / Math.max(1, d.n);
  const alto = Math.round(Math.min(18, fila * 0.56));
  const w = (v) => Math.max(2, Math.round((v / max) * (W - izq - der)));
  const arriba = (i) => Math.round(fila * i + (fila - alto) / 2);
  const barras = s.valores
    .map((v, i) => {
      const y = arriba(i);
      const x1 = izq + w(v);
      const r = Math.min(4, alto / 2, w(v));
      const medio = y + alto / 2;
      return (
        `<text class="ob-grafica__eje ob-grafica__eje--nombre"${k(`x|${claves[i]}`, 0, medio)} data-c="${escapar(claves[i])}" data-i="${i}" x="0" y="${n1(medio + 4)}">${escapar(d.etiquetas[i] || "")}</text>` +
        `<g class="ob-grafica__grupo ob-grafica__grupo--horizontal${apagada(d, i) ? " ob-grafica__grupo--tenue" : ""}" data-c="${escapar(claves[i])}" data-i="${i}" style="--ob-i:${i}">` +
        `<path class="ob-grafica__barra ob-grafica__barra--horizontal" data-i="${i}" data-s="0"${k(`b|${claves[i]}|0`, izq, y, w(v), alto)} d="M${izq} ${y}H${n1(x1 - r)}Q${x1} ${y} ${x1} ${n1(y + r)}V${n1(y + alto - r)}Q${x1} ${y + alto} ${n1(x1 - r)} ${y + alto}H${izq}Z"/></g>` +
        `<text class="ob-grafica__dato"${k(`d|${claves[i]}`, x1, medio)} data-c="${escapar(claves[i])}" data-i="${i}" x="${x1 + 8}" y="${n1(medio + 4)}">${escapar(textoValor(d, v))}</text>`
      );
    })
    .join("");
  return { cajas, plano: `<g style="--ob-cero:${izq}px">${barras}</g>`, indice: (x, y) => Math.floor(y / fila), ancla: () => null, vertical: true };
}

const unidadDe = (d) => [d.prefijo, d.unidad].filter(Boolean).join(" ");
/**
 * Pista: primero de qué momento o categoría se habla; luego cada serie con su trazo y su valor. La unidad
 * va pegada al número si es uno solo; si son varios, una vez, encima de ellos.
 */
function htmlPista(d, cabeza, filas, pie = "") {
  const abajo = pie ? `<span class="ob-pista__pie">${escapar(pie)}${iconoInterno("flecha", 12)}</span>` : "";
  if (filas.length === 1) return `<div class="ob-pista__datos ob-pista__datos--una"><span class="ob-pista__cabeza">${escapar(cabeza)}</span><span class="ob-pista__valor">${escapar(textoValor(d, filas[0].valor))}</span>${abajo}</div>`;
  return `<div class="ob-pista__datos"><span class="ob-pista__cabeza">${escapar(cabeza)}</span><span class="ob-pista__unidad">${escapar(unidadDe(d))}</span>${filas
    .map((f) => `<span${f.suma ? "" : ' class="ob-pista__trazo"'}${f.serie ? ` data-serie="${f.serie}"` : ""}${f.hueca ? " data-hueca" : ""}></span><span class="ob-pista__nombre">${escapar(f.nombre)}</span><span class="ob-pista__valor">${textoValor({}, f.valor)}</span>`)
    .join("")}${abajo}</div>`;
}
/** Lo mismo, dicho en voz alta. */
const decirPista = (d, cabeza, filas, pie = "") => anunciar(`${cabeza}: ${filas.map((f, i) => `${f.nombre} ${i ? textoValor({}, f.valor) : textoValor(d, f.valor)}`).join(", ")}${pie ? `. Enter: ${pie}` : ""}`);
/** Tocar un dato: decide quien escucha ob:dato; si nadie lo impide, lleva a donde diga data-ob-lleva. */
function tocarDato(el, detalle) {
  const ev = emitir(el, "dato", detalle, true);
  const destino = el.getAttribute("data-ob-lleva");
  if (destino && !ev.defaultPrevented) O.vistas.ir(destino);
}
/*
 * Las gráficas oyen «pointermove» y no «pointerover»: al desplazar la página pasan por debajo del cursor, y
 * con «pointerover» se encenderían solas. Con el dedo, que no se pasea, se encienden al tocar.
 */
const pieDe = (el) => (el.hasAttribute("data-ob-lleva") ? el.getAttribute("data-lleva-texto") || "Abrir" : "");

/* ========================================================================================== */
/* Gráficas: de unos datos a otros                                                               */
/* ========================================================================================== */
/*
 * Los datos nuevos salen de los de antes, y tiene que fluir en un portátil de oficina:
 *   · la geometría se sabe al dibujar, así que no se mide nada en la página;
 *   · si el eje se corrió (otras semanas), se corre el plano entero: una sola capa, no una por barra;
 *   · lo que no cambió de sitio no se anima, y una gráfica que no está a la vista tampoco.
 */
const ojoGraficas = new IntersectionObserver((lista) =>
  lista.forEach((e) => {
    e.target.__obALaVista = e.isIntersecting;
    if (e.isIntersecting) e.target.removeAttribute("data-ob-espera");
  })
);
const seMueve = (el) => el.__obALaVista && !reducido();
const viajeDeDatos = () => ({ duration: tiempo("--t-grafica", 560), easing: curva("--curva-morfo") });
/** Mientras dura, la gráfica es una ventana: nada pasa por encima del eje ni se sale (data-mudando, en la hoja). */
function alTerminarMudanza(el, viajes, limpiar) {
  const turno = (el.__obMudanza = {});
  el.setAttribute("data-mudando", "");
  Promise.allSettled(viajes.map((v) => v?.finished)).then(() => {
    limpiar?.();
    if (el.__obMudanza === turno) el.removeAttribute("data-mudando");
  });
}
const matrizDe = (m) => new DOMMatrixReadOnly(getComputedStyle(m).transform);
/** Dónde se ve cada marca ahora mismo: donde se dibujó o, si va a mitad de camino, donde vaya. */
function dondeVan(el, cajas, corrido) {
  const van = new Map(cajas);
  $$("[data-k]", el).forEach((m) => {
    const c = cajas.get(m.getAttribute("data-k"));
    const t = matrizDe(m);
    if (c) van.set(m.getAttribute("data-k"), { x: c.x + t.e + (m.closest(".ob-grafica__plano") ? corrido : 0), y: c.y + t.f, w: c.w * t.a, h: c.h * t.d });
  });
  return van;
}
/** Lleva el dibujo de antes al nuevo. `viejo` y `nuevo` son lo que devolvió cada dibujo; `dibujar` pinta el nuevo. */
function mudarDibujo(el, viejo, dibujar) {
  const viaje = viajeDeDatos();
  const planoViejo = $(".ob-grafica__plano", el);
  const aMedias = el.hasAttribute("data-mudando");
  const llevaba = aMedias ? matrizDe(planoViejo).e : 0;
  const antes = aMedias ? dondeVan(el, viejo.cajas, llevaba) : viejo.cajas;
  const niveles = $$(".ob-grafica__fondo [data-k]", el);
  const nuevo = dibujar();
  // Si el eje quedó más adentro, la ventana se abre hasta donde estaba: de ahí vienen las barras
  $(".ob-grafica__ventana", el).style.setProperty("--ob-izq", `${Math.min(viejo.izq || 0, nuevo.izq || 0)}px`);
  const plano = $(".ob-grafica__plano", el);
  const comunes = [...nuevo.cajas].filter(([k]) => k[0] === "x" && antes.has(k));
  const corridas = comunes.map(([k, c]) => antes.get(k).x - c.x).sort((a, b) => a - b);
  const corrida = corridas[corridas.length >> 1] || 0;
  const igual = (a, b) => Math.abs(a - b) < 1;
  const viajes = [];
  // Lo que ya no está queda en un grupo aparte, con sus colores, hasta que sale
  const grupo = (marcas) => {
    const g = doc.createElementNS("http://www.w3.org/2000/svg", "g");
    g.append(...marcas);
    return g;
  };
  const siguen = new Set([...nuevo.cajas.keys()].filter((k) => k[0] === "x").map((k) => k.slice(2)));
  const salen = grupo($$("[data-c]", planoViejo).filter((m) => !siguen.has(m.getAttribute("data-c"))));
  const seFunden = (g, capa) => {
    if (!g.childNodes.length) return;
    capa.prepend(g);
    viajes.push(animar(g, [{ opacity: 1 }, { opacity: 0 }], { duration: tiempo("--t-salida", 140), fill: "forwards" }));
  };

  const aUna = !nuevo.puntos && Math.abs(corrida) > 1 && [...nuevo.cajas].every(([k, c]) => {
    const a = antes.get(k);
    return !a || (igual(a.y, c.y) && ("nr".includes(k[0]) || (igual(a.x - c.x, corrida) && igual(a.w, c.w) && igual(a.h, c.h))));
  });
  // Lo que se apaga o se enciende lo hace en el camino, no de golpe
  const apagados = new Set($$(".ob-grafica__grupo--tenue", planoViejo).map((g) => g.getAttribute("data-c")));
  $$(".ob-grafica__grupo", plano).forEach((g) => {
    const c = g.getAttribute("data-c");
    const era = apagados.has(c);
    if (antes.has(`x|${c}`) && era !== g.matches(".ob-grafica__grupo--tenue")) viajes.push(animar(g, [{ opacity: era ? 0.42 : 1, offset: 0 }], viaje));
  });
  if (aUna) {
    salen.setAttribute("transform", `translate(${llevaba - corrida} 0)`);
    plano.prepend(salen);
    viajes.push(animar(plano, [{ transform: `translateX(${corrida}px)` }, { transform: "none" }], viaje));
    return alTerminarMudanza(el, viajes, () => salen.remove());
  }
  // Cada marca por su cuenta: la que sigue se estira hasta su medida; la que llega crece desde la base
  $$("[data-k]", el).forEach((m) => {
    const clave = m.getAttribute("data-k");
    const [letra, categoria] = clave.split("|");
    const [a, c] = [antes.get(clave), nuevo.cajas.get(clave)];
    if (a && igual(a.x, c.x) && igual(a.y, c.y) && igual(a.w, c.w) && igual(a.h, c.h)) return;
    const llena = letra === "b" || letra === "p";
    let de;
    if (a) de = { transform: `translate(${a.x - c.x}px, ${a.y - c.y}px)${llena ? ` scale(${a.w / c.w}, ${a.h / c.h})` : ""}` };
    else if (letra === "n") {
      // Un nivel nuevo viene de donde estaría en el eje de antes; si ese eje era de otra medida, entra en su puesto
      const dy = viejo.nivel(Number(categoria)) - nuevo.nivel(Number(categoria));
      de = { transform: `translate(0, ${Math.abs(dy) < nuevo.cero ? dy : 0}px)`, opacity: 0 };
    } else if (!llena || !antes.has(`x|${categoria}`)) de = { transform: `translate(${corrida}px, 0)`, opacity: 0 };
    else de = { transform: nuevo.vertical ? "scale(0, 1)" : m.matches(".ob-grafica__barra--negativa") ? "scale(1, 0)" : `translate(0, ${c.h}px) scale(1, 0)` };
    viajes.push(animar(m, [{ ...de, offset: 0 }], { ...viaje, delay: Math.min(Number(m.getAttribute("data-i")) || 0, 12) * 9, fill: "backwards" }));
  });
  const viejos = grupo(niveles.filter((n) => !nuevo.cajas.has(n.getAttribute("data-k"))));
  seFunden(salen, plano);
  seFunden(viejos, $(".ob-grafica__fondo", el) || plano);
  alTerminarMudanza(el, viajes, () => [salen, viejos].forEach((g) => g.remove()));
}
/** Un reloj con la curva del sistema, para lo único que no se mueve con transform: el trazo de una línea. */
function relojDe({ duration, easing }) {
  const arrancar = (curvaDe) => {
    const reloj = new Animation(new KeyframeEffect(null, null, { duration, easing: curvaDe }));
    reloj.play();
    return reloj;
  };
  try {
    return arrancar(easing);
  } catch {
    return arrancar("ease-in-out"); // un navegador sin linear()
  }
}
/** Una línea a mitad de camino entre dos: a lo largo de cada una, aunque tengan distinta cantidad de puntos. */
function mezclarPuntos(de, a, p) {
  const viejos = de.filter(Boolean);
  const cuantos = a.filter(Boolean).length;
  if (!viejos.length) return a;
  let j = 0;
  return a.map((punto) => {
    if (!punto) return null;
    const t = (j++ / Math.max(1, cuantos - 1)) * (viejos.length - 1);
    const [v, w] = [viejos[Math.floor(t)], viejos[Math.ceil(t)]];
    return punto.map((c, eje) => (v[eje] + (w[eje] - v[eje]) * (t % 1)) * (1 - p) + c * p);
  });
}

/* ========================================================================================== */
/* Gráficas: vida (tamaño, recorrido con ratón y teclado, cambio de datos, leyenda y tabla)      */
/* ========================================================================================== */
function vidaGrafica(el, tipo) {
  const chica = tipo === "sparkline";
  let d = leerDatos(el);
  let dib = null;
  let activo = null;
  let [W, H] = [0, 0];
  let vistos = null; // líneas: por dónde van los puntos ahora mismo

  const dibujar = () => {
    if (!H) el.style.height = `${(H = chica ? 28 : 180)}px`; // sin alto propio se le da uno: así dibujarse no lo cambia
    dib = DIBUJOS_GRAFICA[tipo](d, W, H);
    vistos = dib.puntos;
    el.innerHTML =
      (dib.fondo ? lienzo(W, H, dib.fondo, "ob-grafica__fondo") : "") +
      `<div class="ob-grafica__ventana" style="--ob-izq:${dib.izq || 0}px">${lienzo(W, H, dib.plano, "ob-grafica__plano")}</div>` +
      (dib.frente ? lienzo(W, H, dib.frente, "ob-grafica__frente") : "");
    return dib;
  };
  const soltar = () => {
    if (activo == null) return;
    activo = null;
    el.removeAttribute("data-activa");
    $$("[data-i][data-activa]", el).forEach((m) => m.removeAttribute("data-activa"));
    ocultarPista(true);
  };
  const activar = (i, hablar) => {
    i = limitar(i, 0, d.n - 1);
    if (i === activo || !d.n) return;
    activo = i;
    el.setAttribute("data-activa", "");
    $$(".ob-grafica__grupo", el).forEach((m) => m.toggleAttribute("data-activa", Number(m.getAttribute("data-i")) === i));
    dib.activar?.(i, el);
    const filas = conTonos(d).map((s) => ({ serie: s.serie, nombre: s.nombre || "Valor", valor: s.valores[i] }));
    if (d.apiladas) filas.push({ suma: true, nombre: "Total", valor: sumaEn(d, i) });
    const falta = sumaEn(d, i, "previstos");
    if (falta) filas.push({ serie: "neutra", hueca: true, nombre: d.previstoNombre, valor: falta });
    const cabeza = `${d.eje ? `${d.eje} ` : ""}${d.etiquetas[i] ?? ""}`;
    const p = dib.ancla?.(i); // las horizontales ya llevan el valor escrito: no hace falta pista
    const pie = pieDe(el);
    if (p) {
      const r = el.getBoundingClientRect();
      mostrarPista({ x: r.left + p.x, y: r.top + p.y }, htmlPista(d, cabeza, filas, pie), { inmediata: true, separacion: 12 });
    }
    if (hablar) decirPista(d, cabeza, filas, pie);
  };
  /** Qué se tocó: la barra o el punto bajo el dedo; en una pila, por fuera de los tramos, la pila entera. */
  const tocar = (i, marca, y, desde) => {
    const propias = d.series.map((_, k) => k).filter((k) => !d.series[k].comparacion && d.series[k].valores[i] != null);
    if (!propias.length) return;
    let k = marca ? Number(marca.getAttribute("data-s")) : d.apiladas && propias.length > 1 ? null : propias[0];
    if (dib.puntos) {
      const lejos = (s) => Math.abs(dib.puntos[s][i][1] - (y ?? dib.puntos[propias[0]][i][1]));
      k = propias.reduce((a, b) => (lejos(b) < lejos(a) ? b : a));
      marca = $(`.ob-grafica__marcador[data-s="${k}"]`, el);
    }
    marca ||= $$(`.ob-grafica__barra[data-i="${i}"]`, el).sort((a, b) => b.getBBox().height - a.getBBox().height)[0];
    tocarDato(el, { i, etiqueta: d.etiquetas[i] ?? "", serie: k == null ? null : d.series[k].nombre, valor: k == null ? sumaEn(d, i) : d.series[k].valores[i], elemento: desde || marca || el });
  };

  // La de una cifra solo se recorre si dice de qué día es cada punto, y eso puede llegar después, por código
  let recorrida = false;
  const recorrer = () => {
    if (recorrida || (chica && !d.etiquetas.length)) return;
    recorrida = true;
    el.removeAttribute("aria-hidden");
    const cual = (e) => {
      const r = el.getBoundingClientRect();
      const i = dib?.indice(e.clientX - r.left, e.clientY - r.top);
      return i >= 0 && i < d.n ? i : null;
    };
    el.addEventListener("pointermove", (e) => {
      const i = cual(e);
      if (i == null) soltar();
      else activar(i, false);
    });
    el.addEventListener("pointerleave", soltar);
    el.addEventListener("blur", soltar);
    el.addEventListener("click", (e) => {
      const i = cual(e);
      if (i == null) return;
      activo = null; // al pulsar se esconde la pista: vuelve a salir
      activar(i, false);
      tocar(i, e.target.closest?.(".ob-grafica__barra"), e.clientY - el.getBoundingClientRect().top);
    });
    el.addEventListener("keydown", (e) => {
      const [mas, menos] = dib?.vertical ? ["ArrowDown", "ArrowUp"] : ["ArrowRight", "ArrowLeft"];
      const ir = { [mas]: (activo ?? -1) + 1, [menos]: (activo ?? d.n) - 1, Home: 0, End: d.n - 1 }[e.key];
      if (activo != null && (e.key === "Escape" || e.key === "Enter")) {
        e.preventDefault();
        return e.key === "Enter" ? tocar(activo) : soltar();
      }
      if (ir == null) return;
      e.preventDefault();
      activar(ir, true);
    });
    // Se recorre con las flechas; el resumen lo da aria-label y los valores se dicen en voz alta
    el.tabIndex = 0;
    el.setAttribute("role", "group");
    el.setAttribute("aria-roledescription", "gráfica");
  };
  if (chica && !el.hasAttribute("role")) el.setAttribute("aria-hidden", "true");
  recorrer();
  if (!chica) leyendaDe(el, d);

  const vida = {
    datos: () => d,
    tocar,
    redibujar() {
      el.setAttribute("data-ob-dibujada", "");
      [W, H] = [el.clientWidth, el.clientHeight];
      if (W) dibujar();
    },
    senalar: (i) => (i == null ? soltar() : activar(i)),
    reproducir() {
      el.removeAttribute("data-ob-dibujada");
      if (W) dibujar(); // si aún no tiene tamaño, la dibuja el observador: medir aquí obligaría a acomodar la página
    },
    /** Los datos nuevos salen de los de antes; si llegan otros a mitad de camino, siguen desde lo que se ve. */
    fijar(op) {
      const [viejo, de] = [dib, vistos];
      const habia = dib && d.series.some((s) => s.valores.some((v) => v != null));
      soltar();
      d = leerDatos(el, op);
      recorrer();
      if (!chica) leyendaDe(el, d);
      if (el.__obTabla) return el.__obTabla.refrescar();
      if (!habia) return vida.reproducir();
      if (!W) return; // escondida: se dibuja cuando se vea
      el.setAttribute("data-ob-dibujada", "");
      if (!seMueve(el)) return void dibujar();
      mudarDibujo(el, viejo, dibujar);
      if (!de?.length || de.length !== dib.puntos?.length) return;
      const { trazar, puntos } = dib;
      const reloj = relojDe(viajeDeDatos());
      const paso = () => {
        if (dib.trazar !== trazar) return; // ya hay otro dibujo
        const sigue = reloj.playState !== "finished";
        vistos = sigue ? puntos.map((p, k) => mezclarPuntos(de[k], p, reloj.effect.getComputedTiming().progress ?? 1)) : puntos;
        trazar(el, vistos);
        if (sigue) requestAnimationFrame(paso);
      };
      paso();
    },
    /** Las barras o los puntos, para llevarlos a la tabla y traerlos de vuelta (ver `tumbar`). */
    marcas(r = el.getBoundingClientRect()) {
      if (dib.puntos) {
        return dib.puntos.flatMap((pts, k) => {
          const linea = $(`[data-linea="${k}"]`, el);
          return pts.flatMap((p, i) => (p ? [{ clave: `${i}|${k}`, de: linea, x: r.left + p[0], y: r.top + p[1], angulo: 90, lejos: -3, largo: 6, grueso: 6 }] : []));
        });
      }
      return $$(".ob-grafica__barra", el).flatMap((m) => {
        const c = dib.cajas.get(m.getAttribute("data-k"));
        if (!c) return []; // ya no está en los datos: se está yendo
        const comun = { clave: `${m.getAttribute("data-i")}|${m.getAttribute("data-s")}${m.matches(".ob-grafica__barra--prevista") ? "|p" : ""}`, de: m };
        if (dib.vertical) return { ...comun, ...acostada(r.left + c.x, r.left + c.x, r.top + c.y, c.w, c.h) };
        const baja = m.matches(".ob-grafica__barra--negativa");
        return { ...comun, x: r.left + c.x + c.w / 2, y: r.top + dib.cero, angulo: baja ? 180 : 0, lejos: baja ? c.y - dib.cero : dib.cero - c.y - c.h, largo: c.h, grueso: c.w };
      });
    },
    /** Los rótulos del eje que se ven: su puesto y dónde quedan. */
    rotulos(r = el.getBoundingClientRect()) {
      const claves = clavesDe(d);
      return d.etiquetas.flatMap((texto, i) => {
        const c = dib.cajas.get(`x|${claves[i]}`);
        return c ? [{ i, texto, x: r.left + c.x, y: r.top + c.y, alInicio: dib.vertical }] : [];
      });
    }
  };
  // El tamaño lo trae el aviso: preguntarlo aquí obligaría a acomodar la página una vez por gráfica
  new ResizeObserver(([{ contentRect: r }]) => {
    const [ancho, alto] = [Math.round(r.width), Math.round(r.height)];
    if (ancho === W && alto === H) return;
    [W, H] = [ancho, alto];
    if (!W) return;
    // Crece una sola vez, al estrenarse: cambiar de tamaño o volver a la pantalla no la repite
    if (dib) el.setAttribute("data-ob-dibujada", "");
    dibujar();
  }).observe(el);
  return vida;
}
/**
 * Con dos series o más hay leyenda, salvo que los nombres vayan en la propia gráfica. Va encima; con
 * data-leyenda="id" va en ese elemento (la cabecera de la tarjeta, por ejemplo) y con "no", en ninguna parte.
 */
function leyendaDe(el, d) {
  const donde = el.getAttribute("data-leyenda");
  const aparte = donde && donde !== "no" ? elemento(donde) : null;
  const propia = el.previousElementSibling?.matches("[data-ob-leyenda-auto]") ? el.previousElementSibling : null;
  const previsto = d.series.some((s) => s.previstos?.some(Boolean));
  if ((d.series.length < 2 && !previsto) || d.directas || donde === "no") return aparte ? aparte.replaceChildren() : propia?.remove();
  const linea = el.getAttribute("data-ob-grafica") === "lineas";
  const caja = aparte || propia || crear("div", "ob-leyenda");
  const html =
    conTonos(d)
      .map((s) => `<span class="ob-leyenda__elemento"><span class="ob-leyenda__muestra${linea ? " ob-leyenda__muestra--linea" : ""}"${tono(s)}></span>${escapar(s.nombre)}</span>`)
      .join("") + (previsto ? `<span class="ob-leyenda__elemento"><span class="ob-leyenda__muestra ob-leyenda__muestra--hueca"></span>${escapar(d.previstoNombre)}</span>` : "");
  if (caja.innerHTML !== html) caja.innerHTML = html;
  if (aparte || propia) return;
  caja.setAttribute("data-ob-leyenda-auto", "");
  el.before(caja);
}

/* --- Anillo: el centro dice el total y, al pasar por un tramo, el suyo --------------------------- */
function vidaAnillo(el) {
  const at = (n) => el.getAttribute(`data-${n}`);
  let segmentos = [];
  let texto = {};
  let activo = null;
  const leer = (op = {}) => {
    const valores = op.valores || nums(at("valores")) || [];
    const etiquetas = op.etiquetas || (at("etiquetas") || "").split(",");
    const series = op.series || (at("series") || "").split(",").map((s) => s.trim());
    segmentos = op.segmentos || valores.map((v, i) => ({ valor: v, etiqueta: (etiquetas[i] || "").trim(), serie: series[i] || i + 1 }));
    texto = { prefijo: op.prefijo ?? at("prefijo") ?? "", unidad: op.unidad ?? at("unidad") ?? "" };
  };
  const tam = Number(at("tamano")) || 120;
  const grosor = Number(at("grosor")) || 12;
  const r = (tam - grosor) / 2;
  el.classList.add("ob-dona");
  el.style.minWidth = el.style.minHeight = `${tam}px`;
  el.tabIndex = 0;
  el.setAttribute("role", "group");
  el.setAttribute("aria-roledescription", "gráfica");
  const suma = () => segmentos.reduce((s, x) => s + x.valor, 0);
  const total = () => suma() || 1; // para repartir, nunca cero
  const leyenda = () => (at("leyenda") ? elemento(at("leyenda")) : null);
  const centro = (i) => {
    const s = segmentos[i];
    const [valor, etiqueta] = s
      ? [`${formatear((s.valor / total()) * 100, 0)} %`, s.etiqueta]
      : [at("centro") ?? textoValor(texto, suma()), at("centro-etiqueta") ?? "Total"];
    $(".ob-dona__valor", el).textContent = valor;
    $(".ob-dona__etiqueta", el).textContent = etiqueta;
  };
  const pintar = () => {
    const aire = segmentos.length > 1 ? (2.5 / (2 * Math.PI * r)) * 100 : 0;
    const circulo = (clase, extra) => `<circle class="${clase}" cx="${tam / 2}" cy="${tam / 2}" r="${r}" stroke-width="${grosor}" pathLength="100"${extra}/>`;
    let acum = 0;
    const arcos = segmentos.map((s, i) => {
      const parte = (s.valor / total()) * 100;
      const largo = s.valor ? Math.max(0.5, parte - aire) : 0;
      const c = circulo("ob-dona__segmento", ` data-i="${i}" data-serie="${s.serie || i + 1}" style="--ob-i:${i}" stroke-dasharray="${largo.toFixed(2)} ${(100 - largo).toFixed(2)}" stroke-dashoffset="${(-acum - aire / 2).toFixed(2)}"`);
      acum += parte;
      return c;
    });
    el.innerHTML =
      `<svg width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}" aria-hidden="true">${suma() ? arcos.join("") : circulo("ob-dona__carril", "")}</svg>` +
      '<div class="ob-dona__centro"><span class="ob-dona__valor"></span><span class="ob-dona__etiqueta"></span></div>';
    centro(null);
  };
  const activar = (i, hablar) => {
    if (i === activo) return;
    activo = i;
    const marcar = (caja, partes) => {
      caja?.toggleAttribute("data-activa", i != null);
      partes.forEach((p, k) => p.toggleAttribute("data-activa", k === i));
    };
    marcar(el, $$(".ob-dona__segmento", el));
    marcar(leyenda(), $$(".ob-leyenda__elemento", leyenda() || crear("i")));
    centro(i);
    const s = segmentos[i];
    if (hablar && s) anunciar(`${s.etiqueta}: ${textoValor(texto, s.valor)}, ${formatear((s.valor / total()) * 100, 0)} %`);
  };
  const tocar = (i) => segmentos[i] && tocarDato(el, { i, etiqueta: segmentos[i].etiqueta, serie: null, valor: segmentos[i].valor, elemento: $$(".ob-dona__segmento", el)[i] });
  const tramoDe = (e) => {
    const i = e.target.closest?.(".ob-dona__segmento")?.getAttribute("data-i");
    return i == null ? null : Number(i);
  };
  el.addEventListener("pointermove", (e) => activar(tramoDe(e)));
  el.addEventListener("pointerleave", () => activar(null));
  el.addEventListener("blur", () => activar(null));
  el.addEventListener("click", (e) => {
    activar(tramoDe(e));
    tocar(tramoDe(e));
  });
  el.addEventListener("keydown", (e) => {
    const n = segmentos.length;
    if (e.key === "Enter" && activo != null) return tocar(activo);
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d || !n) return;
    e.preventDefault();
    activar(((activo ?? (d > 0 ? -1 : n)) + d + n) % n, true);
  });
  const caja = leyenda();
  const filaDe = (e) => $$(".ob-leyenda__elemento", caja).indexOf(e.target.closest(".ob-leyenda__elemento"));
  caja?.addEventListener("pointermove", (e) => activar(filaDe(e) < 0 ? null : filaDe(e)));
  caja?.addEventListener("pointerleave", () => activar(null));
  leer();
  pintar();
  return {
    datos: () => ({ eje: "", etiquetas: segmentos.map((s) => s.etiqueta), series: [{ nombre: "Valor", valores: segmentos.map((s) => s.valor) }], ...texto, n: segmentos.length }),
    reproducir: pintar,
    fijar(op) {
      leer(op);
      pintar();
    }
  };
}

/* --- Mapa de calor: un solo tono; se recorre con las flechas ------------------------------------ */
/*
 * data-datos='{"filas":[…],"columnas":[…],"valores":[[…],…],"nombre":"…","unidad":"…","hoy":[fila, columna]}'
 * Con data-margen, sus columnas caen en la misma vertical que las barras de la gráfica de arriba.
 */
function vidaCalor(el) {
  let d = {};
  let texto = {};
  const nombreDeCelda = (i, j) => `${d.filas[i]}, ${d.columnas[j]}`;
  const valorDe = (i, j) => (d.valores[i][j] == null ? "sin dato" : textoValor(texto, d.valores[i][j]));
  const pintar = () => {
    const todos = d.valores.flat().filter((v) => v != null);
    const min = d.min ?? Math.min(0, ...todos);
    const max = d.max ?? Math.max(...todos, 1);
    const [f, c] = d.hoy || [];
    el.style.setProperty("--columnas", d.columnas.length);
    const margen = d.margen ?? el.getAttribute("data-margen");
    if (margen) el.style.setProperty("--ob-margen", `${margen}px`);
    el.innerHTML =
      `<div role="row" class="ob-calor__renglon"><span role="columnheader"></span>${d.columnas.map((x, j) => `<span class="ob-calor__columna"${j === c ? " data-hoy" : ""} role="columnheader">${escapar(x)}</span>`).join("")}</div>` +
      d.filas
        .map(
          (x, i) =>
            `<div role="row" class="ob-calor__renglon"><span class="ob-calor__fila"${i === f ? " data-hoy" : ""} role="rowheader">${escapar(x)}</span>${d.valores[i]
              .map((v, j) => {
                const peso = v == null ? 0 : (v - min) / (max - min || 1);
                return `<span class="ob-calor__celda" role="gridcell" tabindex="${i || j ? -1 : 0}" data-f="${i}" data-c="${j}" aria-label="${escapar(`${nombreDeCelda(i, j)}: ${valorDe(i, j)}`)}"${v == null ? " data-vacia" : ""}${i === f && j === c ? " data-hoy" : ""}${peso > 0.5 ? " data-fuerte" : ""} style="--ob-v:${peso.toFixed(3)}"></span>`;
              })
              .join("")}</div>`
        )
        .join("") +
      (el.getAttribute("data-escala") === "no" ? "" : `<div class="ob-calor-escala" aria-hidden="true">${formatear(min)}<span class="ob-calor-escala__barra"></span>${escapar(textoValor(texto, max))}</div>`);
  };
  const leer = (op) => {
    d = { ...(el.getAttribute("data-datos") ? JSON.parse(el.getAttribute("data-datos")) : {}), ...op };
    texto = { prefijo: d.prefijo || "", unidad: d.unidad || "" };
    return !!d.valores; // por código, los datos llegan justo después
  };
  /** Otras columnas: una cinta con lo de antes y lo de ahora se corre por detrás de los nombres de las filas. */
  const correr = (columnas) => {
    const puestos = new Set(d.columnas.length === columnas.length ? d.columnas.flatMap((c, j) => (columnas.includes(c) ? [columnas.indexOf(c) - j] : [])) : []);
    const [puesto] = puestos;
    if (puestos.size !== 1 || !puesto) return pintar();
    const [primera, segunda] = $$(".ob-calor__columna", el);
    const [ancho, alto, borde] = [el.clientWidth, el.clientHeight, primera.offsetLeft];
    const corrida = (segunda.offsetLeft - borde) * puesto;
    const copia = (x) => {
      const c = el.cloneNode(true);
      ["id", "role", "tabindex", "data-ob-grafica", "data-mudando", "aria-label"].forEach((a) => c.removeAttribute(a));
      c.style.cssText += `;position:absolute;top:0;left:${x - borde}px;width:${ancho}px;height:${alto}px`;
      return c;
    };
    const enCurso = $(".ob-grafica__cinta", el);
    const llevaba = enCurso ? matrizDe(enCurso.firstElementChild).e : 0;
    enCurso?.remove();
    const vieja = copia(-corrida);
    // Las columnas que siguen las pone la copia nueva: dibujados dos veces, sus nombres se verían gruesos
    $$(".ob-calor__renglon", vieja).forEach((r) => columnas.forEach((c, j) => d.columnas.includes(c) && (r.children[j + 1].style.visibility = "hidden")));
    const hastaAqui = $(".ob-calor-escala", el)?.offsetTop ?? alto;
    pintar();
    const cinta = crear("div", "ob-grafica__cinta");
    cinta.style.cssText = `left:${borde}px;height:${hastaAqui}px`;
    cinta.inert = true;
    const dentro = crear("div");
    dentro.append(vieja, copia(0));
    cinta.append(dentro);
    el.append(cinta);
    alTerminarMudanza(el, [animar(dentro, [{ transform: `translateX(${corrida + llevaba}px)` }, { transform: "none" }], viajeDeDatos())], () => cinta.remove());
  };
  const celdaDe = (e) => e.target.closest?.(".ob-calor__celda");
  const puestoDe = (c) => [Number(c.getAttribute("data-f")), Number(c.getAttribute("data-c"))];
  /** Al señalar una celda se encienden también su fila y su columna: se lee el cruce sin contar. */
  let encendida = null;
  const mostrar = (c) => {
    if (c === encendida) return;
    encendida = c;
    $$("[data-activa]", el).forEach((x) => x.removeAttribute("data-activa"));
    if (!c) return ocultarPista(true);
    const [i, j] = puestoDe(c);
    $$(".ob-calor__fila", el)[i].setAttribute("data-activa", "");
    $$(".ob-calor__columna", el)[j].setAttribute("data-activa", "");
    mostrarPista(c, htmlPista(texto, nombreDeCelda(i, j), [{ valor: d.valores[i][j] }], pieDe(el)), { inmediata: true });
  };
  const tocar = (c) => {
    const [i, j] = puestoDe(c);
    if (d.valores[i][j] != null) tocarDato(el, { i: j, etiqueta: d.columnas[j], serie: d.filas[i], valor: d.valores[i][j], elemento: c });
  };
  el.classList.add("ob-calor");
  el.setAttribute("role", "grid");
  el.addEventListener("pointermove", (e) => mostrar(celdaDe(e) || null));
  el.addEventListener("pointerleave", () => mostrar(null));
  el.addEventListener("focusin", (e) => conFocoVisible(e.target) && mostrar(celdaDe(e)));
  el.addEventListener("focusout", () => mostrar(null));
  el.addEventListener("click", (e) => {
    const c = celdaDe(e);
    if (!c) return;
    encendida = null; // al pulsar se esconde la pista: vuelve a salir
    mostrar(c);
    tocar(c);
  });
  el.addEventListener("keydown", (e) => {
    const c = celdaDe(e);
    if (c && e.key === "Enter") return tocar(c);
    const paso = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0], Home: [0, -99], End: [0, 99] }[e.key];
    if (!c || !paso) return;
    e.preventDefault();
    const [i, j] = puestoDe(c);
    const destino = $(`[data-f="${limitar(i + paso[0], 0, d.filas.length - 1)}"][data-c="${limitar(j + paso[1], 0, d.columnas.length - 1)}"]`, el);
    c.tabIndex = -1;
    destino.tabIndex = 0;
    enfocar(destino);
  });
  if (leer()) pintar();
  return {
    datos: () => ({ eje: d.eje || "", etiquetas: d.columnas, series: d.filas.map((f, i) => ({ nombre: f, valores: d.valores[i] })), ...texto, n: d.columnas.length }),
    reproducir: pintar,
    fijar(op) {
      const columnas = d.columnas;
      if (!leer(op)) return;
      if (el.__obTabla) return el.__obTabla.refrescar();
      if (columnas && seMueve(el)) correr(columnas);
      else pintar();
    }
  };
}

/* --- Meta: lo que va contra lo prometido ------------------------------------------------------ */
/*
 * data-datos='{"unidad":"u","elementos":[{"nombre":"Bogotá","valor":8420,"meta":8000,"previsto":600}, …]}'
 * Todas las filas comparten la escala: la meta es una sola raya y lo que la pasa, se ve cuánto la pasa.
 * `previsto` es la parte del valor que falta por pasar; va hueca, igual que en las barras.
 */
function vidaMeta(el) {
  let d = { elementos: [] };
  let texto = {};
  let activo = null;
  let puestos = new Map(); // nombre → su puesto y sus anchos, en %
  const filas = () => $$(".ob-meta__fila", el);
  const pintar = () => {
    const veces = Math.max(1, ...d.elementos.filter((x) => x.meta).map((x) => x.valor / x.meta)) * 1.04;
    const ancho = (v, meta) => (meta ? (v / meta / veces) * 100 : 0); // sin meta no hay contra qué medir
    puestos = new Map(d.elementos.map((x, i) => [x.nombre, { i, hecho: ancho(x.valor - (x.previsto || 0), x.meta), previsto: ancho(x.previsto || 0, x.meta) }]));
    const barra = (clase, w) => (w > 0 ? `<span class="ob-meta__barra${clase}" style="width:${w.toFixed(2)}%"></span>` : "");
    el.style.setProperty("--ob-raya", `${(100 / veces).toFixed(2)}%`);
    el.innerHTML =
      `<span class="ob-meta__raya" aria-hidden="true"><span class="ob-meta__titulo">${escapar(d.nombre || "Meta")}</span></span>` +
      d.elementos
        .map((x, i) => {
          const { hecho, previsto } = puestos.get(x.nombre);
          return (
            `<div class="ob-meta__fila" data-i="${i}" style="--ob-i:${i}"><span class="ob-meta__nombre">${escapar(x.nombre)}</span>` +
            `<span class="ob-meta__pista" role="meter" aria-label="${escapar(x.nombre)}" aria-valuemin="0" aria-valuemax="${x.meta}" aria-valuenow="${x.valor}" aria-valuetext="${escapar(`${textoValor(texto, x.valor)} de ${textoValor(texto, x.meta)}`)}">` +
            `${barra("", hecho)}${barra(" ob-meta__barra--prevista", previsto)}</span>` +
            `<span class="ob-meta__valor"${x.meta && x.valor >= x.meta ? " data-cumple" : ""}>${x.meta ? `${formatear((x.valor / x.meta) * 100, 0)} %` : "—"}</span></div>`
          );
        })
        .join("");
  };
  const leer = (op) => {
    d = { ...(el.getAttribute("data-datos") ? JSON.parse(el.getAttribute("data-datos")) : d), ...op };
    texto = { prefijo: d.prefijo || "", unidad: d.unidad || "" };
  };
  /** Cada fila va a su puesto nuevo y su barra se estira hasta lo que mide ahora. */
  const mudar = () => {
    const antes = puestos;
    const alto = filas()[0].offsetHeight;
    const largo = $(".ob-meta__pista", el).clientWidth / 100;
    pintar();
    const viaje = viajeDeDatos();
    const viajes = [];
    const ir = (m, transform, i) => viajes.push(animar(m, [{ transform, offset: 0 }], { ...viaje, delay: Math.min(i, 12) * 9, fill: "backwards" }));
    filas().forEach((f, i) => {
      const [a, b] = [antes.get(d.elementos[i].nombre), puestos.get(d.elementos[i].nombre)];
      if (!a) return;
      if (a.i !== i) ir(f, `translateY(${(a.i - i) * alto}px)`, i);
      const [hecha, prevista] = [$(".ob-meta__barra:not(.ob-meta__barra--prevista)", f), $(".ob-meta__barra--prevista", f)];
      if (hecha && Math.abs(a.hecho - b.hecho) > 0.2) ir(hecha, `scaleX(${a.hecho / b.hecho})`, i);
      if (prevista && Math.abs(a.hecho - b.hecho) + Math.abs(a.previsto - b.previsto) > 0.2) ir(prevista, `translateX(${(a.hecho - b.hecho) * largo}px) scaleX(${a.previsto / b.previsto})`, i);
    });
    alTerminarMudanza(el, viajes);
  };
  const activar = (i, hablar) => {
    if (i === activo) return;
    activo = i;
    el.toggleAttribute("data-activa", i != null);
    filas().forEach((f, k) => f.toggleAttribute("data-activa", k === i));
    const x = d.elementos[i];
    if (!x) return ocultarPista(true);
    const dice = [{ serie: null, nombre: d.valorNombre || "Va", valor: x.valor }, { serie: "neutra", nombre: d.nombre || "Meta", valor: x.meta }];
    if (x.previsto) dice.splice(1, 0, { serie: "neutra", hueca: true, nombre: d.previstoNombre || "Previsto", valor: x.previsto });
    mostrarPista($(".ob-meta__pista", filas()[i]), htmlPista(texto, x.nombre, dice, pieDe(el)), { inmediata: true });
    if (hablar) decirPista(texto, x.nombre, dice, pieDe(el));
  };
  const filaDe = (e) => {
    const i = e.target.closest?.(".ob-meta__fila")?.getAttribute("data-i");
    return i == null ? null : Number(i);
  };
  const tocar = (i) => tocarDato(el, { i, etiqueta: d.elementos[i].nombre, serie: null, valor: d.elementos[i].valor, elemento: $(".ob-meta__barra", filas()[i]) || filas()[i] });
  el.classList.add("ob-meta");
  el.tabIndex = 0;
  el.setAttribute("role", "group");
  el.setAttribute("aria-roledescription", "gráfica");
  el.addEventListener("pointermove", (e) => activar(filaDe(e)));
  el.addEventListener("pointerleave", () => activar(null));
  el.addEventListener("blur", () => activar(null));
  el.addEventListener("click", (e) => {
    const i = filaDe(e);
    if (i == null) return;
    activo = null; // al pulsar se esconde la pista: vuelve a salir
    activar(i);
    tocar(i);
  });
  el.addEventListener("keydown", (e) => {
    const n = d.elementos.length;
    if (activo != null && (e.key === "Escape" || e.key === "Enter")) return e.preventDefault(), e.key === "Enter" ? tocar(activo) : activar(null);
    const ir = { ArrowDown: (activo ?? -1) + 1, ArrowUp: (activo ?? n) - 1, Home: 0, End: n - 1 }[e.key];
    if (ir == null || !n) return;
    e.preventDefault();
    activar(limitar(ir, 0, n - 1), true);
  });
  leer();
  pintar();
  return {
    datos: () => ({ eje: d.eje || "", etiquetas: d.elementos.map((x) => x.nombre), series: [{ nombre: d.valorNombre || "Va", valores: d.elementos.map((x) => x.valor), previstos: d.elementos.map((x) => x.previsto || 0) }, { nombre: d.nombre || "Meta", serie: "neutra", valores: d.elementos.map((x) => x.meta) }], ...texto, n: d.elementos.length }),
    reproducir: pintar,
    marcas: () =>
      $$(".ob-meta__barra", el).map((m) => {
        const [r, i] = [m.getBoundingClientRect(), m.closest("[data-i]").getAttribute("data-i")];
        return { clave: `${i}|0${m.matches(".ob-meta__barra--prevista") ? "|p" : ""}`, de: m, ...acostada(m.parentNode.getBoundingClientRect().left, r.left, r.top, r.width, r.height) };
      }),
    rotulos: () =>
      $$(".ob-meta__nombre", el).map((m, i) => {
        const r = m.getBoundingClientRect();
        return { i, texto: m.textContent, x: r.left, y: r.top + r.height / 2, alInicio: true };
      }),
    fijar(op) {
      const habia = d.elementos.length;
      activar(null);
      leer(op);
      if (el.__obTabla) return el.__obTabla.refrescar();
      if (!habia) return pintar();
      el.setAttribute("data-ob-dibujada", "");
      if (seMueve(el)) mudar();
      else pintar();
    }
  };
}

const VIDAS = { barras: vidaGrafica, lineas: vidaGrafica, sparkline: vidaGrafica, anillo: vidaAnillo, calor: vidaCalor, meta: vidaMeta };
function iniciarGrafica(el) {
  const tipo = el.getAttribute("data-ob-grafica");
  // La clase da el color y el tamaño: si falta, se pone sola
  if (!el.matches(".ob-grafica, .ob-sparkline, .ob-dona")) el.classList.add({ sparkline: "ob-sparkline", anillo: "ob-dona" }[tipo] || "ob-grafica");
  el.setAttribute("data-ob-espera", "");
  el.__obGrafica = VIDAS[tipo]?.(el, tipo);
  ojoGraficas.observe(el);
  pasarTurno(el, () => {
    if (!el.hasAttribute("data-ob-espera")) return;
    el.setAttribute("data-ob-dibujada", "");
    el.removeAttribute("data-ob-espera");
  });
}
/** Obsidiana.graficas.barras(el, { valores, etiquetas, … }): dibuja, o lleva los datos nuevos a su sitio. */
O.graficas = Object.fromEntries(
  Object.keys(VIDAS).map((tipo) => [
    tipo,
    (cual, op = {}) => {
      const el = elemento(cual);
      if (!el) return;
      if (!el.__obGrafica) {
        el.setAttribute("data-ob-grafica", tipo);
        iniciar(el);
      }
      if (Object.keys(op).length) el.__obGrafica.fijar(op);
    }
  ])
);
O.graficas.reproducir = (cual) => elemento(cual)?.__obGrafica?.reproducir();
/** Obsidiana.graficas.tabla(el): la acuesta en su tabla o la levanta. Las dos veces avisa con «ob:tabla». */
O.graficas.tabla = (cual) => cambiarVista(elemento(cual));
/** Marca un punto como si el cursor estuviera encima; sin índice, lo suelta. */
O.graficas.senalar = (cual, i) => elemento(cual)?.__obGrafica?.senalar?.(i);

/* ========================================================================================== */
/* La gráfica se acuesta y queda en su tabla                                                     */
/* ========================================================================================== */
/*
 * Toda gráfica tiene su tabla: <button data-ob-ver-tabla="id-de-la-grafica">. Cada columna cae girando
 * sobre su base, como un dominó, y queda acostada en su fila con el número al lado; los rótulos del eje
 * pasan a la primera columna. De vuelta, se levanta: se ve que es el mismo dato. Una pila cae entera, así
 * que sus tramos quedan en el orden de las columnas. Lo que no tiene barras (el anillo, el calor) se funde.
 * La tabla ocupa justo el sitio de la gráfica y reparte el alto entre sus filas.
 *
 * Cada cambio emite "ob:tabla" con { abierta }: su botón, y quien quiera, sabe qué se está viendo.
 */
function htmlTablaDe(d, lleva) {
  const unidad = unidadDe(d);
  const conUnidad = (nombre) => (unidad && normalizar(nombre) !== normalizar(unidad) ? `${nombre}, ${unidad}` : nombre);
  const tope = Math.max(1, ...d.series.flatMap((s) => s.valores.map((v) => Math.abs(v || 0))));
  // Apiladas, el total es una columna más. La unidad se dice una sola vez: en él, o en la primera serie
  const conTotal = d.apiladas && d.series.length > 1;
  const titulo = (texto) => `<th scope="col" data-alineacion="derecha">${escapar(texto)}</th>`;
  const carril = (dentro = "") => `<td class="ob-grafica-tabla__carril" aria-hidden="true">${dentro}</td>`;
  const celda = (s, k, i) => {
    const v = s.valores[i];
    const falta = Math.min(Math.abs(v || 0), s.previstos?.[i] || 0);
    const tramo = (cuanto, clave, clase = "") => (cuanto > 0 ? `<i class="ob-celda-barra${clase}"${tono(s)} data-clave="${clave}" style="width:${((cuanto / tope) * 100).toFixed(1)}%"></i>` : "");
    return `<td data-alineacion="derecha">${v == null ? VACIO : formatear(v)}</td>${carril(tramo(Math.abs(v || 0) - falta, `${i}|${k}`) + tramo(falta, `${i}|${k}|p`, " ob-celda-barra--prevista"))}`;
  };
  const fila = (_, i) => {
    const nombre = `<span data-rotulo="${i}">${escapar(d.etiquetas[i] ?? i + 1)}</span>`;
    return (
      `<tr data-i="${i}"${lleva ? " data-fila data-abrible" : ""}${i === d.hoy ? " data-hoy" : ""}${apagada(d, i) ? " data-tenue" : ""}><td>${lleva ? `<button type="button">${nombre}</button>` : nombre}</td>` +
      conTonos(d).map((s, k) => celda(s, k, i)).join("") +
      (conTotal ? `<td class="ob-grafica-tabla__total" data-alineacion="derecha">${formatear(sumaEn(d, i))}</td>` : "") +
      "</tr>"
    );
  };
  return (
    `<table class="ob-tabla ob-tabla--auto" style="--ob-filas:${d.n}"><thead><tr><th scope="col">${escapar(d.eje) || '<span class="ob-solo-lector">Categoría</span>'}</th>` +
    `${d.series.map((s, k) => titulo(conTotal || k ? s.nombre : conUnidad(s.nombre || "Valor")) + carril()).join("")}${conTotal ? titulo(conUnidad("Total")) : ""}</tr></thead>` +
    `<tbody>${Array.from({ length: d.n }, fila).join("")}</tbody></table>`
  );
}
/** Una barra acostada: nace en `base` y apunta a la derecha. */
const acostada = (base, x, y, w, h) => ({ x: base, y: y + h / 2, angulo: 90, lejos: x - base, largo: w, grueso: h });
/**
 * Una barra a mitad de camino (t de 0 a 1). Al acostarse primero cae y, ya caída, se separa de su pila;
 * al levantarse, la misma película al revés: se junta y sube.
 */
function enCamino(de, a, t, sube) {
  const suave = (desde, hasta) => {
    const p = limitar(((sube ? 1 - t : t) - desde) / (hasta - desde), 0, 1);
    const s = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
    return sube ? 1 - s : s;
  };
  const [cae, viaja, separa] = [suave(0, 0.78), suave(0.04, 0.92), suave(0.3, 1)];
  const entre = (campo, p) => de[campo] + (a[campo] - de[campo]) * p;
  return { x: entre("x", viaja), y: entre("y", viaja), angulo: entre("angulo", cae), grueso: entre("grueso", separa), lejos: entre("lejos", separa), largo: entre("largo", separa) };
}
const CUADROS_CAIDA = 16;
/**
 * Lleva una barra de una vista a la otra girando sobre su base (x, y). `lejos` es lo que hay entre la base
 * y ella: los tramos de una pila comparten base y por eso caen como una sola pieza. La cara mide lo más
 * grande de las dos puntas: siempre se achica, porque una capa pequeña estirada se ve borrosa.
 */
function tumbar(de, a, sube, op) {
  const { color, borde, opacidad } = de;
  const [w, h] = [Math.max(de.grueso, a.grueso), Math.max(de.largo, a.largo)];
  const cara = crear("i", "ob-viajero");
  cara.style.cssText = `left:${-w / 2}px;top:${-h}px;width:${w}px;height:${h}px;transform-origin:50% 100%;--ob-radio:2px 2px 0 0;--ob-de:${color};opacity:${opacidad}${borde ? `;box-shadow:inset 0 0 0 1.5px ${borde}` : ""}`;
  const cuadros = Array.from({ length: CUADROS_CAIDA + 1 }, (_, i) => {
    const m = enCamino(de, a, i / CUADROS_CAIDA, sube);
    return { transform: `translate(${m.x}px, ${m.y}px) rotate(${m.angulo}deg) translateY(${-m.lejos}px) scale(${m.grueso / w}, ${m.largo / h})` };
  });
  const viaje = animar(cara, cuadros, { ...op, fill: "both" });
  return { cara, viaje, pintura: { color, borde, opacidad }, ahora: () => enCamino(de, a, viaje?.effect.getComputedTiming().progress ?? 1, sube) };
}
/** Lo que se va deja una copia quieta que se funde: nada desaparece de golpe. */
function fundirCopia(vista) {
  const sitio = `left:${vista.offsetLeft}px;top:${vista.offsetTop}px;width:${vista.offsetWidth}px;height:${vista.offsetHeight}px`;
  const copia = vista.cloneNode(true);
  ["id", "data-ob-grafica", "tabindex"].forEach((a) => copia.removeAttribute(a));
  copia.setAttribute("data-ob-dibujada", ""); // la copia no vuelve a entrar
  copia.setAttribute("data-copia", ""); // sin barras ni rótulos: esos van volando
  copia.inert = true;
  copia.style.cssText += `;position:absolute;z-index:1;margin:0;${sitio}`;
  // Lo que todavía no había entrado no se enseña ahora solo para borrarlo
  const [suyos, copias] = [vista, copia].map((x) => $$("table, .ob-grafica__fondo, .ob-grafica__frente, .ob-grafica__linea, .ob-grafica__area, .ob-grafica__punto--final, .ob-meta__raya, .ob-meta__valor", x));
  suyos.forEach((m, i) => (copias[i].style.opacity = getComputedStyle(m).opacity));
  vista.after(copia);
  const fin = () => copia.remove();
  const viaje = animar(copia, [{ opacity: 1 }, { opacity: 0 }], { duration: tiempo("--t-salida", 140), fill: "forwards" });
  viaje ? viaje.finished.then(fin, fin) : fin();
}
const MAX_VUELO = 80; // con más barras el ojo no sigue ninguna: el cambio es un fundido

function cambiarVista(el) {
  const g = el.__obGrafica;
  const quieta = reducido();
  const leyenda = el.previousElementSibling?.matches("[data-ob-leyenda-auto]") ? el.previousElementSibling : null;
  const deTabla = (caja) => {
    const aire = parseFloat(getComputedStyle($(".ob-grafica-tabla__carril", caja)).paddingLeft);
    return {
      marcas: $$("tbody tr", caja).flatMap((fila) => {
        const base = $(".ob-grafica-tabla__carril", fila).getBoundingClientRect().left + aire;
        return $$(".ob-celda-barra", fila).map((m) => {
          const r = m.getBoundingClientRect();
          return { clave: m.getAttribute("data-clave"), de: m, ...acostada(base, r.left, r.top, r.width, r.height) };
        });
      }),
      rotulos: $$("[data-rotulo]", caja).map((t) => {
        const r = t.getBoundingClientRect();
        return { i: Number(t.getAttribute("data-rotulo")), texto: t.textContent, x: r.left, y: r.top + r.height / 2, alInicio: true };
      })
    };
  };
  const mirar = () => (el.__obTabla ? deTabla(el.__obTabla.caja) : { marcas: g.marcas?.() || [], rotulos: g.rotulos?.() || [] });

  /* 1. Medir lo que se ve. Si algo iba por el aire, sale desde donde va */
  const vista = el.__obTabla?.caja || el;
  const r0 = vista.getBoundingClientRect();
  const alto = Math.round(r0.bottom - (el.__obTabla ? r0 : (leyenda || el).getBoundingClientRect()).top);
  const antes = quieta ? { marcas: [], rotulos: [] } : mirar();
  const pintura = (m) => {
    const cs = getComputedStyle(m);
    const color = m.matches("[data-linea]") ? cs.stroke : m.matches("path") ? cs.fill : cs.backgroundColor;
    return { color, borde: /--prevista/.test(m.getAttribute("class")) && cs.getPropertyValue("--ob-tono"), opacidad: getComputedStyle(m.closest(".ob-grafica__grupo") || m).opacity };
  };
  const salen = new Map(antes.marcas.map((m) => [m.clave, { ...m, ...pintura(m.de) }]));
  const vuelo = el.__obVuelo;
  vuelo?.barras.forEach((b) => salen.set(b.clave, { ...b.ahora(), ...b.pintura }));
  const iban = new Map(vuelo?.nombres.map((t) => [t.i, getComputedStyle(t.cara).transform])); // y los nombres también
  vuelo?.terminar();

  /* 2. Cambiar una vista por la otra */
  if (!quieta) fundirCopia(vista);
  if (el.__obTabla) {
    vista.remove();
    el.__obTabla = null;
    el.hidden = false;
    if (leyenda) leyenda.hidden = false;
    el.setAttribute("data-ob-dibujada", "");
    (g.redibujar || g.reproducir)();
  } else {
    const caja = crear("div", "ob-grafica-tabla");
    const llenar = () => (caja.innerHTML = htmlTablaDe(g.datos(), g.tocar && el.hasAttribute("data-ob-lleva")));
    caja.style.height = `${alto}px`;
    if (el.getAttribute("aria-label")) caja.setAttribute("aria-label", el.getAttribute("aria-label"));
    caja.setAttribute("role", "group");
    llenar();
    // Tocar una fila es tocar su dato
    caja.addEventListener("click", (e) => {
      const f = e.target.closest("tr[data-fila]");
      if (f) g.tocar(Number(f.getAttribute("data-i")), null, null, $(".ob-celda-barra", f) || f);
    });
    el.after(caja);
    el.hidden = true;
    if (leyenda) leyenda.hidden = true;
    el.__obTabla = { caja, refrescar: llenar };
    if (caja.scrollHeight > caja.clientHeight + 1) {
      caja.setAttribute("data-desplaza", "");
      caja.tabIndex = 0; // se desplaza con las flechas
      if (g.datos().hoy != null) caja.scrollTop = caja.scrollHeight; // lo último es lo que importa
    }
  }
  emitir(el, "tabla", { abierta: !!el.__obTabla });
  if (quieta) return;

  /* 3. Medir a dónde va cada cosa y soltarlas todas a la vez */
  const sube = !el.__obTabla;
  const destino = sube ? el : el.__obTabla.caja;
  const marco = destino.getBoundingClientRect();
  const ahora = mirar();
  const llegan = ahora.marcas.filter((m) => salen.has(m.clave) && m.largo && m.y > marco.top && m.y < marco.bottom + 1);
  const entrar = (m, delay, duration) => animar(m, [{ opacity: 0 }, { opacity: 1 }], { duration, delay, fill: "backwards" });
  if (!llegan.length || llegan.length > MAX_VUELO) return void entrar(destino, 0, tiempo("--t-vista", 240));
  // Caen de la primera a la última; de vuelta se levantan al revés, y así ninguna atropella a otra
  const ultima = Math.max(...llegan.map((m) => parseInt(m.clave, 10)));
  const op = (i) => ({ duration: tiempo("--t-grafica", 560), delay: Math.min(sube ? ultima - i : i, 12) * 18 });
  const barras = llegan.map((m) => ({ clave: m.clave, ...tumbar(salen.get(m.clave), m, sube, op(parseInt(m.clave, 10))) }));
  const puesto = ({ x, y, alInicio }) => `translate(${x}px, ${y}px) translate(${alInicio ? "0" : "-50%"}, -50%)`;
  const desde = new Map(antes.rotulos.map((t) => [t.i, t]));
  const nombres = ahora.rotulos.filter((t) => desde.has(t.i)).map((t) => {
    const cara = crear("span", "ob-viajero-texto", escapar(t.texto));
    return { i: t.i, cara, viaje: animar(cara, [{ transform: iban.get(t.i) || puesto(desde.get(t.i)) }, { transform: puesto(t) }], { ...op(t.i), easing: curva("--curva-media"), fill: "both" }) };
  });
  const aire = crear("div", "ob-grafica__aire");
  aire.setAttribute("aria-hidden", "true");
  aire.append(...barras.map((b) => b.cara), ...nombres.map((t) => t.cara));
  doc.body.appendChild(aire);
  destino.setAttribute("data-llegando", "");
  // El resto (los números y sus renglones, o la rejilla) entra cuando ya van llegando
  if (sube) [leyenda, ...$$(".ob-grafica__fondo, .ob-grafica__frente, .ob-grafica__linea, .ob-grafica__area, .ob-grafica__punto--final, .ob-meta__raya, .ob-meta__valor", el)].forEach((m) => m && entrar(m, 260, 260));
  else entrar($("table", destino), 400, 260);
  const terminar = () => {
    if (el.__obVuelo?.barras !== barras) return;
    el.__obVuelo = null;
    aire.remove();
    destino.removeAttribute("data-llegando");
  };
  el.__obVuelo = { barras, nombres, terminar };
  Promise.allSettled([...barras, ...nombres].map((b) => b.viaje?.finished)).then(terminar);
}
function iniciarVerTabla(boton) {
  const el = elemento(boton.getAttribute("data-ob-ver-tabla"));
  if (!el) return;
  // El botón dice a dónde lleva: a la tabla, o de vuelta a la gráfica
  const texto = Array.from(boton.childNodes).find((n) => n.nodeType === 3 && n.data.trim());
  const ida = [texto ? texto.data : boton.getAttribute("aria-label"), $("svg, [data-icono]", boton)?.outerHTML];
  // Sin el juego de iconos cargado se queda con el que tenía
  const vuelta = [boton.getAttribute("data-texto-vuelta") || "Ver como gráfica", O.iconos?.["grafica-barras"] ? icono("grafica-barras", 16) : ida[1]];
  boton.addEventListener("click", () => cambiarVista(el));
  el.addEventListener("ob:tabla", ({ detail: { abierta } }) => {
    const [dice, dibujo] = abierta ? vuelta : ida;
    if (texto) texto.data = dice;
    else ["aria-label", "data-ob-pista"].forEach((a) => boton.hasAttribute(a) && boton.setAttribute(a, dice));
    const puesto = $("svg, [data-icono]", boton);
    if (puesto) puesto.outerHTML = dibujo;
  });
}

/* ========================================================================================== */
/* Estado vacío: dibujos                                                                         */
/* ========================================================================================== */
const DIBUJOS_VACIO = { lista: "sin-datos", busqueda: "sin-resultados", documento: "sin-documentos", ruta: "sin-rutas" };
O.vacio = {
  /**
   * SVG para una pantalla vacía: cualquiera de Obsidiana.ilustraciones ("sin-datos", "sin-conexion",
   * "todo-al-dia"…) o su atajo: "lista", "busqueda", "documento", "ruta". Se traza una vez.
   */
  dibujo: (cual) => O.ilustracion?.(DIBUJOS_VACIO[cual] || cual, { clase: "ob-vacio__dibujo" }) || ""
};

/** Barra de progreso: Obsidiana.progreso(el, 0.4). */
O.progreso = (cual, valor) => {
  const el = elemento(cual);
  if (!el) return;
  const v = limitar(Number(valor) || 0, 0, 1);
  el.removeAttribute("data-estado");
  el.style.setProperty("--valor", v);
  if (el.hasAttribute("aria-valuenow")) el.setAttribute("aria-valuenow", Math.round(v * 100));
  if (v >= 1) el.removeAttribute("data-vivo");
};
