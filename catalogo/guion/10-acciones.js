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
