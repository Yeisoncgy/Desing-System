/*
 * Obsidiana · glifos de estado en React.
 * Generado por iconos/fuente/generar.mjs. No editar a mano.
 *
 * Glifos de 12 px: una forma distinta por estado, para que una píldora se distinga sin depender
 * del color.
 */
import type { SVGProps } from 'react';

export type FormaGlifo = 'punto' | 'anillo' | 'medio' | 'cursor' | 'lleno' | 'rombo' | 'guion';

export const FORMAS_GLIFO: readonly FormaGlifo[] = ['punto', 'anillo', 'medio', 'cursor', 'lleno', 'rombo', 'guion'];

export function GlifoEstado({
  forma,
  tamano = 12,
  ...resto
}: { forma: FormaGlifo; tamano?: number } & Omit<SVGProps<SVGSVGElement>, 'children'>) {
  return (
    <svg
      viewBox="0 0 12 12"
      width={tamano}
      height={tamano}
      aria-hidden
      focusable="false"
      data-glifo={forma}
      style={{ flex: 'none' }}
      {...resto}
    >
      {forma === 'punto' && <><circle cx="6" cy="6" r="3" fill="currentColor" /></>}
      {forma === 'anillo' && <><circle cx="6" cy="6" r="4.7" fill="none" stroke="currentColor" strokeWidth="1.6" /></>}
      {forma === 'medio' && <><circle cx="6" cy="6" r="4.7" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M6 3a3 3 0 0 1 0 6Z" fill="currentColor" /></>}
      {forma === 'cursor' && <><path d="M1 7.8h10v3H1z" fill="currentColor" /></>}
      {forma === 'lleno' && <><path fill="currentColor" fillRule="evenodd" d="M6 .5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm-1.87 5.17-1.06 1.06 2.29 2.29 3.71-4.33-1.14-.98-2.63 3.07Z" /></>}
      {forma === 'rombo' && <><path d="M6 .7 11.3 6 6 11.3.7 6Z" fill="currentColor" /></>}
      {forma === 'guion' && <><circle cx="6" cy="6" r="4.7" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M2.7 9.3 9.3 2.7" fill="none" stroke="currentColor" strokeWidth="1.6" /></>}
    </svg>
  );
}
