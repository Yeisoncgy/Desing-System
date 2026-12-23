/* ---------------------------------------------------------------------------------------- */
/* Estampas: la pieza abierta y quieta, para verla sin pulsar nada                              */
/* ---------------------------------------------------------------------------------------- */
/** Copia la pieza de la de verdad. Al tocarla se pulsa lo que abre la de verdad. */
function estampa(el) {
  const original = el.dataset.catEstampa && doc.getElementById(el.dataset.catEstampa);
  if (original) {
    const copia = original.cloneNode(true);
    copia.hidden = false;
    copia.setAttribute("data-estatico", "");
    [copia, ...$$("*", copia)].forEach((x) => {
      [...x.attributes].forEach(({ name }) => {
        // Se queda sin lo que la hace responder; «listo» y «mod» solo dicen cómo se dibuja
        if (/^(id|for|name|aria-controls|aria-labelledby|aria-describedby|data-ob-(?!listo|mod))/.test(name)) x.removeAttribute(name);
      });
    });
    el.append(copia);
  }
  [...el.children].forEach((x) => (x.inert = true));
  el.setAttribute("aria-hidden", "true");
  const toca = el.dataset.toca && $(el.dataset.toca, el.closest(".cat-muestra__escena"));
  if (toca) el.addEventListener("click", () => toca.click());
}

/* ---------------------------------------------------------------------------------------- */
/* Escenas: lo que flota, en la pantalla de donde sale (estilo/12-escenas.css)                  */
/* ---------------------------------------------------------------------------------------- */
/*
 * En la vista, escena="capa ventana": la segunda palabra dice cuál de estas la arma. Cada escena
 * corre una vez, al verse, y queda quieta como si siempre hubiera estado así. Con movimiento
 * reducido no corre: todo está en su sitio desde el principio.
 */
const escenasDeCapas = (() => {
  const VIAJE = 620; // ms: un poco más despacio que en la herramienta, para alcanzar a verlo
  const angosta = matchMedia("(max-width: 640px)"); // ahí las ventanas suben desde abajo

  /** Corre `hacer` una vez, cuando alguien se detiene en la escena. Mientras tanto, la pieza no está puesta. */
  function alVerse(escena, hacer) {
    if (quieto()) return escena.removeAttribute("data-espera"); // pudo pedirse a mitad de la página
    let reloj = 0;
    const ojo = new IntersectionObserver(
      ([e]) => {
        clearTimeout(reloj);
        if (e.intersectionRatio < 0.6 && e.intersectionRect.height < e.rootBounds.height * 0.6) return;
        // La página termina de llegar, y quien solo va de paso no la dispara
        reloj = setTimeout(() => {
          ojo.disconnect();
          hacer();
        }, 420);
      },
      { threshold: [0.2, 0.4, 0.6] }
    );
    ojo.observe(escena);
  }
  /** Todo lo que se mueve en las escenas pasa por aquí: con movimiento reducido no se mueve nada. */
  const mover = (el, cuadros, op) => (quieto() ? Promise.resolve() : el.animate(cuadros, op).finished);
  const aparecer = (el, duration, delay = 0) => mover(el, [{ opacity: 0, offset: 0 }], { duration, delay, fill: "backwards", easing: "ease-out" });
  const llegar = (el, desde, duration = 460) => mover(el, [{ translate: desde, offset: 0 }], { duration, easing: estilo(raiz, "--curva") });
  const desplegar = (el, delay = 0) => mover(el, [{ opacity: 0, scale: 0.96, offset: 0 }], { duration: 220, delay, fill: "backwards", easing: estilo(raiz, "--curva") });
  /** Lo que se pulsa se hunde, y una fila se enciende: así se ve quién llamó a la pieza. */
  async function hundir(el) {
    const abajo = { translate: "0 1px", scale: 0.985 };
    if (!el.matches(".cat-capa__fila")) return mover(el, [abajo, { ...abajo, offset: 0.5 }, {}], { duration: 260, easing: "ease-out" });
    el.dataset.pulsada = "";
    await espera(260);
    el.removeAttribute("data-pulsada");
  }
  /** La copia sale de lo que la llama con el mismo movimiento que la de verdad: primero la forma y enseguida lo de adentro. */
  async function brotar(pieza, origen, curvo) {
    pieza.dataset.estado = "abierta";
    await O.movimiento.nacer(pieza, origen, { duracion: VIAJE, curvo });
    pieza.removeAttribute("data-estado");
  }
  const capa = (nombre) => Object.assign(doc.createElement("i"), { className: `cat-capa__${nombre}` });
  /** Las partes de una escena: la copia de la pieza y lo que la llama. */
  function partes(escena) {
    const estampa = $(".cat-estampa--capa", escena);
    return { estampa, pieza: estampa.firstElementChild, origen: $(estampa.dataset.toca, escena) };
  }

  /* --- El fondo: los pedidos de CATALOGO, como los enseña la pantalla Pedidos --- */
  const oRaya = (v) => (v ? escapar(v) : '<span class="ob-vacio-valor">—</span>');
  // Cada columna: su ancho y cómo pinta la celda
  const COLUMNAS = {
    Pedido: [112, (p) => `<td data-codigo>${p.id}</td>`],
    Cliente: [152, (p) => `<td>${escapar(p.cliente)}</td>`],
    Estado: [134, (p) => `<td><span class="ob-estado" data-estado="${p.estado}"><span class="ob-glifo"></span>${p.estadoTexto}</span></td>`],
    Producto: [172, (p) => `<td data-tono="secundario">${oRaya(p.producto)}</td>`],
    Cantidad: [92, (p) => `<td data-alineacion="derecha">${formatear(p.cantidad, 0)}</td>`],
    "Valor USD": [112, (p) => `<td data-alineacion="derecha">${oRaya(p.valor && formatear(p.valor, 0))}</td>`],
    Responsable: [146, (p) => `<td>${oRaya(p.responsable)}</td>`],
    Entrega: [116, (p) => `<td data-tono="secundario">${oRaya(p.entrega)}</td>`],
    Ciudad: [128, (p) => `<td data-tono="secundario">${p.ciudad}</td>`]
  };
  const DE_SIEMPRE = Object.keys(COLUMNAS).slice(0, 8);
  const filaDe = (p, columnas = DE_SIEMPRE) => `<tr data-fila data-id="${p.id}">${columnas.map((c) => COLUMNAS[c][1](p)).join("")}</tr>`;
  const tablaDe = (pedidos, columnas = DE_SIEMPRE) =>
    `<table class="ob-tabla"><colgroup>${columnas.map((c) => `<col style="width: ${COLUMNAS[c][0]}px">`).join("")}</colgroup>` +
    `<thead><tr>${columnas.map((c) => `<th${/Cantidad|Valor/.test(c) ? ' data-alineacion="derecha"' : ""}>${c}</th>`).join("")}</tr></thead><tbody>${pedidos.map((p) => filaDe(p, columnas)).join("")}</tbody></table>`;
  function fondo(el) {
    el.innerHTML = tablaDe(D.pedidos.slice(0, Number(el.dataset.catFondo)), el.dataset.columnas?.split(","));
  }

  /* --- Ventana, diálogo y alerta: el velo, el rastro y la pieza --- */
  // Qué parte del camino marca cada contorno y cuánto se ve su filo
  const TRAMOS = [
    [0.26, 22],
    [0.5, 40],
    [0.74, 66]
  ];
  function nace(escena, { conVelo = true, curvo } = {}) {
    const { estampa, pieza, origen } = partes(escena);
    const velo = conVelo ? [capa("velo")] : [];
    const rastro = TRAMOS.map(() => capa("rastro"));
    estampa.before(...velo, ...rastro);
    const trazar = () => {
      const [e, de, a] = [escena, origen, estampa].map((x) => x.getBoundingClientRect());
      const va = (lado, t) => de[lado] + (a[lado] - de[lado]) * t;
      rastro.forEach((r, i) => {
        const [t, filo] = TRAMOS[i];
        const cuerpo = (conVelo ? 28 : 70) + i * 12; // sin velo hay que tapar más lo de atrás
        r.style.cssText = `left:${va("left", t) - e.left - 1}px;top:${va("top", t) - e.top - 1}px;width:${va("width", t)}px;height:${va("height", t)}px;--filo:${filo}%;--cuerpo:${cuerpo}%`;
      });
    };
    new ResizeObserver(() => requestAnimationFrame(trazar)).observe(escena);

    alVerse(escena, async () => {
      await hundir(origen);
      escena.removeAttribute("data-espera");
      velo.forEach((v) => aparecer(v, 240));
      if (angosta.matches && conVelo) return llegar(pieza, "0 100%");
      rastro.forEach((r, i) => aparecer(r, 240, VIAJE * (0.12 + i * 0.12)));
      brotar(pieza, origen, curvo);
    });
    apartar(escena, origen, [...velo, ...rastro, pieza]);
    return rastro;
  }
  /** La de verdad sale del mismo sitio: la copia se aparta. Vuelve al cerrarla, salvo que haya quedado algo hecho. */
  function apartar(escena, origen, copia) {
    origen.addEventListener("click", () => {
      escena.dataset.fuera = "";
      const volver = () =>
        setTimeout(() => {
          if (escena.hasAttribute("data-hecho")) return;
          escena.removeAttribute("data-fuera");
          copia.forEach((x) => aparecer(x, 260));
        }, 700);
      doc.addEventListener("ob:cerrar", volver, { once: true });
    });
  }

  /** La ventana, desde su fila. Lo que se guarda en ella se lee en la fila a la que vuelve. */
  function ventana(escena) {
    const fila = $("tbody tr", escena);
    fila.setAttribute("aria-selected", "true");
    nace(escena);
    const caja = doc.getElementById("ventana-ejemplo");
    const { estampa, pieza } = partes(escena);
    // Con el cursor en la ventana se enciende su fila: de ahí va a salir la de verdad
    estampa.addEventListener("pointerenter", () => (escena.dataset.encima = ""));
    estampa.addEventListener("pointerleave", () => escena.removeAttribute("data-encima"));
    $(".ob-ventana__pie .ob-boton--primario", caja).addEventListener("click", () => {
      const campo = (id) => $(`#ve-${id}`, caja).value.trim();
      const cantidad = O.utilidades.leerNumero(campo("cantidad"));
      [[1, campo("cliente")], [3, campo("producto")], [4, cantidad == null ? "" : formatear(cantidad, 0)], [6, campo("responsable")]].forEach(([i, valor]) => {
        const celda = fila.cells[i];
        if (!valor || celda.textContent === valor) return;
        celda.textContent = valor;
        setTimeout(() => celda.setAttribute("data-guardada", ""), 260); // cuando la ventana ya llegó
        setTimeout(() => celda.removeAttribute("data-guardada"), 1400);
      });
      if (cantidad != null) [caja, pieza].forEach((x) => ($(".ob-ventana__resumen dd", x).textContent = `${formatear(cantidad, 0)} unidades`));
      $$("input, textarea", pieza).forEach((x, i) => (x.value = $$("input, textarea", caja)[i].value));
    });
  }

  /** Los dos diálogos: la nota que cae en su lista y el pedido que se anula. */
  function dialogo(escena) {
    nace(escena);
    const publicar = $("[data-cat-publicar]", escena);
    publicar?.addEventListener("click", (e) => {
      const caja = publicar.closest(".ob-dialogo");
      const campo = $("textarea", caja);
      const texto = campo.value.trim();
      campo.setAttribute("aria-invalid", String(!texto));
      if (!texto) return e.stopPropagation(), campo.focus(); // sin nota no hay qué publicar: sigue abierto
      const notas = $("[data-cat-notas]", escena);
      const otras = [...notas.children];
      O.movimiento.deslizar(otras, () =>
        notas.insertAdjacentHTML("afterbegin", `<li><div class="ob-lista__elemento" aria-current="true"><span class="ob-avatar ob-avatar--sm">AN</span><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">${escapar(texto)}</p><p class="ob-lista__subtitulo">Ana Navarro · ahora</p></div></div></li>`)
      );
      $("[aria-current]", otras[0])?.removeAttribute("aria-current");
      aparecer(notas.firstElementChild, 180, 140);
      escena.dataset.hecho = "";
      campo.value = "";
      O.modal.cerrar(caja, { hacia: notas.firstElementChild });
      O.anunciar("Nota publicada");
    });
    const anular = $("[data-cat-anular]", escena);
    anular?.addEventListener("click", async () => {
      const si = await O.confirmar({
        titulo: "¿Eliminar el pedido PE-26014?",
        descripcion: "Se borra con sus 3 documentos y Altamira deja de verlo. No\u00a0se\u00a0puede recuperar.",
        textoConfirmar: "Eliminar pedido",
        textoCancelar: "Dejarlo como está",
        peligro: true,
        desde: anular
      });
      if (!si) return;
      escena.dataset.hecho = "";
      $(".cat-capa__hoja > .ob-descripcion", escena).outerHTML = '<p class="ob-texto-3">Se eliminó con sus 3 documentos.</p>';
      anular.disabled = true;
      O.aviso({ titulo: "Pedido PE-26014 eliminado" });
    });
  }

  /** La copia se vuelve la fila: lo mismo que hace `cerrar(id, { hacia })`, un poco más despacio para alcanzar a verlo. */
  function volverse(pieza, fila) {
    const [p, f] = [pieza, fila].map((x) => x.getBoundingClientRect());
    const sobra = (p.height - f.height) / 2;
    const alli = {
      transform: `translate(${f.left + f.width / 2 - p.left - p.width / 2}px, ${f.top + f.height / 2 - p.top - p.height / 2}px) scaleX(${f.width / p.width})`,
      clipPath: `inset(${sobra}px 0px ${sobra}px 0px round 0px)`,
      "--cara": "color-mix(in oklab, var(--acento) 11%, var(--sup-1))"
    };
    [...pieza.children].forEach((x) => mover(x, [{ opacity: 0 }], { duration: 110, fill: "forwards" }));
    return mover(
      pieza,
      [
        { transform: "none", clipPath: "inset(-48px -48px -48px -48px round 66px)", "--cara": "var(--sup-ventana)" },
        { transform: "none", clipPath: "inset(0px 0px 0px 0px round 16px)", "--cara": "var(--sup-ventana)", offset: 0.12, easing: estilo(raiz, "--curva-media") },
        { ...alli, opacity: 1, offset: 0.84 },
        { ...alli, opacity: 0 }
      ],
      { duration: 560, fill: "forwards" }
    );
  }

  /** Lo que se crea: la ventana se vuelve la fila nueva. Al verse, lo hace sola una vez. */
  function creada(escena) {
    const { estampa, pieza, origen } = partes(escena);
    const velo = capa("velo");
    estampa.before(velo);
    const cuerpo = $("tbody", escena);
    let numero = 26062;
    /** Pone la fila arriba y la enciende al cabo de `cuando` ms: lo que tarda en llegarle la ventana. */
    const agregar = (datos, cuando) => {
      const otras = [...cuerpo.rows];
      O.movimiento.deslizar(otras, () => {
        otras.forEach((f) => f.removeAttribute("aria-selected"));
        cuerpo.insertAdjacentHTML("afterbegin", filaDe({ id: `PE-${numero++}`, estado: "pendiente", estadoTexto: "Pendiente", ...datos }));
      });
      const [fila] = cuerpo.rows;
      fila.setAttribute("aria-selected", "true");
      aparecer(fila, 160, cuando);
      return fila;
    };
    const quitarCopia = () => [velo, estampa].forEach((x) => (x.hidden = true));
    const PRIMERO = { cliente: "Nordika", cantidad: 120, entrega: "15 ene 2027" };
    if (quieto()) quitarCopia(), agregar(PRIMERO);
    alVerse(escena, async () => {
      await hundir(origen);
      escena.removeAttribute("data-espera");
      aparecer(velo, 240);
      await brotar(pieza, origen);
      await espera(320);
      if (estampa.hidden) return; // ya lo está probando
      await hundir($(".ob-boton--primario", pieza));
      const fila = agregar(PRIMERO, 440);
      mover(velo, [{ opacity: 0 }], { duration: 300, fill: "forwards" });
      await volverse(pieza, fila);
      quitarCopia();
    });
    origen.addEventListener("click", quitarCopia);
    const caja = doc.getElementById("dialogo-crear");
    $("#crear", caja).addEventListener("click", () => {
      const campo = (id) => $(`#dc-${id}`, caja);
      if (![campo("cantidad"), campo("entrega")].map((c) => O.campo.revisar(c)).every(Boolean)) return $('[aria-invalid="true"]', caja).focus();
      const fila = agregar({ cliente: campo("cliente").value, cantidad: Number(campo("cantidad").value), entrega: D.fechas.enTexto(O.fecha.leer(campo("entrega").value)) }, 150);
      O.modal.cerrar(caja, { hacia: fila });
      const quitar = () => O.movimiento.deslizar([...cuerpo.rows], () => fila.remove());
      O.aviso({ titulo: `Pedido ${fila.dataset.id} creado`, tono: "exito", accion: { texto: "Deshacer", alHacer: quitar } });
    });
  }

  /** El panel no nace de su botón: entra por el borde. */
  function cajon(escena) {
    const { estampa, pieza, origen } = partes(escena);
    const velo = capa("velo");
    estampa.before(velo);
    $("tbody tr", escena).setAttribute("aria-selected", "true");
    alVerse(escena, async () => {
      await hundir(origen);
      escena.removeAttribute("data-espera");
      aparecer(velo, 240);
      llegar(pieza, "calc(100% + 16px) 0");
    });
    apartar(escena, origen, [velo, pieza]);
  }

  /* --- Lo que cuelga: menú, popover, tarjeta y pista. No llevan velo --- */
  /** Vuelve a colocar las copias cuando la escena cambia de ancho. `lugar(el)` mide dentro de la escena. */
  function colocar(escena, poner) {
    const medir = () => {
      const e = escena.getBoundingClientRect();
      poner((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - e.left - 1, y: r.top - e.top - 1, w: r.width, h: r.height };
      });
    };
    new ResizeObserver(() => requestAnimationFrame(medir)).observe(escena);
  }
  const situar = (el, x, y) => Object.assign(el.style, { left: `${x}px`, top: `${y}px` });
  /** Desde que se usa la de verdad, la copia ya no hace falta. Espera a que aquella termine de salir en el mismo sitio. */
  const enUso = (escena) => setTimeout(() => (escena.dataset.fuera = ""), 160);

  /** Una sola pieza colgada de su ancla, como la pondría el sistema. */
  function cuelga(escena, ancla, arriba) {
    const { estampa, pieza, origen } = partes(escena);
    colocar(escena, (lugar) => {
      const a = lugar(ancla);
      const [w, h] = [estampa.offsetWidth, estampa.offsetHeight];
      if (arriba) situar(estampa, a.x + (a.w - w) / 2, a.y - h - 8);
      else situar(estampa, pieza.dataset.alinear === "end" ? a.x + a.w - w : Math.min(a.x, escena.clientWidth - w - 14), a.y + a.h + (origen ? 6 : 8));
    });
    alVerse(escena, async () => {
      if (origen) await hundir(origen);
      escena.removeAttribute("data-espera");
      desplegar(pieza);
    });
    origen?.addEventListener("click", () => enUso(escena));
  }
  const popover = (escena) => cuelga(escena, $("[data-ob-popover]", escena));
  function pista(escena) {
    const iconos = $(".cat-capa__iconos", escena);
    const [actualizar, comentarios] = iconos.children;
    cuelga(escena, actualizar, true);
    ["pointerover", "focusin"].forEach((t) => iconos.addEventListener(t, () => (escena.dataset.fuera = ""), { once: true }));
    actualizar.addEventListener("click", () => O.boton.guardar(actualizar, () => espera(900)));
    comentarios.addEventListener("click", () => (comentarios.dataset.pistaSecundario = "al día"));
  }
  function emergente(escena) {
    const enlace = $("[data-ob-emergente]", escena);
    const tarjeta = doc.getElementById(enlace.dataset.obEmergente);
    cuelga(escena, enlace);
    tarjeta.addEventListener("ob:abrir", () => enUso(escena));
    $(".cat-estampa--capa", escena).addEventListener("click", () => {
      O.flotante.abrir(tarjeta, enlace, { lado: "bottom", alinear: "start", separacion: 8, expandir: false });
      enUso(escena);
    });
  }

  /** Las casillas del menú quitan y ponen columnas de la tabla que tienen detrás. */
  function columnas(escena) {
    const lista = ["Pedido", "Cliente", "Entrega", "Responsable", "Ciudad"];
    const caja = $("[data-cat-columnas]", escena);
    caja.innerHTML = tablaDe(D.pedidos.slice(0, 8), lista);
    const mostrar = (nombre, si, animada) => {
      const i = lista.indexOf(nombre);
      const celdas = [$$("col", caja)[i], ...$$("tr", caja).map((f) => f.cells[i])];
      celdas.forEach((c) => (c.hidden = !si));
      if (si && animada) celdas.slice(1).forEach((c) => aparecer(c, 180));
    };
    mostrar("Ciudad", false);
    doc.getElementById("menu-columnas").addEventListener("ob:seleccion", (e) => {
      const { valor, marcado } = e.detail;
      if (lista.includes(valor)) mostrar(valor, marcado, true);
      else $("table", caja).dataset.densidad = valor === "Compacta" ? "compacta" : "normal";
    });
    cuelga(escena, $("[data-ob-menu]", escena));
  }

  /** El menú de un botón con su submenú y el de clic derecho sobre una fila. Debajo, una tabla que responde. */
  function menus(escena) {
    const [menu, sub, deFila] = $$(".cat-estampa--capa", escena);
    const boton = $("[data-ob-menu]", escena);
    const mandos = Object.assign(doc.createElement("div"), {
      className: "cat-capa__mandos",
      innerHTML: `<div class="ob-entrada-caja"><span class="ob-entrada-caja__icono">${ic("buscar")}</span><input class="ob-entrada" type="search" placeholder="${escena.clientWidth < 560 ? "Buscar" : "Pedido, cliente o estado"}" aria-label="Buscar en la lista"></div>`
    });
    boton.before(mandos);
    mandos.append(boton);
    const zona = $("[data-ob-menu-contextual]", escena);
    zona.innerHTML = `<div data-ob-tabla data-seleccionable><div class="ob-tabla-desplazable">${tablaDe(D.pedidos.slice(0, 9))}</div></div>`;
    const filas = $$("tbody tr", zona);
    const pedidoDe = (fila) => D.pedidos.find((p) => p.id === fila.dataset.id);
    const puntero = capa("puntero");
    puntero.innerHTML = '<svg viewBox="0 0 14 20" width="14" height="20" aria-hidden="true"><path d="M1 1v15.2l3.7-3.3 2.4 5.6 2.7-1.2-2.4-5.4h5z"/></svg>';
    escena.append(puntero);

    const renglon = $(".ob-menu__elemento:nth-of-type(3)", menu); // «Enviar a»
    let tocada = null;
    const marcar = (si) => {
      renglon.setAttribute("aria-expanded", String(si && !sub.hidden));
      filas.forEach((f) => f.toggleAttribute("data-con-menu", si && f === tocada));
    };
    colocar(escena, (lugar) => {
      const b = lugar(boton);
      const angostada = escena.clientWidth < 930; // no caben los tres en fila: el de clic derecho baja
      tocada = filas[angostada ? 5 : 2];
      const f = lugar(tocada);
      const w = menu.offsetWidth;
      const mx = Math.min(b.x, escena.clientWidth - w - 14);
      sub.hidden = mx + w * 2 + 4 > escena.clientWidth - 14; // al lado no cabe
      situar(menu, mx, b.y + b.h + 6);
      situar(sub, mx + w + 4, b.y + b.h + 6 + renglon.offsetTop - 7);
      const [x, y] = [angostada ? 100 : escena.clientWidth * 0.76, f.y + f.h / 2 + 3];
      situar(puntero, x, y);
      situar(deFila, x, y + 2);
      if (!escena.matches("[data-espera], [data-fuera]")) marcar(true);
    });
    alVerse(escena, async () => {
      await hundir(boton);
      escena.removeAttribute("data-espera");
      // Uno detrás de otro: el menú, su submenú y el clic derecho en la fila
      desplegar(menu);
      desplegar(sub, 380);
      setTimeout(() => renglon.setAttribute("aria-expanded", String(!sub.hidden)), 330);
      mover(puntero, [{ opacity: 0, translate: "70px 96px", offset: 0 }], { duration: 520, delay: 640, fill: "backwards", easing: estilo(raiz, "--curva") });
      desplegar(deFila, 1200);
      setTimeout(() => escena.matches("[data-fuera]") || marcar(true), 1180);
    });

    const usar = () => {
      marcar(false);
      enUso(escena);
    };
    ["click", "contextmenu", "keydown"].forEach((t) => escena.addEventListener(t, usar, { capture: true, once: true }));
    sub.addEventListener("click", () => $("#menu-exportar [data-ob-submenu]").click());
    deFila.addEventListener("click", () => {
      const p = puntero.getBoundingClientRect();
      tocada.cells[0].dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: p.left, clientY: p.top }));
    });

    // Y todo responde
    $("input", mandos).addEventListener("input", (e) => {
      const texto = normalizar(e.target.value);
      filas.forEach((f) => (f.hidden = !normalizar(f.textContent).includes(texto)));
    });
    ["menu-exportar", "menu-enviar"].forEach((id) =>
      doc.getElementById(id).addEventListener("ob:seleccion", (e) => {
        const { valor } = e.detail;
        if (/Excel|PDF/.test(valor)) exportar(boton);
        else if (id === "menu-enviar") O.aviso({ titulo: `Enviado a ${valor === "Todo el equipo" ? "todo el equipo" : valor}`, tono: "exito" });
        else O.aviso({ titulo: "Se borraron 3 exportaciones", accion: { texto: "Deshacer", alHacer: () => O.aviso({ titulo: "Siguen ahí", tono: "exito" }) } });
      })
    );
    const abrir = (fila) => abrirPedido(pedidoDe(fila), fila);
    const copiar = (fila) => O.copiar(fila.dataset.id).then(() => O.aviso({ titulo: `Copiado: ${fila.dataset.id}`, tono: "exito", duracion: 2000 }));
    function anular(fila) {
      const e = $(".ob-estado", fila);
      const [antes, texto] = [e.dataset.estado, e.textContent.trim()];
      O.estado(e, "anulado", "Anulado");
      O.aviso({ titulo: `Pedido ${fila.dataset.id} anulado`, accion: { texto: "Deshacer", alHacer: () => O.estado(e, antes, texto) } });
    }
    zona.addEventListener("ob:abrir", (e) => abrir(e.detail.origen));
    zona.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c" && e.target.matches("tr") && !getSelection().toString()) copiar(e.target);
    });
    doc.getElementById("menu-fila").addEventListener("ob:seleccion", (e) => ({ abrir, copiar, anular })[e.detail.valor](e.detail.contexto.objetivo));
  }

  /* --- Fechas: cada campo con su calendario abierto debajo --- */
  function fechas(escena) {
    const { sumar } = D.fechas;
    /** Lo que se elige en uno se lee en el otro, y al lado sale lo que da la consulta. */
    const enlazar = (campo, consultar) => {
      const caja = $("[data-ob-fecha]", campo);
      const cal = caja.cloneNode(false);
      cal.dataset.enLinea = "";
      cal.setAttribute("aria-label", $("label", campo).textContent);
      const dato = Object.assign(doc.createElement("p"), { className: "cat-capa__dato" });
      const columna = Object.assign(doc.createElement("div"), { className: "cat-capa__fecha" });
      campo.replaceWith(columna);
      columna.append(campo, dato, cal);
      const valores = ({ valor, desde, hasta }) => (caja.dataset.obFecha ? [desde, hasta] : [valor]);
      let pasando = false;
      [[caja, cal], [cal, caja]].forEach(([de, a]) =>
        de.addEventListener("ob:cambio", (e) => {
          dato.textContent = consultar(...valores(e.detail));
          if (pasando) return;
          pasando = true; // el otro también avisa: que no se lo devuelva
          O.fecha.fijar(a, ...valores(e.detail));
          pasando = false;
        })
      );
      dato.textContent = consultar(...valores(caja.dataset));
      return { caja, cal };
    };
    const [entrega, periodo] = $$(".ob-campo", escena);
    const cuantos = (n) => `${n || "Ningún"} ${n > 1 ? "pedidos" : "pedido"}`;
    const una = enlazar(entrega, (dia) => (dia ? cuantos(D.pedidos.filter((p) => p.fecha === dia && p.estado !== "anulado").length) : ""));
    const varias = enlazar(periodo, (desde, hasta) => {
      const r = desde && D.resumen(D.todos.filter((p) => p.fecha >= desde && p.fecha <= hasta));
      return r ? `${cuantos(r.total)}${r.valor ? ` · USD ${formatear(r.valor, 0)}` : ""}` : "";
    });

    const { desde, hasta } = varias.caja.dataset;
    if (!quieto()) O.fecha.fijar(varias.caja, desde, desde);
    alVerse(escena, async () => {
      escena.removeAttribute("data-espera");
      desplegar(una.cal);
      desplegar(varias.cal, 110);
      // El tramo se pinta día por día, y el campo lo va diciendo
      let tocado = false;
      escena.addEventListener("pointerdown", () => (tocado = true), { once: true });
      await espera(460);
      for (let dia = sumar(desde, 1); dia <= hasta && !tocado; dia = sumar(dia, 1)) {
        O.fecha.fijar(varias.caja, desde, dia);
        await espera(56);
      }
    });
  }
  /** Lo que entiende el campo: cada frase dice en qué fecha queda, y al tocarla se escribe sola. */
  function frases(escena) {
    const campo = $("input", escena);
    const lista = Object.assign(doc.createElement("dl"), { className: "cat-escribir" });
    lista.innerHTML = ["hoy", "mañana", "28 dic", "15/1/27", "15 de enero de 2027"].map((f) => `<div><dt><button type="button">${f}</button></dt><dd>${D.fechas.enTexto(O.fecha.leer(f))}</dd></div>`).join("");
    escena.append(lista);
    let vez = 0;
    lista.addEventListener("click", async (e) => {
      const frase = e.target.closest("button")?.textContent;
      if (!frase) return;
      const mia = ++vez;
      for (let i = quieto() ? frase.length : 1; i <= frase.length; i++) {
        if (mia !== vez) return;
        campo.value = frase.slice(0, i);
        await espera(45);
      }
      await espera(quieto() ? 0 : 260);
      if (mia === vez) campo.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    });
  }

  /* --- La paleta: en la página está viva y busca igual que la de Ctrl K --- */
  const PEDIDOS = "pantalla-pedidos";
  /** Va a la pantalla de Pedidos y ahí hace algo con lo que encuentre. */
  const enPedidos = (sel, hacer) => {
    O.vistas.ir(PEDIDOS);
    setTimeout(() => {
      const el = $(`[data-vista="${PEDIDOS}"] ${sel}`);
      if (el) hacer(el);
    }, 360);
  };
  const buscador = () => $(".ob-superior .ob-buscador"); // de ahí sale lo que se pide desde la paleta
  const DE_CLIENTE = D.cuenta(D.pedidos, "cliente").map(({ nombre, n }) => ({
    titulo: `Pedidos de ${nombre}`,
    subtitulo: `${n} en diciembre`,
    icono: "clientes",
    alElegir: () =>
      enPedidos('[data-t-tira] [data-valor="todos"]', (todos) => {
        // Se quita lo que hubiera puesto: si no, la cuenta que se prometió no sale
        if (todos.getAttribute("aria-pressed") !== "true") todos.click();
        O.filtros.limpiar("pp-filtros");
        O.filtros.poner("pp-filtros", "cliente", nombre);
      })
  }));
  const CON_CLIENTE = D.CLIENTES.flatMap((nombre) => [
    { titulo: `Nuevo pedido para ${nombre}`, icono: "nuevo", alElegir: () => enPedidos(".ob-pagina__acciones .ob-boton--primario", (b) => {
      b.click();
      const cliente = doc.getElementById("ppn-cliente");
      cliente.value = nombre;
      cliente.dispatchEvent(new Event("change", { bubbles: true }));
    }) },
    { titulo: `Exportar pedidos de ${nombre}`, subtitulo: "Excel", icono: "exportar", alElegir: (desde) => exportar(desde || buscador(), false, D.todos.filter((p) => p.cliente === nombre).length) }
  ]);
  O.paleta.registrar({ titulo: "Clientes", elementos: DE_CLIENTE });
  O.paleta.registrar({ titulo: "Con un cliente", elementos: CON_CLIENTE });
  const GRUPOS = [
    [
      "Ir a",
      [
        { titulo: "Pedidos", subtitulo: `${D.pedidos.length} en diciembre`, icono: "inventario", fijo: true, alElegir: () => O.vistas.ir(PEDIDOS) },
        { titulo: "Despachos", icono: "camion", fijo: true, alElegir: () => O.vistas.ir("pantalla-despachos") },
        { titulo: "Panel", icono: "panel", fijo: true, alElegir: () => O.vistas.ir("pantalla-panel") },
        ...DE_CLIENTE,
        ...D.CLIENTES.map((c) => D.pedidos.find((p) => p.cliente === c)).map((p) => ({ titulo: `Pedido ${p.id} de ${p.cliente}`, subtitulo: p.producto, icono: "documento", alElegir: (desde) => O.modal.abrir(abrirPedido(p), { disparador: $(".cat-capa__paleta input"), origen: desde }) }))
      ]
    ],
    ["Hacer", CON_CLIENTE.map((x, i) => ({ ...x, fijo: !i }))]
  ];

  function paleta(escena) {
    escena.append(capa("velo"));
    const caja = doc.createElement("div");
    caja.className = "ob-paleta cat-capa__paleta";
    caja.dataset.estatico = "";
    caja.innerHTML =
      `<div class="ob-paleta__buscar">${ic("buscar", 18)}<span class="cat-capa__escribe"><input class="ob-paleta__entrada" type="text" role="combobox" aria-label="Buscar o ir a" aria-expanded="true" aria-autocomplete="list" aria-controls="pal-lista" autocomplete="off" spellcheck="false" placeholder="Buscar o ir a">` +
      '<span class="ob-paleta__entrada cat-capa__escrito" aria-hidden="true"><b></b><span class="ob-cursor"></span></span></span><kbd class="ob-tecla ob-tecla--sm">Esc</kbd></div>' +
      '<div class="ob-paleta__lista" role="listbox" id="pal-lista" aria-label="Resultados" tabindex="-1"><p class="ob-paleta__vacio" hidden>Nada coincide. Prueba con menos letras.</p></div>' +
      '<div class="ob-paleta__pie"><span><kbd class="ob-tecla ob-tecla--sm" data-simbolo>↑</kbd><kbd class="ob-tecla ob-tecla--sm" data-simbolo>↓</kbd>para moverte</span><span><kbd class="ob-tecla ob-tecla--sm">Enter</kbd>para elegir</span></div>';
    escena.append(caja);
    const [entrada, lista, vacio] = ["input", ".ob-paleta__lista", ".ob-paleta__vacio"].map((s) => $(s, caja));
    const [escrito, cursor] = $(".cat-capa__escrito", caja).children;
    // Cada resultado es siempre el mismo elemento, creado la primera vez que sale: por eso puede deslizarse a su nuevo sitio
    const grupos = GRUPOS.map(([titulo, elementos]) => {
      const el = Object.assign(doc.createElement("div"), { className: "ob-paleta__grupo", innerHTML: `<div class="ob-paleta__grupo-titulo">${titulo}</div>` });
      el.setAttribute("role", "group");
      el.setAttribute("aria-label", titulo);
      lista.append(el);
      const filas = new Map();
      const filaDe = (x) => {
        if (filas.has(x)) return filas.get(x);
        const fila = Object.assign(doc.createElement("div"), {
          className: "ob-paleta__elemento",
          id: `pal-${titulo}-${x.titulo}`.replace(/\W+/g, "-"),
          innerHTML: `<span class="ob-paleta__icono">${ic(x.icono)}</span><span class="ob-paleta__titulo"></span><span class="ob-paleta__subtitulo">${x.subtitulo || ""}</span><span class="ob-paleta__detalle">${ic("flecha-derecha", 14)}</span>`
        });
        fila.setAttribute("role", "option");
        filas.set(x, fila);
        return fila;
      };
      return { el, elementos, filas, filaDe };
    });
    let vistos = [];
    let activo = 0;
    const marcar = (i) => {
      activo = i;
      vistos.forEach((x, k) => x.fila.setAttribute("aria-selected", String(k === i)));
      if (vistos[i]) entrada.setAttribute("aria-activedescendant", vistos[i].fila.id);
      else entrada.removeAttribute("aria-activedescendant");
    };
    const mostrar = (termino) => {
      vistos = grupos.flatMap(({ el, elementos, filas, filaDe }) => {
        const salen = elementos
          .map((x) => ({ x, r: termino ? O.paleta.buscar(x.titulo, termino, x.subtitulo) : x.fijo && { html: x.titulo } }))
          .filter(({ r }) => r)
          .sort((a, b) => (b.r.puntos || 0) - (a.r.puntos || 0))
          .slice(0, 8)
          .map(({ x, r }) => ({ ...x, html: r.html, fila: filaDe(x) }));
        filas.forEach((fila) => {
          fila.hidden = true;
          fila.setAttribute("aria-selected", "false");
        });
        salen.forEach(({ html, fila }) => {
          fila.hidden = false;
          $(".ob-paleta__titulo", fila).innerHTML = html;
          el.append(fila);
        });
        el.hidden = !salen.length;
        return salen;
      });
      vacio.hidden = vistos.length > 0;
      lista.toggleAttribute("data-larga", vistos.length > 4);
      marcar(0);
    };
    const escribir = (texto) => {
      entrada.value = escrito.textContent = texto;
      const antes = vistos.map((x) => x.fila);
      O.movimiento.deslizar([...antes, ...$$(".ob-paleta__grupo-titulo", lista)], () => mostrar(texto));
      vistos.forEach((x) => antes.includes(x.fila) || aparecer(x.fila, 180));
    };
    const elegir = (i) => vistos[i]?.alElegir(vistos[i].fila);

    mostrar(quieto() ? "pedalt" : "");
    if (quieto()) entrada.value = escrito.textContent = "pedalt";
    // Escribe sola una vez, hasta que alguien pone la mano en ella
    alVerse(escena, async () => {
      escena.removeAttribute("data-espera");
      cursor.setAttribute("data-vivo", "");
      caja.dataset.sola = "";
      for (const [i, pausa] of [420, 260, 200, 460, 400, 220].entries()) {
        await espera(pausa);
        if (!caja.hasAttribute("data-sola")) return;
        escribir("pedalt".slice(0, i + 1));
      }
      await espera(700);
      cursor.removeAttribute("data-vivo");
      caja.removeAttribute("data-sola");
    });
    ["focusin", "pointerdown"].forEach((t) => caja.addEventListener(t, () => caja.removeAttribute("data-sola")));
    entrada.addEventListener("input", () => {
      escrito.textContent = entrada.value;
      mostrar(entrada.value.trim());
      lista.scrollTop = 0;
    });
    entrada.addEventListener("keydown", (e) => {
      const n = vistos.length;
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n) {
        e.preventDefault();
        marcar((activo + (e.key === "ArrowDown" ? 1 : -1) + n) % n);
        vistos[activo].fila.scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") elegir(activo);
      else if (e.key === "Escape" && entrada.value) {
        e.preventDefault();
        entrada.value = escrito.textContent = "";
        mostrar("");
      }
    });
    const cual = (e) => vistos.findIndex((x) => x.fila === e.target.closest(".ob-paleta__elemento"));
    lista.addEventListener("pointermove", (e) => cual(e) >= 0 && cual(e) !== activo && marcar(cual(e)));
    lista.addEventListener("click", (e) => elegir(cual(e)));
  }

  /* --- Navegación: pasos y páginas que avanzan --- */
  function pasos(lista) {
    const DICE = ["pedidos.xlsx trae 48 filas y 14 columnas.", "Doce columnas se reconocieron solas. Falta decir cuál es la ciudad y cuál el medio.", `Se van a crear 48 pedidos por USD ${formatear(D.resumen().valor, 0)}.`, "Quedaron 48 pedidos nuevos."];
    const pie = Object.assign(doc.createElement("div"), {
      className: "cat-etapa",
      innerHTML: '<p class="ob-texto-2" aria-live="polite"></p><div class="ob-acciones"><button type="button" class="ob-boton ob-boton--secundario">Atrás</button><button type="button" class="ob-boton ob-boton--primario"></button></div>'
    });
    lista.after(pie);
    const [dice, atras, seguir] = ["p", ".ob-boton--secundario", ".ob-boton--primario"].map((s) => $(s, pie));
    let n = 1;
    const ir = (a, animado) => {
      n = a;
      $$(".ob-paso", lista).forEach((paso, i) => {
        paso.dataset.estado = i < n ? "completado" : i === n ? "actual" : "pendiente";
        if (i === n) paso.setAttribute("aria-current", "step");
        else paso.removeAttribute("aria-current");
      });
      dice.textContent = DICE[n];
      if (animado) aparecer(dice, 200);
      atras.disabled = !n || n > 2;
      seguir.textContent = ["Seguir", "Seguir", "Importar 48 pedidos", "Empezar otra vez"][n];
    };
    atras.addEventListener("click", () => ir(n - 1, true));
    seguir.addEventListener("click", () => ir((n + 1) % 4, true));
    ir(1);
  }
  function paginas(pie) {
    const decir = (p) => ($(".ob-tabla__conteo", pie).innerHTML = `<b>${p * 12 + 1}–${p * 12 + 12}</b> de ${D.todos.length} pedidos`);
    O.paginacion($("nav", pie), { pagina: 3, total: Math.ceil(D.todos.length / 12), alCambiar: decir });
    decir(3);
  }

  /* --- Avisos y procesos --- */
  /** Todo el recorrido: el proceso se desprende, el aviso ofrece «Deshacer» y los dos vuelan a la campana. */
  function campana(escena) {
    const copias = $$(".cat-estampa--capa", escena);
    const [capsula, aviso, bandeja] = copias.map((x) => x.firstElementChild);
    const timbre = $("[data-ob-bandeja]", escena);
    const acciones = Object.assign(doc.createElement("div"), {
      className: "cat-capa__acciones",
      innerHTML: `<button type="button" class="ob-boton ob-boton--secundario"></button><button type="button" class="ob-boton ob-boton--primario">${ic("exportar")}<span>Exportar<span class="cat-capa__resto"> 48 pedidos</span></span></button>`
    });
    timbre.before(acciones);
    acciones.append(timbre);
    const [anular, exporta] = acciones.children;

    // «Anular» va con el siguiente que todavía se pueda anular, y deshacer lo devuelve
    const estadoDe = (id) => $(`tr[data-id="${id}"] .ob-estado`, escena);
    const siguiente = () => ["PE-26015", "PE-26017", "PE-26014"].find((id) => estadoDe(id).dataset.estado !== "anulado");
    const nombrar = () => {
      anular.disabled = !siguiente();
      anular.textContent = `Anular ${siguiente() || "pedido"}`;
    };
    function anularEl(id) {
      const e = estadoDe(id);
      const [antes, texto] = [e.dataset.estado, e.textContent.trim()];
      O.estado(e, "anulado", "Anulado");
      nombrar();
      return () => {
        O.estado(e, antes, texto);
        nombrar();
      };
    }
    nombrar();
    anular.addEventListener("click", () => {
      const id = siguiente();
      O.aviso({ titulo: `Pedido ${id} anulado`, accion: { texto: "Deshacer", alHacer: anularEl(id) } });
    });
    exporta.addEventListener("click", () => exportar(exporta));

    // Lo que enseña la copia queda también en la campana de verdad: al abrirla dice lo mismo, y responde
    let deshacer = null;
    let guardado = false;
    const guardar = () => {
      if (guardado) return;
      guardado = true;
      const salen = [O.bandeja.dejar({ titulo: "Pedidos.xlsx está listo", detalle: "48 filas", accion: { texto: "Abrir", hacer: () => O.aviso({ titulo: "Aquí se abriría el archivo" }) } })];
      // Es una demostración: al salir de la página no se queda en la campana de la herramienta
      doc.addEventListener("ob:vista", (e) => e.detail.id !== "avisos" && salen.splice(0).forEach((fuera) => fuera()));
      if (!deshacer) return; // alguien la usó antes de que se anulara solo: no hay qué devolver
      const sacar = O.bandeja.dejar({ titulo: "Pedido PE-26015 anulado", tono: "info", accion: { texto: "Deshacer", hacer: volverAtras } });
      salen.push(sacar);
      function volverAtras() {
        doc.removeEventListener("keydown", conTecla);
        sacar();
        deshacer();
      }
      // Ctrl Z también sirve para el que se anuló solo; si hubo otro después, ese va primero (lo atiende el sistema)
      function conTecla(e) {
        if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z" || e.defaultPrevented || !escena.getClientRects().length || e.target.closest("input, textarea")) return;
        e.preventDefault();
        volverAtras();
        O.aviso({ titulo: "Deshecho: pedido PE-26015 anulado", duracion: 2600 });
      }
      doc.addEventListener("keydown", conTecla);
    };
    const quitar = (i) => (copias[i].hidden = true);
    if (quieto()) {
      [0, 1].forEach(quitar);
      deshacer = anularEl("PE-26015");
      guardar();
    }

    const cursor = $(".ob-cursor", timbre);
    const trabaja = (si) => {
      timbre.dataset.bandeja = si ? "trabajando" : "";
      cursor.toggleAttribute("data-vivo", si);
    };
    const recoger = async (i) => {
      await O.movimiento.volver([capsula, aviso][i], timbre);
      quitar(i);
      mover(timbre, [{ scale: "1" }, { scale: "1.1" }, { scale: "1" }], { duration: 240, easing: "ease-out" });
    };
    alVerse(escena, async () => {
      const usada = () => escena.hasAttribute("data-fuera");
      [1, 2].forEach(quitar);
      await hundir(exporta);
      escena.removeAttribute("data-espera");
      trabaja(true);
      O.movimiento.nacer(capsula, exporta, { duracion: VIAJE, curvo: true });
      await espera(VIAJE + 80);
      for (const [n, pausa] of [[12, 420], [29, 620], [48, 720]]) {
        if (usada()) return;
        capsula.style.setProperty("--ob-valor", n / 48);
        $(".ob-proceso__dato", capsula).textContent = `${n} de 48`;
        if (n === 29) {
          hundir(anular);
          deshacer = anularEl("PE-26015");
          copias[1].hidden = false;
          llegar(aviso, "0 calc(100% + 24px)", 480);
        }
        await espera(pausa);
      }
      if (usada()) return;
      trabaja(false);
      capsula.dataset.fase = "listo";
      $(".ob-proceso__texto", capsula).textContent = "Pedidos.xlsx está listo";
      $(".ob-proceso__titulo > .ob-cursor", capsula).removeAttribute("data-vivo");
      $(".ob-proceso__dato", capsula).textContent = "";
      [$(".ob-proceso__icono", capsula), $("button", capsula)].forEach((x) => (x.hidden = false));
      await espera(760);
      if (usada()) return;
      await recoger(0);
      await recoger(1);
      guardar();
      if (usada()) return;
      copias[2].hidden = false;
      desplegar(bandeja, 60);
    });
    // Al usar cualquier cosa de la escena, la copia sobra: queda la herramienta
    escena.addEventListener(
      "click",
      () => {
        trabaja(false);
        guardar();
        enUso(escena);
      },
      { capture: true, once: true }
    );
  }

  /** La cápsula de la muestra se toca igual que la de verdad: recoge sus pasos y los vuelve a enseñar. */
  function proceso(escena) {
    const { estampa, pieza } = partes(escena);
    const rastro = nace(escena, { conVelo: false, curvo: true });
    escena.dataset.hecho = ""; // una vez que sale la de verdad, la copia no vuelve
    $("[data-cat-exportar='error']", escena).addEventListener("click", () => (escena.dataset.fuera = ""));
    estampa.addEventListener(
      "click",
      (e) => {
        e.stopImmediatePropagation(); // aquí tocarla no lanza otro
        rastro.forEach((r) => (r.hidden = true));
        const antes = pieza.offsetHeight;
        const abierta = pieza.toggleAttribute("data-abierto");
        $(".ob-proceso__cuerpo", pieza).hidden = !abierta;
        mover(pieza, [{ height: `${antes}px` }, { height: `${pieza.offsetHeight}px` }], { duration: 380, easing: estilo(raiz, "--curva-morfo") });
      },
      true
    );
  }

  /** La pila de avisos: llegan uno delante de otro, y al pasar el cursor se abre. */
  function avisos(escena) {
    const { estampa } = partes(escena);
    const pila = $(".ob-avisos", estampa);
    const todos = [...pila.children];
    const apilar = (vivos) => {
      const altos = vivos.map((a) => {
        a.style.height = "auto";
        const alto = a.offsetHeight;
        a.style.height = "";
        return alto;
      });
      let altura = 0;
      [...vivos].reverse().forEach((a, i) => {
        a.style.setProperty("--ob-puesto", i);
        a.style.setProperty("--ob-altura", `${altura}px`);
        a.toggleAttribute("data-detras", i > 0);
        altura += altos[vivos.indexOf(a)] + 8;
      });
      pila.style.setProperty("--ob-alto-frente", `${altos.at(-1)}px`);
      pila.style.setProperty("--ob-alto-pila", `${altura - 8}px`);
    };
    const abrir = (si) => pila.toggleAttribute("data-abierta", si);
    apilar(todos);
    alVerse(escena, async () => {
      todos.forEach((a) => a.removeAttribute("data-estado"));
      escena.removeAttribute("data-espera");
      for (let i = 1; i <= todos.length; i++) {
        todos[i - 1].offsetWidth; // para que entre desde abajo y no aparezca ya puesto
        todos[i - 1].dataset.estado = "visible";
        apilar(todos.slice(0, i));
        await espera(440);
      }
    });
    estampa.addEventListener("pointerenter", () => abrir(true));
    estampa.addEventListener("pointerleave", () => abrir(false));
    estampa.addEventListener("click", () => abrir(true));
    $(".cat-capa__mandos", escena).addEventListener("click", () => (escena.dataset.fuera = ""), { once: true });
  }

  /** El aviso en línea se resuelve ahí mismo, y se puede devolver. */
  function banner(el) {
    const [icono, titulo, texto, boton] = [".ob-banner__icono", ".ob-banner__titulo", ".ob-banner__texto", "button"].map((s) => $(s, el));
    const poner = (listo) => {
      el.dataset.tono = listo ? "verde" : "ambar";
      icono.innerHTML = ic(listo ? "exito" : "alerta");
      titulo.textContent = listo ? "Los 3 quedaron para el 30 dic 2026" : "3 pedidos sin fecha de entrega";
      texto.textContent = listo ? "Ya salen en el cronograma." : "Sin fecha no salen en el cronograma.";
      boton.textContent = listo ? "Deshacer" : "Ponerles fecha";
    };
    boton.addEventListener("click", () => {
      poner(el.dataset.tono === "ambar");
      $$(".ob-banner__icono, .ob-banner__cuerpo", el).forEach((x) => aparecer(x, 220));
    });
  }
  /** La barra se llena una vez, al verse. */
  function avance(barra) {
    const hasta = barra.style.getPropertyValue("--valor");
    if (quieto()) return;
    barra.style.setProperty("--valor", 0);
    const ojo = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ojo.disconnect();
      setTimeout(() => barra.style.setProperty("--valor", hasta), 300);
    });
    ojo.observe(barra);
  }

  const ESCENAS = { ventana, dialogo, creada, cajon, menus, columnas, popover, pista, emergente, fechas, paleta, campana, proceso, avisos };
  /**
   * Arma las escenas de una página: la primera al entrar y las demás cuando se acercan. Cada una en
   * varias tareas: entre una y otra el navegador pinta, y en un equipo justo abrir la página no se traba.
   */
  function armar(vista) {
    const escenas = $$("[data-escena~='capa']", vista);
    if (!escenas.length) return;
    const listas = new Set();
    const hacer = async (escena, deUna) => {
      if (listas.has(escena)) return;
      listas.add(escena);
      const tareas = [
        ...$$("[data-cat-fondo]", escena).map((x) => () => fondo(x)),
        ...$$("[data-cat-estampa]", escena).map((x) => () => estampa(x)),
        () => ESCENAS[escena.dataset.escena.split(" ")[1]](escena)
      ];
      for (const tarea of tareas) {
        if (!deUna) await espera(0);
        tarea();
      }
    };
    vista.dataset.conEscena = "";
    const ojo = new IntersectionObserver((cerca) => cerca.forEach((e) => e.isIntersecting && hacer(e.target)), { root: $("#contenido"), rootMargin: "500px 0px" });
    escenas.forEach((escena) => {
      escena.closest(".cat-muestra").dataset.conEscena = "";
      if (!quieto()) escena.dataset.espera = "";
      ojo.observe(escena);
    });
    doc.addEventListener("ob:imprimir", () => escenas.forEach((escena) => hacer(escena, true))); // en papel van todas
  }
  return { alVerse, frases, armar, pasos, paginas, banner, avance };
})();

/* ---------------------------------------------------------------------------------------- */
/* Cada vista se prepara la primera vez que se abre                                             */
/* ---------------------------------------------------------------------------------------- */
const vistas = new WeakSet();
doc.addEventListener("ob:vista", (e) => {
  const { vista } = e.detail;
  if (vistas.has(vista)) return;
  vistas.add(vista);
  const cada = (sel, fn) => $$(sel, vista).forEach(fn);
  escenasDeCapas.armar(vista);
  cada("[data-cat-estampa]", (x) => x.closest("[data-escena~='capa']") || estampa(x));
  cada("[data-cat-despiece]", despiece);
  if (vista.dataset.vista === "inicio") letrero(vista);
  cada("[data-cat-taller]", taller);
  cada("[data-cat-letra]", letra);
  cada("[data-cat-iconos]", iconos);
  cada("[data-cat-dibujos]", dibujos);
  cada("[data-cat-curvas]", curvas);
  cada("[data-cat-movimiento]", movimiento);
  cada("[data-cat-fluidez]", fluidez);
  cada("[data-cat-tabla]", tablaPedidos);
  cada("[data-cat-despachos]", despachos);
  cada("[data-cat-conversacion]", conversacion);
  cada("[data-cat-ia]", pantallaIa);
  cada("[data-cat-pasos]", escenasDeCapas.pasos);
  cada("[data-cat-paginas]", escenasDeCapas.paginas);
  cada("[data-cat-banner]", escenasDeCapas.banner);
  cada("[data-cat-avance]", escenasDeCapas.avance);
  if (vista.dataset.vista === "color") {
    pintarColores(vista);
    doc.addEventListener("ob:tema", () => setTimeout(() => pintarColores(vista), 30));
    doc.addEventListener("cat:marca", () => pintarColores(vista));
  }
  if (vista.dataset.vista === "medidas") medidas(vista);
  if (vista.dataset.vista === "arbol") arbol(vista);
  cada("[data-cat-mudar]", mudarse);
  cada('.cat-muestra__escena[data-escena~="escribir"]', escenasDeCapas.frases);
  // Los datos también abren haciendo lo que dicen: una vez, al verse, y nunca si alguien ya tiene la mano encima
  const abre = (sel, hacer) => !quieto() && cada(sel, (el) => escenasDeCapas.alVerse(el, () => el.matches(":hover, :focus-within") || hacer(el)));
  abre("#tabla-completa .ob-tabla-marco", async (marco) => {
    if (matchMedia("(max-width: 760px)").matches) return; // ahí la barra de lote va fija al pie y seguiría por toda la página
    const antes = doc.activeElement; // elegir una fila se lleva el foco: se devuelve a donde estaba
    for (const i of [0, 2, 3]) {
      if (marco.matches(":hover, :focus-within")) return; // alguien tomó la tabla a mitad de camino
      $$("tbody .ob-casilla", marco)[i]?.click(); // la segunda está anulada y no suma
      doc.activeElement.blur();
      if (antes !== doc.body) antes.focus({ preventScroll: true });
      await espera(130);
    }
  });
  abre("#tablero-despachos .ob-tablero", (tablero) => O.tablero.mover(tablero, "D-204", "en-curso", 0));
  abre("[data-cat-mudar] .cat-mudar", (caja) => O.segmentado.elegir($("[data-ob-segmentado]", caja.parentNode), "cronograma"));
});
