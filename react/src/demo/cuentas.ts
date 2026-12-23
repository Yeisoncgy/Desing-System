import {
  type DatosCalor,
  type DatosEjes,
  type DatosMeta,
  diasEntre,
  diaSemana,
  type EstadoSistema,
  finMes,
  formatearNumero,
  inicioMes,
  MESES,
  type Periodo,
  sumarDias,
} from '../obsidiana';
import { CIUDADES, CLIENTES, HOY, MEDIOS, type Pedido, resumen, semanaDe, TODOS } from './datos';

/*
 * Las cuentas del Panel: de los pedidos a lo que pide cada pieza. Son las mismas del catálogo
 * (catalogo/guion/53-panel.js), sin nada de React.
 */

const FECHAS = TODOS.map((p) => p.fecha).sort();
export const PRIMER_DIA = FECHAS[0] ?? HOY;
export const ULTIMO_DIA = FECHAS.at(-1) ?? HOY;

const DIAS_TRABAJO = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

const menor = (x: string, y: string) => (x < y ? x : y);
const mayor = (x: string, y: string) => (x > y ? x : y);
const lunesDe = (dia: string) => sumarDias(dia, -diaSemana(dia));
const mesDe = (dia: string) => MESES[Number(dia.slice(5, 7)) - 1] ?? '';
const diaCorto = (dia: string) => `${Number(dia.slice(8))} ${mesDe(dia).slice(0, 3)}`;
const conMayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Todos los días de un tramo; ninguno si está al revés. */
const diasDe = (desde: string, hasta: string) =>
  Array.from({ length: Math.max(0, diasEntre(desde, hasta) + 1) }, (_, i) => sumarDias(desde, i));

const abierto = (p: Pedido) => p.estado !== 'completado' && p.estado !== 'anulado';
const unidades = (lista: readonly Pedido[]) => lista.reduce((s, p) => s + p.cantidad, 0);

/** Cómo se llama el periodo y contra qué se compara. Uno a medias, con el anterior a la misma altura. */
function periodoDe({ desde, hasta }: Periodo) {
  const dias = diasEntre(desde, hasta) + 1;
  const esMes = desde === inicioMes(desde) && hasta === finMes(desde);
  const finAntes = sumarDias(desde, -1);
  const iniAntes = esMes ? inicioMes(finAntes) : sumarDias(desde, -dias);
  const aMedias = desde <= HOY && HOY < hasta;
  const corte = aMedias ? menor(finAntes, sumarDias(iniAntes, diasEntre(desde, HOY))) : finAntes;
  const comun = { dias, antes: { desde: iniAntes, hasta: finAntes }, corte };
  if (esMes) {
    const anterior = mesDe(finAntes);
    return {
      ...comun,
      titulo: `Entregado en ${mesDe(desde)}`,
      nombres: [conMayuscula(mesDe(desde)), conMayuscula(anterior)] as const,
      contra: aMedias ? `frente al ${Number(corte.slice(8))} de ${mesDe(corte)}` : `frente a ${anterior}`,
      contraTodo: `frente a ${anterior}`,
      igual: `Igual que ${anterior}`,
    };
  }
  const contra = dias === 1 ? 'frente al día anterior' : `frente a los ${dias} días anteriores`;
  return {
    ...comun,
    titulo: dias === 1 ? `Entregado el ${diaCorto(desde)}` : `Entregado del ${diaCorto(desde)} al ${diaCorto(hasta)}`,
    nombres: ['Este periodo', 'El anterior'] as const,
    contra,
    contraTodo: contra,
    igual: dias === 1 ? 'Igual que el día anterior' : `Igual que los ${dias} días anteriores`,
  };
}

/** Las semanas de la gráfica, por su lunes: nueve, hasta la última del periodo. Fuera de los datos no hay. */
function semanasDe({ desde, hasta }: Periodo): string[] {
  const primerLunes = lunesDe(PRIMER_DIA);
  const ultima = mayor(menor(lunesDe(hasta), lunesDe(ULTIMO_DIA)), sumarDias(primerLunes, 56));
  const primera = mayor(menor(sumarDias(ultima, -56), lunesDe(desde)), primerLunes);
  return Array.from({ length: diasEntre(primera, ultima) / 7 + 1 }, (_, i) => sumarDias(primera, i * 7));
}

/** `historia`, los de octubre y noviembre; `pedidos`, los de diciembre. */
export function cuentasDe(historia: readonly Pedido[], pedidos: readonly Pedido[], periodo: Periodo) {
  const todos = [...historia, ...pedidos];
  const { desde, hasta } = periodo;
  const entre = (a: string, b: string) => todos.filter((p) => p.estado !== 'anulado' && p.fecha >= a && p.fecha <= b);
  const entregadas = (a: string, b: string) => unidades(entre(a, b).filter((p) => p.estado === 'completado'));
  /** Lo entregado que se va sumando día por día. */
  const sumando = (a: string, b: string) => {
    let suma = 0;
    return diasDe(a, b).map((dia) => (suma += entregadas(dia, dia)));
  };

  /* --- Las cifras --- */
  const p = periodoDe(periodo);
  const de = (t: Periodo) => resumen(todos.filter((x) => x.fecha >= t.desde && x.fecha <= t.hasta));
  const ahora = de(periodo);
  const antes = de(p.antes);
  const hayAntes = antes.total > 0;
  const linea: DatosEjes = {
    nombre: p.nombres[0],
    valores: sumando(desde, menor(hasta, HOY)),
    comparacionNombre: p.nombres[1],
    comparacion: hayAntes ? sumando(p.antes.desde, p.antes.hasta) : null,
    etiquetas: diasDe(desde, hasta).map(diaCorto),
    unidad: 'unidades',
  };

  /* --- Las semanas: lo del periodo va encendido, lo demás queda de fondo --- */
  const lunes = semanasDe(periodo);
  const nombres = lunes.map(semanaDe);
  const hoy = nombres.indexOf(semanaDe(HOY));
  const enPeriodo = lunes.flatMap((l, i) => (sumarDias(l, 6) >= desde && l <= hasta ? [i] : []));
  const enSemana = (medio: string, l: string) => entre(l, sumarDias(l, 6)).filter((x) => x.medio === medio);
  // Sin semanas del periodo a la vista se apagan todas
  const encendidas = [enPeriodo[0] ?? lunes.length, enPeriodo.at(-1) ?? lunes.length] as const;
  const semanas: DatosEjes = {
    etiquetas: nombres,
    eje: 'Semana',
    unidad: 'pedidos',
    previstoNombre: 'Por entregar',
    apiladas: true,
    margen: 34,
    hoy: hoy < 0 ? null : hoy,
    resaltar: encendidas,
    series: MEDIOS.map((medio) => ({
      nombre: medio,
      ...(medio === 'Marítimo' && { serie: 'neutra' as const }), // el latón ya quiere decir «pendiente»
      valores: lunes.map((l) => enSemana(medio, l).length),
      previstos: lunes.map((l) => enSemana(medio, l).filter(abierto).length),
    })),
  };

  /* --- El calor: las mismas semanas, en la misma vertical --- */
  const porDia = DIAS_TRABAJO.map((_, d) => lunes.map((l) => unidades(entre(sumarDias(l, d), sumarDias(l, d)))));
  const calor: DatosCalor = {
    nombre: 'Unidades',
    unidad: 'u',
    eje: 'Semana',
    filas: DIAS_TRABAJO,
    columnas: nombres,
    valores: porDia,
    hoy: hoy < 0 ? null : [diaSemana(HOY), hoy],
    margen: 34,
  };
  const maximo = Math.max(...porDia.flat());
  const d = porDia.findIndex((fila) => fila.includes(maximo));
  const dia = sumarDias(lunes[porDia[d]?.indexOf(maximo) ?? 0] ?? HOY, d);
  const falta = diasEntre(HOY, dia);
  const cuando =
    falta === 0 ? 'es hoy' : falta === 1 ? 'es mañana' : `${falta < 0 ? 'fue' : 'será'} el ${diaCorto(dia)}`;

  /* --- La meta: los pedidos de un mes normal, que es el promedio de octubre y noviembre --- */
  const ciudades = CIUDADES.map((nombre) => {
    const suyos = entre(desde, hasta).filter((x) => x.ciudad === nombre);
    const normal = historia.filter((x) => x.ciudad === nombre && x.estado !== 'anulado').length / 2;
    return {
      normal,
      elemento: {
        nombre,
        valor: suyos.length,
        previsto: suyos.filter(abierto).length,
        meta: Math.max(1, Math.round(normal * (p.dias / 30.4))),
      },
    };
  });
  const meta: DatosMeta = {
    unidad: 'pedidos',
    eje: 'Ciudad',
    valorNombre: 'Van',
    previstoNombre: 'Por entregar',
    // Siempre en el mismo orden, de la que más pide a la que menos: así un mes se compara con otro sin buscar
    elementos: ciudades.sort((x, y) => y.normal - x.normal).map((c) => c.elemento),
  };

  return {
    ...p,
    ahora,
    hayAntes,
    empezo: desde <= HOY,
    cambio: ahora.entregadas - entregadas(p.antes.desde, p.corte),
    puntos: ahora.aTiempo - antes.aTiempo,
    linea,
    semanas,
    calor,
    pico: `El pico ${cuando}: ${formatearNumero(maximo)} unidades`,
    meta,
  };
}

/* --- Hay que mirar: lo que pide hacer algo, de lo más atrasado a lo que viene --- */

export interface Cosa {
  id: string;
  estado: EstadoSistema;
  /** El estado, dicho para quien no ve su forma. */
  dice: string;
  dia: string;
  quien: string;
  que: string;
  /** Los pedidos de los que habla. */
  pedidos: readonly Pedido[];
  accion: string;
  /** Lo que se avisa al hacerlo y lo que cambia en esos pedidos. */
  hecho: string;
  cambia: Partial<Pedido>;
}

const MANANA = sumarDias(HOY, 1);
const EN_CORTO: Record<string, string> = {
  'Paneles acústicos': 'paneles',
  'Mobiliario modular': 'muebles',
  'Luminarias LED': 'luminarias',
  'Sillas de trabajo': 'sillas',
  'Señalética interior': 'señales',
  'Mamparas de vidrio': 'mamparas',
  'Alfombra modular': 'alfombras',
  'Estanterías metálicas': 'estanterías',
};
const porPlazo = (x: Cosa, y: Cosa) => x.dia.localeCompare(y.dia) || x.id.localeCompare(y.id);

export function cosasDe(pedidos: readonly Pedido[]): Cosa[] {
  const vencidos = pedidos
    .filter((p) => p.estado === 'vencido')
    .map(
      (p): Cosa => ({
        id: p.id,
        estado: 'vencido',
        dice: 'Vencido',
        dia: p.fecha,
        quien: p.cliente,
        que: `, ${formatearNumero(p.cantidad)} ${EN_CORTO[p.producto] ?? 'unidades'}`,
        pedidos: [p],
        accion: 'Para mañana',
        hecho: `${p.id} sale mañana`,
        cambia: { fecha: MANANA, semana: semanaDe(MANANA), entrega: MANANA, estado: 'en-curso' },
      }),
    );
  const hoy = pedidos.filter((p) => abierto(p) && p.fecha === HOY);
  const enCamino: Cosa = {
    id: 'hoy',
    estado: 'en-curso',
    dice: 'En curso',
    dia: HOY,
    quien: `${hoy.length} ${hoy.length === 1 ? 'entrega' : 'entregas'}`,
    que: ' en camino',
    pedidos: hoy,
    accion: 'Ya llegaron',
    hecho: `Entregadas ${formatearNumero(unidades(hoy))} unidades`,
    cambia: { estado: 'completado' },
  };
  const deudas = CLIENTES.flatMap((cliente): Cosa[] => {
    const suyos = pedidos.filter((p) => p.cliente === cliente && p.estado === 'completado' && !p.pagado);
    const valor = suyos.reduce((s, p) => s + p.valor, 0);
    if (valor <= 40000) return [];
    const debe = `USD ${formatearNumero(valor)}`;
    return [
      {
        id: cliente,
        estado: 'pendiente',
        dice: 'Pendiente de pago',
        // Se paga a quince días de la primera entrega
        dia: sumarDias(suyos.map((p) => p.fecha).sort()[0] ?? HOY, 15),
        quien: cliente,
        que: ` debe ${debe}`,
        pedidos: suyos,
        accion: 'Ya pagó',
        hecho: `${cliente} pagó ${debe}`,
        cambia: { pagado: true },
      },
    ];
  });
  return [...vencidos, ...(hoy.length ? [enCamino] : []), ...deudas].sort(porPlazo);
}
