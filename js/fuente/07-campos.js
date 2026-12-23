/* ========================================================================================== */
/* El error de un campo: sale al dejarlo y se va en cuanto se corrige                            */
/* ========================================================================================== */
/*
 * <input class="ob-entrada" type="email" required data-error="Falta la terminación, por ejemplo .com">
 *
 * La regla la pone el HTML (required, type, min, pattern) y data-error dice cómo arreglarlo. Nunca sale mientras
 * la persona escribe, y toma el sitio de la ayuda para que nada se corra. Al enviar, con novalidate en el form:
 *   if (!Obsidiana.campo.revisar(forma)) return;   // lleva el foco al primero que falle
 * Lo que solo sabe tu código: Obsidiana.campo.error(campo, "Ese número ya existe"). Sin texto, se quita.
 */
/** Escribe el motivo debajo del campo, o lo quita. `propio`: lo dice un guion y no la regla del HTML. */
function decirError(campo, texto = "", propio = true) {
  if (propio) campo.setCustomValidity(texto);
  if (texto) campo.setAttribute("aria-invalid", "true");
  else campo.removeAttribute("aria-invalid");
  const caja = campo.closest(".ob-campo");
  let nota = caja && $(".ob-campo__error", caja);
  const dicho = () => (campo.getAttribute("aria-describedby") || "").split(/\s+/).filter((x) => x && x !== nota.id);
  if (texto && caja) {
    if (!nota) {
      nota = crear("p", "ob-campo__error");
      nota.id = uid("error");
      nota.setAttribute("role", "alert");
      nota.setAttribute("data-ob-suya", ""); // la puso el guion: al corregir se va entera
      caja.append(nota);
      campo.setAttribute("aria-describedby", [...dicho(), nota.id].join(" "));
    }
    nota.hidden = false;
    nota.textContent = texto;
  } else if (nota?.hasAttribute("data-ob-suya")) {
    const queda = dicho().join(" ");
    queda ? campo.setAttribute("aria-describedby", queda) : campo.removeAttribute("aria-describedby");
    nota.remove();
  } else if (nota) nota.hidden = true;
  if (campo.matches("select")) O.selector.actualizar(campo);
}
/** `step` no es una regla: es cuánto suman los botones de un número. */
const estaMal = (c) => c.willValidate && ["valueMissing", "typeMismatch", "patternMismatch", "tooLong", "tooShort", "rangeUnderflow", "rangeOverflow", "badInput", "customError"].some((k) => c.validity[k]);
const motivoDe = (c) => (c.validity.customError ? c.validationMessage : c.getAttribute("data-error") || c.validationMessage);
O.estaMal = estaMal; // en React el motivo lo escribe el <Campo>
/** Los que se llenan. El botón que hace de selector no cuenta: responde por su <select>. */
const controlesDe = (forma) => [...forma.elements].filter((c) => c.matches("input, select, textarea"));
// solo sin React
O.campo = {
  error: (cual, texto) => decirError(elemento(cual), texto),
  /** Con un formulario: enseña lo que falta y lleva el foco al primero. Con un campo: enseña o quita el suyo. Dice si todo está bien. */
  revisar(cual) {
    const el = elemento(cual);
    const todos = el.elements ? controlesDe(el) : [el];
    const malos = todos.filter(estaMal);
    todos.forEach((c) => (malos.includes(c) ? decirError(c, motivoDe(c), false) : c.getAttribute("aria-invalid") === "true" && decirError(c, "", false)));
    const [primero] = el.elements ? malos : [];
    const tapado = primero?.closest('[role="tabpanel"][hidden]'); // está en otra pestaña: se pasa a ella
    if (tapado) $(`[aria-controls="${tapado.id}"]`)?.click();
    if (primero) enfocar((primero.matches("select") && $(".ob-selector__disparador", primero.closest(".ob-selector-caja") || primero.parentElement)) || primero);
    return !malos.length;
  }
};
// solo sin React
doc.addEventListener("focusout", (e) => {
  const c = e.target;
  if (c.hasAttribute?.("data-error") && c.value && estaMal(c)) decirError(c, motivoDe(c), false); // vacío no se regaña hasta enviar
});
/** Al corregir. Lo que dijo un guion se quita ya, y se vuelve a mirar al salir o al enviar. */
function siSeCorrige({ target: c }) {
  if (!c.setCustomValidity || c.getAttribute("aria-invalid") !== "true") return;
  c.setCustomValidity("");
  if (!estaMal(c)) decirError(c);
}
// solo sin React
doc.addEventListener("input", siSeCorrige);
// solo sin React
doc.addEventListener("change", (e) => e.target.matches?.("select") && siSeCorrige(e));
// solo sin React
doc.addEventListener("reset", (e) => controlesDe(e.target).forEach((c) => c.getAttribute("aria-invalid") && decirError(c)), true);

/* ========================================================================================== */
/* Controles nativos: casilla, radio, interruptor y deslizador                                   */
/* ========================================================================================== */
const SVG_CASILLA =
  '<svg viewBox="0 0 12 12" aria-hidden="true"><path class="ob-casilla__check" pathLength="1" d="M2.5 6.25 5 8.75l4.5-5.5"/><path class="ob-casilla__guion" d="M3 6h6"/></svg>';
const casilla = (atributos = "") => `<span class="ob-casilla"><input type="checkbox" ${atributos}>${SVG_CASILLA}</span>`;

function iniciarCasilla(inp) {
  if (inp.nextElementSibling?.tagName.toLowerCase() !== "svg") inp.insertAdjacentHTML("afterend", SVG_CASILLA);
  if (inp.hasAttribute("data-indeterminada")) inp.indeterminate = true;
}
function iniciarRadio(inp) {
  if (!inp.nextElementSibling) inp.insertAdjacentHTML("afterend", '<span class="ob-radio__punto"></span>');
}
function iniciarInterruptor(inp) {
  if (!inp.getAttribute("role")) inp.setAttribute("role", "switch");
  if (!inp.nextElementSibling) inp.insertAdjacentHTML("afterend", '<span class="ob-interruptor__pulgar"></span>');
}
function iniciarDeslizador(r) {
  const salida = r.getAttribute("data-salida") ? $(r.getAttribute("data-salida")) : null;
  const pintar = () => {
    const min = Number(r.min || 0);
    const max = Number(r.max || 100);
    r.style.setProperty("--ob-valor", `${((Number(r.value) - min) / (max - min || 1)) * 100}%`);
    const texto = (r.getAttribute("data-prefijo") || "") + formatear(Number(r.value)) + (r.getAttribute("data-sufijo") || "");
    if (salida) salida.textContent = texto;
    if (r.hasAttribute("data-sufijo") || r.hasAttribute("data-prefijo")) r.setAttribute("aria-valuetext", texto);
  };
  r.addEventListener("input", pintar);
  r.__obPintar = pintar;
  pintar();
}

/* ========================================================================================== */
/* Número con pasos: menos y más. Si se dejan pulsados, repiten cada vez más rápido.             */
/* ========================================================================================== */
/* La rueda baja la página. Sin esto, el navegador se la da al número que tenga el foco y cambia una
   cantidad ya escrita sin que nadie lo note. El campo no responde durante ese cuadro y conserva el foco */
doc.addEventListener(
  "wheel",
  (e) => {
    const a = doc.activeElement;
    if (a !== e.target || a.type !== "number" || a.readOnly) return;
    a.readOnly = true;
    requestAnimationFrame(() => (a.readOnly = false));
  },
  { passive: true, capture: true }
);
function iniciarNumero(caja) {
  const inp = $("input", caja);
  if (!inp) return;
  // stepUp() cuenta desde el mínimo: con mínimo 1 y paso 10, de 100 pasaría a 101
  const mover = (cuantos) => {
    const [min, max] = [inp.min === "" ? -Infinity : Number(inp.min), inp.max === "" ? Infinity : Number(inp.max)];
    const v = (Number(inp.value) || 0) + cuantos * (Number(inp.step) || 1);
    inp.value = Number(limitar(v, min, max).toFixed(6)); // sin el polvo de los decimales
  };
  const paso = (texto, etiqueta, signo) => {
    const b = crear("button", "ob-numero__paso", icono(texto, 14));
    b.type = "button";
    b.tabIndex = -1; // con el teclado bastan las flechas dentro del campo
    b.setAttribute("aria-label", etiqueta);
    let reloj = 0;
    const dar = () => {
      mover(signo);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      limites();
    };
    const parar = () => {
      if (!reloj) return;
      clearTimeout(reloj);
      reloj = 0;
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      emitir(caja, "cambio", { valor: inp.value === "" ? null : Number(inp.value) });
    };
    b.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      dar();
      let espera = 420;
      const repetir = () => {
        espera = Math.max(38, espera === 420 ? 120 : espera * 0.86);
        dar();
        reloj = b.disabled ? 0 : setTimeout(repetir, espera);
      };
      reloj = setTimeout(repetir, espera);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => b.addEventListener(t, parar));
    // Un clic sin puntero (lector de pantalla) también cuenta
    b.addEventListener("click", (e) => e.detail === 0 && (dar(), (reloj = 1), parar()));
    return b;
  };
  const menos = paso("menos", "Restar", -1);
  const mas = paso("mas", "Sumar", 1);
  const limites = () => {
    const v = Number(inp.value);
    // Quieto se lee como el resto de la pantalla, 1.793 y no 1793: es una copia encima, y el campo sigue siendo
    // de número. Al enfocarlo queda lo que se escribe
    const escrito = inp.value === "" ? "" : formatear(v, inp.value.split(".")[1]?.length ?? 0);
    if (escrito === inp.value) caja.removeAttribute("data-escrito");
    else caja.setAttribute("data-escrito", escrito);
    menos.disabled = inp.disabled || (inp.min !== "" && inp.value !== "" && v <= Number(inp.min));
    mas.disabled = inp.disabled || (inp.max !== "" && inp.value !== "" && v >= Number(inp.max));
  };
  inp.before(menos);
  inp.after(mas);
  inp.addEventListener("input", limites);
  // Con Mayús, las flechas van de diez en diez
  inp.addEventListener("keydown", (e) => {
    const signo = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!signo || inp.readOnly) return;
    e.preventDefault();
    mover(signo * (e.shiftKey ? 10 : 1));
    ["input", "change"].forEach((t) => inp.dispatchEvent(new Event(t, { bubbles: true })));
    emitir(caja, "cambio", { valor: inp.value === "" ? null : Number(inp.value) });
  });
  // Lo que cambie el programa no avisa con un evento, y aquí se vería una cifra vieja
  const suyo = HTMLInputElement.prototype;
  for (const n of ["value", "valueAsNumber"]) {
    const { get, set } = Object.getOwnPropertyDescriptor(suyo, n);
    Object.defineProperty(inp, n, { configurable: true, get, set(v) { set.call(inp, v); limites(); } });
  }
  for (const n of ["stepUp", "stepDown"]) inp[n] = (cuantos) => (suyo[n].call(inp, cuantos), limites());
  inp.form?.addEventListener("reset", () => setTimeout(limites));
  limites();
}

/* ========================================================================================== */
/* Código de verificación: un solo campo real, dibujado como casillas                             */
/* ========================================================================================== */
function iniciarPin(caja) {
  const inp = $("input", caja);
  if (!inp) return;
  const n = Number(caja.getAttribute("data-ob-pin")) || 6;
  const letras = caja.hasAttribute("data-letras");
  inp.maxLength = n;
  inp.type = "text";
  inp.autocomplete = "one-time-code";
  inp.inputMode = letras ? "text" : "numeric";
  inp.spellcheck = false;
  if (!inp.getAttribute("aria-label")) inp.setAttribute("aria-label", `Código de ${n} ${letras ? "caracteres" : "números"}`);
  const casillas = Array.from({ length: n }, () => {
    const c = crear("span", "ob-codigo-pin__casilla");
    c.setAttribute("aria-hidden", "true");
    caja.appendChild(c);
    return c;
  });
  const pintar = () => {
    const activa = doc.activeElement === inp ? Math.min(inp.value.length, n - 1) : -1;
    casillas.forEach((c, i) => {
      c.textContent = inp.value[i] || "";
      if (i === activa) c.setAttribute("data-activa", "");
      else c.removeAttribute("data-activa");
    });
  };
  inp.addEventListener("input", () => {
    inp.value = inp.value.replace(letras ? /[^\p{L}\d]/gu : /\D/g, "").toUpperCase().slice(0, n);
    caja.removeAttribute("data-estado");
    inp.removeAttribute("aria-invalid");
    pintar();
    if (inp.value.length === n) emitir(caja, "completo", { valor: inp.value });
  });
  // Siempre se escribe al final: el cursor no se queda en medio de las casillas
  const alFinal = () => {
    inp.setSelectionRange(inp.value.length, inp.value.length);
    pintar();
  };
  ["focus", "click", "keyup"].forEach((t) => inp.addEventListener(t, alFinal));
  inp.addEventListener("blur", pintar);
  pintar();
  caja.__obPin = {
    estado(estado) {
      if (!estado) return caja.removeAttribute("data-estado");
      caja.setAttribute("data-estado", estado);
      if (estado !== "error") return;
      inp.setAttribute("aria-invalid", "true");
      if (!reducido()) animar(caja, [0, -5, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 260, easing: "ease-out" });
    }
  };
}
O.pin = { estado: (caja, estado) => elemento(caja)?.__obPin?.estado(estado) };

/* ========================================================================================== */
/* Selector y combobox (a partir de un <select> nativo, simple o múltiple)                      */
/* ========================================================================================== */
function iniciarSelector(sel) {
  const buscar = sel.getAttribute("data-ob-selector") === "buscar";
  const varios = sel.multiple;
  let caja = sel.closest(".ob-selector-caja");
  if (!caja) {
    caja = crear("div", "ob-selector-caja");
    sel.before(caja);
    caja.appendChild(sel);
  }
  const idLista = uid("lista");
  const boton = crear("button", "ob-selector__disparador");
  boton.type = "button";
  boton.setAttribute("role", "combobox");
  boton.setAttribute("aria-haspopup", "listbox");
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", idLista);
  // La etiqueta del <select> pasa al disparador
  if (sel.id) {
    const etiqueta = $(`label[for="${sel.id}"]`);
    boton.id = `${sel.id}-disparador`;
    if (etiqueta) {
      etiqueta.setAttribute("for", boton.id);
      boton.setAttribute("aria-labelledby", asegurarId(etiqueta, "etiqueta"));
    }
  }
  ["aria-label", "aria-describedby"].forEach((a) => sel.getAttribute(a) && boton.setAttribute(a, sel.getAttribute(a)));
  boton.innerHTML =
    '<span class="ob-selector__valor"></span><span class="ob-selector__cuenta" hidden></span>' +
    `<span class="ob-selector__chevron"${buscar ? "" : " data-gira"}>${icono(buscar ? "flechas" : "chevron-abajo", 14)}</span>`;
  caja.appendChild(boton);
  caja.setAttribute("data-ob-listo", "");

  const lista = crear("div", "ob-lista-flotante");
  lista.hidden = true;
  const opcionesCaja = crear("div", "ob-lista-flotante__opciones");
  opcionesCaja.id = idLista;
  opcionesCaja.setAttribute("role", "listbox");
  if (varios) opcionesCaja.setAttribute("aria-multiselectable", "true");
  opcionesCaja.tabIndex = -1;
  let entrada = null;
  if (buscar) {
    const cabeza = crear("div", "ob-lista-flotante__buscar", icono("buscar", 14));
    entrada = crear("input");
    Object.entries({
      type: "text", role: "combobox", "aria-controls": idLista, "aria-expanded": "true", "aria-autocomplete": "list",
      autocomplete: "off", spellcheck: "false", "aria-label": "Buscar", placeholder: sel.getAttribute("data-marcador-busqueda") || "Buscar"
    }).forEach(([k, v]) => entrada.setAttribute(k, v));
    cabeza.appendChild(entrada);
    lista.appendChild(cabeza);
  }
  lista.appendChild(opcionesCaja);
  lista.__obSuelto = true;
  const focoEn = entrada || opcionesCaja;

  let activo = -1;
  let visibles = [];
  // La primera opción sin valor es el marcador: «Seleccionar», «Todos los clientes»…
  const marcador = () => (!varios && sel.options[0]?.value === "" ? sel.options[0].textContent.trim() : "") || sel.getAttribute("data-marcador") || "Seleccionar";
  const datos = () =>
    Array.from(sel.options)
      .filter((o, i) => !(o.value === "" && i === 0))
      .map((o) => ({ o, valor: o.value, texto: o.textContent.trim(), meta: o.getAttribute("data-meta"), inactiva: o.disabled }));
  const elegidas = () => datos().filter((d) => d.o.selected);

  const pintarBoton = () => {
    const el = elegidas();
    $(".ob-selector__valor", boton).textContent = el.length ? el.map((d) => d.texto).join(", ") : marcador();
    boton.toggleAttribute("data-vacio", !el.length);
    const cuenta = $(".ob-selector__cuenta", boton);
    cuenta.hidden = !varios || el.length < 2;
    cuenta.textContent = el.length;
    boton.disabled = sel.disabled;
    if (sel.getAttribute("aria-invalid")) boton.setAttribute("aria-invalid", sel.getAttribute("aria-invalid"));
    else boton.removeAttribute("aria-invalid");
  };
  const pintarLista = () => {
    const termino = entrada ? normalizar(entrada.value) : "";
    visibles = datos().filter((d) => !termino || normalizar(`${d.texto} ${d.meta || ""}`).includes(termino));
    if (!visibles.length) {
      opcionesCaja.innerHTML = `<div class="ob-lista-flotante__vacio">${escapar(sel.getAttribute("data-texto-vacio") || "Sin resultados")}</div>`;
      activo = -1;
      return;
    }
    opcionesCaja.innerHTML = visibles
      .map(
        (d, i) =>
          `<div class="ob-opcion" role="option" id="${idLista}-${i}" data-i="${i}" aria-selected="${d.o.selected}"${d.inactiva ? ' aria-disabled="true"' : ""}>` +
          `<span class="ob-opcion__texto">${escapar(d.texto)}</span>` +
          (d.meta ? `<span class="ob-opcion__meta">${escapar(d.meta)}</span>` : "") +
          `<span class="ob-opcion__marca" aria-hidden="true">${icono("check", 14)}</span></div>`
      )
      .join("");
  };
  const marcar = (i, desplazar) => {
    activo = i;
    $$(".ob-opcion", opcionesCaja).forEach((op) => {
      const es = Number(op.getAttribute("data-i")) === i;
      op.toggleAttribute("data-activo", es);
      if (!es) return;
      focoEn.setAttribute("aria-activedescendant", op.id);
      if (desplazar) op.scrollIntoView({ block: "nearest" });
    });
    if (i < 0) focoEn.removeAttribute("aria-activedescendant");
  };
  const avisar = () => {
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    emitir(sel, "cambio", { valor: varios ? elegidas().map((d) => d.valor) : sel.value });
  };
  const elegir = (i) => {
    const d = visibles[i];
    if (!d || d.inactiva) return;
    if (varios) {
      d.o.selected = !d.o.selected;
      $(`[data-i="${i}"]`, opcionesCaja).setAttribute("aria-selected", d.o.selected);
      avisar();
      return;
    }
    // En el combobox, elegir la que ya estaba la deja sin valor (si hay marcador)
    const nuevo = buscar && d.o.selected && sel.options[0]?.value === "" ? "" : d.valor;
    if (sel.value !== nuevo) {
      sel.value = nuevo;
      avisar();
    }
    pintarBoton();
    cerrarFlotante(lista, true);
  };
  const abrir = () => {
    if (sel.disabled) return;
    cerrarFlotantes();
    if (entrada) entrada.value = "";
    pintarLista();
    if (buscar) lista.style.width = `${Math.max(240, boton.offsetWidth)}px`;
    abrirFlotante(lista, boton, { alinear: "start", anchoAncla: true });
    marcar(Math.max(0, visibles.findIndex((d) => d.o.selected)), true);
    enfocar(focoEn);
  };
  boton.addEventListener("click", () => (flotanteAbierto(lista) ? cerrarFlotante(lista, false) : abrir()));
  let letras = "";
  let letrasFin = 0;
  boton.addEventListener("keydown", (e) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      abrir();
    } else if (!varios && e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      // Como en un <select>: escribir elige sin abrir
      clearTimeout(letrasFin);
      letras += normalizar(e.key);
      letrasFin = setTimeout(() => (letras = ""), 600);
      const d = datos().find((x) => !x.inactiva && normalizar(x.texto).startsWith(letras));
      if (d && !d.o.selected) {
        sel.value = d.valor;
        avisar();
      }
    }
  });
  lista.addEventListener("keydown", (e) => {
    const n = visibles.length;
    const libre = !entrada;
    let destino = null;
    if (e.key === "ArrowDown" && n) destino = (activo + 1) % n;
    else if (e.key === "ArrowUp" && n) destino = (activo - 1 + n) % n;
    else if (e.key === "Home" && n && libre) destino = 0;
    else if (e.key === "End" && n && libre) destino = n - 1;
    else if (e.key === "Enter" || (e.key === " " && libre)) {
      e.preventDefault();
      if (activo >= 0) elegir(activo);
      return;
    } else if (e.key === "Tab") return cerrarFlotante(lista, true);
    else if (libre && e.key.length === 1 && /\S/.test(e.key)) {
      clearTimeout(letrasFin);
      letras += normalizar(e.key);
      letrasFin = setTimeout(() => (letras = ""), 600);
      const i = visibles.findIndex((d) => normalizar(d.texto).startsWith(letras));
      if (i >= 0) destino = i;
    }
    if (destino == null) return;
    e.preventDefault();
    marcar(destino, true);
  });
  entrada?.addEventListener("input", () => {
    pintarLista();
    marcar(visibles.length ? 0 : -1, true);
  });
  const indiceDe = (e) => Number(e.target.closest(".ob-opcion")?.getAttribute("data-i") ?? -1);
  opcionesCaja.addEventListener("pointermove", (e) => indiceDe(e) >= 0 && indiceDe(e) !== activo && marcar(indiceDe(e), false));
  opcionesCaja.addEventListener("click", (e) => indiceDe(e) >= 0 && elegir(indiceDe(e)));
  sel.addEventListener("change", pintarBoton);
  pintarBoton();
  sel.__obActualizar = pintarBoton;
}
O.selector = { actualizar: (sel) => elemento(sel)?.__obActualizar?.() };

/**
 * Una lista para elegir, colgada de lo que sea. La usa la tabla al editar una celda.
 * opciones: [{ texto, html?, … }] · alElegir(opcion) · alSalir(tecla) corre siempre, se haya elegido o no.
 */
function elegirDeLista(ancla, { opciones, elegida, nombre, alElegir, alSalir }) {
  cerrarFlotantes();
  const lista = crear("div", "ob-lista-flotante");
  const caja = crear("div", "ob-lista-flotante__opciones");
  caja.id = uid("lista");
  caja.tabIndex = -1;
  caja.setAttribute("role", "listbox");
  caja.setAttribute("aria-label", nombre);
  caja.innerHTML = opciones
    .map(
      (o, i) =>
        `<div class="ob-opcion" role="option" id="${caja.id}-${i}" data-i="${i}" aria-selected="${o.texto === elegida}">` +
        `<span class="ob-opcion__texto">${o.html || escapar(o.texto)}</span><span class="ob-opcion__marca" aria-hidden="true">${icono("check", 14)}</span></div>`
    )
    .join("");
  lista.appendChild(caja);
  let activo = -1;
  let letras = "";
  let letrasFin = 0;
  let tecla = null;
  const marcar = (i) => {
    activo = i;
    $$(".ob-opcion", caja).forEach((op, k) => op.toggleAttribute("data-activo", k === i));
    caja.setAttribute("aria-activedescendant", `${caja.id}-${i}`);
    caja.children[i]?.scrollIntoView({ block: "nearest" });
  };
  const elegir = (i) => {
    if (!opciones[i]) return;
    alElegir(opciones[i]);
    cerrarFlotante(lista, true);
  };
  caja.addEventListener("keydown", (e) => {
    const n = opciones.length;
    let destino = { ArrowDown: (activo + 1) % n, ArrowUp: (activo - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      return elegir(activo);
    }
    if (e.key === "Tab") {
      e.preventDefault();
      tecla = e.shiftKey ? "atras" : "adelante";
      return elegir(activo);
    }
    if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      clearTimeout(letrasFin);
      letras += normalizar(e.key);
      letrasFin = setTimeout(() => (letras = ""), 600);
      const i = opciones.findIndex((o) => normalizar(o.texto).startsWith(letras));
      if (i >= 0) destino = i;
    }
    if (destino == null) return;
    e.preventDefault();
    marcar(destino);
  });
  const indiceDe = (e) => Number(e.target.closest(".ob-opcion")?.getAttribute("data-i") ?? -1);
  caja.addEventListener("pointermove", (e) => indiceDe(e) >= 0 && indiceDe(e) !== activo && marcar(indiceDe(e)));
  caja.addEventListener("click", (e) => elegir(indiceDe(e)));
  abrirFlotante(lista, ancla, {
    alinear: "start",
    anchoAncla: true,
    expandir: false,
    alCerrar() {
      setTimeout(() => lista.remove(), tiempo("--t-salida", 140) + 60);
      // Después de devolver el foco a la celda
      setTimeout(() => alSalir?.(tecla));
    }
  });
  marcar(Math.max(0, opciones.findIndex((o) => o.texto === elegida)));
  enfocar(caja);
}

/* ========================================================================================== */
/* Entrada de etiquetas                                                                          */
/* ========================================================================================== */
function iniciarEtiquetas(caja) {
  const entrada = $(".ob-etiquetas__entrada", caja);
  if (!entrada) return;
  const marcador = entrada.placeholder;
  const sugerencias = (caja.getAttribute("data-sugerencias") || "").split(",").map((s) => s.trim()).filter(Boolean);
  entrada.setAttribute("autocomplete", "off");
  const lista = crear("div", "ob-lista-flotante");
  lista.hidden = true;
  lista.id = uid("sugerencias");
  lista.setAttribute("role", "listbox");
  lista.setAttribute("aria-label", "Sugerencias");
  lista.__obSuelto = true;
  entrada.setAttribute("role", "combobox");
  entrada.setAttribute("aria-controls", lista.id);
  entrada.setAttribute("aria-expanded", "false");
  let visibles = [];
  let activo = -1;

  const fichas = () => $$(".ob-ficha", caja);
  const valorDe = (f) => f.getAttribute("data-valor") || f.firstChild.textContent.trim();
  const valores = () => fichas().map(valorDe);
  const avisar = () => {
    entrada.placeholder = fichas().length ? "" : marcador;
    emitir(caja, "cambio", { valores: valores() });
  };
  const preparar = (f) => {
    f.tabIndex = -1;
    f.setAttribute("data-valor", valorDe(f));
    $(".ob-ficha__cerrar", f)?.setAttribute("tabindex", "-1");
  };
  const quitar = (f, foco) => {
    const vecino = f.nextElementSibling?.matches(".ob-ficha") ? f.nextElementSibling : f.previousElementSibling;
    f.remove();
    anunciar(`Quitada ${valorDe(f)}`);
    avisar();
    enfocar(foco && vecino?.matches?.(".ob-ficha") ? vecino : entrada);
  };
  const agregar = (texto) => {
    const v = texto.trim().replace(/\s+/g, " ");
    if (!v) return;
    const igual = fichas().find((f) => normalizar(valorDe(f)) === normalizar(v));
    if (igual) {
      igual.setAttribute("data-repetida", "");
      setTimeout(() => igual.removeAttribute("data-repetida"), 640);
      anunciar(`${v} ya está`);
      return;
    }
    const f = crear("span", "ob-ficha");
    f.append(doc.createTextNode(v));
    f.insertAdjacentHTML("beforeend", `<button type="button" class="ob-ficha__cerrar" aria-label="Quitar ${escapar(v)}">${icono("cerrar", 12)}</button>`);
    f.setAttribute("data-estado", "entrando");
    preparar(f);
    entrada.before(f);
    avisar();
  };
  const pintar = () => {
    const t = normalizar(entrada.value);
    const puestas = valores().map(normalizar);
    visibles = sugerencias.filter((s) => !puestas.includes(normalizar(s)) && normalizar(s).includes(t)).slice(0, 8).map((s) => ({ texto: s }));
    if (t && !sugerencias.some((s) => normalizar(s) === t) && !puestas.includes(t)) visibles.push({ texto: entrada.value.trim(), crear: true });
    if (!visibles.length || (!t && doc.activeElement !== entrada)) return cerrarFlotante(lista, false);
    activo = t ? 0 : -1;
    lista.innerHTML = `<div class="ob-lista-flotante__opciones">${visibles
      .map((s, i) => `<div class="ob-opcion${s.crear ? " ob-opcion--crear" : ""}" role="option" id="${lista.id}-${i}" data-i="${i}" aria-selected="false"><span class="ob-opcion__texto">${s.crear ? `Crear «${escapar(s.texto)}»` : escapar(s.texto)}</span></div>`)
      .join("")}</div>`;
    if (flotanteAbierto(lista)) recolocarFlotantes();
    else {
      cerrarFlotantes();
      abrirFlotante(lista, caja, { anchoAncla: true, expandir: false, alCerrar: () => entrada.setAttribute("aria-expanded", "false") });
      entrada.setAttribute("aria-expanded", "true");
    }
    marcar(activo);
  };
  const marcar = (i) => {
    activo = i;
    $$(".ob-opcion", lista).forEach((o, k) => o.toggleAttribute("data-activo", k === i));
    if (i >= 0) entrada.setAttribute("aria-activedescendant", `${lista.id}-${i}`);
    else entrada.removeAttribute("aria-activedescendant");
  };
  const confirmar = (texto) => {
    entrada.value = "";
    texto.split(/[,;\n]/).forEach(agregar);
    pintar();
  };

  fichas().forEach(preparar);
  entrada.placeholder = fichas().length ? "" : marcador;
  entrada.addEventListener("input", () => (/[,;]/.test(entrada.value) ? confirmar(entrada.value) : pintar()));
  entrada.addEventListener("focus", pintar);
  entrada.addEventListener("blur", () => setTimeout(() => doc.activeElement !== entrada && cerrarFlotante(lista, false), 120));
  entrada.addEventListener("paste", (e) => {
    const t = e.clipboardData?.getData("text") || "";
    if (!/[,;\n]/.test(t)) return;
    e.preventDefault();
    confirmar(entrada.value + t);
  });
  entrada.addEventListener("keydown", (e) => {
    const n = visibles.length;
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n) {
      e.preventDefault();
      if (!flotanteAbierto(lista)) return pintar();
      marcar(e.key === "ArrowDown" ? (activo + 1) % n : (activo - 1 + n) % n);
    } else if (e.key === "Enter" || (e.key === "Tab" && entrada.value.trim())) {
      const texto = flotanteAbierto(lista) && activo >= 0 ? visibles[activo].texto : entrada.value;
      if (!texto.trim()) return;
      e.preventDefault();
      confirmar(texto);
    } else if (e.key === "Backspace" && !entrada.value && fichas().length) quitar(fichas().at(-1), false);
    else if (e.key === "ArrowLeft" && entrada.selectionStart === 0 && fichas().length) {
      e.preventDefault();
      cerrarFlotante(lista, false);
      enfocar(fichas().at(-1));
    }
  });
  caja.addEventListener("keydown", (e) => {
    const f = e.target.closest?.(".ob-ficha");
    if (!f) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      quitar(f, true);
    } else if (e.key === "ArrowLeft") enfocar(f.previousElementSibling?.matches(".ob-ficha") ? f.previousElementSibling : f);
    else if (e.key === "ArrowRight") enfocar(f.nextElementSibling);
  });
  caja.addEventListener("click", (e) => {
    const cerrar = e.target.closest(".ob-ficha__cerrar");
    if (cerrar) quitar(cerrar.closest(".ob-ficha"), false);
    else if (!e.target.closest(".ob-ficha")) enfocar(entrada);
  });
  lista.addEventListener("pointerdown", (e) => e.preventDefault());
  lista.addEventListener("click", (e) => {
    const o = e.target.closest(".ob-opcion");
    if (o) confirmar(visibles[Number(o.getAttribute("data-i"))].texto);
  });
}

/* ========================================================================================== */
/* Fechas: campo, calendario y rango                                                             */
/* ========================================================================================== */
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["lu", "ma", "mi", "ju", "vi", "sá", "do"];
const mesCorto = (m) => MESES[m - 1].slice(0, 3);
const dos = (n) => String(n).padStart(2, "0");
const diaISO = (d) => `${d.a}-${dos(d.m)}-${dos(d.d)}`;
const diaVista = (d) => `${dos(d.d)}/${dos(d.m)}/${d.a}`;
const diasMes = (a, m) => new Date(a, m, 0).getDate();
const diaValido = (d) => d && d.a >= 1900 && d.a <= 2200 && d.m >= 1 && d.m <= 12 && d.d >= 1 && d.d <= diasMes(d.a, d.m);
const deDate = (f) => ({ a: f.getFullYear(), m: f.getMonth() + 1, d: f.getDate() });
/** El día de hoy: el del equipo, o el que diga la aplicación (Obsidiana.config.hoy = "2026-12-22"). */
const hoy = () => deISO(O.config.hoy) || deDate(new Date());
const sumarDias = (d, n) => deDate(new Date(d.a, d.m - 1, d.d + n));
const diaSemana = (d) => (new Date(d.a, d.m - 1, d.d).getDay() + 6) % 7; // lunes = 0
const igualDia = (x, y) => !!x && !!y && diaISO(x) === diaISO(y);
const diasEntre = (x, y) => Math.round((Date.UTC(y.a, y.m - 1, y.d) - Date.UTC(x.a, x.m - 1, x.d)) / 864e5);
function sumarMeses(d, n) {
  const { a, m } = deDate(new Date(d.a, d.m - 1 + n, 1));
  return { a, m, d: Math.min(d.d, diasMes(a, m)) };
}
function deISO(t) {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || "");
  return r ? { a: +r[1], m: +r[2], d: +r[3] } : null;
}
/** Lee dd/mm/aaaa, d/m/aa, d/m, aaaa-mm-dd, «14 nov», «14 de noviembre de 2026», «hoy», «ayer» y «mañana». */
function leerFecha(texto) {
  const t = normalizar(texto);
  const sale = (d) => (diaValido(d) ? diaISO(d) : null);
  const relativo = { ayer: -1, hoy: 0, manana: 1 }[t];
  if (relativo != null) return diaISO(sumarDias(hoy(), relativo));
  if (deISO(t)) return sale(deISO(t));
  const anio = (a) => (a == null ? hoy().a : +a < 100 ? +a + 2000 : +a);
  let r = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2}|\d{4}))?$/.exec(t);
  if (r) return sale({ a: anio(r[3]), m: +r[2], d: +r[1] });
  r = /^(\d{1,2})(?: de)? ([a-z]{3,})\.?(?: (?:de |del )?(\d{2}|\d{4}))?$/.exec(t);
  const m = r ? MESES.findIndex((x) => x.startsWith(r[2])) + 1 : 0;
  return m ? sale({ a: anio(r[3]), m, d: +r[1] }) : null;
}
/** Por qué no sirve lo escrito, dicho para arreglarlo. `f` es la fecha que se entendió, si se entendió. */
function motivoFecha(texto, f, { min, max }) {
  if (f) return min && f < min ? `Tiene que ser desde el ${diaVista(deISO(min))}` : `Tiene que ser hasta el ${diaVista(deISO(max))}`;
  const [, d, m, a] = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?$/.exec(texto) || [];
  const tope = m >= 1 && m <= 12 && diasMes(+a || hoy().a, +m);
  if (tope && +d > tope) return `${MESES[m - 1][0].toUpperCase()}${MESES[m - 1].slice(1)} llega hasta el ${tope}`;
  return `No se entiende. Escríbela así: ${diaVista(hoy())}`;
}
/** «1 – 14 nov 2026», «28 oct – 14 nov 2026» o las dos fechas completas si cambia el año. */
function textoRango(x, y) {
  const fin = `${y.d} ${mesCorto(y.m)} ${y.a}`;
  if (igualDia(x, y)) return fin;
  if (x.a !== y.a) return `${x.d} ${mesCorto(x.m)} ${x.a} – ${fin}`;
  return x.m === y.m ? `${x.d} – ${fin}` : `${x.d} ${mesCorto(x.m)} – ${fin}`;
}
O.fecha = { leer: leerFecha, rango: (a, b) => textoRango(deISO(a), deISO(b)), motivo: (texto, limites) => motivoFecha(texto, leerFecha(texto), limites) };

/** Rejilla de un mes. `marcar(dia)` devuelve los atributos de cada día. */
function htmlCalendario(enfocado, limites, marcar, pie) {
  const inicio = sumarDias({ ...enfocado, d: 1 }, -diaSemana({ ...enfocado, d: 1 }));
  const nombre = MESES[enfocado.m - 1];
  const h = hoy();
  let dias = "";
  for (let i = 0; i < 42; i++) {
    const c = sumarDias(inicio, i);
    const iso = diaISO(c);
    const fuera = (limites.min && iso < limites.min) || (limites.max && iso > limites.max);
    dias +=
      `<button type="button" class="ob-calendario__dia" data-dia="${iso}" tabindex="${igualDia(enfocado, c) ? 0 : -1}" aria-label="${c.d} de ${MESES[c.m - 1]} de ${c.a}"` +
      `${c.m !== enfocado.m ? " data-fuera" : ""}${igualDia(h, c) ? ' data-hoy aria-current="date"' : ""}${fuera ? " disabled" : ""} ${marcar(c, iso)}>${c.d}</button>`;
  }
  return (
    '<div class="ob-calendario"><div class="ob-calendario__cabeza">' +
    `<span class="ob-calendario__mes" aria-live="polite">${nombre[0].toUpperCase()}${nombre.slice(1)} ${enfocado.a}</span><div class="ob-calendario__navegar">` +
    `<button type="button" class="ob-boton ob-boton--icono ob-boton--sm" data-mes="-1" aria-label="Mes anterior">${icono("chevron-izquierda", 16)}</button>` +
    `<button type="button" class="ob-boton ob-boton--icono ob-boton--sm" data-mes="1" aria-label="Mes siguiente">${icono("chevron-derecha", 16)}</button>` +
    `</div></div><div class="ob-calendario__rejilla">${DIAS.map((d) => `<span class="ob-calendario__dia-semana" aria-hidden="true">${d}</span>`).join("")}${dias}</div>` +
    `<div class="ob-calendario__pie">${pie}</div></div>`
  );
}
/** A qué día lleva cada tecla dentro del calendario. */
function diaPorTecla(e, d) {
  const s = diaSemana(d);
  const tabla = {
    ArrowLeft: () => sumarDias(d, -1), ArrowRight: () => sumarDias(d, 1), ArrowUp: () => sumarDias(d, -7), ArrowDown: () => sumarDias(d, 7),
    PageUp: () => sumarMeses(d, e.shiftKey ? -12 : -1), PageDown: () => sumarMeses(d, e.shiftKey ? 12 : 1), Home: () => sumarDias(d, -s), End: () => sumarDias(d, 6 - s)
  };
  return tabla[e.key]?.() || null;
}
function periodosListos() {
  const h = hoy();
  const mes = { ...h, d: 1 };
  const anterior = sumarMeses(mes, -1);
  return [
    ["Hoy", h, h],
    ["Ayer", sumarDias(h, -1), sumarDias(h, -1)],
    ["Últimos 7 días", sumarDias(h, -6), h],
    ["Últimos 30 días", sumarDias(h, -29), h],
    ["Este mes", mes, { ...h, d: diasMes(h.a, h.m) }],
    ["Mes pasado", anterior, { ...anterior, d: diasMes(anterior.a, anterior.m) }],
    ["Este año", { a: h.a, m: 1, d: 1 }, { a: h.a, m: 12, d: 31 }]
  ];
}

/** Con data-en-linea el calendario queda a la vista, sin campo ni botón. */
function iniciarFecha(caja) {
  const enLinea = caja.hasAttribute("data-en-linea");
  const entrada = $("input", caja) || (enLinea ? crear("input") : null);
  if (!entrada) return;
  const rango = caja.getAttribute("data-ob-fecha") === "rango";
  const limites = { min: caja.getAttribute("data-min"), max: caja.getAttribute("data-max") };
  entrada.setAttribute("autocomplete", "off");
  if (rango) entrada.readOnly = true;
  if (!entrada.placeholder) entrada.placeholder = rango ? "Elegir periodo" : "dd/mm/aaaa";
  const ocultos = {};
  const nombre = caja.getAttribute("data-nombre");
  (nombre ? (rango ? ["desde", "hasta"] : [""]) : []).forEach((k) => {
    const o = crear("input");
    o.type = "hidden";
    o.name = nombre + (k && `-${k}`);
    caja.appendChild((ocultos[k] = o));
  });
  const boton = crear("button", "ob-boton ob-boton--icono ob-boton--sm ob-fecha__boton", icono("calendario", 16));
  boton.type = "button";
  boton.setAttribute("aria-label", "Abrir calendario");
  if (rango) boton.tabIndex = -1;
  if (!enLinea) caja.appendChild(boton);
  const flot = crear("div", `ob-calendario-flotante${rango ? " ob-calendario-flotante--rango" : ""}`);
  flot.hidden = !enLinea;
  flot.toggleAttribute("data-estatico", enLinea);
  flot.setAttribute("role", enLinea ? "group" : "dialog");
  flot.setAttribute("aria-label", caja.getAttribute("aria-label") || (rango ? "Elegir periodo" : "Elegir fecha"));
  if (enLinea) caja.appendChild(flot);
  else flot.__obSuelto = true;

  let enfocado = null;
  let inicio = null; // rango a medio elegir
  let sobre = null;
  const elegido = () => deISO(caja.getAttribute("data-valor"));
  const desde = () => deISO(caja.getAttribute("data-desde"));
  const hasta = () => deISO(caja.getAttribute("data-hasta"));
  const poner = (atributo, iso) => (iso ? caja.setAttribute(atributo, iso) : caja.removeAttribute(atributo));

  const fijar = (iso, avisar) => {
    const antes = caja.getAttribute("data-valor");
    poner("data-valor", iso);
    if (ocultos[""]) ocultos[""].value = iso || "";
    entrada.value = iso ? diaVista(deISO(iso)) : "";
    if (entrada.getAttribute("aria-invalid")) decirError(entrada);
    if (avisar && antes !== (iso || null)) emitir(caja, "cambio", { valor: iso || null });
  };
  const fijarRango = (x, y, avisar) => {
    if (x && y && diaISO(y) < diaISO(x)) [x, y] = [y, x];
    poner("data-desde", x && diaISO(x));
    poner("data-hasta", y && diaISO(y));
    if (nombre) {
      ocultos.desde.value = x ? diaISO(x) : "";
      ocultos.hasta.value = y ? diaISO(y) : "";
    }
    entrada.value = x && y ? textoRango(x, y) : "";
    if (avisar) emitir(caja, "cambio", { desde: x && diaISO(x), hasta: y && diaISO(y) });
  };
  if (rango) fijarRango(desde(), hasta(), false);
  else fijar(caja.getAttribute("data-valor") || leerFecha(entrada.value), false);

  const atributosDia = (c, iso) => {
    if (!rango) return `aria-pressed="${igualDia(elegido(), c)}"`;
    let x = inicio || desde();
    let y = inicio ? sobre || inicio : hasta();
    if (!x || !y) return "";
    if (diaISO(y) < diaISO(x)) [x, y] = [y, x];
    const a = diaISO(x);
    const b = diaISO(y);
    return `${iso === a ? "data-inicio " : ""}${iso === b ? "data-fin " : ""}${iso > a && iso < b ? "data-en-rango" : ""}`;
  };
  const pie = () => {
    if (!rango) return `<button type="button" class="ob-calendario__hoy" data-hoy-boton>Hoy</button>${elegido() ? '<button type="button" class="ob-calendario__hoy" data-borrar>Borrar</button>' : ""}`;
    const x = inicio || desde();
    const y = inicio ? null : hasta();
    const dias = x && y ? diasEntre(x, y) + 1 : 0;
    const resumen = dias ? `${dias} ${dias === 1 ? "día" : "días"}` : inicio ? "Elige el último día" : "Elige el primer día";
    return `<span class="ob-calendario__resumen" aria-live="polite">${resumen}</span>${dias ? '<button type="button" class="ob-calendario__hoy" data-borrar>Borrar</button>' : ""}`;
  };
  const pintar = (conFoco) => {
    let html = htmlCalendario(enfocado, limites, atributosDia, pie());
    if (rango) {
      const x = desde();
      const y = hasta();
      html =
        `<div class="ob-calendario__periodos" role="group" aria-label="Periodos">${periodosListos()
          .map(([n, a, b], i) => `<button type="button" class="ob-calendario__periodo" data-periodo="${i}" aria-pressed="${!inicio && igualDia(a, x) && igualDia(b, y)}">${n}</button>`)
          .join("")}</div>` + html;
    }
    flot.innerHTML = html;
    if (conFoco) enfocar($(`[data-dia="${diaISO(enfocado)}"]`, flot));
  };
  /** Solo cambia las marcas del rango: la rejilla no se vuelve a crear mientras pasa el cursor. */
  const repintarRango = () =>
    $$(".ob-calendario__dia", flot).forEach((b) => {
      const marcas = atributosDia(deISO(b.getAttribute("data-dia")), b.getAttribute("data-dia"));
      ["data-inicio", "data-fin", "data-en-rango"].forEach((m) => b.toggleAttribute(m, marcas.includes(m)));
    });
  const abrir = () => {
    if (entrada.disabled) return;
    cerrarFlotantes();
    if (!rango) {
      const f = leerFecha(entrada.value);
      if (f) fijar(f, true);
    }
    inicio = sobre = null;
    enfocado = (rango ? hasta() : elegido()) || hoy();
    pintar(false);
    abrirFlotante(flot, caja, { alinear: "start", expandir: false, volverA: entrada, alCerrar: () => (rango ? entrada : boton).setAttribute("aria-expanded", "false") });
    (rango ? entrada : boton).setAttribute("aria-expanded", "true");
    enfocar($(`[data-dia="${diaISO(enfocado)}"]`, flot));
  };
  const alternar = () => (flotanteAbierto(flot) ? cerrarFlotante(flot, false) : abrir());
  /** Después de elegir: el flotante se recoge; el que está a la vista solo se repinta. */
  const recoger = () => (enLinea ? pintar(true) : cerrarFlotante(flot, true));
  if (enLinea) {
    enfocado = (rango ? hasta() : elegido()) || hoy();
    pintar(false);
  }

  const confirmarTexto = () => {
    const t = entrada.value.trim();
    const f = t ? leerFecha(t) : null;
    const dentro = f && !(limites.min && f < limites.min) && !(limites.max && f > limites.max);
    if (!t || dentro) fijar(f, true);
    else decirError(entrada, motivoFecha(t, f, limites));
  };
  boton.addEventListener("click", alternar);
  if (rango) entrada.addEventListener("click", alternar);
  else entrada.addEventListener("blur", () => !flotanteAbierto(flot) && confirmarTexto());
  entrada.addEventListener("keydown", (e) => {
    if (rango ? ["Enter", " ", "ArrowDown"].includes(e.key) : e.key === "ArrowDown" && e.altKey) {
      e.preventDefault();
      abrir();
    } else if (!rango && e.key === "Enter") confirmarTexto();
  });
  const elegirDia = (iso) => {
    const d = deISO(iso);
    if (!rango) {
      enfocado = d;
      fijar(iso, true);
      return recoger();
    }
    if (!inicio) {
      inicio = sobre = enfocado = d;
      return pintar(true);
    }
    const x = inicio;
    inicio = null;
    enfocado = d;
    fijarRango(x, d, true);
    pintar(true);
    // Un instante para ver el tramo pintado antes de recogerse
    if (!enLinea) setTimeout(() => !inicio && recoger(), reducido() ? 0 : 240);
  };
  flot.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-mes")) {
      // Solo cambian el nombre, los días y el pie: los botones siguen siendo los mismos y no pierden ni foco ni cara
      const lado = Number(b.getAttribute("data-mes"));
      enfocado = sumarMeses(enfocado, lado);
      const nuevo = crear("div", "", htmlCalendario(enfocado, limites, atributosDia, pie()));
      $(".ob-calendario__mes", flot).textContent = $(".ob-calendario__mes", nuevo).textContent;
      [".ob-calendario__rejilla", ".ob-calendario__pie"].forEach((parte) => $(parte, flot).replaceWith($(parte, nuevo)));
      if (!reducido()) animar($(".ob-calendario__rejilla", flot), [{ opacity: 0, translate: `${lado * 12}px 0` }, { opacity: 1, translate: "0 0" }], { duration: tiempo("--t-menu", 180), easing: curva("--curva") });
    } else if (b.hasAttribute("data-periodo")) {
      const [, x, y] = periodosListos()[Number(b.getAttribute("data-periodo"))];
      inicio = null;
      enfocado = y;
      fijarRango(x, y, true);
      recoger();
    } else if (b.hasAttribute("data-borrar")) {
      if (rango) fijarRango(null, null, true);
      else fijar(null, true);
      recoger();
    } else if (b.hasAttribute("data-hoy-boton")) elegirDia(diaISO(hoy()));
    else if (b.hasAttribute("data-dia")) elegirDia(b.getAttribute("data-dia"));
  });
  flot.addEventListener("pointerover", (e) => {
    const iso = inicio && e.target.closest("[data-dia]")?.getAttribute("data-dia");
    if (!iso || (sobre && diaISO(sobre) === iso)) return;
    sobre = deISO(iso);
    repintarRango();
  });
  flot.addEventListener("keydown", (e) => {
    if (!e.target.classList.contains("ob-calendario__dia")) return;
    const nuevo = diaPorTecla(e, enfocado);
    if (!nuevo) return;
    e.preventDefault();
    enfocado = nuevo;
    if (inicio) sobre = nuevo;
    pintar(true);
  });
  caja.__obFijar = (...valores) => {
    if (rango) fijarRango(...valores.map(deISO), true);
    else fijar(valores[0], true);
    if (!enLinea) return;
    enfocado = deISO(valores.at(-1)) || enfocado;
    pintar(false);
  };
}
O.fecha.fijar = (caja, ...valores) => elemento(caja)?.__obFijar?.(...valores);

/* ========================================================================================== */
/* Carga de archivo                                                                              */
/* ========================================================================================== */
const peso = (b) => (b < 1024 ? `${formatear(b, 0)} B` : b < 1048576 ? `${formatear(b / 1024, 0)} KB` : `${formatear(b / 1048576, 1)} MB`);

function iniciarArchivo(zona) {
  const input = $('input[type="file"]', zona);
  if (!input) return;
  let lista = zona.getAttribute("data-lista") ? $(zona.getAttribute("data-lista")) : zona.nextElementSibling;
  if (!lista?.classList.contains("ob-archivo__lista")) lista = null;
  let archivos = [];
  const guardar = (nuevos) => {
    archivos = nuevos;
    try {
      const dt = new DataTransfer();
      archivos.forEach((f) => dt.items.add(f));
      input.files = dt.files;
    } catch {
      /* el navegador no deja escribir la lista: se conserva la nuestra */
    }
    pintar();
    emitir(zona, "archivos", { archivos: archivos.slice() });
  };
  // Al soltar, el navegador no mira accept: se mira aquí. data-tope="20" es el peso máximo, en MB
  const tipos = (input.accept || "").toLowerCase().split(",").map((t) => t.trim()).filter(Boolean);
  const tope = Number(zona.getAttribute("data-tope")) || Infinity;
  const sirve = (f) => !tipos.length || tipos.some((t) => (t[0] === "." ? f.name.toLowerCase().endsWith(t) : t.endsWith("/*") ? f.type.startsWith(t.slice(0, -1)) : f.type === t));
  const porque = (f) => (!sirve(f) ? `Aquí entran ${tipos.join(" y ")}` : f.size > tope * 1048576 ? `Pesa ${peso(f.size)} y el tope es de ${tope} MB` : "");
  /** Con `multiple`, soltar más archivos los suma; uno repetido no entra dos veces. */
  const sumar = (llegan) => {
    const todos = Array.from(llegan);
    const nuevos = todos.filter((f) => !porque(f));
    const fuera = todos.filter(porque);
    if (fuera.length) O.aviso({ titulo: fuera.length === 1 ? `${fuera[0].name} no entró` : `${fuera.length} archivos no entraron`, descripcion: porque(fuera[0]), tono: "error" });
    if (!nuevos.length) return guardar(archivos);
    if (!input.multiple) return guardar(nuevos.slice(0, 1));
    const clave = (f) => `${f.name}·${f.size}`;
    const ya = new Set(archivos.map(clave));
    guardar([...archivos, ...nuevos.filter((f) => !ya.has(clave(f)))]);
  };
  const pintar = () => {
    if (!lista) return;
    lista.innerHTML = "";
    archivos.forEach((f, i) => {
      const li = crear(
        "li",
        "ob-archivo__elemento",
        `${icono("documento", 16)}<span class="ob-archivo__nombre">${escapar(f.name)}</span><span class="ob-archivo__peso">${peso(f.size)}</span>` +
          `<button type="button" class="ob-boton ob-boton--icono ob-boton--xs" aria-label="Quitar ${escapar(f.name)}">${icono("cerrar", 14)}</button>`
      );
      li.style.setProperty("--ob-i", i);
      $("button", li).addEventListener("click", () => {
        guardar(archivos.filter((g) => g !== f));
        enfocar(input);
      });
      lista.appendChild(li);
    });
  };
  let dentro = 0;
  const salir = () => {
    dentro = 0;
    zona.removeAttribute("data-estado");
  };
  zona.addEventListener("dragenter", (e) => {
    e.preventDefault();
    dentro += 1;
    zona.setAttribute("data-estado", "arrastrando");
  });
  zona.addEventListener("dragover", (e) => e.preventDefault());
  zona.addEventListener("dragleave", () => --dentro <= 0 && salir());
  zona.addEventListener("drop", (e) => {
    e.preventDefault();
    salir();
    if (e.dataTransfer?.files?.length) sumar(e.dataTransfer.files);
  });
  input.addEventListener("change", () => input.files.length && sumar(input.files));
}

/* ========================================================================================== */
/* Acordeón                                                                                      */
/* ========================================================================================== */
function iniciarAcordeon(ac) {
  const uno = ac.getAttribute("data-ob-acordeon") === "uno";
  const disparadores = () => $$(".ob-acordeon__disparador", ac);
  const poner = (d, abierto) => {
    d.setAttribute("aria-expanded", abierto ? "true" : "false");
    const panel = doc.getElementById(d.getAttribute("aria-controls"));
    if (!panel) return;
    panel.setAttribute("aria-labelledby", asegurarId(d, "acordeon"));
    panel.toggleAttribute("inert", !abierto);
  };
  disparadores().forEach((d) => {
    if (!$(".ob-acordeon__chevron", d)) d.insertAdjacentHTML("beforeend", `<span class="ob-acordeon__chevron">${icono("chevron-abajo", 16)}</span>`);
    poner(d, d.getAttribute("aria-expanded") === "true");
  });
  ac.addEventListener("click", (e) => {
    const d = e.target.closest(".ob-acordeon__disparador");
    if (!d || !ac.contains(d)) return;
    const abrir = d.getAttribute("aria-expanded") !== "true";
    if (uno && abrir) disparadores().forEach((x) => x !== d && poner(x, false));
    poner(d, abrir);
    emitir(ac, "cambio", { disparador: d, abierto: abrir });
  });
}
