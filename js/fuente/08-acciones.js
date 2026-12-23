/* ========================================================================================== */
/* Transformar: lo que cambia de sitio o de tamaño se mueve desde donde estaba (FLIP)            */
/* ========================================================================================== */
/**
 * Mide, aplica el cambio y anima cada elemento desde su sitio anterior al nuevo. Si uno iba de camino,
 * sigue desde donde se ve. `encima`: true, el que más se mueve tapa a los demás; o una función que dice
 * la capa de cada uno.
 */
function flip(elementos, cambio, { duracion, token = "--curva-morfo", encima } = {}) {
  const lista = Array.from(elementos);
  if (reducido()) return cambio();
  const antes = lista.map((el) => el.getBoundingClientRect()); // donde se ve ahora, aunque vaya de camino
  lista.forEach((el) => el.__obFlip?.cancel()); // se suelta: lo que sigue se mide en su sitio de verdad
  cambio();
  const op = { duration: duracion || tiempo("--t-vista", 240) * 1.4, easing: curva(token) };
  const despues = lista.map((el) => (el.isConnected ? el.getBoundingClientRect() : null)); // primero se mide todo
  const pasos = lista.map((el, i) => (despues[i]?.width && antes[i].width ? [antes[i].left - despues[i].left, antes[i].top - despues[i].top] : [0, 0]));
  lista.forEach((el, i) => {
    const [dx, dy] = pasos[i];
    // La que más se mueve pasa por encima de las demás
    const z = encima === true ? Math.round(Math.abs(dy)) : encima?.(el);
    const capa = z ? { zIndex: z } : {};
    el.__obFlip = Math.abs(dx) + Math.abs(dy) >= 1 ? animar(el, [{ translate: `${dx}px ${dy}px`, ...capa }, { translate: "0 0", ...capa }], op) : null;
  });
}
/** Lo mismo para una pieza suelta que cambia de tamaño: crece o se recoge sin saltar. */
function transformar(el, cambio) {
  const llevar = mirarForma(el);
  cambio();
  llevar();
}
/** Mira cuánto mide y devuelve cómo llevarla, después del cambio, de ese tamaño al nuevo. */
function mirarForma(el) {
  if (reducido() || !visible(el)) return () => {};
  const a = el.getBoundingClientRect();
  el.__obForma?.cancel();
  return () => {
    const d = el.getBoundingClientRect();
    if (Math.abs(a.width - d.width) + Math.abs(a.height - d.height) < 2) return;
    el.__obForma = animar(
      el,
      [
        { width: `${a.width}px`, height: `${a.height}px`, maxWidth: "none", minWidth: 0 },
        { width: `${d.width}px`, height: `${d.height}px`, maxWidth: "none", minWidth: 0 }
      ],
      { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") }
    );
    el.setAttribute("data-cambia", "");
    const mia = el.__obForma;
    mia?.finished.then(() => el.__obForma === mia && el.removeAttribute("data-cambia"), () => {});
  };
}
/** Para quien no puede pasar el cambio en una función (el kit de React): se mira antes de pintar y se lleva después. */
O.movimiento.forma = mirarForma;

/** Una cara lisa del tamaño de `a`, todavía fuera de la página. `sale` y `queda`: sus esquinas al salir y al llegar. */
function hacerCara(a, { cara, llega, sale, queda }) {
  const v = crear("i", "ob-viajero");
  v.setAttribute("aria-hidden", "true");
  v.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;--ob-radio-de:${sale};--ob-radio:${queda};--ob-de:${cara};--ob-a:${llega}`;
  return v;
}
/**
 * Una cara lisa que va de un sitio a otro y cambia de forma y de color. Solo transform y opacity:
 * no lleva texto adentro, así que estirarla no deforma nada.
 */
function viajar(de, a, { cara, llega = cara, radio = 8, retraso = 0, duracion = tiempo("--t-morfo", 480) } = {}) {
  if (reducido() || !a.width || !a.height) return Promise.resolve();
  // Mide lo del más grande de los dos: se encoge, nunca se estira, y así su canto no sale borroso
  const [w, h] = [Math.max(de.width, a.width), Math.max(de.height, a.height)];
  const esquina = (r) => `${(radio * w) / Math.max(r.width, 1)}px / ${(radio * h) / Math.max(r.height, 1)}px`;
  const en = (r) => ({ transform: `translate(${r.left - a.left}px, ${r.top - a.top}px) scale(${r.width / w}, ${r.height / h})` });
  const v = hacerCara({ left: a.left, top: a.top, width: w, height: h }, { cara, llega, sale: esquina(de), queda: esquina(a) });
  doc.body.appendChild(v);
  const op = { duration: duracion, delay: retraso, fill: "both" };
  const viaje = animar(v, [en(de), en(a)], { ...op, easing: curva("--curva-morfo") });
  animar(v, [{ opacity: 0 }, { opacity: 1 }], { ...op, pseudoElement: "::after", easing: "cubic-bezier(0.4, 0, 0.6, 1)" });
  const fin = () => v.remove();
  return viaje ? viaje.finished.then(fin, fin) : Promise.resolve(fin());
}
/** Lo que hace falta saber de una pieza para que otra salga de ella o llegue a ser ella: sitio, color, esquina y fuerza. */
function comoSeVe(el, r = el.getBoundingClientRect()) {
  const cs = getComputedStyle(el);
  // De qué color viaja: --ob-viaje si lo declara, o su cara
  return { r, cara: cs.getPropertyValue("--ob-viaje").trim() || cs.getPropertyValue("--cara").trim() || cs.backgroundColor, radio: parseFloat(cs.borderTopLeftRadius) || 6, fuerza: Number(cs.opacity) };
}
/** Una curva de los tokens como función, para repartir con ella los fotogramas a mano. */
const porLaCurva = (token) => {
  const v = (curva(token).match(/-?[\d.]+/g) || [0, 1]).map(Number);
  return (t) => {
    const x = limitar(t, 0, 1) * (v.length - 1);
    const i = Math.floor(x);
    return v[i] + ((v[i + 1] ?? v[i]) - v[i]) * (x - i);
  };
};
/** Un solo reloj para todas las que viajan: cada una se queda quieta al llegar y hay un único final, no veinte. */
const relojDeViaje = (lista) => {
  const dura = tiempo("--t-morfo", 480) * 1.2;
  return { dura, total: dura + Math.max(0, ...lista.map((x) => x.retraso || 0)) };
};
const LLEGO = 0.84; // en este punto del viaje la cara ya está quieta: se desvanece y deja ver la pieza
/**
 * Piezas que ya están puestas llegan a su sitio pasando por el guion, igual que los estados: lo que había en
 * `de` se pliega hasta ser una raya, la raya corre y ahí se abre. Así, aunque se muden veinte a la vez, lo que
 * se cruza son rayas. Se pliegan todas juntas; `retraso` es lo que cada una espera para correr.
 * lista: [{ el, de, a, clave, retraso, nace }], con `de` y `a` como los da comoSeVe(). Devuelve sus animaciones.
 */
function llegar(lista) {
  const { dura, total } = relojDeViaje(lista);
  const avance = porLaCurva("--curva-morfo");
  const raya = 5;
  const caras = lista.map(({ de, a, clave }) => {
    // Las esquinas se ven a través del estirón: se escriben al revés, cada una para el momento en que se mira
    const [ex, ey] = [de.r.width / a.r.width, de.r.height / a.r.height];
    const media = (estiron, lado) => `${Math.min(Math.sqrt((de.radio / estiron) * a.radio), lado * 0.16)}px`;
    const enCamino = `${media(ex, a.r.width)} / ${media(ey, a.r.height)}`;
    const seAbre = ey < 1;
    const v = hacerCara(a.r, {
      cara: de.cara,
      llega: a.cara,
      sale: seAbre ? enCamino : `${de.radio / ex}px / ${de.radio / ey}px`,
      queda: seAbre ? `${a.radio}px` : enCamino
    });
    if (clave) v.setAttribute("data-clave", clave);
    return v;
  });
  doc.body.append(...caras); // todas de una: el navegador calcula su estilo una sola vez
  return lista.map(({ el, de: origen, a: destino, retraso = 0, nace }, k) => {
    const [de, a] = [origen.r, destino.r];
    const v = caras[k];
    v.__obFuerza = destino.fuerza;
    const en = (parte) => Math.min(1, (parte * dura + retraso) / total); // un momento de su viaje, en el reloj de todas
    const camino = Array.from({ length: 33 }, (_, i) => {
      const t = ((i / 32) * total) / dura;
      const mio = t - retraso / dura;
      const pliega = avance(t / 0.36);
      const corre = avance((mio - 0.12) / 0.6);
      const abre = avance((mio - 0.48) / 0.42);
      const w = de.width + (a.width - de.width) * corre;
      const h = raya + (de.height - raya) * (1 - pliega) + (a.height - raya) * abre;
      const x = (de.left + de.width / 2 - a.left) * (1 - corre) + (a.width / 2) * corre - w / 2;
      const y = (de.top + de.height / 2 - a.top) * (1 - corre) + (a.height / 2) * corre - h / 2;
      return { transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(w / a.width).toFixed(4)}, ${(h / a.height).toFixed(4)})` };
    });
    // El color lo pone la pieza más chica (por su porte entero, aunque se vea un trozo): la grande lo toma al plegarse
    // o lo suelta al abrirse. Lo que nace de un botón viaja con el color del botón
    const [empieza, termina] = nace || (a.porte ?? a.height) > (de.porte ?? de.height) ? [en(0.52), en(0.82)] : [0, (0.28 * dura) / total];
    const op = { duration: total, fill: "both" };
    const viaje = animar(v, camino, op);
    // Cada cara se funde sola, no el conjunto: así la tarjeta gráfica no arma una superficie aparte por pieza.
    // La primera cubre lo que había mientras empieza a plegarse, salvo que ya viniera en camino. Lo que un filtro
    // tiene apagado viaja apagado: la vista sigue a las que importan
    const [nada, sale, llega] = [0, origen.fuerza, destino.fuerza].map((opacity) => ({ opacity }));
    animar(v, [origen.entera ? sale : nada, { ...sale, offset: (0.16 * dura) / total }, { ...sale, offset: termina, easing: "step-start" }, nada], { ...op, pseudoElement: "::before" });
    animar(v, [nada, { ...nada, offset: empieza }, { ...llega, offset: termina }, { ...llega, offset: en(LLEGO) }, { ...nada, offset: en(1) }, nada], { ...op, pseudoElement: "::after" });
    const fin = () => v.remove();
    if (viaje) viaje.finished.then(fin, fin);
    else fin();
    if (a.oculto) return null; // quedó fuera de la vista: no hay nada que destapar
    // Sin último fotograma: termina en la opacidad que tenga la pieza, que puede estar apagada por un filtro
    return animar(el, [nada, { ...nada, offset: en(LLEGO), easing: "step-start" }], { duration: total });
  });
}
/** Una pieza recién puesta sale de lo que la llamó: llegar(ficha, boton). El botón suelta un guion que cae y se abre. */
O.movimiento.llegar = (cual, desde) => {
  const [el, origen] = [elemento(cual), elemento(desde)];
  if (el && visible(el) && !reducido() && origenDe(origen)) llegar([{ el, de: comoSeVe(origen), a: comoSeVe(el), nace: true }]);
};

let mudanza = null; // la que va en camino: { hacia, piezas, vieja, soltar }
/**
 * La misma cosa en otra vista. Lo que tenga el mismo data-id en `desde` y en `hacia` se convierte en lo otro,
 * y lo que lleve data-con="ese id" (su nombre en la lista) entra con ello. `cambio` esconde una vista y muestra
 * la otra; la que se va se desvanece en su sitio. Lo que quedó más abajo en su columna sale o llega por el
 * borde. Pedirlo a mitad de camino sigue desde donde iba cada pieza. Mientras dura, `hacia` lleva data-llega.
 * Devuelve una promesa.
 */
function mudar(desde, hacia, cambio) {
  if (reducido()) return Promise.resolve(cambio());
  const vanos = new Map(); // lo que deja ver cada contenedor, medido una sola vez
  const vano = (p) => {
    if (!p || p === doc.body) return [0, 0, window.innerWidth, window.innerHeight];
    if (vanos.has(p)) return vanos.get(p);
    let v = vano(p.parentElement);
    const e = getComputedStyle(p);
    if (e.overflowX !== "visible" || e.overflowY !== "visible") {
      const r = p.getBoundingClientRect();
      const tapa = (lado) => parseFloat(e[`scrollPadding${lado}`]) || 0; // lo que le cubren sus partes fijas
      v = [Math.max(v[0], r.left + tapa("Left")), Math.max(v[1], r.top + tapa("Top")), Math.min(v[2], r.right - tapa("Right")), Math.min(v[3], r.bottom - tapa("Bottom"))];
    }
    vanos.set(p, v);
    return v;
  };
  /** El trozo que se ve de una pieza. Si no se ve nada, una raya en el borde por donde quedó; por un lado, un punto. */
  const trozo = (el) => {
    const r = el.getBoundingClientRect();
    const [i, a, d, b] = vano(el.parentElement);
    const left = limitar(r.left, i, d - 2);
    const top = limitar(r.top, a, b - 2);
    const alto = Math.max(2, Math.min(r.bottom, b) - top);
    const aUnLado = r.right <= i || r.left >= d;
    return { left, top: aUnLado ? top + alto / 2 : top, width: Math.max(2, Math.min(r.right, d) - left), height: aUnLado ? 2 : alto, porte: r.height, oculto: aUnLado || r.bottom <= a || r.top >= b };
  };
  const piezas = (vista) => $$("[data-id]", vista).filter(visible).map((el) => [el.getAttribute("data-id"), el]);

  /* 1. Se mide lo que se va. Lo que iba en camino sale de donde está y del color que lleva */
  const antes = new Map(piezas(desde).map(([id, el]) => [id, comoSeVe(el, trozo(el))]));
  const enCamino = $$(".ob-viajero[data-clave]");
  enCamino.forEach((v) => {
    const cs = getComputedStyle(v);
    const parte = Math.round(getComputedStyle(v, "::after").opacity * 100);
    antes.set(v.getAttribute("data-clave"), { r: v.getBoundingClientRect(), cara: `color-mix(in oklab, ${cs.getPropertyValue("--ob-a")} ${parte}%, ${cs.getPropertyValue("--ob-de")})`, radio: 3, fuerza: v.__obFuerza, entera: true });
  });
  const r = desde.getBoundingClientRect();
  const { display, opacity } = getComputedStyle(desde);

  /* 2. Se cambia de vista y se mide lo que llega, en el orden en que se lee. La que se va sigue un instante en su
     sitio, ya sin ocupar lugar: así su texto se disuelve en vez de cortarse */
  enCamino.forEach((v) => v.remove());
  const otra = mudanza;
  otra?.piezas.forEach((a) => a?.pause());
  otra?.vieja?.cancel();
  otra?.soltar();
  otra?.hacia.removeAttribute("data-llega");
  const soltar = prestar(desde, { display, position: "absolute", width: `${r.width}px`, height: `${r.height}px`, margin: "0", translate: "none", "pointer-events": "none" });
  cambio();
  // Lo que `cambio` dejó a medio fundir se da por terminado: se mide como va a quedar
  hacia.getAnimations({ subtree: true }).forEach((x) => x instanceof CSSTransition && x.finish());
  vanos.clear();
  const llegan = piezas(hacia)
    .filter(([id]) => antes.has(id))
    .map(([clave, el]) => ({ el, clave, de: antes.get(clave), a: comoSeVe(el, trozo(el)) }))
    .filter(({ de, a }) => !(de.r.oculto && a.r.oculto)) // si no se ve ni al salir ni al llegar, no hay viaje
    .sort((x, y) => x.a.r.top - y.a.r.top || x.a.r.left - y.a.r.left);
  llegan.forEach((x, i) => (x.retraso = Math.min(i, 20) * 11));
  const q = desde.getBoundingClientRect();

  /* 3. Todo echa a andar */
  if (Math.abs(r.left - q.left) + Math.abs(r.top - q.top) > 0.5) desde.style.setProperty("translate", `${r.left - q.left}px ${r.top - q.top}px`, "important");
  const vieja = animar(desde, [{ opacity }, { opacity: 0 }], { duration: tiempo("--t-salida", 140), easing: "ease-out", fill: "forwards" });
  const seFue = () => {
    soltar();
    vieja?.cancel();
    otra?.piezas.forEach((a) => a?.cancel());
  };
  if (vieja) vieja.finished.then(seFue, seFue);
  else seFue();
  hacia.setAttribute("data-llega", "");
  const mias = [animar(hacia, [{ opacity: 0 }, {}], { duration: tiempo("--t-vista", 240), easing: "ease-out" }), ...llegar(llegan)];
  const esta = (mudanza = { hacia, piezas: mias, vieja, soltar });
  // El nombre de cada una entra cuando la suya está por llegar, con el mismo reloj
  const { dura, total } = relojDeViaje(llegan);
  const suave = curva("--curva");
  const [fuera, dentro] = [{ opacity: 0, translate: "-6px 0" }, { opacity: 1, translate: "0 0" }];
  llegan.forEach(({ a, clave, retraso }) => {
    if (a.r.oculto) return;
    const [sale, queda] = [0.48, 0.96].map((parte) => (parte * dura + retraso) / total);
    $$(`[data-con="${CSS.escape(clave)}"]`, hacia).forEach((x) =>
      mias.push(animar(x, [fuera, { ...fuera, offset: sale, easing: suave }, { ...dentro, offset: queda }, dentro], { duration: total }))
    );
  });
  return Promise.allSettled(mias.map((a) => a?.finished)).then(() => {
    if (mudanza !== esta) return; // la interrumpió otra, que ya se encarga
    mudanza = null;
    hacia.removeAttribute("data-llega");
  });
}
/* Lo que vuela va suelto en <body>: si a mitad de camino se cambia de página, se va con la que se cierra */
doc.addEventListener("ob:vista", () => $$(".ob-viajero, .ob-grafica__aire").forEach((v) => v.getAnimations({ subtree: true }).length && v.remove()));
/** Le presta a un elemento unos estilos que ganan a los de su hoja. Devuelve cómo quitárselos, una sola vez. */
function prestar(el, estilos) {
  let suyos = Object.keys(estilos).map((k) => [k, el.style.getPropertyValue(k), el.style.getPropertyPriority(k)]);
  for (const k in estilos) el.style.setProperty(k, estilos[k], "important");
  return () => {
    suyos.forEach(([k, v, p]) => (v ? el.style.setProperty(k, v, p) : el.style.removeProperty(k)));
    suyos = [];
  };
}

/**
 * Cambia un estado sin saltar: la forma vieja se aplasta hasta ser el guion y de ese guion sale la nueva.
 * `estado` es el data-estado y `texto` la palabra.
 */
function cambiarEstado(el, estado, texto) {
  const glifo = $(".ob-glifo", el);
  const palabra = Array.from(el.childNodes).find((n) => n.nodeType === 3 && n.data.trim()) || el.lastElementChild;
  const poner = () => (palabra.nodeType === 3 ? (palabra.data = texto) : (palabra.textContent = texto));
  if (!glifo || reducido() || !visible(el) || el.getAttribute("data-estado") === estado) return el.setAttribute("data-estado", estado), poner();
  const cs = getComputedStyle(glifo);
  const viejo = crear("span", "ob-glifo ob-glifo--sale");
  viejo.setAttribute("data-forma", ""); // la forma va escrita: ya no depende del estado
  viejo.style.cssText = `top:${glifo.offsetTop}px;left:${glifo.offsetLeft}px;color:${cs.color}`;
  viejo.style.setProperty("--ob-forma", cs.getPropertyValue("--ob-forma"));
  el.prepend(viejo);
  el.setAttribute("data-estado", estado);
  const raya = "translateY(28%) scaleY(0.26)"; // 12 px de alto pasan a 3, apoyados donde va el cursor; vale para cualquier tamaño
  const baja = animar(viejo, [{ transform: "none", opacity: 1 }, { transform: raya, opacity: 1, offset: 0.92 }, { transform: raya, opacity: 0 }], { duration: 130, fill: "both", easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" });
  animar(glifo, [{ transform: raya, opacity: 0 }, { transform: raya, opacity: 1, offset: 0.08 }, { transform: "none", opacity: 1 }], { duration: 260, delay: 120, fill: "backwards", easing: curva("--curva-morfo") });
  setTimeout(poner, 120); // la palabra cambia justo cuando las dos formas son una raya
  const fin = () => viejo.remove();
  baja ? baja.finished.then(fin, fin) : fin();
}
O.estado = (cual, estado, texto) => {
  const el = elemento(cual);
  // En una fila por la que va a pasar la luz, cambia cuando le llega (recorrerFilas)
  const falta = (el.closest("tr")?.__obLuz || 0) - performance.now();
  clearTimeout(el.__obEspera);
  if (falta > 1) el.__obEspera = setTimeout(() => cambiarEstado(el, estado, texto), falta);
  else cambiarEstado(el, estado, texto);
};

/* ========================================================================================== */
/* Botón con estados de acción: reposo → «Guardando_» → «Guardado»                               */
/* ========================================================================================== */
function prepararCaras(btn) {
  if ($(":scope > .ob-boton__caras", btn)) return;
  const reposo = crear("span", "ob-boton__cara ob-boton__cara--reposo");
  reposo.append(...btn.childNodes);
  const cargando = crear("span", "ob-boton__cara ob-boton__cara--cargando", '<span><span class="ob-boton__texto-cargando"></span><span class="ob-cursor" data-vivo></span></span>');
  const listo = crear(
    "span",
    "ob-boton__cara ob-boton__cara--listo",
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M5 12.5 10 17.5 19 7" pathLength="1"/></svg><span class="ob-boton__texto-listo"></span>'
  );
  [cargando, listo].forEach((c) => c.setAttribute("aria-hidden", "true"));
  const caras = crear("span", "ob-boton__caras");
  caras.append(reposo, cargando, listo);
  btn.appendChild(caras);
}
/** Cambia el estado de un botón: "reposo", "cargando" o "listo". El ancho no cambia. */
function estadoBoton(btn, estado, op = {}) {
  prepararCaras(btn);
  $(".ob-boton__texto-cargando", btn).textContent = op.textoCargando ?? btn.getAttribute("data-texto-cargando") ?? "";
  $(".ob-boton__texto-listo", btn).textContent = op.textoListo ?? btn.getAttribute("data-texto-listo") ?? (btn.classList.contains("ob-boton--icono") ? "" : "Listo");
  btn.setAttribute("data-estado", estado);
  $$(".ob-boton__cara", btn).forEach((c) => {
    if (c.classList.contains(`ob-boton__cara--${estado}`)) c.removeAttribute("aria-hidden");
    else c.setAttribute("aria-hidden", "true");
  });
  if (estado === "cargando") {
    btn.__obFoco ||= btn === doc.activeElement; // al apagarlo, el navegador le quita el foco
    btn.__obPrevio ??= btn.disabled;
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
  } else {
    btn.removeAttribute("aria-busy");
    if (btn.__obPrevio != null) btn.disabled = btn.__obPrevio;
    btn.__obPrevio = null;
    if (btn.__obFoco && doc.activeElement === doc.body) enfocar(btn);
    btn.__obFoco = false;
  }
}
O.boton = {
  estado: (btn, estado, op) => estadoBoton(elemento(btn), estado, op),
  /**
   * Secuencia completa: cargando → listo (1,6 s) → reposo. `trabajo` es una promesa o una función
   * que la devuelve. Si falla, vuelve a reposo y la promesa devuelta se rechaza.
   */
  async guardar(cual, trabajo, op = {}) {
    const btn = elemento(cual);
    estadoBoton(btn, "cargando", op);
    try {
      const v = await (typeof trabajo === "function" ? trabajo() : trabajo);
      estadoBoton(btn, "listo", op);
      setTimeout(() => estadoBoton(btn, "reposo", op), op.duracionListo || 1600);
      return v;
    } catch (error) {
      estadoBoton(btn, "reposo", op);
      throw error;
    }
  }
};

/* ========================================================================================== */
/* Copiar al portapapeles                                                                        */
/* ========================================================================================== */
O.copiar = (texto) => {
  // Al abrir el archivo con doble clic no hay portapapeles moderno: se copia desde un campo oculto
  const respaldo = () =>
    new Promise((resolver, rechazar) => {
      const t = crear("textarea");
      t.value = texto;
      t.readOnly = true;
      Object.assign(t.style, { position: "fixed", opacity: "0" });
      doc.body.appendChild(t);
      t.select();
      let ok = false;
      try {
        ok = doc.execCommand("copy");
      } catch {
        ok = false;
      }
      t.remove();
      if (ok) resolver();
      else rechazar(new Error("No se pudo copiar"));
    });
  return navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(texto).catch(respaldo) : respaldo();
};
doc.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-ob-copiar]");
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  const sel = b.getAttribute("data-ob-copiar");
  const texto = b.getAttribute("data-texto") ?? (sel ? $(sel) : $("code", b.closest(".ob-bloque-codigo") || b.parentNode))?.textContent ?? "";
  O.copiar(texto).then(
    () => {
      if (!b.classList.contains("ob-boton")) return O.aviso({ titulo: "Copiado", descripcion: texto.length < 60 ? texto : undefined, tono: "exito", duracion: 2200 });
      estadoBoton(b, "listo", { textoListo: b.getAttribute("data-texto-listo") ?? (b.classList.contains("ob-boton--icono") ? "" : "Copiado") });
      clearTimeout(b.__obCopia);
      b.__obCopia = setTimeout(() => estadoBoton(b, "reposo"), 1400);
    },
    () => O.aviso({ titulo: "No se pudo copiar", descripcion: "El navegador no dejó usar el portapapeles.", tono: "error" })
  );
});

/* ========================================================================================== */
/* Avisos: una pila con profundidad                                                              */
/* ========================================================================================== */
/*
 * El más nuevo va delante; los anteriores quedan detrás. Al pasar el cursor o entrar con el teclado
 * la pila se abre y el tiempo se detiene. Un aviso se descarta arrastrándolo hacia el lado.
 */
const ICONO_TONO = { exito: "exito", error: "error", alerta: "alerta", info: "info" };
const MAX_AVISOS = 8;
let cajaAvisos = null;

/* Ctrl Z deshace lo último que ofreció «Deshacer», aunque su aviso ya no esté */
const deshacibles = []; // { titulo, hacer }
doc.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || (e.key || "").toLowerCase() !== "z" || !deshacibles.length) return;
  if (e.target.closest?.("input, textarea, [contenteditable='true']")) return; // ahí manda el campo
  e.preventDefault();
  const ultimo = deshacibles.at(-1);
  ultimo.hacer();
  O.aviso({ titulo: `Deshecho: ${ultimo.titulo}`, tono: "info", duracion: 2600 }); // puede empezar por un código o un nombre
});

/**
 * Con una ventana abierta, los avisos y los procesos suben por encima de su pie: nunca quedan sobre «Guardar».
 * Se mide la ventana ya en su sitio (offset no cuenta el transform), aunque todavía venga creciendo desde su botón.
 */
function despejarPie() {
  const cajas = [cajaAvisos, cajaProcesos].filter((c) => c?.isConnected);
  if (!cajas.length) return;
  const capa = modales.at(-1)?.el || $$('[role$="dialog"][data-state="open"]').at(-1); // las de React las abre otro
  const pie = capa && $(":is(.ob-ventana__pie, .ob-dialogo__pie, .ob-cajon__pie)", capa);
  let arriba = 0;
  for (let e = pie; e; e = e.offsetParent) arriba += e.offsetTop;
  const estorba = pie && arriba + pie.offsetHeight > window.innerHeight - 96;
  const sube = estorba ? `${window.innerHeight - arriba + 12}px` : "0px";
  for (const c of cajas) {
    if ((c.style.getPropertyValue("--ob-sube") || "0px") === sube) continue;
    const antes = c.getBoundingClientRect().bottom;
    c.style.setProperty("--ob-sube", sube);
    const salto = c.childElementCount && !reducido() ? antes - c.getBoundingClientRect().bottom : 0;
    if (salto) animar(c, [{ translate: `0 ${salto}px` }, { translate: "0 0" }], { duration: tiempo("--t-ventana", 380), easing: curva("--curva") });
  }
}
window.addEventListener("resize", despejarPie, { passive: true });

function asegurarAvisos() {
  if (cajaAvisos?.isConnected) return cajaAvisos;
  cajaAvisos = crear("section", "ob-avisos");
  cajaAvisos.setAttribute("aria-label", "Avisos");
  const abrir = (si) => () => cajaAvisos.toggleAttribute("data-abierta", si || cajaAvisos.matches(":focus-within"));
  cajaAvisos.addEventListener("pointerover", abrir(true));
  cajaAvisos.addEventListener("pointerleave", abrir(false));
  cajaAvisos.addEventListener("focusin", abrir(true));
  cajaAvisos.addEventListener("focusout", () => setTimeout(abrir(cajaAvisos.matches(":hover")), 0));
  // En otra pestaña el tiempo también se detiene: al volver, los avisos siguen ahí
  doc.addEventListener("visibilitychange", () => cajaAvisos.toggleAttribute("data-pausa", doc.hidden));
  doc.body.appendChild(cajaAvisos);
  return cajaAvisos;
}
function colocarAvisos() {
  const vivos = $$('.ob-aviso:not([data-estado="saliendo"], [data-estado="recogiendo"])', cajaAvisos).reverse();
  // Se miden todos de una vez, y cada uno vuelve al alto que tenía: de ahí sale la transición
  const van = vivos.map((a) => getComputedStyle(a).height); // aunque vaya a medio camino
  vivos.forEach((a) => (a.style.height = "auto"));
  const altos = vivos.map((a) => a.offsetHeight);
  vivos.forEach((a, i) => (a.style.height = van[i]));
  reflujo(cajaAvisos);
  vivos.forEach((a) => (a.style.height = ""));
  let altura = 0;
  vivos.forEach((a, i) => {
    a.style.setProperty("--ob-puesto", Math.min(i, 3));
    a.style.setProperty("--ob-altura", `${altura}px`);
    a.style.setProperty("--ob-alto", `${altos[i]}px`);
    a.toggleAttribute("data-detras", i > 0);
    a.toggleAttribute("data-hundido", i > 2);
    altura += altos[i] + 8;
  });
  cajaAvisos.style.setProperty("--ob-alto-frente", `${altos[0] || 0}px`);
  cajaAvisos.style.setProperty("--ob-alto-pila", `${Math.max(0, altura - 8)}px`);
  despejarPie();
  if (!vivos.length) cajaAvisos.removeAttribute("data-abierta");
}

/* F6 lleva el foco a los avisos (o a los procesos) y, otra vez, lo devuelve a donde estaba */
let antesDeAvisos = null;
doc.addEventListener("keydown", (e) => {
  if (e.key !== "F6" || e.ctrlKey || e.metaKey || e.altKey) return;
  const zonas = $$(".ob-avisos, .ob-procesos").filter((z) => enfocables(z).length);
  if (!zonas.length) return;
  e.preventDefault();
  if (zonas.some((z) => z.contains(doc.activeElement))) return enfocar(antesDeAvisos);
  antesDeAvisos = doc.activeElement;
  enfocar(enfocables(zonas[0])[0]);
});

/**
 * Muestra un aviso abajo a la derecha. opciones: titulo, descripcion, tono (exito, error,
 * alerta, info, cargando), duracion (ms; 0 = hasta cerrarlo), progreso (0–1, operaciones largas),
 * accion { texto, hacer }, cerrable. Devuelve { elemento, actualizar(opciones), cerrar() }.
 */
O.aviso = (opciones) => {
  const op = typeof opciones === "string" ? { titulo: opciones } : { ...opciones };
  const caja = asegurarAvisos();
  const el = crear("div", "ob-aviso");
  let cerrado = false;
  const vuelta = op.accion && /^deshacer$/i.test(op.accion.texto) ? { titulo: op.titulo || "", hacer: () => actuar() } : null;
  if (vuelta && deshacibles.push(vuelta) > 30) deshacibles.shift();
  let sacarDeCampana = null;
  const actuar = () => {
    if (vuelta) deshacibles.splice(deshacibles.indexOf(vuelta), 1);
    sacarDeCampana?.(); // pudo hacerse con Ctrl Z cuando ya estaba guardado
    loQueHace(op.accion)?.();
    cerrar();
  };

  const duracion = () => {
    if (op.duracion != null) return op.duracion;
    if (op.tono === "cargando" || typeof op.progreso === "number") return 0;
    return op.tono === "error" ? 8000 : op.accion ? 7000 : 5000;
  };
  const cerrar = () => {
    if (cerrado) return;
    cerrado = true;
    const teniaFoco = el.contains(doc.activeElement);
    el.setAttribute("data-estado", "saliendo");
    if (teniaFoco) regresarFoco();
    colocarAvisos();
    setTimeout(() => el.remove(), reducido() ? 0 : tiempo("--t-salida", 140) + 20);
    op.alCerrar?.();
  };
  const pintar = () => {
    const tono = op.tono || "info";
    el.setAttribute("data-tono", tono);
    el.setAttribute("role", tono === "error" ? "alert" : "status");
    const ms = duracion();
    let pie = "";
    if (typeof op.progreso === "number") {
      pie =
        `<div class="ob-aviso__progreso" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(op.progreso * 100)}">` +
        `<div class="ob-aviso__progreso-barra" style="--ob-progreso:${limitar(op.progreso, 0, 1)}"></div></div>`;
    } else if (ms) {
      pie = `<div class="ob-aviso__progreso" data-cuenta aria-hidden="true" style="--ob-duracion:${ms}ms"><div class="ob-aviso__progreso-barra"></div></div>`;
    }
    const acciones =
      (op.accion ? `<button type="button" class="ob-boton ob-boton--secundario ob-boton--sm" data-accion>${escapar(op.accion.texto)}</button>` : "") +
      (op.cerrable || (!ms && tono !== "cargando") ? `<button type="button" class="ob-boton ob-boton--icono ob-boton--sm" data-cerrar aria-label="Cerrar aviso">${icono("cerrar", 14)}</button>` : "");
    el.innerHTML =
      `<span class="ob-aviso__icono">${tono === "cargando" ? '<span class="ob-cursor" data-vivo></span>' : icono(ICONO_TONO[tono] || "info", 16)}</span>` +
      `<div class="ob-aviso__cuerpo"><p class="ob-aviso__titulo">${escapar(op.titulo || "")}</p>` +
      (op.descripcion ? `<p class="ob-aviso__descripcion">${escapar(op.descripcion)}</p>` : "") +
      `</div>${acciones ? `<div class="ob-aviso__acciones">${acciones}</div>` : ""}${pie}`;
  };
  el.addEventListener("click", (e) => {
    if (e.target.closest("[data-accion]")) actuar();
    else if (e.target.closest("[data-cerrar]")) cerrar();
  });
  // La cuenta atrás es una animación del CSS: se detiene sola al pasar por encima.
  el.addEventListener("animationend", (e) => {
    if (e.animationName !== "ob-cuenta" || cerrado) return;
    // Lo que dejó algo por hacer no se pierde: se recoge en la campana, si la página tiene una
    sacarDeCampana = op.accion && recogerEnCampana(el, { titulo: op.titulo, detalle: op.descripcion, tono: op.tono, accion: { texto: op.accion.texto, hacer: actuar } });
    if (sacarDeCampana) {
      cerrado = true;
      op.alCerrar?.(); // ya no está en la pila: quien lo ponía al día tiene que poner otro
      return colocarAvisos();
    }
    cerrar();
  });

  // Arrastrar hacia el lado lo descarta
  let x0 = null;
  el.addEventListener("pointerdown", (e) => {
    if (e.button || e.target.closest("button, a")) return;
    x0 = e.clientX;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0;
    el.style.translate = `${dx < 0 ? dx * 0.2 : dx}px 0`;
  });
  const soltar = (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (dx > 72) {
      if (!reducido()) animar(el, [{ translate: `${dx}px 0` }, { translate: "120% 0" }], { duration: 180, easing: "ease-out", fill: "forwards" });
      return cerrar();
    }
    if (dx && !reducido()) animar(el, [{ translate: el.style.translate }, { translate: "0 0" }], { duration: 240, easing: curva("--curva") });
    el.style.translate = "";
  };
  el.addEventListener("pointerup", soltar);
  el.addEventListener("pointercancel", soltar);

  pintar();
  caja.appendChild(el);
  const vivos = $$('.ob-aviso:not([data-estado="saliendo"])', caja);
  if (vivos.length > MAX_AVISOS) vivos[0].remove();
  reflujo(el);
  el.setAttribute("data-estado", "visible");
  colocarAvisos();

  return {
    elemento: el,
    cerrar,
    actualizar(nuevas) {
      const soloProgreso = typeof op.progreso === "number" && Object.keys(nuevas).length === 1 && "progreso" in nuevas;
      Object.assign(op, nuevas);
      if (soloProgreso) {
        // Se mueve la barra sin redibujar: la transición se ve
        $(".ob-aviso__progreso-barra", el)?.style.setProperty("--ob-progreso", limitar(op.progreso, 0, 1));
        $(".ob-aviso__progreso", el)?.setAttribute("aria-valuenow", Math.round(op.progreso * 100));
        return;
      }
      if ("tono" in nuevas && nuevas.tono !== "cargando" && !("progreso" in nuevas)) delete op.progreso;
      pintar();
      if (!reducido()) Array.from(el.children).forEach((h) => animar(h, [{ opacity: 0 }, { opacity: 1 }], { duration: tiempo("--t-vista", 240), easing: curva("--curva-suave") }));
      colocarAvisos();
    }
  };
};
/** Los sube si tapan el pie de la capa abierta. Con las ventanas del sistema es solo; la usa el kit de React. */
O.aviso.despejar = despejarPie;
/** Aviso ligado a una promesa: cargando → éxito o error. */
O.aviso.promesa = async (promesa, textos = {}) => {
  const a = O.aviso({ titulo: textos.cargando || "Procesando", tono: "cargando" });
  try {
    const v = await promesa;
    a.actualizar({ titulo: typeof textos.exito === "function" ? textos.exito(v) : textos.exito || "Listo", tono: "exito", descripcion: textos.descripcionExito });
    return v;
  } catch (error) {
    a.actualizar({ titulo: textos.error || "Algo falló", tono: "error", descripcion: error?.message });
    throw error;
  }
};

/* ========================================================================================== */
/* Cápsula de proceso: lo que un botón pone a trabajar                                           */
/* ========================================================================================== */
let cajaProcesos = null;
function asegurarProcesos() {
  if (cajaProcesos?.isConnected) return cajaProcesos;
  cajaProcesos = crear("section", "ob-procesos");
  cajaProcesos.setAttribute("aria-label", "Procesos en marcha");
  doc.body.appendChild(cajaProcesos);
  despejarPie();
  return cajaProcesos;
}
function abrirProceso(el, abrir) {
  if (el.hasAttribute("data-abierto") === abrir) return;
  $("button.ob-proceso__titulo", el)?.setAttribute("aria-expanded", abrir ? "true" : "false");
  const cuerpo = $(".ob-proceso__cuerpo", el);
  transformar(el, () => {
    el.toggleAttribute("data-abierto", abrir);
    cuerpo.hidden = !abrir;
  });
  if (abrir || el.__obForma?.playState !== "running") return;
  cuerpo.hidden = false;
  el.__obForma.finished.then(() => el.hasAttribute("data-abierto") || (cuerpo.hidden = true), () => {});
}
function recogerProcesos() {
  const abiertos = $$(".ob-proceso[data-abierto]");
  abiertos.forEach((el) => abrirProceso(el, false));
  return abiertos.length > 0;
}

/**
 * Lanza un proceso: la cápsula se desprende de `desde` (el botón) y viaja abajo al centro.
 * opciones: titulo, desde, pasos: ["…" o { texto, detalle }], alCancelar.
 * Devuelve { elemento, avanzar(detalle), valor(0–1, dato), listo(titulo, accion), error(titulo, accion), cerrar() }.
 */
O.proceso = (op = {}) => {
  const caja = asegurarProcesos();
  const pasos = (op.pasos || []).map((p) => (typeof p === "string" ? { texto: p } : p));
  const el = crear("div", "ob-proceso");
  const idCuerpo = uid("proceso");
  const etiqueta = pasos.length ? "button" : "span";
  el.setAttribute("data-fase", "en-curso");
  el.innerHTML =
    '<div class="ob-proceso__cabeza">' +
    `<${etiqueta} ${pasos.length ? `type="button" aria-expanded="false" aria-controls="${idCuerpo}" ` : ""}class="ob-proceso__titulo"><span class="ob-proceso__texto"></span><span class="ob-cursor" data-vivo></span></${etiqueta}>` +
    '<span class="ob-proceso__dato"></span><span class="ob-proceso__icono" hidden></span><span class="ob-proceso__acciones"></span></div>' +
    '<span class="ob-proceso__avance" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Avance"></span>' +
    `<div class="ob-proceso__cuerpo" id="${idCuerpo}" hidden><ol class="ob-registro">${pasos
      .map((p) => `<li class="ob-registro__paso"><span class="ob-registro__marca"></span><span>${escapar(p.texto)}</span><span class="ob-registro__dato">${escapar(p.detalle || "")}</span></li>`)
      .join("")}</ol></div>`;
  const texto = $(".ob-proceso__texto", el);
  const dato = $(".ob-proceso__dato", el);
  const acciones = $(".ob-proceso__acciones", el);
  const avance = $(".ob-proceso__avance", el);
  const filas = $$(".ob-registro__paso", el);
  let actual = 0;
  let fin = 0;
  let vivo = true;
  trabajando++;
  pintarCampana();
  const acabo = () => {
    if (!vivo) return;
    vivo = false;
    trabajando--;
    pintarCampana();
  };
  texto.textContent = op.titulo || "Trabajando";

  const marcarPasos = (estadoActual) =>
    filas.forEach((f, i) => {
      if (i < actual) f.setAttribute("data-estado", "hecho");
      else if (i === actual) f.setAttribute("data-estado", estadoActual);
      else f.removeAttribute("data-estado");
    });
  const ponerValor = (v) => {
    el.style.setProperty("--ob-valor", limitar(v, 0, 1));
    avance.setAttribute("aria-valuenow", Math.round(limitar(v, 0, 1) * 100));
  };
  const boton = (texto, clase, alPulsar, nombre) => {
    const b = crear("button", `ob-boton ob-boton--sm ${clase}`, texto);
    b.type = "button";
    if (nombre) b.setAttribute("aria-label", nombre);
    b.addEventListener("click", alPulsar);
    acciones.appendChild(b);
  };
  const cerrar = () => {
    clearTimeout(fin);
    if (!el.isConnected || /cerrando|recogiendo/.test(el.getAttribute("data-estado"))) return;
    acabo();
    if (el.contains(doc.activeElement)) regresarFoco();
    el.setAttribute("data-estado", "cerrando");
    setTimeout(() => flip($$(".ob-proceso", caja).filter((x) => x !== el), () => el.remove()), reducido() ? 0 : tiempo("--t-salida", 140));
  };
  const terminar = (fase, titulo, accion) => {
    if (el.getAttribute("data-fase") !== "en-curso") return;
    const teniaFoco = acciones.contains(doc.activeElement);
    transformar(el, () => {
      el.setAttribute("data-fase", fase);
      if (titulo) texto.textContent = titulo;
      $(".ob-cursor", el)?.removeAttribute("data-vivo");
      dato.textContent = "";
      const ic = $(".ob-proceso__icono", el);
      ic.hidden = false;
      ic.innerHTML = icono(fase === "listo" ? "exito" : "error", 16);
      acciones.innerHTML = "";
      if (accion) boton(escapar(accion.texto), "", () => (loQueHace(accion)?.(), cerrar()));
      boton(icono("cerrar", 14), "ob-boton--icono", cerrar, "Cerrar");
    });
    if (teniaFoco) enfocar($("button", acciones));
    acabo();
    anunciar(texto.textContent);
    contarEnPestana(fase === "listo" ? "Listo" : "Falló");
    emitir(el, fase, {});
    if (fase !== "listo") return;
    // Se retira sola, salvo que la estén mirando o que la página esté detrás de otra pestaña
    const irse = () => {
      if (doc.hidden || el.matches(":hover, :focus-within, [data-abierto]")) return (fin = setTimeout(irse, 1600));
      // Con algo por abrir, se recoge en la campana (si la página tiene una)
      if (!accion || !recogerEnCampana(el, { titulo: texto.textContent, accion: { texto: accion.texto, hacer: loQueHace(accion) } })) cerrar();
    };
    fin = setTimeout(irse, accion ? 8000 : 4200);
  };

  if (pasos.length) $("button.ob-proceso__titulo", el).addEventListener("click", () => abrirProceso(el, !el.hasAttribute("data-abierto")));
  if (op.alCancelar) boton(icono("cerrar", 14), "ob-boton--icono", () => (op.alCancelar(), cerrar()), "Cancelar");
  marcarPasos("actual");
  ponerValor(0);
  caja.appendChild(el);
  const origen = reducido() ? null : origenDe(elemento(op.desde));
  if (origen) nacer(el, origen, { duracion: 620, curvo: true });
  else animar(el, [{ opacity: 0, translate: "0 12px" }, { opacity: 1, translate: "0 0" }], { duration: reducido() ? 1 : 260, easing: curva("--curva") });
  anunciar(`${texto.textContent}, en marcha`);

  return {
    elemento: el,
    avanzar(detalle) {
      if (detalle && filas[actual]) $(".ob-registro__dato", filas[actual]).textContent = detalle;
      actual = Math.min(actual + 1, filas.length);
      marcarPasos("actual");
      ponerValor(filas.length ? actual / filas.length : 0);
    },
    valor(v, texto) {
      ponerValor(v);
      contarEnPestana(texto ?? `${Math.round(limitar(v, 0, 1) * 100)} %`);
      if (texto != null) {
        dato.textContent = texto;
        const enPaso = filas[actual] && $(".ob-registro__dato", filas[actual]);
        if (enPaso) enPaso.textContent = texto;
      }
    },
    listo(titulo, accion) {
      actual = filas.length;
      marcarPasos("actual");
      ponerValor(1);
      terminar("listo", titulo, accion);
    },
    error(titulo, accion) {
      marcarPasos("error");
      terminar("error", titulo, accion);
    },
    cerrar
  };
};
