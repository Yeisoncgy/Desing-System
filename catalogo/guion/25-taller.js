/* ---------------------------------------------------------------------------------------- */
/* Taller de marca                                                                             */
/* ---------------------------------------------------------------------------------------- */
/** La misma pantalla en un tema: todo lo que cambia con la marca, y nada más. */
const KIT = (tema) => {
  const semanas = D.porSemana().slice(-8);
  const [abierto, listo] = ["PE-26014", "PE-26016"].map((id) => D.pedidos.find((p) => p.id === id));
  const fila = (p, sub, actual) =>
    `<a class="ob-lista__elemento" href="#taller"${actual ? ' aria-current="true"' : ""}><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">${p.id} · ${p.cliente}</p><p class="ob-lista__subtitulo">${sub}</p></div><div class="ob-lista__fin">${estado(p.estado, p.estadoTexto)}</div></a>`;
  return `
  <section class="cat-tema" data-theme="${tema}" aria-label="Tema ${tema}">
    <div class="cat-tema__cabeza"><p class="ob-t-titulo">Pedidos<span class="ob-cursor"></span></p><span class="ob-texto-3">${tema === "oscuro" ? "Oscuro" : "Claro"}</span></div>
    <div class="cat-fila"><button type="button" class="ob-boton ob-boton--primario">Guardar</button><button type="button" class="ob-boton ob-boton--secundario">Cancelar</button>
      <label class="ob-control"><span class="ob-interruptor"><input type="checkbox" role="switch" checked aria-label="Avisos"><span class="ob-interruptor__pulgar"></span></span></label><label class="ob-control"><span class="ob-casilla"><input type="checkbox" checked aria-label="Elegido"></span></label></div>
    <div class="ob-tarjeta"><header class="ob-tarjeta__encabezado"><h3 class="ob-tarjeta__titulo">Entregas por semana</h3><span class="ob-tarjeta__meta">Las últimas 8</span></header><div class="ob-tarjeta__cuerpo"><div class="ob-grafica" data-ob-grafica="barras" data-valores="${semanas.map((s) => s.n)}" data-etiquetas="${semanas.map((s) => s.semana)}" data-dato="ultimo" role="img" aria-label="Entregas de las últimas ocho semanas"></div></div></div>
    <div class="ob-lista">${fila(abierto, "Entrega 23 dic", true)}${fila(listo, '<span class="ob-enlace">Ver la factura</span>')}</div>
  </section>`;
};
// Cada pareja se enseña con la forma de lo que es: [nombre, delante, detrás, mínimo, forma]
const PARES = [
  ["Texto del botón principal", "--sobre-acento", "--acento-relleno-alto", 4.5, "texto"],
  ["Enlace sobre tarjeta", "--acento-texto", "--sup-1", 4.5, "enlace"],
  ["Texto principal", "--texto-1", "--lienzo", 4.5, "texto"],
  ["Texto de apoyo", "--texto-3", "--sup-1", 4.5, "texto"],
  ["Anillo de foco", "--acento-fuerte", "--lienzo", 3, "anillo"],
  ["El guion que marca dónde estás", "--cursor", "--lienzo", 3, "guion"],
  ["Barras de una gráfica", "--grafica-barra", "--sup-1", 3, "barra"]
];
const TONOS_DE_MARCA = [...new Set(PARES.flatMap(([, a, b]) => [a, b]))];
/**
 * Tiñe una pantalla de una marca. Con `de` (de dónde sale), el color viaja hasta su botón principal y al
 * llegar la viste entera. `cual` se pregunta al llegar: si mientras tanto se eligió otra, gana la última.
 */
function tenir(pantalla, cual, de, retraso = 0) {
  const vestir = () => aplicarMarca({ ...cual(), propia: true }, pantalla);
  const boton = $(".ob-boton--primario", pantalla);
  const a = de && boton.getBoundingClientRect();
  if (!a || a.bottom < 0 || a.top > window.innerHeight) return vestir();
  const radio = (parseFloat(getComputedStyle(boton).borderTopLeftRadius) * a.width) / boton.offsetWidth; // la plantilla va en pequeño
  const llega = tonosEn(pantalla.dataset.theme || O.tema.actual(), ["--acento-relleno"], cual())["--acento-relleno"];
  O.movimiento.viajar(de, a, { cara: cual().color, llega: Color.aHex(llega), radio, retraso, duracion: 420 }).then(vestir);
}
function taller(caja) {
  const parte = (n) => $(`[data-taller-${n}]`, caja);
  const [temas, texto, selector, aviso, tono, croma, radio, marcas] = ["temas", "color", "selector", "aviso", "tono", "croma", "radio", "marcas"].map(parte);
  temas.innerHTML = TEMAS.map(KIT).join("");
  const kits = [...temas.children];
  marcas.innerHTML = MARCAS.map(punto).join("");
  const contrastes = parte("contrastes");
  contrastes.innerHTML =
    '<div class="cat-contraste"><span></span><span>Oscuro</span><span>Claro</span></div>' +
    PARES.map(([n, , , , forma]) => `<div class="cat-contraste"><span>${n}</span>${`<span><i data-forma="${forma}">${/texto|enlace/.test(forma) ? "Aa" : ""}</i><b></b></span>`.repeat(2)}</div>`).join("");
  const celdas = $$(".cat-contraste > span:has(> b)", contrastes);
  let m = { ...marcaActual };
  let apagados = !quieto(); // al entrar los dos temas esperan sin color

  // obsidiana-permitir: un gris con algo de tono, para que nada salga rosado mientras espera
  const cual = () => (apagados ? { ...m, color: "#7c8798" } : m);
  let midiendo = false; // los contrastes se empiezan a medir al llegar a ellos
  const medir = () => {
    const tonos = TEMAS.map((t) => tonosEn(t, TONOS_DE_MARCA, m));
    celdas.forEach((celda, i) => {
      const [, a, b, min] = PARES[i >> 1];
      const t = tonos[i % 2];
      const v = Color.contraste(t[a], t[b]);
      const muestra = celda.firstChild;
      muestra.style.setProperty("--delante", Color.aHex(Color.sobre(t[a], t[b])));
      muestra.style.setProperty("--detras", Color.aHex(t[b]));
      celda.lastChild.textContent = formatear(v, 1);
      celda.toggleAttribute("data-falla", v < min);
    });
  };
  const pintar = (de) => {
    kits.forEach((kit, i) => tenir(kit, cual, de, i * 70));
    if (midiendo) medir();
    caja.style.setProperty("--h", tono.value);
    const lineas = [`  <span class="a">--marca</span>: <span class="v">${m.color}</span>;`];
    if (Number(tono.value) !== 264 || Number(croma.value) !== 14) lineas.push(`  <span class="a">--neutro-h</span>: <span class="v">${tono.value}</span>;`, `  <span class="a">--neutro-c</span>: <span class="v">${(croma.value / 1000).toFixed(3)}</span>;`);
    if (Number(radio.value) !== 100) Object.entries(RADIOS).forEach(([k, v]) => lineas.push(`  <span class="a">--r-${k}</span>: <span class="v">${Math.round((v * radio.value) / 100)}px</span>;`));
    parte("salida").innerHTML = `<span class="t">[data-marca="cliente"]</span> {\n${lineas.join("\n")}\n}`;
    $$("[data-marca-id]", marcas).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.marcaId === m.id)));
  };
  const elegir = (color, extra = {}, de) => {
    const rgb = Color.leer(color.startsWith("#") ? color : `#${color}`);
    if (!rgb) {
      texto.setAttribute("aria-invalid", "true");
      aviso.textContent = "Escríbelo así: #4884ba";
      return;
    }
    texto.removeAttribute("aria-invalid");
    const hex = Color.aHex(rgb);
    const [, c] = Color.aOklch(rgb);
    aviso.textContent = c < 0.03 ? "Casi gris: se verá menos, pero se lee." : "El de su logo. Escríbelo o pégalo.";
    m = { id: "propia", nombre: "Tu marca", color: hex, h: Number(tono.value), c: croma.value / 1000, radio: radio.value / 100, ...extra };
    selector.value = hex;
    if (doc.activeElement !== texto) texto.value = hex;
    pintar(de);
  };
  const poner = (el, v) => ((el.value = v), el.dispatchEvent(new Event("input", { bubbles: true })));
  let callado = false;
  const deCasa = (x, de) => {
    callado = true;
    poner(tono, x.h ?? 264);
    poner(croma, Math.round((x.c ?? 0.014) * 1000));
    poner(radio, Math.round((x.radio ?? 1) * 100));
    callado = false;
    texto.value = x.color;
    elegir(x.color, { id: x.id, nombre: x.nombre }, de);
  };
  texto.addEventListener("input", () => elegir(texto.value.trim()));
  texto.addEventListener("blur", () => (texto.value = m.color));
  selector.addEventListener("input", () => ((texto.value = selector.value), elegir(selector.value)));
  [tono, croma, radio].forEach((d) => d.addEventListener("input", () => callado || elegir(m.color)));
  marcas.addEventListener("click", (e) => {
    const b = e.target.closest("[data-marca-id]");
    if (b) deCasa(MARCAS.find((x) => x.id === b.dataset.marcaId), b.getBoundingClientRect());
  });
  parte("aplicar").addEventListener("click", () => {
    O.tema.barrer(() => aplicarMarca(m));
    O.aviso({ titulo: `Todo el catálogo lleva ahora ${m.id === "propia" ? "tu marca" : m.nombre}`, accion: { texto: "Volver", alHacer: () => cambiarMarca(MARCAS[0]) } });
  });
  parte("reiniciar").addEventListener("click", () => (deCasa(MARCAS[0]), cambiarMarca(MARCAS[0])));
  deCasa(marcaActual.id === "propia" ? marcaActual : MARCAS.find((x) => x.id === marcaActual.id));
  alAcercarse(contrastes, () => ((midiendo = true), medir()));

  // Y el color de la marca llega a vestirlos
  if (apagados) setTimeout(() => ((apagados = false), pintar(selector.parentNode.getBoundingClientRect())), 520);
}

/* ---------------------------------------------------------------------------------------- */
/* Instalar: la plantilla y, al lado de cada código, lo que sale                               */
/* ---------------------------------------------------------------------------------------- */
const PRUEBAS = {
  aviso: () => O.aviso({ titulo: "Pedido guardado", tono: "exito" }),
  async proceso(boton) {
    let vivo = true;
    const p = O.proceso({ titulo: "Exportando 48 pedidos", desde: boton, pasos: ["Reunir los datos", "Armar el archivo"], alCancelar: () => (vivo = false) });
    await espera(1300);
    if (vivo) p.avanzar();
    await espera(1300);
    if (vivo) p.listo("Pedidos.xlsx", { texto: "Abrir", alPulsar: () => O.aviso({ titulo: "Aquí se abriría el archivo" }) });
  },
  async pregunta(boton) {
    const si = await O.confirmar({ titulo: "¿Eliminar el pedido?", textoConfirmar: "Eliminar pedido", peligro: true, desde: boton });
    if (si) O.aviso({ titulo: "Pedido eliminado" });
  }
};
function empezar(caja) {
  const parte = (n) => $(`[data-empezar-${n}]`, caja);
  const marcas = parte("marcas");
  const molde = $("template", parte("maqueta"));
  molde.replaceWith(molde.content.cloneNode(true));
  O.hidratarIconos(parte("maqueta"));
  const maqueta = $(".cat-maqueta__app", caja);
  marcas.innerHTML = MARCAS.map(punto).join("");
  let m = marcaActual;
  const poner = (nueva, de) => {
    m = nueva;
    parte("color").textContent = `--marca: ${m.color}`;
    $$("[data-marca-id]", marcas).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.marcaId === m.id)));
    tenir(maqueta, () => m, de);
  };
  // Aquí el color es solo de la plantilla: el catálogo se queda como estaba
  marcas.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-marca-id]");
    if (b) poner(MARCAS.find((x) => x.id === b.dataset.marcaId), b.getBoundingClientRect());
  });
  doc.addEventListener("cat:marca", (e) => poner(e.detail));
  const tema = () => $$(".ob-tema__opcion", maqueta).forEach((o) => o.setAttribute("aria-pressed", String(o.dataset.de === O.tema.actual())));
  doc.addEventListener("ob:tema", tema);
  tema();
  poner(m);
  estrenar(caja, 1500);
}
function instalar(vista) {
  const parte = (n) => $(`[data-instalar-${n}]`, vista);
  // La página aparece primero y la maqueta se arma un cuadro después, cuando ya se la está mirando
  const inicio = () => empezar($("[data-cat-empezar]", vista));
  if (quieto()) inicio();
  else requestAnimationFrame(() => setTimeout(inicio));
  const barra = $(".ob-subnav", vista);
  new IntersectionObserver(([v]) => barra.toggleAttribute("data-suelta", v.isIntersecting), { root: vista.closest(".ob-app__contenido") }).observe($(".ob-pagina__encabezado", vista));
  vista.addEventListener("click", (e) => {
    const b = e.target.closest("[data-instalar-prueba]");
    if (b) PRUEBAS[b.dataset.instalarPrueba](b);
  });
  alAcercarse(parte("celdas"), (caja) => {
    caja.addEventListener("ob:editar", (e) => {
      const { id, columna, numero } = e.detail;
      parte("dato").classList.add("ob-codigo");
      parte("dato").textContent = `{ id: "${id}", columna: "${columna}", numero: ${numero} }`;
    });
  });
  alAcercarse(parte("react"), () => {
    parte("filas").innerHTML = D.pedidos
      .slice(0, 5)
      .map((p) => `<tr data-fila data-id="${p.id}"><td>${p.cliente}</td><td data-alineacion="derecha" data-editable="numero">${formatear(p.valor, 0)}</td></tr>`)
      .join("");
  });
  // El agente trabaja delante de uno: cada paso se marca cuando termina
  const pasos = $$(".ob-registro__paso", parte("agente"));
  if (quieto()) return;
  pasos.forEach((p) => (p.dataset.estado = "pendiente"));
  alVer(parte("agente"), async () => {
    for (const p of pasos) {
      p.dataset.estado = "actual";
      await espera(620);
      p.dataset.estado = "hecho";
    }
  });
}
let instalada = false;
doc.addEventListener("ob:vista", ({ detail: { vista } }) => {
  if (instalada || vista.dataset.vista !== "instalar") return;
  instalada = true;
  instalar(vista);
});
