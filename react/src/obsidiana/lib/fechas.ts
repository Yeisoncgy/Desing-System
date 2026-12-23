import { motor } from '../motor';

/*
 * Días como texto `aaaa-mm-dd`. Nunca se pasa por UTC: un día es un día, sin hora ni zona. Dos días
 * se comparan con < y >, que en este formato es el orden del calendario.
 */

export const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre',
  'octubre', 'noviembre', 'diciembre',
] as const;
/** La semana empieza en lunes. */
export const DIAS_SEMANA = ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'] as const;

const dos = (n: number) => String(n).padStart(2, '0');
const unir = (a: number, m: number, d: number) => `${a}-${dos(m)}-${dos(d)}`;
const deFecha = (f: Date) => unir(f.getFullYear(), f.getMonth() + 1, f.getDate());

/** [año, mes de 1 a 12, día]. */
export function partesDia(dia: string): [number, number, number] {
  const [a = 1970, m = 1, d = 1] = dia.split('-').map(Number);
  return [a, m, d];
}

const diasDelMes = (a: number, m: number) => new Date(a, m, 0).getDate();

export function sumarDias(dia: string, n: number): string {
  const [a, m, d] = partesDia(dia);
  return deFecha(new Date(a, m - 1, d + n));
}

/** Un mes después del 31 de enero es el último de febrero. */
export function sumarMeses(dia: string, n: number): string {
  const [a, m, d] = partesDia(dia);
  const f = new Date(a, m - 1 + n, 1);
  const [aa, mm] = [f.getFullYear(), f.getMonth() + 1];
  return unir(aa, mm, Math.min(d, diasDelMes(aa, mm)));
}

/** Lunes es 0. */
export function diaSemana(dia: string): number {
  const [a, m, d] = partesDia(dia);
  return (new Date(a, m - 1, d).getDay() + 6) % 7;
}

export function diasEntre(desde: string, hasta: string): number {
  const [a, m, d] = partesDia(desde);
  const [b, n, e] = partesDia(hasta);
  return Math.round((Date.UTC(b, n - 1, e) - Date.UTC(a, m - 1, d)) / 864e5);
}

export const inicioMes = (dia: string): string => `${dia.slice(0, 8)}01`;
export function finMes(dia: string): string {
  const [a, m] = partesDia(dia);
  return unir(a, m, diasDelMes(a, m));
}

/** «14/11/2026». */
export function diaVista(dia: string): string {
  const [a, m, d] = partesDia(dia);
  return `${dos(d)}/${dos(m)}/${a}`;
}
/** «14 de noviembre de 2026». */
export function diaHablado(dia: string): string {
  const [a, m, d] = partesDia(dia);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}

const zonas = new Map<string, Intl.DateTimeFormat>();

/** Hoy: el que diga `motor.config.hoy` o, sin él, el del equipo; o el de otra zona, por ejemplo 'America/Bogota'. */
export function hoyISO(zonaHoraria?: string): string {
  const ahora = new Date();
  if (!zonaHoraria) return motor.config.hoy ?? deFecha(ahora);
  let formato = zonas.get(zonaHoraria);
  if (!formato) {
    // en-CA escribe las fechas como aaaa-mm-dd
    formato = new Intl.DateTimeFormat('en-CA', {
      timeZone: zonaHoraria,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    zonas.set(zonaHoraria, formato);
  }
  return formato.format(ahora);
}

export interface Periodo {
  desde: string;
  hasta: string;
}

/** Los periodos que más se piden, contados desde `hoy`. */
export function periodosListos(hoy: string): readonly (Periodo & { nombre: string })[] {
  const anterior = sumarMeses(inicioMes(hoy), -1);
  const [a] = partesDia(hoy);
  return [
    { nombre: 'Hoy', desde: hoy, hasta: hoy },
    { nombre: 'Ayer', desde: sumarDias(hoy, -1), hasta: sumarDias(hoy, -1) },
    { nombre: 'Últimos 7 días', desde: sumarDias(hoy, -6), hasta: hoy },
    { nombre: 'Últimos 30 días', desde: sumarDias(hoy, -29), hasta: hoy },
    { nombre: 'Este mes', desde: inicioMes(hoy), hasta: finMes(hoy) },
    { nombre: 'Mes pasado', desde: anterior, hasta: finMes(anterior) },
    { nombre: 'Este año', desde: `${a}-01-01`, hasta: `${a}-12-31` },
  ];
}
