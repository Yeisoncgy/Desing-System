/* ---------------------------------------------------------------------------------------- */
/* Las ideas: cada una con su demostración viva                                                 */
/* ---------------------------------------------------------------------------------------- */
/*
 * Todas siguen la misma regla: corren una vez, cuando se ven casi enteras, y después esperan. Quien pasa
 * el cursor, toca o usa las flechas las mueve a su ritmo. Con movimiento reducido no corren: ya están como
 * terminan. Y si dejan de verse a la mitad, se van directo al final: fuera de la vista no se mueve nada.
 */
const seVe = new WeakSet();
/** Corre `hacer` la primera vez que `el` se ve casi entero, y sigue anotando si se ve. */
function alMostrarse(el, hacer, cuanto = 0.7) {
  let falta = true;
  new IntersectionObserver(
    (e) => {
      const { isIntersecting, intersectionRatio } = e.at(-1);
      seVe[isIntersecting ? "add" : "delete"](el);
      if (!falta || !isIntersecting || intersectionRatio < cuanto) return;
      falta = false;
      hacer();
    },
    { threshold: [0, cuanto] }
  ).observe(el);
}
/** Da los `pasos` ([cuál, espera]) uno detrás de otro, hasta que alguien tome el mando (cambia el `turno`). */
async function guiar(el, pasos, dar, turno) {
  if (quieto()) return;
  for (const [cual, ms] of pasos) {
    const mio = turno();
    await espera(ms);
    if (mio !== turno() || !seVe.has(el)) return;
    dar(cual);
  }
}
/** Un ciclo de cuadros que se apaga solo: `paso(dt)` devuelve si todavía falta. */
function ciclo(paso) {
  let cuadro = 0;
  let antes = 0;
  const dar = (ahora) => {
    const dt = Math.min(64, ahora - (antes || ahora - 16));
    antes = ahora;
    cuadro = paso(dt) ? requestAnimationFrame(dar) : (antes = 0);
  };
  return () => (cuadro ||= requestAnimationFrame(dar));
}
/** Recorre `ms` llamando a `paso(p)` con p de 0 a 1, mientras `el` se vea. Devuelve cómo cortarlo. */
function recorrer(el, ms, paso) {
  let inicio = 0;
  let cuadro = requestAnimationFrame(function dar(ahora) {
    inicio ||= ahora;
    const p = seVe.has(el) ? Math.min(1, (ahora - inicio) / ms) : 1;
    cuadro = p < 1 ? requestAnimationFrame(dar) : 0;
    paso(p);
  });
  return () => cancelAnimationFrame(cuadro);
}
const enSvg = (etiqueta, atributos) => {
  const e = doc.createElementNS("http://www.w3.org/2000/svg", etiqueta);
  Object.entries(atributos).forEach(([k, v]) => e.setAttribute(k, v));
  return e;
};
/** Una línea quebrada con las esquinas redondeadas. */
function redonda(puntos, radio) {
  return puntos
    .map(([x, y], i) => {
      if (!i || i === puntos.length - 1) return `${i ? "L" : "M"}${x} ${y}`;
      const hacia = ([a, b]) => {
        const largo = Math.hypot(a - x, b - y);
        const r = Math.min(radio, largo / 2) / largo;
        return `${(x + (a - x) * r).toFixed(1)} ${(y + (b - y) * r).toFixed(1)}`;
      };
      return `L${hacia(puntos[i - 1])}Q${x} ${y} ${hacia(puntos[i + 1])}`;
    })
    .join("");
}

/* --- Una sola luz: las piezas de frente y, al lado, el mismo relieve cortado ------------------- */
/*
 * La lámpara del corte va a la altura del cursor. Cada pieza tiene una pared que mira hacia arriba y otra
 * que mira hacia abajo, y se enciende la que le da la luz: la misma cuenta que hace el motor con los
 * cantos de verdad, que están al lado.
 */
function corte(caja) {
  const REPOSO = 16; // la luz de siempre, arriba
  const svg = $("[data-cat-perfil]", caja);
  const filas = $$("[data-relieve]", caja);
  let paredes = []; // { mira: -1 arriba, 1 abajo; x, y: a dónde llega el rayo; trazo, rayo }
  let lampara = null;
  let foco = 0; // x de la lámpara
  let alto = 0;
  let y = REPOSO;
  let destino = REPOSO;

  const dibujar = () => {
    const r = caja.getBoundingClientRect();
    if (!r.width) return;
    alto = r.height;
    const losa = $(".cat-corte__losa", caja).getBoundingClientRect();
    const cara = Math.round(losa.left - r.left + losa.width / 2); // x de la superficie
    const borde = [[cara, -8]];
    const cotas = [];
    paredes = [];
    const pared = (mira, x, puntos) => paredes.push({ mira, x, y: puntos[1][1], trazo: enSvg("path", { class: "cat-corte__pared", d: redonda(puntos, 5) }) });
    for (const f of filas) {
      const q = f.firstElementChild.getBoundingClientRect();
      const [a, b] = [Math.round(q.top - r.top), Math.round(q.bottom - r.top)];
      const que = f.dataset.relieve;
      if (que === "carril") {
        // Un hueco con una tecla adentro, un poco más alta que la superficie
        const [x, tecla] = [cara + 13, cara - 4];
        borde.push([cara, a], [x, a], [x, a + 5], [tecla, a + 5], [tecla, b - 5], [x, b - 5], [x, b], [cara, b]);
        pared(-1, tecla + 3, [[tecla, a + 14], [tecla, a + 5], [x - 3, a + 5]]);
        pared(1, tecla + 3, [[tecla, b - 14], [tecla, b - 5], [x - 3, b - 5]]);
      } else {
        // Lo que sale enseña sus paredes por fuera; lo que se hunde, por dentro
        const sale = que === "alto" ? 1 : -1;
        const x = cara + (sale > 0 ? -20 : 15);
        borde.push([cara, a], [x, a], [x, b], [cara, b]);
        pared(-sale, (x + cara) / 2, [[x, a + 9], [x, a], [cara - 3 * sale, a]]);
        pared(sale, (x + cara) / 2, [[x, b - 9], [x, b], [cara - 3 * sale, b]]);
      }
      const llega = cara - (que === "alto" ? 25 : 6);
      cotas.push(...[a, b].map((v) => enSvg("path", { class: "cat-corte__cota", d: `M${Math.round(q.right - r.left) + 10} ${v + 0.5}H${llega}` })));
    }
    borde.push([cara, alto + 8]);
    foco = cara - Math.min(78, losa.width * 0.42);
    paredes.forEach((p) => (p.rayo = enSvg("line", { class: "cat-corte__rayo", x1: foco, x2: p.x, y2: p.y })));
    lampara = enSvg("rect", { class: "cat-corte__lampara", x: -10, y: -2, width: 20, height: 4, rx: 2 });
    const d = redonda(borde, 5);
    svg.setAttribute("viewBox", `0 0 ${r.width} ${alto}`);
    svg.replaceChildren(
      ...cotas,
      enSvg("path", { class: "cat-corte__material", d: `${d}H${cara + 46}V-8Z` }),
      enSvg("path", { class: "cat-corte__borde", d }),
      ...paredes.map((p) => p.rayo),
      ...paredes.map((p) => p.trazo),
      lampara
    );
    pintar();
  };
  const pintar = () => {
    if (!lampara) return;
    lampara.setAttribute("transform", `translate(${foco} ${y.toFixed(1)})`);
    for (const { mira, y: yp, trazo, rayo } of paredes) {
      const d = (y - yp) * mira;
      const luz = Math.max(0, d / (Math.abs(d) + 26)); // a la que le da la espalda no le llega
      trazo.style.opacity = (0.1 + 0.9 * luz).toFixed(3);
      rayo.style.opacity = (luz * luz * 0.7).toFixed(3);
      rayo.setAttribute("y1", y.toFixed(1));
    }
  };
  const mover = ciclo((dt) => {
    y += (destino - y) * (1 - Math.exp(-dt / 70));
    if (Math.abs(destino - y) < 0.3) y = destino;
    pintar();
    return y !== destino;
  });
  let parar = () => {};
  const llevar = (a) => {
    parar();
    destino = entre(a, 6, alto - 6);
    if (!quieto()) return mover();
    y = destino;
    pintar();
  };
  /** La luz baja y vuelve a su sitio: la del corte y la de verdad, a la vez. */
  const barrer = () => {
    if (quieto()) return;
    parar();
    const q = filas[0].firstElementChild.getBoundingClientRect();
    parar = recorrer(caja, 2600, (p) => {
      y = destino = REPOSO + (alto - 2 * REPOSO) * Math.sin(Math.PI * tramo(p, 0, 1));
      pintar();
      if (p < 1) O.luz.llevar(q.left + q.width * 0.6, caja.getBoundingClientRect().top + y);
      else O.luz.apagar();
    });
  };
  caja.addEventListener("pointermove", (e) => conRaton(e) && llevar(e.clientY - caja.getBoundingClientRect().top));
  caja.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && llevar(REPOSO));
  caja.addEventListener("pointerdown", (e) => e.pointerType !== "mouse" && barrer());
  // Con el teclado, la luz se para encima de la pieza que tiene el foco
  caja.addEventListener("focusin", (e) => e.target.matches(":focus-visible") && llevar(e.target.getBoundingClientRect().top - caja.getBoundingClientRect().top - 24));
  caja.addEventListener("focusout", () => llevar(REPOSO));
  new ResizeObserver(dibujar).observe(caja);
  alMostrarse(caja, barrer);
}

/* --- El cursor: un solo guion que cambia de oficio ---------------------------------------------- */
function oficio(caja) {
  const filas = $$("[role='radio']", caja);
  const guion = $(".cat-oficio__guion", caja);
  const cursor = $(".ob-cursor", guion);
  const palabras = filas.map((f) => $(".cat-oficio__palabra", f));
  const dichas = palabras.map((p) => p.textContent);
  let donde = 0;
  let vez = 0;
  const decir = (i, texto) => {
    if (palabras[i].textContent === texto) return;
    palabras[i].textContent = texto;
    if (!quieto()) palabras[i].animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
  };
  const posar = () => (guion.style.transform = `translateY(${filas[donde].offsetTop}px)`);
  const irA = async (i) => {
    const mia = ++vez;
    const sale = guion.style.transform;
    if (donde !== i) decir(donde, dichas[donde]); // lo que quedó atrás vuelve a empezar
    decir(i, dichas[i]);
    donde = i;
    filas.forEach((f, k) => f.setAttribute("aria-checked", String(k === i)));
    parada();
    posar();
    // De camino se para, como el cursor de un campo de texto, y al llegar se acuesta
    if (sale !== guion.style.transform && !quieto()) {
      guion.animate([{ transform: sale }, { transform: guion.style.transform }], { duration: 420, easing: "cubic-bezier(0.5, 0, 0.1, 1)" });
      cursor.animate([{ transform: "none" }, { transform: "scale(0.26, 4.4)", offset: 0.42 }, { transform: "none" }], { duration: 420, easing: "ease-in-out" });
    }
    const fin = filas[i].dataset.fin;
    cursor.toggleAttribute("data-vivo", !!fin && !quieto());
    if (fin && !quieto()) await espera(2300);
    if (!fin || mia !== vez) return;
    cursor.removeAttribute("data-vivo");
    decir(i, fin);
  };
  filas.forEach((f, i) => {
    f.addEventListener("click", () => irA(i));
    f.addEventListener("pointermove", (e) => donde !== i && conRaton(e) && irA(i));
  });
  const parada = conFlechas(filas, irA);
  $("[data-cat-trabajar]", caja.parentElement).addEventListener("click", () => irA(2));
  new ResizeObserver(posar).observe(caja);
  alMostrarse(caja, () => guiar(caja, [[1, 500], [2, 900], [0, 3000]], irA, () => vez));
}

/* --- Todo nace de algo: la ventana entre su botón y su sitio ------------------------------------ */
function nacimiento(caja) {
  const molde = $("template", caja);
  molde.replaceWith(molde.content);
  O.iniciar(caja);
  estampa($("[data-cat-estampa]", caja)); // la copia sale del diálogo ya armado
  const HUELLAS = [0.14, 0.34, 0.54, 0.76]; // en qué partes del viaje se ve por dónde pasó
  const boton = $("[data-ob-abrir]", caja);
  const ventana = $(".cat-nacer__ventana", caja);
  const svg = $(".cat-nacer__huellas", caja);
  let huellas = [];
  let viaje = [];
  let p = 1; // 0, en el botón; 1, en su sitio
  let meta = 1;
  let camino = null; // del centro del botón al de la ventana
  let parar = () => {};
  const pintar = () => {
    viaje.forEach((a) => (a.currentTime = p * 1000));
    huellas.forEach((h, i) => (h.style.opacity = (0.2 + HUELLAS[i] * 0.35 + 0.5 * Math.exp(-(((p - HUELLAS[i]) / 0.1) ** 2))).toFixed(3)));
  };
  // Quieta en su sitio no lleva ninguna animación puesta: vuelve a ser una pieza como las demás
  const soltar = () => {
    viaje.forEach((a) => a.cancel());
    viaje = [];
  };
  const medir = () => {
    const r = caja.getBoundingClientRect();
    soltar();
    if (!r.width) return;
    ventana.style.setProperty("--achica", Math.min(0.84, ventana.clientWidth / 480).toFixed(3)); // llena justo su caja
    // Se mide la caja de la estampa y no lo de adentro, que va achicado con zoom: ahí cada navegador cuenta distinto
    const [b, v] = [boton, ventana].map((el) => {
      const q = el.getBoundingClientRect();
      return { x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height };
    });
    const lados = (q) => [[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.h], [q.x, q.y + q.h]];
    const va = (t, k) => b[k] + (v[k] - b[k]) * t;
    // Las cuatro esquinas viajan en línea recta. Esas son las líneas; las huellas, por dónde va pasando
    huellas = HUELLAS.map((t) => enSvg("rect", { x: va(t, "x"), y: va(t, "y"), width: va(t, "w"), height: va(t, "h"), rx: 8 + 6 * t }));
    svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`);
    svg.replaceChildren(...lados(b).map(([x1, y1], i) => enSvg("line", { x1, y1, x2: lados(v)[i][0], y2: lados(v)[i][1] })), ...huellas);
    camino = { x: b.x + b.w / 2, y: b.y + b.h / 2, dx: v.x + v.w / 2 - b.x - b.w / 2, dy: v.y + v.h / 2 - b.y - b.h / 2 };
    pintar();
  };
  /** El mismo viaje de una ventana de verdad: un recorte del tamaño del botón que se abre mientras llega. */
  const preparar = () => {
    medir();
    const forma = ventana.firstElementChild;
    const [b, v] = [boton.getBoundingClientRect(), ventana.getBoundingClientRect()];
    const zoom = v.width / forma.offsetWidth;
    const recorte = (falta, radio) => `inset(${((v.height - b.height) / 2 / zoom) * falta}px ${((v.width - b.width) / 2 / zoom) * falta}px round ${radio}px)`;
    const op = { duration: 1000, fill: "both" };
    viaje = [
      forma.animate([{ transform: `translate(${-camino.dx / zoom}px, ${-camino.dy / zoom}px)`, opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: "none", opacity: 1 }], op),
      // Al final el recorte se pasa del borde: así entra la sombra, que si no saldría de golpe
      forma.animate([{ clipPath: recorte(1, 8 / zoom) }, { clipPath: recorte(0.08, 18), offset: 0.92 }, { clipPath: "inset(-64px -64px round 82px)" }], op),
      // Sale con el color del botón y lo pierde en el camino; lo que lleva adentro aparece al final
      forma.animate([{ opacity: 1 }, { opacity: 1, offset: 0.08 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], { ...op, pseudoElement: "::after" }),
      ...[...forma.children].map((h) => h.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.85 }, { opacity: 1 }], op))
    ];
    viaje.forEach((a) => a.pause());
  };
  const seguir = ciclo((dt) => {
    p += (meta - p) * (1 - Math.exp(-dt / 90));
    if (Math.abs(meta - p) < 0.002) p = meta;
    pintar();
    if (p === 1) soltar();
    return p !== meta;
  });
  const llevar = (a) => {
    parar();
    meta = a;
    if (quieto() || !camino) return;
    if (!viaje.length) preparar();
    seguir();
  };
  const nacer = () => {
    if (quieto()) return;
    parar();
    preparar();
    parar = recorrer(caja, 1500, (t) => {
      p = meta = 1 - (1 - tramo(t, 0, 1)) ** 1.6;
      pintar();
      if (t === 1) soltar();
    });
  };
  caja.addEventListener("pointermove", (e) => {
    if (!camino || !conRaton(e)) return;
    const r = caja.getBoundingClientRect();
    const cuanto = ((e.clientX - r.left - camino.x) * camino.dx + (e.clientY - r.top - camino.y) * camino.dy) / (camino.dx ** 2 + camino.dy ** 2);
    // Con sobra en las puntas: sobre el botón es botón, y dentro de la ventana, ventana
    llevar(entre((cuanto - 0.08) / 0.62, 0, 1));
  });
  caja.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && llevar(1));
  caja.addEventListener("click", (e) => !boton.contains(e.target) && nacer());
  const ojo = new ResizeObserver(medir);
  [caja, ventana].forEach((el) => ojo.observe(el));
  alMostrarse(caja, nacer);
}

/* --- Una marca es un color: la misma pantalla cinco veces, cortada en franjas -------------------- */
/*
 * Cada pantalla está completa. La franja es una caja que se corre, y lo de adentro se corre lo mismo al
 * revés: la pantalla no se mueve y lo que viaja es el corte. Todo es transform, nada se vuelve a pintar.
 */
function franjas(marco) {
  const SESGO = Math.tan(9 * RAD); // el corte va inclinado, como la luz al cambiar de tema
  const PESTANAS = ["Panel", "Pedidos", "Despachos", "Clientes", "Pagos"];
  const hex = $("[data-cat-hex]", marco.parentElement);
  const puntos = $("[data-cat-linea-puntos]", marco.parentElement);
  const lista = D.pedidos.slice(0, marco.clientWidth < 600 ? 24 : 48);
  // Cada pantalla tiene abierta una pestaña distinta: así en cada franja se ve su guion
  marco.innerHTML = MARCAS.map(
    (m, i) => `<div class="cat-franja" data-marca="${m.id}" style="--i: ${i}" inert><div class="cat-franja__pantalla">
      <div class="cat-franja__fila">${PESTANAS.map((t, k) => (k === i ? `<b>${t}<span class="ob-cursor"></span></b>` : `<span>${t}</span>`)).join("")}</div>
      <div class="ob-tarjeta"><div class="ob-tarjeta__cuerpo"><p class="ob-tarjeta__titulo">Unidades por pedido</p><div data-ob-grafica="barras" data-valores="${lista.map((p) => p.cantidad)}" data-etiquetas="${lista.map((p) => p.id.slice(3))}"></div></div></div>
      <div class="cat-franja__fila cat-franja__fila--abajo">
        <span class="ob-interruptor"><input type="checkbox" checked><span class="ob-interruptor__pulgar"></span></span>
        <span class="ob-boton ob-boton--primario">Guardar</span>
        <input class="ob-entrada cat-franja__foco" value="Nordika">
        <span class="ob-estado" data-estado="en-proceso"><span class="ob-glifo"></span>En proceso</span>
        <span class="ob-enlace">Ver la factura</span>
      </div>
    </div></div>`
  ).join("");
  const cajas = [...marco.children];
  cajas.forEach((c, i) => aplicarMarca({ ...MARCAS[i], propia: true }, c));
  ponerPuntos(puntos);
  let abierta = -1; // -1: todas iguales
  let estrenada = quieto(); // antes de estrenarse solo se ve la primera
  if (estrenada) marco.dataset.viva = "";
  /** Dónde corta la franja `i`, arriba. A media altura parte la pantalla en partes iguales. */
  const borde = (i) => {
    const parte = !estrenada ? 1.1 : abierta < 0 ? i / 5 : i * 0.125 + (i > abierta ? 0.375 : 0);
    return parte * marco.clientWidth + (marco.clientHeight * SESGO) / 2;
  };
  const colocar = () => {
    // El rótulo se centra con el corte de su propio renglón, no con el del borde
    marco.style.setProperty("--vuelo", `${((marco.clientHeight / 2 - 35) * SESGO).toFixed(1)}px`);
    cajas.slice(1).forEach((c, i) => {
      const x = borde(i + 1).toFixed(1);
      c.style.transform = `translateX(${x}px) skewX(-9deg)`;
      c.firstElementChild.style.transform = `skewX(9deg) translateX(${-x}px)`;
    });
  };
  /** La línea de código, con el color que dice. */
  const escribir = (m) => {
    if (hex.textContent === m.color) return;
    hex.textContent = m.color;
    aplicarMarca({ ...m, propia: true }, hex);
    if (!quieto()) hex.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
  };
  const abrir = (i) => {
    if (i === abierta || !estrenada) return;
    abierta = i;
    colocar();
    escribir(MARCAS[i] || marcaActual);
  };
  const cual = (e) => {
    const r = marco.getBoundingClientRect();
    const x = e.clientX - r.left + (e.clientY - r.top) * SESGO;
    return Math.max(0, MARCAS.findLastIndex((_, i) => x >= borde(i)));
  };
  const deLaMarca = (el) => MARCAS.findIndex((m) => m.id === el.dataset.marcaId);
  marco.addEventListener("pointermove", (e) => conRaton(e) && abrir(cual(e)));
  marco.addEventListener("click", (e) => {
    const i = cual(e);
    abrir(i);
    aplicarMarca(MARCAS[i]);
  });
  // Los puntos hacen lo mismo, también con el teclado
  puntos.addEventListener("pointerover", (e) => e.pointerType === "mouse" && abrir(deLaMarca(e.target)));
  puntos.addEventListener("focusin", (e) => e.target.matches(":focus-visible") && abrir(deLaMarca(e.target)));
  puntos.addEventListener("focusout", () => abrir(-1));
  [marco, puntos].forEach((el) => el.addEventListener("pointerleave", () => abrir(-1)));
  doc.addEventListener("cat:marca", (e) => escribir(e.detail));
  escribir(marcaActual);
  new ResizeObserver(colocar).observe(marco);
  alMostrarse(marco, () => {
    estrenada = true;
    marco.dataset.viva = "entra";
    colocar();
    setTimeout(() => (marco.dataset.viva = ""), 900);
  }, 0.5);
}

/* --- Las mismas piezas, otra pantalla: seis pedidos que cambian de forma ------------------------- */
function cierre(caja) {
  const grupo = $(".ob-segmentado", caja);
  const enlace = $("[data-cat-abrir]", caja.parentElement);
  const seis = D.pedidos.slice(0, 6);
  const mayor = Math.max(...seis.map((p) => p.valor));
  const estado = (p, texto) => `<span class="ob-estado" data-estado="${p.estado}"><span class="ob-glifo"></span>${texto}</span>`;
  const barras = seis.map((p) => `<div><span class="cat-cierre__dato">${formatear(p.valor)}</span><i data-id="${p.id}" style="height: ${((p.valor / mayor) * 100).toFixed(1)}%"></i><span>${p.id.slice(3)}</span></div>`);
  const filas = seis.map((p) => `<tr data-id="${p.id}"><td data-codigo>${p.id}</td><td>${escapar(p.cliente)}</td><td>${estado(p, p.estadoTexto)}</td><td data-alineacion="derecha">${formatear(p.valor)}</td></tr>`);
  const columnas = [["Por salir", ["pendiente", "en-proceso"]], ["En camino", ["en-curso"]], ["Entregado", ["completado"]]].map(([titulo, estados]) => {
    const suyos = seis.filter((p) => estados.includes(p.estado));
    return `<section class="ob-columna"><header class="ob-columna__cabeza"><h3 class="ob-columna__titulo">${titulo}</h3><span class="ob-columna__cuenta">${suyos.length}</span></header><ul class="ob-columna__lista">${suyos
      .map((p) => `<li class="ob-ficha-kanban" data-id="${p.id}"><span class="ob-codigo">${p.id}</span>${escapar(p.cliente)}</li>`)
      .join("")}</ul></section>`;
  });
  const faltan = seis.filter((p) => p.estado !== "completado").sort((a, b) => a.fecha.localeCompare(b.fecha));
  const VISTAS = {
    panel: `<div class="ob-tarjeta cat-cierre__barras"><p class="ob-tarjeta__titulo">Valor por pedido, en USD</p><div class="cat-cierre__columnas">${barras.join("")}</div></div>`,
    pedidos: `<div class="ob-tabla-marco"><table class="ob-tabla" data-densidad="compacta"><colgroup><col style="width: 24%"><col style="width: 27%"><col style="width: 27%"><col></colgroup><thead><tr><th>Pedido</th><th>Cliente</th><th>Estado</th><th data-alineacion="derecha">Valor USD</th></tr></thead><tbody>${filas.join("")}</tbody></table></div>`,
    despachos: `<div class="cat-cierre__tablero">${columnas.join("")}</div>`,
    asistente: `<div class="ob-hilo"><div class="ob-turno" data-de="persona"><p class="ob-turno__texto">¿Qué falta por entregar de estos seis?</p></div>
      <div class="ob-turno" data-de="asistente"><div class="ob-turno__quien"><span class="ob-turno__marca"><span class="ob-cursor"></span></span><b>Asistente</b></div>
        <p class="ob-turno__texto">Faltan ${faltan.length}. El primero es el de ${escapar(faltan[0].cliente)}: se entrega el ${D.fechas.diaCorto(faltan[0].fecha)}.</p>
        <div class="ob-fuentes">${seis.map((p) => `<span class="ob-fuente" data-id="${p.id}">${estado(p, p.id)}</span>`).join("")}</div></div></div>`
  };
  // Tocar la muestra abre la pantalla de verdad, igual que el botón
  const muestra = doc.createElement("a");
  muestra.className = "cat-cierre__vistas";
  muestra.href = enlace.hash;
  muestra.tabIndex = -1;
  muestra.setAttribute("aria-hidden", "true");
  muestra.innerHTML = Object.entries(VISTAS)
    .map(([id, html]) => `<div class="cat-cierre__vista" data-forma="${id}" inert${id === "pedidos" ? "" : " hidden"}>${html}</div>`)
    .join("");
  caja.append(muestra);
  let actual = "pedidos";
  let vez = 0;
  grupo.addEventListener("ob:cambio", (e) => {
    vez++;
    const [de, a] = [actual, e.detail.valor].map((id) => $(`[data-forma="${id}"]`, muestra));
    O.movimiento.mudar(de, a, () => {
      de.hidden = true;
      a.hidden = false;
    });
    actual = e.detail.valor;
    enlace.textContent = `Abrir ${e.detail.opcion.textContent}`;
    enlace.href = muestra.href = `#pantalla-${actual}`;
  });
  const pasar = [["panel", 250], ["despachos", 1100], ["asistente", 1100], ["pedidos", 1100]];
  alMostrarse(caja, () => guiar(caja, pasar, (id) => O.segmentado.elegir(grupo, id), () => vez));
}

/**
 * La llama la vista de inicio al abrirse. Ninguna escena se arma al cargar: lo primero que tiene que fluir
 * es la portada. Se arman de a una cuando ella ya terminó y no hay nada más que hacer, o antes si alguien
 * baja.
 */
function letrero(vista) {
  const escenas = { corte, oficio, nacer: nacimiento, franjas, cierre };
  const faltan = new Map(Object.entries(escenas).map(([nombre, armar]) => [$(`[data-cat-${nombre}]`, vista), armar]));
  const armar = (el) => {
    ojo.unobserve(el);
    faltan.get(el)?.(el);
    faltan.delete(el);
  };
  const ojo = new IntersectionObserver((e) => e.forEach((x) => x.isIntersecting && armar(x.target)), { root: vista.closest(".ob-app__contenido"), rootMargin: "48px 0px" });
  [...faltan.keys()].forEach((el) => ojo.observe(el));
  const enUnRato = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  const siguiente = () => {
    if (!faltan.size || vista.hidden) return; // en otra vista no: escondidas no se pueden medir
    armar(faltan.keys().next().value);
    enUnRato(siguiente);
  };
  setTimeout(() => enUnRato(siguiente), 7000);
}
