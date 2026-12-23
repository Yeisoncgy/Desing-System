/* ========================================================================================== */
/* Árbol                                                                                         */
/* ========================================================================================== */
function iniciarArbol(arbol) {
  arbol.setAttribute("role", "tree");
  const nodos = () => $$('[role="treeitem"]', arbol);
  const visibles = () => nodos().filter((n) => !n.parentElement.closest('[role="treeitem"][aria-expanded="false"]'));
  const padreDe = (n) => n.parentElement.closest('[role="treeitem"]');
  const grupoDe = (n) => $(':scope > [role="group"]', n);
  const filaDe = (n) => $(":scope > .ob-arbol__fila", n);
  const textoDe = (n) => $(".ob-arbol__texto", n)?.textContent.trim() || "";
  const abierto = (n) => n.getAttribute("aria-expanded") === "true";
  const elegido = () => $('[role="treeitem"][aria-selected="true"]', arbol);

  /* Lo elegido es una pieza que sobresale y se muda de fila en fila. Vive dentro de la fila: si arriba se
     abre una rama, baja con ella */
  const marca = crear("span", "ob-material ob-arbol__marca");
  marca.setAttribute("aria-hidden", "true");
  const marcar = (n) => {
    const fila = n && filaDe(n);
    if (!fila || marca.parentNode === fila) return;
    const alaVista = marca.isConnected && visible(marca) && !marca.closest('[aria-expanded="false"] > [role="group"]');
    const a = alaVista && !reducido() ? marca.getBoundingClientRect() : null;
    fila.prepend(marca);
    if (!a) return;
    const b = marca.getBoundingClientRect();
    const cuadros = Array.from({ length: 15 }, (_, i) => {
      const [y, alto] = recorrido(a.top, a.height, b.top, b.height, i / 14);
      return { translate: `0 ${y - b.top}px`, height: `${alto}px` };
    });
    animar(marca, cuadros, { duration: tiempo("--t-resorte", 340), easing: "linear" });
  };

  const preparar = () => {
    nodos().forEach((n) => {
      let nivel = 0;
      for (let p = padreDe(n); p; p = padreDe(p)) nivel++;
      n.setAttribute("aria-level", nivel + 1);
      n.tabIndex = -1;
      const fila = filaDe(n);
      fila.style.setProperty("--ob-nivel", nivel);
      const grupo = grupoDe(n);
      if (grupo) {
        grupo.style.setProperty("--ob-sangria", nivel);
        if (!n.hasAttribute("aria-expanded")) n.setAttribute("aria-expanded", "false");
      } else n.removeAttribute("aria-expanded");
      let flecha = $(":scope > .ob-arbol__flecha", fila);
      if (!flecha) {
        flecha = crear("span", "ob-arbol__flecha");
        flecha.setAttribute("aria-hidden", "true");
        fila.prepend(flecha);
      }
      if (!!flecha.firstElementChild !== !!grupo) flecha.innerHTML = grupo ? icono("chevron-derecha", 14) : "";
    });
    marcar(elegido());
  };
  preparar();
  const conFoco = () => $('[role="treeitem"][tabindex="0"]', arbol);
  const fijarFoco = (n, mover = true) => {
    if (!n) return;
    const antes = conFoco();
    if (antes) antes.tabIndex = -1;
    n.tabIndex = 0;
    if (mover) {
      enfocar(n);
      filaDe(n).scrollIntoView({ block: "nearest" });
    }
  };
  fijarFoco(elegido() || nodos()[0], false);

  /* La rama cambia de alto y empuja lo de abajo (arbol.css): nadie pasa por encima de nadie */
  const alternar = (n, abrir = !abierto(n)) => {
    if (!grupoDe(n) || abierto(n) === abrir) return;
    n.setAttribute("aria-expanded", String(abrir));
    if (!abrir && n.contains(doc.activeElement) && doc.activeElement !== n) fijarFoco(n);
    emitir(arbol, "abrir", { nodo: n, abierto: abrir });
  };
  const elegir = (n) => {
    nodos().forEach((o) => (o === n ? o.setAttribute("aria-selected", "true") : o.removeAttribute("aria-selected")));
    marcar(n);
    emitir(arbol, "elegir", { nodo: n, id: n.getAttribute("data-id"), texto: textoDe(n) });
  };
  arbol.addEventListener("click", (e) => {
    const fila = e.target.closest(".ob-arbol__fila");
    if (!fila || e.target.closest("button, a, input")) return;
    const n = fila.parentElement;
    fijarFoco(n);
    if (e.target.closest(".ob-arbol__flecha")) return alternar(n);
    const yaEra = n.getAttribute("aria-selected") === "true";
    elegir(n);
    alternar(n, yaEra ? !abierto(n) : true);
  });

  let buscado = "";
  let reloj = 0;
  arbol.addEventListener("keydown", (e) => {
    const n = e.target;
    if (n.getAttribute("role") !== "treeitem" || e.ctrlKey || e.metaKey || e.altKey) return;
    const v = visibles();
    const i = v.indexOf(n);
    let destino = null;
    if (e.key === "ArrowDown") destino = v[i + 1];
    else if (e.key === "ArrowUp") destino = v[i - 1];
    else if (e.key === "Home") destino = v[0];
    else if (e.key === "End") destino = v.at(-1);
    else if (e.key === "ArrowRight") {
      if (grupoDe(n) && !abierto(n)) alternar(n, true);
      else if (grupoDe(n)) destino = v[i + 1];
    } else if (e.key === "ArrowLeft") {
      if (grupoDe(n) && abierto(n)) alternar(n, false);
      else destino = padreDe(n);
    } else if (e.key === "Enter" || e.key === " ") elegir(n);
    else if (e.key === "*") Array.from(n.parentElement.children).forEach((h) => alternar(h, true));
    else if (e.key.length === 1) {
      clearTimeout(reloj);
      buscado += normalizar(e.key);
      reloj = setTimeout(() => (buscado = ""), 600);
      const desde = buscado.length > 1 ? i : i + 1;
      destino = [...v.slice(desde), ...v.slice(0, desde)].find((x) => normalizar(textoDe(x)).startsWith(buscado));
    } else return;
    e.preventDefault();
    if (destino) fijarFoco(destino);
  });
  arbol.__obArbol = { actualizar: () => (preparar(), conFoco() || fijarFoco(nodos()[0], false)), abrir: alternar, elegir };
}
O.arbol = {
  /** Tras añadir o quitar nodos, o cambiar aria-selected, por código. */
  actualizar: (arbol) => elemento(arbol)?.__obArbol?.actualizar(),
  abrir: (arbol, nodo, si = true) => elemento(arbol)?.__obArbol?.abrir(nodo, si)
};

/* ========================================================================================== */
/* Divisor: dos paneles y una junta que se mueve                                                 */
/* ========================================================================================== */
function iniciarDivision(caja) {
  const asa = $(":scope > .ob-divisor", caja);
  if (!asa) return;
  const vertical = caja.getAttribute("data-ob-division") === "vertical";
  const min = Number(caja.getAttribute("data-min") || 25);
  const max = Number(caja.getAttribute("data-max") || 75);
  const clave = caja.getAttribute("data-recordar") ? `obsidiana:division:${caja.getAttribute("data-recordar")}` : null;
  const inicial = parseFloat(getComputedStyle(caja).getPropertyValue("--ob-parte")) || 60;
  let parte = inicial;
  let cuadro = 0;
  const largo = () => (vertical ? caja.clientHeight : caja.clientWidth);
  const tope = () => (1 - 13 / Math.max(1, largo())) * 100;
  const plegada = () => caja.hasAttribute("data-plegada");
  const poner = (p) => caja.style.setProperty("--ob-parte", `${p.toFixed(2)}%`);
  const contar = () => {
    asa.setAttribute("aria-valuenow", Math.round(plegada() ? 100 : parte));
    if (clave) almacen.guardar(clave, plegada() ? `x${parte}` : String(parte));
    emitir(caja, "division", { parte, plegada: plegada() });
  };
  /** Lleva la junta a su medida nueva sin saltar. */
  const llevar = (desde, hasta, fin) => {
    cancelAnimationFrame(cuadro);
    const terminar = () => {
      poner(hasta);
      fin?.();
      contar();
    };
    if (reducido()) return terminar();
    const t0 = performance.now();
    const dura = tiempo("--t-ventana", 380);
    const paso = (t) => {
      const p = frenar((t - t0) / dura);
      if (p >= 1) return terminar();
      poner(desde + (hasta - desde) * p);
      cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
  };
  const plegar = (si, desde = parte) => {
    if (si === plegada()) return;
    if (si) return llevar(desde, tope(), () => caja.setAttribute("data-plegada", ""));
    caja.removeAttribute("data-plegada");
    llevar(tope(), parte);
  };
  const fijar = (p, suave) => {
    const antes = parte;
    parte = limitar(p, min, max);
    if (suave) return llevar(antes, parte);
    poner(parte);
    contar();
  };

  asa.setAttribute("role", "separator");
  asa.tabIndex = 0;
  asa.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
  asa.setAttribute("aria-valuemin", min);
  asa.setAttribute("aria-valuemax", 100);
  const guardado = clave && almacen.leer(clave);
  if (guardado) {
    parte = limitar(parseFloat(guardado.replace("x", "")) || inicial, min, max);
    if (guardado[0] === "x") caja.setAttribute("data-plegada", "");
    else poner(parte);
  }
  asa.setAttribute("aria-valuenow", Math.round(plegada() ? 100 : parte));

  asa.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    enfocar(asa);
    cancelAnimationFrame(cuadro);
    const r = caja.getBoundingClientRect();
    const estaba = plegada();
    let movido = false;
    let crudo = parte;
    asa.setPointerCapture(e.pointerId);
    asa.setAttribute("data-activo", "");
    const x0 = vertical ? e.clientY : e.clientX;
    const mover = (ev) => {
      const v = vertical ? ev.clientY : ev.clientX;
      if (!movido && Math.abs(v - x0) < 3) return;
      movido = true;
      if (plegada()) caja.removeAttribute("data-plegada");
      crudo = ((v - (vertical ? r.top : r.left)) / (vertical ? r.height : r.width)) * 100;
      parte = limitar(crudo, min, max);
      // Pasado el tope cede un poco: ahí ya se entiende que se va a plegar
      poner(crudo > max ? max + (crudo - max) * 0.35 : parte);
    };
    asa.addEventListener("pointermove", mover);
    asa.addEventListener(
      "lostpointercapture",
      () => {
        asa.removeEventListener("pointermove", mover);
        asa.removeAttribute("data-activo");
        if (!movido) return estaba && plegar(false);
        if (crudo > max + (100 - max) * 0.55) plegar(true, max + (crudo - max) * 0.35);
        else if (crudo > max) llevar(max + (crudo - max) * 0.35, max);
        else contar();
      },
      { once: true }
    );
  });
  asa.addEventListener("dblclick", () => (plegada() ? plegar(false) : fijar(inicial, true)));
  asa.addEventListener("keydown", (e) => {
    const [mas, menos] = vertical ? ["ArrowDown", "ArrowUp"] : ["ArrowRight", "ArrowLeft"];
    const paso = e.shiftKey ? 10 : 2;
    if (e.key === "Enter") plegar(!plegada());
    else if (e.key === mas) fijar(parte + paso);
    else if (e.key === menos) plegada() ? plegar(false) : fijar(parte - paso);
    else if (e.key === "Home") fijar(min, true);
    else if (e.key === "End") fijar(max, true);
    else return;
    e.preventDefault();
  });
  caja.__obDivision = { plegar, fijar };
}
O.division = {
  fijar: (caja, parte) => elemento(caja)?.__obDivision?.fijar(parte, true),
  plegar: (caja, si = true) => elemento(caja)?.__obDivision?.plegar(si)
};

/* ========================================================================================== */
/* Tablero                                                                                       */
/* ========================================================================================== */
/** Cuánto se desplaza solo un contenedor por acercarse a su borde: lo mismo por segundo a 60, 120 y 144 Hz. */
function rodarCerca(medir, alRodar) {
  let cuadro = 0;
  let antes = 0;
  const resto = [0, 0];
  const empuje = (d) => (d > 0 && d < 44 ? (44 - d) / 5 : 0);
  const paso = (ahora) => {
    cuadro = requestAnimationFrame(paso);
    const dt = antes ? Math.min(50, ahora - antes) / 16.67 : 1;
    antes = ahora;
    let movio = false;
    medir().forEach(([caja, eje, punto], i) => {
      const r = caja.getBoundingClientRect();
      resto[i] += (eje === "x" ? empuje(r.right - punto) - empuje(punto - r.left) : empuje(r.bottom - punto) - empuje(punto - r.top)) * dt;
      const entero = Math.trunc(resto[i]);
      if (!entero) return;
      resto[i] -= entero;
      const cual = eje === "x" ? "scrollLeft" : "scrollTop";
      const estaba = caja[cual];
      caja[cual] += entero;
      if (caja[cual] !== estaba) movio = true;
    });
    if (movio) alRodar();
  };
  cuadro = requestAnimationFrame(paso);
  return () => cancelAnimationFrame(cuadro);
}

function iniciarTablero(tablero) {
  const FICHA = ".ob-ficha-kanban";
  const columnas = () => $$(":scope > .ob-columna", tablero);
  const listaDe = (col) => $(".ob-columna__lista", col);
  const fichasDe = (col) => $$(`:scope > ${FICHA}:not([data-arrastrada])`, listaDe(col));
  const colDe = (el) => el.closest(".ob-columna");
  const idCol = (col) => col.getAttribute("data-columna");
  const nombreCol = (col) => $(".ob-columna__titulo", col)?.textContent.trim() || idCol(col);
  const nombreFicha = (f) => $(".ob-ficha-kanban__titulo", f)?.textContent.trim() || f.getAttribute("data-id") || "Ficha";
  const puestoDe = (f) => fichasDe(colDe(f)).indexOf(f);
  const todas = () => $$(`${FICHA}:not([data-fantasma])`, tablero);

  /** La cuenta va al día con la ficha todavía en la mano. Con tope, un guion por puesto: se ve cuántos quedan. */
  const contar = () =>
    columnas().forEach((col) => {
      const n = $$(`:scope > :is(${FICHA}:not([data-arrastrada]), .ob-hueco)`, listaDe(col)).length;
      const tope = Number(col.getAttribute("data-tope")) || 0;
      const sobra = tope > 0 && n > tope;
      col.toggleAttribute("data-exceso", sobra);
      const c = $(".ob-columna__cuenta", col);
      if (!c) return;
      c.toggleAttribute("data-exceso", sobra);
      const dice = tope ? `${n} de ${tope}` : `${n}`;
      if (c.__obDice === dice) return;
      c.textContent = c.__obDice = dice;
      if (!tope) return;
      const puestos = Array.from({ length: Math.max(n, tope) }, (_, i) => `<i${i >= n ? "" : i < tope ? " data-ocupado" : " data-sobra"}></i>`).join("");
      c.insertAdjacentHTML("beforeend", `<span class="ob-columna__puestos" aria-hidden="true">${puestos}</span>`);
    });
  const colocar = (ficha, col, puesto) => {
    const lista = listaDe(col);
    const otras = $$(`:scope > ${FICHA}`, lista).filter((f) => f !== ficha && !f.hasAttribute("data-arrastrada"));
    const conFoco = ficha === doc.activeElement;
    lista.insertBefore(ficha, otras[puesto] || null);
    if (conFoco) enfocar(ficha); // al pasarla de una lista a otra, el navegador se lo quita
  };
  /** Un tablero que no llena la pantalla mide lo que su columna más larga: si eso cambia, lo de abajo se corre, no salta. */
  const conAlto = (cambio) => {
    const antes = tablero.offsetHeight;
    cambio();
    const ahora = tablero.offsetHeight;
    if (antes === ahora || reducido()) return;
    animar(tablero, [{ height: `${antes}px`, overflowY: "hidden" }, { height: `${ahora}px`, overflowY: "hidden" }], { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") });
  };
  const aterrizar = (ficha) => {
    ficha.removeAttribute("data-aterrizada");
    reflujo(ficha);
    ficha.setAttribute("data-aterrizada", "");
    setTimeout(() => ficha.removeAttribute("data-aterrizada"), 740);
  };
  const avisar = (ficha, de, puestoDe0) => {
    const a = colDe(ficha);
    const puesto = puestoDe(ficha);
    contar();
    if (a === de && puesto === puestoDe0) return;
    const devolver = () => mover(ficha, de, puestoDe0, { callado: true });
    const lleno = a !== de && a.hasAttribute("data-exceso") ? `. Admite ${a.getAttribute("data-tope")}: sobra una` : "";
    anunciar(`${nombreFicha(ficha)} pasó a ${nombreCol(a)}, puesto ${puesto + 1} de ${fichasDe(a).length}${lleno}`);
    const ev = emitir(tablero, "mover", { id: ficha.getAttribute("data-id"), ficha, de: idCol(de), a: idCol(a), puesto, devolver }, true);
    if (ev.defaultPrevented) devolver();
  };
  /**
   * La ficha viaja por encima de las columnas (adentro la recortaría el borde) y las demás le abren sitio.
   * Si ya iba volando, sigue desde donde está.
   */
  const llevar = (ficha, col, puesto, alLlegar) => {
    const r0 = (ficha.__obDoble || ficha).getBoundingClientRect();
    ficha.__obDoble?.remove();
    ficha.__obDoble = null;
    conAlto(() => flip(todas().filter((f) => f !== ficha), () => colocar(ficha, col, puesto)));
    ficha.scrollIntoView({ block: "nearest", inline: "nearest" });
    const r1 = ficha.getBoundingClientRect();
    // Se esconde y aparece de una vez: con la transición de su hoja se veía doble al salir y parpadeaba al llegar
    const verse = (v) => {
      ficha.style.transition = "none";
      ficha.style.opacity = v;
      reflujo(ficha);
      ficha.style.transition = "";
    };
    const fin = () => {
      verse("");
      alLlegar?.();
    };
    if (reducido() || Math.abs(r0.left - r1.left) + Math.abs(r0.top - r1.top) < 2) return fin();
    const doble = (ficha.__obDoble = ficha.cloneNode(true));
    ["id", "data-id", "tabindex", "data-aterrizada"].forEach((a) => doble.removeAttribute(a));
    ["data-arrastrada", "data-fantasma"].forEach((a) => doble.setAttribute(a, ""));
    doble.setAttribute("aria-hidden", "true");
    doble.style.width = `${r1.width}px`;
    tablero.appendChild(doble);
    verse("0");
    const vuelo = animar(doble, [{ translate: `${r0.left}px ${r0.top}px` }, { translate: `${r1.left}px ${r1.top}px` }], {
      duration: tiempo("--t-ventana", 380),
      easing: curva("--curva-morfo"),
      fill: "both"
    });
    const llego = () => {
      doble.remove();
      if (ficha.__obDoble !== doble) return; // ya salió otro viaje
      ficha.__obDoble = null;
      fin();
    };
    if (vuelo) vuelo.finished.then(llego, llego);
    else llego();
  };
  /** Mueve por código o por menú. */
  function mover(ficha, col, puesto, { callado } = {}) {
    const de = colDe(ficha);
    const antes = puestoDe(ficha);
    llevar(ficha, col, puesto, () => aterrizar(ficha));
    if (callado) contar();
    else avisar(ficha, de, antes);
  }
  /** Una ficha nueva: sale de `desde` hecha un guion, cae en su columna y ahí se abre; las demás le hacen sitio. */
  const recibir = (ficha, { columna, puesto = 0, desde } = {}) => {
    const col = columnas().find((c) => idCol(c) === columna) || columnas()[0];
    conAlto(() => flip(todas(), () => colocar(ficha, col, puesto)));
    preparar();
    ficha.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (desde) O.movimiento.llegar(ficha, desde);
    return ficha;
  };

  /* --- Arrastrar --- */
  const arrastrar = (ficha, e) => {
    const de = colDe(ficha);
    const antes = puestoDe(ficha);
    const r = ficha.getBoundingClientRect();
    const [ax, ay] = [e.clientX - r.left, e.clientY - r.top];
    const medidas = getComputedStyle(listaDe(de));
    const [aire, relleno] = [parseFloat(medidas.rowGap) || 0, parseFloat(medidas.paddingTop) || 0];
    tablero.style.minHeight = `${tablero.offsetHeight}px`; // con una en la mano, el tablero no se encoge
    const hueco = crear("li", "ob-hueco");
    hueco.setAttribute("aria-hidden", "true");
    hueco.style.height = `${r.height}px`;
    ficha.before(hueco);
    ficha.style.width = `${r.width}px`;
    ficha.setAttribute("data-arrastrada", "");
    tablero.setAttribute("data-en-mano", "");
    let punto = { x: e.clientX, y: e.clientY };
    let destino = de;
    de.setAttribute("data-destino", "");
    const seguir = () => {
      ficha.style.translate = `${punto.x - ax}px ${punto.y - ay}px`;
    };
    seguir();
    const ubicar = () => {
      // La columna que queda más cerca del cursor (así también vale entre dos columnas)
      const cerca = columnas().reduce((m, c) => {
        const q = c.getBoundingClientRect();
        const d = punto.x < q.left ? q.left - punto.x : punto.x > q.right ? punto.x - q.right : 0;
        return d < m.d ? { c, d } : m;
      }, { c: destino, d: Infinity }).c;
      // El puesto cuyo borde queda más cerca del borde de la ficha, contado como si el hueco no estuviera
      const caja = listaDe(cerca);
      const lista = fichasDe(cerca);
      const arriba = punto.y - ay - caja.getBoundingClientRect().top - relleno + caja.scrollTop;
      let i = 0;
      for (let k = 0, y = 0, d = Infinity; k <= lista.length; k++) {
        if (Math.abs(arriba - y) < d) [d, i] = [Math.abs(arriba - y), k];
        if (lista[k]) y += lista[k].offsetHeight + aire;
      }
      const ref = lista[i] || null;
      if (hueco.parentElement === caja && siguienteFicha(hueco) === ref) return;
      conAlto(() => flip(todas().filter((f) => f !== ficha), () => caja.insertBefore(hueco, ref), { duracion: 200, token: "--curva" }));
      if (cerca === destino) return;
      destino.removeAttribute("data-destino");
      cerca.setAttribute("data-destino", "");
      destino = cerca;
      contar();
    };
    // Cerca de un borde, la columna o el tablero se desplazan solos
    const parar = rodarCerca(() => [[listaDe(destino), "y", punto.y], [tablero, "x", punto.x]], ubicar);
    const alMover = (ev) => {
      punto = { x: ev.clientX, y: ev.clientY };
      seguir();
      ubicar();
    };
    const quieto = (ev) => ev.preventDefault();
    const soltar = (cancelado) => {
      parar();
      window.removeEventListener("pointermove", alMover);
      window.removeEventListener("pointerup", alSoltar);
      window.removeEventListener("pointercancel", alCancelar);
      window.removeEventListener("keydown", alTeclear, true);
      window.removeEventListener("touchmove", quieto);
      tablero.removeAttribute("data-en-mano");
      destino.removeAttribute("data-destino");
      conAlto(() => {
        tablero.style.minHeight = "";
        if (cancelado) flip(todas().filter((f) => f !== ficha), () => listaDe(de).insertBefore(hueco, fichasDe(de)[antes] || null));
      });
      const h = hueco.getBoundingClientRect();
      const fin = () => {
        hueco.replaceWith(ficha);
        ficha.removeAttribute("data-arrastrada");
        ficha.style.translate = ficha.style.width = "";
        enfocar(ficha);
        if (cancelado) return contar();
        aterrizar(ficha);
        avisar(ficha, de, antes);
      };
      const caida = animar(ficha, [{ translate: `${punto.x - ax}px ${punto.y - ay}px` }, { translate: `${h.left}px ${h.top}px` }], { duration: 220, easing: curva("--curva"), fill: "both" });
      if (caida) {
        const cerrar = () => (caida.cancel(), fin());
        caida.finished.then(cerrar, fin);
      } else fin();
    };
    const alSoltar = () => soltar(false);
    const alCancelar = () => soltar(true);
    const alTeclear = (ev) => {
      if (ev.key !== "Escape") return;
      ev.preventDefault();
      ev.stopPropagation();
      soltar(true);
    };
    window.addEventListener("pointermove", alMover);
    window.addEventListener("pointerup", alSoltar);
    window.addEventListener("pointercancel", alCancelar);
    window.addEventListener("keydown", alTeclear, true);
    window.addEventListener("touchmove", quieto, { passive: false });
  };
  const siguienteFicha = (el) => {
    let s = el.nextElementSibling;
    while (s && (!s.matches(FICHA) || s.hasAttribute("data-arrastrada"))) s = s.nextElementSibling;
    return s;
  };
  tablero.addEventListener("pointerdown", (e) => {
    const ficha = e.target.closest(FICHA);
    if (!ficha || e.button || e.target.closest("button, a, input, select, textarea")) return;
    const inicio = { x: e.clientX, y: e.clientY };
    let ultimo = e;
    let reloj = 0;
    const quitar = () => {
      clearTimeout(reloj);
      window.removeEventListener("pointermove", mirar);
      window.removeEventListener("pointerup", quitar);
      window.removeEventListener("pointercancel", quitar);
    };
    const empezar = () => {
      quitar();
      soltarTeclado(false);
      arrastrar(ficha, ultimo);
    };
    const mirar = (ev) => {
      ultimo = ev;
      const d = Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y);
      if (e.pointerType === "touch") d > 8 && quitar(); // con el dedo, mover es desplazar
      else if (d > 5) empezar();
    };
    window.addEventListener("pointermove", mirar);
    window.addEventListener("pointerup", quitar);
    window.addEventListener("pointercancel", quitar);
    if (e.pointerType === "touch") reloj = setTimeout(empezar, 260);
  });

  /* --- Teclado: Espacio levanta, flechas llevan, Espacio suelta, Escape devuelve --- */
  let levantada = null; // { ficha, de, antes }
  const soltarTeclado = (guardar) => {
    if (!levantada) return;
    const { ficha, de, antes } = levantada;
    levantada = null;
    ficha.removeAttribute("data-levantada");
    ficha.__obDoble?.removeAttribute("data-levantada");
    if (guardar) {
      aterrizar(ficha);
      avisar(ficha, de, antes);
    } else {
      llevar(ficha, de, antes);
      contar();
      anunciar(`${nombreFicha(ficha)} volvió a ${nombreCol(de)}`);
    }
    enfocar(ficha);
  };
  tablero.addEventListener("keydown", (e) => {
    const ficha = e.target.closest(FICHA);
    if (!ficha || e.target !== ficha || e.ctrlKey || e.metaKey || e.altKey) return;
    const cols = columnas();
    const col = colDe(ficha);
    const i = puestoDe(ficha);
    const lado = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const alto = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.key === " ") {
      e.preventDefault();
      if (levantada) return soltarTeclado(true);
      levantada = { ficha, de: col, antes: i };
      ficha.setAttribute("data-levantada", "");
      return anunciar(`${nombreFicha(ficha)} levantada. Flechas para llevarla, Espacio para soltarla, Escape para devolverla`);
    }
    if (e.key === "Escape" && levantada) {
      e.preventDefault();
      e.stopPropagation();
      return soltarTeclado(false);
    }
    if (e.key === "Enter" && !levantada) {
      e.preventDefault();
      return abrir(ficha);
    }
    if (!lado && !alto) return;
    e.preventDefault();
    const vecina = lado ? cols[cols.indexOf(col) + lado] : col;
    if (!vecina) return;
    if (levantada) {
      const puesto = limitar(i + (alto || 0), 0, fichasDe(vecina).length - (lado ? 0 : 1));
      llevar(ficha, vecina, puesto);
      enfocar(ficha);
      contar();
      anunciar(`${nombreCol(vecina)}, puesto ${puesto + 1} de ${fichasDe(vecina).length}`);
    } else {
      const l = fichasDe(vecina);
      const destino = lado ? l[Math.min(i, l.length - 1)] : l[i + alto];
      if (destino) {
        enfocar(destino);
        destino.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  });
  tablero.addEventListener("focusout", (e) => {
    if (levantada && e.relatedTarget && !tablero.contains(e.relatedTarget)) soltarTeclado(true);
  });

  /* --- Menú de la ficha: por su botón o con clic derecho ---
   * «Mover a» viene puesto. Lo demás lo agrega la pantalla en "ob:menu": detail.acciones.push({ texto, icono, atajo, hacer }).
   * `icono` es un nombre del juego o un SVG ya dibujado */
  const abrirPara = (ficha, ancla, foco) => {
    const actual = idCol(colDe(ficha));
    const acciones = [];
    emitir(tablero, "menu", { id: ficha.getAttribute("data-id"), ficha, acciones });
    const menu = crear(
      "div",
      "ob-menu",
      acciones
        .map((a, i) => `<button type="button" class="ob-menu__elemento" role="menuitem" data-accion="${i}">${typeof a.icono === "string" ? icono(a.icono, 16) : ""}<span class="ob-menu__texto">${escapar(a.texto)}</span>${a.atajo ? `<span class="ob-menu__meta">${escapar(a.atajo)}</span>` : ""}</button>`)
        .join("") +
        (acciones.length ? '<div class="ob-menu__separador" role="separator"></div>' : "") +
        '<div class="ob-menu__etiqueta">Mover a</div>' +
        columnas()
          .map((c) => `<button type="button" class="ob-menu__elemento" role="menuitemradio" aria-checked="${idCol(c) === actual}" data-valor="${escapar(idCol(c))}"><span class="ob-menu__texto">${escapar(nombreCol(c))}</span></button>`)
          .join("")
    );
    acciones.forEach((a, i) => a.icono?.nodeType && menu.children[i].prepend(a.icono));
    menu.id = uid("menu-tablero");
    doc.body.appendChild(menu);
    iniciarMenu(menu);
    menu.addEventListener("ob:seleccion", (e) => {
      const accion = acciones[e.detail.elemento.getAttribute("data-accion")];
      if (accion) return accion.hacer();
      const col = columnas().find((c) => idCol(c) === e.detail.valor);
      if (col && col !== colDe(ficha)) mover(ficha, col, 0); // de primera: se ve dónde quedó sin desplazar
    });
    ficha.setAttribute("data-con-menu", "");
    abrirMenu(menu, ancla, foco, {
      alinear: "end",
      volverA: ficha,
      expandir: false,
      alCerrar: () => {
        ficha.removeAttribute("data-con-menu");
        setTimeout(() => menu.remove(), 400); // cuando termine de irse
      }
    });
  };
  const abrir = (ficha) => emitir(tablero, "abrir", { id: ficha.getAttribute("data-id"), ficha });
  tablero.addEventListener("click", (e) => {
    const ficha = e.target.closest(FICHA);
    if (!ficha) return;
    const b = e.target.closest(`${FICHA}__menu`);
    if (b) abrirPara(ficha, b, e.detail === 0 ? "primero" : null);
    else if (!e.target.closest("button, a, input, select, textarea, label")) abrir(ficha);
  });
  tablero.addEventListener("contextmenu", (e) => {
    if (tablero.hasAttribute("data-en-mano")) return e.preventDefault(); // con el dedo, mantener pulsado es llevarla
    const ficha = e.target.closest(FICHA);
    if (!ficha || e.target.closest("input, textarea") || tablero.hasAttribute("data-ob-menu-contextual")) return;
    e.preventDefault();
    const conRaton = e.clientX || e.clientY;
    const r = ficha.getBoundingClientRect();
    abrirPara(ficha, conRaton ? { x: e.clientX, y: e.clientY } : { x: r.right, y: r.top + 30 }, conRaton ? null : "primero");
  });

  /* El Tab entra a una sola ficha, la última en la que se estuvo; de una a otra se va con las flechas */
  const darTurno = (ficha) => todas().forEach((f) => (f.tabIndex = f === ficha ? 0 : -1));
  tablero.addEventListener("focusin", (e) => e.target.matches(FICHA) && darTurno(e.target));

  const preparar = () => {
    const conTurno = todas().filter((f) => f.tabIndex === 0);
    darTurno(conTurno.length === 1 ? conTurno[0] : todas()[0]);
    todas().forEach((f) => {
      f.setAttribute("aria-roledescription", "ficha que se puede mover");
      let b = $(`${FICHA}__menu`, f);
      if (!b) {
        b = crear("button", "ob-boton ob-boton--fantasma ob-boton--icono ob-boton--sm ob-ficha-kanban__menu", icono("mas-opciones", 16));
        b.type = "button";
        b.tabIndex = -1;
        f.appendChild(b);
      }
      b.setAttribute("aria-label", `Opciones de ${nombreFicha(f)}`);
    });
    contar();
  };
  if (!tablero.getAttribute("role")) tablero.setAttribute("role", "group");
  preparar();
  // La barra de desplazamiento cabe en el aire de la derecha: cuánto mide depende del equipo (en un Mac, a veces nada)
  new ResizeObserver(() => {
    const lista = columnas().map(listaDe).find((l) => l.offsetWidth);
    if (lista) tablero.style.setProperty("--ob-barra", `${lista.offsetWidth - lista.clientWidth}px`);
  }).observe(tablero);
  tablero.__obTablero = {
    actualizar: preparar,
    recibir,
    mover: (id, columna, puesto, op) => {
      const f = todas().find((x) => x === id || x.getAttribute("data-id") === id);
      const c = columnas().find((x) => idCol(x) === columna);
      if (f && c) mover(f, c, puesto ?? fichasDe(c).length, op);
    }
  };
}
O.tablero = {
  /** Mueve una ficha por código: Obsidiana.tablero.mover("tablero", "D-201", "listo", 0). Con { callado: true } no emite "ob:mover". */
  mover: (tablero, ...resto) => elemento(tablero)?.__obTablero?.mover(...resto),
  /** Una ficha nueva sale de un botón y cae en su columna: recibir("tablero", li, { columna, puesto, desde: boton }). */
  recibir: (tablero, ficha, op) => elemento(tablero)?.__obTablero?.recibir(ficha, op),
  actualizar: (tablero) => elemento(tablero)?.__obTablero?.actualizar()
};

/* ========================================================================================== */
/* Cronograma                                                                                    */
/* ========================================================================================== */
const diaCorto = (d) => `${d.d} ${mesCorto(d.m)}`;
const enDias = (n) => `${n} ${n === 1 ? "día" : "días"}`;
function pintarCronograma(el, datos) {
  const desde = deISO(datos.desde);
  const hasta = deISO(datos.hasta);
  if (!desde || !hasta) return;
  const total = diasEntre(desde, hasta) + 1;
  const iHoy = diasEntre(desde, deISO(datos.hoy) || hoy());
  const festivos = new Set(datos.festivos);
  const plazo = escapar(datos.nombreLimite || "Límite"); // cómo se llama esa fecha aquí: «Entrega», «Cierre»…
  const filas = datos.filas.map((f) => ({ ...f }));
  const enIndice = (iso) => diasEntre(desde, deISO(iso));
  el.classList.add("ob-cronograma");
  el.style.setProperty("--ob-total", total);

  let meses = "";
  let fechas = "";
  let descansos = "";
  for (let i = 0, mes = 0, libre = -1; i < total; i++) {
    const f = sumarDias(desde, i);
    if (i === total - 1 || sumarDias(f, 1).d === 1) {
      meses += `<span class="ob-cronograma__mes" style="grid-column:${mes + 1} / ${i + 2}">${i - mes > 2 ? `<span>${MESES[f.m - 1]} ${f.a}</span>` : ""}</span>`;
      mes = i + 1;
    }
    const s = diaSemana(f);
    const descansa = (dia, iso) => dia > 4 || festivos.has(iso);
    const esLibre = descansa(s, diaISO(f));
    fechas += `<span class="ob-cronograma__fecha"${s ? "" : " data-lunes"}${esLibre ? " data-libre" : ""}${i === iHoy ? " data-hoy" : ""} style="grid-column:${i + 1}">${f.d}</span>`;
    // Los días libres seguidos son una sola franja
    if (esLibre && libre < 0) libre = i;
    const manana = sumarDias(f, 1);
    if (esLibre && (i === total - 1 || !descansa(diaSemana(manana), diaISO(manana)))) {
      descansos += `<span class="ob-cronograma__descanso" style="left:${(libre / total) * 100}%;width:${((i + 1 - libre) / total) * 100}%"></span>`;
      libre = -1;
    }
  }
  const quien = (f, i) => (f.quien ? `<span class="ob-avatar ob-avatar--sm ob-cronograma__quien" data-tono="${f.tonoQuien || (i % 6) + 1}" title="${escapar(f.quien)}">${escapar(f.quien.length < 3 ? f.quien : f.quien.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase())}</span>` : "");
  const con = (f) => (f.id ? ` data-con="${escapar(f.id)}"` : "");
  const clave = (f) => (f.id ? ` data-id="${escapar(f.id)}"` : "");
  const cuerpo = filas
    .map((f, i) => {
      const lleva = f.desde
        ? (f.limite ? '<span class="ob-cronograma__plazo"></span>' : "") +
          `<div class="ob-cronograma__barra" role="button" tabindex="-1" data-i="${i}"${clave(f)} data-serie="${escapar(f.tono || 1)}" aria-roledescription="tarea que se puede mover">` +
          '<span class="ob-cronograma__texto"></span><span class="ob-cronograma__asa" data-lado="inicio" aria-hidden="true"></span><span class="ob-cronograma__asa" data-lado="fin" aria-hidden="true"></span></div>' +
          (f.limite ? '<span class="ob-cronograma__limite"></span>' : "")
        : `<span class="ob-cronograma__hito" tabindex="-1" data-i="${i}"${clave(f)} role="img" aria-label="${escapar(f.nombre)}, ${diaCorto(deISO(f.hito))}" data-ob-pista="${escapar(f.nombre)}" data-pista-secundario="${diaCorto(deISO(f.hito))}" style="--ob-desde:${enIndice(f.hito)}"></span>`;
      return `<div class="ob-cronograma__fila" style="--ob-i:${i}">${lleva}</div>`;
    })
    .join("");
  el.innerHTML =
    `<div class="ob-cronograma__nombres"><div class="ob-cronograma__esquina">${filas.some((f) => f.limite) ? `<span class="ob-cronograma__leyenda">${plazo}</span>` : ""}</div>${filas.map((f, i) => `<div class="ob-cronograma__nombre" style="--ob-i:${i}"${con(f)}><span>${escapar(f.nombre)}</span>${f.detalle ? `<span class="ob-cronograma__detalle">${escapar(f.detalle)}</span>` : ""}${quien(f, i)}</div>`).join("")}</div>` +
    `<div class="ob-cronograma__lienzo"><div class="ob-cronograma__cabeza">${meses}${fechas}</div>${descansos}` +
    `${iHoy >= 0 && iHoy < total ? `<span class="ob-cronograma__hoy" style="left:${((iHoy + 0.5) / total) * 100}%"></span>` : ""}${cuerpo}</div>`;

  const barras = $$(".ob-cronograma__barra", el);
  const lienzoEl = $(".ob-cronograma__lienzo", el);
  const filaDe = (b) => filas[b.getAttribute("data-i")];
  const tramo = (f) => ({ a: enIndice(f.desde), n: diasEntre(deISO(f.desde), deISO(f.hasta)) + 1 });
  /** Cuántos días le sobran a una tarea antes de su fecha límite; negativo si se pasa. */
  const holgura = (f) => diasEntre(deISO(f.hasta), deISO(f.limite));
  const enTexto = (f) => {
    const h = f.limite ? holgura(f) : 0;
    const avance = f.avance == null ? "" : `, ${Math.round(f.avance * 100)} % hecho`;
    const limite = f.limite ? `, ${plazo.toLowerCase()} ${diaCorto(deISO(f.limite))}${h < 0 ? `, ${enDias(-h)} tarde` : ""}` : "";
    return `${f.nombre}, ${diaCorto(deISO(f.desde))} a ${diaCorto(deISO(f.hasta))}${avance}${limite}`;
  };
  const vestir = (b) => {
    const f = filaDe(b);
    const fila = b.parentNode;
    const { a, n } = tramo(f);
    fila.style.setProperty("--ob-desde", a);
    fila.style.setProperty("--ob-dias", n);
    b.style.setProperty("--ob-avance", f.avance || 0);
    $(".ob-cronograma__texto", b).textContent = f.avance == null ? enDias(n) : `${Math.round(f.avance * 100)} %`;
    b.setAttribute("aria-label", enTexto(f));
    if (!f.limite) return;
    const cierra = enIndice(f.limite) + 1;
    fila.style.setProperty("--ob-limite", Math.min(cierra, total));
    fila.toggleAttribute("data-tarde", holgura(f) < 0);
    fila.toggleAttribute("data-justo", holgura(f) === 0);
    const rombo = $(".ob-cronograma__limite", fila);
    rombo.hidden = cierra > total; // cae más allá del calendario: queda el hilo, que sigue
    rombo.setAttribute("data-ob-pista", `${plazo}, ${diaCorto(deISO(f.limite))}`);
    rombo.setAttribute("data-pista-secundario", holgura(f) < 0 ? `${enDias(-holgura(f))} tarde` : holgura(f) ? `sobran ${enDias(holgura(f))}` : "justo a tiempo");
  };
  barras.forEach(vestir);
  if (barras[0]) barras[0].tabIndex = 0;

  /* Lo que depende del ancho: los días que caben, el texto que no cabe en su barra (sale a su lado) y abrir con
     hoy a la vista, a un tercio, para ver también lo que viene. Al repintar se queda donde la persona lo dejó */
  const acomodar = () => {
    if (!el.clientWidth) return;
    const nombres = $(".ob-cronograma__nombres", el).offsetWidth;
    const medidas = barras.map((b) => $(".ob-cronograma__texto", b).offsetWidth + 18 > b.clientWidth);
    const ancho = lienzoEl.offsetWidth;
    const irAHoy = !el.__obAbierto && iHoy >= 0 && iHoy < total && el.scrollWidth > el.clientWidth + 1;
    el.style.scrollPaddingLeft = `${nombres}px`; // los nombres tapan ese tramo: ninguna barra se detiene ahí debajo
    $$(".ob-cronograma__mes > span", el).forEach((m) => (m.style.left = `${nombres + 7}px`)); // al deslizar, se queda junto a los nombres
    el.toggleAttribute("data-holgado", ancho / total >= 26);
    barras.forEach((b, i) => b.toggleAttribute("data-angosta", medidas[i]));
    if (irAHoy) el.scrollLeft = ((iHoy + 0.5) / total) * ancho - (el.clientWidth - nombres) / 3;
    el.__obAbierto = true;
  };
  el.__obCronograma?.disconnect();
  acomodar();
  el.__obCronograma = new ResizeObserver(acomodar);
  [el, el.firstElementChild].forEach((x) => el.__obCronograma.observe(x)); // la columna de nombres cambia de ancho al llegar la letra

  /** Corre o estira una tarea en días, sin salirse del calendario ni quedar en menos de un día. */
  const correr = (f, base, lado, dias) => {
    let { a, n } = base;
    if (lado === "inicio") {
      const k = limitar(dias, -a, n - 1);
      a += k;
      n -= k;
    } else if (lado === "fin") n = limitar(n + dias, 1, total - a);
    else a = limitar(a + dias, 0, total - n);
    f.desde = diaISO(sumarDias(desde, a));
    f.hasta = diaISO(sumarDias(desde, a + n - 1));
  };
  const contarFechas = (b, ancla = b) => {
    const f = filaDe(b);
    mostrarPista(ancla, `${diaCorto(deISO(f.desde))} – ${diaCorto(deISO(f.hasta))}<span class="ob-pista__secundario">${f.limite && holgura(f) < 0 ? `${enDias(-holgura(f))} tarde` : enDias(tramo(f).n)}</span>`, { inmediata: true });
  };
  /** Aplica un cambio y lleva la barra de donde se ve a donde queda. El borde que no se tocó no se mueve. */
  const asentar = (b, cambio) => {
    if (reducido()) return cambio();
    const x = b.getBoundingClientRect();
    b.__obAsienta?.cancel();
    cambio();
    const y = b.getBoundingClientRect();
    if (Math.abs(x.left - y.left) + Math.abs(x.width - y.width) < 1) return;
    const ancho = Math.abs(x.width - y.width) < 1 ? [{}, {}] : [{ width: `${x.width}px` }, { width: `${y.width}px` }];
    b.__obAsienta = animar(b, [{ translate: `${x.left - y.left}px 0`, ...ancho[0] }, { translate: "0 0", ...ancho[1] }], { duration: 180, easing: curva("--curva") });
  };
  const fechar = (b, fechas) => {
    ocultarPista(true); // si seguía a la vista, decía las fechas de antes
    asentar(b, () => {
      Object.assign(filaDe(b), fechas);
      vestir(b);
      acomodar();
    });
  };
  el.__obFechar = (i, fechas) => fechar($(`[data-i="${i}"]`, lienzoEl), fechas);
  const contarCambio = (b, antes) => {
    const f = filaDe(b);
    acomodar();
    if (f.desde === antes.desde && f.hasta === antes.hasta) return;
    emitir(el, "cambio", { id: f.id, fila: f, indice: Number(b.getAttribute("data-i")), desde: f.desde, hasta: f.hasta, devolver: () => fechar(b, antes) });
  };
  const tomar = (b) => {
    barras.forEach((o) => (o.tabIndex = o === b ? 0 : -1));
    enfocar(b);
  };
  const abrir = (b) => emitir(el, "abrir", { id: filaDe(b).id, fila: filaDe(b), barra: b });
  // Abre el clic y no el dedo al soltar: lo que se abriera antes recibiría ese clic, y un velo se cierra con él
  let corrida = false;
  lienzoEl.addEventListener("click", (e) => {
    const b = e.target.closest(".ob-cronograma__barra");
    if (b && !corrida) abrir(b);
  });

  /* --- Con la mano: la barra la sigue y el hueco dice en qué día va a quedar, como en el tablero --- */
  lienzoEl.addEventListener("pointerdown", (e) => {
    corrida = false;
    const b = e.target.closest(".ob-cronograma__barra");
    if (!b || e.button) return;
    e.preventDefault();
    tomar(b);
    if (!b.isConnected) return; // al tomarla se cerró un nombre que se estaba escribiendo, y se dibujó todo de nuevo
    const f = filaDe(b);
    const lado = e.target.closest(".ob-cronograma__asa")?.getAttribute("data-lado") || null;
    const base = tramo(f);
    const antes = { desde: f.desde, hasta: f.hasta };
    const dia = lienzoEl.clientWidth / total;
    const ancho = b.offsetWidth;
    const [menos, mas] = lado === "inicio" ? [-base.a, base.n - 1] : lado === "fin" ? [1 - base.n, total - base.a - base.n] : [-base.a, total - base.a - base.n];
    let x = e.clientX;
    let origen = x + el.scrollLeft;
    let dias = 0;
    let hueco = null;
    let parar = null;
    b.setPointerCapture(e.pointerId);
    const llevar = () => {
      const dx = limitar(x + el.scrollLeft - origen, menos * dia, mas * dia);
      if (lado !== "fin") b.style.translate = `${dx}px 0`;
      if (lado) b.style.width = `${ancho + (lado === "fin" ? dx : -dx)}px`;
      if (Math.round(dx / dia) === dias) return;
      dias = Math.round(dx / dia);
      correr(f, base, lado, dias);
      const { a, n } = tramo(f);
      hueco.style.setProperty("--ob-desde", a);
      hueco.style.setProperty("--ob-dias", n);
      contarFechas(b, hueco);
    };
    const mover = (ev) => {
      x = ev.clientX;
      if (!hueco) {
        if (Math.abs(x + el.scrollLeft - origen) < 4) return;
        hueco = crear("span", "ob-hueco ob-cronograma__hueco");
        hueco.setAttribute("aria-hidden", "true");
        b.before(hueco);
        b.setAttribute("data-activa", "");
        if (el.scrollWidth > el.clientWidth + 1) parar = rodarCerca(() => [[el, "x", x]], llevar);
      }
      llevar();
    };
    const soltar = () => {
      b.removeEventListener("pointermove", mover);
      b.removeEventListener("lostpointercapture", soltar);
      window.removeEventListener("keydown", alTeclear, true);
      if (!hueco) return;
      corrida = true;
      parar?.();
      hueco.remove();
      ocultarPista(true);
      asentar(b, () => {
        b.style.translate = b.style.width = "";
        b.removeAttribute("data-activa");
        vestir(b);
      });
      contarCambio(b, antes);
    };
    const alTeclear = (ev) => {
      if (ev.key !== "Escape" || !hueco) return;
      ev.preventDefault();
      ev.stopPropagation();
      Object.assign(f, antes);
      soltar(); // sin esperar al ratón: el navegador avisa que soltó con su próximo movimiento
    };
    b.addEventListener("pointermove", mover);
    b.addEventListener("lostpointercapture", soltar);
    window.addEventListener("keydown", alTeclear, true);
  });
  lienzoEl.addEventListener("keydown", (e) => {
    const b = e.target.closest(".ob-cronograma__barra");
    if (!b || e.ctrlKey || e.metaKey || e.altKey) return;
    const i = barras.indexOf(b);
    const dias = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const otra = { ArrowDown: barras[i + 1], ArrowUp: barras[i - 1], Home: barras[0], End: barras.at(-1) }[e.key];
    if (dias) {
      const f = filaDe(b);
      const antes = { desde: f.desde, hasta: f.hasta };
      correr(f, tramo(f), e.shiftKey ? "fin" : null, dias);
      asentar(b, () => vestir(b));
      contarFechas(b);
      anunciar(enTexto(f));
      contarCambio(b, antes);
    } else if (otra) {
      tomar(otra);
      otra.scrollIntoView({ block: "nearest", inline: "nearest" });
    } else if (e.key === "Enter" || e.key === " ") abrir(b);
    else return;
    e.preventDefault();
  });
  lienzoEl.addEventListener("focusout", () => ocultarPista(true));
}
function iniciarCronograma(el) {
  const t = el.getAttribute("data-ob-cronograma");
  if (t) O.cronograma(el, JSON.parse(t), { estrena: true });
}
/** Dibuja el cronograma. `estrena`: es la primera vez, y las barras crecen desde su primer día. */
O.cronograma = (cual, datos, { estrena = false } = {}) => {
  const el = elemento(cual);
  if (!el) return;
  pintarCronograma(el, datos);
  el.toggleAttribute("data-estrena", estrena);
  if (estrena) $$(".ob-cronograma__barra, .ob-cronograma__hito", el).at(-1)?.addEventListener("animationend", () => el.removeAttribute("data-estrena"), { once: true });
};
/** Lo dibuja con una tarea nueva: sale de `desde` hecha un guion, cae en su fila y las de abajo le hacen sitio. */
O.cronograma.recibir = (cual, datos, { id, desde }) => {
  const el = elemento(cual);
  if (!el) return;
  O.cronograma(el, datos);
  const [pieza, nombre] = ["data-id", "data-con"].map((a) => $(`[${a}="${CSS.escape(id)}"]`, el));
  if (!pieza || reducido()) return;
  const alto = nombre.offsetHeight;
  const sitio = { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") };
  for (let x of [nombre, pieza.parentNode]) while ((x = x.nextElementSibling)) animar(x, [{ translate: `0 ${-alto}px` }, {}], sitio);
  animar(nombre, [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, {}], sitio); // cuando ya hay sitio
  if (desde) O.movimiento.llegar(pieza, desde);
};
/** Cambia las fechas de la tarea `i` sin redibujar: su barra se corre hasta ellas. */
O.cronograma.fechar = (cual, i, fechas) => elemento(cual)?.__obFechar?.(i, fechas);
