/* ---------------------------------------------------------------------------------------- */
/* Asistente: la conversación y la pantalla en uso                                              */
/* ---------------------------------------------------------------------------------------- */
/** Agrega un turno a una conversación. Con texto, ya viene dicho; sin él, queda listo para escribir. */
function agregarTurno(hilo, de, texto) {
  const persona = de === "persona";
  hilo.insertAdjacentHTML(
    "beforeend",
    `<article class="ob-turno" data-de="${de}"><header class="ob-turno__quien">${persona ? '<span class="ob-avatar ob-avatar--sm">AN</span>' : '<span class="ob-turno__marca" aria-hidden="true"><span class="ob-cursor"></span></span>'}<b>${persona ? "Ana Navarro" : "Asistente"}</b><time>${new Date().toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" })}</time></header>${texto == null ? "" : `<p class="ob-turno__texto">${escapar(texto)}</p>`}</article>`
  );
  return hilo.lastElementChild;
}
const conTexto = (turno) => (turno.insertAdjacentHTML("beforeend", '<p class="ob-turno__texto"></p>'), turno);

/** La página Asistente. Al entrar, los valores del primer ejemplo se hunden delante de quien mira. */
function conversacion(caja) {
  O.asistente.proponer($$("#asistente-permiso .ob-propuesta"), { retraso: 320 });
  const hilo = $(".ob-hilo", caja);
  $(".ob-redactor", caja).addEventListener("ob:enviar", (e) => {
    const { texto, mientras } = e.detail;
    agregarTurno(hilo, "persona", texto);
    mientras(async (senal) => {
      await espera(500);
      if (senal.aborted) return;
      await O.asistente.escribir(conTexto(agregarTurno(hilo, "asistente")), "Esto es una muestra, así que no consulto nada de verdad. En tu herramienta aquí llegaría la respuesta, palabra por palabra, con sus fuentes debajo.");
    });
  });
}

/** «Lo que va haciendo»: corre una vez al verse, con lo que de verdad hay por cobrar en CATALOGO. */
O.registrar("[data-cat-trabajo]", (caja) => {
  const turno = $(".ob-turno", caja);
  const boton = $(".ob-boton", caja);
  const { porEstado, porCobrar } = D.resumen();
  const hechos = porEstado.completado.n;
  const faltan = D.pedidos.filter((p) => p.estado === "completado" && !p.pagado).length;
  let control = null;
  const correr = async () => {
    const mio = (control = new AbortController());
    const { signal: senal } = mio;
    $$(".ob-turno__quien ~ *", turno).forEach((x) => x.remove());
    boton.textContent = "Detener";
    const trabajo = O.asistente.trabajar(turno, ["Leer los pedidos entregados", "Cruzarlos con los pagos", "Sumar lo que falta"], { senal });
    for (const dato of [`${hechos}`, `${hechos - faltan} pagados`, `${faltan} pedidos`]) {
      await espera(quieto() ? 0 : 1000);
      if (senal.aborted) return;
      trabajo.avanzar(dato);
    }
    trabajo.listo();
    if (await O.asistente.escribir(conTexto(turno), `Faltan por cobrar ${faltan} pedidos: USD ${formatear(porCobrar.valor, 0)} de ${porCobrar.clientes} clientes.`, { senal }))
      turno.insertAdjacentHTML("beforeend", `<div class="ob-fuentes ob-entrar"><a class="ob-fuente" href="#pantalla-pedidos">${ic("tabla", 14)}Pedidos · ${hechos} entregados</a></div>`);
    if (control !== mio) return;
    control = null;
    boton.textContent = "Repetir";
  };
  boton.addEventListener("click", () => {
    if (!control) return correr();
    control.abort();
    control = null;
    boton.textContent = "Repetir";
  });
  const ojo = new IntersectionObserver((e) => e[0].isIntersecting && (ojo.disconnect(), correr()), { threshold: 0.6 });
  ojo.observe(caja);
});

/*
 * La pantalla en uso. Lo que debe cada uno sale de CATALOGO; el plazo, el cupo y los días que tardó en
 * pagar cada mes (de diciembre de 2024 a noviembre de 2026) son de aquí. Lo que se propone cambia las
 * cuentas al aprobarlo, no antes.
 */
function pantallaIa(caja) {
  const CLIENTES = [
    { id: "altamira", nombre: "Altamira", plazo: 45, cupo: 60000, nuevo: { plazo: 60, cupo: 80000 }, pagos: [41, 40, 39, 41, 38, 40, 39, 37, 40, 38, 39, 41, 38, 39, 38, 40, 37, 39, 38, 40, 39, 38, 37, 39] },
    { id: "nordika", nombre: "Nordika", plazo: 30, cupo: 45000, nuevo: { plazo: 45 }, pagos: [29, 28, 30, 27, 29, 28, 30, 28, 29, 27, 29, 30, 28, 29, 27, 28, 30, 29, 28, 29, 30, 28, 37, 29] },
    { id: "corvel", nombre: "Corvel Industrial", plazo: 60, cupo: 60000, pagos: [60, 58, 60, 59, 61, 60, 58, 59, 60, 61, 59, 60, 60, 58, 59, 61, 60, 59, 60, 58, 60, 61, 59, 60] },
    { id: "brisa", nombre: "Brisa Textil", plazo: 45, cupo: 30000, nuevo: { plazo: 60, cupo: 40000 }, pagos: [38, 36, 38, 35, 37, 36, 35, 37, 35, 36, 38, 35, 36, 35, 36, 37, 36, 35, 36, 36, 35, 36, 35, 36] },
    { id: "lumen", nombre: "Lumen Andino", plazo: 30, cupo: 20000, pagos: [33, 32, 35, 31, 34, 38, 33, 36, 32, 35, 39, 34, 33, 36, 31, 35, 38, 34, 36, 33, 37, 35, 40, 36] },
    { id: "arco", nombre: "Arco Norte", plazo: 0, cupo: 0, pagos: [] }
  ];
  const MESES_PAGOS = Array.from({ length: 24 }, (_, i) => `${D.MESES[(i + 11) % 12]} ${2024 + Math.floor((i + 11) / 12)}`);
  const OCTUBRE = MESES_PAGOS.indexOf("oct 2026");
  const PEDIDO = "Revisa quién paga bien y proponme mejores condiciones para ellos.";
  const mejoran = CLIENTES.filter((c) => c.nuevo);
  const cambios = mejoran.reduce((s, c) => s + Object.keys(c.nuevo).length, 0);

  const una = (que) => $(`[data-ia-${que}]`, caja);
  const [hilo, redactor, filas, tabla, aviso, alcance, deben, uso, titulo, grafica] = ["hilo", "redactor", "filas", "tabla", "estado", "alcance", "deben", "uso", "titulo", "grafica"].map(una);
  const cliente = (id) => CLIENTES.find((c) => c.id === id);
  const debe = (c) => D.pedidos.reduce((s, p) => s + (p.cliente === c.nombre && p.estado === "completado" && !p.pagado ? p.valor : 0), 0);
  const deuda = CLIENTES.reduce((s, c) => s + debe(c), 0);
  const decir = { plazo: (v) => (v ? `${v} días` : "Contado"), cupo: (v) => (v ? formatear(v, 0) : "") };
  let enLote = []; // lo propuesto que sigue en pie: "altamira.cupo"
  let firmes = []; // lo aprobado, que ya cuenta
  let vez = 0; // cada respuesta (y cada «Repetir») deja sin efecto lo que la anterior tenía pendiente

  /* --- Las cuentas --- */
  const valor = (c, campo, ids) => (ids.includes(`${c.id}.${campo}`) ? c.nuevo[campo] : c[campo]);
  const cupoTotal = (ids) => CLIENTES.reduce((s, c) => s + valor(c, "cupo", ids), 0);
  const plazoMedio = (ids) => {
    const conPlazo = CLIENTES.filter((c) => c.plazo);
    return Math.round(conPlazo.reduce((s, c) => s + valor(c, "plazo", ids), 0) / conPlazo.length);
  };
  const contar = () => {
    const ids = [...firmes, ...enLote];
    for (const [campo, cuenta] of [["cupo", cupoTotal], ["plazo", plazoMedio]]) {
      const mas = $(`[data-ia-mas="${campo}"]`, caja);
      const suma = cuenta(ids) - cuenta([]);
      O.cifra(una(campo), cuenta(firmes));
      if (suma) O.cifra($("ins > span", mas), suma);
      if (suma && mas.hasAttribute("data-nada")) O.asistente.proponer([mas]);
      mas.toggleAttribute("data-nada", !suma);
      mas.setAttribute("data-estado", firmes.length ? "aprobada" : "propuesta");
    }
    // La barra mide lo que quedaría: lo que ya deben, el cupo de hoy y, hundido, lo que se propone sumar
    const quedaria = cupoTotal(ids);
    [cupoTotal(firmes), deuda].forEach((v, i) => (uso.children[i].style.transform = `scaleX(${v / quedaria})`));
    deben.textContent = `Deben USD ${formatear(deuda, 0)}, el ${Math.round((deuda / cupoTotal(firmes)) * 100)} %`;
    const quienes = new Set(ids.map((id) => id.split(".")[0])).size;
    alcance.textContent = quienes ? `${quienes} de ${CLIENTES.length} clientes` : "";
    const n = ids.length;
    const s = n === 1 ? "" : "s";
    aviso.textContent = `${CLIENTES.length} clientes · ${n ? `${n} cambio${s} ${firmes.length ? "aplicado" : "propuesto"}${s}` : "sin cambios"}`;
  };

  /* --- La tabla --- */
  const pintar = () => {
    enLote = [];
    firmes = [];
    filas.innerHTML = CLIENTES.map((c) => `<tr data-fila id="ia-${c.id}" data-id="${c.id}"><td>${c.nombre}<span class="cat-ia-debe">Debe ${formatear(debe(c), 0)}</span></td><td data-campo="plazo">${decir.plazo(c.plazo)}</td><td data-alineacion="derecha" data-tono="secundario">${formatear(debe(c), 0)}</td><td data-alineacion="derecha" data-campo="cupo">${decir.cupo(c.cupo)}</td></tr>`).join("");
    O.tabla.actualizar(tabla);
    contar();
  };
  /** Lo que quedó a medias se retira: nada propuesto se queda sin forma de responderlo. */
  const retirar = () => {
    enLote = [];
    const puestas = $$(".ob-propuesta", filas);
    O.movimiento.deslizar(puestas.map((p) => $("s", p)), () => puestas.forEach((p) => p.setAttribute("data-estado", "rechazada")));
    contar();
  };
  const proponer = (...ids) => {
    const nuevas = ids.map((id) => {
      const [quien, campo] = id.split(".");
      const c = cliente(quien);
      const td = $(`#ia-${quien} [data-campo="${campo}"]`, filas);
      // Apagado hasta que llega la petición: antes no hay a quién responderle
      td.innerHTML = `<button type="button" class="ob-propuesta" data-id="${id}" disabled><s>${decir[campo](c[campo])}</s><ins>${decir[campo](c.nuevo[campo])}</ins></button>`;
      return td.firstElementChild;
    });
    enLote.push(...ids);
    O.asistente.proponer(nuevas);
    contar();
  };

  /* --- Por qué: cómo ha pagado el cliente del que se habla. La fila que se mira lleva el guion --- */
  let elegido = ""; // el que queda; pasar por otro solo lo asoma
  let puesto = "";
  let reloj = 0;
  const comoPaga = (c) => {
    if (!c.plazo) return "de contado";
    const dias = Math.round(c.plazo - c.pagos.reduce((s, v) => s + v, 0) / c.pagos.length);
    if (dias > 1) return `${dias} días antes`;
    if (dias < -1) return `${-dias} días tarde`;
    return c.pagos[OCTUBRE] - c.plazo > 4 ? "a tiempo, menos en octubre" : "a tiempo";
  };
  const verPagos = (id) => {
    if (id === puesto) return;
    puesto = id;
    const c = cliente(id);
    $$("tr[data-id]", filas).forEach((f) => {
      f.toggleAttribute("data-seleccionada", f.dataset.id === id);
      f.setAttribute("aria-selected", String(f.dataset.id === id));
    });
    titulo.textContent = `${c.nombre} paga ${comoPaga(c)}`;
    if (!quieto()) titulo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
    grafica.toggleAttribute("data-sin", !c.plazo);
    if (!c.plazo) return;
    grafica.setAttribute("aria-label", `Con cuántos días de adelanto pagó ${c.nombre} cada mes, en dos años`);
    // La misma escala para todos: si cada uno trajera la suya, un día tarde se vería como diez
    O.graficas.barras(grafica, { valores: c.pagos.map((v) => c.plazo - v), etiquetas: MESES_PAGOS, unidad: "días", min: -10, max: 10 });
  };
  const asomar = (id, ms = 110) => {
    clearTimeout(reloj);
    reloj = setTimeout(() => verPagos(id || elegido), ms);
  };
  tabla.addEventListener("pointerover", (e) => asomar(e.target.closest("tr[data-id]")?.dataset.id));
  tabla.addEventListener("pointerleave", () => asomar(null, 260));
  tabla.addEventListener("focusin", (e) => asomar(e.target.closest("tr[data-id]")?.dataset.id, 0));
  tabla.addEventListener("ob:abrir", (e) => {
    elegido = e.detail.id;
    asomar(elegido, 0);
  });
  // Pulsar una cita es elegir a su cliente: la prueba se queda en él
  hilo.addEventListener("click", (e) => {
    const cita = e.target.closest(".ob-cita");
    if (cita) asomar((elegido = $(cita.hash).dataset.id), 0);
  });
  let punto = 0;
  caja.addEventListener("ob:cita", (e) => {
    const { destino, encendida } = e.detail;
    const id = destino?.dataset.id;
    if (!id) return;
    if (encendida && $(".ob-turno[data-vivo]", hilo)) elegido = id; // mientras escribe, queda lo último que dijo
    asomar(encendida ? id : null, encendida ? 0 : 260);
    clearTimeout(punto);
    if (!e.target.dataset.mes) return;
    // El mes se marca cuando las barras ya llegaron a su sitio
    if (encendida) punto = setTimeout(() => O.graficas.senalar(grafica, Number(e.target.dataset.mes)), 640);
    else O.graficas.senalar(grafica, null);
  });

  /* --- La conversación --- */
  const cita = (id, texto) => ({ texto, cita: `#ia-${id}` });
  async function* explicacion() {
    yield cita("altamira", "Altamira");
    yield " y ";
    yield cita("brisa", "Brisa");
    yield " llevan dos años pagando antes de tiempo, así que les propongo más plazo ";
    proponer("altamira.plazo", "brisa.plazo");
    yield "y más cupo. ";
    proponer("altamira.cupo", "brisa.cupo");
    yield "A ";
    yield cita("nordika", "Nordika");
    yield ", solo plazo: ";
    proponer("nordika.plazo");
    yield "en ";
    const octubre = doc.createElement("a");
    Object.assign(octubre, { className: "ob-cita", href: "#ia-nordika", textContent: "octubre" });
    Object.assign(octubre.dataset, { obCita: "", mes: OCTUBRE });
    yield octubre;
    yield " se atrasó una semana. Los otros tres quedan igual.";
  }
  const revisar = async (senal) => {
    await espera(quieto() ? 0 : 600);
    if (senal.aborted) return;
    const turno = agregarTurno(hilo, "asistente");
    const trabajo = O.asistente.trabajar(turno, ["Leer cómo ha pagado cada cliente", "Comparar con lo que debe hoy", "Preparar los cambios"]);
    for (const dato of [`${MESES_PAGOS.length} meses`, `USD ${formatear(deuda, 0)}`, cambios]) {
      await espera(quieto() ? 0 : 800);
      if (senal.aborted) return;
      trabajo.avanzar(dato);
    }
    trabajo.listo();
    // Más despacio que de costumbre: lo que va diciendo pasa a la vez en la hoja
    if (!(await O.asistente.escribir(conTexto(turno), explicacion(), { ritmo: 56 }))) return retirar();
    turno.insertAdjacentHTML("beforeend", `<div class="ob-fuentes"><button type="button" class="ob-fuente" data-ob-cita="#ia-pagos">${ic("recibo", 14)}Pagos · ${MESES_PAGOS.length} meses</button></div>`);
    hilo.insertAdjacentHTML(
      "beforeend",
      `<section class="ob-permiso ob-entrar" data-ob-permiso data-ob-propuestas="[data-ia-tabla]" aria-label="Cambios propuestos"><header class="ob-permiso__cabeza">Cambiar las condiciones de ${mejoran.length} clientes</header><p class="ob-permiso__alcance">Se aplica a los pedidos nuevos. Los que van en camino siguen igual.</p><footer class="ob-permiso__pie"><span class="ob-permiso__nota">Toca un dato para dejarlo por fuera</span><button type="button" class="ob-boton ob-boton--fantasma" data-ob-rechazar>Rechazar</button><button type="button" class="ob-boton ob-boton--primario" data-ob-aprobar>Aprobar</button></footer></section>`
    );
  };
  const empezar = () => {
    vez++;
    O.asistente.detener(redactor);
    hilo.innerHTML = "";
    pintar();
    elegido = "altamira";
    puesto = "";
    verPagos(elegido);
    agregarTurno(hilo, "persona", PEDIDO);
    O.asistente.mientras(redactor, revisar);
  };
  caja.addEventListener("ob:propuesta", (e) => {
    enLote = e.detail.aprobadas;
    contar();
  });
  caja.addEventListener("ob:permiso", async (e) => {
    const { aprobado, aprobadas } = e.detail;
    const mia = ++vez;
    if (aprobado && !quieto()) await espera(560); // las cuentas cambian cuando los valores ya llegaron
    if (mia !== vez) return;
    [enLote, firmes] = aprobado ? [[], aprobadas] : [aprobado === null ? aprobadas : [], []];
    contar();
  });
  redactor.addEventListener("ob:enviar", (e) => {
    const { texto, mientras } = e.detail;
    agregarTurno(hilo, "persona", texto);
    mientras(async (senal) => {
      await espera(500);
      if (!senal.aborted) await O.asistente.escribir(conTexto(agregarTurno(hilo, "asistente")), "Esta pantalla es una muestra y solo sabe hacer el pedido de arriba. En tu herramienta contestaría tu modelo, con sus citas y su permiso.");
    });
  });
  una("repetir").addEventListener("click", empezar);
  empezar();
}
