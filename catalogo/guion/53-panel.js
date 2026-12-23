/* ---------------------------------------------------------------------------------------- */
/* Pantalla Panel. Todo sale de CATALOGO: al cambiar el periodo, o al resolver algo de la       */
/* lista, se calcula de nuevo y cada pieza viaja de lo que decía a lo que dice                   */
/* ---------------------------------------------------------------------------------------- */
{
  const { aFecha, sumar, diasEntre, enTexto, diaCorto, semanaDe } = D.fechas;
  const MANANA = sumar(D.HOY, 1);
  const DIAS_TRABAJO = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const EN_CORTO = { "Paneles acústicos": "paneles", "Mobiliario modular": "muebles", "Luminarias LED": "luminarias", "Sillas de trabajo": "sillas", "Señalética interior": "señales", "Mamparas de vidrio": "mamparas", "Alfombra modular": "alfombras", "Estanterías metálicas": "estanterías" };
  const [PRIMER_DIA, ULTIMO_DIA] = [D.todos, D.todos].map((l, i) => l.map((p) => p.fecha).sort().at(i ? -1 : 0));

  const lunesDe = (iso) => sumar(iso, -((aFecha(iso).getUTCDay() + 6) % 7));
  const menor = (x, y) => (x < y ? x : y);
  const mayor = (x, y) => (x > y ? x : y);
  const mesDe = (iso) => aFecha(iso).toLocaleDateString("es-CO", { month: "long", timeZone: "UTC" });
  const conMayuscula = (t) => t[0].toUpperCase() + t.slice(1);
  const abierto = (p) => p.estado !== "completado" && p.estado !== "anulado";
  const unidades = (lista) => lista.reduce((s, p) => s + p.cantidad, 0);
  /** Los pedidos con entrega entre dos días, sin los anulados. */
  const entre = (a, b) => D.todos.filter((p) => p.estado !== "anulado" && p.fecha >= a && p.fecha <= b);
  const entregadas = (a, b) => unidades(entre(a, b).filter((p) => p.estado === "completado"));
  /** Lo entregado que se va sumando día por día. */
  const sumando = (a, b) => {
    let suma = 0;
    return a > b ? [] : Array.from({ length: diasEntre(a, b) + 1 }, (_, i) => (suma += entregadas(sumar(a, i), sumar(a, i))));
  };
  const delta = (n, tono, texto = `${n > 0 ? "+" : ""}${formatear(n, 0)}`) => `<span class="ob-delta" data-tono="${tono}">${texto}</span>`;

  /** El periodo: cómo se llama y contra qué se compara. Uno a medias se compara con el anterior a la misma altura. */
  function periodoDe(a, b) {
    const dias = diasEntre(a, b) + 1;
    const mes = a.endsWith("-01") && sumar(b, 1).endsWith("-01") && dias < 32;
    const finAntes = sumar(a, -1);
    const iniAntes = mes ? `${finAntes.slice(0, 8)}01` : sumar(a, -dias);
    const aMedias = a <= D.HOY && D.HOY < b;
    const corte = aMedias ? menor(finAntes, sumar(iniAntes, diasEntre(a, D.HOY))) : finAntes;
    return {
      titulo: `Entregado ${mes ? `en ${mesDe(a)}` : dias === 1 ? `el ${diaCorto(a)}` : `del ${diaCorto(a)} al ${diaCorto(b)}`}`,
      nombres: mes ? [mesDe(a), mesDe(finAntes)].map(conMayuscula) : ["Este periodo", "El anterior"],
      contra: mes ? (aMedias ? `frente al ${Number(corte.slice(8))} de ${mesDe(corte)}` : `frente a ${mesDe(finAntes)}`) : dias === 1 ? "frente al día anterior" : `frente a los ${dias} días anteriores`,
      antes: [iniAntes, finAntes],
      corte,
      meses: dias / 30.4
    };
  }
  /** Las semanas de la gráfica, por su lunes: nueve, hasta la última del periodo. Fuera de los datos no hay. */
  function semanasDe(a, b) {
    const ultima = mayor(menor(lunesDe(b), lunesDe(ULTIMO_DIA)), sumar(lunesDe(PRIMER_DIA), 56));
    const primera = mayor(menor(sumar(ultima, -56), lunesDe(a)), lunesDe(PRIMER_DIA));
    return Array.from({ length: diasEntre(primera, ultima) / 7 + 1 }, (_, i) => sumar(primera, i * 7));
  }

  function panel(pagina) {
    const pp = (nombre) => $(`[data-pp="${nombre}"]`, pagina);
    const fecha = $("[data-pp-periodo]", pagina);
    const semanas = $("#pp-semanas", pagina);
    let [a, b] = [fecha.dataset.desde, fecha.dataset.hasta];
    let resueltas = 3;

    const pintar = () => {
      const p = periodoDe(a, b);
      const r = D.resumen(D.todos.filter((x) => x.fecha >= a && x.fecha <= b));
      const rAntes = D.resumen(D.todos.filter((x) => x.fecha >= p.antes[0] && x.fecha <= p.antes[1]));
      const vencidos = r.porEstado.vencido.n;
      $("[data-cat-exportar]", pagina).dataset.cuantos = r.total;
      const contexto = (nombre, html) => (pp(`${nombre}-contexto`).innerHTML = html);

      /* --- Las cifras: el contexto primero, porque la que recuerda le agrega cuánto cambió --- */
      const cambio = r.entregadas - entregadas(p.antes[0], p.corte);
      pp("etiqueta").textContent = p.titulo;
      contexto("entregadas", a > D.HOY ? "Todavía no empieza" : rAntes.total ? delta(cambio, cambio < 0 ? "rojo" : "verde") + p.contra : "Sin datos de antes");
      contexto("abiertos", vencidos ? `<span>${delta(vencidos, "rojo", vencidos)} ${vencidos === 1 ? "vencido" : "vencidos"}</span>` : r.abiertos ? "Ninguno vencido" : r.total ? "Todo entregado" : "Sin pedidos");
      contexto("cobrar", r.porCobrar.clientes ? `${r.porCobrar.clientes} ${r.porCobrar.clientes === 1 ? "cliente" : "clientes"}` : "Todo cobrado");
      const puntos = r.aTiempo - rAntes.aTiempo;
      contexto("tiempo", !rAntes.total ? "Sin datos de antes" : puntos ? delta(puntos, puntos < 0 ? "rojo" : "verde") + p.contra.replace(/al \d+ de /, "a ") : `Igual que ${p.contra.replace(/^frente al (?!\d)/, "el ").replace(/^frente a(l \d+ de)? /, "")}`);
      pp("abiertos").dataset.recordar = `panel.abiertos.${a}.${b}`;
      O.cifra(pp("entregadas"), r.entregadas);
      O.cifra(pp("abiertos"), r.abiertos);
      O.cifra(pp("cobrar"), r.porCobrar.valor);
      O.cifra(pp("tiempo"), r.total ? r.aTiempo : null);
      const [este, anterior] = p.nombres;
      O.graficas.sparkline(pp("linea"), { nombre: este, valores: sumando(a, menor(b, D.HOY)), comparacionNombre: anterior, comparacion: rAntes.total ? sumando(...p.antes) : null, etiquetas: Array.from({ length: diasEntre(a, b) + 1 }, (_, i) => diaCorto(sumar(a, i))), unidad: "unidades" });

      /* --- Las semanas: lo del periodo va encendido, lo demás queda de fondo --- */
      const lunes = semanasDe(a, b);
      const nombres = lunes.map(semanaDe);
      const hoy = nombres.indexOf(semanaDe(D.HOY));
      const enPeriodo = lunes.map((l, i) => (sumar(l, 6) >= a && l <= b ? i : -1)).filter((i) => i >= 0);
      const de = (medio, l) => entre(l, sumar(l, 6)).filter((x) => x.medio === medio);
      O.graficas.barras(semanas, {
        etiquetas: nombres,
        hoy: hoy < 0 ? null : hoy,
        resaltar: enPeriodo.length ? [enPeriodo[0], enPeriodo.at(-1)] : [99, 99],
        series: D.MEDIOS.map((medio) => ({ nombre: medio, ...(medio === "Marítimo" && { serie: "neutra" }), valores: lunes.map((l) => de(medio, l).length), previstos: lunes.map((l) => de(medio, l).filter(abierto).length) }))
      });

      /* --- El calor: las mismas semanas, en la misma vertical --- */
      const porDia = DIAS_TRABAJO.map((_, d) => lunes.map((l) => unidades(entre(sumar(l, d), sumar(l, d)))));
      O.graficas.calor(pp("calor"), { filas: DIAS_TRABAJO, columnas: nombres, valores: porDia, nombre: "Unidades", unidad: "u", eje: "Semana", hoy: hoy < 0 ? null : [diasEntre(lunesDe(D.HOY), D.HOY), hoy] });
      const maximo = Math.max(...porDia.flat());
      const d = porDia.findIndex((f) => f.includes(maximo));
      const dia = sumar(lunes[porDia[d].indexOf(maximo)], d);
      const falta = diasEntre(D.HOY, dia);
      const cuando = falta === 0 ? "es hoy" : falta === 1 ? "es mañana" : `${falta < 0 ? "fue" : "será"} el ${diaCorto(dia)}`;
      pp("pico").textContent = `El pico ${cuando}: ${formatear(maximo, 0)} unidades`;

      /* --- La meta: los pedidos de un mes normal, que es el promedio de octubre y noviembre --- */
      const ciudades = D.CIUDADES.map((nombre) => {
        const suyos = entre(a, b).filter((x) => x.ciudad === nombre);
        const normal = D.historia.filter((x) => x.ciudad === nombre && x.estado !== "anulado").length / 2;
        return { nombre, normal, valor: suyos.length, previsto: suyos.filter(abierto).length, meta: Math.max(1, Math.round(normal * p.meses)) };
      });
      // Siempre en el mismo orden, de la que más pide a la que menos: así un mes se compara con otro sin buscar
      O.graficas.meta(pp("meta"), { elementos: ciudades.sort((x, y) => y.normal - x.normal), unidad: "pedidos", eje: "Ciudad", valorNombre: "Van", previstoNombre: "Por entregar" });
    };

    /* --- Hay que mirar: lo que pide hacer algo, de lo más atrasado a lo que viene --- */
    const lista = pp("lista");
    const cosas = () => {
      const abiertos = D.pedidos.filter(abierto);
      const hoy = abiertos.filter((x) => x.fecha === D.HOY);
      const deudas = D.cuenta(D.pedidos.filter((x) => x.estado === "completado" && !x.pagado), "cliente").filter((c) => c.valor > 40000);
      return [
        ...abiertos.filter((x) => x.estado === "vencido").map((x) => ({
          id: x.id, estado: ["vencido", "Vencido"], dia: x.fecha, quien: x.cliente, que: `, ${formatear(x.cantidad, 0)} ${EN_CORTO[x.producto]}`, pedidos: [x],
          accion: "Para mañana", hecho: `${x.id} sale mañana`,
          cambia: { fecha: MANANA, semana: semanaDe(MANANA), entrega: enTexto(MANANA), estado: "en-curso", estadoTexto: "En curso" }
        })),
        ...(hoy.length ? [{
          id: "hoy", estado: ["en-curso", "En curso"], dia: D.HOY, quien: `${hoy.length} ${hoy.length === 1 ? "entrega" : "entregas"}`, que: " en camino", pedidos: hoy,
          accion: "Ya llegaron", hecho: `Entregadas ${formatear(unidades(hoy), 0)} unidades`,
          cambia: { estado: "completado", estadoTexto: "Completado" }
        }] : []),
        ...deudas.map((c) => {
          const suyos = D.pedidos.filter((x) => x.cliente === c.nombre && x.estado === "completado" && !x.pagado);
          // Se paga a quince días de la primera entrega
          return { id: c.nombre, estado: ["pendiente", "Pendiente de pago"], dia: sumar(suyos.map((x) => x.fecha).sort()[0], 15), quien: c.nombre, que: ` debe USD ${formatear(c.valor, 0)}`, pedidos: suyos, accion: "Ya pagó", hecho: `${c.nombre} pagó USD ${formatear(c.valor, 0)}`, cambia: { pagado: true } };
        })
      ].sort((x, y) => x.dia.localeCompare(y.dia));
    };
    const plazo = (n) => (n === 0 ? "hoy" : n === 1 ? "mañana" : n === -1 ? "ayer" : n < 0 ? `hace ${-n} días` : `en ${n} días`);
    const filaDe = (c) => {
      const n = diasEntre(D.HOY, c.dia);
      const fila = doc.createElement("li");
      fila.className = "ob-lista__elemento cat-mirar__fila";
      fila.dataset.id = c.id;
      fila.innerHTML =
        `<span class="ob-estado" data-estado="${c.estado[0]}"><span class="ob-glifo"></span><span class="ob-solo-lector">${c.estado[1]}</span></span>` +
        `<button type="button" class="cat-mirar__abrir"><b>${escapar(c.quien)}</b>${escapar(c.que)}</button>` +
        `<span class="cat-mirar__plazo"${n < 0 ? ' data-tarde=""' : ""}>${plazo(n)}</span>` +
        `<button type="button" class="ob-boton ob-boton--secundario ob-boton--sm cat-mirar__accion">${c.accion}</button>`;
      $(".cat-mirar__abrir", fila).addEventListener("click", () => (c.id === "hoy" ? O.vistas.ir("pantalla-despachos") : abrirPedido(c.pedidos[0], fila)));
      $(".cat-mirar__accion", fila).addEventListener("click", () => resolver(fila, c));
      return fila;
    };
    let turno = 0;
    const pintarLista = async () => {
      const mio = ++turno;
      const hay = cosas();
      const viejas = new Map($$("li[data-id]", lista).map((f) => [f.dataset.id, f]));
      // La que se deshizo a mitad de salida vuelve a ser la de antes
      hay.forEach((c) => {
        const f = viejas.get(c.id);
        if (!f?.inert) return;
        f.getAnimations().forEach((x) => x.cancel());
        f.inert = false;
        delete f.dataset.resuelta;
        O.estado($(".ob-estado", f), ...c.estado);
      });
      // La fila de antes sirve si todavía dice lo mismo: el cliente o la cantidad pudieron cambiar en otra pantalla
      const igual = (f, c) => f && $(".cat-mirar__abrir", f).textContent === c.quien + c.que && f;
      const filas = hay.map((c) => igual(viejas.get(c.id), c) || filaDe(c));
      const salen = [...viejas.values()].filter((f) => !filas.includes(f));
      if (!quieto()) await Promise.all(salen.map((f) => f.animate([{ opacity: 1 }, { opacity: 0, translate: "10px 0" }], { duration: 150, easing: "ease-in", fill: "forwards" }).finished.catch(() => {})));
      if (mio !== turno) return false; // mientras salían, algo cambió: ya lo pintó otro
      viejas.forEach((f) => f.classList.remove("ob-aparecer"));
      if (viejas.size) filas.filter((f) => !f.isConnected).forEach((f) => f.classList.add("ob-aparecer"));
      const poner = () => lista.replaceChildren(...filas);
      if (viejas.size) O.movimiento.deslizar([...lista.children], poner);
      else poner();
      if (!filas.length) lista.innerHTML = `<li class="ob-vacio ob-vacio--compacto cat-mirar__vacia ob-aparecer">${O.vacio.dibujo("todo-al-dia")}<div class="ob-vacio__textos"><p class="ob-vacio__titulo">Nada por mirar</p></div></li>`;
      pp("cuantas").textContent = filas.length || "";
      O.cifra(pp("resueltas"), resueltas);
      return true;
    };
    /** Resolver cambia los pedidos de verdad: por eso responde toda la pantalla, y «Deshacer» la devuelve. */
    const resolver = (fila, c) => {
      const antes = c.pedidos.map((x) => ({ ...x }));
      const sigue = fila.nextElementSibling || fila.previousElementSibling;
      const poner = (como, n) => {
        c.pedidos.forEach((x, i) => Object.assign(x, como(i)));
        resueltas += n;
        pintar();
        doc.dispatchEvent(new CustomEvent("cat:pedidos", { detail: { de: pagina } })); // las demás pantallas vuelven a contar
      };
      fila.inert = true;
      fila.dataset.resuelta = "";
      O.estado($(".ob-estado", fila), "completado", "Resuelto");
      poner(() => c.cambia, 1);
      const seVa = setTimeout(async () => {
        if (await pintarLista()) $(".cat-mirar__abrir", sigue || lista)?.focus({ preventScroll: true });
      }, quieto() ? 0 : 460);
      const deshacer = async () => {
        clearTimeout(seVa);
        const libre = doc.activeElement === doc.body || !!doc.activeElement.closest(".ob-avisos");
        poner((i) => antes[i], -1);
        await pintarLista();
        if (libre) $(`li[data-id="${CSS.escape(c.id)}"] .cat-mirar__accion`, lista)?.focus({ preventScroll: true });
      };
      O.aviso({ titulo: c.hecho, tono: "exito", accion: { texto: "Deshacer", alHacer: deshacer } });
    };

    /* --- El periodo: con el calendario o de mes en mes --- */
    const meses = $$("[data-pp-mes]", pagina);
    fecha.addEventListener("ob:cambio", (e) => {
      if (!e.detail.desde) return O.fecha.fijar(fecha, `${D.HOY.slice(0, 8)}01`, ULTIMO_DIA); // «Borrar» vuelve a este mes
      [a, b] = [e.detail.desde, e.detail.hasta];
      meses[0].disabled = a <= PRIMER_DIA;
      meses[1].disabled = b >= ULTIMO_DIA;
      pintar();
    });
    meses.forEach((m) =>
      m.addEventListener("click", () => {
        const d = aFecha(`${a.slice(0, 8)}01`);
        d.setUTCMonth(d.getUTCMonth() + Number(m.dataset.ppMes));
        const uno = D.fechas.aIso(d);
        d.setUTCMonth(d.getUTCMonth() + 1);
        O.fecha.fijar(fecha, uno, sumar(D.fechas.aIso(d), -1));
      })
    );

    /*
     * Tocar una semana abre Pedidos con ella puesta de filtro. La barra que se tocó se queda en el aire
     * mientras cambia la pantalla; de ahí la recoge quien escuche «cat:ver-semana» para volverla ficha.
     */
    semanas.addEventListener("ob:dato", (e) => {
      if (e.defaultPrevented) return;
      e.preventDefault(); // la lleva este guion, que además tiene que decir cuál semana
      const { etiqueta: semana, elemento } = e.detail;
      const rect = elemento.getBoundingClientRect();
      const estiloDe = getComputedStyle(elemento);
      const color = estiloDe.fill === "none" || elemento.matches("i") ? estiloDe.backgroundColor : estiloDe.fill;
      O.movimiento.viajar(rect, rect, { cara: color, radio: 3, duracion: 2000 });
      const enElAire = $$(".ob-viajero").at(-1);
      doc.addEventListener("ob:vista", () => {
        doc.dispatchEvent(new CustomEvent("cat:ver-semana", { detail: { semana, rect, color } }));
        enElAire?.remove(); // la otra pantalla ya puso la suya en el mismo sitio
      }, { once: true });
      O.vistas.ir("pantalla-pedidos");
    });

    pintar();
    pintarLista();
    // Lo que cambia en otra pantalla se cuenta al volver a esta: las cifras ruedan de lo que decían a lo que dicen
    let viejo = false;
    const alDia = () => ((viejo = false), pintar(), pintarLista());
    doc.addEventListener("cat:pedidos", (e) => e.detail?.de !== pagina && (pagina.getClientRects().length ? alDia() : (viejo = true)));
    doc.addEventListener("ob:vista", (e) => viejo && e.detail.vista.contains(pagina) && alDia());
    // Las filas entran una tras otra solo la primera vez
    lista.addEventListener("animationend", (e) => e.target === lista.lastElementChild && lista.classList.remove("ob-escalonar"));
  }

  const listos = new WeakSet();
  doc.addEventListener("ob:vista", ({ detail: { vista } }) => {
    const pagina = $("[data-cat-panel]", vista);
    if (!pagina || listos.has(pagina)) return;
    listos.add(pagina);
    panel(pagina);
  });
}
