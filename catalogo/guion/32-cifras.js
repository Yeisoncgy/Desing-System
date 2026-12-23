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
