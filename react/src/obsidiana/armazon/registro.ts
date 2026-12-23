import { useEffect, useSyncExternalStore } from 'react';
import { CLAVES_PREFERENCIA, guardarPreferencia, leerPreferencia } from '../lib/almacen';
import { normalizarTexto } from '../lib/texto';
import type { ElementoPaleta } from './tipos';

/*
 * Lo que busca la paleta y lo que le agregan las pantallas.
 *
 *   const ACCIONES = [{ id: 'nuevo', titulo: 'Nuevo pedido', icono: IconoNuevo, accion: crear }];
 *   useAccionesPaleta(ACCIONES);   // existen mientras la pantalla esté a la vista
 *
 * Pasa siempre el mismo arreglo (una constante o un useMemo): cada arreglo nuevo se vuelve a
 * registrar.
 */

/* --- Búsqueda que perdona ----------------------------------------------------------------------- */

/** Un pedazo del título que coincide: [desde, hasta). */
export type TramoHallado = readonly [number, number];

export interface Hallazgo {
  /** Cuánto se parece: más de 100, está tal cual; menos, son letras salteadas. */
  puntos: number;
  /** Lo que hay que subrayar en el título. */
  tramos: readonly TramoHallado[];
}

/** El mismo cálculo del catálogo, sobre textos ya normalizados. */
function hallar(titulo: string, termino: string, resto: string): Hallazgo | null {
  if (!termino) return { puntos: 0, tramos: [] };
  const seguido = titulo.indexOf(termino);
  if (seguido >= 0) {
    const alInicio = seguido === 0 ? 40 : titulo[seguido - 1] === ' ' ? 20 : 0;
    return {
      puntos: 100 + alInicio - Math.min(20, titulo.length / 6),
      tramos: [[seguido, seguido + termino.length]],
    };
  }
  const letras = termino.replace(/\s/g, '');
  const tramos: TramoHallado[] = [];
  let i = 0;
  let desde = 0;
  while (i < letras.length) {
    let mejor: { p: number; n: number } | null = null;
    // La racha más larga que empieza al empezar una palabra, o justo donde íbamos
    for (let p = desde; p < titulo.length; p++) {
      if (titulo[p] !== letras[i] || (p > 0 && titulo[p - 1] !== ' ' && p !== desde)) continue;
      let n = 1;
      while (i + n < letras.length && titulo[p + n] === letras[i + n]) n++;
      if (!mejor || n > mejor.n) mejor = { p, n };
    }
    if (!mejor) break;
    tramos.push([mejor.p, mejor.p + mejor.n]);
    desde = mejor.p + mejor.n;
    i += mejor.n;
  }
  if (i === letras.length && letras.length > 1) return { puntos: 70 - tramos.length * 8, tramos };
  return resto.includes(termino) ? { puntos: 20, tramos: [] } : null;
}

/**
 * Busca un término en un título sin fijarse en tildes ni mayúsculas. Si no está seguido, prueba con
 * letras salteadas que empiecen palabras: «pedalt» encuentra «Pedidos de Altamira» y no cualquier
 * frase larga que tenga esas letras regadas. `resto` es más texto donde también vale encontrarlo.
 */
export function coincidencia(titulo: string, termino: string, resto = ''): Hallazgo | null {
  return hallar(normalizarTexto(titulo), normalizarTexto(termino), normalizarTexto(resto));
}

export interface ElementoIndexado {
  elemento: ElementoPaleta;
  /** El título, sin tildes ni mayúsculas. */
  titulo: string;
  /** Lo mismo con el subtítulo y las claves. */
  resto: string;
}

/** Prepara una vez los textos de cada elemento. */
export function indexarPaleta(elementos: readonly ElementoPaleta[]): ElementoIndexado[] {
  return elementos.map((elemento) => ({
    elemento,
    titulo: normalizarTexto(elemento.titulo),
    resto: normalizarTexto(`${elemento.subtitulo ?? ''} ${elemento.claves ?? ''}`),
  }));
}

export interface ResultadoPaleta extends Hallazgo {
  elemento: ElementoPaleta;
}

/**
 * Los que coinciden con un término, de mejor a peor. Devuelve hasta `max`, cuántos hay en total y
 * los puntos del mejor, que sirven para ordenar los grupos entre sí. `aFavor` sube un poco lo que
 * se usó hace poco.
 */
export function filtrarPaleta(
  indice: readonly ElementoIndexado[],
  termino: string,
  max: number,
  aFavor?: (elemento: ElementoPaleta) => boolean,
): { resultados: ResultadoPaleta[]; total: number; mejor: number } {
  const buscado = normalizarTexto(termino);
  const hallados: ResultadoPaleta[] = [];
  for (const { elemento, titulo, resto } of indice) {
    const h = hallar(titulo, buscado, resto);
    if (!h) continue;
    hallados.push({ ...h, elemento, puntos: h.puntos + (aFavor?.(elemento) ? 6 : 0) });
  }
  if (buscado) hallados.sort((a, b) => b.puntos - a.puntos);
  return {
    resultados: hallados.slice(0, max),
    total: hallados.length,
    mejor: hallados[0]?.puntos ?? 0,
  };
}

/* --- Lo último que se eligió ---------------------------------------------------------------------- */

const RECIENTES_GUARDADOS = 12;

export function leerRecientes(): string[] {
  try {
    const lista: unknown = JSON.parse(leerPreferencia(CLAVES_PREFERENCIA.recientes) ?? '[]');
    return Array.isArray(lista) ? lista.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordarReciente(clave: string): void {
  const lista = [clave, ...leerRecientes().filter((c) => c !== clave)];
  guardarPreferencia(
    CLAVES_PREFERENCIA.recientes,
    JSON.stringify(lista.slice(0, RECIENTES_GUARDADOS)),
  );
}

/* --- Acciones de la pantalla que está a la vista ----------------------------------------------------- */

let accionesPantalla: readonly ElementoPaleta[] = [];
const oyentes = new Set<() => void>();
const registros = new Map<symbol, readonly ElementoPaleta[]>();

function publicar() {
  accionesPantalla = [...registros.values()].flat();
  for (const avisar of oyentes) avisar();
}

/** Agrega acciones a la paleta mientras quien la llama esté en pantalla. */
export function useAccionesPaleta(acciones: readonly ElementoPaleta[]): void {
  useEffect(() => {
    const clave = Symbol('acciones');
    registros.set(clave, acciones);
    publicar();
    return () => {
      registros.delete(clave);
      publicar();
    };
  }, [acciones]);
}

/** Las que han agregado las pantallas a la vista. */
export function useAccionesPantalla(): readonly ElementoPaleta[] {
  return useSyncExternalStore(
    (avisar) => {
      oyentes.add(avisar);
      return () => oyentes.delete(avisar);
    },
    () => accionesPantalla,
    () => accionesPantalla,
  );
}
