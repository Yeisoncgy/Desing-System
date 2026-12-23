/*! Generado por herramientas/catalogo.mjs desde catalogo/guion/. No editar aquí: es lo que hace vivas las muestras. */
(() => {
"use strict";

const O = window.Obsidiana;
const D = window.CATALOGO;
const Color = window.ObsidianaColor;
// El catálogo vive en el día de sus datos: los calendarios y los cronogramas marcan ese como hoy
O.config.hoy = D.HOY;
const doc = document;
const raiz = doc.documentElement;
const $ = (s, c = doc) => c.querySelector(s);
const $$ = (s, c = doc) => [...c.querySelectorAll(s)];
const { escapar, formatear, normalizar } = O.utilidades;
const ic = (n, t = 16) => O.icono(n, t);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const quieto = () => O.movimiento.reducido();
const estilo = (el, n) => getComputedStyle(el).getPropertyValue(n).trim();

/* ---------------------------------------------------------------------------------------- */
/* Marca del catálogo                                                                         */
/* ---------------------------------------------------------------------------------------- */
const MARCAS = [
  // obsidiana-permitir-bloque: el color de cada marca es justo el dato que se escribe a mano
  { id: "subproceso", nombre: "Subproceso", color: "#4884ba" },
  { id: "turquesa", nombre: "Turquesa", color: "#238f8d", h: 205, c: 0.012 },
  { id: "bosque", nombre: "Bosque", color: "#3f8f63", h: 165, c: 0.01 },
  { id: "vino", nombre: "Vino", color: "#a83a5c", h: 340, c: 0.01 },
  { id: "grafito", nombre: "Grafito", color: "#858e9b", h: 264, c: 0.004 }
];
let marcaActual = MARCAS[0];
function aplicarMarca(m, el = raiz) {
  const casa = el === raiz && m.id === "subproceso" && !m.propia;
  const poner = (n, v) => (casa || v == null ? el.style.removeProperty(n) : el.style.setProperty(n, v));
  poner("--marca", m.color);
  poner("--neutro-h", m.h);
  poner("--neutro-c", m.c);
  ["mini", "elemento", "control", "interno", "tarjeta", "ventana", "hoja"].forEach((r) => poner(`--r-${r}`, m.radio == null || m.radio === 1 ? null : `${Math.round(RADIOS[r] * m.radio)}px`));
  if (el !== raiz) return;
  marcaActual = m;
  $$("[data-cat-marca-nombre]").forEach((x) => (x.textContent = m.nombre));
  $$("[data-marca-id]").forEach((x) => x.setAttribute(x.hasAttribute("aria-checked") ? "aria-checked" : "data-activa", String(x.dataset.marcaId === m.id)));
  doc.dispatchEvent(new CustomEvent("cat:marca", { detail: m }));
}
/** La marca de toda la página cambia como el tema: con la luz que la cruza. */
const cambiarMarca = (m) => m.id !== marcaActual.id && O.tema.barrer(() => aplicarMarca(m));
const RADIOS = { mini: 3, elemento: 5, control: 7, interno: 8, tarjeta: 12, ventana: 16, hoja: 16 };
const punto = (m) =>
  `<button type="button" class="cat-punto" role="radio" aria-checked="${m.id === marcaActual.id}" aria-label="${m.nombre}" data-ob-pista="${m.nombre}" data-marca-id="${m.id}" style="--punto: ${m.color}"></button>`;
const listaMarcas = $("[data-cat-marcas]");
listaMarcas.innerHTML = MARCAS.map(
  (m) => `<button type="button" class="ob-menu__elemento" role="radio" aria-checked="${m.id === marcaActual.id}" data-marca-id="${m.id}"><span class="cat-muestra-color" style="background: ${m.color}"></span><span class="ob-menu__texto">${m.nombre}</span></button>`
).join("");
doc.addEventListener("click", (e) => {
  const b = e.target.closest("[data-marca-id]");
  if (b && !b.closest("[data-cat-taller]")) cambiarMarca(MARCAS.find((m) => m.id === b.dataset.marcaId));
});

/* ---------------------------------------------------------------------------------------- */
/* Código de cada muestra                                                                      */
/* ---------------------------------------------------------------------------------------- */
doc.addEventListener("click", (e) => {
  const b = e.target.closest("[data-cat-codigo]");
  if (!b) return;
  const caja = doc.getElementById(b.getAttribute("aria-controls"));
  const abrir = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", String(abrir));
  caja.hidden = !abrir;
});

/* ---------------------------------------------------------------------------------------- */
/* Dos armazones: el del catálogo y el de una herramienta                                       */
/* ---------------------------------------------------------------------------------------- */
/*
 * Las pantallas de ejemplo (#pantalla-…) se ven como las vería quien trabaja con ellas: su menú, su
 * miga y su buscador. Un atributo en .ob-app dice en cuál se está y el estilo esconde lo del otro.
 */
const app = $("[data-ob-app]");
const enHerramienta = () => app.dataset.catModo === "herramienta";
let ultimaDelCatalogo = "inicio";

let modoPedido = "catalogo";
function ponerModo(modo, animado) {
  if (modo === modoPedido && app.dataset.catModo === modo) return;
  modoPedido = modo;
  const nav = (m) => $(`.ob-lateral__nav[data-cat-solo="${m}"]`);
  const cambiar = () => {
    // Si mientras tanto se pidió otro, manda el último
    if (app.dataset.catModo === modoPedido) return;
    app.dataset.catModo = modoPedido;
    $(".ob-buscador").setAttribute("aria-label", enHerramienta() ? "Buscar pedido, cliente o pantalla (Ctrl K)" : "Buscar o ir a… (Ctrl K)");
    O.recolocar();
    if (!animado || quieto()) return;
    // Se mueve lo de adentro del enlace, no el enlace: el indicador mide su sitio mientras tanto
    $$(".ob-lateral__enlace", nav(modoPedido)).forEach((enlace, i) =>
      [...enlace.children].forEach((el) =>
        el.animate([{ opacity: 0, translate: "8px 0" }, { opacity: 1, translate: "0 0" }], { duration: 240, delay: Math.min(i, 10) * 26, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" })
      )
    );
  };
  // Un menú se retira hacia la izquierda y el otro llega, enlace por enlace, desde la derecha
  const sale = animado && !quieto() && nav(app.dataset.catModo);
  if (!sale) return cambiar();
  sale.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "-8px 0" }], { duration: 140, easing: "ease-in" }).finished.then(cambiar, cambiar);
}
/** El número al lado de una sección: cuántas cosas hay ahí. */
const ponerCuenta = (cual, n) => $$(`[data-cat-cuenta="${cual}"]`).forEach((x) => (x.textContent = n ? formatear(n, 0) : ""));
ponerCuenta("pedidos", D.pedidos.length);
doc.addEventListener("cat:pedidos", () => ponerCuenta("pedidos", D.pedidos.length));

let primeraVista = true;
doc.addEventListener("ob:vista", (e) => {
  const esPantalla = e.detail.id.startsWith("pantalla-");
  if (!esPantalla) ultimaDelCatalogo = e.detail.id;
  $("[data-cat-volver]").setAttribute("href", `#${ultimaDelCatalogo}`);
  ponerModo(esPantalla ? "herramienta" : "catalogo", !primeraVista);
  primeraVista = false;
});

/* ---------------------------------------------------------------------------------------- */
/* Con movimiento o sin él                                                                     */
/* ---------------------------------------------------------------------------------------- */
/*
 * El botón dice lo que va a pasar. Muchos Windows de oficina traen las animaciones apagadas para todo el
 * equipo: ahí el catálogo sale quieto, y el mismo botón las enciende solo para esta página.
 */
const enciende = matchMedia("(prefers-reduced-motion: reduce)");
function pintarMovimiento() {
  const texto = quieto() ? "Ver las animaciones" : "Reducir movimiento";
  $$("[data-cat-reducir]").forEach((b) => {
    if (b.dataset.obPista) b.dataset.obPista = texto;
    $(".ob-lateral__accion-texto", b)?.replaceChildren(texto);
  });
  $$("[data-cat-apagadas]").forEach((x) => (x.hidden = !(enciende.matches && quieto())));
}
doc.addEventListener("click", (e) => {
  if (!e.target.closest("[data-cat-reducir]")) return;
  raiz.dataset.movimiento = quieto() ? "pleno" : "reducido";
});
new MutationObserver(pintarMovimiento).observe(raiz, { attributes: true, attributeFilter: ["data-movimiento"] });
enciende.addEventListener("change", pintarMovimiento);
doc.addEventListener("ob:vista", pintarMovimiento);
pintarMovimiento();

/* ---------------------------------------------------------------------------------------- */
/* Acciones de muestra: guardar, exportar, avisar, confirmar                                   */
/* ---------------------------------------------------------------------------------------- */
async function exportar(boton, falla, cuantos = 48) {
  if (boton.disabled) return;
  let vivo = true;
  const p = O.proceso({
    titulo: `Exportando ${cuantos} pedidos`,
    desde: boton,
    pasos: ["Reunir los datos", "Armar el archivo", "Guardar"],
    alCancelar: () => (vivo = false)
  });
  await espera(900);
  if (!vivo) return;
  p.avanzar(`${cuantos} filas`);
  for (let i = 1; i <= 12 && vivo; i++) {
    p.valor(0.33 + (i / 12) * 0.4, `${Math.round((cuantos * i) / 12)} de ${cuantos}`);
    await espera(170);
    if (falla && i === 7) return p.error("Se cortó la conexión", { texto: "Reintentar", alPulsar: () => exportar(boton, false, cuantos) });
  }
  if (!vivo) return;
  p.avanzar();
  await espera(700);
  if (vivo) p.listo("Pedidos.xlsx está listo", { texto: "Abrir", alPulsar: () => O.aviso({ titulo: "Aquí se abriría el archivo" }) });
}
const AVISOS = {
  exito: () => O.aviso({ titulo: "Pedido PE-26014 guardado", tono: "exito" }),
  deshacer: () => O.aviso({ titulo: "Pedido PE-26015 anulado", accion: { texto: "Deshacer", alHacer: () => O.aviso({ titulo: "Sigue activo", tono: "exito" }) } }),
  error: () => O.aviso({ titulo: "No se guardó el pedido", descripcion: "Se cortó la conexión. Lo que escribiste sigue ahí.", tono: "error", accion: { texto: "Reintentar", alHacer: () => AVISOS.exito() } }),
  sinEnviar: (boton) =>
    O.aviso({ titulo: "No se envió el pedido", descripcion: "No hay conexión. Lo que escribiste sigue ahí.", tono: "error", accion: { texto: "Reintentar", alHacer: () => O.boton.guardar(boton, () => espera(1100)) } }),
  async progreso() {
    const a = O.aviso({ titulo: "Subiendo 3 documentos", tono: "cargando", progreso: 0 });
    for (let i = 1; i <= 10; i++) {
      await espera(180);
      a.actualizar({ progreso: i / 10 });
    }
    a.actualizar({ titulo: "Subieron los 3 documentos", tono: "exito", progreso: null });
  }
};
doc.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-cat-guardar], [data-cat-exportar], [data-cat-aviso], [data-cat-token], [data-cat-crear]");
  if (!t) return;
  if (t.matches("[data-cat-guardar]")) {
    const falla = t.dataset.catGuardar === "error";
    O.boton.guardar(t, () => espera(1500).then(() => falla && Promise.reject())).catch(() => AVISOS.sinEnviar(t));
  } else if (t.matches("[data-cat-exportar]")) exportar(t, t.dataset.catExportar === "error", Number(t.dataset.cuantos) || undefined);
  else if (t.matches("[data-cat-aviso]")) AVISOS[t.dataset.catAviso]();
  else if (t.matches("[data-cat-crear]")) setTimeout(() => O.aviso({ titulo: "Pedido PE-26062 creado", tono: "exito" }), 260);
  else if (t.matches("[data-cat-token]")) {
    await O.copiar(`var(${t.dataset.catToken})`);
    O.aviso({ titulo: `Copiado: var(${t.dataset.catToken})`, tono: "exito", duracion: 2200 });
  }
});

/* ---------------------------------------------------------------------------------------- */
/* Páginas de piezas: cada una abre demostrando lo que dice su primera línea                   */
/* ---------------------------------------------------------------------------------------- */
{
  const nuevo = (etiqueta, clase, html = "") => {
    const el = doc.createElement(etiqueta);
    el.className = clase;
    el.innerHTML = html;
    return el;
  };
  /** Corre una sola vez, cuando la pieza ya se ve casi entera. */
  const alVerse = (el, hacer) => {
    const ojo = new IntersectionObserver((v) => v.some((x) => x.isIntersecting) && (ojo.disconnect(), hacer()), { threshold: 0.7 });
    ojo.observe(el);
  };
  /** El pie de una escena: con qué probar lo de arriba. */
  const alPie = (escena, html) => {
    const pie = nuevo("div", "cat-prueba", html);
    escena.append(pie);
    return pie;
  };
  /** Un pie con un botón y lo que va a pasar al pulsarlo. */
  const conBoton = (pieza, texto, nota, alPulsar) => {
    const pie = alPie(pieza.closest(".cat-muestra__escena"), `<button type="button" class="ob-boton ob-boton--secundario ob-boton--sm">${texto}</button><span>${nota}</span>`);
    pie.firstChild.addEventListener("click", alPulsar);
    return pie.lastChild;
  };
  const PAGINAS = { botones, campos, elegir, estados, tarjetas };
  doc.addEventListener("ob:vista", (e) => {
    const { id, vista } = e.detail;
    const preparar = PAGINAS[id];
    if (!preparar) return;
    delete PAGINAS[id]; // solo la primera vez que se abre
    preparar(vista);
    rotular(vista);
  });

  /** data-cat-rotulo="28 px|En una barra": para qué es la pieza, escrito debajo. No sale en el código. */
  function rotular(vista) {
    $$("[data-cat-rotulo]", vista).forEach((el) => {
      const [que, para] = el.dataset.catRotulo.split("|");
      const caja = nuevo("div", "cat-rotulado");
      el.replaceWith(caja);
      caja.append(el, nuevo("p", "cat-rotulo", `<b>${que}</b><span>${para}</span>`));
    });
  }

  /* --- Botones ------------------------------------------------------------------------------ */
  const EN_TABLA = ["Reposo", "Encima", "Pulsado", "Foco", "Trabajando", "Listo", "Apagado"];
  const [, ENCIMA, PULSADO, FOCO, TRABAJANDO, LISTO, APAGADO] = EN_TABLA.keys();
  const VER = { [ENCIMA]: "encima", [PULSADO]: "pulsado", [FOCO]: "foco" };

  /**
   * De los cinco botones que se copian sale la tabla: cada fila es la misma tecla en sus siete estados.
   * La primera columna son los botones de verdad, y la banda se enciende en el estado en que van.
   */
  function tablaDeBotones(escena) {
    const vivos = $$(".ob-boton", escena);
    const cabeza = EN_TABLA.map((t) => `<th scope="col">${t}</th>`).join("");
    const caja = nuevo(
      "div",
      "cat-siete",
      `<span class="cat-siete__banda"></span><table aria-label="Las cinco variantes en sus siete estados"><thead><tr><td></td>${cabeza}</tr></thead><tbody></tbody></table>`
    );
    const [banda, tabla] = caja.children;
    const cabezas = $$("thead th", tabla);
    const teclas = vivos.map((b) => {
      const [nombre, para] = b.dataset.catRotulo.split("|");
      b.removeAttribute("data-cat-rotulo");
      const fila = nuevo("tr", "", `<th scope="row"><b>${nombre}</b><small>${para}</small></th>${"<td></td>".repeat(EN_TABLA.length)}`);
      tabla.tBodies[0].append(fila);
      return $$("td", fila).map((td, i) => {
        if (i) {
          const copia = nuevo("span", b.className, b.textContent);
          copia.setAttribute("aria-hidden", "true");
          copia.dataset.ver = "reposo";
          copia.dataset.textoCargando = b.dataset.textoCargando;
          copia.dataset.textoListo = b.dataset.textoListo;
          td.append(copia);
        } else td.append(b);
        return td.firstChild;
      });
    });
    escena.append(caja);

    const poner = (tecla, i) => {
      tecla.dataset.ver = VER[i] || "reposo";
      if (i === APAGADO) tecla.setAttribute("aria-disabled", "true");
      else tecla.removeAttribute("aria-disabled");
      const accion = i === TRABAJANDO ? "cargando" : i === LISTO ? "listo" : "reposo";
      if (accion !== (tecla.dataset.estado || "reposo")) O.boton.estado(tecla, accion);
    };
    const nombrar = (i) => cabezas.forEach((th, k) => th.toggleAttribute("data-aqui", k === i));
    const marcar = (i) => {
      nombrar(i);
      const apagada = !banda.hasAttribute("data-encendida");
      banda.toggleAttribute("data-encendida", i >= 0);
      if (i < 0) return;
      if (apagada) banda.style.transitionProperty = "opacity"; // aparece ahí, no viene de donde quedó
      banda.style.setProperty("--col", i);
      if (apagada) requestAnimationFrame(() => (banda.style.transitionProperty = ""));
    };
    /** La columna vuelve al reposo y su estado le llega de arriba abajo. */
    const repetir = (i) => {
      if (!i || quieto()) return;
      teclas.forEach((fila, f) => {
        poner(fila[i], 0);
        setTimeout(() => poner(fila[i], i), 180 + f * 40);
      });
    };

    /* En qué estado va el botón que se está usando. Si no hay ninguno, la columna que se está mirando */
    let debajo = null; // lo que tiene el cursor encima
    const leer = () => {
      const ocupado = vivos.find((b) => /cargando|listo/.test(b.dataset.estado));
      if (ocupado) return marcar(ocupado.dataset.estado === "listo" ? LISTO : TRABAJANDO);
      if (vivos.some((b) => b.matches(":active"))) return marcar(PULSADO);
      if (vivos.includes(debajo)) return marcar(ENCIMA);
      if (debajo) return marcar(debajo.cellIndex - 1);
      marcar(vivos.some((b) => b.matches(":focus-visible")) ? FOCO : -1);
    };
    // Con pointermove y no con :hover: al desplazar, la tabla pasa bajo un cursor quieto y eso no cuenta
    const mirar = (e) => {
      const sobre = e.target.closest("button, td, th");
      if (sobre === debajo) return;
      debajo = sobre;
      if (cabezas.includes(debajo)) repetir(debajo.cellIndex - 1);
      leer();
    };
    ["pointermove", "pointerdown"].forEach((t) => caja.addEventListener(t, mirar));
    caja.addEventListener("pointerleave", () => {
      debajo = null;
      leer();
    });
    ["pointerdown", "pointerup", "focusin", "focusout", "keydown", "keyup"].forEach((t) => caja.addEventListener(t, () => setTimeout(leer)));
    const ojo = new MutationObserver(leer);
    vivos.forEach((b) => ojo.observe(b, { attributeFilter: ["data-estado"] }));

    if (quieto()) return teclas.forEach((fila) => fila.forEach((tecla, i) => i && poner(tecla, i)));
    /* Al entrar son 35 teclas iguales. La banda las recorre y cada columna toma su estado a su paso */
    const [SALE, PASO, FUNDE] = [320, 105, 180];
    const viaje = PASO * (EN_TABLA.length - 1);
    const total = viaje + FUNDE * 2;
    const [primera, ultima] = ["0% 0", `${(EN_TABLA.length - 1) * 100}% 0`];
    const pasa = banda.animate(
      [
        { translate: primera, opacity: 0 },
        { translate: primera, opacity: 1, offset: FUNDE / total },
        { translate: ultima, opacity: 1, offset: 1 - FUNDE / total },
        { translate: ultima, opacity: 0 }
      ],
      { duration: total, delay: SALE - FUNDE }
    );
    // Los relojes echan a andar con ella: en un equipo lento la página tarda en pintarse y se irían antes
    pasa.ready.then(() => {
      const entra = (i) => SALE + (i - 0.5) * PASO; // ya cubre media columna
      teclas.forEach((fila, f) => fila.forEach((tecla, i) => i && setTimeout(() => poner(tecla, i), entra(i) + f * 24)));
      cabezas.forEach((_, i) => setTimeout(() => nombrar(i), entra(i)));
      setTimeout(leer, SALE + viaje + FUNDE);
    });
  }

  function botones(vista) {
    tablaDeBotones($('[data-escena~="siete"]', vista));

    // El que corre solo la primera vez que se ve, menos si alguien ya está ahí con el teclado
    const solo = $("[data-cat-solo]", vista);
    if (!quieto()) setTimeout(() => alVerse(solo, () => solo.closest(".cat-muestra").matches(":focus-within") || solo.click()), 1500);

    const [antes, hoy, despues] = $("[data-cat-dias]", vista).children;
    let dia = 0;
    const irA = (n) => {
      dia = n;
      hoy.textContent = n ? D.fechas.diaCorto(D.fechas.sumar(D.HOY, n)) : "Hoy";
    };
    antes.addEventListener("click", () => irA(dia - 1));
    hoy.addEventListener("click", () => irA(0));
    despues.addEventListener("click", () => irA(dia + 1));

    const [unidades, crear, falta] = ["bt-unidades", "bt-crear", "bt-falta"].map((id) => doc.getElementById(id));
    unidades.addEventListener("input", () => {
      crear.disabled = !Number(unidades.value);
      falta.hidden = !crear.disabled;
    });
    const nuevoPedido = $('[data-ob-atajo="N"]', vista);
    nuevoPedido.dataset.obAbrir = "bt-nuevo"; // la ventana es solo de esta página: no va en el código
    teclaCtrl(nuevoPedido.closest(".cat-muestra__escena"));
  }

  /** Una tecla Ctrl que se deja pulsada con el ratón: hace lo mismo que la del teclado. */
  function teclaCtrl(escena) {
    const ctrl = O.tecla("Ctrl");
    const key = ctrl === "Ctrl" ? "Control" : "Meta";
    const [tecla, , lista] = alPie(
      escena,
      `<button type="button" class="ob-boton ob-boton--secundario ob-boton--sm">${ctrl}</button><span>Déjala pulsada, aquí o en tu teclado, y cada control enseña la suya</span><button type="button" class="ob-boton ob-boton--fantasma ob-boton--sm">Ver la lista</button>`
    ).children;
    const pulsar = (tipo) => doc.dispatchEvent(new KeyboardEvent(tipo, { key }));
    tecla.addEventListener("pointerdown", () => pulsar("keydown"));
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => tecla.addEventListener(t, () => pulsar("keyup")));
    lista.addEventListener("click", O.atajos.lista);
  }

  /* --- Campos ------------------------------------------------------------------------------- */
  function campos(vista) {
    formulario($("form", vista));
    // Uno se queda como se ve mientras se escribe en él
    const conFoco = doc.getElementById("ce-foco");
    conFoco.dataset.ver = "foco";
    conFoco.value += "_";
    const suelta = () => ((conFoco.value = conFoco.value.replace(/_$/, "")), delete conFoco.dataset.ver);
    conFoco.closest(".cat-muestra__escena").addEventListener("focusin", suelta, { once: true }); // nunca dos focos a la vez

    const [buscar, cajas] = ["cb-buscar", "cn-cajas"].map((id) => doc.getElementById(id));
    const cuantos = $(".ob-entrada-caja__sufijo", buscar.parentElement);
    buscar.addEventListener("input", () => {
      const t = normalizar(buscar.value);
      cuantos.textContent = D.pedidos.filter((p) => normalizar(`${p.id} ${p.cliente} ${p.ciudad}`).includes(t)).length;
    });
    cajas.addEventListener("input", () => O.cifra("cn-unidades", cajas.value * 36));

    codigoDePrueba($("[data-ob-pin]", vista));
    const etiquetas = $("[data-ob-etiquetas]", vista);
    conBoton(etiquetas, "Agregar «urgente»", "Ya está puesta: mira cuál se enciende", () => {
      const entrada = $("input", etiquetas);
      entrada.value = "urgente,";
      entrada.dispatchEvent(new Event("input", { bubbles: true }));
    });
    filasConTotal($(".ob-lista--lineas", vista));
  }

  /** Al entrar se llena solo: el acento pasa de campo en campo y el último deja ver su error. */
  function formulario(form) {
    const [correo, valor, responsable] = ["fc-correo", "fc-valor", "fc-responsable"].map((id) => doc.getElementById(id));
    const guardado = $("footer > span", form);
    const revisar = () => O.campo.revisar(correo);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!O.campo.revisar(form)) return;
      await O.boton.guardar($("[type=submit]", form), () => espera(1100));
      guardado.textContent = "Guardada ahora mismo";
    });
    form.addEventListener("reset", () => setTimeout(() => (revisar(), (guardado.textContent = "Sin guardar"))));
    if (quieto()) return revisar();

    const campos = [responsable, valor, correo].map((el) => [el, el.value]);
    let sola = true; // hasta que alguien toque el formulario
    const terminar = () => {
      if (!sola) return;
      sola = false;
      campos.forEach(([el, texto]) => {
        el.value = texto;
        delete el.dataset.ver;
      });
      revisar();
    };
    campos.forEach(([el]) => (el.value = ""));
    ["pointerdown", "focusin", "keydown"].forEach((t) => form.addEventListener(t, terminar, { once: true, capture: true }));
    (async () => {
      await espera(420);
      for (const [el, texto] of campos) {
        if (!sola) return;
        el.dataset.ver = "foco";
        for (let i = 1; i <= texto.length && sola; i++) {
          el.value = texto.slice(0, i) + (i < texto.length ? "_" : ""); // el cursor de la casa va escribiendo
          await espera(260 / texto.length + 14);
        }
        await espera(130);
        delete el.dataset.ver;
      }
      terminar();
    })();
  }

  function codigoDePrueba(pin) {
    const BUENO = "482016";
    const campo = $("input", pin);
    const nota = doc.getElementById("cp-nota");
    const decir = (clase, texto) => ((nota.className = `ob-campo__${clase}`), (nota.textContent = texto));
    campo.addEventListener("input", () => decir("ayuda", "Vence en 10 minutos"));
    pin.addEventListener("ob:completo", async (e) => {
      const { valor } = e.detail;
      await espera(320);
      if (campo.value !== valor) return;
      O.pin.estado(pin, valor === BUENO ? "listo" : "error");
      if (valor === BUENO) decir("ayuda", "Código correcto");
      else decir("error", `No es ese. En esta muestra es ${BUENO}`);
    });
    conBoton(pin, `Pegar ${BUENO}`, "O escribe otro, para ver el error", async () => {
      campo.focus({ preventScroll: true });
      for (let i = quieto() ? BUENO.length : 1; i <= BUENO.length; i++) {
        campo.value = BUENO.slice(0, i);
        campo.dispatchEvent(new Event("input", { bubbles: true }));
        await espera(55);
      }
    });
    // A medio llenar se entiende: el cursor espera en la cuarta casilla
    const aMedias = () => {
      if (campo.value || doc.activeElement === campo) return;
      campo.value = BUENO.slice(0, 3);
      campo.dispatchEvent(new Event("input", { bubbles: true }));
      $$(".ob-codigo-pin__casilla", pin)[3].setAttribute("data-activa", "");
    };
    quieto() ? aMedias() : alMostrarse(pin, aMedias);
  }

  /** Escribir en una fila cambia el total; «Agregar fila» trae el siguiente pedido. */
  function filasConTotal(lista) {
    const total = $("output", lista);
    const barra = lista.previousElementSibling;
    const moneda = $("select", barra);
    const sumar = () => (total.textContent = `${moneda.value} ${formatear($$("input", lista).reduce((s, x) => s + (O.utilidades.leerNumero(x.value) || 0), 0))}`);
    lista.addEventListener("input", sumar);
    moneda.addEventListener("change", sumar);
    let cual = 2;
    barra.lastElementChild.addEventListener("click", () => {
      const p = D.pedidos[cual++ % D.pedidos.length];
      const fila = lista.firstElementChild.cloneNode(true);
      $("span", fila).textContent = `${p.cliente}, ${p.producto.toLowerCase()}`;
      $("input", fila).value = formatear(p.valor, 0);
      fila.classList.add("ob-entrar");
      lista.lastElementChild.before(fila);
      if ($$("input", lista).length > 3) lista.firstElementChild.remove();
      sumar();
    });
  }

  /* --- Elegir ------------------------------------------------------------------------------- */
  function elegir(vista) {
    cuantasSon($('[data-escena~="cuantas"]', vista));
    const varias = doc.getElementById("ev-responsables");
    varias.closest(".cat-muestra__escena").append(listaAbierta(varias));
    dosVistas($('[aria-label="Vista"]', vista));

    const todo = doc.getElementById("ec-todo");
    const avisos = $$('[name="aviso"]', vista);
    todo.addEventListener("change", () => avisos.forEach((a) => (a.checked = todo.checked)));
    avisos.forEach((a) =>
      a.addEventListener("change", () => {
        const n = avisos.filter((x) => x.checked).length;
        todo.checked = n === avisos.length;
        todo.indeterminate = n > 0 && n < avisos.length;
      })
    );

    const DICEN = [["Nadie puede pedir", "Entran apenas llegan"], ["Las existencias se pueden mover", "Nadie más mueve existencias"]];
    $$('[role="switch"]', vista).forEach((x, i) => x.addEventListener("change", () => ($(".ob-lista__subtitulo", x.closest("label")).textContent = DICEN[i][Number(x.checked)])));

    const anticipo = doc.getElementById("ed-anticipo");
    const reparto = $(".ob-campo__ayuda", anticipo.closest(".ob-campo"));
    anticipo.addEventListener("input", () => {
      const ahora = (12480 * anticipo.value) / 100;
      reparto.textContent = `USD ${formatear(ahora, 0)} ahora y USD ${formatear(12480 - ahora, 0)} al entregar`;
    });
  }

  /** La lista de un selector, abierta y quieta debajo de él. estampa() la deja sin uso: tocarla abre la de verdad. */
  function listaAbierta(select) {
    const conBusqueda = select.dataset.obSelector === "buscar";
    const disparador = $(".ob-selector__disparador", select.parentElement);
    if (!disparador.id) disparador.id = conBusqueda ? "elegir-buscando" : "elegir-de-lista";
    const buscar = conBusqueda ? `<div class="ob-lista-flotante__buscar">${ic("buscar", 14)}<input type="text" placeholder="${select.dataset.marcadorBusqueda || "Buscar"}"></div>` : "";
    const filas = [...select.options].map((o, i) => {
      const meta = o.dataset.meta ? `<span class="ob-opcion__meta">${o.dataset.meta}</span>` : "";
      return `<div class="ob-opcion" data-id="${o.text}" aria-selected="${o.selected}"${i ? "" : " data-activo"}${o.disabled ? ' aria-disabled="true"' : ""}><span class="ob-opcion__texto">${o.text}</span>${meta}<span class="ob-opcion__marca">${ic("check", 14)}</span></div>`;
    });
    const lista = nuevo("div", "cat-estampa cat-estampa--lista", `<div class="ob-lista-flotante" data-estatico>${buscar}<div class="ob-lista-flotante__opciones">${filas.join("")}</div></div>`);
    lista.dataset.catEstampa = "";
    lista.dataset.toca = "#" + disparador.id;
    // Lo que se elige en la de verdad se ve también en la quieta
    const caja = $(".ob-lista-flotante__opciones", lista);
    select.addEventListener("change", () => {
      [...select.options].forEach((o, i) => {
        caja.children[i].setAttribute("aria-selected", o.selected);
        if (!select.multiple) caja.children[i].toggleAttribute("data-activo", o.selected);
      });
      const elegida = caja.children[select.selectedIndex];
      if (elegida) caja.scrollTop += elegida.getBoundingClientRect().bottom - caja.getBoundingClientRect().bottom + 4;
    });
    return lista;
  }

  /** Las palabras que están en las dos piezas vuelan de una a otra; las cajas se abren debajo de ellas. */
  function volar(desde, hacia, cambiar) {
    if (quieto()) return cambiar();
    $$(".cat-palabra").forEach((v) => v.remove()); // pedir otra a mitad de vuelo empieza de nuevo
    const palabra = (el) => $(".ob-opcion__texto", el) || el;
    const sitio = (el) => {
      const r = doc.createRange();
      r.selectNodeContents(el);
      return r.getBoundingClientRect();
    };
    const campoDe = (pieza) => $(".ob-segmentado, .ob-selector__disparador", pieza);
    const filasDe = (pieza) => $(".ob-lista-flotante__opciones", pieza);
    const tiempo = { duration: O.movimiento.tiempo("--t-morfo", 480), easing: estilo(raiz, "--curva-morfo"), fill: "backwards" };
    const antes = new Map($$("[data-id]", desde).map((el) => [el.dataset.id, sitio(palabra(el))]));
    const ancho = campoDe(desde).offsetWidth;
    const tenia = filasDe(desde)?.getBoundingClientRect().top;
    cambiar();

    const lista = $(".ob-lista-flotante", hacia);
    // La búsqueda, los números y el valor del campo esperan a que las palabras les dejen el sitio
    const tarde = [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }];
    $$(`.ob-lista-flotante__buscar, .ob-opcion__meta${tenia ? "" : ", .ob-selector__valor"}`, hacia).forEach((el) => el.animate(tarde, tiempo.duration));
    if (lista && tenia) {
      // De lista a lista solo se abre o se cierra el sitio de la búsqueda: las filas se corren enteras
      const filas = filasDe(hacia);
      const corren = filas.animate([{ transform: `translateY(${tenia - filas.getBoundingClientRect().top}px)` }, { transform: "none" }], tiempo);
      if (filas.scrollTop) return;
      filas.style.overflow = "visible"; // la que ya no cabe se ve salir por el borde
      corren.onfinish = () => (filas.style.overflow = "");
      return;
    }
    const crece = campoDe(hacia).offsetWidth - ancho;
    if (crece > 0) campoDe(hacia).animate([{ clipPath: `inset(0 ${crece}px 0 0 round 9px)` }, { clipPath: "inset(0 round 9px)" }], tiempo);
    lista?.animate([{ clipPath: "inset(0 0 100% 0 round 10px)" }, { clipPath: "inset(-10px -30px -60px round 10px)" }], tiempo);

    const fondo = lista ? lista.getBoundingClientRect().bottom : Infinity;
    const nuevas = $$("[data-id]", hacia).map((el) => [palabra(el), antes.get(el.dataset.id), sitio(palabra(el))]).filter(([, , a]) => a.bottom < fondo);
    nuevas.forEach(([el, de, a], i) => {
      if (!de) return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 160 + i * 34, fill: "backwards" });
      const vuelo = nuevo("span", "cat-palabra", el.textContent);
      vuelo.style.cssText = `left:${a.left}px;top:${a.top}px`;
      doc.body.append(vuelo);
      el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: tiempo.duration });
      const fin = () => vuelo.remove();
      vuelo.animate([{ transform: `translate(${de.left - a.left}px, ${de.top - a.top}px)` }, { transform: "none" }], tiempo).finished.then(fin, fin);
    });
  }

  /** Tres clientes, seis o diez: la pieza cambia, y las opciones que ya estaban viajan de una a otra. */
  function cuantasSon(escena) {
    const REGLAS = [
      ["De 2 a 4", "A la vista", "Se comparan sin abrir nada"],
      ["De 5 a 8", "En una lista", "Ocupa una línea hasta que se abre"],
      ["9 o más", "Con búsqueda", "Se escribe y quedan pocas"]
    ];
    const reglas = nuevo("div", "cat-cuantas__reglas ob-lista");
    const lugar = nuevo("div", "cat-cuantas__lugar");
    const piezas = [...escena.children].map((pieza) => {
      const caja = nuevo("div", "cat-cuantas__pieza", '<span class="ob-etiqueta">Cliente</span>');
      const select = $("select", pieza);
      caja.append(pieza);
      if (select) caja.append(listaAbierta(select));
      else $$(".ob-segmentado__opcion", pieza).forEach((o) => (o.dataset.id = o.textContent));
      caja.hidden = true;
      lugar.append(caja);
      return caja;
    });
    const botones = REGLAS.map(([cuantas, como, porque]) => {
      const b = nuevo("button", "ob-lista__elemento", `<span class="cat-cuantas__cuantas">${cuantas}</span><span class="ob-lista__cuerpo"><span class="ob-lista__titulo">${como}</span><span class="ob-lista__subtitulo">${porque}</span></span>`);
      b.type = "button";
      return b;
    });
    reglas.append(...botones);
    escena.append(reglas, lugar);

    let actual = -1;
    const ver = (i) => {
      if (i === actual) return;
      const cambiar = () => {
        piezas.forEach((p, k) => (p.hidden = k !== i));
        O.recolocar(); // la tecla del segmentado no se puede medir mientras está escondida
      };
      if (actual < 0) cambiar();
      else volar(piezas[actual], piezas[i], cambiar);
      actual = i;
      botones.forEach((b, k) => b.setAttribute("aria-current", k === i));
    };
    // La respuesta no cambia porque cambie la pieza
    escena.addEventListener("ob:cambio", (e) => {
      const cliente = e.detail.valor;
      piezas.forEach((p) => {
        const select = $("select", p);
        if (!select) return O.segmentado.elegir($(".ob-segmentado", p), cliente);
        if (select.value === cliente || ![...select.options].some((o) => o.value === cliente && !o.disabled)) return;
        select.value = cliente;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
    });
    let sola = !quieto(); // hasta que alguien toque la muestra
    ["pointerdown", "focusin"].forEach((t) => escena.addEventListener(t, () => (sola = false), { once: true }));
    botones.forEach((b, i) => b.addEventListener("click", () => ver(i)));
    ver(sola ? 0 : 2);
    if (sola) [1000, 2100].forEach((t, i) => setTimeout(() => sola && ver(i + 1), t));
  }

  /** Tres pedidos en filas o en columnas: son los mismos, así que viajan. */
  function dosVistas(segmento) {
    const fichas = D.pedidos.slice(0, 3).map((p) => `<div data-id="${p.id}"><b>${p.cliente}</b><span>${formatear(p.cantidad, 0)} u</span></div>`).join("");
    const vistas = nuevo("div", "cat-dos-vistas", `<div class="cat-dos-vistas__tabla">${fichas}</div><div class="cat-dos-vistas__tablero" hidden>${fichas}</div>`);
    const [tabla, tablero] = vistas.children;
    segmento.after(vistas);
    segmento.addEventListener("ob:cambio", (e) => {
      const [desde, hacia] = e.detail.valor === "tablero" ? [tabla, tablero] : [tablero, tabla];
      O.movimiento.mudar(desde, hacia, () => {
        desde.hidden = true;
        hacia.hidden = false;
      });
    });
  }

  /* --- Estados ------------------------------------------------------------------------------ */
  const ORDEN = ["pendiente", "en-proceso", "en-curso", "completado", "vencido", "anulado"];
  const NOMBRE = Object.fromEntries(D.ESTADOS);

  function estados(vista) {
    seisEstados($('[data-escena~="seis"]', vista));
    deCerca(doc.getElementById("es-pedido"));
    conCaja($(".ob-lista--lineas", vista));
    fichasVivas($(".ob-ficha", vista).parentElement);
  }

  /** Primero la forma y después el color: seis guiones, de cada uno se levanta un estado y al final se encienden. */
  function seisEstados(escena) {
    const lista = $$(".ob-estado", escena);
    const rejilla = nuevo("div", "cat-seis");
    lista.forEach((el, i) => {
      const casilla = nuevo("div", "", `<p>${el.dataset.catRotulo}</p>`);
      el.removeAttribute("data-cat-rotulo");
      el.style.setProperty("--i", i);
      casilla.prepend(el);
      rejilla.append(casilla);
    });
    escena.append(rejilla);
    const pie = alPie(escena, '<label class="ob-control ob-texto-1"><span class="ob-interruptor"><input type="checkbox"></span>Sin color</label><span>Así se ven impresos en blanco y negro</span>');
    const sinColor = $("input", pie);
    const poner = (si) => {
      sinColor.checked = si;
      escena.toggleAttribute("data-sin-color", si);
    };
    let sola = !quieto(); // la entrada manda hasta que alguien toque el interruptor
    sinColor.addEventListener("change", () => {
      sola = false;
      poner(sinColor.checked);
    });
    if (!sola) return;
    poner(true);
    lista.forEach((el, i) => {
      const id = el.dataset.estado;
      el.dataset.estado = "en-curso";
      setTimeout(() => O.estado(el, id, NOMBRE[id]), 420 + i * 110);
    });
    setTimeout(() => sola && poner(false), 420 + lista.length * 110 + 850);
  }

  /** El mismo estado a tres veces su tamaño, para ver por dónde pasa. */
  function deCerca(el) {
    const escena = el.parentElement;
    const grande = el.cloneNode(true);
    grande.removeAttribute("id");
    grande.setAttribute("aria-hidden", "true");
    grande.classList.add("cat-de-cerca");
    const fila = nuevo("div", "ob-lista ob-lista--tarjetas", '<div class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">PE-26014 · Altamira</p></div><div class="ob-lista__fin"></div></div>');
    escena.prepend(grande, fila);
    $(".ob-lista__fin", fila).append(el);
    const siguiente = () => ORDEN[(ORDEN.indexOf(el.dataset.estado) + 1) % ORDEN.length];
    const cambiar = () => {
      const id = siguiente();
      [grande, el].forEach((x) => O.estado(x, id, NOMBRE[id]));
      decir();
    };
    const sigue = conBoton(el, "Cambiar", "", cambiar);
    const decir = () => (sigue.textContent = `Sigue «${NOMBRE[siguiente()]}»`);
    decir();
    // Una vez solo, si nadie lo ha cambiado antes
    const primero = el.dataset.estado;
    if (!quieto()) setTimeout(() => alVerse(escena, () => setTimeout(() => el.dataset.estado === primero && cambiar(), 500)), 2600);
  }

  function conCaja(lista) {
    const pie = alPie(
      lista.parentElement,
      '<div class="ob-segmentado ob-segmentado--sm" role="radiogroup" aria-label="Estados" data-ob-segmentado><button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="true" data-valor="sin">Sin caja</button><button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="false" data-valor="con">Con caja</button></div><span>La caja, solo en una cabecera</span>'
    );
    pie.addEventListener("ob:cambio", (e) => {
      const con = e.detail.valor === "con";
      $$(".ob-estado", lista).forEach((el, i) => setTimeout(() => el.classList.toggle("ob-estado--caja", con), quieto() ? 0 : i * 45));
    });
  }

  /** Las fichas filtran de verdad los pedidos de diciembre: al quitar una, la cuenta rueda. */
  function fichasVivas(caja) {
    const escena = caja.parentElement;
    const todas = $$(".ob-ficha", caja);
    const pasa = [(p) => p.cliente === "Altamira", (p) => ["en-curso", "en-proceso", "pendiente"].includes(p.estado)];
    const cuantos = () => D.pedidos.filter((p) => todas.every((f, i) => !f.isConnected || pasa[i](p))).length;
    const cuenta = nuevo("div", "ob-cifra__valor", `<span class="ob-cifra__numero" data-ob-cifra="${cuantos()}">${cuantos()}</span><span class="ob-cifra__unidad">de ${D.pedidos.length} pedidos</span>`);
    caja.after(cuenta);
    const pie = alPie(escena, '<span>Quítalas y mira cuántos quedan</span><button type="button" class="ob-boton ob-boton--fantasma ob-boton--sm" hidden>Volver a ponerlas</button>');
    const volver = pie.lastChild;
    const contar = () => {
      O.cifra(cuenta.firstChild, cuantos());
      volver.hidden = todas.every((f) => f.isConnected);
    };
    caja.addEventListener("click", async (e) => {
      const ficha = e.target.closest(".ob-ficha__cerrar")?.closest(".ob-ficha");
      if (!ficha) return;
      const conFoco = ficha.contains(doc.activeElement);
      ficha.dataset.estado = "saliendo";
      await espera(quieto() ? 0 : 130);
      O.movimiento.deslizar(todas.filter((f) => f !== ficha && f.isConnected), () => ficha.remove());
      delete ficha.dataset.estado;
      contar();
      if (conFoco) ($(".ob-ficha__cerrar", caja) || volver).focus({ preventScroll: true });
    });
    volver.addEventListener("click", () => {
      caja.append(...todas);
      todas.forEach((f) => (f.dataset.estado = "entrando"));
      contar();
      $(".ob-ficha__cerrar", caja).focus({ preventScroll: true });
    });
  }

  /* --- Tarjetas ----------------------------------------------------------------------------- */
  function tarjetas(vista) {
    $$("[data-ob-abrir]", vista).forEach((t) => t.addEventListener("click", () => doc.getElementById(t.dataset.obAbrir) || vista.append(informe(t.dataset.obAbrir)), { once: true }));
    enCurso($(".ob-tarjeta__pie", vista));
    const lista = $("button.ob-lista__elemento", vista).parentElement;
    lista.addEventListener("click", (e) => {
      const elegida = e.target.closest(".ob-lista__elemento");
      if (elegida) [...lista.children].forEach((f) => f.setAttribute("aria-current", f === elegida));
    });
  }

  /** La ventana en que se convierte cada tarjeta que se abre. Se arma al pedirla, con los pedidos de verdad. */
  function informe(id) {
    const { fechas, pedidos, HOY } = D;
    const { total, abiertos, porEstado, porCobrar } = D.resumen();
    const barras = (nombre, datos, mas) =>
      `<div class="ob-grafica" data-ob-grafica="barras" data-valores="${datos.map(([, v]) => v)}" data-etiquetas="${datos.map(([t]) => t)}" role="img" aria-label="${nombre}: ${datos.map((d) => d.join(" ")).join(", ")}" ${mas}></div>`;
    const [titulo, nota, cuerpo] = {
      "informe-pedidos"() {
        const semanas = D.porSemana().slice(-9);
        const esta = semanas.findIndex((s) => s.semana === fechas.semanaDe(HOY));
        return ["Pedidos por semana", `${total} en diciembre. ${abiertos} siguen abiertos.`, barras("Pedidos por semana", semanas.map((s) => [s.semana, s.n]), `data-unidad="pedidos" data-resaltar="${esta}" style="height: 200px"`)];
      },
      "informe-tiempo"() {
        const filas = pedidos.filter((p) => p.estado === "vencido").map(
          (p) =>
            `<div class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">${p.cliente}</p><p class="ob-lista__subtitulo">${p.id}, se esperaba el ${fechas.diaCorto(p.fecha)}</p></div>` +
            `<div class="ob-lista__fin">${estado("vencido", `Hace ${fechas.diasEntre(p.fecha, HOY)} días`)}</div></div>`
        );
        const bien = porEstado.completado.n;
        return ["Las que no llegaron", `${bien} de ${bien + porEstado.vencido.n} entregas llegaron a tiempo.`, `<div class="ob-lista ob-lista--lineas">${filas.join("")}</div>`];
      },
      "informe-cobrar"() {
        const deben = D.cuenta(pedidos.filter((p) => p.estado === "completado" && !p.pagado), "cliente").sort((a, b) => b.valor - a.valor);
        const grafica = barras("Por cobrar en dólares", deben.map((c) => [c.nombre, c.valor]), 'data-horizontal data-prefijo="USD" data-dato="todos" style="height: 216px"');
        return ["Quién debe", `USD ${formatear(porCobrar.valor, 0)} entre ${porCobrar.clientes} clientes.`, grafica];
      }
    }[id]();
    const ventana = nuevo(
      "div",
      "ob-dialogo",
      `<div class="ob-dialogo__encabezado"><h2 class="ob-dialogo__titulo">${titulo}</h2><p class="ob-dialogo__descripcion">${nota}</p></div><div class="ob-dialogo__cuerpo">${cuerpo}</div>` +
        '<div class="ob-dialogo__pie"><div class="ob-dialogo__pie-acciones"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar data-ob-foco-inicial>Cerrar</button></div></div>'
    );
    ventana.id = id;
    ventana.hidden = true;
    return ventana;
  }

  /** «Ver los 6» trae los que faltan a la misma tarjeta. */
  function enCurso(pie) {
    const lista = $(".ob-lista", pie.parentElement);
    const meta = $(".ob-tarjeta__meta", pie.parentElement);
    const boton = $("button", pie);
    const van = D.pedidos.filter((p) => p.estado === "en-curso").sort((a, b) => a.fecha.localeCompare(b.fecha));
    const resto = van.slice(3).map((p) => {
      const fila = lista.firstElementChild.cloneNode(true);
      fila.classList.add("ob-entrar");
      $(".ob-lista__titulo", fila).textContent = p.cliente;
      $(".ob-lista__subtitulo", fila).textContent = `${p.ciudad} · ${formatear(p.cantidad, 0)} u`;
      const como = $(".ob-estado", fila);
      como.removeAttribute("data-vivo");
      como.lastChild.data = D.fechas.diasEntre(D.HOY, p.fecha) === 1 ? "Mañana" : `El ${D.fechas.diaCorto(p.fecha)}`;
      return fila;
    });
    boton.addEventListener("click", () => {
      const abrir = !resto[0].isConnected;
      if (abrir) lista.append(...resto);
      else resto.forEach((f) => f.remove());
      meta.textContent = `${lista.children.length} de ${van.length}`;
      boton.textContent = abrir ? "Ver menos" : `Ver los ${van.length}`;
    });
  }
}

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

/* ---------------------------------------------------------------------------------------- */
/* Taller de marca                                                                             */
/* ---------------------------------------------------------------------------------------- */
/** La misma pantalla en un tema: todo lo que cambia con la marca, y nada más. */
const KIT = (tema) => {
  const semanas = D.porSemana().slice(-8);
  const [abierto, listo] = ["PE-26014", "PE-26016"].map((id) => D.pedidos.find((p) => p.id === id));
  const fila = (p, sub, actual) =>
    `<a class="ob-lista__elemento" href="#taller"${actual ? ' aria-current="true"' : ""}><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">${p.id} · ${p.cliente}</p><p class="ob-lista__subtitulo">${sub}</p></div><div class="ob-lista__fin">${estado(p.estado, p.estadoTexto)}</div></a>`;
  return `
  <section class="cat-tema" data-theme="${tema}" aria-label="Tema ${tema}">
    <div class="cat-tema__cabeza"><p class="ob-t-titulo">Pedidos<span class="ob-cursor"></span></p><span class="ob-texto-3">${tema === "oscuro" ? "Oscuro" : "Claro"}</span></div>
    <div class="cat-fila"><button type="button" class="ob-boton ob-boton--primario">Guardar</button><button type="button" class="ob-boton ob-boton--secundario">Cancelar</button>
      <label class="ob-control"><span class="ob-interruptor"><input type="checkbox" role="switch" checked aria-label="Avisos"><span class="ob-interruptor__pulgar"></span></span></label><label class="ob-control"><span class="ob-casilla"><input type="checkbox" checked aria-label="Elegido"></span></label></div>
    <div class="ob-tarjeta"><header class="ob-tarjeta__encabezado"><h3 class="ob-tarjeta__titulo">Entregas por semana</h3><span class="ob-tarjeta__meta">Las últimas 8</span></header><div class="ob-tarjeta__cuerpo"><div class="ob-grafica" data-ob-grafica="barras" data-valores="${semanas.map((s) => s.n)}" data-etiquetas="${semanas.map((s) => s.semana)}" data-dato="ultimo" role="img" aria-label="Entregas de las últimas ocho semanas"></div></div></div>
    <div class="ob-lista">${fila(abierto, "Entrega 23 dic", true)}${fila(listo, '<span class="ob-enlace">Ver la factura</span>')}</div>
  </section>`;
};
// Cada pareja se enseña con la forma de lo que es: [nombre, delante, detrás, mínimo, forma]
const PARES = [
  ["Texto del botón principal", "--sobre-acento", "--acento-relleno-alto", 4.5, "texto"],
  ["Enlace sobre tarjeta", "--acento-texto", "--sup-1", 4.5, "enlace"],
  ["Texto principal", "--texto-1", "--lienzo", 4.5, "texto"],
  ["Texto de apoyo", "--texto-3", "--sup-1", 4.5, "texto"],
  ["Anillo de foco", "--acento-fuerte", "--lienzo", 3, "anillo"],
  ["El guion que marca dónde estás", "--cursor", "--lienzo", 3, "guion"],
  ["Barras de una gráfica", "--grafica-barra", "--sup-1", 3, "barra"]
];
const TONOS_DE_MARCA = [...new Set(PARES.flatMap(([, a, b]) => [a, b]))];
/**
 * Tiñe una pantalla de una marca. Con `de` (de dónde sale), el color viaja hasta su botón principal y al
 * llegar la viste entera. `cual` se pregunta al llegar: si mientras tanto se eligió otra, gana la última.
 */
function tenir(pantalla, cual, de, retraso = 0) {
  const vestir = () => aplicarMarca({ ...cual(), propia: true }, pantalla);
  const boton = $(".ob-boton--primario", pantalla);
  const a = de && boton.getBoundingClientRect();
  if (!a || a.bottom < 0 || a.top > window.innerHeight) return vestir();
  const radio = (parseFloat(getComputedStyle(boton).borderTopLeftRadius) * a.width) / boton.offsetWidth; // la plantilla va en pequeño
  const llega = tonosEn(pantalla.dataset.theme || O.tema.actual(), ["--acento-relleno"], cual())["--acento-relleno"];
  O.movimiento.viajar(de, a, { cara: cual().color, llega: Color.aHex(llega), radio, retraso, duracion: 420 }).then(vestir);
}
function taller(caja) {
  const parte = (n) => $(`[data-taller-${n}]`, caja);
  const [temas, texto, selector, aviso, tono, croma, radio, marcas] = ["temas", "color", "selector", "aviso", "tono", "croma", "radio", "marcas"].map(parte);
  temas.innerHTML = TEMAS.map(KIT).join("");
  const kits = [...temas.children];
  marcas.innerHTML = MARCAS.map(punto).join("");
  const contrastes = parte("contrastes");
  contrastes.innerHTML =
    '<div class="cat-contraste"><span></span><span>Oscuro</span><span>Claro</span></div>' +
    PARES.map(([n, , , , forma]) => `<div class="cat-contraste"><span>${n}</span>${`<span><i data-forma="${forma}">${/texto|enlace/.test(forma) ? "Aa" : ""}</i><b></b></span>`.repeat(2)}</div>`).join("");
  const celdas = $$(".cat-contraste > span:has(> b)", contrastes);
  let m = { ...marcaActual };
  let apagados = !quieto(); // al entrar los dos temas esperan sin color

  // obsidiana-permitir: un gris con algo de tono, para que nada salga rosado mientras espera
  const cual = () => (apagados ? { ...m, color: "#7c8798" } : m);
  let midiendo = false; // los contrastes se empiezan a medir al llegar a ellos
  const medir = () => {
    const tonos = TEMAS.map((t) => tonosEn(t, TONOS_DE_MARCA, m));
    celdas.forEach((celda, i) => {
      const [, a, b, min] = PARES[i >> 1];
      const t = tonos[i % 2];
      const v = Color.contraste(t[a], t[b]);
      const muestra = celda.firstChild;
      muestra.style.setProperty("--delante", Color.aHex(Color.sobre(t[a], t[b])));
      muestra.style.setProperty("--detras", Color.aHex(t[b]));
      celda.lastChild.textContent = formatear(v, 1);
      celda.toggleAttribute("data-falla", v < min);
    });
  };
  const pintar = (de) => {
    kits.forEach((kit, i) => tenir(kit, cual, de, i * 70));
    if (midiendo) medir();
    caja.style.setProperty("--h", tono.value);
    const lineas = [`  <span class="a">--marca</span>: <span class="v">${m.color}</span>;`];
    if (Number(tono.value) !== 264 || Number(croma.value) !== 14) lineas.push(`  <span class="a">--neutro-h</span>: <span class="v">${tono.value}</span>;`, `  <span class="a">--neutro-c</span>: <span class="v">${(croma.value / 1000).toFixed(3)}</span>;`);
    if (Number(radio.value) !== 100) Object.entries(RADIOS).forEach(([k, v]) => lineas.push(`  <span class="a">--r-${k}</span>: <span class="v">${Math.round((v * radio.value) / 100)}px</span>;`));
    parte("salida").innerHTML = `<span class="t">[data-marca="cliente"]</span> {\n${lineas.join("\n")}\n}`;
    $$("[data-marca-id]", marcas).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.marcaId === m.id)));
  };
  const elegir = (color, extra = {}, de) => {
    const rgb = Color.leer(color.startsWith("#") ? color : `#${color}`);
    if (!rgb) {
      texto.setAttribute("aria-invalid", "true");
      aviso.textContent = "Escríbelo así: #4884ba";
      return;
    }
    texto.removeAttribute("aria-invalid");
    const hex = Color.aHex(rgb);
    const [, c] = Color.aOklch(rgb);
    aviso.textContent = c < 0.03 ? "Casi gris: se verá menos, pero se lee." : "El de su logo. Escríbelo o pégalo.";
    m = { id: "propia", nombre: "Tu marca", color: hex, h: Number(tono.value), c: croma.value / 1000, radio: radio.value / 100, ...extra };
    selector.value = hex;
    if (doc.activeElement !== texto) texto.value = hex;
    pintar(de);
  };
  const poner = (el, v) => ((el.value = v), el.dispatchEvent(new Event("input", { bubbles: true })));
  let callado = false;
  const deCasa = (x, de) => {
    callado = true;
    poner(tono, x.h ?? 264);
    poner(croma, Math.round((x.c ?? 0.014) * 1000));
    poner(radio, Math.round((x.radio ?? 1) * 100));
    callado = false;
    texto.value = x.color;
    elegir(x.color, { id: x.id, nombre: x.nombre }, de);
  };
  texto.addEventListener("input", () => elegir(texto.value.trim()));
  texto.addEventListener("blur", () => (texto.value = m.color));
  selector.addEventListener("input", () => ((texto.value = selector.value), elegir(selector.value)));
  [tono, croma, radio].forEach((d) => d.addEventListener("input", () => callado || elegir(m.color)));
  marcas.addEventListener("click", (e) => {
    const b = e.target.closest("[data-marca-id]");
    if (b) deCasa(MARCAS.find((x) => x.id === b.dataset.marcaId), b.getBoundingClientRect());
  });
  parte("aplicar").addEventListener("click", () => {
    O.tema.barrer(() => aplicarMarca(m));
    O.aviso({ titulo: `Todo el catálogo lleva ahora ${m.id === "propia" ? "tu marca" : m.nombre}`, accion: { texto: "Volver", alHacer: () => cambiarMarca(MARCAS[0]) } });
  });
  parte("reiniciar").addEventListener("click", () => (deCasa(MARCAS[0]), cambiarMarca(MARCAS[0])));
  deCasa(marcaActual.id === "propia" ? marcaActual : MARCAS.find((x) => x.id === marcaActual.id));
  alAcercarse(contrastes, () => ((midiendo = true), medir()));

  // Y el color de la marca llega a vestirlos
  if (apagados) setTimeout(() => ((apagados = false), pintar(selector.parentNode.getBoundingClientRect())), 520);
}

/* ---------------------------------------------------------------------------------------- */
/* Instalar: la plantilla y, al lado de cada código, lo que sale                               */
/* ---------------------------------------------------------------------------------------- */
const PRUEBAS = {
  aviso: () => O.aviso({ titulo: "Pedido guardado", tono: "exito" }),
  async proceso(boton) {
    let vivo = true;
    const p = O.proceso({ titulo: "Exportando 48 pedidos", desde: boton, pasos: ["Reunir los datos", "Armar el archivo"], alCancelar: () => (vivo = false) });
    await espera(1300);
    if (vivo) p.avanzar();
    await espera(1300);
    if (vivo) p.listo("Pedidos.xlsx", { texto: "Abrir", alPulsar: () => O.aviso({ titulo: "Aquí se abriría el archivo" }) });
  },
  async pregunta(boton) {
    const si = await O.confirmar({ titulo: "¿Eliminar el pedido?", textoConfirmar: "Eliminar pedido", peligro: true, desde: boton });
    if (si) O.aviso({ titulo: "Pedido eliminado" });
  }
};
function empezar(caja) {
  const parte = (n) => $(`[data-empezar-${n}]`, caja);
  const marcas = parte("marcas");
  const molde = $("template", parte("maqueta"));
  molde.replaceWith(molde.content.cloneNode(true));
  O.hidratarIconos(parte("maqueta"));
  const maqueta = $(".cat-maqueta__app", caja);
  marcas.innerHTML = MARCAS.map(punto).join("");
  let m = marcaActual;
  const poner = (nueva, de) => {
    m = nueva;
    parte("color").textContent = `--marca: ${m.color}`;
    $$("[data-marca-id]", marcas).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.marcaId === m.id)));
    tenir(maqueta, () => m, de);
  };
  // Aquí el color es solo de la plantilla: el catálogo se queda como estaba
  marcas.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-marca-id]");
    if (b) poner(MARCAS.find((x) => x.id === b.dataset.marcaId), b.getBoundingClientRect());
  });
  doc.addEventListener("cat:marca", (e) => poner(e.detail));
  const tema = () => $$(".ob-tema__opcion", maqueta).forEach((o) => o.setAttribute("aria-pressed", String(o.dataset.de === O.tema.actual())));
  doc.addEventListener("ob:tema", tema);
  tema();
  poner(m);
  estrenar(caja, 1500);
}
function instalar(vista) {
  const parte = (n) => $(`[data-instalar-${n}]`, vista);
  // La página aparece primero y la maqueta se arma un cuadro después, cuando ya se la está mirando
  const inicio = () => empezar($("[data-cat-empezar]", vista));
  if (quieto()) inicio();
  else requestAnimationFrame(() => setTimeout(inicio));
  const barra = $(".ob-subnav", vista);
  new IntersectionObserver(([v]) => barra.toggleAttribute("data-suelta", v.isIntersecting), { root: vista.closest(".ob-app__contenido") }).observe($(".ob-pagina__encabezado", vista));
  vista.addEventListener("click", (e) => {
    const b = e.target.closest("[data-instalar-prueba]");
    if (b) PRUEBAS[b.dataset.instalarPrueba](b);
  });
  alAcercarse(parte("celdas"), (caja) => {
    caja.addEventListener("ob:editar", (e) => {
      const { id, columna, numero } = e.detail;
      parte("dato").classList.add("ob-codigo");
      parte("dato").textContent = `{ id: "${id}", columna: "${columna}", numero: ${numero} }`;
    });
  });
  alAcercarse(parte("react"), () => {
    parte("filas").innerHTML = D.pedidos
      .slice(0, 5)
      .map((p) => `<tr data-fila data-id="${p.id}"><td>${p.cliente}</td><td data-alineacion="derecha" data-editable="numero">${formatear(p.valor, 0)}</td></tr>`)
      .join("");
  });
  // El agente trabaja delante de uno: cada paso se marca cuando termina
  const pasos = $$(".ob-registro__paso", parte("agente"));
  if (quieto()) return;
  pasos.forEach((p) => (p.dataset.estado = "pendiente"));
  alVer(parte("agente"), async () => {
    for (const p of pasos) {
      p.dataset.estado = "actual";
      await espera(620);
      p.dataset.estado = "hecho";
    }
  });
}
let instalada = false;
doc.addEventListener("ob:vista", ({ detail: { vista } }) => {
  if (instalada || vista.dataset.vista !== "instalar") return;
  instalada = true;
  instalar(vista);
});

/* ---------------------------------------------------------------------------------------- */
/* Fundamentos                                                                                 */
/* ---------------------------------------------------------------------------------------- */
/* --- Por partes: abrir una página larga cuesta lo mismo que abrir una corta ------------------------ */
/*
 * Lo que se ve al entrar se arma al entrar. Lo demás va en un <template> dentro de su caja y se arma
 * cuando está por verse o, si nadie baja, en los ratos libres, de a una parte. Mientras corre la
 * entrada no se arma nada: así no le quita cuadros.
 */
const ENTRADA = 1300; // ms que se le dejan a la página para llegar
const faltan = []; // partes sin armar, en orden
let armando = false;
let ultima = 0;
let porMirar = null;
const rato = window.requestIdleCallback || ((hacer) => setTimeout(hacer, 80));
function seguirArmando() {
  if (!(armando = faltan.length > 0)) return;
  const falta = ultima + ENTRADA - performance.now();
  if (falta > 0) setTimeout(seguirArmando, falta);
  else rato(() => (faltan[0]?.(), seguirArmando()));
}
doc.addEventListener("ob:imprimir", () => [...faltan].forEach((armar) => armar()));
/** Arma una parte de la página cuando le toca. Devuelve cómo armarla antes de tiempo. */
function alAcercarse(el, preparar) {
  const hoja = el.closest(".ob-app__contenido");
  const sitio = el.closest(".cat-probar") || el; // esa fila no se dibuja de lejos: lo de adentro todavía no tiene lugar
  const ojo = new IntersectionObserver((vistos) => vistos.some((v) => v.isIntersecting) && armar(), { root: hoja, rootMargin: "240px 0px" });
  const armar = () => {
    ojo.disconnect();
    if (!faltan.includes(armar)) return;
    faltan.splice(faltan.indexOf(armar), 1);
    const molde = $(":scope > template", el);
    if (molde) {
      molde.replaceWith(molde.content.cloneNode(true));
      O.hidratarIconos(el);
    }
    preparar(el);
    el.style.minHeight = ""; // solo guardaba el sitio
  };
  const mirar = () => ojo.observe(sitio);
  hoja.addEventListener("scroll", mirar, { once: true, passive: true });
  setTimeout(mirar, ENTRADA);
  faltan.push(armar);
  ultima = performance.now();
  if (!armando) seguirArmando();
  // En una pantalla alta puede estar ya a la vista: se mira una sola vez, cuando la página terminó de escribirse
  if (!porMirar) {
    porMirar = [];
    queueMicrotask(() => {
      const visibles = porMirar.filter(([s]) => s.getBoundingClientRect().top < window.innerHeight);
      porMirar = null;
      visibles.forEach(([, armarla]) => armarla());
    });
  }
  porMirar.push([sitio, armar]);
  return armar;
}
/** Hace algo la primera vez que se ve. Mientras tanto lleva data-espera, y su hoja decide qué esconde. */
function alVer(el, hacer) {
  if (quieto()) return;
  const ojo = new IntersectionObserver((vistos) => {
    if (!vistos.some((v) => v.isIntersecting)) return;
    ojo.disconnect();
    el.removeAttribute("data-espera");
    hacer?.();
  }, { threshold: 0.3 });
  el.setAttribute("data-espera", "");
  ojo.observe(el);
  doc.addEventListener("ob:imprimir", () => (ojo.disconnect(), el.removeAttribute("data-espera"))); // en el papel no falta nada
}
/** Marca una escena mientras se despliega por primera vez. Al terminar no queda ninguna animación puesta. */
function estrenar(el, ms) {
  if (quieto()) return;
  el.setAttribute("data-estrena", "");
  setTimeout(() => el.removeAttribute("data-estrena"), ms);
}

/** Un dato de CATALOGO.resumen() escrito donde se pide: <span data-cat-dato="aTiempo"></span>. */
function ponerDatos(caja) {
  const r = D.resumen();
  $$("[data-cat-dato]", caja).forEach((x) => (x.textContent = formatear(r[x.dataset.catDato], 0)));
}
/** Al pasar por una fila con data-mira, o al llegar a ella con el teclado, se enciende dónde se usa. */
function senalar(lista, encender) {
  const de = (e) => e.target.closest?.("[data-mira]");
  lista.addEventListener("pointerover", (e) => de(e) && encender(de(e).dataset.mira));
  lista.addEventListener("focusin", (e) => de(e)?.matches(":focus-visible") && encender(de(e).dataset.mira));
  lista.addEventListener("click", (e) => de(e) && encender(de(e).dataset.mira)); // con el dedo no hay «pasar por encima»
  ["pointerleave", "focusout"].forEach((t) => lista.addEventListener(t, () => encender(null)));
}
const marcarFila = (lista, mira) => $$("[data-mira]", lista).forEach((x) => x.toggleAttribute("data-mirada", x.dataset.mira === mira));

/* --- Color --------------------------------------------------------------------------------------- */
const TEMAS = ["oscuro", "claro"];
/** De qué color es cada token en un tema (y con otra marca), sin tocar los de la página: se lee en una caja aparte y escondida. */
function tonosEn(tema, tokens, marca) {
  const caja = doc.createElement("div");
  caja.hidden = true;
  caja.dataset.theme = tema;
  if (marca) aplicarMarca({ ...marca, propia: true }, caja);
  caja.style.forcedColorAdjust = "none"; // con contraste alto se sigue midiendo el color del sistema, no el de la pantalla
  caja.innerHTML = tokens.map((t) => `<i style="color: var(${t})"></i>`).join("");
  doc.body.append(caja);
  const tonos = Object.fromEntries([...caja.children].map((x, i) => [tokens[i], Color.leer(getComputedStyle(x).color)]));
  caja.remove();
  return tonos;
}
let porMedir = null; // lo que se vuelve a leer al cambiar de tema o de marca
function pintarColores(vista) {
  if (porMedir) return porMedir.forEach((medir) => medir());
  porMedir = [];
  ponerDatos(vista);
  const parte = (preparar) => (caja) => {
    const medir = preparar(caja);
    medir();
    porMedir.push(medir);
  };
  const caja = (n) => $(`[data-cat-${n}]`, vista);
  parte(planos)(caja("planos"));
  alAcercarse(caja("contrastes"), parte((c) => () => medirContrastes(c, 4.5)));
  alAcercarse(caja("tonos"), parte(tonosDelAcento));
  alAcercarse(caja("estados"), parte(coloresDeEstado));
  alAcercarse(caja("series"), parte(coloresDeGrafica));
}
/** Los cinco planos: se levantan uno sobre otro y dicen cuánta luz lleva cada uno. */
function planos(caja) {
  const escalones = $$(".cat-escalon", caja);
  const tokens = escalones.map((b) => b.dataset.catToken);
  O.graficas.sparkline($("[data-cat-linea]", caja), { valores: D.porSemana().map((s) => s.n) });
  estrenar(caja, 1400);
  return () => {
    const tonos = tonosEn(O.tema.actual(), tokens);
    escalones.forEach((b) => ($("small", b).textContent = `luz ${Math.round(Color.aOklch(tonos[b.dataset.catToken])[0] * 100)} %`));
  };
}
/** El contraste de cada fila sobre una tarjeta, en los dos temas. Lo que no llega al mínimo sale en rojo. */
function medirContrastes(caja, minimo) {
  const filas = $$("button[data-cat-token]", caja);
  const temas = TEMAS.map((t) => tonosEn(t, ["--sup-1", ...filas.map((f) => f.dataset.catToken)]));
  filas.forEach((f) => {
    const cifras = temas.map((t) => Color.contraste(t[f.dataset.catToken], t["--sup-1"]));
    $("[data-cifras]", f).innerHTML = cifras.map((v) => `<i${v < minimo && !f.hasAttribute("data-adorno") ? " data-falla" : ""}>${formatear(v, 1)}</i>`).join("");
  });
}
/** El acento: todos los tonos salen del primero, al verlos y cada vez que cambia la marca. */
function tonosDelAcento(caja) {
  const muestras = $$(".cat-tono__color", caja);
  const token = (m) => m.dataset.de || m.parentNode.dataset.catToken;
  muestras.forEach((m) => m.style.setProperty("--c", `var(${token(m)})`));
  const repartir = () => {
    if (quieto()) return;
    const [marca, ...sitios] = muestras.map((m) => m.getBoundingClientRect());
    const curva = estilo(raiz, "--curva-morfo");
    // Cada una arranca encima de la marca, con su color, y viaja a su sitio cambiando de tono
    muestras.slice(1).forEach((m, i) => {
      const r = sitios[i];
      const op = { duration: 440, delay: i * 20, easing: curva, fill: "backwards" };
      m.animate([{ transform: `translate(${marca.left - r.left}px, ${marca.top - r.top}px) scale(${marca.width / r.width}, ${marca.height / r.height})` }, { transform: "none" }], op);
      m.animate([{ opacity: 1 }, { opacity: 0 }], { ...op, pseudoElement: "::after" });
    });
  };
  alVer(caja, repartir);
  doc.addEventListener("cat:marca", () => caja.offsetParent && !caja.hasAttribute("data-espera") && repartir());
  return () => {
    const tonos = tonosEn(O.tema.actual(), ["--sup-1", ...muestras.map(token)]);
    muestras.forEach((m) => {
      const [r, g, b, a] = tonos[token(m)];
      m.dataset.sobre = Color.contraste("#ffffff", Color.sobre([r, g, b, a], tonos["--sup-1"])) > 4.2 ? "claro" : "oscuro";
      m.textContent = `${Color.aHex([r, g, b])}${a < 1 ? ` al ${Math.round(a * 100)} %` : ""}`;
    });
  };
}
const MINERALES = [["ambar", "anillo", "Pendiente", "Ámbar"], ["acento", "medio", "En proceso", "La marca"], ["verde", "lleno", "Completado", "Malaquita"], ["rojo", "rombo", "Vencido", "Cinabrio"], ["gris", "guion", "Anulado", "Gris"]];
function coloresDeEstado(caja) {
  const token = (n) => (n === "gris" ? "--gris-estado" : `--${n}`);
  caja.innerHTML = MINERALES.map(
    ([n, forma, palabra, mineral]) =>
      `<button type="button" class="cat-estado" data-cat-token="${token(n)}" style="--tono: var(${token(n)}); --letra: var(--${n}-texto); --fondo: var(--fondo-${n}); --filo: var(--contorno-${n})">` +
      `<span class="cat-estado__caja"><span class="ob-glifo" data-forma="${forma}"></span>${palabra}</span><b>${mineral}</b><code>${token(n)}</code><span class="cat-estado__cifras"></span></button>`
  ).join("");
  const cifras = $$(".cat-estado__cifras", caja);
  const tokens = ["--sup-1", ...MINERALES.flatMap(([n]) => [`--${n}-texto`, `--fondo-${n}`])];
  return () => {
    const temas = TEMAS.map((t) => tonosEn(t, tokens));
    MINERALES.forEach(([n], i) => {
      const [oscuro, claro] = temas.map((t) => formatear(Color.contraste(t[`--${n}-texto`], Color.sobre(t[`--fondo-${n}`], t["--sup-1"])), 1));
      cifras[i].innerHTML = `<small>Oscuro</small>${oscuro}<small>Claro</small>${claro}`;
    });
  };
}
/** Así ve los colores quien confunde el rojo con el verde (deuteranopía: Machado, 2009). */
function conDaltonismo(rgb) {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const mezcla = [0.367 * r + 0.861 * g - 0.228 * b, 0.28 * r + 0.673 * g + 0.047 * b, -0.012 * r + 0.043 * g + 0.969 * b];
  return Color.aHex(mezcla.map((v) => Math.max(0, v)).map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));
}
const SERIES = ["Acero", "Latón", "Turquesa", "Amatista", "Granate", "Musgo"];
function coloresDeGrafica(caja) {
  const grafica = $(".ob-grafica", caja);
  const lista = $(".cat-contrastes", caja);
  const llave = $("[data-cat-daltonismo]", caja);
  const semanas = D.porSemana().map((s) => s.semana);
  const vendidos = D.todos.filter((p) => p.estado !== "anulado");
  const ciudades = D.cuenta(vendidos, "ciudad").sort((a, b) => b.valor - a.valor).slice(0, SERIES.length);
  const acumulado = (ciudad) => {
    let suma = 0;
    return semanas.map((s) => Math.round((suma += vendidos.reduce((t, p) => t + (p.ciudad === ciudad && p.semana === s ? p.valor : 0), 0)) / 1000));
  };
  $(".cat-series__barra", caja).innerHTML = ciudades.map((c, i) => `<i data-serie="${i + 1}" style="flex-grow: ${c.valor}"></i>`).join("");
  lista.innerHTML =
    '<p class="cat-contrastes__cabeza"><span>Oscuro</span><span>Claro</span></p>' +
    SERIES.map((n, i) => `<button type="button" data-cat-token="--grafica-${i + 1}" data-mira="${i + 1}"><i data-serie="${i + 1}"></i><b>${n}</b><code>--grafica-${i + 1}</code><span data-cifras></span></button>`).join("");
  O.graficas.lineas(grafica, { etiquetas: semanas, series: ciudades.map((c) => ({ nombre: c.nombre, valores: acumulado(c.nombre) })), prefijo: "USD", unidad: "mil" });
  alVer(caja, () => O.graficas.reproducir(grafica));
  senalar(lista, (n) => (n ? (caja.dataset.mira = n) : delete caja.dataset.mira));
  const tokens = SERIES.map((_, i) => `--grafica-${i + 1}`);
  const mirarAsi = () => {
    const tonos = llave.checked && tonosEn(O.tema.actual(), tokens);
    tokens.forEach((t) => (tonos ? caja.style.setProperty(t, conDaltonismo(tonos[t].slice(0, 3))) : caja.style.removeProperty(t)));
  };
  llave.addEventListener("change", mirarAsi);
  return () => {
    medirContrastes(lista, 3);
    mirarAsi();
  };
}
/* --- Letra --------------------------------------------------------------------------------------- */
const medidaDe = (token) => parseFloat(estilo(raiz, token));
/** Una frase que se estrecha. Su final, la raya que la mide y el mando son siempre el mismo punto. */
function letra(caja) {
  const parte = (n) => $(`[data-letra-${n}]`, caja);
  const [linea, frase, ahorro, menos, cota, fin, cuanto, mando, largo, peso] = ["linea", "frase", "ahorro", "menos", "cota", "fin", "cuanto", "ancho", "largo", "peso"].map(parte);
  const topes = $$("[data-letra-tope]", caja).map((el) => ({ el, ancho: medidaDe(el.dataset.letraTope) }));
  const r = D.resumen();
  const muestra = `${formatear(r.unidades, 0)} unidades${caja.clientWidth > 560 ? ` en ${r.total} pedidos` : ""}`;
  frase.textContent = muestra;
  if (!frase.isContentEditable) frase.contentEditable = "true"; // Firefox anterior al 136 no conoce «plaintext-only»
  topes.forEach((t) => (t.el.lastChild.textContent = `${t.ancho} %`));

  // El mismo texto a los tres anchos del eje, escondido: entre uno y otro el largo crece parejo
  const [deMuestra, ...moldes] = [125, 75, 100, 125].map((w) => {
    const m = doc.createElement("span");
    m.className = "cat-letra__molde";
    m.style.fontStretch = `${w}%`;
    m.textContent = muestra;
    linea.append(m);
    return m;
  });
  let largos = [];
  const finalDe = (w) => (w <= 100 ? largos[0] + ((w - 75) / 25) * (largos[1] - largos[0]) : largos[1] + ((w - 100) / 25) * (largos[2] - largos[1]));
  const anchoEn = (x) => (x <= largos[1] ? 75 + ((x - largos[0]) / (largos[1] - largos[0])) * 25 : 100 + ((x - largos[1]) / (largos[2] - largos[1])) * 25);
  const tope = (w) => topes.find((t) => Math.abs(t.ancho - w) < 0.8)?.ancho ?? w; // cerca de uno del sistema, se queda en él
  const pone = (el, vars) => Object.entries(vars).forEach(([k, v]) => el.style.setProperty(`--${k}`, `${v.toFixed(2)}px`));

  let ancho = 100;
  const poner = (w) => {
    ancho = Math.min(125, Math.max(75, w));
    const x = finalDe(ancho);
    const dif = Math.round(x - largos[1]);
    frase.style.fontStretch = `${ancho}%`;
    pone(caja, { x });
    mando.value = x;
    mando.setAttribute("aria-valuetext", `${Math.round(ancho)} %`);
    cuanto.textContent = `${Math.round(ancho)} %`;
    largo.textContent = `${Math.round(x)} px`;
    menos.textContent = Math.abs(dif) < 28 ? "" : `${dif < 0 ? "−" : "+"}${Math.abs(dif)}${Math.abs(dif) < 56 ? "" : " px"}`;
    topes.forEach((t) => t.el.setAttribute("aria-pressed", String(t.ancho === ancho)));
  };
  let cabe = 0;
  /** Con otra frase u otra pantalla cambia dónde termina cada ancho. Con otro peso no: en esta letra todos miden lo mismo. */
  const medir = () => {
    cabe = linea.clientWidth;
    moldes.forEach((m) => (m.textContent = frase.textContent || "a"));
    const [tope125, ...porPixel] = [deMuestra, ...moldes].map((m) => m.getBoundingClientRect().width / 100); // están escritos a 100 px
    const tamano = Math.max(20, cabe / Math.max(tope125, porPixel[2])); // que quepa hasta en lo más ancho
    largos = porPixel.map((v) => (v + 0.025) * tamano); // sin lo que se le quita a la última letra por ir apretada
    pone(caja, { tamano, x75: largos[0], x100: largos[1], x125: largos[2] });
    topes.forEach((t) => pone(t.el, { en: finalDe(t.ancho) }));
    mando.min = largos[0];
    mando.max = largos[2];
    caja.toggleAttribute("data-corta", finalDe(topes[0].ancho) - 110 < Math.min(cabe * 0.38, 400)); // los nombres caerían encima del peso
    poner(ancho);
  };
  /** Hasta un ancho del sistema se va de una vez: la frase, la raya y el mando llegan juntos. */
  const irA = (w) => {
    const antes = finalDe(ancho);
    poner(w);
    const ahora = finalDe(w);
    if (quieto() || Math.abs(antes - ahora) < 1) return;
    const op = { duration: 520, easing: estilo(raiz, "--curva-morfo") };
    const sobraba = Math.max(1, Math.abs(largos[1] - antes));
    const sobra = Math.max(1, Math.abs(largos[1] - ahora));
    for (const el of [frase, cota]) el.animate([{ transform: `scaleX(${antes / ahora})` }, { transform: "none" }], op);
    mando.animate([{ translate: `${antes - ahora}px 0` }, { translate: "0 0" }], op);
    fin.animate([{ translate: `${antes}px 0` }, { translate: `${ahora}px 0` }], op);
    ahorro.animate([{ transform: `scaleX(${sobraba / sobra})` }, { transform: "none" }], op);
    menos.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 380, fill: "backwards" });
  };

  frase.addEventListener("input", medir);
  frase.addEventListener("keydown", (e) => e.key === "Enter" && e.preventDefault());
  peso.addEventListener("input", () => caja.style.setProperty("--peso", peso.value));
  mando.addEventListener("input", () => poner(tope(anchoEn(Number(mando.value)))));
  mando.addEventListener("keydown", (e) => {
    const paso = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    poner(Math.round(ancho) + paso);
  });
  topes.forEach((t) => t.el.addEventListener("click", () => irA(t.ancho)));
  // La frase también se agarra de su final
  fin.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    fin.setPointerCapture(e.pointerId);
    const cero = e.clientX - finalDe(ancho);
    const seguir = (m) => poner(tope(anchoEn(m.clientX - cero)));
    fin.addEventListener("pointermove", seguir);
    fin.addEventListener("lostpointercapture", () => fin.removeEventListener("pointermove", seguir), { once: true });
  });
  new ResizeObserver(() => linea.clientWidth && linea.clientWidth !== cabe && medir()).observe(linea);
  if (doc.fonts.status !== "loaded") doc.fonts.ready.then(medir);

  // Llega al ancho del texto y se estrecha hasta el de los títulos: es la idea entera de la página
  medir();
  if (quieto()) poner(topes[1].ancho);
  else setTimeout(() => irA(topes[1].ancho), 560);

  const vista = caja.closest("[data-vista]");
  escala($("[data-letra-escala]", vista));
  alAcercarse($("[data-letra-numeros]", vista), numeros);
}
const ESCALA = [
  ["ob-t-portada", "Obsidiana", "La portada de un producto"],
  ["ob-t-titulo", "Despachos de la semana", "El nombre de la página, uno por pantalla"],
  ["ob-t-titulo-ventana", "Altamira, paneles acústicos", "Una ventana, una parte de la página"],
  ["ob-t-titulo-tarjeta", "Entregas por semana", "Una tarjeta, una gráfica, una pregunta"],
  ["ob-t-cifra", (r) => formatear(r.unidades, 0), "La cifra que manda, una sola"],
  ["ob-t-cifra-2", (r) => formatear(r.porCobrar.valor, 0), "Las demás cifras y las de una tira"],
  ["ob-t-cuerpo", "Avisamos al cliente cuando el pedido salga de la bodega.", "Lo que se lee: celdas, campos, párrafos"],
  ["ob-t-destacado", "Ana Navarro", "Lo que dice de quién o de qué es la fila"],
  ["ob-t-etiqueta", "Fecha de entrega", "Encima de un campo o de una cifra"],
  ["ob-t-columna", "Valor USD", "El encabezado de una tabla"],
  ["ob-t-mini", "hace 4 minutos", "La hora de un aviso, el eje de una gráfica"],
  ["ob-codigo", "PE-26014", "Referencias y códigos, con JetBrains Mono"]
];
/** Cada papel con su ejemplo. Las medidas no están escritas: se leen de la propia letra. */
function escala(caja) {
  const r = D.resumen();
  caja.innerHTML =
    `<p class="cat-papel ob-t-columna"><span>Ejemplo</span><small>Dónde va</small><code>Clase</code><i>Tamaño</i><i>Renglón</i><i>Peso</i><i>Ancho</i></p>` +
    ESCALA.map(([clase, texto, uso]) => `<button type="button" class="cat-papel" data-ob-copiar data-texto="${clase}"><span><span class="${clase}">${typeof texto === "string" ? texto : texto(r)}</span></span><small>${uso}</small><code>${clase}</code>${"<i></i>".repeat(4)}</button>`).join("");
  const filas = $$("button", caja).map((f) => [$("span > span", f), $$("i", f)]);
  const medir = () => {
    const medidas = filas.map(([ejemplo]) => {
      const { fontSize, lineHeight, fontWeight, fontStretch } = getComputedStyle(ejemplo);
      return [...[fontSize, lineHeight].map((v) => formatear(parseFloat(v), parseFloat(v) % 1 ? 1 : 0)), fontWeight, `${parseFloat(fontStretch)} %`];
    });
    filas.forEach(([, casillas], i) => casillas.forEach((c, k) => (c.textContent = medidas[i][k])));
  };
  medir();
  doc.addEventListener("ob:tema", medir); // de día el texto corriente pesa un poco más
}
/** Los números: cada dígito va en su casilla, y así se ve cuánto ocupa. */
function numeros(caja) {
  const casillas = (texto) => [...texto].map((c) => `<i>${c}</i>`).join("");
  const ciudades = D.cuenta(D.todos.filter((p) => p.estado !== "anulado"), "ciudad").sort((a, b) => b.valor - a.valor);
  const total = ciudades.reduce((t, c) => t + c.valor, 0);
  const columna = ciudades.filter((c) => ["Medellín", "Quito", "Cali", "Guadalajara"].includes(c.nombre)).map((c) => `<span>${c.nombre}</span><b>${casillas(formatear(c.valor, 0))}</b>`).join("");
  caja.innerHTML = [
    ["En una columna", "Todos los dígitos ocupan lo mismo: los miles caen en línea.", "--rasgos-cifras", "font-feature-settings: var(--rasgos-cifras)", `<span class="cat-numero__columna">${columna}</span>`],
    ["Suelto", "Cada dígito a su ancho: el 1 no deja un hueco al lado.", ".ob-t-cifra", "ob-t-cifra", `<span class="ob-t-cifra">${casillas(formatear(total, 0))}</span>`],
    ["En un código", "Otra letra: el cero lleva un punto y no se confunde con la O.", ".ob-codigo", "ob-codigo", `<span class="ob-codigo">${casillas("PE-26014")}</span>`]
  ]
    .map(([n, que, token, copia, muestra]) => `<button type="button" class="cat-numero" data-ob-copiar data-texto="${copia}"><span class="cat-bandeja cat-numero__muestra">${muestra}</span><b>${n}</b><small>${que}</small><code>${token}</code></button>`)
    .join("");
  // Al verlos, los de la columna dejan su ancho natural y se acomodan en fila
  const fila = $(".cat-numero__columna", caja);
  alVer(caja, () => {
    caja.setAttribute("data-espera", "");
    O.movimiento.deslizar($$("i", fila), () => caja.removeAttribute("data-espera"));
  });
}
/* --- Medidas ----------------------------------------------------------------------------------- */
/** Una fila de token: para qué sirve, cómo se llama y cuánto mide. Al tocarla se copia. */
const filaToken = (token, uso, valor, mira = token) =>
  `<button type="button" class="cat-token" data-cat-token="${token}" data-mira="${mira}"><b>${uso}</b><code>${token}</code><span>${valor}</span></button>`;

/* Las esquinas, una dentro de otra y a ocho veces su tamaño: [radio, espacio que la separa, uso, pieza que la lleva] */
const LUPA = 8;
const ENCAJE = [
  ["hoja", 0, "La hoja", () => `<span class="ob-dialogo" data-estatico><span class="ob-dialogo__titulo">¿Eliminar el pedido?</span><span class="cat-fila"><span class="ob-boton ob-boton--sm">Cancelar</span><span class="ob-boton ob-boton--destructivo ob-boton--sm">Eliminar</span></span></span>`],
  ["tarjeta", 4, "Tarjetas y tablas", () => `<span class="ob-tarjeta"><span class="ob-tarjeta__subtitulo">Entregas a tiempo</span><span class="ob-t-cifra-2">${D.resumen().aTiempo} %</span></span>`],
  ["interno", 4, "Dentro de una tarjeta", () => `<span class="ob-tira" style="--columnas: 2"><span class="ob-tira__elemento" aria-pressed="true"><span class="ob-tira__etiqueta">Todos</span><span class="ob-tira__numero">${D.resumen().total}</span></span><span class="ob-tira__elemento"><span class="ob-tira__etiqueta">Abiertos</span><span class="ob-tira__numero">${D.resumen().abiertos}</span></span></span>`],
  ["control", 1, "Botones y campos", () => `<span class="ob-selector__disparador">Altamira</span><span class="ob-boton ob-boton--primario">Guardar</span>`],
  ["elemento", 2, "Dentro de un control", () => `<span class="ob-segmentado"><span class="ob-segmentado__opcion">Día</span><span class="ob-segmentado__opcion" aria-pressed="true">Semana</span><span class="ob-segmentado__opcion">Mes</span></span>`],
  ["mini", 2, "Teclas e insignias", () => `<span class="ob-insignia" data-tono="acento">Nuevo</span><span class="ob-contador">3</span><kbd class="ob-tecla">Esc</kbd>`]
];
const TENSA = 0.5523; // una curva de Bézier que calza con un cuarto de círculo
function encaje(caja) {
  const escena = $(".cat-encaje__escena", caja);
  const lista = $(".cat-tokens", caja);
  const REPOSO = "interno"; // la cuenta que más se repite: 12 − 4 = 8
  let capas = [];
  let puesta = "";
  const trazar = (nombre) => {
    if (nombre === puesta) return;
    puesta = nombre;
    const i = capas.findIndex((c) => c.nombre === nombre);
    const c = capas[i];
    const antes = capas[i - 1];
    const cx = c.x + c.r;
    const cy = c.y + c.r;
    const k = c.r * (1 - TENSA);
    const giro = `M${c.x} ${cy}C${c.x} ${c.y + k} ${c.x + k} ${c.y} ${cx} ${c.y}`;
    const raya = (x, y0, y1) => `M${x} ${y0}V${y1}`;
    $("svg", escena).innerHTML =
      `<path class="cat-encaje__porcion" d="${giro}V${cy}Z"/>` +
      `<path class="cat-encaje__canto" d="M${c.x} 999V${cy}"/><path class="cat-encaje__canto" d="M${cx} ${c.y}H1999"/>` +
      `<path class="cat-encaje__arco" d="${giro}"/>` +
      `<path class="cat-encaje__cota" d="M${cx} ${cy}H${c.x}${raya(c.x, cy - 5, cy + 5)}"/>` +
      (antes ? `<path class="cat-encaje__cota" data-espacio d="M${c.x} ${cy}H${antes.x}${raya(antes.x, cy - 5, cy + 5)}"/><text x="${(c.x + antes.x) / 2}" y="${cy - 10}" text-anchor="middle">${c.espacio}</text>` : "") +
      `<circle cx="${cx}" cy="${cy}" r="3.5"/><text x="${cx + 10}" y="${cy + 4}">${c.radio}</text>`;
    capas.forEach((x) => {
      x.el.toggleAttribute("data-mirada", x === c);
      x.el.toggleAttribute("data-espacio", x === antes);
    });
    const cuadra = antes && antes.radio - c.espacio === c.radio;
    $(".cat-encaje__cuenta", escena).innerHTML = cuadra ? `${antes.radio}<i>−</i><mark>${c.espacio}</mark><i>=</i><b>${c.radio}</b>` : `<b>${c.radio}</b>`;
    $(".cat-encaje__piezas", escena).innerHTML = c.pieza();
    marcarFila(lista, nombre);
  };
  const armar = () => {
    let x = 24;
    const ventana = medidaDe("--r-ventana"); // se lee todo antes de escribir nada
    capas = ENCAJE.map(([nombre, espacio, uso, pieza]) => {
      x += espacio * LUPA;
      const radio = medidaDe(`--r-${nombre}`);
      return { nombre, espacio, uso, pieza, radio, x: x + 0.5, y: x + 0.5, r: radio * LUPA };
    });
    escena.innerHTML =
      capas.map((c, i) => `<div class="cat-capa ob-material" data-capa="${c.nombre}" style="--sale: ${(i ? c.espacio : 3) * LUPA}px; border-radius: ${c.r}px 0 0">`).join("") +
      "</div>".repeat(capas.length) +
      '<svg></svg><p class="cat-encaje__cuenta"></p><div class="cat-encaje__piezas" inert></div>';
    $$(".cat-capa", escena).forEach((el, i) => (capas[i].el = el));
    lista.innerHTML =
      filaToken("--r-ventana", "Ventanas", ventana, "hoja") + capas.map((c) => filaToken(`--r-${c.nombre}`, c.uso, c.radio, c.nombre)).join("");
    puesta = "";
    trazar(REPOSO);
  };
  armar();
  senalar(lista, (nombre) => trazar(nombre || REPOSO));
  escena.addEventListener("pointerover", (e) => {
    const capa = e.target.closest(".cat-capa");
    // El fondo de la última es donde se lee la cuenta: ahí no se cambia
    if (capa && !(capa === capas.at(-1).el && e.offsetX > 40 && e.offsetY > 40)) trazar(capa.dataset.capa);
  });
  escena.addEventListener("pointerleave", () => trazar(REPOSO));
  doc.addEventListener("cat:marca", armar); // el Taller puede cambiar los radios
  estrenar(escena, 1400);
}

/* Una pantalla de verdad con lo que la separa pintado encima. Todo se mide: nada está escrito */
const PASOS = [
  ["titulo", "Título y acciones", "Una sola principal, a la derecha"],
  ["contexto", "Contexto", "Cuántos y de cuándo"],
  ["tira", "Tira de cifras", "Al tocar una, filtra"],
  ["barra", "Barra de herramientas", "Buscar, filtrar y el conteo"],
  ["tabla", "Tabla, tablero o cronograma", "Lo que se vino a hacer"]
];
const ESPACIOS = [
  ["1", "Alrededor de la cifra elegida"],
  ["2", "Entre dos botones"],
  ["3", "A cada lado de una celda"],
  ["4", "Entre un bloque y otro"],
  ["6", "Debajo del encabezado"],
  ["7", "Arriba de la página"],
  ["8", "A los lados de la página"],
  ["14", "Al final de la página"]
];
function medida(caja) {
  const hoja = $(".cat-medida__hoja", caja);
  const capa = $(".cat-medida__bandas", caja);
  const parte = (n) => $(`[data-paso="${n}"]`, hoja);
  const mide = Object.fromEntries(["1", "2", "3", "4", "5", "6", "7", "8", "10", "12", "14", "20"].map((n) => [n, medidaDe(`--esp-${n}`)])); // antes de escribir nada
  // A los lados van 32 en un monitor, 24 en una tableta y 16 en el celular
  const lados = Object.keys(mide).find((n) => mide[n] === medidaDe("--relleno-pagina"));
  const usados = ESPACIOS.filter(([n]) => n !== "8" || lados === "8");
  const siguen = Object.keys(mide).filter((n) => !usados.some(([u]) => u === n));
  const r = D.resumen();
  parte("contexto").textContent = `${r.total} pedidos · diciembre de 2026`;
  $(".ob-barra-herramientas__texto", hoja).textContent = `${r.total} pedidos`;
  const cifra = (id, texto, n, u) =>
    `<div class="ob-tira__elemento"${id ? "" : ' aria-pressed="true"'}><span class="ob-tira__etiqueta">${id ? `<span class="ob-estado" data-estado="${id}"><span class="ob-glifo"></span></span>` : ""}${texto}</span><span class="ob-tira__valor"><span class="ob-tira__numero">${n}</span><span class="ob-tira__secundario">${formatear(u, 0)} u</span></span></div>`;
  parte("tira").innerHTML =
    cifra("", "Todos", r.total, r.unidades) + [["en-curso", "En curso"], ["pendiente", "Pendientes"], ["completado", "Completados"]].map(([id, t]) => cifra(id, t, r.porEstado[id].n, r.porEstado[id].unidades)).join("");
  $("tbody", hoja).innerHTML = D.pedidos
    .slice(0, 4)
    .map((p) => `<tr><td data-codigo>${p.id}</td><td>${p.cliente}</td><td>${estado(p.estado, p.estadoTexto)}</td><td data-alineacion="derecha">${formatear(p.valor, 0)}</td></tr>`)
    .join("");

  $(".cat-pasos", caja).innerHTML = PASOS.map(([id, n, que], i) => `<button type="button" class="cat-paso" data-mira="${id}"><i>${i + 1}</i><b>${n}</b><small>${que}</small></button>`).join("");
  $(".cat-tokens", caja).innerHTML =
    usados.map(([n, uso]) => filaToken(`--esp-${n}`, uso, mide[n])).join("") +
    `<p class="cat-tokens__mas">La escala sigue con ${siguen.map((n) => `<button type="button" data-cat-token="--esp-${n}">${mide[n]}</button>`).join(" ")}</p>`;

  const pintar = () => {
    const base = hoja.getBoundingClientRect();
    if (!base.width) return;
    const de = (el) => {
      const c = el.getBoundingClientRect();
      return { x: c.left - base.left, y: c.top - base.top, d: c.right - base.left, b: c.bottom - base.top };
    };
    const [cab, tira, barra, tabla] = [$(".cat-medida__cabeza", hoja), parte("tira"), parte("barra"), parte("tabla")].map(de);
    const [uno, dos] = $$(".cat-medida__acciones > *", hoja).map(de);
    const [busca, filtra] = [$(".ob-entrada-caja", hoja), $(".ob-barra-herramientas > .ob-boton", hoja)].map(de);
    const elegida = de($("[aria-pressed]", hoja));
    const ancho = cab.d - cab.x;
    const aire = elegida.x - tira.x - 1; // de la tira a su cifra elegida, sin contar el borde
    const celda = (th) => {
      const c = de(th);
      return ["3", c.x, c.y, parseFloat(getComputedStyle(th).paddingLeft), tabla.b - c.y - 1];
    };
    const bandas = [
      ["7", cab.x, 1, ancho, cab.y - 1],
      [lados, cab.d, cab.y, base.width - cab.d - 1, tabla.b - cab.y],
      [lados, 1, cab.y, cab.x - 1, tabla.b - cab.y],
      ["6", cab.x, cab.b, ancho, tira.y - cab.b],
      ["4", cab.x, tira.b, ancho, barra.y - tira.b],
      ["4", cab.x, barra.b, ancho, tabla.y - barra.b],
      ["14", cab.x, tabla.b, ancho, base.height - tabla.b - 1],
      ["2", uno.d, uno.y, dos.x - uno.d, uno.b - uno.y],
      ["2", busca.d, filtra.y, filtra.x - busca.d, filtra.b - filtra.y],
      ["1", tira.x + 1, elegida.y - aire, aire, elegida.b - elegida.y + aire * 2],
      ["1", elegida.x, elegida.y - aire, elegida.d - elegida.x, aire],
      ["1", elegida.x, elegida.b, elegida.d - elegida.x, aire],
      ...$$("th", hoja).slice(1, 3).map(celda)
    ];
    const vistos = new Set();
    capa.innerHTML =
      bandas
        .map(([n, x, y, w, h]) => {
          const valor = Math.round(Math.min(w, h)); // lo que separa es siempre el lado corto
          const nombre = vistos.has(n) ? "" : `<span${valor < 16 ? " data-fuera" : ""}>${valor}</span>`;
          vistos.add(n);
          return `<i class="cat-banda" data-de="--esp-${n}"${w < h ? " data-de-lado" : ""} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${nombre}</i>`;
        })
        .join("") +
      PASOS.map(([id], i) => {
        const c = de(parte(id));
        return `<b class="cat-medida__numero" data-de="${id}" style="top:${c.y}px;height:${Math.min(38, c.b - c.y)}px">${i + 1}</b>`;
      }).join("");
  };
  const mirar = (id) => {
    const paso = PASOS.some(([p]) => p === id);
    caja.toggleAttribute("data-mira-espacio", !!id && !paso);
    caja.toggleAttribute("data-mira-paso", paso);
    [...capa.children].forEach((x) => x.toggleAttribute("data-mirada", x.dataset.de === id));
    $$("[data-paso]", hoja).forEach((x) => x.toggleAttribute("data-mirada", x.dataset.paso === id));
    marcarFila(caja, id);
  };
  senalar($(".cat-medida__listas", caja), mirar);
  new ResizeObserver(pintar).observe(hoja);
  // La pantalla ya estaba: lo que se pinta encima, de afuera hacia adentro, es lo que la separa
  alVer(caja, () => {
    const easing = estilo(raiz, "--curva");
    $$(".cat-banda", capa).forEach((b, i) =>
      b.animate([{ transform: b.hasAttribute("data-de-lado") ? "scaleX(0)" : "scaleY(0)" }, { transform: "none" }], { duration: 320, delay: i * 18, easing, fill: "backwards", pseudoElement: "::before" })
    );
  });
}
function densidades(caja) {
  caja.innerHTML = [["compacta", "Compacta"], ["normal", "Normal"], ["amplia", "Amplia"]]
    .map(
      ([id, n]) => `<div data-densidad="${id}"><p><b>${n}</b><span></span></p><div class="ob-tabla-marco"><table class="ob-tabla"><thead><tr><th>Pedido</th><th>Cliente</th><th data-alineacion="derecha">Valor</th></tr></thead><tbody>${D.pedidos
        .slice(0, 3)
        .map((x) => `<tr><td data-codigo>${x.id}</td><td>${x.cliente}</td><td data-alineacion="derecha">${formatear(x.valor, 0)}</td></tr>`)
        .join("")}</tbody></table></div></div>`
    )
    .join("");
  $$("[data-densidad]", caja).forEach((d) => ($("p span", d).textContent = `filas de ${parseFloat(estilo(d, "--alto-fila"))}`));
}
function medidas(vista) {
  encaje($("[data-cat-encaje]", vista));
  alAcercarse($("[data-cat-medida]", vista), medida);
  alAcercarse($("[data-cat-alturas]", vista), (caja) => (ponerDatos(caja), alVer(caja)));
  alAcercarse($("[data-cat-densidades]", vista), densidades);
}

/* --- Iconos -------------------------------------------------------------------------------------- */
// Primero lo que más se busca; los módulos y los indicadores, al final
const GRUPOS_ICONOS = ["Acciones", "Navegación", "Interfaz", "Estado", "Archivos", "Comunicación", "Datos y análisis", "Operación", "Finanzas", "Personas", "Seguridad y sistemas", "Multimedia", "Tema", "Módulos", "Indicadores"];
const ALTO_ICONO = 88; // la celda y su aire
function iconos(caja) {
  const parte = (n) => $(`[data-iconos-${n}]`, caja);
  const [buscar, rejilla, vacio, cuenta] = ["buscar", "rejilla", "vacio", "cuenta"].map(parte);
  const lista = Object.entries(O.iconos)
    .filter(([n]) => n !== "flecha") // es otro nombre de «flecha-derecha», no otro dibujo
    .map(([nombre, d]) => ({ nombre, grupo: d.categoria, busca: normalizar(`${nombre} ${nombre.replaceAll("-", " ")} ${d.etiquetas.join(" ")} ${d.categoria}`) }))
    .sort((a, b) => GRUPOS_ICONOS.indexOf(a.grupo) - GRUPOS_ICONOS.indexOf(b.grupo));
  const curva = estilo(raiz, "--curva");
  const columnas = () => getComputedStyle(rejilla).gridTemplateColumns.split(" ").length;
  const alEntrar = columnas();

  // Primero los que llenan la pantalla; los demás, cuando haya un rato o alguien los pida
  const primeros = alEntrar * Math.ceil(window.innerHeight / ALTO_ICONO);
  const poner = (desde, hasta) => {
    rejilla.insertAdjacentHTML(
      "beforeend",
      lista
        .slice(desde, hasta)
        .map(({ nombre }) => `<button type="button" class="cat-icono" tabindex="-1" data-icono-copiar="${nombre}">${O.icono(nombre, { tamano: 24, progreso: nombre === "progreso" ? 62 : null })}<span>${nombre}</span></button>`)
        .join("")
    );
    [...rejilla.children].slice(desde).forEach((el, i) => (lista[desde + i].el = el));
  };
  rejilla.style.minHeight = `${Math.ceil(lista.length / alEntrar) * ALTO_ICONO}px`;
  poner(0, primeros);
  const resto = doc.createElement("i");
  rejilla.append(resto);
  const completar = alAcercarse(resto, () => {
    resto.remove();
    poner(primeros, lista.length);
    rejilla.style.minHeight = "";
  });

  parte("grupos").innerHTML =
    `<div class="cat-grupos" role="radiogroup" aria-label="Grupo" data-ob-segmentado>` +
    ["Todos", ...GRUPOS_ICONOS].map((g, i) => `<button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="${!i}" data-valor="${g}"><b>${g}</b><span></span></button>`).join("") +
    "</div>";
  const grupos = $(".cat-grupos", caja);

  let grupo = "Todos";
  let pasan = lista;
  let coinciden = lista; // con lo escrito, sin mirar el grupo
  const contar = () => {
    const escrito = buscar.value.trim();
    cuenta.innerHTML = `<b>${escrito ? `«${escapar(escrito)}»` : grupo}</b> ${pasan.length} ${pasan.length === 1 ? "icono" : "iconos"}`;
    $$("button", grupos).forEach((b) => {
      const n = coinciden.filter((x) => b.dataset.valor === "Todos" || x.grupo === b.dataset.valor).length;
      if (b.lastChild.textContent !== String(n)) b.lastChild.textContent = n;
      b.toggleAttribute("data-nada", !n);
    });
  };
  // La rejilla es una sola parada del tabulador: adentro se anda con las flechas
  let conTab = null;
  const parada = (x) => {
    if (conTab) conTab.el.tabIndex = -1;
    conTab = x;
    if (x) x.el.tabIndex = 0;
  };
  const enfocar = (x) => (parada(x), x.el.focus());
  const aLaVista = (x) => {
    const r = x.el.getBoundingClientRect();
    return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
  };
  /** Con `mover`, lo que sigue viaja a su sitio nuevo y lo que llega aparece. Solo cuenta lo que está a la vista. */
  const filtrar = (mover) => {
    completar();
    const texto = normalizar(buscar.value);
    coinciden = lista.filter((x) => x.busca.includes(texto));
    pasan = coinciden.filter((x) => grupo === "Todos" || x.grupo === grupo);
    const cambiar = () => {
      lista.forEach((x) => (x.el.hidden = !pasan.includes(x)));
      vacio.hidden = pasan.length > 0;
      if (mover && caja.getBoundingClientRect().top < 0) caja.scrollIntoView({ block: "start" });
    };
    if (mover) {
      const antes = lista.filter((x) => !x.el.hidden && aLaVista(x));
      O.movimiento.deslizar(antes.filter((x) => pasan.includes(x)).map((x) => x.el), cambiar);
      const llegan = quieto() ? [] : pasan.filter((x) => !antes.includes(x) && aLaVista(x));
      llegan.forEach((x, i) => x.el.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 240, delay: Math.min(i, 20) * 9, easing: curva, fill: "backwards" }));
    } else cambiar();
    if (!pasan.length && !vacio.firstChild)
      vacio.innerHTML = `<div class="ob-vacio">${O.vacio.dibujo("busqueda")}<div class="ob-vacio__textos"><p class="ob-vacio__titulo">Ningún icono se llama así</p><p class="ob-vacio__descripcion">Prueba con lo que hace: guardar, enviar, buscar.</p></div></div>`;
    parada(pasan[0]);
    contar();
  };
  // Escribir busca en todos los grupos y responde al instante; elegir un grupo sí se mueve
  buscar.addEventListener("input", () => {
    if (grupo !== "Todos") {
      grupo = "Todos";
      O.segmentado.elegir(grupos, grupo);
    }
    filtrar(false);
  });
  grupos.addEventListener("ob:cambio", (e) => {
    if (e.detail.valor === grupo) return;
    grupo = e.detail.valor;
    filtrar(true);
  });
  parte("tamano").addEventListener("ob:cambio", (e) => (rejilla.dataset.tamano = e.detail.valor));
  buscar.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" || !pasan.length) return;
    e.preventDefault();
    enfocar(pasan[0]);
  });
  rejilla.addEventListener("keydown", (e) => {
    const i = pasan.findIndex((x) => x.el === e.target);
    const paso = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columnas(), ArrowUp: -columnas(), Home: -i, End: pasan.length - 1 - i }[e.key];
    if (paso === undefined || i < 0) return;
    e.preventDefault();
    completar();
    if (pasan[i + paso]) enfocar(pasan[i + paso]);
    else if (e.key === "ArrowUp") buscar.focus();
  });
  rejilla.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-icono-copiar]");
    if (!b) return;
    const nombre = b.dataset.iconoCopiar;
    await O.copiar(`<span data-icono="${nombre}"></span>`);
    b.focus({ preventScroll: true }); // al copiar desde file:// el foco se va a un campo escondido
    O.anunciar(`Copiado: ${nombre}`);
    // Lo dice la propia celda: el nombre se vuelve «Copiado» un momento
    b.setAttribute("data-copiado", "");
    b.lastChild.textContent = "Copiado";
    clearTimeout(b.__catCopia);
    b.__catCopia = setTimeout(() => (b.removeAttribute("data-copiado"), (b.lastChild.textContent = nombre)), 1300);
  });
  contar();
  parada(lista[0]);

  // Al entrar cada uno hace su gesto una vez, en diagonal desde arriba a la izquierda, como los va encontrando la luz
  if (quieto()) return;
  const vivos = [...rejilla.children].slice(0, primeros);
  const pasada = Math.ceil(primeros / alEntrar) + alEntrar;
  for (let d = 0; d < pasada; d++) setTimeout(() => vivos.forEach((el, i) => (i % alEntrar) + Math.floor(i / alEntrar) === d && el.classList.add("ob-icono-reproducir")), 220 + d * 48);
  setTimeout(() => vivos.forEach((el) => el.classList.remove("ob-icono-reproducir")), 900 + pasada * 48);
}
/** Los dibujos de las pantallas vacías: se trazan otra vez al pasar por encima y se copian al tocar. */
function dibujos(caja) {
  alAcercarse(caja, () => {
    caja.innerHTML = Object.entries(O.ilustraciones)
      .map(([n, d]) => `<button type="button" class="cat-dibujo" data-dibujo="${n}">${O.ilustracion(n)}<b>${d.titulo}</b><small>${d.uso}</small></button>`)
      .join("");
    alVer(caja); // quietos hasta que se llega a ellos: entonces se trazan
  });
  caja.addEventListener("pointerover", (e) => {
    const b = e.target.closest(".cat-dibujo");
    if (b && !b.contains(e.relatedTarget)) O.reproducirIlustracion($("svg", b));
  });
  caja.addEventListener("click", async (e) => {
    const b = e.target.closest(".cat-dibujo");
    if (!b) return;
    await O.copiar(`<span class="ob-vacio__dibujo" data-ilustracion="${b.dataset.dibujo}"></span>`);
    O.aviso({ titulo: `Copiado: ${b.dataset.dibujo}`, tono: "exito", duracion: 2000 });
  });
}

/* ---------------------------------------------------------------------------------------- */
/* Cifras y Gráficas: lo que hacen sus muestras                                                */
/* ---------------------------------------------------------------------------------------- */
{
  const boton = (icono, texto) => {
    const b = doc.createElement("button");
    b.type = "button";
    b.className = "ob-boton ob-boton--secundario ob-boton--sm";
    b.innerHTML = `${ic(icono, 16)}<span>${texto}</span>`;
    return b;
  };
  /** Un botón que solo es del catálogo va suelto en la escena: no sale en el código que se copia. */
  const alPie = (vista, dentro, b) => {
    const fila = doc.createElement("div");
    fila.className = "cat-fila";
    fila.append(b);
    $(dentro, vista).closest(".cat-muestra__escena").append(fila);
    return b;
  };

  function cifras(vista) {
    /* --- La tira filtra su tabla --- */
    const cuerpo = $("#pedidos tbody", vista);
    const filas = [...cuerpo.rows];
    $("#estados", vista).addEventListener("ob:cambio", ({ detail: { valor } }) => {
      const quedan = filas.filter((f) => valor === "todos" || f.dataset.estado === valor);
      filas.forEach((f) => f.classList.toggle("ob-aparecer", !f.isConnected));
      O.movimiento.deslizar(cuerpo.rows, () => cuerpo.replaceChildren(...quedan));
    });

    /* --- La que recuerda: cada clic es otro día, y la de antes quedó guardada ayer --- */
    const abiertos = $("#abiertos", vista);
    const dias = [18, 22, 16, 19, 14];
    let dia = 0;
    const ayer = (clave, v) => {
      try {
        localStorage.setItem(`obsidiana:cifra:${clave}`, JSON.stringify({ v, t: Date.now() - 864e5 }));
      } catch {
        /* sin permiso para guardar, entra como la primera vez */
      }
    };
    ayer("abiertos", 21);
    alPie(vista, "#abiertos", boton("calendario", "Volver mañana")).addEventListener("click", () => {
      const antes = dias[dia % dias.length];
      abiertos.dataset.recordar = `abiertos.${++dia}`;
      ayer(abiertos.dataset.recordar, antes);
      O.cifra(abiertos, dias[dia % dias.length]);
    });

    /* --- La que cambia: un pago y su vuelta atrás --- */
    let pago = false;
    alPie(vista, "#por-cobrar", boton("check", "Altamira pagó USD 44.815")).addEventListener("click", ({ currentTarget: b }) => {
      pago = !pago;
      O.cifra("#por-cobrar", pago ? 85250 : 130065);
      $("#por-cobrar-contexto", vista).textContent = pago ? "5 clientes" : "6 clientes";
      b.innerHTML = pago ? `${ic("deshacer", 16)}<span>Deshacer el pago</span>` : `${ic("check", 16)}<span>Altamira pagó USD 44.815</span>`;
    });
  }

  function graficas(vista) {
    /* --- Cambiar de medida --- */
    const semanas = ["S41", "S42", "S43", "S44", "S45", "S46", "S47", "S48", "S49", "S50", "S51"];
    const vivos = D.todos.filter((p) => p.estado !== "anulado");
    const porSemana = (medir) => {
      const valores = semanas.map((s) => medir(vivos.filter((p) => p.semana === s)));
      return { valores, referencia: Math.round(valores.reduce((t, v) => t + v, 0) / valores.length) };
    };
    const suma = (campo) => (lista) => lista.reduce((t, p) => t + p[campo], 0);
    const MEDIDAS = {
      pedidos: { nombre: "Pedidos", ...porSemana((lista) => lista.length) },
      unidades: { nombre: "Unidades", ...porSemana(suma("cantidad")) },
      valor: { nombre: "Valor", prefijo: "USD", ...porSemana(suma("valor")) }
    };
    $("#medida", vista).addEventListener("ob:cambio", (e) => O.graficas.barras("#por-semana", MEDIDAS[e.detail.valor]));

    /* --- Tocar un cliente: su barra viaja y se vuelve la ficha del filtro. Al quitarla, vuelve a su sitio --- */
    const clientes = $("#por-cliente", vista);
    const fichas = $("#filtro-cliente", vista);
    const guia = '<span class="ob-texto-3">Toca un cliente para filtrar</span>';
    const caras = (de, a, colores) => (quieto() ? null : O.movimiento.viajar(de, a, { cara: colores[0], llega: colores[1], radio: 5, duracion: 380 }));
    const quitar = async (ficha, i) => {
      const de = ficha.getBoundingClientRect();
      const colores = [estilo(ficha, "--cara"), getComputedStyle($(".ob-grafica__barra", clientes)).fill];
      fichas.innerHTML = guia;
      clientes.focus({ preventScroll: true }); // la ficha tenía el foco y ya no está
      await caras(de, $(`.ob-grafica__barra[data-i="${i}"]`, clientes).getBoundingClientRect(), colores);
      O.graficas.barras(clientes, { resaltar: null });
    };
    fichas.innerHTML = guia;
    clientes.addEventListener("ob:dato", async ({ detail: { i, etiqueta, elemento } }) => {
      const de = elemento.getBoundingClientRect();
      const color = getComputedStyle(elemento).fill;
      O.graficas.barras(clientes, { resaltar: i });
      fichas.innerHTML = `<span class="ob-ficha"><span class="ob-ficha__categoria">Cliente</span><span class="ob-ficha__valor">${escapar(etiqueta)}</span><button type="button" class="ob-ficha__cerrar" aria-label="Quitar ${escapar(etiqueta)}">${ic("cerrar", 12)}</button></span>`;
      const ficha = fichas.firstElementChild;
      $("button", ficha).addEventListener("click", () => quitar(ficha, i));
      ficha.style.visibility = "hidden";
      await caras(de, ficha.getBoundingClientRect(), [color, estilo(ficha, "--cara")]);
      ficha.style.visibility = "";
      if (!quieto()) [...ficha.children].forEach((x) => x.animate([{ opacity: 0 }, { opacity: 1 }], 160));
    });
  }

  const listas = new Set();
  doc.addEventListener("ob:vista", ({ detail: { id, vista } }) => {
    const hacer = { cifras, graficas }[id];
    if (!hacer || listas.has(id)) return;
    listas.add(id);
    hacer(vista);
  });
}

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

/* ---------------------------------------------------------------------------------------- */
/* Fluidez: mide el computador de quien abre el catálogo                                       */
/* ---------------------------------------------------------------------------------------- */
/*
 * Nueve escenas seguidas con piezas de verdad, en una ventana aparte. De cada una se cuentan los
 * cuadros que tocaban según el ritmo de la pantalla y los que faltaron. A una de 144 Hz se le exige lo
 * mismo que a una de 60, que es donde el ojo empieza a notar el salto: así dos equipos se comparan.
 * Solo corre al pulsar: en reposo no mide nada.
 *
 * window.__fluidez() abre la página, mide y devuelve el resultado en JSON (herramientas/fluidez.mjs).
 */
const CLAVE_FLUIDEZ = "obsidiana:fluidez";
const cadencia = (ritmo) => Math.max(ritmo, 1000 / 60);
let medirFluidez = null; // lo pone la página al abrirse
window.__fluidez = async () => {
  O.vistas.ir("fluidez");
  while (!medirFluidez) await espera(50);
  await espera(600);
  return medirFluidez();
};

/* --- Las escenas ----------------------------------------------------------------------------- */
const marcaPendiente = '<span class="ob-estado" data-estado="pendiente"><span class="ob-glifo"></span>Pendiente</span>';
const tablaDePrueba = (n) =>
  `<div class="ob-tabla-marco" data-ob-tabla data-densidad="compacta" style="height: 100%"><div class="ob-tabla-desplazable"><table class="ob-tabla" aria-label="Pedidos"><thead><tr><th scope="col"><button type="button" class="ob-tabla__orden">Pedido</button></th><th scope="col"><button type="button" class="ob-tabla__orden">Cliente</button></th><th scope="col">Producto</th><th scope="col" data-alineacion="derecha"><button type="button" class="ob-tabla__orden">Valor USD</button></th><th scope="col">Estado</th></tr></thead><tbody>${Array.from({ length: n }, (_, i) => D.todos[i % D.todos.length])
    .map((p, i) => `<tr data-fila data-id="${i}"><td data-codigo>${p.id}</td><td>${p.cliente}</td><td data-tono="secundario">${p.producto}</td><td data-alineacion="derecha">${formatear(p.valor, 0)}</td><td>${marcaPendiente}</td></tr>`)
    .join("")}</tbody></table></div></div>`;
/*
 * al     cómo se dice en el veredicto: «Se traba al ordenar una tabla»
 * pon    arma la escena; no se mide. Sin `pon`, sigue con lo que dejó la anterior
 * hace   lo que se mide. `kit.pausa(ms)` y `kit.durante(ms, cada)` se cortan solos si se detiene la prueba
 */
const ESCENAS = [
  {
    id: "ventana",
    nombre: "Ventana",
    al: "al abrir una ventana",
    mira: "Nace de su fila y vuelve: lo que más se abre",
    pon: (caja) => (caja.innerHTML = tablaDePrueba(16)),
    async hace(caja, kit) {
      const filas = $$("tbody tr", caja);
      for (const i of [1, 6, 3]) {
        O.modal.abrir(kit.dialogo, { disparador: filas[i], origen: filas[i] });
        await kit.pausa(420);
        O.modal.cerrar(kit.dialogo, true);
        await kit.pausa(260);
      }
    }
  },
  {
    id: "luz",
    nombre: "Luz",
    al: "al mover el ratón",
    mira: "Sigue al ratón todo el día sin que se sienta",
    pon: (caja) =>
      (caja.innerHTML = `<div class="cat-flu-banco__tarjetas">${D.cuenta(D.todos, "cliente")
        .concat(D.cuenta(D.todos, "ciudad"))
        .slice(0, 12)
        .map((c) => `<div class="ob-tarjeta"><div class="ob-tarjeta__cuerpo"><div class="ob-cifra ob-cifra--secundaria"><div class="ob-cifra__etiqueta">${c.nombre}</div><div class="ob-cifra__fila"><div class="ob-cifra__valor">${formatear(c.unidades, 0)}<span class="ob-cifra__unidad">u</span></div></div></div></div></div>`)
        .join("")}</div>`),
    async hace(caja, kit) {
      const r = caja.getBoundingClientRect();
      await kit.durante(1300, (p) => O.luz.llevar(r.left + r.width * (0.5 + 0.44 * Math.sin(p * 9)), r.top + r.height * (0.5 + 0.42 * Math.sin(p * 13 + 1))));
      O.luz.apagar();
    }
  },
  {
    id: "desplazar",
    nombre: "Desplazar",
    al: "al desplazar una lista",
    mira: "200 filas que suben y bajan sin dejar huecos",
    pon: (caja) => (caja.innerHTML = tablaDePrueba(200)),
    async hace(caja, kit) {
      const lista = $(".ob-tabla-desplazable", caja);
      // La misma velocidad en cualquier pantalla: 24 px por cuadro a 60 Hz
      await kit.durante(1500, (p) => (lista.scrollTop = 2160 * (p < 0.6 ? p : 1.2 - p)));
    }
  },
  {
    id: "ordenar",
    nombre: "Ordenar",
    al: "al ordenar una tabla",
    mira: "40 filas a la vez, cada una a su puesto nuevo",
    pon: (caja) => (caja.innerHTML = tablaDePrueba(40)),
    async hace(caja, kit) {
      for (const i of [2, 1, 2]) {
        $$(".ob-tabla__orden", caja)[i].click();
        await kit.pausa(400);
      }
    }
  },
  {
    id: "onda",
    nombre: "Onda",
    al: "al aprobar en onda",
    mira: "Las 40 cambian en cadena, no de golpe",
    async hace(caja, kit) {
      const filas = $$("tbody tr", caja);
      for (const [estado, texto] of [["completado", "Aprobado"], ["pendiente", "Pendiente"]]) {
        O.tabla.onda($(".ob-tabla-marco", caja), filas, (f) => O.estado($(".ob-estado", f), estado, texto), filas[4]);
        await kit.pausa(700);
      }
    }
  },
  {
    id: "grafica",
    nombre: "Gráfica",
    al: "al cambiar una gráfica",
    mira: "Las barras van del dato viejo al nuevo",
    pon(caja) {
      caja.innerHTML = '<div class="ob-tarjeta" style="height: 100%"><div class="ob-tarjeta__cuerpo cat-flu-banco__grafica"><div class="ob-grafica" data-apiladas></div></div></div>';
      this.datos(caja, 0);
    },
    datos(caja, giro) {
      const semanas = D.porSemana();
      const valor = (i, m) => semanas[(i + giro) % semanas.length][m];
      O.graficas.barras($(".ob-grafica", caja), { etiquetas: semanas.map((s) => s.semana), series: D.MEDIOS.map((m) => ({ nombre: m, ...(m === "Marítimo" && { serie: "neutra" }), valores: semanas.map((_, i) => valor(i, m)) })) });
    },
    async hace(caja, kit) {
      for (const giro of [3, 7, 0]) {
        this.datos(caja, giro);
        await kit.pausa(570);
      }
    }
  },
  {
    id: "tablero",
    nombre: "Tablero",
    al: "al mover una ficha",
    mira: "Una ficha viaja y las demás le abren sitio",
    pon(caja) {
      caja.innerHTML = `<div class="ob-tablero" data-ob-tablero data-lleno aria-label="Pedidos por medio">${["pendiente", "en-proceso", "en-curso", "completado"]
        .map((id) => {
          const suyos = D.pedidos.filter((p) => p.estado === id).slice(0, 3);
          return `<section class="ob-columna" data-columna="${id}"><header class="ob-columna__cabeza"><h3 class="ob-columna__titulo">${suyos[0].estadoTexto}</h3><span class="ob-columna__cuenta">${suyos.length}</span></header><ul class="ob-columna__lista">${suyos
            .map((p) => `<li class="ob-ficha-kanban" data-id="${p.id}"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">${p.id}</span></p><p class="ob-ficha-kanban__titulo">${p.cliente}</p></li>`)
            .join("")}</ul></section>`;
        })
        .join("")}</div>`;
    },
    async hace(caja, kit) {
      const tablero = $(".ob-tablero", caja);
      const primera = (col) => $(`[data-columna="${col}"] [data-id]`, tablero)?.dataset.id;
      for (const [de, a] of [["pendiente", "en-curso"], ["completado", "en-proceso"], ["en-curso", "completado"], ["en-proceso", "pendiente"]]) {
        O.tablero.mover(tablero, primera(de), a, 1);
        await kit.pausa(380);
      }
    }
  },
  {
    id: "tema",
    nombre: "Tema",
    al: "al cambiar de tema",
    mira: "La página pasa de noche a día, y vuelve",
    async hace(caja, kit) {
      const mio = O.tema.actual();
      O.tema.fijar(mio === "claro" ? "oscuro" : "claro");
      await kit.pausa(780);
      O.tema.fijar(mio);
      await kit.pausa(780);
    }
  },
  {
    id: "escribir",
    nombre: "Escribir",
    al: "al escribir",
    mira: "De la tecla al resultado, entre 10.000 pedidos",
    pon(caja) {
      const base = D.todos.map((p) => [p, normalizar(`${p.id} ${p.cliente} ${p.ciudad} ${p.producto}`)]);
      const muchos = Array.from({ length: 10000 }, (_, i) => base[i % base.length]);
      caja.innerHTML = `<div class="cat-flu-banco__buscar"><div class="ob-entrada-caja"><span class="ob-entrada-caja__icono">${ic("buscar")}</span><input class="ob-entrada" aria-label="Buscar" placeholder="Pedido, cliente o ciudad"></div><p class="ob-texto-3"></p><ul class="ob-lista ob-lista--lineas"></ul></div>`;
      const pintar = (t) => {
        const hay = muchos.filter(([, texto]) => texto.includes(t));
        $("p", caja).textContent = `${formatear(hay.length, 0)} de ${formatear(muchos.length, 0)}`;
        $("ul", caja).innerHTML = hay
          .slice(0, 6)
          .map(([p]) => `<li class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">${p.cliente}</p><p class="ob-lista__subtitulo">${p.id} · ${p.producto}</p></div><div class="ob-lista__fin">${formatear(p.valor, 0)}</div></li>`)
          .join("");
      };
      $("input", caja).addEventListener("input", (e) => pintar(normalizar(e.target.value)));
      pintar("");
    },
    async hace(caja, kit) {
      const campo = $("input", caja);
      const canal = new MessageChannel();
      for (const letra of "altamira") {
        const t0 = performance.now();
        campo.value += letra;
        campo.dispatchEvent(new Event("input", { bubbles: true }));
        // Un mensaje mandado desde el cuadro siguiente llega cuando ese cuadro ya se pintó
        await new Promise((listo) => {
          canal.port1.onmessage = listo;
          requestAnimationFrame(() => canal.port2.postMessage(0));
        });
        kit.teclas.push(performance.now() - t0);
        await kit.pausa(95);
      }
      canal.port1.close();
    }
  }
];

/* --- El equipo: lo que el navegador deja saber ------------------------------------------------- */
async function leerEquipo() {
  const nav = navigator;
  const ua = nav.userAgent;
  const datos = await nav.userAgentData?.getHighEntropyValues(["platformVersion", "architecture"]).catch(() => null);
  const mayor = parseInt(datos?.platformVersion, 10);
  let sistema = datos?.platform || (/Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "");
  // Windows 11 dice 13 o más; Windows 10, de 1 a 10
  if (sistema === "Windows" && mayor) sistema = mayor >= 13 ? "Windows 11" : "Windows 10";
  else if (mayor) sistema = `${sistema} ${mayor}`;
  const marca = datos?.brands?.filter((b) => !/not.?a.?brand/i.test(b.brand)).sort((a, b) => (a.brand === "Chromium") - (b.brand === "Chromium"))[0];
  const suelto = ua.match(/(Firefox|Edg|Version|Chrome)\/(\d+)/);
  const navegador = marca ? `${marca.brand} ${marca.version}` : suelto ? `${{ Version: "Safari", Edg: "Edge" }[suelto[1]] || suelto[1]} ${suelto[2]}` : "";
  let grafica = "";
  const gl = doc.createElement("canvas").getContext("webgl");
  if (gl) {
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    grafica = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  const pila = await nav.getBattery?.().catch(() => null);
  return {
    sistema,
    navegador,
    nucleos: nav.hardwareConcurrency || null,
    memoria: nav.deviceMemory || null,
    // «ANGLE (Intel, Intel(R) UHD Graphics 620 (0x5917) Direct3D11 vs_5_0 ps_5_0, D3D11)» → lo que importa
    grafica: grafica.replace(/^ANGLE \((?:[^,]+, )?(.*?)(?:, [^,]*)?\)$/, "$1").replace(/ANGLE Metal Renderer: |\s*\(0x[\da-f]+\)|\s+Direct3D\S*.*$/gi, ""),
    sinGrafica: /swiftshader|basic render|llvmpipe|software/i.test(grafica) || !grafica,
    energia: pila ? (pila.charging ? "Con cargador" : `Con batería, ${Math.round(pila.level * 100)} %`) : null
  };
}
const leerPantalla = () => ({ ancho: innerWidth, alto: innerHeight, escala: Math.round(devicePixelRatio * 100) });
const textoPantalla = (p) => `${p.ancho} × ${p.alto} · ${p.escala} %`;

/* --- La página --------------------------------------------------------------------------------- */
function fluidez(caja) {
  const dato = (n) => $(`[data-flu="${n}"]`, caja);
  const boton = $("[data-flu-medir]", caja);
  const copias = $$("[data-flu-copiar]", caja);
  const [copiar] = copias; // el de arriba: al terminar es el botón principal
  const cuerpo = $("[data-flu-escenas]", caja);
  const almacen = O.utilidades.almacen;
  let equipo = null;
  let r = null; // el último resultado
  let anterior = null; // el de antes, para comparar
  let interrumpida = false;

  // La acción de la página va en su cabecera, a la derecha, como en cualquier pantalla
  $(".ob-pagina__encabezado", caja.closest("[data-vista]")).append($("[data-flu-acciones]", caja));

  /* --- Decir el resultado con palabras --- */
  const parte = (x) => (x.cuadros ? (x.perdidos / x.cuadros) * 100 : 0);
  const porciento = (v) => `${formatear(v, v < 10 ? 1 : 0)} %`;
  function veredicto(x) {
    const peor = [...x.escenas].sort((a, b) => parte(b) - parte(a))[0];
    const { al } = ESCENAS.find((e) => e.id === peor.id);
    const p = parte(x);
    if (p < 1) return { estado: "completado", texto: "Fluido" };
    return p <= 5 ? { estado: "pendiente", texto: `Se nota ${al}` } : { estado: "vencido", texto: `Se traba ${al}` };
  }
  /** Lo raro del equipo, y qué hacer. */
  function avisos() {
    const lista = [];
    if (interrumpida) lista.push(["ambar", "La medida se cortó", "La ventana quedó detrás de otra y el navegador deja de dibujar. Mide otra vez sin cambiar de ventana."]);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      lista.push(["ambar", "Las animaciones están apagadas en este computador", "La medida las enciende solo mientras corre. En Windows se encienden para todo en Configuración, Accesibilidad, Efectos visuales, Efectos de animación."]);
    if (equipo?.sinGrafica) lista.push(["rojo", "El navegador no está usando la tarjeta gráfica", "Se enciende en Configuración, Sistema, «Usar aceleración gráfica cuando esté disponible». Después hay que reiniciar el navegador."]);
    if (r?.ritmo > 25) lista.push(["ambar", "El navegador dibuja la mitad de los cuadros", "Suele ser el ahorro de batería. Conecta el cargador y mide otra vez."]);
    if (r?.reposo > 5) lista.push(["ambar", "El computador ya estaba ocupado", `Perdió ${porciento(r.reposo)} de los cuadros sin que nada se moviera. Cierra otros programas y mide otra vez.`]);
    return lista;
  }
  const modoEfectos = () => {
    const guardado = almacen.leer("obsidiana:efectos") || "";
    return /^(plenos|ligeros)$/.test(guardado) ? guardado : "auto";
  };
  const nivelEfectos = () => (O.efectos.nivel() === "plenos" ? "Plenos" : "Ligeros");
  const porqueEfectos = () => {
    if (modoEfectos() !== "auto") return "Fijados a mano en este navegador.";
    return O.efectos.nivel() === "plenos" ? "Si dos ventanas seguidas abren a saltos, el sistema los baja solo." : "Los bajó el sistema: dos ventanas seguidas abrieron a saltos. En una semana vuelve a mirar.";
  };

  const cuando = (x) => new Date(x.fecha).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
  function informe() {
    const p = r?.pantalla || leerPantalla();
    const linea = (nombre, texto) => `${nombre.padEnd(10)} ${texto}`;
    const filas = [`Obsidiana ${O.version} · Fluidez · ${r ? cuando(r) : "sin medir"}`];
    if (r?.cuadros) {
      filas.push(
        linea("Resultado", `Perdió ${formatear(r.perdidos, 0)} de ${formatear(r.cuadros, 0)} cuadros (${porciento(parte(r))}). ${veredicto(r).texto}${anterior ? `. Antes, ${porciento(parte(anterior))}` : ""}`),
        linea("Peor", `${r.peor} ms en ${r.peorEn.toLowerCase()}. De la tecla al cuadro, ${r.tecla} ms (la peor, ${r.teclaPeor} ms)`),
        ...[0, 3, 6].map((i) => linea(i ? "" : "Escenas", r.escenas.slice(i, i + 3).map((e) => `${e.nombre} ${e.perdidos}/${e.cuadros} (${e.peor} ms)`).join(" · ")))
      );
    } else filas.push(linea("Resultado", r ? veredicto(r).texto : "—"));
    const hercios = r?.ritmo && Math.round(1000 / r.ritmo);
    filas.push(linea("Pantalla", `${hercios ? `${hercios} Hz${hercios > 65 ? ", contados a 60" : ""} · ` : ""}${textoPantalla(p)}`));
    if (equipo) {
      filas.push(
        linea("Equipo", [equipo.sistema, equipo.navegador, equipo.nucleos && `${equipo.nucleos} núcleos`, equipo.memoria && `${equipo.memoria} GB`, equipo.energia].filter(Boolean).join(" · ")),
        linea("Gráfica", equipo.grafica || "el navegador no la dice")
      );
    }
    filas.push(linea("Efectos", `${nivelEfectos()}, ${modoEfectos() === "auto" ? "los eligió el sistema" : "fijados a mano"} · tema ${O.tema.actual()} · en reposo pierde ${r?.reposo == null ? "—" : porciento(r.reposo)}`));
    avisos().forEach(([, titulo]) => filas.push(linea("Ojo", titulo)));
    return filas.join("\n");
  }
  /** Lo que devuelve window.__fluidez(): el resultado y todo lo que hace falta para entenderlo. */
  const entregar = () => ({ ...r, veredicto: veredicto(r).texto, equipo, efectos: { nivel: O.efectos.nivel(), modo: modoEfectos() }, avisos: avisos().map(([, titulo]) => titulo), informe: informe() });

  /* --- Pintar --- */
  /** Medidas y colores del lienzo, leídos una vez: preguntar entre trazo y trazo recalcula la página. */
  function lapiz(lienzo) {
    lienzo.style.setProperty("transition", "none", "important"); // con movimiento reducido el color se funde y se leería a medias
    const tonos = ["--grafica-carril", "--linea-hover", "--ambar", "--rojo"].map((token) => {
      lienzo.style.color = `var(${token})`;
      return getComputedStyle(lienzo).color;
    });
    lienzo.style.color = "";
    return { W: Math.round(lienzo.clientWidth * devicePixelRatio), H: Math.round(lienzo.clientHeight * devicePixelRatio), tonos };
  }
  /** Una barra por cuadro. Los que llegaron a tiempo se juntan en una franja; los tardíos sobresalen. */
  function tira(lienzo, saltos = [], ritmo = 0, { W, H, tonos: [franja, raya, tarde, muyTarde] } = lapiz(lienzo)) {
    if (!W) return;
    lienzo.width = W;
    lienzo.height = H;
    const c = lienzo.getContext("2d");
    const cada = cadencia(ritmo);
    const base = Math.round(H * 0.3); // lo que mide un cuadro a tiempo
    c.fillStyle = franja;
    c.fillRect(0, H - base, W, base);
    c.fillStyle = raya;
    c.fillRect(0, H - base - 1, W, 1);
    saltos.forEach((s, i) => {
      if (s < cada * 1.5) return;
      const x = Math.round((i / saltos.length) * W);
      const h = Math.min(H, Math.round((base * s) / cada));
      c.fillStyle = s < cada * 4 ? tarde : muyTarde;
      c.fillRect(x, H - h, Math.max(2, Math.round(((i + 1) / saltos.length) * W) - x - 1), h);
    });
  }
  const lienzos = () => $$("canvas", cuerpo);
  function dibujarTiras() {
    const todos = lienzos();
    const uno = lapiz(todos[0]);
    todos.forEach((l, i) => tira(l, r?.escenas[i]?.saltos, r?.ritmo, uno));
  }
  cuerpo.innerHTML = ESCENAS.map(
    (e) =>
      `<tr><td class="cat-flu__escena">${e.nombre}</td><td data-ancho data-tono="secundario">${e.mira}</td><td data-ancho data-alineacion="derecha" data-tono="secundario">—</td><td data-alineacion="derecha">—</td><td data-alineacion="derecha" data-tono="secundario">—</td><td><canvas class="cat-flu__tira" role="img" aria-label="Sin medir"></canvas></td></tr>`
  ).join("");

  function pintarFilas() {
    $$("tr", cuerpo).forEach((tr, i) => {
      const e = r?.escenas[i];
      if (!e) return;
      const [, , cuadros, perdidos, peor] = tr.cells;
      cuadros.textContent = formatear(e.cuadros, 0);
      perdidos.textContent = formatear(e.perdidos, 0);
      perdidos.toggleAttribute("data-tarde", parte(e) >= 1);
      peor.textContent = formatear(e.peor, 0);
      $("canvas", tr).setAttribute("aria-label", `${e.perdidos} de ${e.cuadros} cuadros perdidos`);
    });
  }
  const cifra = (n, valor) => O.cifra(dato(n), valor);
  function pintar() {
    if (r?.cuadros) {
      const v = veredicto(r);
      cifra("perdidos", r.perdidos);
      dato("cuadros").textContent = `de ${formatear(r.cuadros, 0)}`;
      dato("veredicto").innerHTML = `<span class="ob-estado" data-estado="${v.estado}"><span class="ob-glifo"></span>${v.texto}</span><span>${porciento(parte(r))}${anterior ? `, antes ${porciento(parte(anterior))}` : ""}</span>`;
      cifra("peor", r.peor);
      dato("peor-en").textContent = `En ${r.peorEn.toLowerCase()}. Lo normal, ${formatear(cadencia(r.ritmo), 0)}`;
      cifra("tecla", r.tecla);
    }
    if (r?.ritmo) cifra("hercios", Math.round(1000 / r.ritmo));
    pintarFilas();
    $("span", boton).textContent = r ? "Medir otra vez" : "Medir este computador";
    boton.classList.toggle("ob-boton--primario", !r);
    boton.classList.toggle("ob-boton--secundario", !!r);
    copiar.hidden = !r;
  }
  function pintarEquipo() {
    const p = leerPantalla();
    dato("pantalla").textContent = textoPantalla(p);
    const filas = [
      ["Sistema", equipo?.sistema],
      ["Navegador", equipo?.navegador],
      ["Procesador", equipo?.nucleos && `${equipo.nucleos} núcleos`],
      ["Memoria", equipo?.memoria && `${equipo.memoria} GB`],
      ["Gráfica", equipo?.grafica],
      ["Pantalla", textoPantalla(p)],
      ["Energía", equipo?.energia],
      ["Última medida", r ? cuando(r) : "Todavía no"]
    ];
    $("[data-flu-equipo]", caja).innerHTML = filas.map(([n, v]) => `<div class="ob-descripcion__par"><dt>${n}</dt><dd>${escapar(v || (equipo ? "El navegador no lo dice" : "—"))}</dd></div>`).join("");
    $("[data-flu-nivel]", caja).textContent = nivelEfectos();
    $("[data-flu-porque]", caja).textContent = porqueEfectos();
    $("[data-flu-avisos]", caja).innerHTML = avisos()
      .map(([tono, titulo, texto]) => `<div class="ob-banner" data-tono="${tono}" role="status"><span class="ob-banner__icono">${ic("alerta")}</span><div class="ob-banner__cuerpo"><p class="ob-banner__titulo">${titulo}</p><p class="ob-banner__texto">${texto}</p></div></div>`)
      .join("");
    $("[data-flu-informe]", caja).textContent = informe();
  }

  /* --- El banco: la ventana donde corren las escenas --------------------------------------------- */
  let banco = null;
  let dialogo = null;
  function armarBanco() {
    if (banco) return;
    const p = D.pedidos[0];
    const molde = doc.createElement("template");
    molde.innerHTML =
      `<div class="ob-ventana cat-flu-banco" hidden aria-label="Midiendo este computador"><header class="ob-ventana__encabezado"><div class="ob-ventana__titulos"><p class="ob-ventana__antetitulo"></p><h2 class="ob-ventana__titulo"></h2></div><div class="ob-ventana__acciones"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar data-ob-foco-inicial>Parar</button></div></header><div class="cat-flu-banco__escena"></div><ol class="cat-flu-banco__pie">${ESCENAS.map((e) => `<li><span>${e.nombre}</span><canvas aria-hidden="true"></canvas></li>`).join("")}</ol></div>` +
      `<div class="ob-dialogo" hidden aria-label="Un pedido"><div class="ob-dialogo__encabezado"><h2 class="ob-dialogo__titulo">${p.id}, ${p.cliente}</h2><p class="ob-dialogo__descripcion">${p.producto}, ${formatear(p.cantidad, 0)} u. Entrega el ${p.entrega}.</p></div><div class="ob-dialogo__cuerpo"><dl class="ob-descripcion"><div class="ob-descripcion__par"><dt>Valor</dt><dd>USD ${formatear(p.valor, 0)}</dd></div><div class="ob-descripcion__par"><dt>Responsable</dt><dd>${p.responsable}</dd></div></dl></div><div class="ob-dialogo__pie"><div class="ob-dialogo__pie-acciones"><button type="button" class="ob-boton ob-boton--primario" data-ob-cerrar>Cerrar</button></div></div></div>`;
    [banco, dialogo] = molde.content.children;
    doc.body.append(banco, dialogo);
    banco.addEventListener("ob:cerrar", (e) => e.target === banco && turno++);
  }
  let turno = 0; // cerrar el banco lo cambia, y con eso se corta la prueba
  let enCurso = null;
  const SALIR = {}; // la señal con la que una escena se corta

  async function medir() {
    if (enCurso) await enCurso.catch(() => {});
    armarBanco();
    const mio = ++turno;
    const sigue = () => {
      if (mio !== turno) throw SALIR;
    };
    const kit = {
      dialogo,
      teclas: [],
      pausa: (ms) => espera(ms).then(sigue),
      async durante(ms, cada) {
        const t0 = performance.now();
        for (let p = 0; p < 1; ) {
          p = Math.min(1, ((await new Promise(requestAnimationFrame)) - t0) / ms);
          sigue();
          cada(Math.max(0, p));
        }
      }
    };
    const escena = $(".cat-flu-banco__escena", banco);
    const pasos = $$(".cat-flu-banco__pie li", banco);
    const rotular = (arriba, titulo) => (($(".ob-ventana__antetitulo", banco).textContent = arriba), ($(".ob-ventana__titulo", banco).textContent = titulo));
    // Primero la ventana de la escena, si está abierta: así el foco vuelve al botón y no se pierde
    const parar = () => {
      O.modal.cerrar(dialogo, true);
      O.modal.cerrar(banco, true);
    };
    // El ratón de quien mira no entra en la cuenta. Escape, esconder la pestaña y «Atrás» la detienen
    const callar = (e) => e.isTrusted && e.stopPropagation();
    const escape = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      e.preventDefault();
      parar();
    };
    const esconder = () => {
      if (!doc.hidden) return;
      interrumpida = true;
      parar();
    };
    const tema = O.tema.actual();
    const movimientoAntes = raiz.dataset.movimiento;
    interrumpida = false;
    window.addEventListener("pointermove", callar, true);
    window.addEventListener("keydown", escape, true);
    doc.addEventListener("visibilitychange", esconder);
    doc.addEventListener("ob:vista", parar);
    raiz.dataset.movimiento = "pleno"; // aquí se viene a ver moverse, también si el equipo lo tiene apagado
    try {
      pasos.forEach((li) => li.removeAttribute("data-paso"));
      rotular("Mirando la pantalla", "Deja esta ventana al frente");
      escena.innerHTML = '<p class="cat-flu-banco__espera">Van a pasar nueve escenas en unos 15 segundos. No hay que tocar nada.</p>';
      O.modal.abrir(banco, { disparador: boton, origen: boton });
      await kit.pausa(560);
      const ritmo = await O.movimiento.ritmo();
      sigue();
      const cada = cadencia(ritmo);
      const contar = async (hacer) => {
        const { saltos, perdidos, peor } = await O.movimiento.medir(hacer, cada);
        return { cuadros: Math.round(saltos.reduce((s, d) => s + d, 0) / cada), perdidos, peor, saltos: saltos.map((s) => Math.round(s * 10) / 10) };
      };
      const quieta = await contar(() => espera(350)); // sin que nada se mueva: lo que ya venía ocupado
      sigue();
      const escenas = [];
      for (const [i, e] of ESCENAS.entries()) {
        rotular(`${i + 1} de ${ESCENAS.length}`, e.nombre);
        pasos[i].setAttribute("data-paso", "va");
        if (e.pon) {
          e.pon(escena);
          O.iniciar(escena);
        }
        await kit.pausa(150);
        let falla = null;
        const cuenta = await contar(() => e.hace(escena, kit).catch((error) => (falla = error)));
        if (falla) throw falla;
        sigue();
        escenas.push({ id: e.id, nombre: e.nombre, ...cuenta });
        pasos[i].setAttribute("data-paso", "hecho");
        tira($("canvas", pasos[i]), cuenta.saltos, ritmo);
      }
      const suma = (k) => escenas.reduce((s, e) => s + e[k], 0);
      const peor = [...escenas].sort((a, b) => b.peor - a.peor)[0];
      const teclas = kit.teclas.sort((a, b) => a - b);
      anterior = r?.cuadros ? r : null;
      r = {
        version: O.version,
        fecha: new Date().toISOString(),
        cuadros: suma("cuadros"),
        perdidos: suma("perdidos"),
        peor: peor.peor,
        peorEn: peor.nombre,
        tecla: Math.round(teclas[Math.floor(teclas.length / 2)]),
        teclaPeor: Math.round(teclas.at(-1)),
        ritmo: Math.round(ritmo * 100) / 100,
        reposo: Math.round(parte(quieta) * 10) / 10,
        escenas,
        pantalla: leerPantalla()
      };
      almacen.guardar(CLAVE_FLUIDEZ, JSON.stringify({ r, anterior: anterior && { ...anterior, escenas: [] } }));
      equipo = await leerEquipo();
      $(".ob-app__contenido").scrollTop = 0;
      O.modal.cerrar(banco, { hacia: $("[data-flu-resultado]", caja) }); // el banco se vuelve la cifra
      await espera(quieto() ? 0 : 200);
      pintar();
      pintarEquipo();
      dibujarTiras();
      if (!quieto()) lienzos().forEach((l, i) => l.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 420, delay: i * 40, fill: "backwards", easing: estilo(raiz, "--curva") }));
      copiar.focus({ preventScroll: true });
      O.anunciar(`${veredicto(r).texto}. Perdió ${r.perdidos} de ${r.cuadros} cuadros`);
      return entregar();
    } catch (error) {
      if (error !== SALIR) throw error;
      pintarEquipo();
      return null;
    } finally {
      window.removeEventListener("pointermove", callar, true);
      window.removeEventListener("keydown", escape, true);
      doc.removeEventListener("visibilitychange", esconder);
      doc.removeEventListener("ob:vista", parar);
      if (movimientoAntes) raiz.dataset.movimiento = movimientoAntes;
      else delete raiz.dataset.movimiento;
      if (O.tema.actual() !== tema) O.tema.fijar(tema);
      O.luz.apagar();
      setTimeout(() => (escena.innerHTML = ""), 400);
    }
  }
  const pedir = () => (enCurso = medir());
  medirFluidez = pedir;
  boton.addEventListener("click", pedir);
  copias.forEach((b) =>
    b.addEventListener("click", async () => {
      try {
        await O.copiar(informe());
        O.boton.estado(b, "listo");
        setTimeout(() => O.boton.estado(b, "reposo"), 1600);
      } catch {
        O.aviso({ titulo: "No se pudo copiar", descripcion: "Selecciona el texto del informe, más abajo, y cópialo a mano.", tono: "error" });
      }
    })
  );

  const efectos = $("[data-flu-efectos]", caja);
  O.segmentado.elegir(efectos, modoEfectos());
  efectos.addEventListener("ob:cambio", (e) => {
    O.efectos.fijar(e.detail.valor);
    pintarEquipo();
  });
  doc.addEventListener("ob:tema", () => cuerpo.clientWidth && !banco?.dataset.estado && requestAnimationFrame(dibujarTiras));
  // La primera vez también pasa por aquí, cuando la página ya tiene su tamaño
  new ResizeObserver(() => cuerpo.clientWidth && (dibujarTiras(), pintarEquipo())).observe(cuerpo);

  // Si aquí ya se midió, se ve lo último
  try {
    const guardado = JSON.parse(almacen.leer(CLAVE_FLUIDEZ));
    if (guardado?.r?.escenas?.length === ESCENAS.length) ({ r, anterior } = guardado);
  } catch {
    /* sin resultado guardado */
  }
  pintar();
  // Preguntar por la tarjeta gráfica no es gratis: se deja para cuando la página ya entró
  espera(600)
    .then(leerEquipo)
    .then((e) => ((equipo = e), pintarEquipo()));
}

/* ---------------------------------------------------------------------------------------- */
/* Tablas de pedidos: la muestra con páginas y la pantalla Pedidos                             */
/* ---------------------------------------------------------------------------------------- */
const estado = (id, texto) => `<span class="ob-estado" data-estado="${id}"><span class="ob-glifo"></span>${texto}</span>`;
const LISTA_ESTADOS = D.ESTADOS.map((e) => e.join(":")).join(",");
const celdaEstado = (p) => estado(p.estado, p.estadoTexto);
const deHtml = (html) => {
  const t = doc.createElement("template");
  t.innerHTML = html;
  return t.content.firstElementChild;
};
const { sumar: sumarDias, enTexto } = D.fechas;
/** Lunes y domingo de una semana de 2026: «S51» va del 14 al 20 de diciembre. */
const diasDeSemana = (s) => {
  const lunes = sumarDias("2025-12-29", (Number(s.slice(1)) - 1) * 7);
  return [lunes, sumarDias(lunes, 6)];
};

/* Las opciones de los filtros y de los selectores se escriben antes de que el sistema arranque la vista */
const OPCIONES_DE = {
  estado: () => D.ESTADOS.map(([id, texto]) => [id, texto]),
  semana: () =>
    D.porSemana()
      .reverse()
      .map(({ semana }) => [semana, semana, O.fecha.rango(...diasDeSemana(semana)).replace(/ \d{4}/g, "")])
};
const opcionesPor = (clave) =>
  OPCIONES_DE[clave]?.() ||
  D.cuenta(D.pedidos, clave)
    .map(({ nombre }) => [nombre, nombre || `Sin ${clave}`])
    .sort((a, b) => !a[0] - !b[0] || a[1].localeCompare(b[1], "es"));
$$("template").forEach((t) => {
  $$("[data-t-opciones]", t.content).forEach((panel) => {
    panel.innerHTML = opcionesPor(panel.dataset.tOpciones)
      .map(
        ([valor, texto, nota]) =>
          `<label class="ob-filtros__opcion"><span class="ob-casilla"><input type="checkbox" value="${escapar(valor)}"></span><span class="ob-filtros__opcion-texto">${escapar(texto)}</span>${nota ? `<span class="ob-texto-3">${nota}</span>` : ""}<span class="ob-filtros__cuenta"></span></label>`
      )
      .join("");
  });
  $$("[data-t-lista]", t.content).forEach((sel) => sel.insertAdjacentHTML("beforeend", D[sel.dataset.tLista].filter(Boolean).map((x) => `<option>${escapar(x)}</option>`).join("")));
});

/** Un servidor de mentira: tarda lo que tarda uno y falla si no hay red. */
async function subir() {
  await espera(420 + Math.random() * 480);
  if (!navigator.onLine) throw new Error("sin red");
}

const GRUPOS = [["todos", "Todos"], ["vencido", "Vencidos", "rombo", "--rojo"], ["en-curso", "En curso", "cursor", "--cursor"], ["en-proceso", "En proceso", "medio", "--acento"], ["pendiente", "Pendientes", "anillo", "--ambar"], ["completado", "Completados", "lleno", "--verde"], ["anulado", "Anulados", "guion", "--gris-estado"]];
const URGENCIA = Object.fromEntries(D.ESTADOS.map(([id], i) => [id, i]));
/** Primero lo que hay que atender y, dentro de eso, lo que vence antes; de lo ya cerrado, lo más reciente. */
const porUrgencia = (a, b) => {
  const cerrado = ["completado", "anulado"].includes(a.estado);
  return URGENCIA[a.estado] - URGENCIA[b.estado] || (cerrado ? b.fecha.localeCompare(a.fecha) : a.fecha.localeCompare(b.fecha)) || a.id.localeCompare(b.id);
};

function tablaPedidos(caja) {
  const conPaginas = caja.dataset.catTabla === "completa"; // la muestra; la pantalla lleva todas las filas
  const marco = $(".ob-tabla-marco", caja);
  const cuerpo = $("tbody", marco);
  const filtros = $("[data-ob-filtros]", caja);
  const tira = $("[data-t-tira]", caja);
  const buscador = $("[data-t-buscar]", caja);
  // La muestra juega con una copia; lo que se cambia en la pantalla queda para las demás
  const datos = conPaginas ? D.pedidos.map((p) => ({ ...p })) : D.pedidos;
  const e = { pagina: 0, texto: "", sel: {}, estado: "todos", orden: conPaginas ? { id: "valor", dir: "descending" } : null };

  /* --- Cada pedido tiene su fila y es siempre la misma: cambiarla de sitio no la vuelve a crear --- */
  const filas = new Map();
  const pedidoDe = new Map();
  const fila = (p) => {
    if (!filas.has(p)) {
      const tr = deHtml(
        `<tr data-fila data-id="${p.id}"${p.estado === "anulado" ? " data-no-suma" : ""}><td data-elegir></td><td data-fija data-codigo><div class="ob-tabla__celda-fija">${p.id}</div></td><td>${escapar(p.cliente)}</td>` +
          `<td data-editable="estado" data-opciones="${LISTA_ESTADOS}">${celdaEstado(p)}</td><td data-tono="secundario">${escapar(conPaginas ? p.ciudad : p.producto)}</td>` +
          `<td data-alineacion="derecha" data-editable="numero">${formatear(p.cantidad, 0)}</td><td data-alineacion="derecha" data-editable="numero">${p.valor ? formatear(p.valor, 0) : ""}</td>` +
          `<td data-editable="lista" data-opciones="${D.PERSONAS.filter(Boolean).join(",")}">${escapar(p.responsable)}</td><td data-tono="secundario">${p.entrega}</td></tr>`
      );
      filas.set(p, tr);
      pedidoDe.set(p.id, p);
    }
    return filas.get(p);
  };

  /** Lo que dice la fila, otra vez desde los datos: el pedido pudo cambiar en otra pantalla. */
  const refrescar = (p) => {
    const tr = filas.get(p);
    if (!tr) return;
    tr.toggleAttribute("data-no-suma", p.estado === "anulado");
    const est = $(".ob-estado", tr);
    if (est.dataset.estado !== p.estado) O.estado(est, p.estado, p.estadoTexto);
    [[2, p.cliente], [4, conPaginas ? p.ciudad : p.producto], [5, formatear(p.cantidad, 0)], [6, p.valor ? formatear(p.valor, 0) : ""], [7, p.responsable], [8, p.entrega]].forEach(([i, texto]) => {
      const td = tr.cells[i];
      if (td.textContent.trim() === (texto || "—")) return;
      td.textContent = texto; // si queda vacía, actualizar() le pone su raya
      td.setAttribute("data-guardada", "");
      setTimeout(() => td.removeAttribute("data-guardada"), 1140);
    });
  };

  /* --- Qué se ve --- */
  const cumple = (p, sin) => {
    const t = normalizar(e.texto);
    return (
      (!t || normalizar(`${p.id} ${p.cliente} ${p.ciudad} ${p.producto} ${p.responsable}`).includes(t)) &&
      (sin === "estado" || e.estado === "todos" || p.estado === e.estado) &&
      Object.entries(e.sel).every(([k, v]) => k === sin || v.includes(p[k]))
    );
  };
  // La pantalla es la del mes; al pedir una semana se busca también en las de antes
  const base = (sin) => (!conPaginas && e.sel.semana && sin !== "semana" ? D.todos : datos);
  const visibles = () => {
    const l = base().filter((p) => cumple(p));
    if (!e.orden) return l.sort(porUrgencia);
    const { id, dir } = e.orden;
    if (!dir) return l;
    const signo = dir === "descending" ? -1 : 1;
    const valor = (p) => (id === "estado" ? URGENCIA[p.estado] : p[id]);
    return l.sort((a, b) => signo * (typeof valor(a) === "number" ? valor(a) - valor(b) : String(valor(a)).localeCompare(String(valor(b)), "es")));
  };
  const porPagina = () => Math.max(4, Math.floor(($(".ob-tabla-desplazable", marco).clientHeight - $("thead", marco).offsetHeight) / (parseFloat(estilo($("table", marco), "--alto-fila")) || 46)));
  const plural = (n) => `${formatear(n, 0)} ${n === 1 ? "pedido" : "pedidos"}`;
  const pie = $("[data-t-pie]", caja);
  const pintarPie = (l = visibles()) => {
    if (conPaginas) return;
    const todos = base().length;
    const n = $$("tbody tr[data-fila]:not([hidden])", marco).length; // las que están puestas: al completar varias, siguen ahí aunque ya no cumplan el filtro
    pie.innerHTML = n === todos ? `<b>${todos}</b> pedidos` : `<b>${n}</b> de ${todos}`;
  };
  /** Pone las filas que tocan. `quieta`: mientras se escribe no se mueven, que distrae. */
  const pintar = (quieta) => {
    const l = visibles();
    if (conPaginas) {
      const n = porPagina();
      const total = Math.max(1, Math.ceil(l.length / n));
      e.pagina = Math.min(e.pagina, total - 1);
      const desde = e.pagina * n;
      const v = l.slice(desde, desde + n);
      const r = D.resumen(l);
      marco.dataset.total = l.length;
      $('th[data-id="cantidad"]', marco).dataset.sumaTotal = r.unidades;
      $('th[data-id="valor"]', marco).dataset.sumaTotal = r.valor;
      O.tabla.poner(marco, v.map(fila), { quieta });
      pie.innerHTML = l.length ? `<b>${desde + 1}–${desde + v.length}</b> de ${plural(l.length)}` : "Sin pedidos";
      $("[data-t-conteo]", caja).textContent = l.length === datos.length ? plural(l.length) : `${l.length} de ${datos.length}`;
      paginas.fijar(e.pagina, total);
    } else O.tabla.poner(marco, l.map(fila), { quieta });
    pintarPie(l);
    pintarTira();
    pintarContexto();
  };
  const desdeElPrincipio = (quieta) => ((e.pagina = 0), pintar(quieta));
  const paginas = conPaginas && O.paginacion($("[data-t-paginas]", caja), { pagina: 0, total: 1, alCambiar: (p) => ((e.pagina = p), pintar(true)) });

  /* --- La tira cuenta lo que hay con los demás filtros puestos: cada número es lo que se encuentra al tocarlo --- */
  function pintarTira() {
    if (!tira) return;
    const r = D.resumen(base().filter((p) => cumple(p, "estado")));
    const n = (id) => (id === "todos" ? r.total : r.porEstado[id].n);
    const debajo = (id) => (id === "anulado" ? "no suman" : `${formatear(id === "todos" ? r.unidades : r.porEstado[id].unidades, 0)} u`);
    if (!tira.childElementCount) {
      tira.innerHTML = GRUPOS.map(
        ([id, nombre, forma, tono]) =>
          `<button type="button" class="ob-tira__elemento" aria-pressed="${id === "todos"}" data-valor="${id}"><span class="ob-tira__etiqueta">${forma ? `<span class="ob-glifo" data-forma="${forma}" style="--ob-glifo: var(${tono})"></span>` : ""}${nombre}</span><span class="ob-tira__valor"><span class="ob-tira__numero" data-ob-cifra="${n(id)}">${n(id)}</span><span class="ob-tira__secundario">${debajo(id)}</span></span></button>`
      ).join("");
      tira.setAttribute("data-ob-tira", ""); // arranca ahora, que ya tiene sus casillas
      O.iniciar(tira);
      tira.addEventListener("ob:cambio", (ev) => ((e.estado = ev.detail.valor), desdeElPrincipio()));
      return;
    }
    $$(".ob-tira__elemento", tira).forEach((b) => {
      b.toggleAttribute("data-cat-cero", !n(b.dataset.valor));
      O.cifra($(".ob-tira__numero", b), n(b.dataset.valor));
      $(".ob-tira__secundario", b).textContent = debajo(b.dataset.valor);
    });
  }
  let porSubir = 0;
  function pintarContexto() {
    const el = $("[data-t-contexto]", caja);
    if (!el) return;
    const semanas = e.sel.semana || [];
    const { hoy } = D.resumen(datos);
    const cuando = semanas.length === 1 ? O.fecha.rango(...diasDeSemana(semanas[0])) : semanas.length ? `${semanas.length} semanas` : "Diciembre de 2026";
    const que = porSubir ? `${porSubir} ${porSubir === 1 ? "cambio" : "cambios"} por subir` : !semanas.length && hoy ? `${hoy} ${hoy === 1 ? "entrega" : "entregas"} hoy` : "";
    el.textContent = [cuando, que].filter(Boolean).join(" · ");
  }
  doc.addEventListener("ob:por-subir", (ev) => ((porSubir = ev.detail.cuantos), pintarContexto()));

  buscador.addEventListener("input", () => ((e.texto = buscador.value), desdeElPrincipio(true)));
  $("[data-t-densidad]", caja)?.addEventListener("ob:cambio", (ev) => (($("table", marco).dataset.densidad = ev.detail.valor), pintar(true)));
  doc.addEventListener("ob:filtros", (ev) => ev.target === filtros && ((e.sel = ev.detail.seleccion), desdeElPrincipio(), contarOpciones()));
  // Cada opción dice cuántos hay con lo demás que ya está puesto: al abrir y con cada marca
  filtros.addEventListener("ob:abrir", () => contarOpciones());
  const contarOpciones = () =>
    $$("[data-t-opciones]", filtros).forEach((panel) => {
      const clave = panel.dataset.tOpciones;
      const cuenta = new Map(D.cuenta((clave === "semana" && !conPaginas ? D.todos : base(clave)).filter((p) => cumple(p, clave)), clave).map((c) => [c.nombre, c.n]));
      $$(".ob-filtros__opcion:not(.ob-filtros__opcion--todo)", panel).forEach((o) => ($(".ob-filtros__cuenta", o).textContent = cuenta.get($("input", o).value) || 0));
    });
  if (conPaginas) marco.addEventListener("ob:orden", (ev) => ((e.orden = { id: ev.detail.id, dir: ev.detail.direccion }), pintar()));

  /* --- Cambiar --- */
  const cambioDatos = () => {
    pintarPie();
    pintarTira();
    pintarContexto();
    O.tabla.actualizar(marco); // las sumas
    if (!conPaginas) doc.dispatchEvent(new CustomEvent("cat:pedidos", { detail: { de: marco } })); // las demás pantallas vuelven a contar
  };
  if (!conPaginas) doc.addEventListener("cat:pedidos", (ev) => {
    if (ev.detail?.de === marco) return;
    [...filas.keys()].forEach(refrescar);
    O.tabla.actualizar(marco);
    pintarPie();
    pintarTira();
    pintarContexto();
  });
  const ponerEstado = (p, id) => {
    Object.assign(p, { estado: id, estadoTexto: D.ESTADOS.find((x) => x[0] === id)[1], entrega: id === "anulado" ? "" : enTexto(p.fecha) });
    fila(p).toggleAttribute("data-no-suma", id === "anulado");
    fila(p).cells[8].textContent = p.entrega;
  };
  marco.addEventListener("ob:editar", (ev) => {
    const { id, columna, valor, opcion, esperar } = ev.detail;
    const p = pedidoDe.get(id);
    // Los datos cambian cuando el servidor contesta; mientras tanto la celda cuenta en qué va
    esperar(
      subir().then(() => {
        if (columna === "estado") ponerEstado(p, opcion);
        else p[columna] = ["cantidad", "valor"].includes(columna) ? O.utilidades.leerNumero(valor) || 0 : valor;
        cambioDatos();
      })
    );
  });
  /** Varios a la vez: la luz sale de una fila y cada estado cambia cuando le llega. Devuelve cómo deshacerlo. */
  const cambiar = (lista, id, desde) => {
    const antes = new Map(lista.map((p) => [p, p.estado]));
    const pasar = (a, desdeFila) => {
      a.forEach((nuevo, p) => ponerEstado(p, nuevo));
      O.tabla.onda(marco, [...a.keys()].map(fila), (f) => {
        const p = pedidoDe.get(f.dataset.id);
        O.estado($(".ob-estado", f), p.estado, p.estadoTexto);
      }, desdeFila);
      cambioDatos();
    };
    pasar(new Map(lista.map((p) => [p, id])), desde);
    return () => pasar(antes);
  };
  const exportarA = (como, boton, n) => (como === "papel" ? window.print() : exportar(boton, false, n));
  caja.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-t-lote]");
    if (!b) return;
    const el = O.tabla.elegidas(marco);
    const lista = el.todas ? visibles() : el.ids.map((id) => pedidoDe.get(id));
    const n = lista.length;
    const accion = b.dataset.tLote;
    if (accion === "exportar") return exportarA("excel", b, n);
    const volver = cambiar(lista, accion);
    O.tabla.soltar(marco);
    O.aviso({ titulo: `${plural(n)} ${accion}${n === 1 ? "" : "s"}`, tono: "exito", accion: { texto: "Deshacer", alHacer: volver } });
  });
  const menu = $(`#${cuerpo.dataset.obMenuContextual}`);
  menu.addEventListener("ob:seleccion", (ev) => {
    const que = ev.detail.elemento.dataset.tMenu;
    const f = ev.detail.contexto.objetivo.closest("tr[data-id]");
    const p = f && pedidoDe.get(f.dataset.id);
    if (!p || !que) return;
    if (que === "abrir") abrirPedido(p, f, alGuardar);
    else if (que === "copiar") O.copiar(p.id).then(() => O.aviso({ titulo: `Copiado: ${p.id}`, tono: "exito", duracion: 2000 }));
    else if (que === "estado") $(`[data-valor="${p.estado}"]`, tira).click();
    else O.aviso({ titulo: `Pedido ${p.id} anulado`, accion: { texto: "Deshacer", alHacer: cambiar([p], "anulado", f) } });
  });

  /* --- Abrir uno y guardarlo: la ventana vuelve a su fila y el guion pasa por lo que cambió --- */
  const alGuardar = conPaginas ? (p, nuevo) => (Object.assign(p, nuevo, { entrega: p.estado === "anulado" ? "" : enTexto(nuevo.fecha), semana: D.fechas.semanaDe(nuevo.fecha) }), refrescar(p), cambioDatos()) : guardarPedido;
  marco.addEventListener("ob:abrir", (ev) => ev.target === marco && abrirPedido(pedidoDe.get(ev.detail.id), ev.detail.origen, alGuardar));

  pintarTira();
  pintar();
  if (conPaginas) {
    // En papel van todas, no la página que se estaba viendo
    doc.addEventListener("ob:imprimir", () => O.tabla.poner(marco, visibles().map(fila), { quieta: true }));
    doc.addEventListener("ob:impreso", () => pintar(true));
    return;
  }
  pantallaPedidos({ caja, marco, tira, menu, datos, fila, pedidoDe, cambioDatos, visibles, filtros, buscador, exportarA, pintar });
}

/* ---------------------------------------------------------------------------------------- */
/* Lo que solo tiene la pantalla: exportar, crear y recibir un filtro de otra pantalla         */
/* ---------------------------------------------------------------------------------------- */
function pantallaPedidos({ caja, marco, tira, menu, datos, fila, pedidoDe, cambioDatos, visibles, filtros, buscador, exportarA, pintar }) {
  // Aquí los avisos se paran encima del renglón de totales: abajo taparían justo la suma que se está mirando
  const conTotales = (si) => doc.body.toggleAttribute("data-cat-con-totales", si);
  doc.addEventListener("ob:vista", (ev) => conTotales(ev.detail.id === "pantalla-pedidos"));
  conTotales(true);

  const botonExportar = $('[data-ob-menu="pp-exportar"]', caja);
  $("#pp-exportar").addEventListener("ob:seleccion", (ev) => exportarA(ev.detail.elemento.dataset.tExportar, botonExportar, visibles().length));

  // El estado ya se filtra en la tira: en su columna, el menú ofrece lo mismo que tocarla
  caja.addEventListener(
    "contextmenu",
    (ev) => {
      const td = ev.target.closest('td[data-editable="estado"]');
      if (!td) return;
      const nombre = GRUPOS.find(([id]) => id === $(".ob-estado", td).dataset.estado)[1].toLowerCase();
      $("[data-ob-filtrar]", menu).innerHTML = `<button type="button" class="ob-menu__elemento" role="menuitem" data-t-menu="estado">${ic("filtro")}<span class="ob-menu__texto">Solo ${nombre}</span></button><div class="ob-menu__separador" role="separator"></div>`;
    },
    true
  );

  /* Crear: el pedido entra a los datos, su fila cae arriba y la ventana se convierte en ella */
  const forma = $("#pp-nuevo");
  const campo = (n) => forma.elements[n];
  // Cada vez que se abre, empieza en blanco y sin los errores de la vez pasada
  forma.addEventListener("ob:abrir", () => {
    forma.reset();
    $$("select", forma).forEach((s) => O.selector.actualizar(s));
    O.fecha.fijar($("[data-ob-fecha]", forma), "2027-01-15");
  });
  forma.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (!O.campo.revisar(forma)) return;
    const fecha = $("[data-ob-fecha]", forma).dataset.valor;
    const numero = Math.max(...datos.map((p) => Number(p.id.slice(3)))) + 1;
    const p = {
      id: `PE-${numero}`, cliente: campo("cliente").value, producto: campo("producto").value, estado: "pendiente", estadoTexto: "Pendiente",
      cantidad: Number(campo("cantidad").value) || 0, valor: O.utilidades.leerNumero(campo("valor").value) || 0,
      ciudad: "", medio: "", responsable: campo("responsable").value, fecha, semana: D.fechas.semanaDe(fecha), entrega: enTexto(fecha), pagado: false
    };
    datos.push(p);
    D.todos.push(p);
    O.tabla.recibir(marco, fila(p), { desde: forma });
    cambioDatos();
    const quitar = () => {
      [datos, D.todos].forEach((l) => l.splice(l.indexOf(p), 1));
      pintar();
      cambioDatos();
    };
    O.aviso({ titulo: `${p.id} creado`, tono: "exito", accion: { texto: "Deshacer", alHacer: quitar } });
  });

  /*
   * Desde otra pantalla: document.dispatchEvent(new CustomEvent("cat:ver-semana", { detail: { semana: "S51", rect, color } }))
   * Deja solo los pedidos de esa semana y la barra que se tocó (su rectángulo y su color) viaja hasta volverse la ficha.
   */
  verSemana = ({ semana, rect, color }) => {
    const todos = $('[data-valor="todos"]', tira);
    if (todos.getAttribute("aria-pressed") !== "true") todos.click();
    if (buscador.value) {
      buscador.value = "";
      buscador.dispatchEvent(new Event("input", { bubbles: true }));
    }
    O.filtros.poner(filtros, "semana", semana, { desde: rect && { rect, cara: color || "var(--acento)" } });
  };
}
/* La pantalla puede no estar armada todavía cuando llega el pedido: se espera a que esté y entra ya filtrada */
let verSemana = null;
doc.addEventListener("cat:ver-semana", async (ev) => {
  const { rect, color } = ev.detail;
  // Mientras cambia la pantalla, la barra se queda donde estaba: es lo único que no se mueve
  const quieta = !rect || quieto() ? null : deHtml(`<i class="ob-viajero" aria-hidden="true" style="left: ${rect.left}px; top: ${rect.top}px; width: ${rect.width}px; height: ${rect.height}px; --ob-de: ${color || "var(--acento)"}; --ob-radio: 4px"></i>`);
  if (quieta) doc.body.append(quieta);
  const vista = $('[data-vista="pantalla-pedidos"]');
  for (let i = 0; i < 60 && (!verSemana || vista.hidden); i++) await espera(16);
  // La pantalla solo aparece: si además subiera, la barra mediría mal a dónde llegar
  vista.getAnimations().forEach((a) => a.finish());
  // Las que esperaban quietas, esta y la del Panel, se quitan: en el aire va una sola
  $$(".ob-viajero").forEach((v) => v.remove());
  verSemana?.(ev.detail);
});

/* ---------------------------------------------------------------------------------------- */
/* La ventana de un pedido: una sola para todo el catálogo                                     */
/* ---------------------------------------------------------------------------------------- */
/** Guarda lo que se cambió en la ventana, desde la pantalla que sea, y se puede deshacer. */
function guardarPedido(p, nuevo) {
  const claves = Object.keys(nuevo).filter((k) => nuevo[k] !== (p[k] ?? ""));
  if (!claves.length) return;
  const antes = Object.fromEntries(claves.map((k) => [k, p[k] ?? ""]));
  const poner = (como) => {
    Object.assign(p, como);
    Object.assign(p, { entrega: p.estado === "anulado" ? "" : enTexto(p.fecha), semana: D.fechas.semanaDe(p.fecha) });
    doc.dispatchEvent(new CustomEvent("cat:pedidos"));
  };
  poner(Object.fromEntries(claves.map((k) => [k, nuevo[k]])));
  O.aviso({ titulo: `${p.id} guardado`, tono: "exito", accion: { texto: "Deshacer", alHacer: () => poner(antes) } });
}
/** `alGuardar(pedido, cambios)`: solo si quien la abre trabaja con una copia; si no, se guarda en los datos. */
function abrirPedido(p, origen, alGuardar = guardarPedido) {
  let v = doc.getElementById("ventana-pedido");
  if (!v) {
    v = doc.createElement("form");
    v.className = "ob-ventana";
    v.id = "ventana-pedido";
    v.noValidate = true;
    v.hidden = true;
    doc.body.append(v);
    // Con algo cambiado, Escape pregunta antes de perderlo
    v.addEventListener("input", () => v.setAttribute("data-sucia", ""));
    v.addEventListener("ob:cambio", (ev) => ev.target.matches("[data-ob-fecha], [data-ob-numero]") && v.setAttribute("data-sucia", ""));
  }
  v.innerHTML = htmlPedido(p);
  v.removeAttribute("data-sucia");
  O.iniciar(v);
  v.noValidate = true;
  v.onsubmit = (ev) => {
    ev.preventDefault();
    if (!O.campo.revisar(v)) return;
    const valor = (n) => $(`#vp-${n}`, v).value.trim();
    alGuardar?.(p, { cliente: valor("cliente"), producto: valor("producto"), cantidad: Number(valor("cantidad")), ciudad: valor("ciudad"), nota: valor("nota"), fecha: $("[data-ob-fecha]", v).dataset.valor });
    O.modal.cerrar(v, true);
  };
  if (origen) O.modal.abrir(v, { disparador: origen, origen });
  return v;
}
/** Por dónde ha pasado el pedido. Lo que falta va sin tono. */
function hitosDe(p) {
  const lugar = p.ciudad || "su ciudad";
  const pasos = [
    ["Pedido confirmado", enTexto(sumarDias(p.fecha, -21)), "verde"],
    ["En fabricación", `Desde el ${D.fechas.diaCorto(sumarDias(p.fecha, -15))}`, "verde"],
    [`Sale para ${lugar}`, enTexto(sumarDias(p.fecha, -2)), "verde"],
    [`Entrega en ${lugar}`, enTexto(p.fecha), "verde"]
  ];
  const va = { pendiente: 0, "en-proceso": 1, "en-curso": 2, vencido: 2, completado: 4 }[p.estado];
  if (p.estado === "anulado") return [pasos[0], ["Pedido anulado", "No se fabricó", "rojo"]];
  return pasos.map(([que, cuando, tono], i) => [que, p.estado === "vencido" && i === 3 ? `Era para el ${cuando}` : cuando, i < va ? tono : i === va ? (p.estado === "vencido" ? "ambar" : "vivo") : p.estado === "vencido" && i === 3 ? "rojo" : ""]);
}
const hito = ([que, cuando, tono]) =>
  `<li class="ob-hito"${tono ? ` data-tono="${tono}"${tono === "vivo" ? " data-vivo" : ""}` : " data-previsto"}><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">${escapar(que)}</p><p class="ob-hito__meta">${escapar(cuando)}</p></div></li>`;
const htmlPedido = (p) => `
  <div class="ob-ventana__encabezado">
    <div class="ob-ventana__titulos"><div class="ob-ventana__antetitulo"><span class="ob-codigo">${p.id}</span>${celdaEstado(p)}</div><h2 class="ob-ventana__titulo">${escapar([p.cliente, p.producto.toLowerCase().replace("led", "LED")].filter(Boolean).join(", "))}</h2></div>
    <div class="ob-ventana__acciones"><button type="button" class="ob-boton ob-boton--icono" aria-label="Cerrar" data-ob-cerrar>${ic("cerrar")}</button></div>
  </div>
  <div class="ob-ventana__cuerpo">
    <div class="ob-ventana__carril">
      <div class="ob-ventana__pestanas" role="tablist" aria-label="Secciones" data-ob-pestanas>
        <button type="button" class="ob-ventana__pestana" role="tab" aria-selected="true" aria-controls="vp-general">${ic("documento")}General</button>
        <button type="button" class="ob-ventana__pestana" role="tab" aria-selected="false" aria-controls="vp-entrega">${ic("camion")}Entrega</button>
        <button type="button" class="ob-ventana__pestana" role="tab" aria-selected="false" aria-controls="vp-actividad">${ic("historial")}Actividad</button>
      </div>
      <dl class="ob-ventana__resumen"><div><dt>Cantidad</dt><dd>${formatear(p.cantidad, 0)} unidades</dd></div><div><dt>Valor</dt><dd>${p.valor ? `USD ${formatear(p.valor, 0)}` : "—"}</dd></div><div><dt>Entrega</dt><dd>${p.entrega || "—"}</dd></div></dl>
    </div>
    <div class="ob-ventana__contenido">
      <div class="ob-ventana__panel" id="vp-general"><div class="ob-formulario" style="--columnas: 2">
        <div class="ob-campo ob-formulario__ancho"><label class="ob-etiqueta" for="vp-cliente">Cliente</label><input class="ob-entrada" id="vp-cliente" value="${escapar(p.cliente)}" required data-error="Escribe para quién es"></div>
        <div class="ob-campo"><label class="ob-etiqueta" for="vp-producto">Producto</label><input class="ob-entrada" id="vp-producto" value="${escapar(p.producto)}"></div>
        <div class="ob-campo"><label class="ob-etiqueta" for="vp-cantidad">Cantidad</label><div class="ob-numero" data-ob-numero><input class="ob-entrada" id="vp-cantidad" type="number" value="${p.cantidad}" min="1" step="1" required data-error="Pon al menos una unidad"></div></div>
        <div class="ob-campo"><label class="ob-etiqueta" for="vp-fecha">Entrega</label><div class="ob-fecha" data-ob-fecha data-valor="${p.fecha}"><input class="ob-entrada" id="vp-fecha" placeholder="dd/mm/aaaa" required data-error="Ponle una fecha de entrega"></div></div>
        <div class="ob-campo"><label class="ob-etiqueta" for="vp-ciudad">Ciudad</label><input class="ob-entrada" id="vp-ciudad" value="${escapar(p.ciudad)}"></div>
        <div class="ob-campo ob-formulario__ancho"><label class="ob-etiqueta" for="vp-nota">Nota para bodega</label><textarea class="ob-area" id="vp-nota" rows="3">${escapar(p.nota || "")}</textarea></div>
      </div></div>
      <div class="ob-ventana__panel" id="vp-entrega" hidden><ol class="ob-linea-tiempo">${hitosDe(p).map(hito).join("")}</ol></div>
      <div class="ob-ventana__panel" id="vp-actividad" hidden><ol class="ob-linea-tiempo">${[[`${p.responsable || "Ana Navarro"} confirmó la fecha`, enTexto(sumarDias(p.fecha, -20)), "acento"], ["Pedido creado", enTexto(sumarDias(p.fecha, -21)), "verde"]].map(hito).join("")}</ol></div>
    </div>
  </div>
  <div class="ob-ventana__pie"><span class="ob-ventana__nota"><kbd class="ob-tecla ob-tecla--sm">Esc</kbd>cierra</span><div class="ob-ventana__pie-acciones"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar>Cancelar</button><button type="submit" class="ob-boton ob-boton--primario">Guardar cambios</button></div></div>`;
abrirPedido(D.pedidos[0]);


/* ---------------------------------------------------------------------------------------- */
/* Tablas: las muestras pequeñas                                                                */
/* ---------------------------------------------------------------------------------------- */
const MUESTRAS_TABLA = {
  /* La celda dice en qué va: la red se elige a mano */
  "[data-cat-red]"(caja) {
    let red = "bien";
    const tabla = $("[data-ob-tabla]", caja);
    const contar = $("[data-por-subir]", caja);
    caja.addEventListener("ob:cambio", (ev) => {
      if (!ev.target.matches("[data-ob-segmentado]")) return;
      const antes = red;
      red = ev.detail.valor;
      // Lo mismo que hace el navegador cuando se va la red y cuando vuelve
      if ((red === "sin") !== (antes === "sin")) window.dispatchEvent(new Event(red === "sin" ? "offline" : "online"));
    });
    tabla.addEventListener("ob:editar", (ev) =>
      ev.detail.esperar(
        espera(1100).then(() => {
          if (red !== "bien") throw new Error(red);
        })
      )
    );
    doc.addEventListener("ob:por-subir", (ev) => (contar.textContent = ev.detail.cuantos ? `${ev.detail.cuantos} por subir` : ""));
    // Al salir de la página la red de mentira se arregla
    doc.addEventListener("ob:vista", (ev) => ev.detail.id !== "tablas" && red !== "bien" && O.segmentado.elegir($("[data-ob-segmentado]", caja), "bien"));
  },
  /* Lo nuevo cae en su sitio */
  "[data-cat-llegan]"(caja) {
    const tabla = $("[data-ob-tabla]", caja);
    let sigue = 0;
    const fila = (id) => {
      const p = D.pedidos[(sigue++ * 7) % 48];
      return `<tr data-fila data-id="${id}"><td data-codigo>${id}</td><td>${escapar(p.cliente)}</td><td>${estado("pendiente", "Pendiente")}</td><td data-alineacion="derecha">${formatear(p.valor, 0)}</td></tr>`;
    };
    let numero = 26058;
    const otra = () => fila(`PE-${numero++}`);
    $("tbody", tabla).innerHTML = Array.from({ length: 4 }, otra).reverse().join("");
    O.tabla.actualizar(tabla);
    $("[data-crear]", caja).addEventListener("click", (ev) => O.tabla.recibir(tabla, otra(), { desde: ev.currentTarget }));
    let esperan = 0;
    $("[data-llegan]", caja).addEventListener("click", () => {
      esperan += 3;
      O.tabla.llegaron(tabla, 3, () => {
        const filas = Array.from({ length: esperan }, otra).reverse();
        esperan = 0;
        return filas;
      });
    });
  },
  /* Un dato se vuelve filtro */
  "[data-cat-dato]"(caja) {
    const tabla = $("[data-ob-tabla]", caja);
    const filtros = $("[data-ob-filtros]", caja);
    const semana = D.pedidos.filter((p) => ["S51", "S52"].includes(p.semana) && p.entrega).sort((a, b) => a.fecha.localeCompare(b.fecha));
    $("tbody", tabla).innerHTML = semana.map((p) => `<tr data-fila data-id="${p.id}"><td data-codigo>${p.id}</td><td>${escapar(p.cliente)}</td><td>${p.ciudad}</td><td data-tono="secundario">${D.fechas.diaCorto(p.fecha)}</td></tr>`).join("");
    O.tabla.actualizar(tabla);
    // Cada opción dice cuántos hay aquí; las que no están se van
    ["cliente", "ciudad"].forEach((clave) => {
      const cuenta = new Map(D.cuenta(semana, clave).map((c) => [c.nombre, c.n]));
      $$(`[data-t-opciones="${clave}"] .ob-filtros__opcion:not(.ob-filtros__opcion--todo)`, filtros).forEach((o) => {
        const n = cuenta.get($("input", o).value);
        n ? ($(".ob-filtros__cuenta", o).textContent = n) : o.remove();
      });
    });
    tabla.addEventListener("click", (ev) => {
      const celda = ev.target.closest("td");
      const columna = $$("th", tabla)[celda?.cellIndex]?.dataset.id;
      if (columna) O.filtros.poner(filtros, columna, celda.textContent, { desde: celda });
    });
    doc.addEventListener("ob:filtros", (ev) => {
      if (ev.target !== filtros) return;
      const { cliente, ciudad } = ev.detail.seleccion;
      O.tabla.filtrar(tabla, ({ cells }) => (!cliente || cliente.includes(cells[1].textContent)) && (!ciudad || ciudad.includes(cells[2].textContent)));
    });
  },
  /* Miles de filas: se arman al pedirlas */
  "[data-cat-miles]"(caja) {
    const tabla = $("[data-ob-tabla]", caja);
    const buscar = $("input", caja);
    const puestas = $("[data-puestas]", caja);
    const armar = (n) => {
      const t = doc.createElement("tbody");
      t.innerHTML = Array.from({ length: n }, (_, i) => {
        const p = D.todos[i % D.todos.length];
        const id = `PE-${26062 - n + i}`;
        return `<tr data-fila data-id="${id}"><td data-codigo>${id}</td><td>${p.cliente}</td><td data-tono="secundario">${p.ciudad}</td><td data-alineacion="derecha">${formatear(p.valor + ((i * 37) % 900), 0)}</td><td data-tono="secundario">${enTexto(p.fecha)}</td></tr>`;
      }).join("");
      return [...t.children].reverse();
    };
    const contar = () => (puestas.textContent = `${$$("tr[data-fila]:not([hidden])", tabla).length} en el documento`);
    const filtrar = (quieta) => {
      const texto = normalizar(buscar.value);
      O.tabla.filtrar(tabla, (f) => !texto || normalizar(`${f.dataset.id} ${f.cells[1].textContent}`).includes(texto), { quieta });
      contar();
    };
    const poner = (n) => {
      O.tabla.poner(tabla, armar(n), { quieta: true });
      filtrar(true);
    };
    poner(Number($('[aria-checked="true"]', caja).dataset.valor));
    caja.addEventListener("ob:cambio", (ev) => ev.target.matches("[data-ob-segmentado]") && poner(Number(ev.detail.valor)));
    buscar.addEventListener("input", () => filtrar(true));
    tabla.addEventListener("ob:orden", contar);
    $(".ob-tabla-desplazable", tabla).addEventListener("scroll", contar, { passive: true });
  }
};
doc.addEventListener("ob:vista", function preparar(ev) {
  if (ev.detail.id !== "tablas") return;
  doc.removeEventListener("ob:vista", preparar);
  // Cada una se arma cuando está por verse: abrir la página cuesta lo mismo tenga una muestra o diez
  const faltan = new Map(Object.entries(MUESTRAS_TABLA).flatMap(([sel, fn]) => $$(sel, ev.detail.vista).map((caja) => [caja, fn])));
  const armar = (caja) => {
    ojo.unobserve(caja);
    faltan.get(caja)?.(caja);
    faltan.delete(caja);
  };
  const ojo = new IntersectionObserver((l) => l.forEach((x) => x.isIntersecting && armar(x.target)), { rootMargin: "240px" });
  [...faltan.keys()].forEach((caja) => ojo.observe(caja));
  doc.addEventListener("ob:imprimir", () => [...faltan.keys()].forEach(armar));
});

/* ---------------------------------------------------------------------------------------- */
/* Centros de costo: el árbol y su detalle                                                      */
/* ---------------------------------------------------------------------------------------- */
const centro = (id, padre, nombre, responsable, presupuesto, gastado, pesos, movimientos) => ({ id, padre, nombre, responsable, presupuesto, gastado, pesos, movimientos });
const CENTROS = [
  centro("operacion", "", "Operación", "Ana Navarro"),
  centro("norte", "operacion", "Bodega norte", "Ana Navarro", 48000, 31250, [6, 6, 7, 8, 7, 8, 9, 8, 9, 10, 12, 11], ["Arriendo de montacargas", "Energía", "Estibas"]),
  centro("puerto", "operacion", "Patio del puerto", "Bruno Salas", 92000, 88400, [7, 7, 8, 8, 9, 8, 8, 9, 9, 10, 9, 14], ["Bodegaje de contenedores", "Vigilancia", "Grúa"]),
  centro("transporte", "operacion", "Transporte", "Diego Mora"),
  centro("propia", "transporte", "Flota propia", "Diego Mora", 61000, 40120, [9, 8, 9, 7, 8, 8, 9, 8, 7, 9, 10, 8], ["Combustible", "Llantas", "Peajes"]),
  centro("terceros", "transporte", "Terceros", "Carla Ríos", 35000, 12900, [2, 3, 4, 3, 5, 6, 8, 9, 10, 12, 16, 22], ["Flete a Medellín", "Flete a Cali", "Seguro de carga"]),
  centro("administracion", "", "Administración", "Carla Ríos"),
  centro("nomina", "administracion", "Nómina", "Ana Navarro", 140000, 118300, [8, 8, 8, 8, 8, 9, 8, 8, 8, 8, 8, 11], ["Quincena", "Seguridad social", "Horas extra"]),
  centro("legal", "administracion", "Legal", "Carla Ríos", 18000, 4600, [4, 0, 9, 0, 0, 14, 3, 0, 8, 0, 6, 12], ["Contrato de Nordika", "Notaría", "Registro de marca"]),
  centro("ventas", "", "Ventas", "Bruno Salas"),
  centro("comisiones", "ventas", "Comisiones", "Bruno Salas", 54000, 47900, [5, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 14], ["Cierre de Altamira", "Cierre de Tessera", "Cierre de Corvel"]),
  centro("ferias", "ventas", "Ferias", "Carla Ríos", 22000, 9300, [0, 2, 14, 3, 0, 0, 5, 1, 16, 4, 0, 3], ["Muestras", "Transporte del stand", "Impresos"]),
  centro("compras", "", "Compras", "Diego Mora"),
  centro("empaques", "compras", "Empaques", "Bruno Salas", 30000, 21700, [6, 6, 7, 7, 8, 8, 8, 9, 9, 10, 12, 13], ["Cajas de cartón", "Película estirable", "Etiquetas"]),
  centro("repuestos", "compras", "Repuestos", "Diego Mora", 16000, 16900, [3, 4, 5, 4, 6, 9, 7, 8, 9, 12, 14, 19], ["Batería de montacargas", "Rodillos", "Correas"])
];
const DIAS_DE_MOVIMIENTO = ["2026-12-21", "2026-12-18", "2026-12-15"];
const centroDe = (id) => CENTROS.find((c) => c.id === id);
const rutaDe = (c) => (c.padre ? [rutaDe(centroDe(c.padre)), centroDe(c.padre).nombre].filter(Boolean).join(" › ") : "");
/** Un centro con sus cuentas. El que tiene hijos no guarda números: los suma. */
function cuentasDe(id) {
  const c = centroDe(id);
  const hijos = CENTROS.filter((x) => x.padre === id).map((x) => cuentasDe(x.id));
  if (hijos.length) {
    const suma = (clave) => hijos.reduce((s, h) => s + h[clave], 0);
    const movimientos = hijos.flatMap((h) => h.movimientos).sort((a, b) => b.dia.localeCompare(a.dia) || b.valor - a.valor).slice(0, 3);
    const hojas = suma("hojas");
    return { ...c, hojas, ruta: `Suma de ${hojas} centros`, presupuesto: suma("presupuesto"), gastado: suma("gastado"), meses: hijos[0].meses.map((_, i) => hijos.reduce((s, h) => s + h.meses[i], 0)), movimientos };
  }
  // El gasto del año se reparte por mes según sus pesos; diciembre cuadra lo que falte
  const total = c.pesos.reduce((s, x) => s + x, 0);
  const meses = c.pesos.slice(0, 11).map((x) => Math.round((c.gastado * x) / total));
  meses.push(c.gastado - meses.reduce((s, x) => s + x, 0));
  const movimientos = c.movimientos.map((que, i) => ({ que, dia: DIAS_DE_MOVIMIENTO[i], valor: Math.round(meses[11] * [0.46, 0.27, 0.13][i]) }));
  return { ...c, hojas: 1, ruta: rutaDe(c), meses, movimientos };
}
/** Un texto cambia sin saltar: el viejo sube y se va, el nuevo llega de abajo. `turno` escalona varios. */
function relevar(el, texto, turno = 0) {
  if (el.__texto === undefined) el.__texto = el.textContent;
  if (el.__texto === texto) return;
  el.__texto = texto;
  if (quieto()) return (el.textContent = texto);
  const curva = estilo(raiz, "--curva");
  el.animate([{}, { opacity: 0, translate: "0 -6px" }], { duration: 110, delay: turno * 26, easing: "ease-in", fill: "forwards" }).finished.then((sale) => {
    el.textContent = el.__texto;
    sale.cancel();
    el.animate([{ opacity: 0, translate: "0 6px" }, {}], { duration: 260, easing: curva });
  });
}
function arbol(vista) {
  const detalle = $("[data-cat-centro]", vista);
  const en = (que) => $(`[data-cat-c="${que}"]`, detalle);
  vista.addEventListener("ob:elegir", (e) => {
    const c = cuentasDe(e.detail.id);
    const parte = c.gastado / c.presupuesto;
    const queda = c.presupuesto - c.gastado;
    relevar(en("nombre"), c.nombre);
    relevar(en("ruta"), c.ruta, 1);
    relevar(en("responsable"), c.responsable, 1);
    const cara = en("avatar");
    cara.dataset.tono = D.PERSONAS.indexOf(c.responsable) + 1;
    relevar(cara, iniciales(c.responsable), 1);
    // Lo mismo con otros números: las cifras ruedan, la barra y las doce columnas viajan a su valor
    O.cifra(en("gastado"), c.gastado);
    O.cifra(en("presupuesto"), c.presupuesto);
    O.cifra(en("parte"), Math.round(parte * 100));
    O.progreso(en("barra"), parte);
    en("barra").dataset.tono = parte > 1 ? "rojo" : parte >= 0.9 ? "ambar" : "acento";
    relevar(en("queda"), queda < 0 ? `Se pasó por USD ${formatear(-queda, 0)}` : `Quedan USD ${formatear(queda, 0)}`, 1);
    O.graficas.barras(en("meses"), { valores: c.meses });
    O.anunciar(`${c.nombre}: gastado USD ${formatear(c.gastado, 0)} de ${formatear(c.presupuesto, 0)}, ${Math.round(parte * 100)} %`);
    c.movimientos.forEach((m, i) => {
      const [que, dia, valor] = $$("[data-cat-m]", en("movimientos").children[i]);
      relevar(que, m.que, i + 1);
      relevar(dia, D.fechas.diaCorto(m.dia), i + 1);
      relevar(valor, formatear(m.valor, 0), i + 1);
    });
  });
}

/* ---------------------------------------------------------------------------------------- */
/* Del tablero al cronograma: cinco tareas y dos maneras de verlas                              */
/* ---------------------------------------------------------------------------------------- */
function mudarse(caja) {
  const tablero = $(".ob-tablero", caja);
  const crono = $(".ob-cronograma", caja);
  const TAREAS = [
    ["M-4", "por-hacer", "Transporte", "AN", 1, "26", "29", null],
    ["M-5", "por-hacer", "Montaje en sitio", "DM", 4, "28", "31", null],
    ["M-2", "en-curso", "Control de calidad", "CR", 3, "17", "22", 0.7],
    ["M-3", "en-curso", "Empacar y cargar", "BS", 2, "21", "24", 0.3],
    ["M-1", "hecho", "Fabricar paneles", "DM", 4, "14", "18", 1]
  ];
  const TONOS = { "por-hacer": "neutra", "en-curso": "en-curso", hecho: "completado" };
  const ficha = ([id, etapa, que, quien, tono, desde, hasta, va]) =>
    `<li class="ob-ficha-kanban" data-id="${id}"${etapa === "en-curso" ? ` style="--ob-avance: ${va}"` : ""}><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">${id}</span>Altamira</p><p class="ob-ficha-kanban__titulo">${que}</p>` +
    `<div class="ob-ficha-kanban__pie"><span>${desde} al ${hasta} dic</span><span class="ob-avatar ob-avatar--sm" data-tono="${tono}">${quien}</span></div></li>`;
  tablero.innerHTML = [["por-hacer", "Por hacer"], ["en-curso", "En curso"], ["hecho", "Hecho"]]
    .map(([id, nombre]) => {
      const suyas = TAREAS.filter((t) => t[1] === id);
      return `<section class="ob-columna" data-columna="${id}"><header class="ob-columna__cabeza"><h4 class="ob-columna__titulo">${nombre}</h4><span class="ob-columna__cuenta">${suyas.length}</span></header><ul class="ob-columna__lista">${suyas.map(ficha).join("")}</ul></section>`;
    })
    .join("");
  O.tablero.actualizar(tablero);
  const filas = [...TAREAS]
    .sort((a, b) => a[5] - b[5])
    .map(([id, etapa, nombre, quien, tonoQuien, desde, hasta, avance]) => ({ id, nombre, quien, tonoQuien, desde: `2026-12-${desde}`, hasta: `2026-12-${hasta}`, avance, tono: TONOS[etapa] }));
  $("[data-ob-segmentado]", caja).addEventListener("ob:cambio", ({ detail: { valor } }) => {
    const [sale, entra] = valor === "cronograma" ? [tablero, crono] : [crono, tablero];
    O.movimiento.mudar(sale, entra, () => {
      sale.hidden = true;
      entra.hidden = false;
      if (entra === crono) O.cronograma(crono, { desde: "2026-12-14", hasta: "2026-12-31", hoy: D.HOY, festivos: ["2026-12-25"], filas });
    });
  });
}

/* ---------------------------------------------------------------------------------------- */
/* Despachos: una sola lista. De ella salen el tablero, el cronograma, la semana y las cuentas  */
/* ---------------------------------------------------------------------------------------- */
const ETAPAS = [
  { id: "por-hacer", nombre: "Por hacer", tono: "neutra", vacio: "Nada por hacer" },
  { id: "en-curso", nombre: "En curso", tono: "en-curso", vacio: "Suelta aquí lo que empieces" },
  { id: "revision", nombre: "Revisión", tono: 3, tope: 3, vacio: "Todo revisado" },
  { id: "despachado", nombre: "Despachado", tono: "completado", vacio: "Suelta aquí lo que ya salió" }
];
const PEDIDO_DE = new Map(D.pedidos.map((p) => [p.id, p]));
/** Un despacho es una tarea de un pedido: el cliente, quién responde y la cantidad salen de él. */
const despacho = (id, pedido, etapa, desde, vence, que, mas) => {
  const p = PEDIDO_DE.get(`PE-${pedido}`);
  return { id, pedido: p, etapa, desde: `2026-12-${desde}`, vence: `2026-12-${vence}`, que: que.replace("#", formatear(p.cantidad, 0)), quien: p.responsable, avance: 0, ...mas };
};
const DESPACHOS = [
  despacho("D-201", 26015, "por-hacer", 21, 22, "Reservar cupo del barco a Lima"),
  despacho("D-204", 26030, "por-hacer", 22, 23, "Pedir certificado de origen"),
  despacho("D-207", 26017, "por-hacer", 23, 24, "Pedir guía aérea a Quito"),
  despacho("D-208", 26023, "por-hacer", 23, 24, "Apartar camión para Cali"),
  despacho("D-206", 26060, "por-hacer", 23, 26, "Cotizar flete a Medellín"),
  despacho("D-198", 26014, "en-curso", 19, 22, "Cargar # paneles", { avance: 0.6, donde: "En bodega" }),
  despacho("D-200", 26052, "en-curso", 21, 22, "Descargar en Panamá", { avance: 0.3, donde: "En puerto" }),
  despacho("D-199", 26024, "en-curso", 21, 23, "Empacar # estanterías", { avance: 0.45, donde: "En bodega" }),
  despacho("D-202", 26026, "en-curso", 22, 24, "Empacar # señales", { avance: 0.2, donde: "En taller" }),
  despacho("D-190", 26043, "revision", 16, 23, "Aduana de Guadalajara", { avance: 0.8 }),
  despacho("D-193", 26033, "revision", 21, 23, "Certificado de calidad", { avance: 0.9 }),
  despacho("D-195", 26035, "revision", 22, 26, "Factura de exportación", { avance: 0.5 }),
  despacho("D-187", 26034, "despachado", 18, 22, "Alfombra a Medellín", { avance: 1, salio: "2026-12-22" }),
  despacho("D-186", 26041, "despachado", 16, 22, "# señales a Santiago", { avance: 1, salio: "2026-12-22" }),
  despacho("D-185", 26029, "despachado", 19, 21, "Sillas a Bogotá, camión 2", { avance: 1, salio: "2026-12-21" }),
  despacho("D-184", 26029, "despachado", 17, 21, "Sillas a Bogotá, camión 1", { avance: 1, salio: "2026-12-21" }),
  despacho("D-183", 26027, "despachado", 15, 21, "# estanterías a Cali", { avance: 1, salio: "2026-12-21" }),
  despacho("D-182", 26056, "despachado", 18, 21, "# señales a Cali", { avance: 1, salio: "2026-12-21" })
];
const ABIERTO = (d) => d.etapa !== "despachado";
ponerCuenta("despachos", DESPACHOS.filter(ABIERTO).length);
const NOMBRE_DIA = (iso) => `${D.DIAS[D.fechas.aFecha(iso).getUTCDay()]} ${Number(iso.slice(8))}`;
const iniciales = (nombre) => nombre.split(" ").map((x) => x[0]).join("");
const avatar = (nombre) => `<span class="ob-avatar ob-avatar--sm" data-tono="${D.PERSONAS.indexOf(nombre) + 1}" title="${nombre}">${iniciales(nombre)}</span>`;

function despachos(caja) {
  const { HOY, fechas } = D;
  const tablero = $("[data-pd-tablero]", caja);
  const crono = $("[data-pd-cronograma]", caja);
  const boton = $("[data-pd-nuevo]", caja);
  const buscar = $("[data-pd-buscar]", caja);
  const lunes = fechas.sumar(HOY, 1 - (fechas.aFecha(HOY).getUTCDay() || 7));
  const dias = Array.from({ length: 6 }, (_, i) => fechas.sumar(lunes, i));
  const FESTIVOS = ["2026-12-25"];
  const de = (id) => DESPACHOS.find((d) => d.id === id);
  const etapaDe = (d) => ETAPAS.find((e) => e.id === d.etapa);
  let vista = "tablero";
  let dia = "";

  /* --- La ficha --- */
  const cuando = (d) => {
    if (d.etapa === "despachado") return `<span class="ob-estado" data-estado="completado"><span class="ob-glifo"></span>Salió ${d.salio === HOY ? "hoy" : d.salio === fechas.sumar(HOY, -1) ? "ayer" : `el ${NOMBRE_DIA(d.salio)}`}</span>`;
    const donde = d.etapa === "en-curso" ? `<span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>${d.donde || "Empezó hoy"}</span>` : "";
    if (d.vence === HOY) return `${donde}<span class="ob-insignia" data-tono="ambar">Vence hoy</span>`;
    if (d.vence < HOY) return `${donde}<span class="ob-insignia" data-tono="rojo">Venció el ${NOMBRE_DIA(d.vence)}</span>`;
    return `${donde}<span>${d.vence <= dias[5] ? NOMBRE_DIA(d.vence) : fechas.diaCorto(d.vence)}</span>`;
  };
  const dentro = (d) =>
    `<p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">${d.id}</span>${escapar(d.pedido?.cliente || "")}</p><p class="ob-ficha-kanban__titulo">${escapar(d.que)}</p><div class="ob-ficha-kanban__pie">${cuando(d)}${avatar(d.quien)}</div>`;
  const vestir = (ficha, d) => {
    const enMarcha = d.etapa === "en-curso" || d.etapa === "revision";
    ficha.style.setProperty("--ob-avance", enMarcha ? d.avance : 0);
    ficha.style.setProperty("--ob-tono", d.etapa === "revision" ? "var(--grafica-3)" : "var(--cursor)");
  };
  const pintarTablero = () => {
    tablero.innerHTML = ETAPAS.map(
      (e) =>
        `<section class="ob-columna" data-columna="${e.id}"${e.tope ? ` data-tope="${e.tope}"` : ""}><header class="ob-columna__cabeza"><h2 class="ob-columna__titulo">${e.nombre}</h2><span class="ob-columna__cuenta"></span></header>` +
        `<ul class="ob-columna__lista" data-vacio="${e.vacio}">${DESPACHOS.filter((d) => d.etapa === e.id).map((d) => `<li class="ob-ficha-kanban" data-id="${d.id}">${dentro(d)}</li>`).join("")}</ul></section>`
    ).join("");
    $$(".ob-ficha-kanban", tablero).forEach((f) => vestir(f, de(f.dataset.id)));
    O.tablero.actualizar(tablero);
  };

  /* --- El cronograma: arriba lo recién creado, después lo abierto por fecha y al final lo que ya salió --- */
  const pintarCronograma = (nueva) => {
    const orden = [...DESPACHOS].sort((a, b) => !!b.nuevo - !!a.nuevo || (a.etapa === "despachado") - (b.etapa === "despachado") || a.vence.localeCompare(b.vence) || a.desde.localeCompare(b.desde));
    const datos = {
      desde: "2026-12-14",
      hasta: "2026-12-31",
      hoy: HOY,
      festivos: FESTIVOS,
      nombreLimite: "Entrega al cliente",
      filas: orden.map((d) => ({
        id: d.id,
        nombre: d.que,
        detalle: d.pedido?.cliente,
        quien: iniciales(d.quien),
        tonoQuien: D.PERSONAS.indexOf(d.quien) + 1,
        desde: d.desde,
        hasta: d.vence,
        avance: d.avance || null, // sin empezar no hay porcentaje: la barra dice cuántos días pide
        tono: etapaDe(d).tono,
        limite: d.pedido && d.pedido.estado !== "completado" ? d.pedido.fecha : null
      }))
    };
    if (nueva) O.cronograma.recibir(crono, datos, { id: nueva.id, desde: boton });
    else O.cronograma(crono, datos);
  };
  const PINTAR = { tablero: pintarTablero, cronograma: pintarCronograma };
  const PANEL = { tablero, cronograma: crono };

  /* --- La semana: cada día con su carga, un trazo por despacho; lleno si ya salió --- */
  const contados = () => DESPACHOS.filter((d) => d.que); // la que se está escribiendo todavía no cuenta
  const delDia = (x) => contados().filter((d) => !x || d.vence === x);
  const salidos = (x) => delDia(x).filter((d) => d.etapa === "despachado").length;
  const pintarCarga = (el, x) => {
    const n = delDia(x).length;
    if (el.children.length !== n) el.innerHTML = "<i></i>".repeat(n);
    [...el.children].forEach((t, i) => t.toggleAttribute("data-salio", i < salidos(x)));
  };
  $("[data-pd-semana]", caja).innerHTML = `<div class="ob-tira ob-tira--seguida cat-semana" role="group" aria-label="Filtrar por día" data-ob-tira style="--columnas: 7">${["", ...dias]
    .map((x) => {
      const libre = FESTIVOS.includes(x);
      const nombre = x ? NOMBRE_DIA(x) : `Semana ${fechas.semanaDe(HOY).slice(1)}`;
      return (
        `<button type="button" class="ob-tira__elemento" aria-pressed="${!x}" data-valor="${x}"${libre ? " disabled" : ""}><span class="ob-tira__etiqueta">${nombre.charAt(0).toUpperCase()}${nombre.slice(1)}${x === HOY ? '<span class="ob-cursor"></span><span class="ob-solo-lector">, hoy</span>' : ""}</span>` +
        (libre ? '<span class="ob-tira__numero"><span class="cat-semana__libre">Festivo</span></span>' : `<span class="ob-tira__numero" data-ob-cifra="${delDia(x).length}">${delDia(x).length}</span>`) +
        '<span class="cat-semana__carga" aria-hidden="true"></span></button>'
      );
    })
    .join("")}</div>`;
  const semana = $(".cat-semana", caja);

  /* --- Las cuentas, siempre sacadas de la lista --- */
  const coincide = (d) => !buscar.value.trim() || normalizar(`${d.id} ${d.que} ${d.quien} ${d.pedido ? `${d.pedido.id} ${d.pedido.cliente} ${d.pedido.ciudad}` : ""}`).includes(normalizar(buscar.value));
  const encendido = (d) => (!dia || d.vence === dia) && coincide(d);
  const contar = () => {
    $$("button", semana).forEach((b) => {
      const n = $("[data-ob-cifra]", b);
      if (!n) return;
      O.cifra(n, delDia(b.dataset.valor).length);
      pintarCarga($(".cat-semana__carga", b), b.dataset.valor);
    });
    const abiertos = contados().filter(ABIERTO);
    ponerCuenta("despachos", abiertos.length);
    const hoy = abiertos.filter((d) => d.vence === HOY).length;
    const hallados = contados().filter(encendido).length;
    $("[data-pd-contexto]", caja).textContent = buscar.value.trim()
      ? hallados ? `${hallados} de ${contados().length} coinciden` : "Nada coincide. Prueba con menos letras"
      : `${abiertos.length} abiertos, ${hoy ? `${hoy} ${hoy === 1 ? "vence" : "vencen"} hoy` : "ninguno vence hoy"}`;
  };
  /** Lo que no coincide no se va: se apaga. Si lo encendido quedó más abajo, su columna baja hasta él. */
  const filtrar = ({ suave = !quieto() } = {}) => {
    const enTablero = vista === "tablero";
    for (const pieza of $$("[data-id]", PANEL[vista])) {
      const d = de(pieza.dataset.id);
      if (!d?.que) continue; // la que se está escribiendo no se apaga
      const partes = enTablero ? [pieza] : [pieza.parentNode, $(`[data-con="${d.id}"]`, crono)];
      partes.forEach((x) => x.toggleAttribute("data-apagada", !encendido(d)));
    }
    contar();
    const hayFiltro = dia || buscar.value.trim();
    (enTablero ? $$(".ob-columna__lista", tablero) : [crono]).forEach((c) => {
      const primera = hayFiltro && $(enTablero ? ".ob-ficha-kanban:not([data-apagada])" : ".ob-cronograma__fila:not([data-apagada])", c);
      const alto = primera ? c.scrollTop + primera.getBoundingClientRect().top - c.getBoundingClientRect().top - (enTablero ? 3 : 46) : 0;
      const seVe = primera && alto >= c.scrollTop && alto + primera.offsetHeight < c.scrollTop + c.clientHeight - 46;
      if (!seVe) c.scrollTo({ top: alto, behavior: suave ? "smooth" : "auto" });
    });
  };
  semana.addEventListener("ob:cambio", (e) => ((dia = e.detail.valor), filtrar()));
  buscar.addEventListener("input", () => filtrar());
  buscar.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !buscar.value) return;
    e.preventDefault();
    buscar.value = "";
    filtrar();
  });

  /* --- De una vista a la otra: cada ficha se vuelve su barra --- */
  $("[data-pd-vista]", caja).addEventListener("ob:cambio", (e) => {
    const [sale, entra] = [PANEL[vista], PANEL[(vista = e.detail.valor)]];
    O.movimiento.mudar(sale, entra, () => {
      sale.hidden = true;
      entra.hidden = false;
      PINTAR[vista]();
      filtrar({ suave: false }); // se mide enseguida: tiene que estar en su sitio
    });
  });

  /* --- Lo que cambia en una vista cambia en la otra --- */
  const repintar = () => (PINTAR[vista](), filtrar());
  /** La lista guarda el orden en que quedaron las fichas. */
  const ordenar = () => {
    const puesto = new Map($$(".ob-ficha-kanban", tablero).map((f, i) => [f.dataset.id, i]));
    DESPACHOS.sort((a, b) => puesto.get(a.id) - puesto.get(b.id));
  };
  tablero.addEventListener("ob:mover", (e) => {
    const { id, de: origen, a, ficha, devolver } = e.detail;
    const d = de(id);
    if (!d) return;
    const estaban = [...DESPACHOS]; // si se deshace desde la otra vista, cada una vuelve a su puesto
    ordenar();
    if (origen === a) return;
    const antes = { ...d };
    d.etapa = a;
    if (a === "despachado") Object.assign(d, { avance: 1, salio: HOY });
    else if (origen === "despachado") Object.assign(d, { avance: 0.5, salio: null });
    const poner = () => {
      $(".ob-ficha-kanban__pie", ficha).innerHTML = cuando(d) + avatar(d.quien);
      vestir(ficha, d);
      contar();
    };
    poner();
    // Al salir, el estado pasa por el guion: de «en curso» a «salió»
    const hecho = a === "despachado" && $(".ob-estado", ficha);
    if (hecho) {
      hecho.dataset.estado = "en-curso";
      O.estado(hecho, "completado", hecho.textContent);
    }
    const etapa = etapaDe(d);
    const sobra = etapa.tope && DESPACHOS.filter((x) => x.etapa === a).length > etapa.tope;
    O.aviso({
      titulo: `${id} pasó a ${etapa.nombre.toLowerCase()}`,
      descripcion: sobra ? `Admite ${etapa.tope}: sobra una` : undefined,
      tono: sobra ? "alerta" : "info",
      duracion: 4200,
      accion: {
        texto: "Deshacer",
        alHacer() {
          Object.assign(d, antes);
          if (!ficha.isConnected || vista !== "tablero") {
            DESPACHOS.sort((x, y) => estaban.indexOf(x) - estaban.indexOf(y));
            return repintar();
          }
          poner(); // antes de viajar: vuelve diciendo ya lo que es
          devolver();
          ordenar();
        }
      }
    });
  });
  let aviso = null; // varias flechas seguidas sobre la misma barra son un solo cambio
  crono.addEventListener("ob:cambio", (e) => {
    const { id, desde, hasta, devolver } = e.detail;
    const d = de(id);
    const titulo = `${id} va del ${NOMBRE_DIA(desde)} al ${NOMBRE_DIA(hasta)}`;
    const antes = { desde: d.desde, vence: d.vence };
    Object.assign(d, { desde, vence: hasta });
    contar();
    if (aviso?.id === id) return aviso.el.actualizar({ titulo });
    const barra = $(`[data-id="${id}"]`, crono);
    const mio = (aviso = { id });
    mio.el = O.aviso({
      titulo,
      duracion: 4200,
      alCerrar: () => aviso === mio && (aviso = null),
      accion: { texto: "Deshacer", alHacer: () => (Object.assign(d, antes), barra.isConnected && vista === "cronograma" ? (devolver(), contar()) : repintar()) }
    });
  });
  // El cliente sale del pedido: si cambia allá, cambia aquí
  doc.addEventListener("cat:pedidos", () => $$(".ob-ficha-kanban:not(.cat-nueva)", tablero).forEach((f) => {
    const p = de(f.dataset.id)?.pedido;
    if (p) f.firstElementChild.lastChild.data = p.cliente;
  }));
  [tablero, crono].forEach((x) =>
    x.addEventListener("ob:abrir", (e) => {
      const p = de(e.detail.id)?.pedido;
      if (p) abrirPedido(p, e.detail.ficha || e.detail.barra);
    })
  );
  tablero.addEventListener("ob:menu", (e) => {
    const { id, ficha, acciones } = e.detail;
    const p = de(id)?.pedido;
    if (p) acciones.push({ texto: `Abrir ${p.id}`, icono: "documento", atajo: "Enter", hacer: () => abrirPedido(p, ficha) });
    acciones.push({ texto: `Copiar ${id}`, icono: "copiar", hacer: () => O.copiar(id).then(() => O.aviso({ titulo: `Copiado: ${id}`, tono: "exito", duracion: 2000 })) });
  });

  /* --- Nuevo: sale del botón, cae en su sitio y ahí mismo se escribe --- */
  const porEntregar = D.pedidos.filter((p) => !["completado", "anulado"].includes(p.estado)).sort((a, b) => (a.fecha < HOY) - (b.fecha < HOY) || a.fecha.localeCompare(b.fecha));
  /** De qué pedido se habla: por su número o por el nombre del cliente (el que se entrega primero). */
  const reconocer = (texto) => {
    const palabras = normalizar(texto).split(/[^a-z0-9]+/);
    return porEntregar.find((p) => palabras.some((x) => x === p.id.slice(3) || (x.length > 3 && normalizar(p.cliente).startsWith(x))));
  };
  let borrador = null; // { d, campo, ficha }
  const terminar = (guardar) => {
    if (!borrador) return;
    const { d, campo, ficha } = borrador;
    borrador = null;
    d.que = campo.value.trim();
    if (guardar && d.que) {
      if (!ficha) pintarCronograma();
      else {
        DESPACHOS.unshift(d);
        ficha.innerHTML = dentro(d);
        vestir(ficha, d);
        O.tablero.actualizar(tablero);
      }
      filtrar();
      $(`[data-id="${d.id}"]`, PANEL[vista]).focus({ preventScroll: true });
      const quitar = () => {
        DESPACHOS.splice(DESPACHOS.indexOf(d), 1);
        repintar();
      };
      O.aviso({ titulo: `${d.id} creado`, tono: "exito", duracion: 4200, accion: { texto: "Deshacer", alHacer: quitar } });
      return;
    }
    // Sin nada escrito, vuelve al botón del que salió
    const pieza = ficha || $(`[data-id="${d.id}"]`, crono);
    const r = pieza.getBoundingClientRect();
    const cara = ficha ? "var(--ficha)" : "var(--grafica-neutra)";
    if (ficha) {
      O.movimiento.deslizar($$(".ob-ficha-kanban", tablero).filter((x) => x !== ficha), () => ficha.remove());
      O.tablero.actualizar(tablero);
    } else {
      DESPACHOS.splice(DESPACHOS.indexOf(d), 1);
      repintar();
    }
    O.movimiento.viajar(r, boton.getBoundingClientRect(), { cara, llega: "var(--acento-relleno)", duracion: O.movimiento.tiempo("--t-ventana", 380) });
    boton.focus({ preventScroll: true });
  };
  const nuevo = () => {
    const numero = Math.max(...DESPACHOS.map((d) => Number(d.id.slice(2)))) + 1;
    const vence = dia >= HOY && dia ? dia : dias.find((x) => x > HOY && !FESTIVOS.includes(x));
    const d = { id: `D-${numero}`, pedido: null, etapa: "por-hacer", desde: HOY, vence, que: "", quien: D.PERSONAS[0], avance: 0, nuevo: true };
    const campo = doc.createElement("input");
    Object.assign(campo, { type: "text", maxLength: 60, placeholder: "Qué hay que hacer", autocomplete: "off" });
    campo.setAttribute("aria-label", `Qué hay que hacer, ${d.id}. Enter lo crea y Escape lo cancela`);
    let ficha = null;
    if (vista === "tablero") {
      ficha = doc.createElement("li");
      ficha.className = "ob-ficha-kanban";
      ficha.dataset.id = d.id;
      ficha.innerHTML = `<p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">${d.id}</span><span data-cliente></span></p><div class="ob-ficha-kanban__pie"><span data-pista>Nombra un cliente o un pedido</span>${avatar(d.quien)}</div>`;
      ficha.firstElementChild.after(campo);
      O.tablero.recibir(tablero, ficha, { columna: "por-hacer", desde: boton });
    } else {
      DESPACHOS.unshift(d);
      crono.scrollTop = 0;
      pintarCronograma(d);
      filtrar();
      $(`[data-con="${d.id}"]`, crono).firstElementChild.replaceWith(campo);
    }
    borrador = { d, campo, ficha };
    campo.focus({ preventScroll: true });
    campo.addEventListener("input", () => {
      const p = reconocer(campo.value) || null;
      if (p === d.pedido) return;
      Object.assign(d, { pedido: p, quien: p?.responsable || D.PERSONAS[0] });
      if (!ficha) return;
      $("[data-cliente]", ficha).textContent = p?.cliente || "";
      $("[data-pista]", ficha).textContent = p ? `${p.id}, ${p.fecha < HOY ? "venció" : "entrega"} el ${fechas.diaCorto(p.fecha)}` : "Nombra un cliente o un pedido";
      $(".ob-avatar", ficha).outerHTML = avatar(d.quien);
    });
    campo.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      terminar(e.key === "Enter");
    });
    campo.addEventListener("blur", () => doc.hasFocus() && terminar(true)); // cambiar de ventana no lo da por terminado
  };
  boton.addEventListener("click", nuevo);

  pintarTablero();
  contar();
  $$(".ob-columna__lista", tablero).forEach((l) => O.escalonar(l));
}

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

/* ---------------------------------------------------------------------------------------- */
/* Paleta de comandos                                                                          */
/* ---------------------------------------------------------------------------------------- */
O.paleta.registrar({ titulo: "Muestras", sinTermino: false, elementos: (window.CATALOGO_INDICE || []).map(([ruta, titulo, donde]) => ({ titulo, subtitulo: donde, icono: "capas", alElegir: () => O.vistas.ir(ruta) })) });
// Un icono o un token se copian desde aquí mismo, sin ir a su página
const copiarDePaleta = async (texto, nombre) => {
  await O.copiar(texto);
  O.aviso({ titulo: `Copiado: ${nombre}`, tono: "exito", duracion: 2200 });
};
O.paleta.registrar(() => ({
  titulo: "Iconos",
  sinTermino: false,
  ultimo: true,
  max: 5,
  verTodos: () => O.vistas.ir("iconos"),
  elementos: enHerramienta() ? [] : Object.entries(O.iconos || {}).map(([n, { categoria, etiquetas }]) => ({ titulo: n, subtitulo: categoria, icono: n, claves: [].concat(etiquetas).join(" "), alElegir: () => copiarDePaleta(`<span data-icono="${n}"></span>`, n) }))
}));
O.paleta.registrar(() => ({
  titulo: "Tokens",
  sinTermino: false,
  ultimo: true,
  max: 5,
  elementos: enHerramienta() ? [] : (window.CATALOGO_TOKENS || []).map(([n, color]) => ({ titulo: n, iconoHtml: color ? `<span class="cat-muestra-color" style="background: var(${n})"></span>` : O.icono("copiar", { tamano: 16 }), alElegir: () => copiarDePaleta(`var(${n})`, `var(${n})`) }))
}));
// En una pantalla de ejemplo, los pedidos por atender salen sin escribir nada
const pedidosEnPaleta = () =>
  [...D.pedidos].sort(porUrgencia).map((p) => ({ titulo: `${p.id} · ${p.cliente}`, subtitulo: `${p.estadoTexto} · ${p.producto}`, icono: "documento", alElegir: () => abrirPedido(p, doc.activeElement === doc.body ? $("#contenido") : doc.activeElement) }));
O.paleta.registrar((termino) => ({ titulo: enHerramienta() && !termino ? "Por atender" : "Pedidos", sinTermino: enHerramienta(), primero: enHerramienta(), max: termino ? undefined : 5, elementos: pedidosEnPaleta() }));
O.paleta.registrar({
  titulo: "Hacer",
  elementos: [
    ...MARCAS.map((m) => ({ titulo: `Ver con la marca ${m.nombre}`, icono: "etiqueta", encima: true, alElegir: () => cambiarMarca(m) }))
  ]
});
})();
