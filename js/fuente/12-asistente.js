/* ========================================================================================== */
/* Asistente: pedir permiso, dato por dato                                                       */
/* ========================================================================================== */
/*
 * Nada de lo que propone una IA (o un compañero) se aplica solo. Lo propuesto va hundido al lado de lo
 * vigente y tocarlo lo deja por fuera. El foco nunca cae en «Aprobar». Al aprobar, el botón se reparte
 * entre los valores y la petición queda en una línea que se puede deshacer.
 *
 *   <section class="ob-permiso" data-ob-permiso> … <button data-ob-rechazar> <button data-ob-aprobar>
 *   data-ob-propuestas="#tabla"      los valores están en otra parte de la pantalla
 *   <button class="ob-propuesta" data-id="plazo"><s>45 días</s><ins>60 días</ins></button>
 *                                    en un <span>, el valor va con los demás y no se puede sacar
 *   "ob:propuesta"  { id, dentro, aprobadas, fuera }            al sacar un dato o volver a incluirlo
 *   "ob:permiso"    { aprobado, aprobadas, fuera, devolver }    al responder; aprobado es null al deshacer
 */
const horaCorta = () => new Date().toLocaleTimeString(LOCALE, { hour: "numeric", minute: "2-digit" });
const VUELO = 440;

/** De qué dato se habla: el nombre de su renglón, o su fila y su columna si está en una tabla. */
function datoDe(p) {
  const celda = p.closest("td");
  if (!celda) return $("dt", p.closest(".ob-cambio") || p)?.textContent.trim() || "";
  const columna = celda.closest("table").tHead?.rows[0].cells[celda.cellIndex]?.textContent.trim();
  return [celda.parentNode.cells[0].firstChild?.textContent.trim(), columna].filter(Boolean).join(", ");
}

/*
 * El reparto: del botón sale una tecla por cada valor aprobado y en el camino el metal se vuelve la cara
 * de siempre, ya con su número. Cada eje lleva su curva, así que el viaje es un arco. La ruta va en
 * fotogramas ya calculados: una sola animación de transform, que no pasa por el hilo principal.
 */
const arranque = (sale, llega) => (t) => t ** sale / (t ** sale + (1 - t) ** llega);
const RUTA = Array.from({ length: 19 }, (_, i) => [arranque(1.6, 4.2), arranque(2.4, 3), arranque(1.9, 3.7)].map((eje) => 1 - eje(i / 18)));
function repartir(de, ins, a, retraso) {
  const cs = getComputedStyle(ins);
  const tecla = crear("span", "ob-propuesta ob-propuesta--vuela", `<ins><span>${ins.innerHTML}</span></ins>`);
  tecla.setAttribute("data-estado", "aprobada");
  tecla.setAttribute("aria-hidden", "true");
  for (const n of ["data-theme", "data-marca"]) {
    const v = ins.closest(`[${n}]`)?.getAttribute(n);
    if (v) tecla.setAttribute(n, v);
  }
  tecla.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;font-size:${cs.fontSize};line-height:${cs.lineHeight};letter-spacing:${cs.letterSpacing}`;
  tecla.firstElementChild.style.padding = cs.padding;
  doc.body.appendChild(tecla);
  const op = { duration: VUELO, delay: retraso, fill: "both" };
  const [dx, dy, sx, sy] = [de.left - a.left, de.top - a.top, de.width / a.width - 1, de.height / a.height - 1];
  const viaje = animar(tecla, RUTA.map(([x, y, s]) => ({ transform: `translate(${dx * x}px, ${dy * y}px) scale(${1 + sx * s}, ${1 + sy * s})` })), op);
  animar(tecla, [{ opacity: 1 }, { opacity: 1, offset: 0.12 }, { opacity: 0, offset: 0.78 }, { opacity: 0 }], { ...op, pseudoElement: "::after" });
  animar($("span", tecla), [{ opacity: 0 }, { opacity: 0, offset: 0.34 }, { opacity: 1, offset: 0.8 }, { opacity: 1 }], op);
  const fin = () => tecla.remove();
  return viaje ? viaje.finished.then(fin, fin) : Promise.resolve(fin());
}

function iniciarPermiso(caja) {
  const lejos = caja.getAttribute("data-ob-propuestas");
  const propuestas = $$(".ob-propuesta", (lejos && elemento(lejos)) || caja);
  const total = propuestas.length;
  const nota = $(".ob-permiso__nota", caja);
  const original = nota?.textContent || "";
  const aprobar = $("[data-ob-aprobar]", caja);
  const pie = $(".ob-permiso__pie", caja) || caja;
  const renglones = [pie, ...$$(".ob-cambio", caja)];
  const fuera = new Set(); // lo que la persona dejó por fuera
  let respuesta = null; // null mientras espera; después, true o false
  let vuelta = null; // lo que Ctrl Z sabe deshacer
  let vez = 0;
  let pliegue = null;

  const id = (p) => p.getAttribute("data-id") || asegurarId(p, "propuesta");
  const dentro = () => propuestas.filter((p) => !fuera.has(p));
  const partes = () => {
    const si = respuesta === false ? [] : dentro();
    return { aprobadas: si.map(id), fuera: propuestas.filter((p) => !si.includes(p)).map(id) };
  };

  // La cuenta va en el botón y rueda; si no está escrita, se pone sola
  let cifra = aprobar && $("[data-ob-cifra]", aprobar);
  const texto = aprobar && Array.from(aprobar.childNodes).find((n) => n.nodeType === 3 && n.data.trim());
  if (!cifra && texto && total > 1) {
    const cara = crear("span");
    cifra = crear("span");
    cifra.setAttribute("data-ob-cifra", total);
    cara.append(`${texto.data.trim()} `, cifra);
    texto.replaceWith(cara);
  }
  // La línea en la que queda: qué se respondió, a qué hora y cómo deshacerlo
  const hecho = crear("span", "ob-permiso__hecho");
  const deshacer = crear("button", "ob-boton ob-boton--fantasma", "Deshacer");
  deshacer.type = "button";
  hecho.hidden = deshacer.hidden = true;
  pie.append(hecho, deshacer);
  caja.tabIndex = -1;

  const dice = (p, cual) => $(cual, p)?.textContent.trim() || "";
  const nombrar = (p, valor) => p.setAttribute("aria-label", [datoDe(p), valor].filter(Boolean).join(": "));
  /** Mientras se espera la respuesta: hundido si va, apagado si se dejó por fuera. */
  const vestir = (p) => {
    const va = !fuera.has(p);
    p.setAttribute("data-estado", va ? "propuesta" : "fuera");
    p.removeAttribute("data-llego");
    if (p.tagName !== "BUTTON") return;
    p.disabled = false;
    p.setAttribute("aria-pressed", String(va));
    p.setAttribute("data-ob-pista", va ? "Dejar por fuera" : "Volver a incluir");
    nombrar(p, [dice(p, "s"), dice(p, "ins")].filter(Boolean).join(" pasa a "));
  };
  /** Ya se respondió: el botón deja de serlo y dice solo el valor que quedó. */
  const cerrar = (p, queda) => {
    if (p.tagName !== "BUTTON") return;
    p.disabled = true;
    p.removeAttribute("aria-pressed");
    p.removeAttribute("data-ob-pista");
    nombrar(p, dice(p, queda));
  };
  const contar = () => {
    const n = total - fuera.size;
    if (cifra) O.cifra(cifra, n);
    if (aprobar) aprobar.disabled = total > 0 && !n;
    if (!nota) return;
    if (total && !n) nota.textContent = "Elige al menos uno";
    else nota.textContent = !fuera.size ? original : fuera.size === 1 ? "1 queda como está" : `${fuera.size} quedan como están`;
  };
  const alternar = (p) => {
    if (respuesta !== null) return;
    if (!fuera.delete(p)) fuera.add(p);
    vestir(p);
    contar();
    ocultarPista(true);
    anunciar(fuera.size < total ? `Van ${total - fuera.size} de ${total}` : "No va ninguno: elige al menos uno");
    emitir(caja, "propuesta", { id: id(p), dentro: !fuera.has(p), ...partes() });
  };
  /** Con los valores en otra parte, de la petición solo queda su última línea; si los trae adentro, siguen a la vista. */
  const plegar = (cambio) => {
    const soltar = (r) => {
      r.style.minHeight = "";
      if (r === pie) cambio();
    };
    if (!lejos) return renglones.forEach((r) => transformar(r, () => soltar(r)));
    transformar(caja, () => renglones.forEach(soltar));
    // Mientras dura, lo de arriba sigue ahí: sube con el pie y se va por debajo del canto. Acaba con la
    // animación y no con un reloj: en un equipo atrasado la caja alcanzaría a verse entera otra vez
    const mio = (pliegue = !reducido() && caja.getAnimations().at(-1));
    if (!mio) return;
    caja.setAttribute("data-plegando", "");
    mio.onfinish = mio.oncancel = () => mio === pliegue && caja.removeAttribute("data-plegando");
  };

  /** La última línea: «Aprobaste 5 cambios», con su hora. Devuelve lo que dice y cuántos nombra. */
  const decirHecho = (aprobado, cuales, hora) => {
    const cuantos = total === 1 ? "1 cambio" : cuales && cuales < total ? `${cuales} de ${total} cambios` : `${total} cambios`;
    const que = total ? `${aprobado ? "Aprobaste" : "Rechazaste"} ${cuantos}` : aprobado ? "Aprobado" : "Rechazado";
    hecho.innerHTML = `${icono(aprobado ? "check" : "menos", 16)}<span>${que}</span><time>${escapar(hora)}</time>`;
    caja.setAttribute("data-estado", aprobado ? "aprobado" : "rechazado");
    hecho.hidden = false;
    return { que, cuantos };
  };
  function responder(aprobado) {
    const mia = ++vez;
    const si = aprobado ? dentro() : [];
    const no = propuestas.filter((p) => !si.includes(p));
    respuesta = aprobado;
    // Lo que ocupaba dos líneas pasa a una (el pie en un celular, un valor largo): cada renglón guarda su
    // alto hasta que todo llega, y nada salta
    const altos = renglones.map((r) => r.offsetHeight);
    renglones.forEach((r, i) => (r.style.minHeight = `${altos[i]}px`));

    // Lo que se va deja su sitio y lo que se queda se corre a él. Los huecos ya están donde deben
    // cuando llega lo que los llena: se mide una sola vez, con todo en su lugar final
    const boton = !reducido() && si.length ? origenDe(aprobar) : null;
    let sitios = [];
    flip([...si.map((p) => $("ins", p)), ...no.map((p) => $("s", p))].filter(Boolean), () => {
      si.forEach((p) => p.setAttribute("data-estado", boton ? "llega" : "aprobada"));
      no.forEach((p) => p.setAttribute("data-estado", "rechazada"));
      if (boton) sitios = si.map((p) => $("ins", p).getBoundingClientRect());
    });
    si.forEach((p) => cerrar(p, "ins"));
    no.forEach((p) => cerrar(p, "s"));
    const paso = Math.min(50, 260 / Math.max(1, si.length - 1));
    const llegan = sitios.map((a, i) => {
      const seVe = a.width && a.bottom > 0 && a.top < window.innerHeight;
      const viaje = seVe ? repartir(boton.rect, $("ins", si[i]), a, i * paso) : new Promise((r) => setTimeout(r, i * paso));
      return viaje.then(() => {
        if (mia !== vez) return;
        si[i].setAttribute("data-llego", "");
        si[i].setAttribute("data-estado", "aprobada");
      });
    });

    const { que, cuantos } = decirHecho(aprobado, si.length, horaCorta());
    deshacer.hidden = false;
    enfocar(deshacer);
    anunciar(`${que}. Se puede deshacer.`);
    Promise.all(llegan).then(() => mia === vez && plegar(() => caja.toggleAttribute("data-plegado", !!lejos)));

    vuelta = { titulo: `${aprobado ? "Aprobar" : "Rechazar"}${total ? ` ${cuantos}` : ""}`, hacer: volverAPreguntar };
    if (deshacibles.push(vuelta) > 30) deshacibles.shift();
    // `devolver` es de esta respuesta: si ya la deshicieron y hay otra, no la toca
    emitir(caja, "permiso", { aprobado, ...partes(), devolver: () => mia === vez && volverAPreguntar() });
  }
  function volverAPreguntar() {
    if (respuesta === null) return;
    vez++;
    respuesta = null;
    const i = deshacibles.indexOf(vuelta);
    if (i >= 0) deshacibles.splice(i, 1);
    $$(".ob-propuesta--vuela").forEach((x) => x.remove());
    flip(propuestas.flatMap((p) => $$("s, ins", p)), () => propuestas.forEach(vestir));
    plegar(() => {
      caja.removeAttribute("data-plegado");
      caja.removeAttribute("data-estado");
      hecho.hidden = deshacer.hidden = true;
      contar();
    });
    enfocar(caja);
    emitir(caja, "permiso", { aprobado: null, ...partes() });
  }

  // Una conversación guardada se vuelve a abrir como quedó: sin viaje, sin «Deshacer» y sin poder tocar los valores
  const guardada = caja.getAttribute("data-respondida");
  if (guardada) (caja.getAttribute("data-fuera") || "").split(",").forEach((x) => propuestas.forEach((p) => id(p) === x.trim() && fuera.add(p)));
  propuestas.forEach((p) => {
    $("s", p)?.toggleAttribute("data-vacio", dice(p, "s") === "—");
    p.__obAlternar = alternar;
    vestir(p);
  });
  if (guardada) {
    respuesta = guardada === "aprobado";
    const si = respuesta ? dentro() : [];
    propuestas.forEach((p) => {
      p.setAttribute("data-estado", si.includes(p) ? "aprobada" : "rechazada");
      cerrar(p, si.includes(p) ? "ins" : "s");
    });
    decirHecho(respuesta, si.length, caja.getAttribute("data-cuando") || "");
    caja.toggleAttribute("data-plegado", !!lejos);
  }
  caja.addEventListener("click", (e) => {
    if (respuesta !== null) return;
    if (e.target.closest("[data-ob-aprobar]")) responder(true);
    else if (e.target.closest("[data-ob-rechazar]")) responder(false);
  });
  // «Deshacer» sale donde estaba «Aprobar»: el segundo clic de un doble clic no cuenta
  deshacer.addEventListener("click", (e) => e.detail < 2 && volverAPreguntar());
}
doc.addEventListener("click", (e) => {
  const p = e.target.closest?.("button.ob-propuesta");
  p?.__obAlternar?.(p);
});

/* ========================================================================================== */
/* Citas: lo que se dice y su prueba se encienden juntos                                         */
/* ========================================================================================== */
/*
 *   <a class="ob-cita" href="#fila-nordika" data-ob-cita>Nordika</a>
 *   <button data-ob-cita="#pagos">                   en lo que no es un enlace, el selector va aquí
 * Al pasar o al enfocar, la prueba lleva data-filo="encendido"; al pasar por la prueba, se enciende lo
 * que la cita. Pulsarla lleva hasta ella. Cada cita emite "ob:cita" con { destino, encendida }.
 */
const citas = new Set();
let encendidas = new Set();
let enFrase = new Set(); // las de la frase que se está escribiendo
const destinoDe = (cita) => cita.getAttribute("data-ob-cita") || cita.hash;
const pruebaDe = (cita) => $(destinoDe(cita));

function encenderCitas(ahora) {
  const cambian = [...encendidas].filter((c) => !ahora.has(c)).concat([...ahora].filter((c) => !encendidas.has(c)));
  encendidas = ahora;
  const vivas = new Set([...ahora].map(pruebaDe));
  for (const cita of cambian) {
    const destino = pruebaDe(cita);
    const encendida = ahora.has(cita);
    cita.toggleAttribute("data-encendida", encendida);
    if (vivas.has(destino)) destino?.setAttribute("data-filo", "encendido");
    else destino?.removeAttribute("data-filo");
    emitir(cita, "cita", { destino, encendida });
  }
}
/**
 * Lo que está debajo del cursor (o del foco) dice qué se enciende: la cita, o todas las de esa prueba. Si
 * no hay nada, sigue lo que se está diciendo.
 */
function mirarCitas(sobre) {
  if (!citas.size) return;
  const ahora = new Set();
  for (const cita of citas) {
    if (!cita.isConnected) citas.delete(cita);
    else if (sobre && (cita.contains(sobre) || sobre.closest(destinoDe(cita)))) ahora.add(cita);
  }
  encenderCitas(ahora.size ? ahora : enFrase);
}
function iniciarCita(cita) {
  if (!destinoDe(cita)) return;
  citas.add(cita);
  cita.addEventListener("click", (e) => {
    const destino = pruebaDe(cita);
    if (!destino) return;
    e.preventDefault();
    encenderCitas(new Set([cita])); // con el dedo no hay cursor encima: se queda encendida hasta el próximo toque
    const r = destino.getBoundingClientRect();
    destino.scrollIntoView({ block: r.top < 0 || r.bottom > window.innerHeight ? "center" : "nearest", behavior: reducido() ? "auto" : "smooth" });
    if (e.detail === 0 && destino.hasAttribute("tabindex")) enfocar(destino); // con el teclado, la lectura sigue allá
  });
}
doc.addEventListener("pointerover", (e) => mirarCitas(e.target.closest ? e.target : null));
doc.addEventListener("focusin", (e) => conFocoVisible(e.target) && mirarCitas(e.target));
raiz.addEventListener("pointerleave", () => mirarCitas(null));

/* ========================================================================================== */
/* Escribir a la vista y contar lo que va haciendo                                               */
/* ========================================================================================== */
/** El cuadro de escribir de una conversación: el más cercano hacia arriba. */
function redactorDe(el) {
  for (let p = el; p; p = p.parentElement) {
    const caja = p.matches("[data-ob-redactor]") ? p : $("[data-ob-redactor]", p);
    if (caja) return caja.__obRedactor;
  }
}
/** Lo que está en marcha en una conversación, una cosa a la vez. `alCambiar` recibe si hay algo o no. */
function llevarMarcha(caja, alCambiar) {
  let control = null;
  const ocupar = (nuevo) => {
    control = nuevo;
    alCambiar(!!nuevo);
  };
  const soltar = (viejo) => control === viejo && ocupar(null);
  /** `callado`: quien se fue de la pantalla no necesita oírlo. */
  const detener = (callado) => {
    const viejo = control;
    if (!viejo) return;
    soltar(viejo);
    viejo.abort();
    if (!callado) anunciar("Detenido");
  };
  const mientras = (hacer) => {
    detener(); // una cosa a la vez
    const nuevo = new AbortController();
    ocupar(nuevo);
    return Promise.resolve(hacer(nuevo.signal))
      .finally(() => soltar(nuevo))
      .catch((error) => {
        if (error?.name !== "AbortError") throw error; // detener no es un error
      });
  };
  return (caja.__obRedactor = { mientras, ocupar, soltar, detener, senal: () => control?.signal });
}
/** Todo lo que corre se puede detener: con la señal que le den, la de lo que ya está en marcha o una propia. */
function conSenal(turno, dada) {
  const redactor = redactorDe(turno);
  const senal = dada || redactor?.senal();
  if (senal) return { senal, soltar() {} };
  const control = new AbortController();
  redactor?.ocupar(control);
  return { senal: control.signal, soltar: () => redactor?.soltar(control) };
}
/** Un trozo que no es texto: una cita { texto, cita }, o un nodo tal cual. */
function trozoEspecial(trozo) {
  if (trozo.nodeType) return trozo;
  const cita = crear("a", "ob-cita", escapar(trozo.texto));
  cita.setAttribute("href", trozo.cita);
  cita.setAttribute("data-ob-cita", "");
  return cita;
}

O.asistente = {
  /**
   * Escribe un turno a la vista, con el cursor al final. `texto` es una cadena, una lista de trozos o
   * lo que va llegando de un modelo (cualquier iterable, también asíncrono). Un trozo es texto, una
   * cita { texto, cita: "#prueba" } o un nodo. Mientras dura una frase, sus pruebas van encendidas.
   * Da true si terminó y false si lo detuvieron.
   *   await Obsidiana.asistente.escribir(turno, ["Sube ", { texto: "Altamira", cita: "#altamira" }, "."])
   */
  async escribir(cual, texto, { ritmo = 34, senal: dada } = {}) {
    const turno = elemento(cual);
    const caja = turno && $(".ob-turno__texto", turno);
    if (!caja) return false;
    const mio = (turno.__obEscribe = {}); // si se le pide otro texto, el anterior se detiene
    const { senal, soltar } = conSenal(turno, dada);
    const vigente = () => turno.__obEscribe === mio && caja.isConnected;
    const sigue = () => vigente() && !senal.aborted;
    // Al detener se ve de una vez, aunque el modelo todavía no conteste
    const acabar = () => {
      if (!vigente() || !turno.hasAttribute("data-vivo")) return;
      turno.removeAttribute("data-vivo");
      caja.removeAttribute("aria-busy");
      if (senal.aborted) turno.append(crear("p", "ob-turno__corte", "Detuviste la respuesta"));
    };
    senal.addEventListener("abort", acabar, { once: true });
    $(".ob-turno__corte", turno)?.remove();
    caja.setAttribute("aria-live", "polite");
    caja.setAttribute("aria-busy", "true");
    turno.setAttribute("data-vivo", "");
    caja.replaceChildren();
    let escritas = 0;
    try {
      for await (const trozo of typeof texto === "string" ? [texto] : texto) {
        if (!sigue()) break;
        for (const palabra of typeof trozo === "string" ? trozo.split(/(?<=\s)/) : [trozoEspecial(trozo)]) {
          // Se agrega al final sin tocar lo ya escrito: un turno largo cuesta lo mismo que uno corto
          if (typeof palabra === "string" && caja.lastChild?.nodeType === 3) caja.lastChild.appendData(palabra);
          else caja.append(palabra);
          if (palabra.hasAttribute?.("data-ob-cita")) encenderCitas((enFrase = new Set([...enFrase, palabra])));
          // Empieza a paso de lectura y se va soltando: 400 palabras tardan lo que dos párrafos
          const tramo = 1 + Math.floor(++escritas / 60);
          const signo = /[.:;?!](?=\s*$)/.exec(palabra)?.[0];
          if (escritas % tramo === 0 && !reducido() && !doc.hidden) {
            // Al final de una frase respira: se lee como alguien que escribe, no como una máquina
            await new Promise((r) => setTimeout(r, signo ? (ritmo * 7) / tramo : ritmo * (0.6 + Math.random() * 0.8)));
            if (!sigue()) break;
          }
          if (enFrase.size && signo && ".?!".includes(signo)) encenderCitas((enFrase = new Set()));
        }
      }
    } catch (error) {
      if (!senal.aborted) throw error;
    } finally {
      if (enFrase.size) encenderCitas((enFrase = new Set()));
      acabar();
      soltar();
    }
    return sigue();
  },
  /**
   * Lo que va haciendo, un paso a la vez. Al terminar se pliega en una línea: «Hizo 3 pasos en 4 s».
   *   const t = Obsidiana.asistente.trabajar(turno, ["Leer los pagos", "Comparar los cupos"]);
   *   t.avanzar("24 meses");  t.listo();
   */
  trabajar(cual, pasos, { senal: dada } = {}) {
    const turno = elemento(cual);
    const { senal, soltar } = conSenal(turno, dada);
    const t0 = performance.now();
    const caja = crear("details", "ob-trabajo", `<summary hidden></summary><ol class="ob-registro">${pasos.map((p) => `<li class="ob-registro__paso"><span class="ob-registro__marca"></span>${escapar(p)}<span class="ob-registro__dato"></span></li>`).join("")}</ol>`);
    caja.open = true;
    const [resumen, lista] = caja.children;
    const filas = Array.from(lista.children);
    let actual = 0;
    filas[0]?.setAttribute("data-estado", "actual");
    const texto = $(".ob-turno__texto", turno);
    if (texto) texto.before(caja);
    else turno.append(caja);
    const parar = () => {
      soltar();
      if (!filas[actual]) return;
      filas[actual].removeAttribute("data-estado");
      $(".ob-registro__dato", filas[actual]).textContent = "Detenido";
    };
    if (senal.aborted) parar();
    else senal.addEventListener("abort", parar, { once: true });
    const avanzar = (dato = "") => {
      if (senal.aborted || !filas[actual]) return;
      filas[actual].setAttribute("data-estado", "hecho");
      $(".ob-registro__dato", filas[actual]).textContent = dato;
      filas[++actual]?.setAttribute("data-estado", "actual");
    };
    const listo = (dice) => {
      if (senal.aborted) return;
      while (filas[actual]) avanzar();
      soltar();
      const seg = Math.max(1, Math.round((performance.now() - t0) / 1000));
      resumen.innerHTML = `${icono("chevron-derecha", 14)}${escapar(dice || `Hizo ${pasos.length} ${pasos.length === 1 ? "paso" : "pasos"} en ${seg} s`)}`;
      const alto = caja.offsetHeight;
      resumen.hidden = false;
      const cerrar = () => {
        caja.open = false;
        caja.removeAttribute("data-plegando");
      };
      if (reducido() || !alto) return cerrar();
      // La lista sube y se va; cuando ya no está, aparece en su sitio la línea que la resume
      const linea = resumen.offsetHeight;
      caja.setAttribute("data-plegando", "");
      const ida = animar(lista, [{ transform: `translateY(${-linea}px)`, opacity: 1 }, { transform: `translateY(${-linea - 14}px)`, opacity: 0 }], { duration: tiempo("--t-salida", 140) + 20, easing: "ease-in", fill: "forwards" });
      const pliegue = animar(caja, [{ height: `${alto}px` }, { height: `${linea}px` }], { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") });
      const fin = () => (cerrar(), ida?.cancel());
      if (pliegue) pliegue.finished.then(fin, fin);
      else fin();
    };
    return { elemento: caja, avanzar, listo };
  },
  /**
   * La entrada de lo propuesto: una raya tacha lo vigente y el valor nuevo se hunde a su lado, uno detrás
   * de otro. El HTML ya los trae así; `retraso` (ms) espera sin que se vean antes de tiempo.
   */
  proponer(cuales, { retraso = 0 } = {}) {
    if (reducido()) return;
    const [corta, larga, morfo] = [tiempo("--t-estado", 240), tiempo("--t-ventana", 380), curva("--curva-morfo")];
    const medidas = Array.from(cuales, (p) => {
      const [s, ins] = [$("s", p), $("ins", p)];
      return { s, ins, corre: s && p.closest('[data-alineacion="derecha"]') ? ins.getBoundingClientRect().right - s.getBoundingClientRect().right : 0 };
    });
    medidas.forEach(({ s, ins, corre }, i) => {
      const op = (duration, easing, mas = 0) => ({ duration, easing, delay: retraso + i * 90 + mas, fill: "backwards" });
      animar(ins, [{ transform: "translateY(-5px) scale(1.06)", opacity: 0 }, { opacity: 1, offset: 0.5 }, { transform: "none", opacity: 1 }], op(larga, morfo, 120));
      if (!s) return;
      if (corre) animar(s, [{ translate: `${corre}px 0` }, { translate: "0 0" }], op(larga, morfo));
      animar(s, [{ color: "var(--texto-1)" }, {}], op(corta, "ease-out", 120));
      animar(s, [{ transform: "scaleX(0)", transformOrigin: "0 50%" }, { transform: "none", transformOrigin: "0 50%" }], { ...op(corta, curva("--curva")), pseudoElement: "::after" });
    });
  },
  /**
   * Algo que hace la aplicación por su cuenta: el botón de la conversación dice «Detener» hasta que
   * termine. `hacer` recibe la señal que avisa si lo pulsaron.
   */
  mientras: (cual, hacer) => redactorDe(elemento(cual))?.mientras(hacer),
  /** Detiene lo que esté en marcha en una conversación: lo mismo que pulsar «Detener». */
  detener: (cual) => redactorDe(elemento(cual))?.detener(),
  /** Para un cuadro de escribir que dibuja otro (el kit de React): lleva lo que está en marcha y avisa cuando cambia. */
  redactor: (caja, alCambiar) => llevarMarcha(caja, alCambiar),
  /** Lo mismo que hacen escribir() y trabajar() al empezar, para quien corre algo aparte: { senal, soltar() }. */
  ocupar: (cual, senal) => conSenal(elemento(cual), senal),
  permiso: (cual) => elemento(cual) && enfocar(elemento(cual))
};

/* ========================================================================================== */
/* La conversación sigue lo último que llega; si alguien subió a leer, no lo mueve               */
/* ========================================================================================== */
function iniciarHilo(hilo) {
  let sigue = true;
  let antes = 0;
  let barra = null;
  if (!hilo.hasAttribute("role")) hilo.setAttribute("role", "log");
  const volver = crear("button", "ob-boton ob-boton--sm ob-hilo__volver", `Ir a lo último${icono("chevron-abajo", 14)}`);
  volver.type = "button";
  volver.hidden = true;
  const falta = () => hilo.scrollHeight - hilo.scrollTop - hilo.clientHeight;
  const asomar = () => (volver.hidden = sigue || falta() < 48);
  const bajar = () => {
    if (sigue) hilo.scrollTo({ top: hilo.scrollHeight, behavior: reducido() ? "auto" : "smooth" });
    asomar();
  };
  hilo.addEventListener(
    "scroll",
    () => {
      const y = hilo.scrollTop;
      if (falta() < 3) sigue = true;
      else if (y < antes - 1) sigue = false; // subió: manda quien está leyendo
      antes = y;
      asomar();
    },
    { passive: true }
  );
  volver.addEventListener("click", () => {
    sigue = true;
    bajar();
  });
  // Solo se mira cuando algo cambia de alto: escribir dentro de un renglón no cuesta nada
  const alto = new ResizeObserver(() => {
    // Quien vaya debajo (el cuadro de escribir) puede reservar el mismo ancho que la barra
    const ancho = hilo.offsetWidth - hilo.clientWidth;
    if (ancho !== barra) hilo.parentElement?.style.setProperty("--ob-barra", `${(barra = ancho)}px`);
    bajar();
  });
  [hilo, ...hilo.children].forEach((h) => alto.observe(h));
  hilo.append(volver);
  new MutationObserver((cambios) => {
    for (const { addedNodes } of cambios)
      for (const h of addedNodes) {
        if (h.nodeType !== 1 || h === volver) continue;
        alto.observe(h);
        if (h.matches('.ob-turno[data-de="persona"]')) sigue = true; // acaba de escribir: va abajo con lo suyo
      }
    if (!volver.isConnected) hilo.append(volver);
  }).observe(hilo, { childList: true });
}

/* ========================================================================================== */
/* Escribirle: «Enviar» pasa a «Detener» mientras hay algo en marcha                             */
/* ========================================================================================== */
/*
 * Enter envía (Mayús y Enter baja de línea) y Escape detiene. Evento "ob:enviar" con { texto, mientras }:
 *   mientras(async (senal) => { … })   el botón dice «Detener» hasta que termine. `senal` avisa si lo
 *                                      pulsaron y sirve tal cual en fetch; escribir() y trabajar() la
 *                                      toman solos
 */
function iniciarRedactor(caja) {
  const area = $(".ob-redactor__area", caja);
  const enviar = $("[data-ob-enviar]", caja);
  if (!area) return;
  const caras = [];
  if (enviar) {
    const reposo = crear("span", "ob-boton__cara ob-boton__cara--reposo");
    reposo.append(...enviar.childNodes);
    caras.push(reposo, crear("span", "ob-boton__cara ob-boton__cara--detener", '<i class="ob-redactor__alto"></i>Detener'));
    const juntas = crear("span", "ob-boton__caras");
    juntas.append(...caras);
    enviar.append(juntas);
  }
  const pintar = () => {
    const ocupado = !!marcha.senal();
    caja.toggleAttribute("data-ocupado", ocupado);
    caras.forEach((c, i) => c.setAttribute("aria-hidden", String(!!i !== ocupado)));
    if (enviar) enviar.disabled = !ocupado && !area.value.trim();
  };
  const marcha = llevarMarcha(caja, (ocupado) => {
    if (!ocupado && doc.activeElement === enviar) enfocar(area); // el botón se va a apagar
    pintar();
  });
  const crecer = () => {
    pintar();
    // Donde el navegador no la hace crecer sola (field-sizing), crece aquí
    if (CSS.supports("field-sizing", "content")) return;
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight}px`;
  };
  const mandar = () => {
    const texto = area.value.trim();
    if (!texto || marcha.senal() || emitir(caja, "enviar", { texto, mientras: marcha.mientras }, true).defaultPrevented) return;
    area.value = "";
    crecer();
  };
  area.addEventListener("input", crecer);
  area.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    mandar();
  });
  caja.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !marcha.senal()) return;
    e.preventDefault();
    marcha.detener();
  });
  // El segundo clic de un doble clic en «Enviar» ya cae en «Detener»: no cuenta
  enviar?.addEventListener("click", (e) => (marcha.senal() ? e.detail < 2 && marcha.detener() : mandar()));
  crecer();
}
