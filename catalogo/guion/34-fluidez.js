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
