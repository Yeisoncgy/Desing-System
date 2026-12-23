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
