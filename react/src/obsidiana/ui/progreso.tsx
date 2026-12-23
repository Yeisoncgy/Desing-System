import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cn } from '../lib/cn';

/*
 * Avance y espera.
 *
 *   <Progreso valor={0.4} etiqueta="Cargando pedidos" dato="19 de 48" />
 *   <Anillo valor={0.62} mostrar />
 *   <Esqueletos><Esqueleto className="w-32" /><Esqueleto /></Esqueletos>
 *
 * Los valores van de 0 a 1.
 */

export type TonoProgreso = 'acento' | 'vivo' | 'verde' | 'ambar' | 'rojo';

const aCien = (valor: number) => Math.round(Math.min(1, Math.max(0, valor)) * 100);

export interface PropsProgreso {
  /** De 0 a 1. Sin valor, no se sabe cuánto falta: la barra va y viene. */
  valor?: number | null;
  /** Qué está avanzando. Con texto, sale encima de la barra. */
  etiqueta?: ReactNode;
  /** El dato a la derecha de la etiqueta: «19 de 48». */
  dato?: ReactNode;
  tono?: TonoProgreso;
  fina?: boolean;
  /** En marcha: la punta parpadea como el cursor. */
  vivo?: boolean;
  className?: string;
  'aria-label'?: string;
}

export function Progreso({
  valor,
  etiqueta,
  dato,
  tono,
  fina,
  vivo,
  className,
  'aria-label': nombre,
}: PropsProgreso) {
  const sabido = typeof valor === 'number';
  const barra = (
    <div
      role="progressbar"
      aria-label={nombre ?? (typeof etiqueta === 'string' ? etiqueta : 'Avance')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={sabido ? aCien(valor) : undefined}
      className={cn('ob-progreso', fina && 'ob-progreso--fina', !etiqueta && className)}
      data-tono={tono}
      data-vivo={vivo ? '' : undefined}
      data-estado={sabido ? undefined : 'indeterminado'}
      style={{ '--valor': sabido ? Math.min(1, Math.max(0, valor)) : undefined } as CSSProperties}
    >
      <span className="ob-progreso__barra" />
    </div>
  );
  if (!etiqueta) return barra;
  return (
    <div className={cn('ob-progreso-caja', className)}>
      <div className="ob-progreso-caja__cabeza">
        <span>{etiqueta}</span>
        {dato ? <span>{dato}</span> : null}
      </div>
      {barra}
    </div>
  );
}

export interface PropsAnillo {
  valor: number;
  tamano?: 'sm' | 'md' | 'lg';
  tono?: TonoProgreso;
  /** Escribe el porcentaje en el centro. */
  mostrar?: boolean;
  className?: string;
  'aria-label'?: string;
}

/** Avance en un anillo. Para repartir un total en partes, <Grafica tipo="anillo">. */
export function Anillo({
  valor,
  tamano = 'md',
  tono,
  mostrar,
  className,
  'aria-label': nombre,
}: PropsAnillo) {
  const anillo = (
    <svg
      viewBox="0 0 36 36"
      role="img"
      aria-label={nombre ?? `${aCien(valor)} %`}
      className={cn('ob-anillo', tamano !== 'md' && `ob-anillo--${tamano}`, !mostrar && className)}
      data-tono={tono}
      style={{ '--valor': Math.min(1, Math.max(0, valor)) } as CSSProperties}
    >
      <circle className="ob-anillo__carril" cx={18} cy={18} r={15} pathLength={100} />
      <circle className="ob-anillo__arco" cx={18} cy={18} r={15} pathLength={100} />
    </svg>
  );
  if (!mostrar) return anillo;
  return (
    <span className={cn('ob-anillo-caja', className)}>
      {anillo}
      <span className="ob-anillo-caja__valor" aria-hidden>
        {`${aCien(valor)}\u00a0%`}
      </span>
    </span>
  );
}

/** El sitio de algo que está por llegar. La luz lo recorre. */
export function Esqueleto({
  forma,
  className,
  ...props
}: ComponentProps<'span'> & { forma?: 'linea' | 'titulo' | 'cifra' | 'circulo' | 'bloque' }) {
  return (
    <span
      aria-hidden
      className={cn('ob-esqueleto', forma && `ob-esqueleto--${forma}`, className)}
      {...props}
    />
  );
}

/** Varios esqueletos apilados, con su nombre para quien usa lector de pantalla. */
export function Esqueletos({
  etiqueta = 'Cargando',
  className,
  ...props
}: ComponentProps<'div'> & { etiqueta?: string }) {
  return (
    <div role="status" aria-label={etiqueta} className={cn('ob-esqueletos', className)} {...props} />
  );
}

/** Tres trazos que se escriben: algo está cargando y no se sabe cuánto falta. */
export function Indicador({
  etiqueta = 'Cargando',
  tamano = 'md',
  className,
}: {
  etiqueta?: string;
  tamano?: 'md' | 'lg';
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-label={etiqueta}
      className={cn('ob-indicador', tamano === 'lg' && 'ob-indicador--lg', className)}
    />
  );
}

/** El cursor de la marca. Con `vivo` parpadea: solo para lo que está en curso de verdad. */
export function Cursor({ vivo, className }: { vivo?: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn('ob-cursor', className)} data-vivo={vivo ? '' : undefined} />
  );
}
