/* ---------------------------------------------------------------------------------------- */
/* Movimiento: el escenario                                                                    */
/* ---------------------------------------------------------------------------------------- */
/*
 * El escenario es una pantalla entera en pequeño: un marco con su propio motor adentro. Así lo que se
 * ve es lo de verdad (la ventana con su velo, la cápsula, el foco) y se queda ahí, sin tapar la página.
 *
 * El marco vive con su propio reloj, y de eso sale todo lo demás. A ¼× se frena todo, también lo que el
 * motor deja para después. Parado, el tiempo se lleva a mano: de ahí la huella de cada forma y que la
 * pantalla se mueva al pasar por los tramos. Y para cortar basta con adelantarlo: lo que estaba a medias
 * llega a su final, así que nunca quedan restos.
 */

/** Cambia el reloj de una ventana. Va antes de que arranque su motor, que lo usa sin saberlo. */
function relojPropio(w) {
  const [armar, soltar] = [w.setTimeout.bind(w), w.clearTimeout.bind(w)];
  const animar = w.Element.prototype.animate;
  const cola = new Map(); // id → { hacer, falta, desde, real }
  const vidas = new WeakMap(); // animación → { nace, muere }, en el tiempo de la pantalla
  let hora = 0; // el tiempo de la pantalla: solo corre a mano, con el reloj parado
  let suceso = 0; // la última hora en que pasó algo: hasta ahí se puede volver sin repetir
  let ritmo = 1;
  let ids = 0;
  const poner = (id, t) => {
    t.desde = performance.now();
    if (ritmo) t.real = armar(() => (cola.delete(id), t.hacer()), t.falta / ritmo);
  };
  const vivas = () => w.document.getAnimations().filter((a) => a.playState !== "finished");
  const igualar = () => vivas().forEach((a) => a.playbackRate !== ritmo && (a.playbackRate = ritmo));
  const anotar = (a, nace) => vidas.set(a, { nace, muere: nace + a.effect.getComputedTiming().endTime }).get(a);
  /** Lo que está en marcha, ya detenido y con su hora apuntada. */
  const paradas = () =>
    vivas().map((a) => {
      if (a.playbackRate) a.playbackRate = 0;
      return [a, vidas.get(a) || anotar(a, hora)];
    });
  w.setTimeout = (hacer, ms = 0, ...datos) => {
    const t = { hacer: () => hacer(...datos), falta: Number(ms) || 0 };
    cola.set(++ids, t);
    poner(ids, t);
    return ids;
  };
  w.clearTimeout = (id) => {
    soltar(cola.get(id)?.real);
    cola.delete(id);
  };
  w.Element.prototype.animate = function (...x) {
    const a = animar.apply(this, x);
    a.playbackRate = ritmo;
    return a;
  };
  ["animationstart", "transitionrun"].forEach((t) => w.addEventListener(t, () => ritmo && ritmo !== 1 && igualar(), true));
  const reloj = {
    /** 1 es lo normal, 0,25 la cuarta parte y 0 lo deja parado. */
    fijar(nuevo) {
      if (nuevo === ritmo) return;
      const ahora = performance.now();
      cola.forEach((t) => {
        soltar(t.real);
        t.falta = Math.max(0, t.falta - (ahora - t.desde) * ritmo);
      });
      if (!nuevo) vivas().forEach((a) => anotar(a, hora - (a.currentTime || 0)));
      ritmo = nuevo;
      cola.forEach((t, id) => poner(id, t));
      igualar();
    },
    /**
     * Con el reloj parado, lleva la pantalla `ms` más allá, un suceso tras otro. Sin decir cuánto, hasta
     * que no quede nada por pasar. Hacia atrás solo se puede mientras no se cruce un suceso: ahí da false.
     */
    async avanzar(ms = Infinity) {
      reloj.fijar(0);
      if (ms < 0 && hora + ms < suceso) return false;
      let lista = paradas();
      for (let i = 0; i < 300; i++) {
        const plazos = [...lista.map(([, v]) => v.muere - hora), ...[...cola.values()].map((t) => t.falta)].filter((f) => f < Infinity);
        if (ms === Infinity && !plazos.length) break;
        // Con tope, de suceso en suceso. Sin tope da igual el camino: de una hasta el último
        const paso = ms === Infinity ? Math.max(...plazos) : Math.min(ms, ...plazos);
        hora += paso;
        ms -= paso;
        cola.forEach((t) => (t.falta -= paso));
        const acaban = lista.filter(([, v]) => v.muere - hora < 0.01);
        const tocan = [...cola].filter(([, t]) => t.falta < 0.01).sort((a, b) => a[1].falta - b[1].falta);
        if (!acaban.length && !tocan.length) break;
        suceso = hora;
        acaban.forEach(([a]) => ((a.playbackRate = 1), a.finish()));
        tocan.forEach(([id, t]) => cola.delete(id) && t.hacer());
        for (let k = 0; k < 6; k++) await null; // lo que esperaba ese final sigue aquí
        lista = paradas();
      }
      lista.forEach(([a, v]) => (a.currentTime = hora - v.nace));
      return true;
    },
    /** Lo que se mueve llega a su sitio; lo que esperaba su turno sigue esperando. */
    rematar: () => paradas().forEach(([a, v]) => v.muere < Infinity && ((a.playbackRate = 1), a.finish()))
  };
  return reloj;
}

function movimiento(caja) {
  const marco = $(".cat-mov__cuadro", caja);
  const tira = $(".cat-mov__tramos", caja);
  const tramos = $$(".cat-mov__tramo", caja);
  const frase = $(".cat-mov__frase", caja);
  const marcha = $("[data-mov-marcha]", caja);
  const pedidos = D.pedidos.filter((p) => p.estado === "pendiente").slice(0, 5);
  const todos = pedidos.map((p) => p.id);
  const medio = todos[Math.floor(todos.length / 2)]; // el que se abre: la onda sale hacia los dos lados
  const de = D.resumen().porEstado;
  const antes = de["en-curso"].valor + de["en-proceso"].valor;
  const despues = antes + pedidos.reduce((s, p) => s + p.valor, 0);
  const pinta = (id, texto) => `<span class="ob-estado" data-estado="${id}"><span class="ob-glifo"></span><span>${texto}</span></span>`;
  const PENDIENTE = pinta("pendiente", "Pendiente");
  const APROBADO = pinta("completado", "Aprobado");

  let w = null; // la ventana del marco
  let d = null;
  let E = null; // su motor
  let reloj = null;
  let dirige = false; // manda la película: el foco no se mueve de donde está la persona
  let corriendo = false;

  /* --- La pantalla de adentro --------------------------------------------------------------- */
  const columnas = () =>
    D.MEDIOS.map((m) => {
      const suyos = pedidos.filter((p) => p.medio === m);
      return `<section class="ob-columna" data-columna="${m}"><header class="ob-columna__cabeza"><h2 class="ob-columna__titulo">${m}</h2><span class="ob-columna__cuenta">${suyos.length}</span></header><ul class="ob-columna__lista" data-vacio="Nada por aquí">${suyos
        .map((p) => `<li class="ob-ficha-kanban" data-id="${p.id}" tabindex="0"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">${p.id}</span></p><p class="ob-ficha-kanban__titulo">${p.cliente}</p></li>`)
        .join("")}</ul></section>`;
    }).join("");
  const cuerpo = () => `
    <section class="cat-mov-cuenta">
      <p class="cat-mov-cuenta__nombre">En marcha</p>
      <div class="ob-cifra__valor"><span class="ob-cifra__prefijo">USD</span><span class="ob-cifra__numero" id="total" data-ob-cifra="${antes}">${formatear(antes, 0)}</span></div>
      <div class="cat-mov-cuenta__pie"><p id="faltan">${PENDIENTE}</p><button type="button" class="ob-boton ob-boton--secundario" id="todos"></button></div>
    </section>
    <section class="cat-mov-trabajo">
      <div class="cat-mov-trabajo__barra">
        <div class="ob-segmentado" role="radiogroup" aria-label="Vista" data-ob-segmentado id="vista">
          <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="true" data-valor="lista">Lista</button>
          <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="false" data-valor="tablero">Tablero</button>
        </div>
        <button type="button" class="ob-boton ob-boton--primario" id="exportar">${ic("exportar")}Exportar</button>
      </div>
      <div class="ob-tabla-marco" data-ob-tabla data-seleccionable id="lista"><div class="ob-tabla-desplazable"><table class="ob-tabla" aria-label="Pedidos por aprobar">
        <colgroup><col style="width: 108px"><col><col data-ancho><col style="width: 104px" data-ancho><col style="width: 132px"></colgroup>
        <thead><tr><th scope="col">Pedido</th><th scope="col">Cliente</th><th scope="col" data-ancho>Producto</th><th scope="col" data-ancho data-alineacion="derecha">Valor USD</th><th scope="col">Estado</th></tr></thead>
        <tbody>${pedidos
          .map((p) => `<tr data-fila data-id="${p.id}"><td data-codigo>${p.id}</td><td>${p.cliente}</td><td data-ancho data-tono="secundario">${p.producto}</td><td data-ancho data-alineacion="derecha">${formatear(p.valor, 0)}</td><td>${PENDIENTE}</td></tr>`)
          .join("")}</tbody></table></div></div>
      <div class="ob-tablero" id="tablero" data-ob-tablero data-lleno aria-label="Pedidos por medio de transporte" hidden>${columnas()}</div>
    </section>
    <div class="ob-dialogo cat-mov-ventana" id="ventana" hidden>
      <div class="ob-dialogo__encabezado"><h2 class="ob-dialogo__titulo"></h2><p class="ob-dialogo__descripcion"></p></div>
      <div class="ob-dialogo__cuerpo"><div class="cat-mov-ventana__estado">${PENDIENTE}</div></div>
      <div class="ob-dialogo__pie"><span class="ob-dialogo__nota"></span><div class="ob-dialogo__pie-acciones"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar>Cerrar</button><button type="button" class="ob-boton ob-boton--primario" id="aprobar">Aprobar</button></div></div>
    </div>`;
  const dirigir = (si) => {
    dirige = si;
    // Mientras se enseña sola, un lector de pantalla no la va contando: para eso está la frase de abajo
    if (si) marco.setAttribute("aria-hidden", "true");
    else marco.removeAttribute("aria-hidden");
  };
  /** El tema, la marca y el movimiento reducido del catálogo valen también adentro. */
  const copiar = () => {
    const h = d.documentElement;
    ["data-theme", "data-marca", "style"].forEach((a) => (raiz.hasAttribute(a) ? h.setAttribute(a, raiz.getAttribute(a)) : h.removeAttribute(a)));
    h.setAttribute("data-movimiento", quieto() && !dirige ? "reducido" : "pleno");
  };
  const montar = () =>
    new Promise((listo) => {
      marco.__alNacer = (ventana) => {
        w = ventana;
        d = w.document;
        reloj = relojPropio(w);
        const enfocar = w.HTMLElement.prototype.focus;
        w.HTMLElement.prototype.focus = function (op) {
          if (!dirige) enfocar.call(this, op);
        };
        // Quién va sin movimiento lo dice copiar(): la huella lo necesita aunque el sistema pida menos
        const consultar = w.matchMedia.bind(w);
        w.matchMedia = (q) => (/reduced-motion/.test(q) ? { matches: false, addEventListener() {} } : consultar(q));
        w.Obsidiana = { config: { paleta: false } };
        copiar();
      };
      marco.addEventListener("load", () => {
        if (!w?.Obsidiana.version) return;
        E = w.Obsidiana;
        listo();
      });
      const hojas = $$('link[rel="stylesheet"]').map((l) => `<link rel="stylesheet" href="${l.href}">`).join("");
      marco.srcdoc = `<!doctype html><html lang="es" class="cat-mov-pantalla" data-efectos="ligeros"><head><meta charset="utf-8">${hojas}<script>frameElement.__alNacer(window)</script><script src="${$('script[src$="obsidiana.js"]').src}"></script></head><body>${cuerpo()}</body></html>`;
    });

  /* --- Lo que se puede hacer en ella: igual a mano que en la película ------------------------- */
  const en = (sel) => $(sel, d);
  const filas = () => $$("#lista tr[data-fila]", d);
  const fila = (id) => en(`#lista tr[data-id="${id}"]`);
  const estadoDe = (el) => $(".ob-estado", el);
  const pausa = (ms) => new Promise((r) => w.setTimeout(r, ms));
  const aprobada = (f) => estadoDe(f).dataset.estado === "completado";
  const aprobar = (f) => E.estado(estadoDe(f), "completado", "Aprobado");
  let abierta = null; // la fila de la ventana
  let proceso = null;
  function abrir(f) {
    const p = pedidos.find((x) => x.id === f.dataset.id);
    const v = en("#ventana");
    abierta = f;
    $(".ob-dialogo__titulo", v).textContent = p.cliente;
    $(".ob-dialogo__descripcion", v).innerHTML = `<span class="ob-codigo">${p.id}</span> · ${p.producto}, ${p.cantidad} u · entrega ${p.entrega.slice(0, 6)}`;
    $(".ob-dialogo__nota", v).textContent = `USD ${formatear(p.valor, 0)}`;
    $(".cat-mov-ventana__estado", v).innerHTML = aprobada(f) ? APROBADO : PENDIENTE;
    Object.assign(en("#aprobar"), { hidden: aprobada(f), disabled: false });
    E.modal.abrir(v, { disparador: f, origen: f });
  }
  const cerrar = () => E.modal.cerrar(en("#ventana"), true);
  const devolver = (f) => E.estado(estadoDe(f), "pendiente", "Pendiente");
  let faltan = 0; // los que quedan por aprobar, según lo último que se contó
  /** Lo dicen la línea de la izquierda y su botón. */
  function contar() {
    faltan = filas().filter((f) => !aprobada(f)).length;
    E.estado(estadoDe(en("#faltan")), ...(faltan ? ["pendiente", `${faltan} por aprobar`] : ["completado", "Todo aprobado"]));
    en("#todos").textContent = faltan > 1 ? `Aprobar los ${faltan}` : faltan ? "Aprobar el que falta" : "Deshacer";
  }
  const sumar = () => E.cifra(en("#total"), antes + pedidos.reduce((s, p) => s + (aprobada(fila(p.id)) ? p.valor : 0), 0));
  /** En la ventana, el estado pasa por el guion; al volver a la fila, ella también. */
  async function aprobarAbierta() {
    en("#aprobar").disabled = true;
    E.estado(estadoDe(en("#ventana")), "completado", "Aprobado");
    await pausa(620);
    cerrar();
    await pausa(200);
    aprobar(abierta);
    contar();
  }
  /** Con cinco filas, los 14 ms que la onda lleva entre una y otra no se alcanzan a ver: aquí se le da más aire. */
  async function onda(desde, alPasar = aprobar) {
    const lista = filas();
    const centro = Math.max(0, lista.indexOf(desde));
    lista.forEach((f, i) => (alPasar !== aprobar || !aprobada(f)) && w.setTimeout(() => E.tabla.onda("lista", [f], alPasar, f), Math.abs(i - centro) * 70));
    await pausa(420);
    contar();
  }
  function verComo(vista) {
    const [sale, entra] = vista === "tablero" ? ["#lista", "#tablero"] : ["#tablero", "#lista"];
    if (en(entra).hidden) E.movimiento.mudar(en(sale), en(entra), () => ((en(sale).hidden = true), (en(entra).hidden = false)));
  }
  async function exportarPedidos() {
    proceso?.cerrar();
    const p = (proceso = E.proceso({ titulo: `Exportando ${todos.length} pedidos`, desde: en("#exportar"), pasos: ["Reunir los datos", "Armar el archivo"] }));
    await pausa(640);
    p.avanzar();
    await pausa(260);
    p.listo("Pedidos.xlsx está listo");
  }

  /* --- Las siete formas ----------------------------------------------------------------------- */
  /** La luz va delante: lleva la mirada a lo que está por moverse. */
  const alumbrar = (el) => {
    const r = el.getBoundingClientRect();
    if (corriendo) E.luz.llevar(r.left + r.width / 2, r.top + r.height / 2);
  };
  async function tocar(el) {
    alumbrar(el);
    if (el.matches("tr")) el.setAttribute("data-seleccionada", "");
    await pausa(120);
    if (el.matches("button")) el.animate([{ translate: "0 1px" }, { translate: "0 1px", offset: 0.5 }, { translate: "0 0" }], { duration: 160, easing: "ease-out" });
  }
  /*
   * antes     cómo está la pantalla al empezar
   * pasa      lo que ocurre, con las mismas funciones que a mano
   * sola      cuánto corre cuando se pide solo ella, en ms: se queda ahí, sin la vuelta que da en la película
   * fotos     cuándo se retrata el camino: [desde, cada cuánto, cuántas veces]
   * retrato   qué se dibuja en cada una de esas fotos
   * donde     dentro de qué pieza va el dibujo, si no es encima de toda la pantalla
   * instante  si su huella no es el final sino un momento de la mitad
   */
  const HECHO = { aprobados: todos, sumado: true };
  const FORMAS = {
    nacer: {
      antes: {},
      sola: 1000,
      fotos: [120, 46, 5],
      retrato: (k) => contorno(k ? en("#ventana") : fila(medio)), // sale de la fila entera
      async pasa() {
        await tocar(fila(medio));
        abrir(fila(medio));
      }
    },
    guion: {
      antes: { ventana: true },
      sola: 700,
      fotos: [120, 58, 6],
      retrato: () => fotograma(en("#ventana .ob-estado")),
      donde: ".cat-mov-ventana__estado",
      async pasa() {
        await tocar(en("#aprobar"));
        await aprobarAbierta();
      }
    },
    onda: {
      antes: { aprobados: [medio] },
      sola: 850,
      instante: 330,
      pasa() {
        alumbrar(fila(medio));
        onda(fila(medio));
      }
    },
    rodar: {
      antes: { aprobados: todos },
      sola: 850,
      pasa() {
        alumbrar(en("#total"));
        sumar();
      }
    },
    deslizar: {
      antes: HECHO,
      sola: 600,
      fotos: [120, 40, 4],
      retrato: () => contorno(en("#vista .ob-segmentado__indicador")),
      async pasa() {
        await tocar(en("#vista"));
        E.segmentado.elegir(en("#vista"), "tablero");
      }
    },
    mudar: {
      antes: { ...HECHO, vista: "tablero" },
      sola: 1000,
      fotos: [0, 60, 5],
      retrato: () => contorno(en(`.ob-viajero[data-clave="${todos.at(-1)}"]`)),
      donde: "#tablero", // el camino pasa por debajo de las fichas
      async pasa() {
        verComo("tablero");
        await pausa(1050);
        if (!dirige) return; // alguien ya la está usando: se queda en el tablero
        E.segmentado.elegir(en("#vista"), "lista");
        await pausa(120);
        verComo("lista");
      }
    },
    desprender: {
      antes: HECHO,
      sola: 1450,
      fotos: [120, 88, 7],
      retrato: () => contorno(en(".ob-proceso")),
      async pasa() {
        await tocar(en("#exportar"));
        await exportarPedidos();
      }
    }
  };
  const ORDEN = Object.keys(FORMAS);
  const tramoDe = (id) => tramos.find((b) => b.dataset.tramo === id);
  const duraDe = (id) => Number(tramoDe(id).style.getPropertyValue("--dura"));

  let movidas = false; // alguien cambió fichas de columna a mano
  /** Deja la pantalla como tiene que estar justo antes de una forma. */
  async function preparar({ aprobados = [], ventana = false, sumado = false, vista = "lista" }) {
    dirigir(true);
    copiar();
    $$(".cat-mov-huellas", d).forEach((x) => x.remove());
    await reloj.avanzar(); // lo que quedó a medias, hasta su final
    if (!en("#ventana").hidden) cerrar();
    proceso?.cerrar();
    await reloj.avanzar();
    filas().forEach((f) => {
      estadoDe(f).outerHTML = aprobados.includes(f.dataset.id) ? APROBADO : PENDIENTE;
      f.toggleAttribute("data-seleccionada", f.dataset.id === medio && (ventana || aprobados.length > 0));
    });
    E.cifra(en("#total"), sumado ? despues : antes);
    contar();
    if (movidas) en("#tablero").innerHTML = columnas();
    movidas = false;
    en("#lista").hidden = false;
    en("#tablero").hidden = true;
    E.segmentado.elegir(en("#vista"), vista);
    if (ventana) abrir(fila(medio));
    await reloj.avanzar();
  }

  /* --- A mano: la pantalla en un momento exacto de una forma ----------------------------------- */
  let aqui = { id: "", ms: 0 }; // dónde está parada
  async function ir(id, ms) {
    if (aqui.id !== id || !(await reloj.avanzar(ms - aqui.ms))) {
      await preparar(FORMAS[id].antes);
      FORMAS[id].pasa();
      await reloj.avanzar(ms);
    }
    aqui = { id, ms };
  }

  /* --- La huella ------------------------------------------------------------------------------ */
  /*
   * Una cronofoto: el movimiento se hace de verdad, con el tiempo a mano, y cada tantos milisegundos se
   * retrata la pieza. Quedan la silueta de donde salió, los contornos del camino y ella en su sitio.
   */
  function contorno(el) {
    const r = el.getBoundingClientRect();
    const cs = w.getComputedStyle(el);
    // Lo que nace se ve por un recorte: ese es su borde, no el de la caja
    const [, corte, redondo] = /^inset\(([^r)]*)(?:round ([\d.]+))?/.exec(cs.clipPath) || [, "", ""];
    const [a = 0, b = a, c = a, e = b] = corte.trim().split(/\s+/).filter(Boolean).map((v) => Math.max(0, parseFloat(v)));
    const i = d.createElement("i");
    Object.assign(i.style, { left: `${r.left + e}px`, top: `${r.top + a}px`, width: `${r.width - e - b}px`, height: `${r.height - a - c}px`, borderRadius: `${Math.min(parseFloat(redondo) || parseFloat(cs.borderTopLeftRadius) || 6, 18)}px` });
    return i;
  }
  /** Lo que cambia sin moverse de su sitio se retrata aparte, un cuadro al lado del otro. */
  function fotograma(el) {
    const cuadro = d.createElement("i");
    cuadro.append(
      ...$$(".ob-glifo", el).map((g) => {
        const cs = w.getComputedStyle(g);
        const copia = d.createElement("span");
        copia.className = "ob-glifo";
        copia.setAttribute("data-forma", "");
        copia.style.cssText = `transform: ${cs.transform}; opacity: ${cs.opacity}; color: ${cs.color}`;
        copia.style.setProperty("--ob-forma", cs.getPropertyValue("--ob-forma"));
        return copia;
      })
    );
    return cuadro;
  }
  /** Los dígitos que ya pasaron: arriba los de una columna que sube, abajo los de una que baja. */
  function rastro() {
    const [de, a] = [antes, despues].map((v) => formatear(v, 0).replace(/\D/g, "").padStart(9));
    const digitos = $$("#total .ob-rodillo__digito", d);
    return digitos.flatMap((el, i) => {
      const [x, y] = [de, a].map((v) => Number(v.at(i - digitos.length)));
      const r = el.getBoundingClientRect();
      const lado = Math.sign(x - y);
      if (!lado) return [];
      return [1, 2].slice(0, lado > 0 ? x - y : 1).map((k) => {
        const b = d.createElement("b");
        b.textContent = y + lado * k;
        b.dataset.lado = lado > 0 ? "abajo" : "arriba";
        Object.assign(b.style, { left: `${r.left}px`, top: `${r.top + lado * k * r.height}px`, width: `${r.width}px`, opacity: 1 / k ** 2 });
        return b;
      });
    });
  }
  /** Deja la pantalla en un momento de esa forma, con el camino dibujado. */
  async function huella(id, momento) {
    const { fotos: [desde, cada, cuantas] = [0, 0, 0], retrato, donde = "body" } = FORMAS[id];
    const capa = d.createElement("div");
    capa.className = "cat-mov-huellas";
    capa.dataset.de = id;
    capa.toggleAttribute("data-quieta", quieto());
    capa.setAttribute("aria-hidden", "true");
    for (let k = 0; k < cuantas; k++) {
      await ir(id, desde + k * cada + 0.5);
      const i = retrato(k);
      i.style.setProperty("--k", k / cuantas);
      capa.append(i);
    }
    // Los dígitos que pasan solo existen mientras la cifra rueda
    if (id === "rodar") {
      await ir(id, 300);
      capa.append(...rastro());
    }
    await ir(id, momento);
    if (momento !== FORMAS[id].instante) {
      reloj.rematar(); // en reposo no queda nada a medio camino
      aqui.id = "reposo";
    }
    en(donde).append(capa);
    capa.addEventListener("animationend", (e) => e.target === capa && capa.remove());
  }

  /* --- El cabezal: el guion recorre la tira y deja encendido lo que ya pasó -------------------- */
  const cabezal = $(".cat-mov__cabezal", caja);
  const avance = $(".cat-mov__avance", caja);
  let viaje = [];
  /** Dónde cae un momento en el labio de la bandeja, de 0 a 1: el labio empieza y acaba donde las esquinas. */
  const lugar = (id, ms) => {
    const b = tramoDe(id);
    return Math.min(1, Math.max(0, (b.offsetLeft + (b.offsetWidth * ms) / duraDe(id) - avance.offsetLeft - avance.offsetParent.offsetLeft) / avance.offsetWidth));
  };
  /** Va de `x1` a `x2` (de 0 a 1 en la tira) en `ms`, con lo encendido desde `x0`. */
  function llevarCabezal(x0, x1, x2 = x1, ms = 0) {
    viaje.forEach((a) => a.cancel());
    const [luz, guion] = [(x) => `translateX(${x0 * 100}%) scaleX(${Math.max(0, x - x0)})`, (x) => `translateX(${x * 100}%)`];
    avance.style.transform = luz(x2);
    cabezal.style.transform = guion(x2);
    viaje = ms ? [avance.animate([{ transform: luz(x1) }, { transform: luz(x2) }], ms), cabezal.animate([{ transform: guion(x1) }, { transform: guion(x2) }], ms)] : [];
    viaje.forEach((a) => (a.playbackRate = ritmo));
  }
  const fraseDe = ({ dataset }) => (w.matchMedia("(max-width: 640px)").matches && dataset.fraseCelular) || dataset.frase;
  const elegir = (id) => {
    const b = tramoDe(id);
    tramos.forEach((x) => (x === b ? x.setAttribute("aria-current", "step") : x.removeAttribute("aria-current")));
    frase.firstChild.textContent = `${b.textContent}. `;
    frase.lastChild.textContent = fraseDe(b);
  };

  /* --- La película --------------------------------------------------------------------------- */
  let ritmo = 1;
  let vez = 0; // cada orden nueva anula la anterior
  let ultima = "desprender"; // la que queda a la vista en reposo
  let entera = true; // corrió la película o solo un tramo
  const mandar = (estado) => {
    marcha.dataset.marcha = estado;
    $("span", marcha).textContent = { quieta: "Repetir", corre: "Pausa", pausa: "Seguir" }[estado];
    $("svg", marcha).outerHTML = ic(estado === "corre" ? "pausa" : "reproducir");
  };
  /** Quieta en su última forma, con la huella puesta y el tiempo detenido. */
  async function reposar(momento = FORMAS[ultima].sola) {
    vez++;
    corriendo = false;
    await huella(ultima, momento);
    dirigir(false);
    elegir(ultima);
    llevarCabezal(entera ? 0 : lugar(ultima, 0), lugar(ultima, duraDe(ultima)));
    mandar("quieta");
  }
  async function correr(ids) {
    const mia = ++vez;
    ultima = ids.at(-1);
    entera = ids.length > 1;
    if (quieto()) return reposar(FORMAS[ultima].instante);
    corriendo = true;
    aqui.id = "";
    mandar("corre");
    elegir(ids[0]);
    await preparar(FORMAS[ids[0]].antes);
    reloj.fijar(ritmo);
    llevarCabezal(lugar(ids[0], 0), lugar(ids[0], 0));
    if (entera) {
      alumbrar(fila(medio));
      await pausa(260);
    }
    for (const id of ids) {
      if (mia !== vez) return;
      const dura = entera ? duraDe(id) : FORMAS[id].sola;
      elegir(id);
      llevarCabezal(lugar(ids[0], 0), lugar(id, 0), lugar(id, duraDe(id)), dura);
      const fin = pausa(dura);
      FORMAS[id].pasa();
      await fin;
    }
    if (mia !== vez) return;
    E.luz.apagar();
    reposar();
  }
  const pausar = (si) => {
    reloj.fijar(si ? 0 : ritmo);
    viaje.forEach((a) => (si ? a.pause() : a.play()));
    mandar(si ? "pausa" : "corre");
  };
  /** La persona toca la pantalla: desde ahí manda ella, al ritmo que haya. Da false si ya mandaba. */
  function soltar() {
    if (!corriendo && !aqui.id) return false;
    vez++;
    corriendo = false;
    aqui.id = "";
    dirigir(false);
    copiar();
    $$(".cat-mov-huellas", d).forEach((x) => x.remove());
    viaje.forEach((a) => a.pause());
    mandar("quieta");
    reloj.fijar(ritmo);
    return true;
  }

  /* --- Con la mano: al pasar por los tramos, la pantalla va y vuelve ----------------------------- */
  let mano = null; // { x: a dónde apunta, va: por dónde va, antes: el último cuadro, cuadro }
  async function seguirMano(ahora) {
    const m = mano;
    // Va detrás de la mano, con un poco de peso: igual a 60 que a 144 Hz
    m.va += (m.x - m.va) * (1 - Math.exp(-Math.min(64, ahora - (m.antes || ahora - 16)) / 70));
    m.antes = ahora;
    const quieta = Math.abs(m.x - m.va) < 0.4;
    if (quieta) m.va = m.x;
    const b = tramos.find((x) => m.va < x.offsetLeft + x.offsetWidth) || tramos.at(-1);
    const id = b.dataset.tramo;
    const ms = (Math.max(0, m.va - b.offsetLeft) / b.offsetWidth) * duraDe(id);
    if (!b.hasAttribute("aria-current")) elegir(id);
    llevarCabezal(lugar(id, 0), lugar(id, ms));
    await ir(id, ms);
    m.cuadro = quieta ? 0 : requestAnimationFrame(seguirMano);
    if (quieta) m.antes = 0;
  }
  function retirarMano() {
    cancelAnimationFrame(mano?.cuadro);
    mano = null;
  }
  tira.addEventListener("pointermove", (e) => {
    if (corriendo || quieto() || !E) return;
    const x = e.clientX - tira.getBoundingClientRect().left;
    mano ??= { va: x, antes: 0, cuadro: 0 };
    mano.x = x;
    mano.cuadro ||= requestAnimationFrame(seguirMano);
  });
  tira.addEventListener("pointerleave", () => {
    if (!mano) return;
    retirarMano();
    reposar();
  });

  /* --- Los mandos ----------------------------------------------------------------------------- */
  const pedir = (ids) => {
    if (!E) return;
    retirarMano();
    correr(ids);
  };
  tramos.forEach((b) => {
    const asomar = () => {
      if (corriendo || !E) return;
      ultima = b.dataset.tramo;
      entera = false;
      reposar(FORMAS[ultima].instante);
    };
    b.addEventListener("click", () => {
      if (E) O.anunciar(`${b.textContent}. ${fraseDe(b)}`);
      pedir([b.dataset.tramo]);
    });
    // Con el teclado, o sin movimiento, cada tramo enseña su huella antes de pulsarlo
    b.addEventListener("focus", () => b.matches(":focus-visible") && asomar());
    b.addEventListener("pointerenter", () => quieto() && asomar());
  });
  marcha.addEventListener("click", () => (corriendo ? pausar(marcha.dataset.marcha === "corre") : pedir(ORDEN)));
  $("[data-mov-velocidad]", caja).addEventListener("ob:cambio", (e) => {
    ritmo = Number(e.detail.valor);
    viaje.forEach((a) => (a.playbackRate = ritmo));
    if (corriendo ? marcha.dataset.marcha === "corre" : !aqui.id) reloj?.fijar(ritmo);
    else if (!corriendo) pedir([ultima]); // elegir otra velocidad es para verlo así
  });

  // Cargar otra pantalla ocupa al navegador un momento: primero se deja entrar a la página
  espera(quieto() ? 0 : 280).then(montar).then(() => {
    caja.__catMovimiento = { correr, huella, ir, reposar, FORMAS, adentro: w }; // para las pruebas
    d.addEventListener("pointerdown", soltar, true);
    // Quien llega con Tab entra a la lista: una ventana que no abrió le retendría el foco
    d.addEventListener("focusin", () => soltar() && !en("#ventana").hidden && cerrar(), true);
    marco.addEventListener("pointerenter", () => O.luz.apagar()); // la luz pasa a la de adentro
    en("#lista").addEventListener("ob:abrir", (e) => abrir(e.detail.fila));
    en("#vista").addEventListener("ob:cambio", (e) => !dirige && verComo(e.detail.valor));
    en("#tablero").addEventListener("ob:mover", () => (movidas = true));
    en("#aprobar").addEventListener("click", async () => (await aprobarAbierta(), sumar()));
    en("#todos").addEventListener("click", async () => {
      await onda(abierta || filas().at(-1), faltan ? aprobar : devolver);
      sumar();
    });
    en("#exportar").addEventListener("click", exportarPedidos);
    // Ctrl K, Ctrl B y «?» son del catálogo, también con el foco adentro
    w.addEventListener(
      "keydown",
      (e) => {
        if (!(e.ctrlKey || e.metaKey || e.key === "?")) return;
        e.stopImmediatePropagation();
        const { key, code, ctrlKey, metaKey, shiftKey, altKey } = e;
        if (!doc.body.dispatchEvent(new KeyboardEvent("keydown", { key, code, ctrlKey, metaKey, shiftKey, altKey, bubbles: true, cancelable: true }))) e.preventDefault();
      },
      true
    );

    // El tema, la marca, el movimiento reducido o el tamaño cambiaron: la huella se saca otra vez
    let firma = "";
    const ponerAlDia = () => {
      if (!marco.clientWidth) return;
      const nueva = [raiz.dataset.theme, raiz.dataset.marca, raiz.getAttribute("style"), quieto(), marco.clientWidth, marco.clientHeight].join("|");
      if (nueva === firma) return;
      firma = nueva;
      copiar();
      caja.toggleAttribute("data-quieto", quieto());
      // El sitio manda la densidad: la lista llena el escenario igual en un portátil que en un monitor
      d.documentElement.dataset.densidad = marco.clientHeight < 340 || marco.clientWidth < 641 ? "compacta" : marco.clientHeight < 416 ? "normal" : "amplia";
      if (corriendo ? quieto() : aqui.id && !mano) {
        aqui.id = "";
        reposar();
      }
    };
    new MutationObserver(ponerAlDia).observe(raiz, { attributes: true, attributeFilter: ["data-theme", "data-marca", "data-movimiento", "style"] });
    new ResizeObserver(ponerAlDia).observe(marco);
    ponerAlDia();
    contar();
    marco.setAttribute("data-listo", "");

    // Corre una vez, la primera que se ve. Al salir de la página o de la pestaña se detiene
    let vista = false;
    let arranque = 0;
    let dormida = false;
    new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || vista) return;
        vista = true;
        arranque = setTimeout(() => (quieto() ? ((ultima = "nacer"), (entera = false), reposar()) : correr(ORDEN)), 200);
      },
      { threshold: 0.6 }
    ).observe(marco);
    doc.addEventListener("ob:vista", (e) => {
      if (e.detail.vista.contains(caja)) return ponerAlDia();
      clearTimeout(arranque);
      if (corriendo || !aqui.id) vista = false; // no la terminó de ver: al volver, empieza de nuevo
      retirarMano();
      vez++;
      corriendo = false;
      reloj.fijar(0);
      viaje.forEach((a) => a.cancel());
    });
    doc.addEventListener("visibilitychange", () => {
      if (doc.hidden ? !corriendo || marcha.dataset.marcha !== "corre" : !dormida) return;
      dormida = doc.hidden;
      pausar(dormida);
    });
  });
}

function curvas(caja) {
  const LISTA = [
    ["--curva", "Entrar", "Menús, ventanas, vistas", "--t-ventana"],
    ["--curva-resorte", "Viajar", "Lo que se desliza de un sitio a otro", "--t-resorte"],
    ["--curva-morfo", "Transformarse", "Una pieza que se vuelve otra", "--t-morfo"],
    ["--curva-suave", "Cambiar", "Color, brillo, sombra", "--t-hover"]
  ];
  caja.innerHTML = LISTA.map(
    ([c, n, u, t]) =>
      `<button type="button" class="cat-curva" data-c="${c}" data-t="${t}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="cat-curva__base" d="M0 100H100M0 0H100"/><path/></svg><span class="cat-curva__pista"><i></i></span><b>${n}</b><small>${u}</small><small class="ob-codigo">${c} · ${parseFloat(estilo(raiz, t))} ms</small></button>`
  ).join("");
  const correr = (b) => {
    const i = $("i", b);
    const fin = `translateX(${i.parentNode.clientWidth - i.offsetWidth - 4}px)`;
    const [desde, hasta] = i.style.transform ? [fin, "none"] : ["none", fin];
    i.style.transform = hasta === "none" ? "" : hasta;
    if (!quieto()) i.animate([{ transform: desde }, { transform: hasta }], { duration: Math.max(420, parseFloat(estilo(raiz, b.dataset.t)) * 1.6), easing: estilo(raiz, b.dataset.c) });
  };
  $$(".cat-curva", caja).forEach((b) => {
    // La forma se mide del propio navegador: siempre es la curva real del token
    const i = $("i", b);
    const prueba = i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, easing: estilo(raiz, b.dataset.c), fill: "both" });
    prueba.pause();
    const puntos = Array.from({ length: 61 }, (_, k) => {
      prueba.currentTime = (k / 60) * 999.9;
      return `${(k / 60) * 100} ${100 - getComputedStyle(i).opacity * 100}`;
    });
    prueba.cancel();
    b.querySelector("path:last-child").setAttribute("d", `M${puntos.join("L")}`);
    b.addEventListener("click", () => correr(b));
    b.addEventListener("pointerenter", () => correr(b));
  });
  // Al llegar a ellas corren las cuatro a la vez: así se ve en qué se distinguen
  const ojo = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      ojo.disconnect();
      $$(".cat-curva", caja).forEach(correr);
    },
    { threshold: 1 }
  );
  ojo.observe(caja);
}
