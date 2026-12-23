/* ---------------------------------------------------------------------------------------- */
/* Portada: el despiece                                                                        */
/* ---------------------------------------------------------------------------------------- */
/*
 * Una pantalla de verdad que se acuesta y se separa en sus planos. La proyección es paralela, sin punto
 * de fuga: cada plano se mueve con una matriz plana. Por eso, quieto, el modelo se pinta directo en la
 * hoja, con la letra y las líneas nítidas a cualquier escala, y no deja ni una capa en la tarjeta
 * gráfica. Y por eso las guías se calculan: en un cuadro no se mide nada.
 */
const POSE = { inclina: 52, gira: 28 }; // grados, ya separada
const RAD = Math.PI / 180;
const entre = (v, min, max) => Math.min(max, Math.max(min, v));
/** De 0 a 1 mientras `v` va de `desde` a `hasta`; sale y llega despacio. */
const tramo = (v, desde, hasta) => {
  const p = entre((v - desde) / (hasta - desde), 0, 1);
  return p * p * (3 - 2 * p);
};
/** Acostar es girar en el plano y aplastar (m). Subir 1 px es correr en el plano (ux, uy), siempre en línea recta. */
const proyectar = (acuesta, x = 0, y = 0) => {
  const a = (POSE.gira * acuesta + y) * RAD;
  const b = (POSE.inclina * acuesta + x) * RAD;
  const [ca, sa, cb, tb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.tan(b)];
  return { m: [ca, -sa * cb, sa, ca * cb], ux: tb * sa, uy: -tb * ca };
};
/** ¿Lo movió la mano? Cuando la página se desplaza debajo del cursor también llega un movimiento, pero de 0 px. */
const conRaton = (e) => e.pointerType === "mouse" && (e.movementX || e.movementY);
const EJEMPLO = "PE-26015"; // el pedido que se completa solo

// Los números del modelo salen de la misma cuenta que las demás pantallas. Se escriben antes de que
// arranque el motor: la gráfica y las cifras ya los encuentran puestos
{
  const r = D.resumen();
  $$("[data-cat-dato]").forEach((el) => {
    const v = el.dataset.catDato.split(".").reduce((o, k) => o[k], r);
    el.textContent = formatear(v);
    if (el.hasAttribute("data-ob-cifra")) el.dataset.obCifra = v;
  });
  $("[data-cat-mes]").textContent = D.fechas.aFecha(D.HOY).toLocaleDateString("es", { month: "long", year: "numeric", timeZone: "UTC" });
  $("[data-cat-dia]").textContent = Number(D.HOY.slice(8));
  const semanas = D.porSemana().filter((x) => x.semana <= D.fechas.semanaDe(D.HOY)).slice(-8);
  const grafica = $("[data-cat-semanas]");
  grafica.dataset.valores = semanas.map((x) => x.n).join();
  grafica.dataset.etiquetas = semanas.map((x) => x.semana).join();
  // Seis: compacta los enseña todos, normal cinco y amplia cuatro, en el mismo alto
  $("[data-cat-filas]").innerHTML = D.pedidos
    .slice(0, 6)
    .map(
      (p) =>
        `<tr data-fila${p.id === EJEMPLO ? ' aria-selected="true"' : ""}><td data-codigo>${p.id}</td><td>${escapar(p.cliente)}</td><td><span class="ob-estado" data-estado="${p.estado}"><span class="ob-glifo"></span>${p.estadoTexto}</span></td><td data-alineacion="derecha">${formatear(p.valor)}</td></tr>`
    )
    .join("");
}

/** Un grupo de opciones con una sola parada de Tab: las flechas pasan a la de al lado y la escogen. */
function conFlechas(opciones, escoger) {
  const parada = () => {
    const una = opciones.find((o) => o.getAttribute("aria-checked") === "true") || opciones[0];
    opciones.forEach((o) => (o.tabIndex = o === una ? 0 : -1));
  };
  opciones[0].parentElement.addEventListener("keydown", (e) => {
    const paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const a = (opciones.indexOf(e.target) + paso + opciones.length) % opciones.length;
    opciones[a].focus();
    escoger(a);
  });
  parada();
  return parada;
}
/** Los puntos de marca: tocar uno viste el catálogo entero. */
function ponerPuntos(caja) {
  caja.innerHTML = MARCAS.map(punto).join("");
  doc.addEventListener("cat:marca", conFlechas([...caja.children], (i) => aplicarMarca(MARCAS[i])));
}

function despiece(sec) {
  const escena = $("[data-cat-escena]", sec);
  const modelo = $("[data-cat-modelo]", sec);
  const guias = $("[data-cat-guias]", sec);
  const mando = $("[data-cat-separar]", sec);
  const mandos = $(".cat-mandos", sec);
  const textos = $(".cat-despiece__textos", sec);
  const enlaces = $$("a[data-de]", sec);
  const de = (nombre) => $(`[data-pieza="${nombre}"]`, modelo);
  const nuevo = (clase, donde, antes = null) => {
    const e = doc.createElement("i");
    e.className = clase;
    return donde.insertBefore(e, antes);
  };

  /* --- Las piezas: hasta dónde sube cada una y en qué parte del recorrido --- */
  const planos = $$("[data-alza]", modelo).map((el) => {
    const [desde, hasta] = el.dataset.sube.split(" ").map(Number);
    return { el, alza: Number(el.dataset.alza), desde, hasta, z: 0, extra: 0, flota: el.classList.contains("cat-plano--flota") };
  });
  const planoDe = (el) => planos.find((p) => p.el === el);
  planos.forEach((p) => (p.sobre = planoDe(p.el.parentElement))); // la navegación sube desde el marco
  const boton = de("boton");
  const planoBoton = planoDe(boton.parentElement);
  // El canto de cada losa y la sombra que deja en lo que tiene debajo se pintan una vez
  const cantos = $$("[data-grosor]", modelo).map((el) => ({ el: nuevo("cat-grosor", el, el.firstChild), grosor: Number(el.dataset.grosor) }));
  const sombras = $$("[data-sombra]", modelo).map((pieza) => {
    const [bajo, fuerza, dx = 8, dy = 14] = pieza.dataset.sombra.split(" ");
    // En el piso o sobre las tarjetas va suelta, a su altura; en una losa va pintada en ella
    const suelta = { piso: [-140, planos[0].el], tarjetas: [planoBoton.alza, $(".cat-plano--flota", modelo)] }[bajo];
    const suelo = suelta ? modelo : de(bajo);
    return { plano: planoDe(pieza), suelo, z: suelta?.[0] || 0, fuerza: Number(fuerza), dx: Number(dx), dy: Number(dy), el: nuevo("cat-sombra", suelo, suelta?.[1]) };
  });
  // Cada nombre de los lados tiene su guía
  enlaces.forEach((a, i) => {
    const trazo = doc.createElementNS("http://www.w3.org/2000/svg", "polyline");
    guias.append(trazo);
    const pieza = de(a.dataset.de);
    a.__guia = { trazo, i, pieza, plano: planoDe(pieza), corrido: 0 };
  });

  let s = 0; // cuánto está separado
  let gx = 0; // cuánto se inclina hacia el cursor, en grados
  let gy = 0;
  let destino = { x: 0, y: 0 };
  let conGuias = true;
  const caja = { w: 0, h: 0, medio: [0, 0], zoom: 1, plana: 0.6, abierta: 0.7, aleja: 0, de: [0, 0], a: [0, 0] };

  /** A dónde cae un punto del modelo que está a cierta altura: px desde el centro, a escala 1. */
  const cae = ({ m, ux, uy }, x, y, z) => {
    const u = x - caja.w / 2 + ux * z;
    const v = y - caja.h / 2 + uy * z;
    return [m[0] * u + m[2] * v, m[1] * u + m[3] * v];
  };
  /** Lo que ocupa una caja del modelo, vista desde afuera: [izquierda, arriba, derecha, abajo]. */
  const ocupa = (P, { x, y, w, h }, z) => {
    const q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => cae(P, a, b, z));
    const [xs, ys] = [0, 1].map((k) => q.map((v) => v[k]));
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  /** Cómo va el modelo cuando está separado `t`: la proyección, la escala y el centro. */
  const pose = (t, x = 0, y = 0) => {
    const acuesta = tramo(t, 0, 0.8);
    // Primero se acuesta en su sitio y después se corre: así su esquina no pasa por debajo de los botones
    const va = tramo(t, 0.34, 0.92);
    return {
      P: proyectar(acuesta, x, y),
      e: (caja.plana + (caja.abierta - caja.plana) * acuesta) * (1 - caja.aleja * Math.sin(Math.PI * t) ** 2),
      x: caja.de[0] + (caja.a[0] - caja.de[0]) * va,
      y: caja.de[1] + (caja.a[1] - caja.de[1]) * acuesta
    };
  };
  /** Pone cada plano a la altura que lleva cuando todo está separado `t`. Devuelve lo que ocupan entre todos. */
  const levantar = (P, t) => {
    planos.forEach((p) => {
      p.alto = p.alza * tramo(t, p.desde, p.hasta) + (p.sobre?.alto || 0);
      p.vista = p.sitio.w && (t === 1 || !p.flota) ? ocupa(P, p.sitio, p.alto) : null; // lo que flota aún va en el botón
    });
    return [0, 1, 2, 3].map((k) => Math[k < 2 ? "min" : "max"](...planos.filter((p) => p.vista).map((p) => p.vista[k])));
  };
  /** Dónde está algo dentro del modelo, sin contar lo que se levanta. */
  const sitio = (el) => {
    let [x, y] = [0, 0];
    for (let p = el; p && p !== modelo; p = p.offsetParent) {
      x += p.offsetLeft;
      y += p.offsetTop;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };

  /* --- Encajar: lo más grande que quepa sin pisar los textos, los nombres ni los mandos --- */
  const medirPiezas = () => {
    Object.assign(caja, { w: modelo.offsetWidth, h: modelo.offsetHeight });
    const b = sitio(boton);
    planos.forEach((p) => {
      const q = (p.sitio = sitio(p.el));
      if (p.flota) p.nace = [b.x + b.w / 2 - q.x - q.w / 2, b.y + b.h / 2 - q.y - q.h / 2];
    });
    enlaces.forEach(({ __guia: g }) => {
      const [x, y] = g.pieza.dataset.punto.split(" ").map((v) => v / 100);
      const q = sitio(g.pieza);
      Object.assign(g, { x: q.x + q.w * x, y: q.y + q.h * y });
    });
    sombras.forEach(({ el, plano: { sitio: q }, suelo }) => {
      const base = planoDe(suelo)?.sitio || { x: 0, y: 0 };
      Object.assign(el.style, { left: `${q.x - base.x}px`, top: `${q.y - base.y}px`, width: `${q.w}px`, height: `${q.h}px` });
    });
  };
  /**
   * ¿Con esa escala y ese centro, algún plano pisa un estorbo? Un plano acostado y un rectángulo derecho se
   * cruzan si sus cajas se cruzan vistas de frente y también vistas desde el plano.
   */
  const choca = ({ m: [a, b, c, d], ux, uy }, e, cx, cy, estorbos) => {
    const det = (a * d - b * c) * e;
    return estorbos.some((r) => {
      const [rx, ry] = [(r.left + r.right) / 2 - cx, (r.top + r.bottom) / 2 - cy];
      const [mw, mh] = [(r.right - r.left) / 2, (r.bottom - r.top) / 2];
      // El estorbo visto desde el plano: su centro y la mitad de lo que ocupa
      const [u, v] = [(d * rx - c * ry) / det + caja.w / 2, (a * ry - b * rx) / det + caja.h / 2];
      const [mu, mv] = [(Math.abs(d) * mw + Math.abs(c) * mh) / det, (Math.abs(a) * mh + Math.abs(b) * mw) / det];
      return planos.some(({ sitio: q, vista, alto }) => {
        if (!vista || r.right <= cx + e * vista[0] || r.left >= cx + e * vista[2] || r.bottom <= cy + e * vista[1] || r.top >= cy + e * vista[3]) return false;
        const [x, y] = [q.x + ux * alto, q.y + uy * alto];
        return u + mu > x && u - mu < x + q.w && v + mv > y && v - mv < y + q.h;
      });
    });
  };
  /** La escala más grande que cabe en `libre` sin pisar un estorbo, y el centro más parejo para ella. */
  const acomodar = (P, libre, estorbos) => {
    const [i, t, d, b] = levantar(P, 1);
    const lugar = (e, n) => {
      const [x0, x1, y0, y1] = [libre.left - e * i, libre.right - e * d, libre.top - e * t, libre.bottom - e * b];
      let mejor = null;
      for (let k = 0; k <= n * 3; k++)
        for (let j = 0; j <= n; j++) {
          const lejos = Math.abs(k / n / 3 - 0.5) + Math.abs(j / n - 0.7) * 0.6; // al medio y un poco abajo
          if (mejor && lejos >= mejor.lejos) continue;
          const [x, y] = [x0 + ((x1 - x0) * k) / n / 3, y0 + ((y1 - y0) * j) / n];
          if (!choca(P, e, x, y, estorbos)) mejor = { e, x, y, lejos };
        }
      return mejor;
    };
    // Por mitades: cada vuelta descarta la mitad de las escalas que quedan
    let [cabe, no] = [0.24, Math.min(1.5, (libre.right - libre.left) / (d - i), (libre.bottom - libre.top) / (b - t))];
    for (let k = 0; k < 7; k++) {
      const e = (cabe + no) / 2;
      if (lugar(e, 4)) cabe = e;
      else no = e;
    }
    // Un punto menos de lo justo: que no quede tocando los tres bordes a la vez
    return lugar(cabe * 0.985, 8) || { e: cabe, x: (libre.left + libre.right) / 2, y: (libre.top + libre.bottom) / 2 };
  };
  const letras = doc.createRange();
  const renglones = (nodo) => (letras.selectNodeContents(nodo), [...letras.getClientRects()]);
  /** De frente y completa, en el medio de `libre`. */
  const deFrente = (libre) => {
    const [i, t, d, b] = levantar(proyectar(0), 0);
    const e = Math.min((libre.right - libre.left) / (d - i), (libre.bottom - libre.top) / (b - t));
    caja.plana = e;
    caja.de = [(libre.left + libre.right - e * (i + d)) / 2 - caja.medio[0], (libre.top + libre.bottom - e * (t + b)) / 2 - caja.medio[1]];
  };
  /**
   * El modelo se arma casi a su tamaño (zoom): al moverse, cada plano es una imagen que casi no hay que
   * encoger. Solo se vuelve a armar si la escala cambia de verdad, porque cuesta acomodarlo entero.
   */
  const armarA = (e) => {
    if (Math.abs(e / caja.zoom - 1) < 0.12) return;
    caja.zoom = e;
    modelo.style.zoom = e.toFixed(3);
  };
  const conAire = (q, aire) => ({ left: q.left - aire, top: q.top - aire, right: q.right + aire, bottom: q.bottom + aire });
  /**
   * Corre cada nombre a la altura de su pieza, en orden y sin tocar el modelo, el texto ni otro nombre, y deja
   * lista su guía. Devuelve a cuántos px de su altura quedó el que peor quedó.
   */
  const nombrar = (P, { e, x, y }, nombres, texto, suelo) => {
    const puestos = [...texto];
    let lejos = 0;
    enlaces.forEach((a, i) => {
      const g = a.__guia;
      const { left, right, top, bottom, palabra, pasa } = nombres[i];
      const alto = bottom - top;
      const [x2, y2] = cae(P, g.x, g.y, g.plano.alto).map((v, j) => v * e + [x, y][j]);
      const ideal = y2 + Number(a.dataset.corre) - alto / 2;
      const techo = nombres[i - 1]?.left === left ? puestos.at(-1).bottom + 2 : 14; // debajo del anterior de su lista
      const libre = (t) => {
        const q = { left, right, top: t, bottom: t + alto };
        return t >= techo && q.bottom < suelo && !choca(P, e, x, y, [conAire(q, 12)]) && !puestos.some((o) => o.left < right && o.right > left && o.top < q.bottom && o.bottom > t);
      };
      let va;
      for (let d = 0; d < suelo && va === undefined; d += 4) va = [ideal - d, ideal + d].find(libre);
      lejos = Math.max(lejos, va === undefined ? 999 : Math.abs(va - ideal));
      va = Math.round(va ?? top);
      puestos.push({ left, right, top: va, bottom: va + alto });
      g.corrido = va - top;
      g.derecha = palabra.left > caja.medio[0];
      g.pasa = pasa + 10; // por la izquierda la guía no baja hasta haber pasado la segunda línea del nombre
      // Si la pieza queda justo encima o debajo del nombre, la guía sale derecha; si no, por el lado
      g.derecho = x2 > left - 6 && x2 < pasa && (y2 < va || y2 > va + alto);
      g.desde = g.derecho ? [Math.max(x2, left + 14), y2 < va ? va + 2 : va + alto - 2] : [g.derecha ? left - 2 : palabra.right + 8, (palabra.top + palabra.bottom) / 2 + g.corrido];
    });
    return lejos;
  };
  /** De camino ocupa más que al llegar: se aleja lo justo para no pisar nada ni salirse de la escena. */
  const alejar = (estorbos) => {
    const [mx, my] = caja.medio;
    const pisa = () => {
      for (let t = 0.1; t < 0.95; t += 0.05) {
        const { P, e, x, y } = pose(t);
        const [i, a, d, b] = levantar(P, t);
        const sale = Math.max(Math.abs(x + e * i), Math.abs(x + e * d)) > mx || Math.max(Math.abs(y + e * a), Math.abs(y + e * b)) > my;
        if (sale || choca(P, e, x + mx, y + my, estorbos)) return true;
      }
      return false;
    };
    for (caja.aleja = 0; caja.aleja < 0.2 && pisa(); ) caja.aleja += 0.01;
  };
  const encajar = () => {
    const r = escena.getBoundingClientRect();
    if (!r.width) return;
    const P = proyectar(1);
    const [mx, my] = (caja.medio = [r.width / 2, r.height / 2]);
    medirPiezas();
    conGuias = getComputedStyle(textos).position === "absolute";
    if (!conGuias) {
      deFrente({ left: 16, top: 16, right: r.width - 16, bottom: r.height - 16 });
      const { e, x, y } = acomodar(P, { left: 12, top: 8, right: r.width - 12, bottom: r.height - 8 }, []);
      Object.assign(caja, { abierta: e, a: [x - mx, y - my] });
      alejar([]);
      return armarA(e);
    }
    // Primero se mide todo y al final se escribe
    const aqui = (q, baja = 0) => ({ left: q.left - r.left, top: q.top - r.top - baja, right: q.right - r.left, bottom: q.bottom - r.top - baja });
    const texto = [...$$("h1, p", textos).flatMap(renglones), ...$$("a", textos).map((a) => a.getBoundingClientRect())].map((q) => conAire(aqui(q), 18));
    const abajo = conAire(aqui(mandos.getBoundingClientRect()), 18);
    const suelo = abajo.top;
    const desde = aqui(textos.getBoundingClientRect()).right + 36;
    const nombres = enlaces.map((a) => {
      const { corrido } = a.__guia; // lo que se corrió la vez pasada no cuenta
      const span = $("span", a);
      return { ...aqui(a.getBoundingClientRect(), corrido), palabra: aqui(renglones(span.firstChild)[0], corrido), pasa: Math.max(...renglones(span).map((q) => aqui(q).right)) };
    });
    // De frente cabe entre el texto y el borde; separada, donde los nombres la dejen
    deFrente({ left: desde, top: 30, right: r.width - 32, bottom: suelo - 18 });
    const estorbos = [...texto, ...nombres.map((q) => conAire(q, 12))];
    // Lo más grande que quepa. Si así algún nombre queda lejos de su pieza, les deja más lado a la derecha
    let mejor = { lejos: Infinity };
    for (let lado = 20; lado < 260 && mejor.lejos > 90; lado += 40) {
      const puesto = acomodar(P, { left: 20, top: 14, right: r.width - lado, bottom: suelo }, estorbos);
      const lejos = nombrar(P, puesto, nombres, texto, suelo);
      if (lejos < mejor.lejos) mejor = { ...puesto, lejos };
    }
    nombrar(P, mejor, nombres, texto, suelo);
    const { e, x, y } = mejor;
    Object.assign(caja, { abierta: e, a: [x - mx, y - my] });
    enlaces.forEach((a) => (a.parentElement.style.translate = `0 ${a.__guia.corrido}px`));
    alejar([...texto, abajo]);
    armarA(e);
  };

  /* --- Un cuadro --- */
  const correr = (x, y) => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
  let pintada = -1;
  const pintar = () => {
    const cambia = s !== pintada; // al inclinarse, lo que solo depende de la distancia no se toca
    pintada = s;
    const { P, e, x, y } = pose(s, gx, gy);
    const k = e / caja.zoom;
    modelo.style.transform = `${correr(x / caja.zoom, y / caja.zoom)} matrix(${P.m.map((v) => (v * k).toFixed(5)).join(", ")}, 0, 0)`;
    for (const p of planos) {
      p.va = tramo(s, p.desde, p.hasta);
      if (!p.flota) {
        p.z = p.alza * p.va + p.extra;
        p.el.style.transform = correr(P.ux * p.z, P.uy * p.z);
        continue;
      }
      // Lo que flota nace del botón: sale de su sitio y a su altura, y viaja en arco hasta la suya
      p.z = planoBoton.z + (p.alza - planoBoton.z) * p.va + p.extra;
      p.falta = [p.nace[0] * (1 - p.va) ** 1.7, p.nace[1] * (1 - p.va ** 1.5)];
      p.el.style.transform = correr(P.ux * p.z + p.falta[0], P.uy * p.z + p.falta[1]) + (p.va < 1 ? ` scale(${(0.36 + 0.64 * p.va).toFixed(4)})` : "");
      if (cambia) p.el.style.opacity = p.va < 1 ? tramo(p.va, 0.02, 0.3).toFixed(3) : "";
    }
    for (const f of sombras) {
      const { va, falta = [0, 0] } = f.plano;
      const z = f.z * planoBoton.va;
      if (cambia || z) f.el.style.transform = correr(P.ux * z + falta[0] + f.dx * va, P.uy * z + falta[1] + f.dy * va);
      if (cambia) f.el.style.opacity = (f.fuerza * tramo(s, 0.3, 0.95) * va).toFixed(3);
    }
    if (cambia) {
      for (const c of cantos) {
        c.el.style.transform = correr(-P.ux * c.grosor, -P.uy * c.grosor);
        c.el.style.opacity = tramo(s, 0, 0.12).toFixed(3); // de frente no hay canto: solo ensuciaría el filo
      }
      sec.toggleAttribute("data-abierta", s > 0.8);
    }
    if (!conGuias) return;
    for (const a of enlaces) {
      const g = a.__guia;
      // Los nombres llegan cuando el modelo ya casi está en su sitio, uno detrás de otro
      if (cambia) g.trazo.style.opacity = a.parentElement.style.opacity = tramo(s, 0.8 + g.i * 0.014, 0.92 + g.i * 0.012).toFixed(3);
      if (s < 0.8) continue;
      const [dx, dy] = cae(P, g.x, g.y, g.plano.z + (g.plano.sobre?.z || 0));
      const [x2, y2] = [caja.medio[0] + x + dx * e, caja.medio[1] + y + dy * e];
      const [x1, y1] = g.desde;
      const codo = g.derecho ? x1 : g.derecha ? Math.min(x1 - 12, Math.max(x2 + 10, x1 - 28)) : Math.max(x1 + 12, Math.min(x2 - 10, g.pasa));
      // «points» y no «d»: es el único de los dos que no obliga a recalcular el estilo
      g.trazo.setAttribute("points", [x1, y1, codo, y1, x2, y2].map((v) => v.toFixed(1)).join(" "));
    }
  };

  /* --- Un solo ciclo, y solo mientras algo se mueve --- */
  let meta = 0; // a dónde va la separación
  let viaje = null; // cuando va sola: { desde, hasta, ms, inicio }
  let cuadro = 0;
  let antes = 0;
  let ultimo = 0;
  const paso = (ahora) => {
    // Lo mismo a 60 que a 144 Hz: todo se acerca según el tiempo, no según los cuadros
    const dt = Math.min(64, ahora - (antes || ahora - 16));
    antes = ahora;
    let vivo = false;
    if (viaje) {
      viaje.inicio ??= ahora;
      const p = Math.min(1, (ahora - viaje.inicio) / viaje.ms);
      // Arranca despacio, como si pesara, y llega sin rebote. Los dos trozos se juntan a la misma velocidad
      s = viaje.desde + (viaje.hasta - viaje.desde) * (p < 0.36 ? 3.531 * p * p : 1 - 2.069 * (1 - p) ** 3);
      if (p === 1) [s, viaje] = [meta, null];
      ponerMando();
      vivo = true;
    } else if (s !== meta) {
      s += (meta - s) * (1 - Math.exp(-dt / 70));
      if (Math.abs(meta - s) < 0.002) s = meta;
      vivo = true;
    }
    if (Math.abs(destino.x - gx) + Math.abs(destino.y - gy) > 0.02) {
      const cerca = 1 - Math.exp(-dt / 176);
      gx += (destino.x - gx) * cerca;
      gy += (destino.y - gy) * cerca;
      vivo = true;
    }
    for (const p of planos) {
      const sube = p.senalado ? 26 : 0;
      if (p.extra === sube) continue;
      p.extra += (sube - p.extra) * (1 - Math.exp(-dt / 60));
      if (Math.abs(sube - p.extra) < 0.2) p.extra = sube;
      vivo = true;
    }
    if (vivo) {
      ultimo = ahora;
      pintar();
      vigilar();
    }
    // Un respiro antes de soltar las capas: el cursor que para y sigue no las arma y desarma cada vez
    if (ahora - ultimo < 160) return (cuadro = requestAnimationFrame(paso));
    cuadro = antes = 0;
    modelo.removeAttribute("data-mueve");
  };
  const mover = (separa) => {
    if (separa || !cuadro) modelo.dataset.mueve = separa ? "separa" : "";
    if (cuadro) return;
    ultimo = performance.now();
    cuadro = requestAnimationFrame(paso);
  };
  const ponerMando = () => {
    const v = Math.round(s * 100);
    if (Number(mando.value) === v) return;
    mando.value = v;
    mando.dispatchEvent(new Event("input", { bubbles: true }));
  };
  /** Deja la separación en su meta, sin recorrido. */
  const saltar = () => {
    [s, viaje] = [meta, null];
    ponerMando();
    pintar();
    vigilar();
  };
  /** Lleva la separación hasta `hasta`. Con `ms` va sola; sin él, sigue a la mano. */
  const separar = (hasta, ms) => {
    meta = hasta;
    if (quieto()) return saltar();
    viaje = ms ? { desde: s, hasta, ms } : null;
    mover(true);
  };

  /* --- La portada trabaja una vez, al terminar de separarse --- */
  const capsula = $(".ob-proceso", modelo);
  const [frase, guion, dato, visto] = [".ob-proceso__texto", ".ob-cursor", ".ob-proceso__dato", ".ob-proceso__icono"].map((x) => $(x, capsula));
  const estado = $('[aria-selected="true"] .ob-estado', modelo);
  const pendientes = $("[data-cat-pendientes]", modelo);
  const unidades = $("[data-cat-pendientes-u]", modelo);
  const recado = nuevo("cat-recado", modelo);
  const pedido = D.pedidos.find((p) => p.id === EJEMPLO);
  const total = D.pedidos.length;
  const cola = D.resumen().porEstado.pendiente;
  let aLaVista = false;
  let hecho = false;
  let vez = 0;
  const avanzar = (n) => {
    capsula.style.setProperty("--ob-valor", n / total);
    dato.textContent = `${n} de ${total}`;
  };
  const alistar = (listo) => {
    capsula.dataset.fase = listo ? "listo" : "en-curso";
    guion.toggleAttribute("data-vivo", !listo);
    frase.textContent = listo ? "Pedidos.xlsx está listo" : `Exportando ${total} pedidos`;
    guion.hidden = dato.hidden = listo;
    visto.hidden = !listo;
  };
  const completar = (si) => (si ? O.estado(estado, "completado", "Completado") : O.estado(estado, pedido.estado, pedido.estadoTexto));
  const descontar = (si) => {
    O.cifra(pendientes, cola.n - (si ? 1 : 0));
    unidades.textContent = formatear(cola.unidades - (si ? pedido.cantidad : 0));
  };
  const poner = (fin) => {
    vez++;
    hecho = fin;
    avanzar(fin ? total : 29);
    alistar(fin);
    completar(fin);
    descontar(fin);
  };
  /** El guion lleva el recado: sale de donde terminó algo y llega a donde eso cambia otra cosa. */
  const llevar = (a, b, ms) => {
    const P = proyectar(1, gx, gy);
    const [[x0, y0], [x1, y1]] = [a, b].map((el) => {
      const q = sitio(el);
      const { z } = planoDe(el.closest(".cat-plano"));
      return [q.x + q.w / 2 + P.ux * z, q.y + q.h / 2 + P.uy * z];
    });
    const cuadros = Array.from({ length: 17 }, (_, i) => {
      const t = tramo(i / 16, 0, 1);
      return {
        transform: `translate(${(x0 + (x1 - x0) * t ** 1.35).toFixed(1)}px, ${(y0 + (y1 - y0) * (1 - (1 - t) ** 1.35)).toFixed(1)}px) scaleX(${(1 + 0.9 * Math.sin(Math.PI * t)).toFixed(3)})`,
        opacity: i % 16 ? 1 : 0
      };
    });
    recado.animate(cuadros, { duration: ms });
  };
  async function trabajar() {
    const mia = ++vez;
    const sigue = async (ms) => (await espera(ms), mia === vez);
    hecho = true;
    for (const n of [32, 36, 40, 43, 46, total]) {
      if (!(await sigue(190))) return;
      avanzar(n);
    }
    if (!(await sigue(480))) return;
    llevar(guion, $(".ob-glifo", estado), 460);
    alistar(true);
    [frase, visto].forEach((x) => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 }));
    // El estado empieza a aplastarse un momento antes: cuando el guion llega, los dos son una raya
    if (!(await sigue(350))) return;
    completar(true);
    if (!(await sigue(430))) return;
    llevar($(".ob-glifo", estado), pendientes, 440);
    if (await sigue(380)) descontar(true);
  }
  /** Trabaja al llegar, y vuelve al principio cuando la pantalla se junta otra vez. */
  const vigilar = () => {
    if (s === 1 && !hecho) quieto() || !aLaVista ? poner(true) : trabajar();
    else if (s < 0.3 && hecho) poner(false);
  };

  /* --- Quién la mueve --- */
  let aMano = false;
  let estrenada = false;
  mando.addEventListener("input", (e) => {
    if (!e.isTrusted) return;
    aMano = true;
    separar(mando.value / 100);
  });
  new IntersectionObserver(
    ([e]) => {
      aLaVista = e.isIntersecting;
      if (!aLaVista) {
        // Fuera de la vista no se mueve nada: queda como iba a quedar
        if (s !== meta) saltar();
        if (hecho) poner(true);
      } else if (!estrenada) {
        estrenada = true;
        setTimeout(() => aMano || (aLaVista ? separar(1, 1700) : (estrenada = false)), quieto() ? 0 : 700);
      }
    },
    { threshold: 0.3 }
  ).observe(escena);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    sec.addEventListener("pointermove", (e) => {
      if (quieto() || !conRaton(e)) return;
      const r = sec.getBoundingClientRect();
      destino = { x: -((e.clientY - r.top) / r.height - 0.5) * 5, y: ((e.clientX - r.left) / r.width - 0.5) * 7 };
      mover();
    });
    sec.addEventListener("pointerleave", () => ((destino = { x: 0, y: 0 }), mover()));
  }
  const mirar = (a) => {
    enlaces.forEach((x) => {
      const { trazo, pieza, plano } = x.__guia;
      plano.senalado = x === a;
      [x, trazo].forEach((el) => el.toggleAttribute("data-activa", x === a));
      pieza.toggleAttribute("data-senalada", x === a);
    });
    modelo.toggleAttribute("data-mira", !!a);
    mover();
  };
  enlaces.forEach((a) => {
    a.addEventListener("pointerenter", () => mirar(a));
    a.addEventListener("focus", () => {
      if (!a.matches(":focus-visible")) return;
      if (meta < 0.9) separar(1, 700);
      mirar(a);
    });
    a.addEventListener("blur", () => mirar(null));
  });
  $$("[data-cat-lista]", sec).forEach((l) => l.addEventListener("pointerleave", () => mirar(null)));

  ponerPuntos($("[data-cat-puntos]", sec));
  $("[data-cat-densidad]", sec).addEventListener("ob:cambio", (e) => {
    const v = e.detail.valor;
    if (v === "normal") modelo.removeAttribute("data-densidad");
    else modelo.setAttribute("data-densidad", v);
    medirPiezas();
    pintar();
  });
  const temas = $("[data-cat-tema]", sec);
  temas.addEventListener("ob:cambio", (e) => e.detail.valor !== O.tema.actual() && O.tema.fijar(e.detail.valor));
  const igualar = () => O.segmentado.elegir(temas, O.tema.actual());
  doc.addEventListener("ob:tema", igualar);
  igualar();

  // Hasta aquí iba escondido: se acomoda una sola vez, ya con una escala parecida a la que le toca
  armarA(Math.min((escena.clientWidth - 40) / 1310, (escena.clientHeight - 110) / 790));
  for (const p of planos) if (p.flota) p.el.style.opacity = 0; // todavía van dentro del botón
  modelo.hidden = false;
  alistar(false);
  const armar = () => (encajar(), pintar());
  new ResizeObserver(armar).observe(escena);
  if (doc.fonts?.status !== "loaded") doc.fonts?.ready.then(armar);
  // Para las pruebas: la deja a medio camino sin esperar
  sec.__catDespiece = {
    fijar(v) {
      aMano = true;
      meta = v;
      saltar();
    }
  };
}
