/* ========================================================================================== */
/* Cifras: ruedan al cambiar y, al llegar, vuelven a ser texto                                    */
/* ========================================================================================== */
/*
 * Cada dígito es una cinta que va del de antes al nuevo: si la cifra sube, sube; si baja, baja. Las cintas
 * solo existen mientras rueda. Quieta es un texto corriente: se lee, se copia, cambia de tamaño y no gasta.
 *
 *   data-ob-cifra="18"               rueda una vez, al verse, y después cada vez que cambia
 *   data-decimales="1"               sin él, los que trae escritos: «4,5» pide uno
 *   data-recordar="panel.abiertos"   sale de la última que viste y dice cuánto cambió: «+3 desde ayer»
 *   data-bueno="baja"                hacia dónde es buena noticia; sin él, lo que cambió va sin color
 */
const CLAVE_CIFRA = "obsidiana:cifra:";
const DIAS_LARGOS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
/** Cuándo la viste: «desde las 9:40», «desde ayer», «desde el lunes», «desde el 3 dic». */
function desdeCuando(ms) {
  const d = deDate(new Date(ms));
  const dias = diasEntre(d, deDate(new Date())); // la hora guardada es la del equipo: se compara con el equipo, no con el «hoy» fijo
  const hora = new Date(ms).toLocaleTimeString(LOCALE, { hour: "numeric", minute: "2-digit" });
  if (dias < 1) return `desde ${/^1\D/.test(hora) ? "la" : "las"} ${hora}`;
  return dias === 1 ? "desde ayer" : dias < 7 ? `desde el ${DIAS_LARGOS[diaSemana(d)]}` : `desde el ${d.d} ${mesCorto(d.m)}`;
}
/** Lo último que viste de cada cuenta antes de abrir la página. Dura lo que ella: irse a otra pantalla no lo borra. */
const recuerdos = new Map();
const enDiez = (n) => ((n % 10) + 10) % 10;
/**
 * Entra lo que se ve al abrir. A lo que quedó más abajo se le pasa el turno y aparece ya puesto: así una
 * página larga no lo mueve todo a la vez y, al bajar, nada compite con el desplazamiento.
 */
function pasarTurno(el, yaPuesto) {
  const ojo = new ResizeObserver(([{ contentRect }]) => {
    if (!contentRect.width) return; // en una vista cerrada todavía no es su turno
    ojo.disconnect();
    setTimeout(yaPuesto, 300);
  });
  ojo.observe(el);
}

function iniciarCifra(el) {
  let hondo = (el.textContent.trim().match(/,(\d{1,2})$/) || ["", ""])[1].length;
  const ahondar = (v) => (hondo = Math.max(hondo, (String(Math.round(Math.abs(v || 0) * 100) / 100).split(".")[1] || "").length));
  const decimales = () => Number(el.getAttribute("data-decimales") ?? hondo);
  const vacia = (v) => v == null || !isFinite(v);
  const decir = (v) => (vacia(v) ? "—" : formatear(v, decimales()));
  const crece = (antes) => Math.abs(actual) > Math.abs(antes); // los dígitos no llevan signo
  let actual = null;
  let vista = false;
  let cintas = []; // mientras rueda, de derecha a izquierda: { de, a, viaje }

  const quieta = () => {
    cintas = [];
    if (vacia(actual)) el.innerHTML = '<span class="ob-cifra__vacio">—</span>';
    else el.textContent = decir(actual);
  };
  /** Por qué dígito va cada cinta, de derecha a izquierda, con decimales si está a mitad de camino. */
  const porDonde = (valor) =>
    cintas.length
      ? cintas.map(({ de, a, viaje }) => de + (a - de) * (viaje?.effect.getComputedTiming().progress ?? 1))
      : decir(valor).replace(/\D/g, "").split("").reverse().map(Number);
  const rodar = (antes, sube) => {
    const viaje = { duration: tiempo("--t-cifra", 700), easing: curva("--curva"), fill: "both" };
    const texto = decir(actual);
    const nuevas = [];
    const total = texto.replace(/\D/g, "").length;
    let puesto = total;
    const html = Array.from(texto, (ch) => {
      // Un punto que no estaba entra con el dígito que lo trae, no antes
      if (!/\d/.test(ch)) return `<span${puesto < total && antes[puesto] == null ? ' class="ob-rodillo__signo"' : ""}>${ch}</span>`;
      const d = Number(ch);
      const nace = antes[--puesto] == null; // un dígito que no estaba entra desde el vacío
      const de = nace ? d - (sube ? 1 : -1) : antes[puesto];
      const cerca = sube ? Math.ceil(de - 1e-3) : Math.floor(de + 1e-3);
      const a = sube ? cerca + enDiez(d - cerca) : cerca - enDiez(cerca - d);
      nuevas[puesto] = { de, a };
      if (de === a) return `<span>${ch}</span>`;
      const primero = Math.floor(Math.min(de, a));
      const renglones = Array.from({ length: Math.ceil(Math.max(de, a)) - primero + 1 }, (_, i) => (nace && primero + i === de ? " " : enDiez(primero + i)));
      nuevas[puesto].en = (p) => ({ transform: `translateY(${((primero - p) / renglones.length) * 100}%)` });
      return `<span class="ob-rodillo__digito"><span class="ob-rodillo__sombra">${ch}</span><span class="ob-rodillo__cinta" data-puesto="${puesto}">${renglones.join("\n")}</span></span>`;
    });
    el.innerHTML = `<span class="ob-solo-lector">${texto}</span><span class="ob-rodillo" aria-hidden="true">${html.join("")}</span>`;
    cintas = nuevas;
    // Se asientan de izquierda a derecha: primero lo que más pesa
    $$("[data-puesto]", el).forEach((cinta, i) => {
      const c = nuevas[cinta.getAttribute("data-puesto")];
      c.viaje = animar(cinta, [c.en(c.de), c.en(c.a)], { ...viaje, delay: i * 30 });
    });
    Promise.all(nuevas.map((c) => c.viaje?.finished)).then(() => cintas === nuevas && quieta(), () => {});
  };
  /** Al estrenarse da unas vueltas: las unidades, más que los miles. */
  const entrar = () => {
    const digitos = Array.from(decir(actual).replace(/\D/g, ""), Number);
    rodar(digitos.map((d, i) => d - Math.min(9, 3 + i * 2)).reverse(), true);
  };
  /** Compara con la última vez que viste esta cuenta, lo dice en el contexto y guarda la de ahora. */
  const recordar = () => {
    const clave = el.getAttribute("data-recordar");
    if (!clave || vacia(actual)) return null;
    if (!recuerdos.has(clave)) {
      let guardado = null;
      try {
        guardado = JSON.parse(almacen.leer(CLAVE_CIFRA + clave));
      } catch {
        /* lo guardado no se entiende: es como si no la hubieras visto */
      }
      recuerdos.set(clave, guardado);
    }
    almacen.guardar(CLAVE_CIFRA + clave, JSON.stringify({ v: actual, t: Date.now() }));
    const antes = recuerdos.get(clave);
    const contexto = $(".ob-cifra__contexto", el.closest(".ob-cifra") || el);
    if (contexto) $("[data-ob-cambio]", contexto)?.remove();
    if (!antes || !contexto || antes.v === actual) return antes;
    const cambio = actual - antes.v;
    const bueno = el.getAttribute("data-bueno");
    const tonoDe = bueno ? ` data-tono="${cambio > 0 === (bueno === "sube") ? "verde" : "rojo"}"` : "";
    const sigue = contexto.textContent.trim() ? "· " : "";
    contexto.insertAdjacentHTML("beforeend", `<span data-ob-cambio>${sigue}<span class="ob-delta"${tonoDe}>${cambio > 0 ? "+" : ""}${formatear(cambio, decimales())}</span> ${desdeCuando(antes.t)}</span>`);
    return antes;
  };
  const ver = (sinRodar) => {
    if (vista) return;
    vista = true;
    const antes = recordar();
    if (sinRodar || vacia(actual) || reducido() || antes?.v === actual) quieta();
    else if (antes) rodar(porDonde(antes.v), crece(antes.v));
    else entrar();
  };
  // Mientras no se ha visto ocupa su sitio; rueda al entrar en pantalla
  const esperar = () => (el.innerHTML = `<span class="ob-solo-lector">${decir(actual)}</span><span aria-hidden="true" style="visibility:hidden">${decir(actual)}</span>`);

  el.__obCifra = {
    ver: () => ver(true),
    valor: () => actual,
    reproducir: () => vista && !vacia(actual) && !reducido() && entrar(),
    fijar(valor) {
      if (valor !== actual) {
        const [antes, van] = [actual, porDonde(actual)];
        actual = valor;
        ahondar(valor);
        if (!vista) return esperar();
        if (vacia(valor) || vacia(antes) || reducido() || !visible(el)) quieta();
        else rodar(van, crece(antes));
      }
      if (vista) recordar();
    }
  };
  const dado = el.getAttribute("data-ob-cifra");
  actual = dado === "" ? leerNumero(el.textContent) : Number(dado);
  ahondar(actual);
  esperar();
  const ojo = new IntersectionObserver((e) => {
    if (!e.some((x) => x.isIntersecting)) return;
    ojo.disconnect();
    ver();
  });
  ojo.observe(el);
  // La que recuerda espera a que la mires: rodar es su manera de decir cuánto cambió
  pasarTurno(el, () => el.hasAttribute("data-recordar") || ver(true));
}
/** Cambia el valor de una cifra con rodillo: Obsidiana.cifra(el, 3412875). Con { quieta: true } no rueda al estrenarse. */
O.cifra = (cual, valor, { quieta } = {}) => {
  const el = elemento(cual);
  if (!el) return;
  if (el.__obCifra) el.__obCifra.fijar(valor);
  else {
    el.setAttribute("data-ob-cifra", valor);
    iniciar(el);
  }
  if (quieta) el.__obCifra.ver();
};
// En papel salen todas, también las que nadie alcanzó a ver
doc.addEventListener("ob:imprimir", () => $$("[data-ob-cifra]").forEach((el) => el.__obCifra?.ver()));

/* ========================================================================================== */
/* Entrada escalonada y repetición de animaciones                                                */
/* ========================================================================================== */
/*
 * .ob-escalonar (movimiento.css): solo la primera vez que la lista aparece. Al terminar el último
 * hijo se quita la clase y queda data-ob-escalonado="hecho": volver a la vista no la repite.
 */
function escalonar(el, repetir) {
  if (!repetir && el.getAttribute("data-ob-escalonado") === "hecho") return;
  const hijos = Array.from(el.children);
  if (!hijos.length) return;
  const pasos = parseInt(getComputedStyle(raiz).getPropertyValue("--escalonado-pasos"), 10) || 8;
  hijos.forEach((h, i) => h.style.setProperty("--ob-i", Math.min(i, pasos - 1)));
  el.__obEscalonar?.abort();
  const control = (el.__obEscalonar = new AbortController());
  el.removeAttribute("data-ob-escalonado");
  el.classList.remove("ob-escalonar");
  reflujo(el);
  el.classList.add("ob-escalonar");
  el.addEventListener(
    "animationend",
    (e) => {
      if (e.target !== hijos.at(-1) || e.animationName !== "ob-entrar-corto") return;
      control.abort();
      el.classList.remove("ob-escalonar");
      el.setAttribute("data-ob-escalonado", "hecho");
      hijos.forEach((h) => h.style.removeProperty("--ob-i"));
    },
    { signal: control.signal }
  );
}
O.escalonar = (cual) => elemento(cual) && escalonar(elemento(cual), true);
O.reanimar = (cual) => {
  const el = elemento(cual);
  if (el) [el, ...$$("*", el)].forEach((h) => getComputedStyle(h).animationName !== "none" && reanimar(h));
};

/* ========================================================================================== */
/* Tabla de datos                                                                                */
/* ========================================================================================== */
const VACIO = '<span class="ob-vacio-valor">—</span>';
const textoCelda = (td) => (td ? td.getAttribute("data-valor") ?? td.textContent.trim() : "");
const esVacia = (t) => t === "" || t === "—";
const COTEJO = new Intl.Collator("es", { numeric: true });
/** Cuántas filas caben en el documento. Con más, solo están puestas las que se ven. */
const TOPE_FILAS = 200;

/** El número que alguien escribió, también si es una cuenta («1200+300»). Null si no se entiende. */
function numeroEscrito(texto) {
  const cuenta = calcular(texto);
  if (cuenta != null) return cuenta;
  // Con un signo suelto o una letra entre dos cifras, leerNumero() pegaría los pedazos: 12a5 daría 125
  return /\d\s*(?:[-+*/×÷(]|[^\d\s.,][^]*\d)/.test(texto) ? null : leerNumero(texto);
}
/** Lo que dice una celda, para poder devolverlo. En un estado cuenta su id: el dibujo se arma de nuevo. */
const leerCelda = (td) => ({ valor: textoCelda(td), html: td.innerHTML, opcion: $(".ob-estado", td)?.getAttribute("data-estado") });
function escribirCelda(td, { valor, html, opcion }) {
  if (td.hasAttribute("data-valor")) td.setAttribute("data-valor", valor);
  const estado = opcion && $(".ob-estado", td);
  if (estado) cambiarEstado(estado, opcion, valor);
  else td.innerHTML = html;
}
/** «id:Texto» en un estado, «Texto» en una lista. */
const opcionesDeCelda = (td) =>
  (td.getAttribute("data-opciones") || "").split(",").map((op) => {
    const [id, texto = id] = op.split(":").map((x) => x.trim());
    return { id, texto, html: td.getAttribute("data-editable") === "estado" ? `<span class="ob-estado" data-estado="${escapar(id)}"><span class="ob-glifo"></span>${escapar(texto)}</span>` : escapar(texto) };
  });
const filaDeHtml = (html) => crear("tbody", "", html.trim()).firstElementChild;

/**
 * La luz pasa por una fila: un velo encima que solo cambia de opacidad. La fila no se repinta, así que
 * cuesta lo mismo con tres columnas que con veinte. Con `franja` ({ x, ancho, ya }) empieza siendo ese pedazo
 * y de ahí se estira; `ya` es que llega encendida.
 */
function pasarLuz(fila, retraso = 0, franja) {
  const caja = fila.closest(".ob-tabla-desplazable");
  if (!caja || reducido()) return;
  const v = crear("i", "ob-tabla__luz");
  v.setAttribute("aria-hidden", "true");
  v.style.cssText = `top:${fila.offsetTop}px;width:${fila.offsetWidth}px;height:${fila.offsetHeight}px`;
  caja.appendChild(v);
  const chica = franja && { transform: `translateX(${franja.x}px) scaleX(${franja.ancho / fila.offsetWidth})` };
  const a = animar(
    v,
    franja
      ? [{ ...chica, opacity: 0 }, { ...chica, opacity: 1, offset: franja.ya ? 0 : 0.24, easing: "cubic-bezier(0.3, 0, 0.1, 1)" }, { transform: "none", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 0 }]
      : [{ opacity: 0 }, { opacity: 1, offset: 0.22 }, { opacity: 0 }],
    { duration: 620, delay: retraso, easing: "ease-out" }
  );
  const fin = () => v.remove();
  a ? a.finished.then(fin, fin) : fin();
}

/* --- Medir las filas, moverlas y recorrerlas ---
   Aquí va lo que no depende de quién pone las filas: esta tabla las trae en el HTML y la del kit de React las pinta desde
   sus datos. `caja` es siempre .ob-tabla-desplazable. */
const tablaDe = (caja) => $("table.ob-tabla", caja);
const filasDe = (caja) => $$(":scope > tr[data-fila]:not([hidden])", tablaDe(caja).tBodies[0]);

/** Los bordes dicen que hay más columnas y tapan el pedazo de barra que queda junto al encabezado. */
function medirTabla(caja) {
  if (!caja.clientWidth) return;
  const tabla = tablaDe(caja);
  const ventana = caja.parentNode;
  // Si hay de qué desplazarse, la barra guarda su sitio. Cuenta lo que mide la tabla y no lo que asoma: una fila que
  // entra corriéndose sobresale un instante y sacaría una barra
  if (tabla.offsetHeight > caja.clientHeight) caja.toggleAttribute("data-corre", true);
  const { scrollLeft, clientWidth, scrollWidth, offsetWidth, clientHeight, offsetHeight } = caja;
  const barras = offsetWidth <= clientWidth ? null : offsetHeight > clientHeight ? "dos" : "una";
  // Si todo cabe a lo ancho, ninguna celda necesita ir pegada
  caja.toggleAttribute("data-cabe", scrollWidth - clientWidth <= 1);
  caja.toggleAttribute("data-desplazada", scrollLeft > 0);
  $(":scope > .ob-tabla__sombra-derecha", ventana).toggleAttribute("data-visible", scrollLeft + clientWidth < scrollWidth - 1);
  if (ventana.getAttribute("data-con-barra") !== barras) barras ? ventana.setAttribute("data-con-barra", barras) : ventana.removeAttribute("data-con-barra");
  // Lo que miden el encabezado y los totales, para que la barra empiece y termine en las filas
  [["--ob-cabeza", tabla.tHead], ["--ob-totales", tabla.tFoot]].forEach(([nombre, el]) => {
    const alto = `${el?.offsetHeight || 0}px`;
    if (ventana.style.getPropertyValue(nombre) !== alto) ventana.style.setProperty(nombre, alto);
  });
}

/**
 * De cuál a cuál fila se ponen cuando son muchas: las de la ventana y otro tanto antes y después. Mientras `puesto`, el
 * tramo de ahora, no esté por acabarse, sigue siendo ese: al desplazar no se rehace en cada cuadro.
 */
function tramoDe(caja, total, alto, puesto) {
  const caben = Math.ceil((caja.clientHeight || 600) / alto);
  const primera = limitar(Math.floor(caja.scrollTop / alto), 0, Math.max(0, total - caben));
  const sobra = Math.ceil(caben / 2);
  if (puesto && (primera - sobra >= puesto[0] || !puesto[0]) && (primera + caben + sobra <= puesto[1] || puesto[1] === total)) return puesto;
  return [Math.max(0, primera - caben), Math.min(total, primera + caben * 2)];
}

/**
 * Mira dónde está cada fila y devuelve cómo llevarlas, después del cambio, de donde estaban a donde quedaron. Solo se
 * miden y se animan las puestas. La que estaba lejos sale de una fila más allá, por su lado. Si iban de camino, siguen
 * desde donde se ven. Con `estreno` no había ninguna: entran todas, en cadena.
 */
function mirarFilas(caja, estreno) {
  if (reducido() || !visible(caja)) return () => {};
  const marco = caja.getBoundingClientRect();
  const seVe = (r) => r.height > 0 && r.bottom > marco.top && r.top < marco.bottom;
  const antes = new Map(estreno ? [] : filasDe(caja).map((f) => [f, f.getBoundingClientRect()]));
  caja.__obPosar?.();
  return () => {
    const pasos = filasDe(caja)
      .map((f) => [f, f.getBoundingClientRect(), antes.get(f)])
      // También la que se veía y queda justo por fuera: sale corriéndose, no desaparece
      .filter(([, r, de]) => seVe(r) || (de && seVe(de) && Math.abs(de.top - r.top) < marco.height))
      .map(([f, r, de]) => [f, de?.height ? (seVe(de) ? de.top - r.top : limitar(de.top - r.top, -r.height, r.height)) : null])
      .filter(([, dy]) => dy === null || Math.abs(dy) >= 1);
    if (!pasos.length) return;
    const cuerpo = tablaDe(caja).tBodies[0];
    // Una fila que viaja por debajo de la última no tiene que sacar una barra de desplazamiento
    if (!caja.hasAttribute("data-corre")) caja.style.overflowY = "hidden";
    cuerpo.setAttribute("data-viajando", "");
    const op = { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") };
    const lejos = Math.max(...pasos.map(([, dy]) => Math.abs(dy)));
    let entran = 0;
    // Las que no estaban entran en cadena. Si ya había otras, asoman desde el primer momento: la tabla nunca queda vacía
    const [nace, cada] = antes.size ? [0.3, 9] : [0, 22];
    const viajes = pasos.map(([f, dy]) => {
      // Con "both", posar() las suelta juntas: si cada una soltara su capa al terminar, la tabla se repintaría por cada fila
      if (dy === null) return [f, animar(f, [{ opacity: nace, translate: "0 5px" }, { opacity: 1, translate: "0 0" }], { duration: tiempo("--t-vista", 240), delay: cada * Math.min(entran++, 8), fill: "both", easing: curva("--curva") })];
      // La que más camina pasa por encima de las demás. Se escribe aparte: dentro de la animación la sacaría de la gráfica
      f.style.zIndex = Math.ceil((40 * Math.abs(dy)) / lejos);
      return [f, animar(f, [{ translate: `0 ${dy}px` }, { translate: "0 0" }], op)];
    });
    const posar = (caja.__obPosar = () => {
      caja.__obPosar = null;
      viajes.forEach(([f, a]) => {
        a?.cancel();
        f.style.zIndex = "";
      });
      cuerpo.removeAttribute("data-viajando");
      caja.style.overflowY = "";
    });
    Promise.allSettled(viajes.map(([, a]) => a?.finished)).then(() => caja.__obPosar === posar && posar());
  };
}

/** De las que se crean se encarga aterrizar(): dejan la entrada de las demás y se miden donde quedan, no 5 px más abajo. */
const asentar = (filas) => filas.forEach((f) => f.getAnimations().forEach((a) => a.cancel()));
/** De dónde sale algo que viaja: el texto de una celda, un elemento o un { rect, cara }. Se mide antes de que nada cambie. */
function salidaDe(cosa) {
  if (!cosa || cosa.rect) return cosa || null;
  const celda = cosa.matches("td") && doc.createRange();
  if (celda) celda.selectNodeContents(cosa);
  return { rect: (celda || cosa).getBoundingClientRect(), cara: celda ? "var(--acento-suave)" : comoSeVe(cosa).cara };
}

/**
 * Las filas nuevas ya están en su sitio, arriba. Lo que las creó viaja hasta la primera y se vuelve su luz: una ventana
 * se recoge en una franja de su ancho, un botón cae con el suyo. De ahí la luz se estira, entran los datos y el guion
 * pasa bajo la referencia. Si son varias, en cadena.
 */
function aterrizar(nuevas, salida, conVentana) {
  asentar(nuevas);
  const a = nuevas[0].getBoundingClientRect();
  if (reducido() || !a.width) return;
  const de = salida?.rect;
  let franja = null;
  let toca = 0;
  if (de?.width) {
    const ancho = Math.min(de.width, a.width);
    franja = { ancho, x: conVentana ? (a.width - ancho) / 2 : limitar(de.left - a.left, 0, a.width - ancho), ya: !conVentana };
    toca = conVentana ? 110 : tiempo("--t-ventana", 380);
    const sitio = { left: a.left + franja.x, top: a.top, width: ancho, height: a.height };
    if (!conVentana) viajar(de, sitio, { cara: salida.cara, llega: "linear-gradient(var(--acento-suave), var(--acento-suave)), var(--sup-1)", radio: 4, duracion: toca });
  }
  nuevas.forEach((fila, i) => {
    const cuando = toca + i * 50;
    pasarLuz(fila, cuando, i ? null : franja);
    const entra = cuando + (conVentana ? 210 : 40);
    animar(fila, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: entra, fill: "backwards", easing: "ease-out" });
    const codigo = $(":scope > td[data-codigo]", fila);
    if (codigo) setTimeout(() => subrayar(codigo), entra + 90);
  });
}
/** El guion pasa bajo una celda y se va: lo que dice acaba de quedar. */
function subrayar(td) {
  marcarCelda(td, "guardada");
  setTimeout(() => td.hasAttribute("data-guardada") && marcarCelda(td), 1140);
}

/**
 * La luz sale de una fila y recorre las demás. `alPasar(fila)` corre justo cuando le llega a cada una: el cambio se ve
 * viajar en vez de aparecer de golpe. `todas` dice en qué puesto va cada una; `desde`, de cuál sale (si no, de la última
 * que se ve).
 */
function recorrerFilas(marco, todas, cuales, alPasar, desde) {
  if (reducido()) return cuales.forEach((f) => alPasar?.(f));
  const puesto = new Map(todas.map((f, i) => [f, i]));
  const caja = marco.getBoundingClientRect();
  // Primero se mide cuáles se ven: solo a esas les pasa la luz
  const seVen = new Set(cuales.filter((f) => f.isConnected && f.getBoundingClientRect().bottom > caja.top && f.getBoundingClientRect().top < caja.bottom));
  const centro = puesto.get(desde) ?? puesto.get([...seVen].at(-1)) ?? 0;
  cuales.forEach((f) => {
    const espera = Math.min(14, Math.abs((puesto.get(f) ?? 0) - centro)) * 14;
    if (seVen.has(f)) pasarLuz(f, espera);
    f.__obLuz = performance.now() + espera + 90; // O.estado() espera a que le llegue
    setTimeout(() => alPasar?.(f), espera + 90);
  });
}

/**
 * Elegir arrastrando por las casillas: se llama con el pointerdown. Cerca de un borde la tabla corre sola. Avisa la fila
 * de la que se sale, cada una a la que se llega y dónde terminó.
 */
function arrastrarCasillas(e, caja, { alEmpezar, alPasar, alSoltar }) {
  const inicio = e.target.closest("td[data-elegir]")?.parentNode;
  if (!inicio || e.button || e.shiftKey || e.pointerType === "touch") return;
  const { tHead, tFoot, tBodies } = tablaDe(caja);
  const control = new AbortController();
  let y = e.clientY;
  let hasta = inicio;
  let salio = false;
  let cuadro = 0;
  let antes = 0;
  const campo = () => ({ arriba: tHead.getBoundingClientRect().bottom, abajo: tFoot?.getBoundingClientRect().top ?? caja.getBoundingClientRect().bottom });
  const seguir = ({ arriba, abajo }) => {
    const f = doc.elementFromPoint(e.clientX, limitar(y, arriba + 2, abajo - 2))?.closest("tr[data-fila]");
    if (!f || f === hasta || !tBodies[0].contains(f)) return;
    if (!salio) alEmpezar(inicio);
    salio = true;
    hasta = f;
    alPasar(f);
  };
  const correr = (ahora) => {
    const c = campo();
    const fuera = Math.min(0, y - c.arriba - 16) + Math.max(0, y - c.abajo + 16);
    const donde = caja.scrollTop;
    caja.scrollTop += (limitar(fuera, -70, 70) * 13 * Math.min(64, ahora - (antes || ahora - 16))) / 1000;
    antes = ahora;
    seguir(c);
    cuadro = fuera && caja.scrollTop !== donde ? requestAnimationFrame(correr) : 0;
  };
  const { signal } = control;
  doc.addEventListener(
    "pointermove",
    (ev) => {
      y = ev.clientY;
      seguir(campo());
      if (cuadro || !salio) return;
      antes = 0;
      cuadro = requestAnimationFrame(correr);
    },
    { signal }
  );
  ["pointerup", "pointercancel"].forEach((t) =>
    doc.addEventListener(
      t,
      () => {
        control.abort();
        cancelAnimationFrame(cuadro);
        if (salio) alSoltar(hasta);
      },
      { signal }
    )
  );
}

/** Lo que queda recortado se lee completo al pasar; lo que cabe no saca letrero. */
function leerRecortado(e) {
  const celda = e.target.closest("td, th");
  if (!celda) return;
  const caja = $(".ob-tabla__celda-fija, .ob-tabla__orden-texto", celda) || celda;
  if (caja.scrollWidth > caja.clientWidth + 1 && !celda.hasAttribute("data-editando")) celda.title = caja.textContent.trim();
  else celda.removeAttribute("title");
}

/** Un renglón de fichas que aparece en el encabezado: se desenrolla. Las filas bajan pegadas a su borde. */
function desenrollar(renglon) {
  if (!reducido()) animar(renglon.firstElementChild, [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") });
}

function iniciarTabla(marco) {
  const desp = $(".ob-tabla-desplazable", marco);
  const tabla = $("table.ob-tabla", marco);
  if (!desp || !tabla) return;
  const cuerpo = tabla.tBodies[0];
  const ths = $$("thead th", tabla);
  const conCasillas = ths.some((th) => th.hasAttribute("data-elegir"));
  const nombreDeColumna = (i) => ($(".ob-tabla__orden-texto", ths[i]) || ths[i])?.textContent.trim() || "Valor";
  const idDeColumna = (i) => ths[i]?.getAttribute("data-id") || nombreDeColumna(i);
  const idDe = (f) => f.getAttribute("data-id") || asegurarId(f, "fila");
  /** Cómo se llama una fila para una persona: lo primero que dice, «PE-26014» o «Altamira». */
  const nombreDeFila = (f) => Array.from(f.cells, textoCelda).find((t) => !esVacia(t)) || "";
  const casillaDe = (f) => $(":scope > td[data-elegir] input", f);
  const editablesDe = (f) => $$(":scope > td[data-editable]", f);

  let lista = []; // todas las filas, en su orden
  let vistas = []; // las que pasan el filtro
  let original = []; // como venían, para volver a ese orden
  const filas = () => vistas;
  const puestas = () => $$(":scope > tr[data-fila]:not([hidden])", cuerpo);

  /* --- La ventana y su sombra, si no vienen en el HTML --- */
  let ventana = desp.parentNode.classList.contains("ob-tabla-ventana") ? desp.parentNode : null;
  if (!ventana) {
    ventana = crear("div", "ob-tabla-ventana");
    desp.before(ventana);
    ventana.appendChild(desp);
  }
  if (!$(".ob-tabla__sombra-derecha", ventana)) {
    const sombra = crear("span", "ob-tabla__sombra-derecha");
    sombra.setAttribute("aria-hidden", "true");
    desp.before(sombra);
  }
  const medirBordes = () => medirTabla(desp);

  /* --- Qué filas están puestas ---
     Cada fila en el documento pesa al ordenar, al filtrar y al pintar. Hasta TOPE_FILAS van todas, y Ctrl F
     las encuentra. Con más, quedan las de la ventana y otro tanto antes y después; lo demás es un hueco de
     la misma altura. Diez mil filas pesan lo que cuarenta. Pide filas del mismo alto. */
  let imprimiendo = false;
  let tramoPuesto = null; // de cuál a cuál de `vistas` están puestas, cuando son muchas
  let altoPuesto = 0;
  const muchas = () => lista.length > TOPE_FILAS && !imprimiendo;
  const altoDeFila = () => puestas()[0]?.getBoundingClientRect().height || parseFloat(getComputedStyle(tabla).getPropertyValue("--alto-fila")) || 46;
  /** Un renglón vacío que guarda el sitio de lo que no está. Cada uno se vuelve a usar por su nombre. */
  const huecos = {};
  const hueco = (cual, alto) => {
    if (!huecos[cual]) {
      huecos[cual] = crear("tr", "ob-tabla__hueco", `<td colspan="${ths.length}"></td>`);
      huecos[cual].setAttribute("aria-hidden", "true");
    }
    huecos[cual].firstElementChild.style.height = alto;
    return huecos[cual];
  };
  /** Deja el cuerpo con estas filas, en este orden, tocando solo lo que cambia. */
  const colocar = (hijos) => {
    // Con totales, un último renglón toma el alto que sobre: con pocas filas el total sigue abajo, en su sitio
    if (totales.length) hijos = [...hijos, hueco("fondo", "100%")];
    const quedan = new Set(hijos);
    Array.from(cuerpo.children).forEach((f) => !quedan.has(f) && f.matches("[data-fila], .ob-tabla__hueco, .ob-tabla__nada") && f.remove());
    let previa = null;
    hijos.forEach((f) => {
      if ((previa ? previa.nextElementSibling : cuerpo.firstElementChild) !== f) previa ? previa.after(f) : cuerpo.prepend(f);
      previa = f;
    });
    hijos.forEach((f) => f.hasAttribute("data-fila") && preparar(f));
  };
  const montar = (forzar) => {
    if (!muchas()) {
      tramoPuesto = null;
      return colocar(lista);
    }
    const alto = altoDeFila();
    const puesto = !forzar && alto === altoPuesto ? tramoPuesto : null;
    const tramo = tramoDe(desp, vistas.length, alto, puesto);
    if (tramo === puesto) return;
    tramoPuesto = tramo;
    altoPuesto = alto;
    const [desde, hasta] = tramo;
    const indices = Array.from({ length: hasta - desde }, (_, k) => desde + k);
    // La fila que tiene el foco nunca se quita: ahí se está escribiendo
    const conFoco = vistas.indexOf($(":scope > tr:focus-within", cuerpo));
    if (conFoco >= 0 && conFoco < desde) indices.unshift(conFoco);
    else if (conFoco >= hasta) indices.push(conFoco);
    const hijos = [];
    let fin = 0;
    let saltos = 0;
    const saltar = (n) => n && hijos.push(hueco(saltos++, `${n * alto}px`));
    indices.forEach((k) => {
      saltar(k - fin);
      hijos.push(vistas[k]);
      vistas[k].setAttribute("aria-rowindex", k + 2);
      fin = k + 1;
    });
    saltar(vistas.length - fin);
    tabla.setAttribute("aria-rowcount", vistas.length + 1);
    colocar(hijos);
  };
  const medir = () => {
    medirBordes();
    if (muchas()) montar();
  };
  desp.addEventListener("scroll", medir, { passive: true });
  const ojo = new ResizeObserver(medir);
  [desp, tabla].forEach((el) => ojo.observe(el));

  /* --- Preparar una fila: casilla, celdas vacías, teclado y si está elegida --- */
  let conTab = null; // la única fila a la que llega Tab
  const ponerTab = (f) => {
    if (conTab && conTab !== f) conTab.tabIndex = -1;
    conTab = f;
    if (f) f.tabIndex = 0;
  };
  let ultima = null; // la última que se abrió: al volver se sabe cuál era
  const abrible = () => marco.hasAttribute("data-seleccionable") || vistas.some((f) => f.hasAttribute("data-ob-abrir"));
  let seAbren = false;
  const preparar = (f) => {
    if (f !== conTab && f.getAttribute("tabindex") !== "-1") f.tabIndex = -1;
    f.toggleAttribute("data-abrible", seAbren);
    f.toggleAttribute("data-ultima", idDe(f) === ultima);
    Array.from(f.cells).forEach((td) => {
      if (td.hasAttribute("data-elegir")) {
        if (!td.firstElementChild) td.innerHTML = casilla('tabindex="-1" aria-label="Elegir fila"');
        return;
      }
      if (td.hasAttribute("data-editable") && !td.hasAttribute("tabindex")) td.tabIndex = -1;
      if (td.textContent.trim() || td.classList.contains("ob-tabla__celda-completa")) return;
      const caja = $(":scope > .ob-tabla__celda-fija", td) || td;
      if (!caja.children.length) caja.innerHTML = VACIO;
    });
    if (elegidos.has(idDe(f))) elegidos.set(idDe(f), f); // la aplicación pudo hacerla de nuevo
    pintarFila(f);
  };
  tabla.addEventListener("pointerover", leerRecortado);

  /* --- Cambiar las filas: cada una va de su sitio al nuevo --- */
  const mover = (cambio, quieta) => {
    const llevar = quieta ? null : mirarFilas(desp);
    cambio();
    llevar?.();
  };
  /** Después de tocar `lista`: qué filas pasan, cuáles se ponen y cuánto suman. */
  let filtrada = false;
  let filaNada = null;
  const repartir = () => {
    vistas = lista.filter((f) => !f.hidden);
    seAbren = abrible();
    // Si las columnas caben se sabe sin filas: preguntarlo antes evita calcular el estilo de las celdas dos veces
    if (!cuerpo.childElementCount) medirBordes();
    montar(true);
    if (filtrada && !vistas.length) {
      filaNada ??= crear(
        "tr",
        "ob-tabla__nada",
        `<td class="ob-tabla__celda-completa" colspan="${ths.length}"><div class="ob-vacio ob-vacio--compacto">${O.vacio.dibujo("busqueda")}<div class="ob-vacio__textos"><p class="ob-vacio__titulo">Nada coincide</p><p class="ob-vacio__descripcion">Prueba con menos letras o quita algún filtro.</p></div></div></td>`
      );
      cuerpo.prepend(filaNada);
    } else filaNada?.remove();
    if (!conTab?.isConnected || conTab.hidden) ponerTab(puestas()[0] || null);
    pintarEleccion(false);
    medirBordes();
  };
  /** La aplicación cambió el cuerpo por su cuenta: lo que haya ahora es la lista. */
  const actualizar = () => {
    const hay = $$(":scope > tr[data-fila]", cuerpo);
    const conocidas = new Set(lista);
    // Con muchas filas lo puesto es solo una parte: que falten no dice nada, que aparezca una nueva sí
    if (hay.some((f) => !conocidas.has(f)) || (!tramoPuesto && hay.length !== lista.length)) {
      original = hay;
      lista = enOrden(hay);
      filtrada = false;
    } else if (!tramoPuesto) lista = hay;
    repartir();
  };
  const poner = (nuevas, quieta) =>
    mover(() => {
      lista = enOrden(nuevas);
      original = nuevas;
      filtrada = true;
      desp.scrollTop = 0;
      repartir();
    }, quieta);
  const filtrar = (pasa, quieta) => {
    const conFoco = desp.contains(doc.activeElement) && doc.activeElement.closest("tr[data-fila]");
    mover(() => {
      lista.forEach((f) => (f.hidden = !pasa(f)));
      filtrada = true;
      desp.scrollTop = 0;
      repartir();
    }, quieta);
    // Si se fue la fila que tenía el foco, sigue en la primera que queda: con el teclado no se pierde el sitio
    if (conFoco && conFoco.hidden) enfocar($("tr[data-fila][tabindex='0']", desp));
  };

  /* --- Sumar: las columnas con data-suma, de lo que se ve o de lo elegido --- */
  const sumables = ths.flatMap((th, i) => (th.hasAttribute("data-suma") ? [i] : []));
  // Una fila con data-no-suma (un pedido anulado) se ve, pero no cuenta
  const sumar = (l, i) => l.reduce((s, f) => s + (f.hasAttribute("data-no-suma") ? 0 : leerNumero(textoCelda(f.cells[i])) || 0), 0);
  const sumaDe = (i) => {
    if (elegidos.size && !todas) return sumar([...elegidos.values()], i);
    const dicha = ths[i].getAttribute("data-suma-total"); // con páginas, el total lo sabe la aplicación
    return dicha != null ? Number(dicha) : sumar(vistas, i);
  };
  const totales = $$("tfoot td[data-total]", tabla).map((td) => {
    const antes = Array.from(td.parentNode.cells).slice(0, td.cellIndex);
    const cifra = crear("span");
    if (td.hasAttribute("data-decimales")) cifra.setAttribute("data-decimales", td.getAttribute("data-decimales"));
    td.replaceChildren(cifra);
    return { cifra, fijos: td.hasAttribute("data-decimales"), i: antes.reduce((n, c) => n + c.colSpan, 0) };
  });
  marco.toggleAttribute("data-con-totales", totales.length > 0);
  /** Los decimales que traen los números de la columna, hasta dos: un total no redondea lo que suma. */
  const decimalesDe = (i) => ths[i].getAttribute("data-decimales") ?? Math.min(2, Math.max(0, ...vistas.slice(0, TOPE_FILAS).map((f) => (textoCelda(f.cells[i]).match(/,(\d+)$/) || ["", ""])[1].length)));
  const pintarSumas = () => {
    totales.forEach(({ cifra, fijos, i }) => {
      if (!fijos) cifra.setAttribute("data-decimales", decimalesDe(i));
      O.cifra(cifra, sumaDe(i));
    });
    tabla.tFoot?.toggleAttribute("data-elegidas", todas || elegidos.size > 0);
    const n = elegidos.size && !todas ? elegidos.size : vistas.length; // si la suma es de lo elegido, la cuenta también
    $$("[data-ob-cuantas]", marco).forEach((el) => (el.textContent = n === lista.length ? formatear(n, 0) : `${formatear(n, 0)} de ${formatear(lista.length, 0)}`));
  };

  /* --- Elegir varias: la elección vive por id, así sobrevive a paginar y a filtrar --- */
  const elegidos = new Map(); // id → fila, también las que ya no se ven: se suman y se copian
  let todas = false;
  let ancla = null; // de dónde sale un tramo: { fila, si, antes, hasta }
  let casillaTodas = null;
  const total = () => Number(marco.getAttribute("data-total")) || vistas.length;
  const cuantas = () => (todas ? total() : elegidos.size);
  const estaElegida = (f) => todas || elegidos.has(idDe(f));
  const pintarFila = (f) => {
    if (!conCasillas) return;
    casillaDe(f).checked = estaElegida(f);
    f.setAttribute("aria-selected", String(estaElegida(f)));
  };
  const pintarEleccion = (avisar = true) => {
    if (conCasillas) {
      puestas().forEach(pintarFila);
      const n = vistas.filter(estaElegida).length;
      casillaTodas.checked = n > 0 && n === vistas.length;
      casillaTodas.indeterminate = n > 0 && n < vistas.length;
    }
    pintarSumas();
    if (!avisar) return;
    if (cuantas()) copiable(marco, paraCopiar, true);
    emitir(marco, "eleccion", {
      ids: [...elegidos.keys()], todas, cuenta: cuantas(), total: total(),
      sumas: sumables.map((i) => ({ unidad: ths[i].getAttribute("data-suma"), valor: cuantas() ? sumaDe(i) : 0, decimales: decimalesDe(i) }))
    });
  };
  const elegir = (cuales, si) => {
    if (todas && !si) {
      // De «todas» se pasa a las que están aquí menos la que se quitó
      todas = false;
      vistas.forEach((f) => elegidos.set(idDe(f), f));
    }
    cuales.forEach((f) => (si ? elegidos.set(idDe(f), f) : elegidos.delete(idDe(f))));
    pintarEleccion();
  };
  const soltar = () => {
    elegidos.clear();
    todas = false;
    ancla = null;
    pintarEleccion();
  };
  const anclar = (fila, si) => (ancla = { fila, si, antes: new Map(elegidos), hasta: fila });
  /** Lleva el tramo desde el ancla hasta una fila. Lo que queda por fuera vuelve a como estaba. */
  const estirar = (hasta) => {
    const [i, j] = [vistas.indexOf(ancla.fila), vistas.indexOf(hasta)].sort((x, y) => x - y);
    elegidos.clear();
    ancla.antes.forEach((f, id) => elegidos.set(id, f));
    ancla.hasta = hasta;
    elegir(i < 0 ? [hasta] : vistas.slice(i, j + 1), ancla.si);
  };
  const tocar = (fila, conMayus) => {
    if (conMayus && ancla) return estirar(fila);
    const si = !estaElegida(fila);
    elegir([fila], si);
    anclar(fila, si);
  };
  if (conCasillas) {
    // Elegir varias filas es de una cuadrícula, no de una tabla que solo se lee
    tabla.setAttribute("role", "grid");
    tabla.setAttribute("aria-multiselectable", "true");
    const th = ths.find((x) => x.hasAttribute("data-elegir"));
    th.innerHTML = casilla('aria-label="Elegir todas las filas"');
    casillaTodas = $("input", th);
    casillaTodas.addEventListener("change", () => elegir(vistas, casillaTodas.checked));
  }

  /* --- Elegir arrastrando por las casillas --- */
  let arrastro = false; // el clic que cierra un arrastre no cuenta
  cuerpo.addEventListener("pointerdown", (e) =>
    arrastrarCasillas(e, desp, {
      alEmpezar(fila) {
        arrastro = true;
        anclar(fila, !estaElegida(fila));
      },
      alPasar: estirar,
      alSoltar(fila) {
        focoEnFila(fila); // Ctrl C, Escape o las flechas siguen desde ahí
        setTimeout(() => (arrastro = false));
      }
    })
  );
  // Con Mayús el navegador seleccionaría el texto del tramo
  cuerpo.addEventListener("mousedown", (e) => e.shiftKey && conCasillas && e.preventDefault());

  /* --- Moverse y abrir --- */
  /** Deja una fila a la vista, aunque no estuviera puesta. */
  const asomar = (fila) => {
    if (!fila.isConnected) {
      desp.scrollTop = vistas.indexOf(fila) * altoDeFila() - desp.clientHeight / 2;
      montar();
    }
    fila.scrollIntoView({ block: "nearest" });
  };
  const focoEnFila = (fila) => {
    asomar(fila);
    ponerTab(fila);
    enfocar(fila);
  };
  const focoEnCelda = (td) => {
    if (!td) return;
    asomar(td.parentNode);
    ponerTab(td.parentNode);
    enfocar(td);
    td.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  /** La celda que se edita después (o antes) de esta, aunque esté en otra fila. */
  const vecina = (td, paso) => {
    const aqui = editablesDe(td.parentNode);
    const otra = aqui[aqui.indexOf(td) + paso];
    const fila = otra ? null : vistas[vistas.indexOf(td.parentNode) + paso];
    return otra || (fila && editablesDe(fila).at(paso > 0 ? 0 : -1));
  };
  const abrirFila = (fila) => {
    const rect = fila.getBoundingClientRect();
    ultima = idDe(fila);
    puestas().forEach((f) => f.toggleAttribute("data-ultima", f === fila));
    if (marco.hasAttribute("data-seleccionable") && !conCasillas) {
      puestas().forEach((f) => {
        f.toggleAttribute("data-seleccionada", f === fila);
        if (f === fila) f.setAttribute("aria-selected", "true");
        else f.removeAttribute("aria-selected");
      });
    }
    emitir(marco, "abrir", { fila, id: fila.getAttribute("data-id"), origen: fila, rect });
    const destino = fila.getAttribute("data-ob-abrir");
    if (destino) abrirModal(destino, { disparador: fila });
  };
  cuerpo.addEventListener("click", (e) => {
    const fila = e.target.closest("tr[data-fila]");
    if (!fila) return;
    if (arrastro) return e.preventDefault();
    // Con Mayús o Ctrl, toda la fila hace de casilla
    if (e.target.closest("td[data-elegir]") || (conCasillas && (e.shiftKey || e.ctrlKey || e.metaKey))) {
      tocar(fila, e.shiftKey);
      ponerTab(fila);
      return enfocar(fila);
    }
    if (e.target.closest("button, a, input, label, select, textarea")) return;
    ponerTab(fila);
    if (e.target.closest("td[data-editable]")) return; // ahí se escribe
    if (seAbren) abrirFila(fila);
  });

  /* --- Guardar: la celda dice en qué va ---
     Quien escucha ob:editar llama a esperar(promesa) y el guion cuenta lo demás: parpadea mientras sube, se
     estira al quedar guardada y se parte en rojo si falló; ahí vuelve el valor de antes. Sin red, el valor
     se queda y sube solo al volver. Si nadie llama a esperar(), queda guardada de una vez. */
  const guardar = (td, antes, ahora, esVuelta) => {
    const fila = td.parentNode;
    const devolver = (firme) => {
      escribirCelda(td, firme);
      pintarSumas();
    };
    guardarCambio(td, {
      que: `${nombreDeColumna(td.cellIndex)} de ${nombreDeFila(fila)}`,
      antes,
      deshacer: !esVuelta && (() => guardar(td, ahora, antes, true)),
      subir(firme) {
        marcarCelda(td);
        escribirCelda(td, ahora);
        let promesa = null;
        emitir(marco, "editar", {
          fila, id: fila.getAttribute("data-id"), columna: idDeColumna(td.cellIndex), celda: td, antes: antes.valor, valor: ahora.valor, opcion: ahora.opcion,
          numero: td.getAttribute("data-editable") === "numero" ? leerNumero(ahora.valor) : undefined,
          esperar: (p) => (promesa = p),
          devolver: () => (devolver(firme), marcarCelda(td))
        });
        pintarSumas();
        return promesa;
      },
      marcar(va, firme) {
        if (va === "fallo") devolver(firme);
        marcarCelda(td, va, ...pistaDeCambio(va, firme));
      }
    });
  };

  /* --- Edición en la celda --- */
  const editar = (td, letra) => {
    if (td.hasAttribute("data-editando")) return;
    asomar(td.parentNode);
    const tipo = td.getAttribute("data-editable") || "texto";
    const antes = leerCelda(td);
    const nombre = nombreDeColumna(td.cellIndex);
    if (tipo === "lista" || tipo === "estado") {
      // La celda hace de selector: la lista cuelga de ella
      td.setAttribute("data-editando", "lista");
      window.getSelection()?.removeAllRanges(); // el doble clic deja la palabra marcada
      return elegirDeLista(td, {
        opciones: opcionesDeCelda(td),
        elegida: antes.valor,
        nombre,
        alElegir: (o) => o.texto !== antes.valor && guardar(td, antes, { valor: o.texto, html: o.html, opcion: o.id }),
        alSalir(hacia) {
          td.removeAttribute("data-editando");
          const destino = hacia && vecina(td, hacia === "atras" ? -1 : 1);
          if (destino) editar(destino);
        }
      });
    }
    const campo = crear("input", "ob-entrada ob-tabla__editor");
    campo.type = "text";
    if (tipo === "numero") campo.inputMode = "decimal";
    campo.value = letra ?? (esVacia(antes.valor) ? "" : antes.valor);
    campo.setAttribute("aria-label", `${nombre}, editando`);
    td.setAttribute("data-editando", "");
    td.removeAttribute("title");
    td.replaceChildren(campo);
    enfocar(campo);
    if (letra == null) campo.select();
    let hecho = false;
    const salir = (conservar) => {
      if (hecho) return true;
      let nuevo = campo.value.trim();
      if (conservar && tipo === "numero" && nuevo !== "") {
        const n = numeroEscrito(nuevo);
        if (n == null) {
          campo.setAttribute("aria-invalid", "true");
          return false;
        }
        nuevo = formatear(n);
      }
      hecho = true;
      ["data-editando", "data-resultado"].forEach((a) => td.removeAttribute(a));
      td.innerHTML = antes.html;
      if (conservar && nuevo !== (esVacia(antes.valor) ? "" : antes.valor)) guardar(td, antes, { valor: nuevo, html: nuevo === "" ? VACIO : escapar(nuevo) });
      return true;
    };
    const seguir = (destino) => {
      if (!salir(true)) return;
      if (destino) editar(destino);
      else enfocar(td);
    };
    campo.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        seguir(null);
      } else if (e.key === "Escape") {
        e.preventDefault();
        salir(false);
        enfocar(td);
      } else if (e.key === "Tab") {
        const destino = vecina(td, e.shiftKey ? -1 : 1);
        if (!destino) return;
        e.preventDefault();
        seguir(destino);
      }
    });
    campo.addEventListener("input", () => {
      campo.removeAttribute("aria-invalid");
      if (tipo === "numero") asomarCuenta(td, campo.value);
    });
    campo.addEventListener("blur", () => !hecho && (salir(true) || salir(false)));
  };
  cuerpo.addEventListener("dblclick", (e) => {
    const td = e.target.closest("td[data-editable]");
    if (td) editar(td);
  });

  /* --- Teclado --- */
  cuerpo.addEventListener("keydown", (e) => {
    const td = e.target.closest("td[data-editable]");
    const fila = e.target.closest("tr[data-fila]");
    if (!fila || (e.target !== fila && e.target !== td)) return;
    const i = vistas.indexOf(fila);
    const celdas = editablesDe(fila);
    const paso = Math.max(1, Math.floor((desp.clientHeight - tabla.tHead.offsetHeight) / (fila.offsetHeight || 46)) - 1);
    const ir = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: vistas.length - 1, PageDown: i + paso, PageUp: i - paso }[e.key];
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a" && conCasillas) {
      e.preventDefault();
      return elegir(vistas, true);
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const deTexto = td && !["lista", "estado"].includes(td.getAttribute("data-editable"));
    if (ir != null) {
      e.preventDefault();
      const destino = vistas[limitar(ir, 0, vistas.length - 1)];
      if (e.shiftKey && conCasillas) {
        if (ancla?.hasta !== fila) anclar(fila, true);
        estirar(destino);
      }
      if (td) focoEnCelda(destino.cells[td.cellIndex]);
      else focoEnFila(destino);
    } else if (td) {
      const k = celdas.indexOf(td);
      if (e.key === "Enter" || e.key === "F2") {
        e.preventDefault();
        editar(td);
      } else if (e.key === "ArrowRight") focoEnCelda(celdas[k + 1]);
      else if (e.key === "ArrowLeft") (k ? focoEnCelda(celdas[k - 1]) : focoEnFila(fila));
      else if (e.key === "Escape") {
        e.preventDefault();
        focoEnFila(fila);
      } else if (deTexto && (e.key === "Delete" || e.key === "Backspace")) {
        e.preventDefault();
        if (!esVacia(textoCelda(td))) guardar(td, leerCelda(td), { valor: "", html: VACIO });
      } else if (deTexto && e.key.length === 1 && (td.getAttribute("data-editable") !== "numero" || /[\d.,=(+-]/.test(e.key))) {
        e.preventDefault();
        editar(td, e.key);
      }
    } else if (e.key === "ArrowRight" && celdas.length) {
      e.preventDefault();
      focoEnCelda(celdas[0]);
    } else if (e.key === "F2" && celdas.length) editar(celdas[0]);
    else if (e.key === " " && conCasillas) {
      e.preventDefault();
      tocar(fila);
    } else if ((e.key === "Enter" || e.key === " ") && seAbren) {
      e.preventDefault();
      abrirFila(fila);
    } else if (e.key === "Escape" && cuantas()) {
      e.preventDefault();
      soltar();
    }
  });

  /* --- Orden por columna: ascendente → descendente → como venía --- */
  /** Con qué se compara cada fila en esa columna. Null si está vacía. Se calcula una vez, no en cada comparación. */
  const clavesDe = (filas, col) => {
    const celdas = filas.map((f) => f.cells[col]);
    const textos = celdas.map(textoCelda);
    const estado = celdas.find((td) => td.getAttribute("data-editable") === "estado");
    if (estado) {
      // Un estado no va por abecedario sino en el orden de sus opciones: de lo más urgente a lo cerrado
      const orden = opcionesDeCelda(estado).map((o) => o.texto);
      return textos.map((t) => (esVacia(t) ? null : orden.indexOf(t)));
    }
    const fechas = textos.map(leerFecha);
    const numeros = textos.map((t, i) => (/\d/.test(t) && !fechas[i] && !/\p{L}{2}/u.test(t) ? leerNumero(t) : null));
    if (textos.every((t, i) => esVacia(t) || numeros[i] !== null)) return numeros;
    return textos.map((t, i) => (esVacia(t) ? null : fechas[i] || normalizar(t)));
  };
  /** Las filas como lo dice el encabezado. Si no dice nada, o si ordena la aplicación, como venían. */
  const enOrden = (filas) => {
    const col = marco.hasAttribute("data-orden-externo") ? -1 : ths.findIndex((th) => th.hasAttribute("aria-sort"));
    if (col < 0) return filas;
    const claves = clavesDe(filas, col);
    const signo = ths[col].getAttribute("aria-sort") === "descending" ? -1 : 1;
    return filas
      .map((f, i) => i)
      .sort((a, b) => {
        const [x, y] = [claves[a], claves[b]];
        if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1; // las vacías, al final siempre
        return signo * (typeof x === "number" ? x - y : COTEJO.compare(x, y));
      })
      .map((i) => filas[i]);
  };
  const ordenar = (dir) => {
    const hay = new Set(lista);
    const nuevas = dir ? enOrden(lista) : original.filter((f) => hay.has(f));
    mover(() => {
      lista = nuevas;
      desp.scrollTop = 0;
      repartir();
    });
  };
  ths.forEach((th, col) => {
    const b = $(".ob-tabla__orden", th);
    if (!b) return;
    const texto = b.textContent.trim();
    b.type = "button";
    b.innerHTML = `<span class="ob-tabla__orden-texto">${escapar(texto)}</span><span class="ob-tabla__orden-flecha" aria-hidden="true">${iconoInterno("flecha-arriba", 12)}</span>`;
    th.setAttribute("data-titulo", texto); // para el papel, que no repite un botón en cada hoja
    b.addEventListener("click", () => {
      const nuevo = { ascending: "descending", descending: null }[th.getAttribute("aria-sort")] ?? (th.hasAttribute("aria-sort") ? null : "ascending");
      ths.forEach((o) => o.removeAttribute("aria-sort"));
      if (nuevo) th.setAttribute("aria-sort", nuevo);
      if (!marco.hasAttribute("data-orden-externo")) ordenar(nuevo);
      emitir(marco, "orden", { columna: col, id: th.getAttribute("data-id") || texto, direccion: nuevo });
    });
  });

  /* --- Columnas que cambian de ancho (data-redimensionable) --- */
  if (tabla.hasAttribute("data-redimensionable")) {
    const cols = $$("colgroup col", tabla);
    const ajustar = () => {
      tabla.style.width = `max(${cols.reduce((s, c) => s + (parseFloat(c.style.width) || 120), 0)}px, 100%)`;
      medirBordes();
    };
    // Si sobraba sitio, la tabla estaba estirada: se fijan todas como se ven o al mover una brincarían las demás
    const fijar = () => {
      const anchos = ths.map((th) => th.offsetWidth);
      cols.forEach((c, i) => (c.style.width = `${anchos[i]}px`));
    };
    ths.forEach((th, i) => {
      const col = cols[i];
      if (!col || th.hasAttribute("data-elegir")) return;
      const asa = crear("span", "ob-tabla__asa");
      asa.setAttribute("aria-hidden", "true");
      th.appendChild(asa);
      asa.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        asa.setPointerCapture(e.pointerId);
        asa.setAttribute("data-activa", "");
        const x0 = e.clientX;
        const w0 = th.offsetWidth;
        fijar();
        const estirar = (ev) => {
          col.style.width = `${Math.max(64, Math.round(w0 + ev.clientX - x0))}px`;
          ajustar();
        };
        asa.addEventListener("pointermove", estirar);
        asa.addEventListener("lostpointercapture", () => {
          asa.removeAttribute("data-activa");
          asa.removeEventListener("pointermove", estirar);
        }, { once: true });
      });
      // Doble clic: el ancho justo para lo más largo que se ve
      asa.addEventListener("dblclick", () => {
        const rango = doc.createRange();
        const ancho = (nodo) => (rango.selectNodeContents(nodo), rango.getBoundingClientRect().width);
        const maximo = Math.max(ancho($(".ob-tabla__orden-texto", th) || th) + 20, ...puestas().map((f) => ancho(f.cells[i])));
        fijar();
        col.style.width = `${limitar(Math.ceil(maximo) + 28, 64, 480)}px`;
        ajustar();
      });
    });
    ajustar();
  }

  /* --- Lo que llega: una fila nueva cae arriba y las demás le abren sitio --- */
  const recibir = (cuales, { desde } = {}) => {
    const nuevas = [].concat(cuales).map((f) => (typeof f === "string" ? filaDeHtml(f) : f));
    mover(() => {
      lista = [...nuevas, ...lista];
      original = [...nuevas, ...original];
      desp.scrollTop = 0;
      repartir();
    });
    asentar(nuevas);
    ponerTab(nuevas[0]);
    const origen = elemento(desde);
    const salida = salidaDe(origen);
    const conVentana = !!modalAbierto(origen);
    if (conVentana) cerrarModal(origen, true, nuevas[0]);
    aterrizar(nuevas, salida, conVentana);
    anunciar(nuevas.length === 1 ? `Agregada: ${Array.from(nuevas[0].cells, textoCelda).filter(Boolean).slice(0, 3).join(", ")}` : `Agregadas ${nuevas.length} filas`);
    return Array.isArray(cuales) ? nuevas : nuevas[0];
  };
  /* Si las crea otra persona no se mueve lo que se está leyendo: queda un botón bajo el encabezado */
  let esperan = null; // { boton, n, alMostrar }
  const llegaron = (n, alMostrar) => {
    if (!esperan) {
      const boton = crear("button", "ob-boton ob-boton--sm ob-tabla__llegaron", '<span class="ob-cursor"></span><span></span>');
      boton.type = "button";
      boton.addEventListener("click", () => {
        const mostrar = esperan.alMostrar;
        esperan = null;
        recibir([].concat(mostrar()), { desde: boton });
        boton.remove();
      });
      esperan = { boton, n: 0 };
      ventana.appendChild(boton);
    }
    Object.assign(esperan, { n: esperan.n + n, alMostrar });
    esperan.boton.lastElementChild.textContent = `${formatear(esperan.n, 0)} ${esperan.n === 1 ? "nuevo" : "nuevos"}`;
    anunciar(`Llegaron ${esperan.boton.textContent}`);
  };

  /** Lo que se lleva Ctrl C: lo elegido, también de otras páginas; si no hay nada elegido, la celda o la fila del foco. */
  function paraCopiar(foco) {
    const l = vistas.filter(estaElegida);
    const aqui = new Set(l.map(idDe));
    elegidos.forEach((f, id) => !aqui.has(id) && l.push(f));
    if (!l.length && foco?.matches?.("td[data-editable]")) return { suelto: foco.textContent.trim() };
    const conFoco = foco?.closest?.("tr[data-fila]");
    if (!l.length && cuerpo.contains(conFoco)) l.push(conFoco);
    return l.length ? { ...leerFilas(marco, l), cuenta: cuantas(), alCopiar: () => O.tabla.onda(marco, l) } : null;
  }
  copiable(marco, paraCopiar);

  marco.__obTabla = {
    actualizar, poner, filtrar, recibir, llegaron, filas, soltar, elegir, editar, mover,
    elegirTodas() {
      todas = true;
      pintarEleccion();
    },
    elegidas: () => ({ ids: [...elegidos.keys()], todas, cuenta: cuantas(), filas: vistas.filter(estaElegida) }),
    imprimir(si) {
      if (lista.length <= TOPE_FILAS) return;
      imprimiendo = si;
      repartir();
    }
  };
  actualizar();
}
const deTabla = (x) => elemento(x)?.__obTabla;
O.tabla = {
  /** Tras cambiar las filas por código: prepara casillas, celdas vacías y foco, y conserva lo elegido. */
  actualizar: (marco) => deTabla(marco)?.actualizar(),
  /** Deja ver las filas que pasan y las demás les abren sitio: filtrar("pedidos", (fila) => …). Con `quieta`, sin deslizar. */
  filtrar: (marco, pasa, { quieta } = {}) => deTabla(marco)?.filtrar(pasa, quieta),
  /** Cambia las filas por estas (elementos <tr>), en este orden. Las que ya estaban van de su sitio al nuevo. */
  poner: (marco, filas, { quieta } = {}) => deTabla(marco)?.poner(filas, quieta),
  /** Una fila nueva (elemento, HTML o varias) cae arriba. `desde`: la ventana, el botón o la ficha que se convierte en ella. */
  recibir: (marco, fila, op) => deTabla(marco)?.recibir(fila, op),
  /** Llegaron filas que creó otra persona: llegaron("pedidos", 3, () => filas). Entran cuando se tocan. */
  llegaron: (marco, cuantas, alMostrar) => deTabla(marco)?.llegaron(cuantas, alMostrar),
  elegidas: (marco) => deTabla(marco)?.elegidas(),
  soltar: (marco) => deTabla(marco)?.soltar(),
  editar: (marco, celda) => deTabla(marco)?.editar(celda),
  /** La luz pasa por una fila, `retraso` ms después. */
  luz: pasarLuz,
  /** La luz sale de una fila (`desde`) y recorre las demás; `alPasar(fila)` corre cuando le llega a cada una. */
  onda(marco, filas, alPasar, desde) {
    const t = deTabla(marco);
    const lista = filas || t?.elegidas().filas || [];
    if (lista.length) recorrerFilas(elemento(marco), t.filas(), lista, alPasar, desde);
  }
};

/* Con muchas filas solo están puestas las que se ven: para el papel se ponen todas */
// solo sin React
[["ob:imprimir", true], ["ob:impreso", false]].forEach(([suceso, si]) => doc.addEventListener(suceso, () => $$("[data-ob-tabla]").forEach((m) => m.__obTabla?.imprimir(si))));

/*
 * Lo que toma prestado la tabla del kit de React (componentes/TablaDatos.tsx). Allá las filas las pone React desde sus
 * datos; medirlas, moverlas, recorrerlas, guardarlas y copiarlas es lo mismo en los dos kits.
 */
O.filas = {
  medir: medirTabla,
  tramo: tramoDe,
  mirar: mirarFilas,
  desenrollar,
  recortada: leerRecortado,
  arrastrar: arrastrarCasillas,
  salida: salidaDe,
  aterrizar,
  llegarAFicha,
  recorrer: recorrerFilas,
  subrayar,
  guardar: guardarCambio,
  pista: pistaDeCambio,
  porSubir: () => porSubir.size,
  copiable
};

/* --- Guardar un cambio y decir en qué va --------------------------------------------------------------- */
const cambios = new Map(); // de cada cosa, lo último que se mandó a guardar: { firme }
const fallidas = new Map(); // { que, sigue, intentar }
const porSubir = new Map(); // intentar: se quedaron sin red
let conRed = navigator.onLine;
let avisoFallidas = null;

/**
 * Guarda un cambio y va diciendo en qué va: marcar("subiendo" | "guardada" | "fallo" | "por-subir" | null, firme). `clave`
 * es la cosa que cambia (una celda): otro cambio de la misma reemplaza al anterior. `que` es su nombre para una persona;
 * `antes`, { valor } con lo que decía, y `firme`, lo último que sí quedó guardado. `subir` devuelve la promesa; si no
 * devuelve nada, quedó de una vez. Lo que falla lo cuenta un solo aviso, con «Reintentar»; sin red, sube solo al volver.
 * `deshacer` es lo que hace Ctrl Z.
 */
function guardarCambio(clave, { que, antes, subir, marcar, deshacer }) {
  const intento = { firme: cambios.get(clave)?.firme || antes };
  const { firme } = intento;
  const olvidar = () => deshacibles.includes(vuelta) && deshacibles.splice(deshacibles.indexOf(vuelta), 1);
  const vuelta = deshacer && { titulo: que, hacer: () => (olvidar(), deshacer()) };
  if (vuelta && deshacibles.push(vuelta) > 30) deshacibles.shift();
  const sigue = (fn) => (v) => cambios.get(clave) === intento && fn(v); // otro cambio de la misma cosa lo reemplaza
  const quedo = () => {
    intento.firme = null;
    marcar("guardada", firme);
    setTimeout(sigue(() => (cambios.delete(clave), marcar(null, firme))), 1140);
    return true;
  };
  const fallo = () => {
    cambios.delete(clave);
    olvidar();
    marcar("fallo", firme);
    fallidas.set(clave, { que, sigue: firme.valor || "—", intentar });
    contarFallidas();
  };
  const intentar = () => {
    intento.firme = firme;
    cambios.set(clave, intento);
    porSubir.delete(clave);
    fallidas.delete(clave);
    const promesa = subir(firme);
    if (!promesa) return quedo();
    marcar("subiendo", firme);
    return Promise.resolve(promesa).then(
      sigue((v) => (v === false ? fallo() : quedo())),
      sigue(() => {
        if (conRed) return fallo();
        marcar("por-subir", firme);
        porSubir.set(clave, intentar);
        contarPorSubir();
      })
    );
  };
  intentar();
}
/** Lo que se lee al detenerse en una cosa que no se guardó, o que espera la red: la pista y su dato. */
function pistaDeCambio(va, firme) {
  if (va === "fallo") return ["No se guardó", `Sigue en ${firme.valor || "—"}`];
  return va === "por-subir" ? ["Por subir", "Sube al volver la red"] : [];
}

/** Cómo va una celda: "subiendo", "guardada", "fallo" o "por-subir". Sin marca, como siempre. */
function marcarCelda(td, marca, pista, secundario) {
  ["subiendo", "guardada", "fallo", "por-subir"].forEach((m) => td.toggleAttribute(`data-${m}`, m === marca));
  const poner = (a, v) => (v ? td.setAttribute(a, v) : td.removeAttribute(a));
  poner("data-ob-pista", pista);
  poner("data-pista-secundario", secundario);
  poner("aria-invalid", marca === "fallo" && "true");
}
/** Un solo aviso para todas las que fallaron, aunque sean veinte. */
function contarFallidas() {
  const n = fallidas.size;
  const [una] = fallidas.values();
  const op = {
    titulo: n === 1 ? `No se guardó: ${una.que}` : `${n} cambios no se guardaron`,
    descripcion: n === 1 ? `Sigue en ${una.sigue}.` : "Esas celdas volvieron a su valor y quedaron marcadas en rojo.",
    tono: "error",
    duracion: 0,
    accion: { texto: "Reintentar", alHacer: () => [...fallidas.values()].forEach(({ intentar }) => intentar()) }
  };
  if (avisoFallidas?.elemento.isConnected && avisoFallidas.elemento.getAttribute("data-estado") === "visible") avisoFallidas.actualizar(op);
  else avisoFallidas = O.aviso(op);
}
/** Cuántos cambios esperan la red. La aplicación lo escucha en el documento y lo dice donde quiera. */
const contarPorSubir = () => emitir(doc, "por-subir", { cuantos: porSubir.size });
window.addEventListener("offline", () => (conRed = false));
window.addEventListener("online", async () => {
  conRed = true;
  const lista = [...porSubir.values()];
  if (!lista.length) return;
  // Suben en onda, en el orden en que se escribieron
  const subidas = await Promise.all(lista.map((intentar, i) => new Promise((r) => setTimeout(() => r(intentar()), i * 60))));
  contarPorSubir();
  const n = subidas.filter(Boolean).length;
  if (n) O.aviso({ titulo: n === 1 ? "Volvió la red y subió tu cambio" : `Volvió la red y subieron tus ${n} cambios`, tono: "exito" });
});
// Cerrar la página con cambios sin subir los perdería
window.addEventListener("beforeunload", (e) => porSubir.size && e.preventDefault());

/* --- Ctrl C: lo elegido se pega en Excel ------------------------------------------------------------ */
/*
 * Van dos formas: una tabla, que leen Excel, Sheets y el correo, y texto separado por tabuladores. Los
 * números van sin puntos de miles y con x:num, para no depender de cómo los escriba el Excel que los recibe;
 * las referencias, como texto, y las fechas, en año-mes-día.
 */
let tablaElegida = null; // donde se eligió de último
/** Arma las dos formas. Cada celda es { texto } y, si es algo más, { codigo: true }, { fecha: "2026-12-22" } o { numero: 1284.5 }. */
function paraPegar(titulos, filas) {
  const formato = (f) => ` style='mso-number-format:"${f}"'`;
  const celda = ({ texto, codigo, fecha, numero }) => {
    if (esVacia(texto)) return ["", ""];
    if (codigo) return [texto, formato("\\@")];
    if (fecha) return [fecha, formato("Short Date")];
    if (numero == null) return [texto, ""];
    return [formatear(numero).replace("−", "-").replace(/\.(?=\d{3})/g, ""), ` x:num="${numero}"${formato(Number.isInteger(numero) ? "\\#\\,\\#\\#0" : "\\#\\,\\#\\#0\\.00")}`];
  };
  const datos = filas.map((f) => f.map(celda));
  return {
    html:
      `<table xmlns:x="urn:schemas-microsoft-com:office:excel"><tr>${titulos.map((t) => `<th>${escapar(t)}</th>`).join("")}</tr>` +
      `${datos.map((d) => `<tr>${d.map(([t, atributos]) => `<td${atributos}>${escapar(t)}</td>`).join("")}</tr>`).join("")}</table>`,
    texto: [titulos, ...datos.map((d) => d.map(([t]) => t))].map((l) => l.join("\t")).join("\n")
  };
}
/** Lo que dicen unas filas del documento, para armarlo. */
function leerFilas(marco, filas) {
  const ths = $$("thead th", marco);
  const cols = ths.flatMap((th, i) => (th.hasAttribute("data-elegir") ? [] : [i]));
  const celda = (td) => {
    const texto = td.textContent.trim();
    const valor = td.getAttribute("data-valor");
    return { texto, codigo: td.hasAttribute("data-codigo"), fecha: deISO(valor) ? valor : leerFecha(texto), numero: td.getAttribute("data-alineacion") === "derecha" ? leerNumero(texto) : null };
  };
  return { titulos: cols.map((i) => ($(".ob-tabla__orden-texto", ths[i]) || ths[i]).textContent.trim()), filas: filas.map((f) => cols.map((i) => celda(f.cells[i]))) };
}
/**
 * Ctrl C sobre una tabla se lleva lo que diga `dar(foco)`: { titulos, filas, cuenta, alCopiar }, o { suelto } si es el texto
 * de una sola celda. Con `ahora`, es donde se acaba de elegir: se copia de ahí aunque el foco esté en otra parte.
 */
function copiable(marco, dar, ahora) {
  marco.__obCopiar = dar;
  if (ahora) tablaElegida = marco;
}
/** Qué se copiaría ahora mismo: null si manda el texto seleccionado, un campo o una ventana abierta. */
function queCopiar() {
  const foco = doc.activeElement;
  const marco = foco?.closest?.("[data-ob-tabla]") || tablaElegida;
  if (!marco?.__obCopiar || !visible(marco) || marco.closest("[inert]") || foco?.closest?.(ESCRIBE) || !window.getSelection()?.isCollapsed) return null;
  return marco.__obCopiar(foco);
}
doc.addEventListener("beforecopy", (e) => queCopiar() && e.preventDefault()); // Safari solo copia si alguien lo pide aquí
doc.addEventListener("copy", (e) => {
  const que = e.defaultPrevented ? null : queCopiar();
  if (!que) return;
  e.preventDefault();
  const { suelto, titulos, filas, cuenta, alCopiar } = que;
  if (suelto != null) {
    e.clipboardData.setData("text/plain", suelto);
    return O.aviso({ titulo: `Copiado: ${suelto}`, tono: "exito", duracion: 2000 });
  }
  const { html, texto } = paraPegar(titulos, filas);
  e.clipboardData.setData("text/html", html);
  e.clipboardData.setData("text/plain", texto);
  alCopiar();
  O.aviso({
    titulo: filas.length === 1 ? "1 fila copiada" : `${formatear(filas.length, 0)} filas copiadas`,
    descripcion: cuenta > filas.length ? `Las otras ${formatear(cuenta - filas.length, 0)} no están en esta página. Para llevártelas todas, exporta.` : "Pégalas en Excel o en un correo.",
    tono: "exito",
    duracion: cuenta > filas.length ? 6000 : 2600
  });
});

/* --- Cuentas donde se escribe un número --------------------------------------------------------------- */
/** Lo que asoma mientras se escribe una cuenta: «= 1.500». Con la cuenta a medias, solo el «=»; si no es una, null. */
function resultadoDe(texto) {
  const n = calcular(texto);
  return n != null ? `= ${formatear(n)}` : /^\s*=|\d\s*[-+*/×÷x(]/i.test(texto) ? "=" : null;
}
/** El resultado asoma al otro lado del campo. */
function asomarCuenta(caja, texto) {
  const r = resultadoDe(texto);
  r ? caja.setAttribute("data-resultado", r) : caja.removeAttribute("data-resultado");
  caja.style.setProperty("--ob-resultado", (r || "").length); // el sitio que pide
}
/**
 * <input class="ob-entrada" data-ob-cuentas>: acepta «12.480 + 19 %» y al salir (o con Enter) queda el
 * resultado. En un campo type="number" no sirve: ahí el navegador no deja escribir los signos.
 */
function iniciarCuentas(campo) {
  let caja = campo.closest(".ob-entrada-caja");
  if (!caja) {
    caja = crear("div", "ob-entrada-caja");
    campo.before(caja);
    caja.appendChild(campo);
  }
  campo.addEventListener("input", () => {
    if (campo.getAttribute("aria-invalid")) decirError(campo);
    asomarCuenta(caja, campo.value);
  });
  const resolver = () => {
    const texto = campo.value.trim();
    const n = texto && numeroEscrito(texto);
    if (n === null) return decirError(campo, "No se entiende. Escribe un número o una cuenta: 100 x 32,5");
    caja.removeAttribute("data-resultado");
    if (!texto || texto === formatear(n)) return;
    campo.value = formatear(n);
    if (calcular(texto) != null) {
      // Lo propuesto se vuelve lo escrito: sale tenue, como el resultado que asomaba, y sube a pleno
      if (!reducido()) animar(campo, [{ color: "var(--texto-3)" }, { color: "var(--texto-1)" }], { duration: tiempo("--t-morfo", 480), easing: "ease-out" });
      anunciar(campo.value);
    }
    emitir(campo, "cambio", { valor: n });
  };
  campo.addEventListener("change", resolver); // al salir, y con Enter antes de enviar el formulario
  campo.addEventListener("keydown", (e) => e.key === "Enter" && resolver());
  asomarCuenta(caja, campo.value);
}

/* --- Barra de acciones en lote ------------------------------------------------------------------ */
function iniciarLote(barra) {
  const de = barra.getAttribute("data-ob-lote"); // sin nombre, es la de la tabla donde está
  const marco = de ? elemento(de) : barra.closest(".ob-tabla-marco");
  if (!marco) return;
  barra.hidden = true;
  if (!barra.getAttribute("role")) barra.setAttribute("role", "toolbar");
  if (!barra.getAttribute("aria-label")) barra.setAttribute("aria-label", "Acciones con lo elegido");
  // Cuántas van, cuánto suman, elegir el resto y soltar: si no están escritas, se ponen solas
  if (!$("[data-ob-lote-cuenta]", barra))
    barra.insertAdjacentHTML(
      "afterbegin",
      `<span class="ob-lote__cuenta"><b data-ob-lote-cuenta>0</b> <span data-ob-lote-palabra>elegidos</span></span>${$("[data-ob-lote-todos]", barra) ? "" : '<button type="button" class="ob-lote__todos" data-ob-lote-todos hidden></button>'}<span class="ob-lote__division" aria-hidden="true"></span>`
    );
  if (!$("[data-ob-lote-soltar]", barra))
    barra.insertAdjacentHTML("beforeend", `<button type="button" class="ob-boton ob-boton--fantasma ob-boton--icono ob-boton--sm" data-ob-lote-soltar aria-label="Soltar la selección">${icono("cerrar", 14)}</button>`);
  const cuenta = $("[data-ob-lote-cuenta]", barra);
  const palabra = $("[data-ob-lote-palabra]", barra);
  const botonTodos = $("[data-ob-lote-todos]", barra);
  let cifras = null; // una por cada columna que suma
  const pintarSumas = (sumas) => {
    // La moneda va delante del número; las demás unidades, detrás
    const delante = (u) => /^([A-Z]{3}|\p{Sc})$/u.test(u);
    const unidad = (u) => `<span class="ob-lote__unidad">${escapar(u)}</span>`;
    cifras ??= sumas.map(({ unidad: u, decimales }) => {
      const s = crear("span", "ob-lote__suma", `${delante(u) ? unidad(u) : ""}<b data-decimales="${decimales}"></b>${delante(u) ? "" : unidad(u)}`);
      (botonTodos || $(".ob-lote__division", barra)).before(s);
      return $("b", s);
    });
    cifras.forEach((el, i) => {
      el.setAttribute("data-decimales", sumas[i].decimales);
      O.cifra(el, sumas[i].valor);
    });
  };
  let reloj = 0;
  marco.addEventListener("ob:eleccion", (e) => {
    const { cuenta: n, total, todas, sumas } = e.detail;
    if (n) {
      clearTimeout(reloj);
      const enPagina = deTabla(marco).filas().length;
      const sinOferta = todas || n < enPagina || total <= enPagina;
      const pintar = () => {
        if (cuenta) cuenta.textContent = formatear(n, 0);
        if (palabra) palabra.textContent = n === 1 ? "elegido" : "elegidos";
        if (botonTodos) {
          botonTodos.hidden = sinOferta;
          botonTodos.textContent = `Elegir los ${formatear(total, 0)} que coinciden`;
        }
        pintarSumas(sumas);
      };
      if (barra.hidden || barra.getAttribute("data-estado") === "cerrando") {
        barra.hidden = false;
        barra.setAttribute("data-estado", "abierto");
        pintar();
      } else if (botonTodos && botonTodos.hidden !== sinOferta) transformar(barra, pintar); // al ofrecer las demás crece, no salta
      else pintar();
    } else if (!barra.hidden && barra.getAttribute("data-estado") !== "cerrando") {
      if (barra.contains(doc.activeElement)) enfocar($("tr[data-fila][tabindex='0']", marco));
      barra.setAttribute("data-estado", "cerrando");
      reloj = setTimeout(() => {
        barra.hidden = true;
        barra.removeAttribute("data-estado");
        cifras?.forEach((el) => O.cifra(el, 0)); // la próxima vez la suma sube desde cero
      }, reducido() ? 0 : tiempo("--t-salida", 140));
    }
  });
  barra.addEventListener("click", (e) => {
    if (e.target.closest("[data-ob-lote-soltar]")) O.tabla.soltar(marco);
    else if (e.target.closest("[data-ob-lote-todos]")) deTabla(marco).elegirTodas();
  });
}

/* ========================================================================================== */
/* Paginación                                                                                    */
/* ========================================================================================== */
function paginasVisibles(actual, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const set = new Set([0, total - 1, actual - 1, actual, actual + 1]);
  if (actual <= 2) [1, 2, 3].forEach((p) => set.add(p));
  if (actual >= total - 3) [total - 4, total - 3, total - 2].forEach((p) => set.add(p));
  const lista = [...set].filter((p) => p >= 0 && p < total).sort((a, b) => a - b);
  return lista.flatMap((p, i) => (i && p - lista[i - 1] > 1 ? ["hueco", p] : [p]));
}
/** Dibuja la paginación: Obsidiana.paginacion(nav, { pagina: 0, total: 12, alCambiar }). */
O.paginacion = (cual, op = {}) => {
  const nav = elemento(cual);
  if (!nav) return null;
  const estado = { pagina: op.pagina || 0, total: Math.max(1, op.total || 1) };
  nav.classList.add("ob-paginacion");
  if (!nav.getAttribute("aria-label")) nav.setAttribute("aria-label", "Paginación");
  const boton = (p, nombre, contenido, extra = "") => `<button type="button" class="ob-paginacion__boton" data-p="${p}" aria-label="${nombre}"${extra}>${contenido}</button>`;
  const pintar = () => {
    const p = estado.pagina;
    const teniaFoco = nav.contains(doc.activeElement);
    nav.innerHTML =
      boton(p - 1, "Página anterior", icono("chevron-izquierda", 16), p === 0 ? " disabled" : "") +
      paginasVisibles(p, estado.total)
        .map((x) => (x === "hueco" ? '<span class="ob-paginacion__hueco" aria-hidden="true">·</span>' : boton(x, `Página ${x + 1}`, x + 1, x === p ? ' aria-current="page"' : "")))
        .join("") +
      boton(p + 1, "Página siguiente", icono("chevron-derecha", 16), p >= estado.total - 1 ? " disabled" : "");
    if (teniaFoco) enfocar($('[aria-current="page"]', nav)); // los botones son otros: sin esto se perdería
  };
  if (!nav.__obPaginacion) {
    nav.addEventListener("click", (e) => {
      const b = e.target.closest("[data-p]");
      if (b && !b.disabled) nav.__obPaginacion.ir(Number(b.getAttribute("data-p")));
    });
  }
  nav.__obPaginacion = {
    ir(p) {
      const n = limitar(p, 0, estado.total - 1);
      if (n === estado.pagina) return;
      estado.pagina = n;
      pintar();
      op.alCambiar?.(n);
      emitir(nav, "pagina", { pagina: n });
    }
  };
  pintar();
  return {
    fijar(pagina, total) {
      if (total != null) estado.total = Math.max(1, total);
      estado.pagina = limitar(pagina, 0, estado.total - 1);
      pintar();
    }
  };
};

/* ========================================================================================== */
/* Filtros de dos niveles con fichas                                                             */
/* ========================================================================================== */
function iniciarFiltros(pop) {
  const cats = $$(".ob-filtros__categoria", pop);
  const paneles = $$(".ob-filtros__panel", pop);
  const umbral = Number(pop.getAttribute("data-umbral") || 6);
  const soloVisibles = pop.getAttribute("data-seleccionar-todo") === "visibles";
  const fichas = pop.getAttribute("data-fichas") ? $(pop.getAttribute("data-fichas")) : null;
  const contador = pop.getAttribute("data-contador") ? $(pop.getAttribute("data-contador")) : null;
  const resumen = $(".ob-filtros__resumen", pop);
  const limpiar = $("[data-ob-filtros-limpiar]", pop);
  const idDe = (el) => el.getAttribute("data-categoria");
  const catDe = (id) => cats.find((c) => idDe(c) === id);
  const nombreDe = (id) => (catDe(id) ? ($(".ob-filtros__categoria-texto", catDe(id)) || catDe(id)).textContent.trim() : id);
  const opcionesDe = (panel) => $$(".ob-filtros__lista .ob-filtros__opcion:not(.ob-filtros__opcion--todo)", panel);
  const inputDe = (o) => $("input", o);
  const textoDe = (o) => $(".ob-filtros__opcion-texto", o)?.textContent.trim() || inputDe(o).value;

  // Estructura: búsqueda (si hay muchas), «Seleccionar todo» y lista
  paneles.forEach((panel) => {
    let lista = $(".ob-filtros__lista", panel);
    if (!lista) {
      lista = crear("div", "ob-filtros__lista");
      lista.append(...$$(":scope > .ob-filtros__opcion", panel));
      panel.appendChild(lista);
    }
    const nombre = nombreDe(idDe(panel)).toLowerCase();
    lista.prepend(crear("label", "ob-filtros__opcion ob-filtros__opcion--todo", `${casilla("data-todo")}Seleccionar todo`), crear("div", "ob-filtros__division"));
    if (opcionesDe(panel).length >= umbral) {
      const caja = crear("div", "ob-filtros__buscar", icono("buscar", 14));
      const inp = crear("input");
      inp.type = "text";
      inp.placeholder = `Buscar en ${nombre}`;
      inp.setAttribute("aria-label", inp.placeholder);
      caja.appendChild(inp);
      lista.before(caja);
      inp.addEventListener("input", () => {
        const t = normalizar(inp.value);
        opcionesDe(panel).forEach((o) => (o.hidden = !!t && !normalizar(o.textContent).includes(t)));
        const hay = opcionesDe(panel).some((o) => !o.hidden);
        $(".ob-filtros__vacio", lista)?.remove();
        if (!hay) lista.appendChild(crear("p", "ob-filtros__vacio", "Sin resultados"));
        sincronizar();
      });
    }
    panel.setAttribute("role", "tabpanel");
  });

  const seleccion = () => {
    const s = {};
    paneles.forEach((panel) => {
      const v = opcionesDe(panel).map(inputDe).filter((i) => i?.checked).map((i) => i.value);
      if (v.length) s[idDe(panel)] = v;
    });
    return s;
  };
  const fichaDe = (id) => fichas && $(`.ob-ficha[data-categoria="${id}"]:not([data-estado="saliendo"])`, fichas);
  /** Lo elegido en pocas palabras: uno o dos nombres, «Altamira y 3 más» o «todos menos Altamira». */
  const enPalabras = (panel) => {
    const [si, no] = [true, false].map((marcada) => opcionesDe(panel).filter((o) => inputDe(o).checked === marcada).map(textoDe));
    if (si.length > 2 && no.length === 1) return `todos menos ${no[0]}`;
    return si.length <= 2 ? si.join(", ") : `${si[0]} y ${si.length - 1} más`;
  };
  // Dentro de una tabla, las fichas van en un renglón del encabezado que se desenrolla con la primera y se cierra con
  // la última. Las filas bajan pegadas a su borde
  const renglon = fichas?.closest(".ob-tabla__filtros");
  const abrirRenglon = (si) => {
    renglon.hidden = !si;
    renglon.closest(".ob-tabla-desplazable").toggleAttribute("data-filtrada", si);
  };
  if (renglon) abrirRenglon(false);
  const correr = (cambio) => {
    if (!renglon) return cambio();
    const abre = renglon.hidden;
    deTabla(renglon.closest("[data-ob-tabla]")).mover(() => (cambio(), abrirRenglon(fichas.childElementCount > 0)));
    if (abre) desenrollar(renglon);
  };
  const pintarFichas = (s) => {
    if (!fichas) return;
    paneles.forEach((panel) => {
      const id = idDe(panel);
      let f = fichaDe(id);
      if (!s[id]) {
        if (!f) return;
        const otras = Array.from(fichas.children).filter((x) => x !== f && x.getAttribute("data-estado") !== "saliendo");
        const alLado = [f.nextElementSibling, f.previousElementSibling].find((x) => otras.includes(x));
        if (f.contains(doc.activeElement)) enfocar(alLado ? $("button", alLado) : $(`[data-ob-popover="${pop.id}"]`));
        if (renglon && !otras.length) return correr(() => fichas.replaceChildren()); // la última se va con su renglón
        f.setAttribute("data-estado", "saliendo");
        setTimeout(() => flip(otras, () => f.remove()), reducido() ? 0 : tiempo("--t-salida", 140));
        return;
      }
      const nombre = nombreDe(id);
      if (!f) {
        f = crear(
          "span",
          "ob-ficha",
          `<span class="ob-ficha__categoria">${escapar(nombre)}</span><span class="ob-ficha__valor"></span>` +
            `<button type="button" class="ob-ficha__cerrar" aria-label="Quitar filtro ${escapar(nombre)}">${icono("cerrar", 12)}</button>`
        );
        f.setAttribute("data-categoria", id);
        f.setAttribute("data-estado", "entrando");
        $("button", f).addEventListener("click", () => {
          opcionesDe(panel).forEach((o) => (inputDe(o).checked = false));
          sincronizar(true);
        });
        correr(() => fichas.appendChild(f));
      }
      $(".ob-ficha__valor", f).textContent = enPalabras(panel);
      f.title = `${nombre}: ${s[id].map((v) => textoDe(opcionesDe(panel).find((o) => inputDe(o).value === v))).join(", ")}`;
    });
  };
  const alcanceDe = (panel) => (soloVisibles ? opcionesDe(panel).filter((o) => !o.hidden) : opcionesDe(panel));
  const sincronizar = (avisar) => {
    const s = seleccion();
    let total = 0;
    paneles.forEach((panel) => {
      const n = (s[idDe(panel)] || []).length;
      total += n;
      const cat = catDe(idDe(panel));
      if (cat) {
        let cont = $(".ob-contador", cat);
        if (n && !cont) cat.appendChild((cont = crear("span", "ob-contador")));
        if (cont) n ? (cont.textContent = n) : cont.remove();
      }
      const alcance = alcanceDe(panel);
      const marcadas = alcance.filter((o) => inputDe(o).checked).length;
      const todo = $("[data-todo]", panel);
      todo.checked = alcance.length > 0 && marcadas === alcance.length;
      todo.indeterminate = marcadas > 0 && marcadas < alcance.length;
    });
    if (contador) {
      contador.textContent = total;
      contador.hidden = !total;
      contador.closest(".ob-boton")?.toggleAttribute("data-filtrando", total > 0);
    }
    if (resumen) resumen.textContent = total === 0 ? "Sin filtros activos" : `${total} ${total === 1 ? "valor elegido" : "valores elegidos"}`;
    if (limpiar) limpiar.disabled = total === 0;
    pintarFichas(s);
    if (avisar) emitir(pop, "filtros", { seleccion: s, total });
  };
  pop.addEventListener("change", (e) => {
    if (e.target.hasAttribute("data-todo")) {
      const alcance = alcanceDe(e.target.closest(".ob-filtros__panel"));
      const completo = alcance.every((o) => inputDe(o).checked);
      alcance.forEach((o) => (inputDe(o).checked = !completo));
    }
    sincronizar(true);
  });
  // Las categorías son pestañas verticales
  const mostrar = (cat, foco) => {
    cats.forEach((c) => {
      c.setAttribute("aria-selected", c === cat ? "true" : "false");
      c.tabIndex = c === cat ? 0 : -1;
    });
    paneles.forEach((p) => (p.hidden = idDe(p) !== idDe(cat)));
    if (foco) enfocar(cat);
  };
  cats.forEach((c) => {
    c.setAttribute("role", "tab");
    const panel = paneles.find((p) => idDe(p) === idDe(c));
    if (panel) {
      c.setAttribute("aria-controls", asegurarId(panel, "filtro-panel"));
      panel.setAttribute("aria-labelledby", asegurarId(c, "filtro-cat"));
    }
    c.addEventListener("click", () => mostrar(c, false));
  });
  const carril = $(".ob-filtros__categorias", pop);
  if (carril) {
    carril.setAttribute("role", "tablist");
    carril.setAttribute("aria-orientation", "vertical");
    carril.addEventListener("keydown", (e) => {
      const d = destinoFlechas(e, cats);
      if (!d) return;
      e.preventDefault();
      mostrar(d, true);
    });
  }
  if (cats.length) mostrar(cats.find((c) => c.getAttribute("aria-selected") === "true") || cats[0], false);

  /** La opción de una categoría, por su valor o por lo que dice. */
  const buscarOpcion = (id, valor) => {
    const panel = paneles.find((p) => idDe(p) === id);
    const o = panel && (opcionesDe(panel).find((x) => inputDe(x).value === valor) || opcionesDe(panel).find((x) => normalizar(textoDe(x)) === normalizar(valor)));
    return o ? { panel, o, texto: textoDe(o) } : null;
  };
  pop.__obFiltros = {
    buscar: buscarOpcion,
    limpiar() {
      $$('.ob-filtros__lista input[type="checkbox"]', pop).forEach((i) => (i.checked = false));
      sincronizar(true);
    },
    poner(id, valor, { desde, menos = false } = {}) {
      const { panel, o } = buscarOpcion(id, valor) || {};
      if (!o) return false;
      const salida = salidaDe(desde);
      opcionesDe(panel).forEach((x) => (inputDe(x).checked = (x === o) !== menos));
      sincronizar(true);
      llegarAFicha(fichaDe(id), salida);
      return true;
    }
  };
  limpiar?.addEventListener("click", pop.__obFiltros.limpiar);
  sincronizar(false);
}
/** Lo que se tocó viaja hasta su ficha, que ya está en su sitio. */
function llegarAFicha(ficha, salida) {
  if (!ficha || !salida?.rect.width || reducido()) return;
  ficha.removeAttribute("data-estado"); // no aparece: es lo que llega
  viajar(salida.rect, ficha.getBoundingClientRect(), { cara: salida.cara, llega: "var(--boton-2)", radio: 6 });
  animar(ficha, [{ opacity: 0 }, { opacity: 0, offset: 0.72 }, { opacity: 1 }], { duration: tiempo("--t-morfo", 480) });
}
O.filtros = {
  limpiar: (pop) => elemento(pop)?.__obFiltros?.limpiar(),
  /**
   * Deja en una categoría solo ese valor, o todos menos ese con `menos`. Lo que se tocó (`desde`: un elemento
   * o { rect, cara }) viaja hasta volverse la ficha: poner("filtros", "cliente", "Altamira", { desde: celda }).
   */
  poner: (pop, categoria, valor, op) => !!elemento(pop)?.__obFiltros?.poner(categoria, valor, op)
};
// Un botón fuera del popover también los quita: <button data-ob-filtros-limpiar="filtros">. En React lo hace su botón
// solo sin React
doc.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-ob-filtros-limpiar]:not([data-ob-filtros-limpiar=''])");
  if (b) O.filtros.limpiar(b.getAttribute("data-ob-filtros-limpiar"));
});

/* --- Del dato al filtro --------------------------------------------------------------------------- */
/*
 * En el menú contextual de una tabla, <div role="group" data-ob-filtrar="filtros"></div> se llena con la celda
 * tocada: «Solo Altamira» y «Todos menos Altamira». La columna y la categoría se encuentran por su nombre:
 * el data-id del encabezado y el data-categoria del filtro. Si la columna no se filtra, no aparece nada.
 */
let datoTocado = null; // { pop, categoria, valor, celda }
// solo sin React
doc.addEventListener(
  "contextmenu",
  (e) => {
    const zona = e.target.closest?.("[data-ob-menu-contextual]");
    const grupo = zona && $("[data-ob-filtrar]", elemento(zona.getAttribute("data-ob-menu-contextual")));
    if (!grupo) return;
    const celda = e.target.closest("td");
    const pop = elemento(grupo.getAttribute("data-ob-filtrar"));
    const categoria = celda && $$("thead th", celda.closest("table"))[celda.cellIndex]?.getAttribute("data-id");
    const valor = celda && (esVacia(textoCelda(celda)) ? "" : textoCelda(celda));
    const encontrada = categoria && pop?.__obFiltros?.buscar(categoria, valor);
    datoTocado = encontrada ? { pop, categoria, valor, celda } : null;
    const opcion = (nombre, dibujo, menos) =>
      `<button type="button" class="ob-menu__elemento" role="menuitem"${menos ? " data-menos" : ""}>${icono(dibujo, 16)}<span class="ob-menu__texto">${escapar(nombre)}</span></button>`;
    const texto = encontrada && (valor ? encontrada.texto : encontrada.texto.toLowerCase());
    grupo.innerHTML = encontrada ? opcion(`Solo ${texto}`, "filtro") + opcion(`Todos menos ${texto}`, "ocultar", true) + '<div class="ob-menu__separador" role="separator"></div>' : "";
  },
  true
);
// solo sin React
doc.addEventListener("ob:seleccion", (e) => {
  const it = e.detail.elemento;
  if (!it?.closest?.("[data-ob-filtrar]") || !datoTocado) return;
  const { pop, categoria, valor, celda } = datoTocado;
  O.filtros.poner(pop, categoria, valor, { desde: celda, menos: it.hasAttribute("data-menos") });
});
