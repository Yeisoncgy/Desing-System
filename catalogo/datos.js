/* Obsidiana · catálogo: datos de ejemplo. Todo es ficticio y no forma parte del sistema. */
/*
 * Una sola fuente para la portada, el Panel, Pedidos, Despachos y las páginas de datos: si una pantalla
 * dice 48, la otra también. Los números no se escriben a mano, salen de CATALOGO.resumen().
 *
 *   CATALOGO.pedidos            los 48 de diciembre: con ellos trabaja la pantalla Pedidos
 *   CATALOGO.historia           los de octubre y noviembre, ya cerrados: para comparar semanas
 *   CATALOGO.todos              los dos juntos
 *   CATALOGO.resumen(lista)     total, unidades, valor, por estado, por semana, por ciudad, por cobrar…
 *   CATALOGO.HOY                el catálogo vive en el martes 22 de diciembre de 2026
 */
window.CATALOGO = (function () {
  "use strict";
  const HOY = "2026-12-22";
  const CLIENTES = ["Altamira", "Nordika", "Brisa Textil", "Corvel Industrial", "Lumen Andino", "Ferrovía Sur", "Tessera Diseño", "Quanta Labs", "Monteverde Café", "Arco Norte"];
  const PRODUCTOS = ["Paneles acústicos", "Mobiliario modular", "Luminarias LED", "Sillas de trabajo", "Señalética interior", "Mamparas de vidrio", "Alfombra modular", "Estanterías metálicas"];
  const CIUDADES = ["Bogotá", "Medellín", "Lima", "Quito", "Santiago", "Cali", "Guadalajara", "Ciudad de Panamá"];
  const PERSONAS = ["Ana Navarro", "Bruno Salas", "Carla Ríos", "Diego Mora", ""];
  const ESTADOS = [["vencido", "Vencido"], ["en-curso", "En curso"], ["en-proceso", "En proceso"], ["pendiente", "Pendiente"], ["completado", "Completado"], ["anulado", "Anulado"]];
  const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const MEDIOS = ["Terrestre", "Marítimo", "Aéreo"];
  const textoEstado = Object.fromEntries(ESTADOS);

  /* --- Fechas: todo en UTC, sin sorpresas de zona horaria --- */
  const aFecha = (iso) => new Date(`${iso}T00:00:00Z`);
  const aIso = (d) => d.toISOString().slice(0, 10);
  const sumar = (iso, dias) => aIso(new Date(+aFecha(iso) + dias * 864e5));
  const diasEntre = (a, b) => Math.round((aFecha(b) - aFecha(a)) / 864e5);
  const enTexto = (iso) => `${iso.slice(8)} ${MESES[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
  const diaCorto = (iso) => `${Number(iso.slice(8))} ${MESES[Number(iso.slice(5, 7)) - 1]}`;
  /** Semana ISO: "S52". */
  const semanaDe = (iso) => {
    const d = aFecha(iso);
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    return `S${Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)}`;
  };
  const habiles = (desde, hasta) => {
    const lista = [];
    for (let d = desde; d <= hasta; d = sumar(d, 1)) if (aFecha(d).getUTCDay() && d !== "2026-12-25") lista.push(d);
    return lista;
  };

  /* --- Siempre los mismos datos: se generan con una semilla fija --- */
  let semilla = 11;
  const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
  const elegir = (l) => l[Math.floor(azar() * l.length)];
  const medioA = (ciudad) => {
    if (["Bogotá", "Medellín", "Cali"].includes(ciudad)) return "Terrestre";
    return azar() < (ciudad === "Quito" ? 0.55 : 0.28) ? "Aéreo" : "Marítimo";
  };
  function pedido(numero, estado, fecha, fijo = {}) {
    const cantidad = fijo.cantidad ?? Math.round(40 + azar() * azar() * 2300);
    const valor = fijo.valor ?? Math.round(cantidad * (18 + azar() * 34));
    const ciudad = fijo.ciudad ?? elegir(CIUDADES);
    return {
      id: `PE-${numero}`,
      cliente: fijo.cliente ?? elegir(CLIENTES),
      estado,
      estadoTexto: textoEstado[estado],
      producto: fijo.producto ?? elegir(PRODUCTOS),
      cantidad,
      valor,
      ciudad,
      medio: fijo.medio ?? medioA(ciudad),
      responsable: fijo.responsable ?? (estado === "pendiente" && azar() < 0.4 ? "" : elegir(PERSONAS.slice(0, 4))),
      fecha,
      semana: semanaDe(fecha),
      entrega: estado === "anulado" ? "" : enTexto(fecha),
      // Lo entregado hace más de dos semanas ya se cobró; lo reciente, a veces
      pagado: estado === "completado" && (diasEntre(fecha, HOY) > 14 || azar() < 0.45)
    };
  }

  /* Octubre y noviembre: 96 pedidos cerrados */
  const viejos = habiles("2026-10-05", "2026-11-28");
  const historia = Array.from({ length: 96 }, (_, i) => pedido(25918 + i, azar() < 0.05 ? "anulado" : "completado", viejos[Math.floor(((i + azar()) / 96) * viejos.length)]));

  /* Diciembre: 48. Lo de antes de hoy ya se entregó o se venció; lo de esta semana va en camino; lo demás espera */
  const FIJOS = {
    26014: ["en-curso", "2026-12-23", { cliente: "Altamira", producto: "Paneles acústicos", cantidad: 412, valor: 12480, ciudad: "Bogotá", responsable: "Ana Navarro" }],
    26015: ["pendiente", "2026-12-29", { cliente: "Nordika", producto: "Luminarias LED", cantidad: 260, valor: 8315, ciudad: "Lima", responsable: "Bruno Salas" }],
    26016: ["completado", "2026-12-11", { cliente: "Brisa Textil", producto: "Mobiliario modular", cantidad: 940, valor: 31900, ciudad: "Medellín", responsable: "Carla Ríos" }],
    26017: ["en-proceso", "2026-12-28", { cliente: "Lumen Andino", producto: "Señalética interior", cantidad: 180, valor: 4260, ciudad: "Quito", responsable: "Diego Mora" }],
    26018: ["completado", "2026-12-16", { cliente: "Ferrovía Sur", producto: "Estanterías metálicas", cantidad: 655, valor: 19750, ciudad: "Santiago", responsable: "Ana Navarro" }],
    26027: ["vencido", "2026-12-10", { cliente: "Lumen Andino", cantidad: 318, valor: 9400 }],
    26033: ["vencido", "2026-12-17", { cliente: "Corvel Industrial" }],
    26041: ["vencido", "2026-12-19", { cliente: "Nordika" }],
    26022: ["anulado", "2026-12-15", {}],
    26036: ["anulado", "2026-12-22", {}],
    26049: ["anulado", "2026-12-30", {}]
  };
  const pasados = habiles("2026-12-01", "2026-12-21");
  const cola = [
    ...Array.from({ length: 25 }, (_, i) => ["completado", pasados[Math.floor(((i + azar()) / 25) * pasados.length)]]),
    ...["2026-12-22", "2026-12-22", "2026-12-23", "2026-12-23", "2026-12-24"].map((f) => ["en-curso", f]),
    ...["2026-12-26", "2026-12-28", "2026-12-29"].map((f) => ["en-proceso", f]),
    ...["2026-12-26", "2026-12-29", "2026-12-30", "2026-12-31"].map((f) => ["pendiente", f])
  ];
  // Las referencias no van en orden de entrega: se barajan
  for (let i = cola.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [cola[i], cola[j]] = [cola[j], cola[i]];
  }
  const pedidos = Array.from({ length: 48 }, (_, i) => {
    const numero = 26014 + i;
    const [estado, fecha, fijo] = FIJOS[numero] || cola.pop();
    return pedido(numero, estado, fecha, fijo);
  });
  const todos = [...historia, ...pedidos];

  /* --- Las cuentas, una sola vez --- */
  const contar = (lista, clave) => {
    const m = new Map();
    for (const p of lista) {
      const c = m.get(p[clave]) || { n: 0, unidades: 0, valor: 0 };
      c.n++;
      c.unidades += p.cantidad;
      c.valor += p.valor;
      m.set(p[clave], c);
    }
    return m;
  };
  function resumen(lista = pedidos) {
    const vivos = lista.filter((p) => p.estado !== "anulado");
    const suma = (l, clave) => l.reduce((s, p) => s + p[clave], 0);
    const de = (...estados) => lista.filter((p) => estados.includes(p.estado));
    const porEstado = Object.fromEntries(ESTADOS.map(([id, texto]) => [id, { texto, n: 0, unidades: 0, valor: 0, ...contar(lista, "estado").get(id) }]));
    const completados = de("completado");
    const vencidos = de("vencido");
    const deben = completados.filter((p) => !p.pagado);
    return {
      total: lista.length,
      unidades: suma(vivos, "cantidad"),
      valor: suma(vivos, "valor"),
      porEstado,
      abiertos: de("pendiente", "en-proceso", "en-curso", "vencido").length,
      hoy: vivos.filter((p) => p.fecha === HOY && p.estado !== "completado").length,
      entregadas: suma(completados, "cantidad"),
      porCobrar: { valor: suma(deben, "valor"), clientes: new Set(deben.map((p) => p.cliente)).size },
      aTiempo: completados.length + vencidos.length ? Math.round((completados.length / (completados.length + vencidos.length)) * 100) : 100
    };
  }
  /** Pedidos por semana y por medio: [{ semana, n, Terrestre, Marítimo, Aéreo }] */
  function porSemana(lista = todos) {
    const filas = new Map();
    for (const p of lista) {
      if (p.estado === "anulado") continue;
      const f = filas.get(p.semana) || { semana: p.semana, n: 0, Terrestre: 0, Marítimo: 0, Aéreo: 0 };
      f.n++;
      f[p.medio]++;
      filas.set(p.semana, f);
    }
    return [...filas.values()].sort((a, b) => a.semana.localeCompare(b.semana, "es", { numeric: true }));
  }
  const cuenta = (lista, clave) => [...contar(lista, clave)].map(([nombre, c]) => ({ nombre, ...c })).sort((a, b) => b.n - a.n);

  return { HOY, CLIENTES, PRODUCTOS, CIUDADES, PERSONAS, ESTADOS, MESES, DIAS, MEDIOS, pedidos, historia, todos, resumen, porSemana, cuenta, fechas: { aFecha, aIso, sumar, diasEntre, enTexto, diaCorto, semanaDe } };
})();
