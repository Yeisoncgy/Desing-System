/* ---------------------------------------------------------------------------------------- */
/* Centros de costo: el árbol y su detalle                                                      */
/* ---------------------------------------------------------------------------------------- */
const centro = (id, padre, nombre, responsable, presupuesto, gastado, pesos, movimientos) => ({ id, padre, nombre, responsable, presupuesto, gastado, pesos, movimientos });
const CENTROS = [
  centro("operacion", "", "Operación", "Ana Navarro"),
  centro("norte", "operacion", "Bodega norte", "Ana Navarro", 48000, 31250, [6, 6, 7, 8, 7, 8, 9, 8, 9, 10, 12, 11], ["Arriendo de montacargas", "Energía", "Estibas"]),
  centro("puerto", "operacion", "Patio del puerto", "Bruno Salas", 92000, 88400, [7, 7, 8, 8, 9, 8, 8, 9, 9, 10, 9, 14], ["Bodegaje de contenedores", "Vigilancia", "Grúa"]),
  centro("transporte", "operacion", "Transporte", "Diego Mora"),
  centro("propia", "transporte", "Flota propia", "Diego Mora", 61000, 40120, [9, 8, 9, 7, 8, 8, 9, 8, 7, 9, 10, 8], ["Combustible", "Llantas", "Peajes"]),
  centro("terceros", "transporte", "Terceros", "Carla Ríos", 35000, 12900, [2, 3, 4, 3, 5, 6, 8, 9, 10, 12, 16, 22], ["Flete a Medellín", "Flete a Cali", "Seguro de carga"]),
  centro("administracion", "", "Administración", "Carla Ríos"),
  centro("nomina", "administracion", "Nómina", "Ana Navarro", 140000, 118300, [8, 8, 8, 8, 8, 9, 8, 8, 8, 8, 8, 11], ["Quincena", "Seguridad social", "Horas extra"]),
  centro("legal", "administracion", "Legal", "Carla Ríos", 18000, 4600, [4, 0, 9, 0, 0, 14, 3, 0, 8, 0, 6, 12], ["Contrato de Nordika", "Notaría", "Registro de marca"]),
  centro("ventas", "", "Ventas", "Bruno Salas"),
  centro("comisiones", "ventas", "Comisiones", "Bruno Salas", 54000, 47900, [5, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 14], ["Cierre de Altamira", "Cierre de Tessera", "Cierre de Corvel"]),
  centro("ferias", "ventas", "Ferias", "Carla Ríos", 22000, 9300, [0, 2, 14, 3, 0, 0, 5, 1, 16, 4, 0, 3], ["Muestras", "Transporte del stand", "Impresos"]),
  centro("compras", "", "Compras", "Diego Mora"),
  centro("empaques", "compras", "Empaques", "Bruno Salas", 30000, 21700, [6, 6, 7, 7, 8, 8, 8, 9, 9, 10, 12, 13], ["Cajas de cartón", "Película estirable", "Etiquetas"]),
  centro("repuestos", "compras", "Repuestos", "Diego Mora", 16000, 16900, [3, 4, 5, 4, 6, 9, 7, 8, 9, 12, 14, 19], ["Batería de montacargas", "Rodillos", "Correas"])
];
const DIAS_DE_MOVIMIENTO = ["2026-12-21", "2026-12-18", "2026-12-15"];
const centroDe = (id) => CENTROS.find((c) => c.id === id);
const rutaDe = (c) => (c.padre ? [rutaDe(centroDe(c.padre)), centroDe(c.padre).nombre].filter(Boolean).join(" › ") : "");
/** Un centro con sus cuentas. El que tiene hijos no guarda números: los suma. */
function cuentasDe(id) {
  const c = centroDe(id);
  const hijos = CENTROS.filter((x) => x.padre === id).map((x) => cuentasDe(x.id));
  if (hijos.length) {
    const suma = (clave) => hijos.reduce((s, h) => s + h[clave], 0);
    const movimientos = hijos.flatMap((h) => h.movimientos).sort((a, b) => b.dia.localeCompare(a.dia) || b.valor - a.valor).slice(0, 3);
    const hojas = suma("hojas");
    return { ...c, hojas, ruta: `Suma de ${hojas} centros`, presupuesto: suma("presupuesto"), gastado: suma("gastado"), meses: hijos[0].meses.map((_, i) => hijos.reduce((s, h) => s + h.meses[i], 0)), movimientos };
  }
  // El gasto del año se reparte por mes según sus pesos; diciembre cuadra lo que falte
  const total = c.pesos.reduce((s, x) => s + x, 0);
  const meses = c.pesos.slice(0, 11).map((x) => Math.round((c.gastado * x) / total));
  meses.push(c.gastado - meses.reduce((s, x) => s + x, 0));
  const movimientos = c.movimientos.map((que, i) => ({ que, dia: DIAS_DE_MOVIMIENTO[i], valor: Math.round(meses[11] * [0.46, 0.27, 0.13][i]) }));
  return { ...c, hojas: 1, ruta: rutaDe(c), meses, movimientos };
}
/** Un texto cambia sin saltar: el viejo sube y se va, el nuevo llega de abajo. `turno` escalona varios. */
function relevar(el, texto, turno = 0) {
  if (el.__texto === undefined) el.__texto = el.textContent;
  if (el.__texto === texto) return;
  el.__texto = texto;
  if (quieto()) return (el.textContent = texto);
  const curva = estilo(raiz, "--curva");
  el.animate([{}, { opacity: 0, translate: "0 -6px" }], { duration: 110, delay: turno * 26, easing: "ease-in", fill: "forwards" }).finished.then((sale) => {
    el.textContent = el.__texto;
    sale.cancel();
    el.animate([{ opacity: 0, translate: "0 6px" }, {}], { duration: 260, easing: curva });
  });
}
function arbol(vista) {
  const detalle = $("[data-cat-centro]", vista);
  const en = (que) => $(`[data-cat-c="${que}"]`, detalle);
  vista.addEventListener("ob:elegir", (e) => {
    const c = cuentasDe(e.detail.id);
    const parte = c.gastado / c.presupuesto;
    const queda = c.presupuesto - c.gastado;
    relevar(en("nombre"), c.nombre);
    relevar(en("ruta"), c.ruta, 1);
    relevar(en("responsable"), c.responsable, 1);
    const cara = en("avatar");
    cara.dataset.tono = D.PERSONAS.indexOf(c.responsable) + 1;
    relevar(cara, iniciales(c.responsable), 1);
    // Lo mismo con otros números: las cifras ruedan, la barra y las doce columnas viajan a su valor
    O.cifra(en("gastado"), c.gastado);
    O.cifra(en("presupuesto"), c.presupuesto);
    O.cifra(en("parte"), Math.round(parte * 100));
    O.progreso(en("barra"), parte);
    en("barra").dataset.tono = parte > 1 ? "rojo" : parte >= 0.9 ? "ambar" : "acento";
    relevar(en("queda"), queda < 0 ? `Se pasó por USD ${formatear(-queda, 0)}` : `Quedan USD ${formatear(queda, 0)}`, 1);
    O.graficas.barras(en("meses"), { valores: c.meses });
    O.anunciar(`${c.nombre}: gastado USD ${formatear(c.gastado, 0)} de ${formatear(c.presupuesto, 0)}, ${Math.round(parte * 100)} %`);
    c.movimientos.forEach((m, i) => {
      const [que, dia, valor] = $$("[data-cat-m]", en("movimientos").children[i]);
      relevar(que, m.que, i + 1);
      relevar(dia, D.fechas.diaCorto(m.dia), i + 1);
      relevar(valor, formatear(m.valor, 0), i + 1);
    });
  });
}

/* ---------------------------------------------------------------------------------------- */
/* Del tablero al cronograma: cinco tareas y dos maneras de verlas                              */
/* ---------------------------------------------------------------------------------------- */
function mudarse(caja) {
  const tablero = $(".ob-tablero", caja);
  const crono = $(".ob-cronograma", caja);
  const TAREAS = [
    ["M-4", "por-hacer", "Transporte", "AN", 1, "26", "29", null],
    ["M-5", "por-hacer", "Montaje en sitio", "DM", 4, "28", "31", null],
    ["M-2", "en-curso", "Control de calidad", "CR", 3, "17", "22", 0.7],
    ["M-3", "en-curso", "Empacar y cargar", "BS", 2, "21", "24", 0.3],
    ["M-1", "hecho", "Fabricar paneles", "DM", 4, "14", "18", 1]
  ];
  const TONOS = { "por-hacer": "neutra", "en-curso": "en-curso", hecho: "completado" };
  const ficha = ([id, etapa, que, quien, tono, desde, hasta, va]) =>
    `<li class="ob-ficha-kanban" data-id="${id}"${etapa === "en-curso" ? ` style="--ob-avance: ${va}"` : ""}><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">${id}</span>Altamira</p><p class="ob-ficha-kanban__titulo">${que}</p>` +
    `<div class="ob-ficha-kanban__pie"><span>${desde} al ${hasta} dic</span><span class="ob-avatar ob-avatar--sm" data-tono="${tono}">${quien}</span></div></li>`;
  tablero.innerHTML = [["por-hacer", "Por hacer"], ["en-curso", "En curso"], ["hecho", "Hecho"]]
    .map(([id, nombre]) => {
      const suyas = TAREAS.filter((t) => t[1] === id);
      return `<section class="ob-columna" data-columna="${id}"><header class="ob-columna__cabeza"><h4 class="ob-columna__titulo">${nombre}</h4><span class="ob-columna__cuenta">${suyas.length}</span></header><ul class="ob-columna__lista">${suyas.map(ficha).join("")}</ul></section>`;
    })
    .join("");
  O.tablero.actualizar(tablero);
  const filas = [...TAREAS]
    .sort((a, b) => a[5] - b[5])
    .map(([id, etapa, nombre, quien, tonoQuien, desde, hasta, avance]) => ({ id, nombre, quien, tonoQuien, desde: `2026-12-${desde}`, hasta: `2026-12-${hasta}`, avance, tono: TONOS[etapa] }));
  $("[data-ob-segmentado]", caja).addEventListener("ob:cambio", ({ detail: { valor } }) => {
    const [sale, entra] = valor === "cronograma" ? [tablero, crono] : [crono, tablero];
    O.movimiento.mudar(sale, entra, () => {
      sale.hidden = true;
      entra.hidden = false;
      if (entra === crono) O.cronograma(crono, { desde: "2026-12-14", hasta: "2026-12-31", hoy: D.HOY, festivos: ["2026-12-25"], filas });
    });
  });
}

/* ---------------------------------------------------------------------------------------- */
/* Despachos: una sola lista. De ella salen el tablero, el cronograma, la semana y las cuentas  */
/* ---------------------------------------------------------------------------------------- */
const ETAPAS = [
  { id: "por-hacer", nombre: "Por hacer", tono: "neutra", vacio: "Nada por hacer" },
  { id: "en-curso", nombre: "En curso", tono: "en-curso", vacio: "Suelta aquí lo que empieces" },
  { id: "revision", nombre: "Revisión", tono: 3, tope: 3, vacio: "Todo revisado" },
  { id: "despachado", nombre: "Despachado", tono: "completado", vacio: "Suelta aquí lo que ya salió" }
];
const PEDIDO_DE = new Map(D.pedidos.map((p) => [p.id, p]));
/** Un despacho es una tarea de un pedido: el cliente, quién responde y la cantidad salen de él. */
const despacho = (id, pedido, etapa, desde, vence, que, mas) => {
  const p = PEDIDO_DE.get(`PE-${pedido}`);
  return { id, pedido: p, etapa, desde: `2026-12-${desde}`, vence: `2026-12-${vence}`, que: que.replace("#", formatear(p.cantidad, 0)), quien: p.responsable, avance: 0, ...mas };
};
const DESPACHOS = [
  despacho("D-201", 26015, "por-hacer", 21, 22, "Reservar cupo del barco a Lima"),
  despacho("D-204", 26030, "por-hacer", 22, 23, "Pedir certificado de origen"),
  despacho("D-207", 26017, "por-hacer", 23, 24, "Pedir guía aérea a Quito"),
  despacho("D-208", 26023, "por-hacer", 23, 24, "Apartar camión para Cali"),
  despacho("D-206", 26060, "por-hacer", 23, 26, "Cotizar flete a Medellín"),
  despacho("D-198", 26014, "en-curso", 19, 22, "Cargar # paneles", { avance: 0.6, donde: "En bodega" }),
  despacho("D-200", 26052, "en-curso", 21, 22, "Descargar en Panamá", { avance: 0.3, donde: "En puerto" }),
  despacho("D-199", 26024, "en-curso", 21, 23, "Empacar # estanterías", { avance: 0.45, donde: "En bodega" }),
  despacho("D-202", 26026, "en-curso", 22, 24, "Empacar # señales", { avance: 0.2, donde: "En taller" }),
  despacho("D-190", 26043, "revision", 16, 23, "Aduana de Guadalajara", { avance: 0.8 }),
  despacho("D-193", 26033, "revision", 21, 23, "Certificado de calidad", { avance: 0.9 }),
  despacho("D-195", 26035, "revision", 22, 26, "Factura de exportación", { avance: 0.5 }),
  despacho("D-187", 26034, "despachado", 18, 22, "Alfombra a Medellín", { avance: 1, salio: "2026-12-22" }),
  despacho("D-186", 26041, "despachado", 16, 22, "# señales a Santiago", { avance: 1, salio: "2026-12-22" }),
  despacho("D-185", 26029, "despachado", 19, 21, "Sillas a Bogotá, camión 2", { avance: 1, salio: "2026-12-21" }),
  despacho("D-184", 26029, "despachado", 17, 21, "Sillas a Bogotá, camión 1", { avance: 1, salio: "2026-12-21" }),
  despacho("D-183", 26027, "despachado", 15, 21, "# estanterías a Cali", { avance: 1, salio: "2026-12-21" }),
  despacho("D-182", 26056, "despachado", 18, 21, "# señales a Cali", { avance: 1, salio: "2026-12-21" })
];
const ABIERTO = (d) => d.etapa !== "despachado";
ponerCuenta("despachos", DESPACHOS.filter(ABIERTO).length);
const NOMBRE_DIA = (iso) => `${D.DIAS[D.fechas.aFecha(iso).getUTCDay()]} ${Number(iso.slice(8))}`;
const iniciales = (nombre) => nombre.split(" ").map((x) => x[0]).join("");
const avatar = (nombre) => `<span class="ob-avatar ob-avatar--sm" data-tono="${D.PERSONAS.indexOf(nombre) + 1}" title="${nombre}">${iniciales(nombre)}</span>`;

function despachos(caja) {
  const { HOY, fechas } = D;
  const tablero = $("[data-pd-tablero]", caja);
  const crono = $("[data-pd-cronograma]", caja);
  const boton = $("[data-pd-nuevo]", caja);
  const buscar = $("[data-pd-buscar]", caja);
  const lunes = fechas.sumar(HOY, 1 - (fechas.aFecha(HOY).getUTCDay() || 7));
  const dias = Array.from({ length: 6 }, (_, i) => fechas.sumar(lunes, i));
  const FESTIVOS = ["2026-12-25"];
  const de = (id) => DESPACHOS.find((d) => d.id === id);
  const etapaDe = (d) => ETAPAS.find((e) => e.id === d.etapa);
  let vista = "tablero";
  let dia = "";

  /* --- La ficha --- */
  const cuando = (d) => {
    if (d.etapa === "despachado") return `<span class="ob-estado" data-estado="completado"><span class="ob-glifo"></span>Salió ${d.salio === HOY ? "hoy" : d.salio === fechas.sumar(HOY, -1) ? "ayer" : `el ${NOMBRE_DIA(d.salio)}`}</span>`;
    const donde = d.etapa === "en-curso" ? `<span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>${d.donde || "Empezó hoy"}</span>` : "";
    if (d.vence === HOY) return `${donde}<span class="ob-insignia" data-tono="ambar">Vence hoy</span>`;
    if (d.vence < HOY) return `${donde}<span class="ob-insignia" data-tono="rojo">Venció el ${NOMBRE_DIA(d.vence)}</span>`;
    return `${donde}<span>${d.vence <= dias[5] ? NOMBRE_DIA(d.vence) : fechas.diaCorto(d.vence)}</span>`;
  };
  const dentro = (d) =>
    `<p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">${d.id}</span>${escapar(d.pedido?.cliente || "")}</p><p class="ob-ficha-kanban__titulo">${escapar(d.que)}</p><div class="ob-ficha-kanban__pie">${cuando(d)}${avatar(d.quien)}</div>`;
  const vestir = (ficha, d) => {
    const enMarcha = d.etapa === "en-curso" || d.etapa === "revision";
    ficha.style.setProperty("--ob-avance", enMarcha ? d.avance : 0);
    ficha.style.setProperty("--ob-tono", d.etapa === "revision" ? "var(--grafica-3)" : "var(--cursor)");
  };
  const pintarTablero = () => {
    tablero.innerHTML = ETAPAS.map(
      (e) =>
        `<section class="ob-columna" data-columna="${e.id}"${e.tope ? ` data-tope="${e.tope}"` : ""}><header class="ob-columna__cabeza"><h2 class="ob-columna__titulo">${e.nombre}</h2><span class="ob-columna__cuenta"></span></header>` +
        `<ul class="ob-columna__lista" data-vacio="${e.vacio}">${DESPACHOS.filter((d) => d.etapa === e.id).map((d) => `<li class="ob-ficha-kanban" data-id="${d.id}">${dentro(d)}</li>`).join("")}</ul></section>`
    ).join("");
    $$(".ob-ficha-kanban", tablero).forEach((f) => vestir(f, de(f.dataset.id)));
    O.tablero.actualizar(tablero);
  };

  /* --- El cronograma: arriba lo recién creado, después lo abierto por fecha y al final lo que ya salió --- */
  const pintarCronograma = (nueva) => {
    const orden = [...DESPACHOS].sort((a, b) => !!b.nuevo - !!a.nuevo || (a.etapa === "despachado") - (b.etapa === "despachado") || a.vence.localeCompare(b.vence) || a.desde.localeCompare(b.desde));
    const datos = {
      desde: "2026-12-14",
      hasta: "2026-12-31",
      hoy: HOY,
      festivos: FESTIVOS,
      nombreLimite: "Entrega al cliente",
      filas: orden.map((d) => ({
        id: d.id,
        nombre: d.que,
        detalle: d.pedido?.cliente,
        quien: iniciales(d.quien),
        tonoQuien: D.PERSONAS.indexOf(d.quien) + 1,
        desde: d.desde,
        hasta: d.vence,
        avance: d.avance || null, // sin empezar no hay porcentaje: la barra dice cuántos días pide
        tono: etapaDe(d).tono,
        limite: d.pedido && d.pedido.estado !== "completado" ? d.pedido.fecha : null
      }))
    };
    if (nueva) O.cronograma.recibir(crono, datos, { id: nueva.id, desde: boton });
    else O.cronograma(crono, datos);
  };
  const PINTAR = { tablero: pintarTablero, cronograma: pintarCronograma };
  const PANEL = { tablero, cronograma: crono };

  /* --- La semana: cada día con su carga, un trazo por despacho; lleno si ya salió --- */
  const contados = () => DESPACHOS.filter((d) => d.que); // la que se está escribiendo todavía no cuenta
  const delDia = (x) => contados().filter((d) => !x || d.vence === x);
  const salidos = (x) => delDia(x).filter((d) => d.etapa === "despachado").length;
  const pintarCarga = (el, x) => {
    const n = delDia(x).length;
    if (el.children.length !== n) el.innerHTML = "<i></i>".repeat(n);
    [...el.children].forEach((t, i) => t.toggleAttribute("data-salio", i < salidos(x)));
  };
  $("[data-pd-semana]", caja).innerHTML = `<div class="ob-tira ob-tira--seguida cat-semana" role="group" aria-label="Filtrar por día" data-ob-tira style="--columnas: 7">${["", ...dias]
    .map((x) => {
      const libre = FESTIVOS.includes(x);
      const nombre = x ? NOMBRE_DIA(x) : `Semana ${fechas.semanaDe(HOY).slice(1)}`;
      return (
        `<button type="button" class="ob-tira__elemento" aria-pressed="${!x}" data-valor="${x}"${libre ? " disabled" : ""}><span class="ob-tira__etiqueta">${nombre.charAt(0).toUpperCase()}${nombre.slice(1)}${x === HOY ? '<span class="ob-cursor"></span><span class="ob-solo-lector">, hoy</span>' : ""}</span>` +
        (libre ? '<span class="ob-tira__numero"><span class="cat-semana__libre">Festivo</span></span>' : `<span class="ob-tira__numero" data-ob-cifra="${delDia(x).length}">${delDia(x).length}</span>`) +
        '<span class="cat-semana__carga" aria-hidden="true"></span></button>'
      );
    })
    .join("")}</div>`;
  const semana = $(".cat-semana", caja);

  /* --- Las cuentas, siempre sacadas de la lista --- */
  const coincide = (d) => !buscar.value.trim() || normalizar(`${d.id} ${d.que} ${d.quien} ${d.pedido ? `${d.pedido.id} ${d.pedido.cliente} ${d.pedido.ciudad}` : ""}`).includes(normalizar(buscar.value));
  const encendido = (d) => (!dia || d.vence === dia) && coincide(d);
  const contar = () => {
    $$("button", semana).forEach((b) => {
      const n = $("[data-ob-cifra]", b);
      if (!n) return;
      O.cifra(n, delDia(b.dataset.valor).length);
      pintarCarga($(".cat-semana__carga", b), b.dataset.valor);
    });
    const abiertos = contados().filter(ABIERTO);
    ponerCuenta("despachos", abiertos.length);
    const hoy = abiertos.filter((d) => d.vence === HOY).length;
    const hallados = contados().filter(encendido).length;
    $("[data-pd-contexto]", caja).textContent = buscar.value.trim()
      ? hallados ? `${hallados} de ${contados().length} coinciden` : "Nada coincide. Prueba con menos letras"
      : `${abiertos.length} abiertos, ${hoy ? `${hoy} ${hoy === 1 ? "vence" : "vencen"} hoy` : "ninguno vence hoy"}`;
  };
  /** Lo que no coincide no se va: se apaga. Si lo encendido quedó más abajo, su columna baja hasta él. */
  const filtrar = ({ suave = !quieto() } = {}) => {
    const enTablero = vista === "tablero";
    for (const pieza of $$("[data-id]", PANEL[vista])) {
      const d = de(pieza.dataset.id);
      if (!d?.que) continue; // la que se está escribiendo no se apaga
      const partes = enTablero ? [pieza] : [pieza.parentNode, $(`[data-con="${d.id}"]`, crono)];
      partes.forEach((x) => x.toggleAttribute("data-apagada", !encendido(d)));
    }
    contar();
    const hayFiltro = dia || buscar.value.trim();
    (enTablero ? $$(".ob-columna__lista", tablero) : [crono]).forEach((c) => {
      const primera = hayFiltro && $(enTablero ? ".ob-ficha-kanban:not([data-apagada])" : ".ob-cronograma__fila:not([data-apagada])", c);
      const alto = primera ? c.scrollTop + primera.getBoundingClientRect().top - c.getBoundingClientRect().top - (enTablero ? 3 : 46) : 0;
      const seVe = primera && alto >= c.scrollTop && alto + primera.offsetHeight < c.scrollTop + c.clientHeight - 46;
      if (!seVe) c.scrollTo({ top: alto, behavior: suave ? "smooth" : "auto" });
    });
  };
  semana.addEventListener("ob:cambio", (e) => ((dia = e.detail.valor), filtrar()));
  buscar.addEventListener("input", () => filtrar());
  buscar.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !buscar.value) return;
    e.preventDefault();
    buscar.value = "";
    filtrar();
  });

  /* --- De una vista a la otra: cada ficha se vuelve su barra --- */
  $("[data-pd-vista]", caja).addEventListener("ob:cambio", (e) => {
    const [sale, entra] = [PANEL[vista], PANEL[(vista = e.detail.valor)]];
    O.movimiento.mudar(sale, entra, () => {
      sale.hidden = true;
      entra.hidden = false;
      PINTAR[vista]();
      filtrar({ suave: false }); // se mide enseguida: tiene que estar en su sitio
    });
  });

  /* --- Lo que cambia en una vista cambia en la otra --- */
  const repintar = () => (PINTAR[vista](), filtrar());
  /** La lista guarda el orden en que quedaron las fichas. */
  const ordenar = () => {
    const puesto = new Map($$(".ob-ficha-kanban", tablero).map((f, i) => [f.dataset.id, i]));
    DESPACHOS.sort((a, b) => puesto.get(a.id) - puesto.get(b.id));
  };
  tablero.addEventListener("ob:mover", (e) => {
    const { id, de: origen, a, ficha, devolver } = e.detail;
    const d = de(id);
    if (!d) return;
    const estaban = [...DESPACHOS]; // si se deshace desde la otra vista, cada una vuelve a su puesto
    ordenar();
    if (origen === a) return;
    const antes = { ...d };
    d.etapa = a;
    if (a === "despachado") Object.assign(d, { avance: 1, salio: HOY });
    else if (origen === "despachado") Object.assign(d, { avance: 0.5, salio: null });
    const poner = () => {
      $(".ob-ficha-kanban__pie", ficha).innerHTML = cuando(d) + avatar(d.quien);
      vestir(ficha, d);
      contar();
    };
    poner();
    // Al salir, el estado pasa por el guion: de «en curso» a «salió»
    const hecho = a === "despachado" && $(".ob-estado", ficha);
    if (hecho) {
      hecho.dataset.estado = "en-curso";
      O.estado(hecho, "completado", hecho.textContent);
    }
    const etapa = etapaDe(d);
    const sobra = etapa.tope && DESPACHOS.filter((x) => x.etapa === a).length > etapa.tope;
    O.aviso({
      titulo: `${id} pasó a ${etapa.nombre.toLowerCase()}`,
      descripcion: sobra ? `Admite ${etapa.tope}: sobra una` : undefined,
      tono: sobra ? "alerta" : "info",
      duracion: 4200,
      accion: {
        texto: "Deshacer",
        alHacer() {
          Object.assign(d, antes);
          if (!ficha.isConnected || vista !== "tablero") {
            DESPACHOS.sort((x, y) => estaban.indexOf(x) - estaban.indexOf(y));
            return repintar();
          }
          poner(); // antes de viajar: vuelve diciendo ya lo que es
          devolver();
          ordenar();
        }
      }
    });
  });
  let aviso = null; // varias flechas seguidas sobre la misma barra son un solo cambio
  crono.addEventListener("ob:cambio", (e) => {
    const { id, desde, hasta, devolver } = e.detail;
    const d = de(id);
    const titulo = `${id} va del ${NOMBRE_DIA(desde)} al ${NOMBRE_DIA(hasta)}`;
    const antes = { desde: d.desde, vence: d.vence };
    Object.assign(d, { desde, vence: hasta });
    contar();
    if (aviso?.id === id) return aviso.el.actualizar({ titulo });
    const barra = $(`[data-id="${id}"]`, crono);
    const mio = (aviso = { id });
    mio.el = O.aviso({
      titulo,
      duracion: 4200,
      alCerrar: () => aviso === mio && (aviso = null),
      accion: { texto: "Deshacer", alHacer: () => (Object.assign(d, antes), barra.isConnected && vista === "cronograma" ? (devolver(), contar()) : repintar()) }
    });
  });
  // El cliente sale del pedido: si cambia allá, cambia aquí
  doc.addEventListener("cat:pedidos", () => $$(".ob-ficha-kanban:not(.cat-nueva)", tablero).forEach((f) => {
    const p = de(f.dataset.id)?.pedido;
    if (p) f.firstElementChild.lastChild.data = p.cliente;
  }));
  [tablero, crono].forEach((x) =>
    x.addEventListener("ob:abrir", (e) => {
      const p = de(e.detail.id)?.pedido;
      if (p) abrirPedido(p, e.detail.ficha || e.detail.barra);
    })
  );
  tablero.addEventListener("ob:menu", (e) => {
    const { id, ficha, acciones } = e.detail;
    const p = de(id)?.pedido;
    if (p) acciones.push({ texto: `Abrir ${p.id}`, icono: "documento", atajo: "Enter", hacer: () => abrirPedido(p, ficha) });
    acciones.push({ texto: `Copiar ${id}`, icono: "copiar", hacer: () => O.copiar(id).then(() => O.aviso({ titulo: `Copiado: ${id}`, tono: "exito", duracion: 2000 })) });
  });

  /* --- Nuevo: sale del botón, cae en su sitio y ahí mismo se escribe --- */
  const porEntregar = D.pedidos.filter((p) => !["completado", "anulado"].includes(p.estado)).sort((a, b) => (a.fecha < HOY) - (b.fecha < HOY) || a.fecha.localeCompare(b.fecha));
  /** De qué pedido se habla: por su número o por el nombre del cliente (el que se entrega primero). */
  const reconocer = (texto) => {
    const palabras = normalizar(texto).split(/[^a-z0-9]+/);
    return porEntregar.find((p) => palabras.some((x) => x === p.id.slice(3) || (x.length > 3 && normalizar(p.cliente).startsWith(x))));
  };
  let borrador = null; // { d, campo, ficha }
  const terminar = (guardar) => {
    if (!borrador) return;
    const { d, campo, ficha } = borrador;
    borrador = null;
    d.que = campo.value.trim();
    if (guardar && d.que) {
      if (!ficha) pintarCronograma();
      else {
        DESPACHOS.unshift(d);
        ficha.innerHTML = dentro(d);
        vestir(ficha, d);
        O.tablero.actualizar(tablero);
      }
      filtrar();
      $(`[data-id="${d.id}"]`, PANEL[vista]).focus({ preventScroll: true });
      const quitar = () => {
        DESPACHOS.splice(DESPACHOS.indexOf(d), 1);
        repintar();
      };
      O.aviso({ titulo: `${d.id} creado`, tono: "exito", duracion: 4200, accion: { texto: "Deshacer", alHacer: quitar } });
      return;
    }
    // Sin nada escrito, vuelve al botón del que salió
    const pieza = ficha || $(`[data-id="${d.id}"]`, crono);
    const r = pieza.getBoundingClientRect();
    const cara = ficha ? "var(--ficha)" : "var(--grafica-neutra)";
    if (ficha) {
      O.movimiento.deslizar($$(".ob-ficha-kanban", tablero).filter((x) => x !== ficha), () => ficha.remove());
      O.tablero.actualizar(tablero);
    } else {
      DESPACHOS.splice(DESPACHOS.indexOf(d), 1);
      repintar();
    }
    O.movimiento.viajar(r, boton.getBoundingClientRect(), { cara, llega: "var(--acento-relleno)", duracion: O.movimiento.tiempo("--t-ventana", 380) });
    boton.focus({ preventScroll: true });
  };
  const nuevo = () => {
    const numero = Math.max(...DESPACHOS.map((d) => Number(d.id.slice(2)))) + 1;
    const vence = dia >= HOY && dia ? dia : dias.find((x) => x > HOY && !FESTIVOS.includes(x));
    const d = { id: `D-${numero}`, pedido: null, etapa: "por-hacer", desde: HOY, vence, que: "", quien: D.PERSONAS[0], avance: 0, nuevo: true };
    const campo = doc.createElement("input");
    Object.assign(campo, { type: "text", maxLength: 60, placeholder: "Qué hay que hacer", autocomplete: "off" });
    campo.setAttribute("aria-label", `Qué hay que hacer, ${d.id}. Enter lo crea y Escape lo cancela`);
    let ficha = null;
    if (vista === "tablero") {
      ficha = doc.createElement("li");
      ficha.className = "ob-ficha-kanban";
      ficha.dataset.id = d.id;
      ficha.innerHTML = `<p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">${d.id}</span><span data-cliente></span></p><div class="ob-ficha-kanban__pie"><span data-pista>Nombra un cliente o un pedido</span>${avatar(d.quien)}</div>`;
      ficha.firstElementChild.after(campo);
      O.tablero.recibir(tablero, ficha, { columna: "por-hacer", desde: boton });
    } else {
      DESPACHOS.unshift(d);
      crono.scrollTop = 0;
      pintarCronograma(d);
      filtrar();
      $(`[data-con="${d.id}"]`, crono).firstElementChild.replaceWith(campo);
    }
    borrador = { d, campo, ficha };
    campo.focus({ preventScroll: true });
    campo.addEventListener("input", () => {
      const p = reconocer(campo.value) || null;
      if (p === d.pedido) return;
      Object.assign(d, { pedido: p, quien: p?.responsable || D.PERSONAS[0] });
      if (!ficha) return;
      $("[data-cliente]", ficha).textContent = p?.cliente || "";
      $("[data-pista]", ficha).textContent = p ? `${p.id}, ${p.fecha < HOY ? "venció" : "entrega"} el ${fechas.diaCorto(p.fecha)}` : "Nombra un cliente o un pedido";
      $(".ob-avatar", ficha).outerHTML = avatar(d.quien);
    });
    campo.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      terminar(e.key === "Enter");
    });
    campo.addEventListener("blur", () => doc.hasFocus() && terminar(true)); // cambiar de ventana no lo da por terminado
  };
  boton.addEventListener("click", nuevo);

  pintarTablero();
  contar();
  $$(".ob-columna__lista", tablero).forEach((l) => O.escalonar(l));
}
