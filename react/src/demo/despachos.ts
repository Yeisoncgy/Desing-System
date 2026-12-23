import { useSyncExternalStore } from 'react';
import { formatearNumero, MESES, normalizarTexto, type TonoTarea } from '../obsidiana';
import { HOY, PEDIDOS, type Pedido, sumarDias } from './datos';

/*
 * Los despachos de la semana, los mismos del catálogo (catalogo/guion/50-despachos.js). Cada uno es una
 * tarea de un pedido: el cliente, quién responde y la cantidad salen de él. De esta única lista salen
 * el tablero, el cronograma, la semana y las cuentas. Vive fuera de la pantalla: al volver, todo sigue
 * como se dejó.
 */
export type EtapaDespacho = 'por-hacer' | 'en-curso' | 'revision' | 'despachado';

export interface Etapa {
  id: EtapaDespacho;
  nombre: string;
  tono: TonoTarea;
  /** Cuántos caben a la vez. */
  tope?: number;
  vacio: string;
}

export const ETAPAS: readonly Etapa[] = [
  { id: 'por-hacer', nombre: 'Por hacer', tono: 'neutra', vacio: 'Nada por hacer' },
  { id: 'en-curso', nombre: 'En curso', tono: 'en-curso', vacio: 'Suelta aquí lo que empieces' },
  { id: 'revision', nombre: 'Revisión', tono: 3, tope: 3, vacio: 'Todo revisado' },
  { id: 'despachado', nombre: 'Despachado', tono: 'completado', vacio: 'Suelta aquí lo que ya salió' },
];

export interface Despacho {
  id: string;
  /** La referencia de su pedido; null si no se reconoció ninguno. */
  pedido: string | null;
  etapa: EtapaDespacho;
  /** Días aaaa-mm-dd. */
  desde: string;
  vence: string;
  que: string;
  quien: string;
  /** De 0 a 1. */
  avance: number;
  donde?: string;
  salio?: string;
  /** Lo creó la persona: en el cronograma va arriba. */
  nuevo?: boolean;
}

const PEDIDO = new Map(PEDIDOS.map((p) => [p.id, p]));
export const pedidoDe = (d: Despacho): Pedido | undefined => (d.pedido ? PEDIDO.get(d.pedido) : undefined);
export const etapaDe = (d: Despacho) => ETAPAS.find((e) => e.id === d.etapa) as Etapa;

function despacho(
  id: string,
  pedido: number,
  etapa: EtapaDespacho,
  desde: number,
  vence: number,
  que: string,
  mas?: Partial<Despacho>,
): Despacho {
  const p = PEDIDO.get(`PE-${pedido}`) as Pedido;
  return {
    id,
    pedido: p.id,
    etapa,
    desde: `2026-12-${desde}`,
    vence: `2026-12-${vence}`,
    que: que.replace('#', formatearNumero(p.cantidad)),
    quien: p.responsable,
    avance: 0,
    ...mas,
  };
}
const HECHO = { avance: 1, salio: HOY };
const DE_AYER = { avance: 1, salio: '2026-12-21' };
const INICIALES: readonly Despacho[] = [
  despacho('D-201', 26015, 'por-hacer', 21, 22, 'Reservar cupo del barco a Lima'),
  despacho('D-204', 26030, 'por-hacer', 22, 23, 'Pedir certificado de origen'),
  despacho('D-207', 26017, 'por-hacer', 23, 24, 'Pedir guía aérea a Quito'),
  despacho('D-208', 26023, 'por-hacer', 23, 24, 'Apartar camión para Cali'),
  despacho('D-206', 26060, 'por-hacer', 23, 26, 'Cotizar flete a Medellín'),
  despacho('D-198', 26014, 'en-curso', 19, 22, 'Cargar # paneles', { avance: 0.6, donde: 'En bodega' }),
  despacho('D-200', 26052, 'en-curso', 21, 22, 'Descargar en Panamá', { avance: 0.3, donde: 'En puerto' }),
  despacho('D-199', 26024, 'en-curso', 21, 23, 'Empacar # estanterías', { avance: 0.45, donde: 'En bodega' }),
  despacho('D-202', 26026, 'en-curso', 22, 24, 'Empacar # señales', { avance: 0.2, donde: 'En taller' }),
  despacho('D-190', 26043, 'revision', 16, 23, 'Aduana de Guadalajara', { avance: 0.8 }),
  despacho('D-193', 26033, 'revision', 21, 23, 'Certificado de calidad', { avance: 0.9 }),
  despacho('D-195', 26035, 'revision', 22, 26, 'Factura de exportación', { avance: 0.5 }),
  despacho('D-187', 26034, 'despachado', 18, 22, 'Alfombra a Medellín', HECHO),
  despacho('D-186', 26041, 'despachado', 16, 22, '# señales a Santiago', HECHO),
  despacho('D-185', 26029, 'despachado', 19, 21, 'Sillas a Bogotá, camión 2', DE_AYER),
  despacho('D-184', 26029, 'despachado', 17, 21, 'Sillas a Bogotá, camión 1', DE_AYER),
  despacho('D-183', 26027, 'despachado', 15, 21, '# estanterías a Cali', DE_AYER),
  despacho('D-182', 26056, 'despachado', 18, 21, '# señales a Cali', DE_AYER),
];

/* --- Los días --- */
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const diaSemana = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay();
/** «mié 23». */
export const nombreDia = (iso: string) => `${DIAS[diaSemana(iso)]} ${Number(iso.slice(8))}`;
/** «29 dic». */
export const diaCorto = (iso: string) =>
  `${Number(iso.slice(8))} ${MESES[Number(iso.slice(5, 7)) - 1]?.slice(0, 3)}`;
export const FESTIVOS: readonly string[] = ['2026-12-25'];
/** De lunes a sábado, la semana de hoy. */
export const SEMANA = Array.from({ length: 6 }, (_, i) => sumarDias(HOY, i + 1 - (diaSemana(HOY) || 7)));

/* --- Lo que se hace con ellos --- */
/** Lo pone en otra etapa y en ese puesto. La lista guarda el orden en que se leen las columnas. */
export function mover(
  lista: readonly Despacho[],
  id: string,
  etapa: EtapaDespacho,
  puesto: number,
  parte: Partial<Despacho> = {},
): readonly Despacho[] {
  const d = lista.find((x) => x.id === id);
  if (!d) return lista;
  const resto = lista.filter((x) => x !== d);
  return ETAPAS.flatMap((e) => {
    const suyos = resto.filter((x) => x.etapa === e.id);
    return e.id === etapa ? suyos.toSpliced(puesto, 0, { ...d, ...parte, etapa }) : suyos;
  });
}
/** Arriba lo recién creado, después lo abierto por fecha y al final lo que ya salió. */
export const porFecha = (lista: readonly Despacho[]) =>
  lista.toSorted(
    (a, b) =>
      Number(b.nuevo ?? false) - Number(a.nuevo ?? false) ||
      Number(a.etapa === 'despachado') - Number(b.etapa === 'despachado') ||
      a.vence.localeCompare(b.vence) ||
      a.desde.localeCompare(b.desde),
  );

const PENDIENTES = PEDIDOS.filter((p) => p.estado !== 'completado' && p.estado !== 'anulado').toSorted(
  (a, b) => Number(a.fecha < HOY) - Number(b.fecha < HOY) || a.fecha.localeCompare(b.fecha),
);
/** De qué pedido se habla: por su número o por el nombre del cliente (el que se entrega primero). */
export function reconocer(texto: string): Pedido | undefined {
  const palabras = normalizarTexto(texto).split(/[^a-z0-9]+/);
  return PENDIENTES.find((p) =>
    palabras.some((x) => x === p.id.slice(3) || (x.length > 3 && normalizarTexto(p.cliente).startsWith(x))),
  );
}

/* --- El almacén: la lista y cómo se dejó la pantalla --- */
export type VistaDespachos = 'tablero' | 'cronograma';
interface Estado {
  lista: readonly Despacho[];
  vista: VistaDespachos;
  /** El día elegido en la semana; vacío, todos. */
  dia: string;
  busqueda: string;
}
const AL_ABRIR: Estado = { lista: INICIALES, vista: 'tablero', dia: '', busqueda: '' };
let estado = AL_ABRIR;
const oyentes = new Set<() => void>();
function suscribir(avisar: () => void) {
  oyentes.add(avisar);
  return () => oyentes.delete(avisar);
}
export const useDespachos = () => useSyncExternalStore(suscribir, () => estado);
export function fijarDespachos(cambio: (antes: Estado) => Partial<Estado>) {
  estado = { ...estado, ...cambio(estado) };
  for (const avisar of oyentes) avisar();
}
