/* ========================================================================================== */
/* La luz: sigue al cursor y enciende los cantos de lo que tiene cerca                           */
/* ========================================================================================== */
/*
 * Una sola lámpara para toda la pantalla: un lienzo pequeño que viaja con el cursor y dibuja encima,
 * de un píxel, el tramo de canto que le toca a cada pieza cercana. Las piezas no se tocan ni se
 * repintan, así que cuesta lo mismo con diez tarjetas que con doscientas, y lo mismo en una pantalla
 * de portátil que en una 4K.
 *
 * El relieve manda: en lo que sobresale brilla el canto que mira a la luz; en lo que se hunde, la
 * pared del otro lado. Por eso dos tarjetas vecinas se encienden por donde se miran, y un campo se
 * ilumina por dentro al acercarse.
 *
 * Cuándo trabaja: solo mientras algo se mueve cerca del cursor. Quieta no gasta nada. Al desplazar se
 * apaga, para no competir con el desplazamiento, y vuelve al terminar. Con el dedo, con movimiento
 * reducido o detrás de una ventana no existe. data-ob-sin-luz en un contenedor lo deja por fuera;
 * data-ob-tapa en una pieza dice que está encima de las otras y les tapa la luz.
 */
const luz = (() => {
  const SALIENTES =
    ".ob-material, .ob-superficie, .ob-superficie-2, .ob-tarjeta, .ob-tarjeta-interna, .ob-grupo-cifras, .ob-tabla-marco, .ob-cronograma, .ob-ficha-kanban, .ob-permiso, " +
    ".ob-boton:not(.ob-boton--fantasma, .ob-boton--icono:not(.ob-boton--borde)), .ob-tira__indicador, .ob-segmentado__indicador, .ob-lateral__indicador, .ob-lateral__nota, .ob-app__contenido";
  const HUNDIDAS = ".ob-hundido, .ob-arbol--bandeja, .ob-entrada, .ob-area, .ob-selector__disparador, .ob-buscador, .ob-segmentado, .ob-tira, .ob-etiquetas, .ob-redactor, .ob-columna, .ob-bloque-codigo";
  // Lo que flota tapa la luz de lo que tiene debajo
  const ENCIMA =
    ".ob-menu, .ob-popover, .ob-calendario-flotante, .ob-lista-flotante, .ob-tarjeta-emergente, .ob-pista, .ob-ventana, .ob-dialogo, .ob-cajon, .ob-paleta, .ob-aviso, .ob-proceso, .ob-lote, .ob-subnav, [data-arrastrada], [data-ob-tapa]";
  const PIEZAS = `${SALIENTES}, ${HUNDIDAS}, ${ENCIMA}`;
  const ALTURA = 70; // a qué altura va la lámpara: cuanto más alta, más pareja la luz
  const INERCIA = 52; // ms que tarda en acercarse: igual a 60, 120 o 144 Hz
  const fino = window.matchMedia("(hover: hover) and (pointer: fine)");

  const aLaVista = new Set();
  const fichas = new WeakMap(); // lo que no cambia de una pieza: relieve, radios, quién la recorta y quién la tapa
  const recorta = new WeakMap();
  let mapa = []; // lo que está cerca ahora: capas de abajo arriba, con sus medidas
  let vencido = true;
  let medido = 0;
  let despierta = 0; // hasta cuándo hay que volver a medir en cada cuadro (algo se está moviendo)
  let lienzo = null;
  let ctx = null;
  let escala = 1;
  let lado = 0;
  let radio = 300; // hasta dónde llega: --luz-radio
  let brillos = null;
  let firma = null; // lo último que se dibujó: si nada cambió, no se vuelve a dibujar
  let x = 0;
  let y = 0;
  let destinoX = 0;
  let destinoY = 0;
  let antes = 0;
  let cuadro = 0;
  let viva = false;
  let quieta = 0;

  const ojo = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (e.isIntersecting) aLaVista.add(e.target);
      else aLaVista.delete(e.target);
    }
    vencido = true;
    if (viva) pedir();
  });

  /* --- El lienzo ---------------------------------------------------------------------------- */
  function preparar() {
    if (!lienzo) {
      lienzo = crear("canvas", "ob-lampara");
      lienzo.setAttribute("aria-hidden", "true");
      ctx = lienzo.getContext("2d");
      doc.body.appendChild(lienzo);
    }
    const nueva = Math.min(window.devicePixelRatio || 1, 3);
    const alcance = brillos ? radio : parseFloat(getComputedStyle(raiz).getPropertyValue("--luz-radio")) || 300;
    if (nueva !== escala || alcance !== radio || !lado) {
      escala = nueva;
      radio = alcance;
      lado = Math.round(radio * 2 * escala);
      lienzo.width = lienzo.height = lado;
      lienzo.style.width = lienzo.style.height = `${lado / escala}px`;
      brillos = null;
      firma = null;
    }
    if (!brillos) {
      // Los colores salen de los tokens: se leen una vez por tema y por marca
      const estilo = getComputedStyle(lienzo);
      const c = lado / 2;
      const caida = (color, pasos) => {
        const g = ctx.createRadialGradient(c, c, 0, c, c, c);
        pasos.forEach(([donde, cuanto]) => g.addColorStop(donde, `color-mix(in srgb, ${color} ${cuanto}%, transparent)`));
        return g;
      };
      brillos = {
        canto: caida(estilo.color, [[0, 100], [0.34, 80], [0.68, 34], [1, 0]]),
        // En el tema claro no hay: una cara blanca no puede brillar más
        piel: /[/,]\s*0\)$/.test(estilo.outlineColor) ? null : caida(estilo.outlineColor, [[0, 100], [0.5, 45], [1, 0]])
      };
    }
  }

  /* --- Qué hay cerca ------------------------------------------------------------------------ */
  const recortan = (el) => {
    const lista = [];
    for (let p = el.parentElement; p && p !== doc.body; p = p.parentElement) {
      let si = recorta.get(p);
      if (si === undefined) {
        const e = getComputedStyle(p);
        si = e.overflowX !== "visible" || e.overflowY !== "visible";
        recorta.set(p, si);
      }
      if (si) lista.push(p);
    }
    return lista;
  };
  const fichaDe = (el) => {
    let f = fichas.get(el);
    if (f) return f;
    const e = getComputedStyle(el);
    const r = (v) => parseFloat(v) || 0;
    f = {
      hundida: el.matches(HUNDIDAS),
      soloTapa: el.matches(".ob-subnav, .ob-pista"),
      afuera: el.matches(".ob-app__contenido") ? 1 : 0, // el canto de la hoja va un píxel por fuera de lo que se desplaza
      radios: [r(e.borderTopLeftRadius), r(e.borderTopRightRadius), r(e.borderBottomRightRadius), r(e.borderBottomLeftRadius)],
      recortan: recortan(el),
      naci: performance.now()
    };
    fichas.set(el, f);
    return f;
  };
  function medir() {
    const cerca = new Map(); // quién la tapa → piezas
    const cajas = new Map();
    const cajaDe = (el) => {
      let c = cajas.get(el);
      if (!c) cajas.set(el, (c = el.getBoundingClientRect()));
      return c;
    };
    for (const el of aLaVista) {
      if (!el.isConnected) {
        aLaVista.delete(el);
        continue;
      }
      const c = cajaDe(el);
      if (!c.width || c.left > x + radio || c.right < x - radio || c.top > y + radio || c.bottom < y - radio) continue;
      // Ni lo que llega ni lo que se va: su caja no es lo que se ve. Ni un borde de error: dice algo y la luz lo taparía
      if (el.closest("[inert], [data-ob-sin-luz], [data-llega], [data-nace=''], [data-estado='cerrando'], [data-estado='saliendo'], [data-estado='recogiendo']") || el.getAttribute("aria-invalid") === "true") continue;
      const f = fichaDe(el);
      let [i, a, d, b] = [-1e5, -1e5, 1e5, 1e5];
      // La que va en la mano ya salió de su columna: no la recorta nadie
      for (const p of el.hasAttribute("data-arrastrada") ? [] : f.recortan) {
        const q = cajaDe(p);
        if (q.left > i) i = q.left;
        if (q.top > a) a = q.top;
        if (q.right < d) d = q.right;
        if (q.bottom < b) b = q.bottom;
      }
      if (c.right <= i || c.left >= d || c.bottom <= a || c.top >= b) continue;
      const pieza = { el, f, c, corte: c.left < i || c.top < a || c.right > d || c.bottom > b ? [i, a, d, b] : null, apagada: el.matches(":disabled, [aria-disabled='true']") };
      const encima = el.closest(ENCIMA);
      const capa = cerca.get(encima) || [];
      if (!capa.length) cerca.set(encima, capa);
      capa.push(pieza);
    }
    // Abajo la página; encima, lo que flota, en el orden en que se apila
    const altura = (e) => (e ? Number(getComputedStyle(e).zIndex) || 0 : -1);
    mapa = [...cerca].map(([encima, piezas]) => ({ encima, piezas, z: altura(encima) })).sort((p, q) => p.z - q.z);
    mapa.forEach((k) => k.piezas.sort((p, q) => (p.el.compareDocumentPosition(q.el) & 4 ? -1 : 1)));
    vencido = false;
    medido = performance.now();
  }

  /* --- Dibujar ------------------------------------------------------------------------------ */
  const TENSA = 0.5523; // con esta tensión, una curva de Bézier es un cuarto de círculo
  const redondear = (l, t, d, b, r) => {
    const k = 1 - TENSA;
    ctx.beginPath();
    ctx.moveTo(l + r[0], t);
    ctx.lineTo(d - r[1], t);
    ctx.bezierCurveTo(d - r[1] * k, t, d, t + r[1] * k, d, t + r[1]);
    ctx.lineTo(d, b - r[2]);
    ctx.bezierCurveTo(d, b - r[2] * k, d - r[2] * k, b, d - r[2], b);
    ctx.lineTo(l + r[3], b);
    ctx.bezierCurveTo(l + r[3] * k, b, l, b - r[3] * k, l, b - r[3]);
    ctx.lineTo(l, t + r[0]);
    ctx.bezierCurveTo(l, t + r[0] * k, l + r[0] * k, t, l + r[0], t);
    ctx.closePath();
  };
  // Solo se dibuja el tramo que de verdad alcanza la luz: de una tarjeta grande, casi siempre uno o dos
  const alcanza = (x0, y0, x1, y1) => {
    const c = lado / 2;
    const dx = Math.max(Math.min(x0, x1) - c, 0, c - Math.max(x0, x1));
    const dy = Math.max(Math.min(y0, y1) - c, 0, c - Math.max(y0, y1));
    return dx * dx + dy * dy < c * c;
  };
  const recto = (cuanto, x0, y0, x1, y1) => {
    if (cuanto < 0.02 || !alcanza(x0, y0, x1, y1)) return;
    ctx.globalAlpha = cuanto;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };
  /** Una esquina: sale de (x0, y0), dobla en (ex, ey) y llega a (x1, y1). */
  const esquina = (cuanto, x0, y0, ex, ey, x1, y1) => {
    if (cuanto < 0.02 || !alcanza(x0, y0, x1, y1)) return;
    ctx.globalAlpha = cuanto;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + (ex - x0) * TENSA, y0 + (ey - y0) * TENSA, x1 + (ex - x1) * TENSA, y1 + (ey - y1) * TENSA, x1, y1);
    ctx.stroke();
  };
  function dibujar(ox, oy) {
    const grosor = Math.max(1, Math.floor(escala)); // un borde de 1 px, como lo pinta el navegador
    const m = grosor / 2;
    const c = lado / 2;
    const lejos = ALTURA * escala;
    const px = (v, o) => Math.round(v * escala) - o;
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, lado, lado);
    ctx.lineWidth = grosor;
    ctx.lineCap = "butt";
    ctx.strokeStyle = brillos.canto;

    const ahora = performance.now();
    const recortar = ([i, a, d, b]) => {
      ctx.beginPath();
      ctx.rect(px(i, ox), px(a, oy), px(d, ox) - px(i, ox), px(b, oy) - px(a, oy));
      ctx.clip();
    };
    for (const { encima, piezas } of mapa) {
      let cara = null; // la pieza saliente de más adentro que tiene el cursor encima recibe la luz en la cara
      for (const { el, f, c: caja, corte, apagada } of piezas) {
        const [L, T, D, B] = [px(caja.left - f.afuera, ox), px(caja.top - f.afuera, oy), px(caja.right + f.afuera, ox), px(caja.bottom + f.afuera, oy)];
        const tope = Math.min(D - L, B - T) / 2;
        const r = f.radios.map((v) => Math.min(tope, (v + f.afuera) * escala));
        if (el === encima) {
          ctx.globalCompositeOperation = "destination-out";
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#000"; // borra tanto como opaco sea: con el color de la piel casi no borraba
          redondear(L, T, D, B, r);
          ctx.fill();
          ctx.globalCompositeOperation = "source-over";
        }
        if (f.soloTapa) continue;
        if (corte) {
          ctx.save();
          recortar(corte);
        }
        // Recién llegada, se enciende poco a poco
        const fuerza = Math.min(1, (ahora - f.naci) / 220) * (apagada ? 0.4 : 1);
        const signo = f.hundida ? -1 : 1;
        // Cuánto mira a la luz cada lado: d es la distancia hacia afuera de ese lado
        const mira = (d) => (0.44 + 0.56 * (0.5 + (0.5 * signo * d) / (Math.abs(d) + lejos))) * fuerza;
        const [arriba, derecha, abajo, izquierda] = [mira(T - c), mira(c - D), mira(c - B), mira(L - c)];
        const [l, t, d, b] = [L + m, T + m, D - m, B - m];
        const [si, sd, id, ii] = r.map((v) => Math.max(0, v - m));
        recto(arriba, l + si, t, d - sd, t);
        recto(derecha, d, t + sd, d, b - id);
        recto(abajo, d - id, b, l + ii, b);
        recto(izquierda, l, b - ii, l, t + si);
        if (sd) esquina((arriba + derecha) / 2, d - sd, t, d, t, d, t + sd);
        if (id) esquina((derecha + abajo) / 2, d, b - id, d, b, d - id, b);
        if (ii) esquina((abajo + izquierda) / 2, l + ii, b, l, b, l, b - ii);
        if (si) esquina((izquierda + arriba) / 2, l, t + si, l, t, l + si, t);
        if (corte) ctx.restore();
        if (brillos.piel && !f.hundida && !apagada && L < c && D > c && T < c && B > c && !el.matches(".ob-app__contenido")) cara = { caja: [L, T, D, B, r], fuerza, corte };
      }
      if (cara) {
        ctx.save();
        if (cara.corte) recortar(cara.corte);
        ctx.globalAlpha = cara.fuerza;
        ctx.fillStyle = brillos.piel;
        redondear(...cara.caja);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* --- El ciclo: solo mientras algo se mueve ------------------------------------------------- */
  function pintar(ahora) {
    cuadro = 0;
    if (!viva) return;
    // La lámpara tiene inercia: se queda un poco atrás de la mano
    const paso = Math.min(64, ahora - (antes || ahora - 16));
    antes = ahora;
    const parte = 1 - Math.exp(-paso / INERCIA);
    x += (destinoX - x) * parte;
    y += (destinoY - y) * parte;
    const llego = Math.abs(destinoX - x) + Math.abs(destinoY - y) < 0.4;
    if (llego) [x, y] = [destinoX, destinoY];
    // Mientras una ventana cruza la pantalla la lámpara descansa: ella tapa lo de atrás y todavía no está en su sitio
    if (doc.querySelector(":is(.ob-ventana, .ob-dialogo, .ob-cajon):is([data-nace=''], [data-estado='cerrando'])")) {
      lienzo?.removeAttribute("data-encendida");
      ctx?.clearRect(0, 0, lado, lado); // de una vez: lo ya dibujado no se queda atrás mientras la pieza se va
      firma = null;
      vencido = true;
      return pedir();
    }
    const moviendose = ahora < despierta;
    if (vencido || moviendose || ahora - medido > 240) medir();
    preparar();
    // El lienzo cae siempre en un píxel entero: el canto dibujado coincide con el de la pieza
    const ox = Math.round((x - radio) * escala);
    const oy = Math.round((y - radio) * escala);
    let nueva = ox * 31 + oy;
    for (const { piezas } of mapa) for (const { c } of piezas) nueva = ((nueva * 31 + c.left * 7 + c.top * 5 + c.right * 3 + c.bottom) * 16) | 0;
    if (nueva !== firma || moviendose) {
      firma = nueva;
      dibujar(ox, oy);
      lienzo.style.transform = `translate3d(${ox / escala}px, ${oy / escala}px, 0)`;
    }
    if (!quieta) lienzo.setAttribute("data-encendida", "");
    if (!llego || moviendose) pedir();
    else antes = 0;
  }
  const pedir = () => {
    if (!cuadro && viva) cuadro = requestAnimationFrame(pintar);
  };
  /** Algo cambió de sitio, apareció o se fue: hay que mirar de nuevo durante un momento. */
  function despertar(ms = 420) {
    despierta = Math.max(despierta, performance.now() + ms);
    vencido = true;
    pedir();
  }
  function apagar() {
    viva = false;
    cancelAnimationFrame(cuadro);
    cuadro = antes = 0;
    lienzo?.removeAttribute("data-encendida");
  }
  function encender(px, py) {
    if (!viva) {
      viva = true;
      [x, y] = [px, py];
      vencido = true;
    }
    [destinoX, destinoY] = [px, py];
    pedir();
  }

  doc.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch" || !fino.matches || reducido()) return viva && apagar();
      if (e.buttons) vencido = true; // arrastrando: las piezas cambian de sitio
      encender(e.clientX, e.clientY);
    },
    { passive: true }
  );
  // Al desplazar se apaga de una vez: el desplazamiento va por otro lado y los cantos quedarían atrás
  doc.addEventListener(
    "scroll",
    () => {
      if (!viva) return;
      lienzo?.removeAttribute("data-encendida");
      clearTimeout(quieta);
      quieta = setTimeout(() => {
        quieta = 0;
        vencido = true;
        pedir();
      }, 140);
    },
    { passive: true, capture: true }
  );
  ["pointerdown", "pointerup", "keydown", "transitionrun", "animationstart"].forEach((t) => doc.addEventListener(t, () => viva && despertar(), { passive: true, capture: true }));
  window.addEventListener("resize", () => despertar());
  raiz.addEventListener("pointerleave", apagar);
  window.addEventListener("blur", apagar);

  return {
    observar(ctxDom) {
      if (ctxDom.matches?.(PIEZAS)) ojo.observe(ctxDom);
      ctxDom.querySelectorAll?.(PIEZAS).forEach((el) => ojo.observe(el));
      if (viva) despertar();
    },
    /** Cambió quién está inerte o qué tapa qué. */
    invalidar: () => viva && despertar(),
    /** Cambiaron los colores o los radios: tema, marca, densidad. */
    renovar() {
      brillos = null;
      firma = null;
      aLaVista.forEach((el) => fichas.delete(el));
      if (viva) despertar();
    },
    /** Lleva la luz a un punto por código. */
    llevar: (px, py) => !reducido() && encender(px, py),
    apagar
  };
})();
O.luz = { llevar: luz.llevar, apagar: luz.apagar, renovar: luz.renovar };
