import type { KeyboardEvent, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { useIndicador } from '../lib/indicador';
import { Pista } from './pista';

/*
 * Control segmentado: de dos a cinco opciones que se ven todas. La elegida es una tecla que se
 * desliza. Las flechas eligen.
 *
 *   <Segmentado aria-label="Periodo" valor={periodo} onCambio={setPeriodo}
 *     opciones={[{ valor: 'semana', etiqueta: 'Semana' }, { valor: 'mes', etiqueta: 'Mes' }]} />
 */
export interface OpcionSegmentado<T extends string> {
  valor: T;
  etiqueta?: ReactNode;
  icono?: ReactNode;
  /** Nombre accesible cuando la opción es solo un icono. También sale como pista. */
  nombre?: string;
  /** Su tecla: «T». La elige y sale al dejar Ctrl pulsado. */
  atajo?: string;
  deshabilitada?: boolean;
}

export interface PropsSegmentado<T extends string> {
  valor: T;
  onCambio: (valor: T) => void;
  opciones: readonly OpcionSegmentado<T>[];
  tamano?: 'sm' | 'md';
  className?: string;
  'aria-label': string;
}

const PASOS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function Segmentado<T extends string>({
  valor,
  onCambio,
  opciones,
  tamano = 'md',
  className,
  'aria-label': etiqueta,
}: PropsSegmentado<T>) {
  const { caja, pieza } = useIndicador<HTMLDivElement>('[aria-checked="true"]', valor);

  const mover = (e: KeyboardEvent) => {
    const activas = opciones.filter((o) => !o.deshabilitada);
    const actual = activas.findIndex((o) => o.valor === valor);
    const paso = PASOS[e.key];
    const destino =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? activas.length - 1
          : paso !== undefined
            ? (actual + paso + activas.length) % activas.length
            : -1;
    const opcion = activas[destino];
    if (!opcion) return;
    e.preventDefault();
    onCambio(opcion.valor);
    const indice = opciones.indexOf(opcion);
    caja.current?.querySelectorAll<HTMLElement>('[role="radio"]')[indice]?.focus();
  };

  return (
    <div
      ref={caja}
      role="radiogroup"
      aria-label={etiqueta}
      className={cn('ob-segmentado', tamano === 'sm' && 'ob-segmentado--sm', className)}
      data-ob-listo=""
      onKeyDown={mover}
    >
      <span ref={pieza} className="ob-segmentado__indicador" aria-hidden />
      {opciones.map((o) => {
        const soloIcono = Boolean(o.icono) && !o.etiqueta;
        return (
          <Pista key={o.valor} contenido={o.nombre} activa={soloIcono}>
            <button
              type="button"
              role="radio"
              aria-checked={o.valor === valor}
              aria-label={o.nombre}
              tabIndex={o.valor === valor ? 0 : -1}
              disabled={o.deshabilitada}
              data-ob-atajo={o.atajo}
              className={cn('ob-segmentado__opcion', soloIcono && 'ob-segmentado__opcion--icono')}
              onClick={() => onCambio(o.valor)}
            >
              {o.icono}
              {o.etiqueta}
            </button>
          </Pista>
        );
      })}
    </div>
  );
}
