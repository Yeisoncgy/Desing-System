import { formatearNumero, MESES } from '../obsidiana';
import type { Pedido } from './datos';

/*
 * Lo que revisa el asistente de la muestra: con qué condiciones paga cada cliente, qué le propone y cómo ha
 * pagado. Es lo mismo de catalogo/guion/55-asistente.js, sin nada de React. Lo que debe cada uno no va aquí: sale
 * de los pedidos.
 */
export type Campo = 'plazo' | 'cupo';

export interface Condicion {
  id: string;
  cliente: string;
  /** En días; 0 es de contado. */
  plazo: number;
  cupo: number;
  nuevo?: { plazo?: number; cupo?: number };
  /** Los días que tardó en pagar cada mes, de diciembre de 2024 a noviembre de 2026. */
  pagos: readonly number[];
}
export const CONDICIONES: readonly Condicion[] = [
  {
    id: 'altamira',
    cliente: 'Altamira',
    plazo: 45,
    cupo: 60000,
    nuevo: { plazo: 60, cupo: 80000 },
    pagos: [41, 40, 39, 41, 38, 40, 39, 37, 40, 38, 39, 41, 38, 39, 38, 40, 37, 39, 38, 40, 39, 38, 37, 39],
  },
  {
    id: 'nordika',
    cliente: 'Nordika',
    plazo: 30,
    cupo: 45000,
    nuevo: { plazo: 45 },
    pagos: [29, 28, 30, 27, 29, 28, 30, 28, 29, 27, 29, 30, 28, 29, 27, 28, 30, 29, 28, 29, 30, 28, 37, 29],
  },
  {
    id: 'corvel',
    cliente: 'Corvel Industrial',
    plazo: 60,
    cupo: 60000,
    pagos: [60, 58, 60, 59, 61, 60, 58, 59, 60, 61, 59, 60, 60, 58, 59, 61, 60, 59, 60, 58, 60, 61, 59, 60],
  },
  {
    id: 'brisa',
    cliente: 'Brisa Textil',
    plazo: 45,
    cupo: 30000,
    nuevo: { plazo: 60, cupo: 40000 },
    pagos: [38, 36, 38, 35, 37, 36, 35, 37, 35, 36, 38, 35, 36, 35, 36, 37, 36, 35, 36, 36, 35, 36, 35, 36],
  },
  {
    id: 'lumen',
    cliente: 'Lumen Andino',
    plazo: 30,
    cupo: 20000,
    pagos: [33, 32, 35, 31, 34, 38, 33, 36, 32, 35, 39, 34, 33, 36, 31, 35, 38, 34, 36, 33, 37, 35, 40, 36],
  },
  { id: 'arco', cliente: 'Arco Norte', plazo: 0, cupo: 0, pagos: [] },
];

/** Todo lo que se propone: «altamira.plazo», «altamira.cupo»… */
export const CAMBIOS = CONDICIONES.flatMap(({ id, nuevo }) =>
  Object.keys(nuevo ?? {}).map((campo) => `${id}.${campo}`),
);
/** Los meses de los que se sabe cómo pagaron: de «dic 2024» a «nov 2026». */
export const MESES_PAGOS = Array.from(
  { length: 24 },
  (_, i) => `${MESES[(i + 11) % 12]?.slice(0, 3)} ${2024 + Math.floor((i + 11) / 12)}`,
);
export const OCTUBRE = MESES_PAGOS.indexOf('oct 2026');

/** Cómo se escribe cada dato. */
export const DICE: Record<Campo, (valor: number) => string> = {
  plazo: (v) => (v ? `${v} días` : 'Contado'),
  cupo: (v) => (v ? formatearNumero(v) : '—'),
};

/** Lo entregado que falta por pagar, por cliente. */
export function deudasDe(pedidos: readonly Pedido[]): ReadonlyMap<string, number> {
  const suma = new Map(CONDICIONES.map((c) => [c.cliente, 0]));
  for (const { cliente, estado, pagado, valor } of pedidos) {
    const va = suma.get(cliente);
    if (va !== undefined && estado === 'completado' && !pagado) suma.set(cliente, va + valor);
  }
  return suma;
}

/* --- Las cuentas, con los cambios que se le digan ya puestos --- */
const valorDe = (c: Condicion, campo: Campo, ids: readonly string[]) =>
  (ids.includes(`${c.id}.${campo}`) ? c.nuevo?.[campo] : undefined) ?? c[campo];
export const cupoTotal = (ids: readonly string[]) =>
  CONDICIONES.reduce((s, c) => s + valorDe(c, 'cupo', ids), 0);
export function plazoMedio(ids: readonly string[]): number {
  const conPlazo = CONDICIONES.filter((c) => c.plazo);
  return Math.round(conPlazo.reduce((s, c) => s + valorDe(c, 'plazo', ids), 0) / conPlazo.length);
}

export function comoPaga({ plazo, pagos }: Condicion): string {
  if (!plazo) return 'de contado';
  const dias = Math.round(plazo - pagos.reduce((s, v) => s + v, 0) / pagos.length);
  if (dias > 1) return `${dias} días antes`;
  if (dias < -1) return `${-dias} días tarde`;
  return (pagos[OCTUBRE] ?? 0) - plazo > 4 ? 'a tiempo, menos en octubre' : 'a tiempo';
}
