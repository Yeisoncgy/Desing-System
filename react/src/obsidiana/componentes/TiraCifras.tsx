import { type CSSProperties, type ReactNode, useLayoutEffect } from 'react';
import type { FormaGlifo } from '../iconos/glifos';
import { cn } from '../lib/cn';
import { useIndicador } from '../lib/indicador';
import { Esqueleto } from '../ui/progreso';
import { NumeroVivo } from './Cifra';
import { Glifo, type TonoGlifo } from './Estado';

/*
 * Tira de cifras: una bandeja hundida con cuatro a seis cifras en fila. Si filtra, la elegida es
 * una tecla que sube y la tabla de abajo cambia con ella.
 *
 *   <TiraCifras etiqueta="Filtrar por estado" activo={estado} onActivo={setEstado}
 *     elementos={[
 *       { id: 'todos', etiqueta: 'Todos', valor: 48, secundario: '24.238 u' },
 *       { id: 'pendiente', etiqueta: 'Pendientes', forma: 'anillo', tono: 'ambar', valor: 5, secundario: '1.537 u' },
 *     ]} />
 */

export interface ElementoTira {
  id: string;
  etiqueta: ReactNode;
  /** La marca del estado que cuenta. */
  forma?: FormaGlifo;
  tono?: TonoGlifo;
  /** O un icono de 14 px. */
  icono?: ReactNode;
  valor: number | null;
  decimales?: number;
  /** Moneda delante: «USD». */
  prefijo?: string;
  /** Unidad detrás: «t». */
  unidad?: string;
  /** Un dato más apagado, al lado del valor: «1.537 u», «de 48». */
  secundario?: ReactNode;
  /** Texto completo si la etiqueta va abreviada. */
  descripcion?: string;
  /** El número va tenue: aquí no hay nada. Se ve sin leer dónde hay algo. */
  apagado?: boolean;
}

export interface PropsTiraCifras {
  elementos: readonly ElementoTira[];
  /** Nombre accesible del grupo: «Filtrar por estado». */
  etiqueta: string;
  /** La elegida, si la tira filtra. */
  activo?: string | null;
  onActivo?: (id: string) => void;
  /** Mientras llegan los datos. */
  cargando?: boolean;
  className?: string;
}

export function TiraCifras({
  elementos,
  etiqueta,
  activo,
  onActivo,
  cargando,
  className,
}: PropsTiraCifras) {
  const { caja, pieza } = useIndicador<HTMLDivElement>('[aria-pressed="true"]', activo);

  // En una pantalla angosta la bandeja se desliza: la elegida queda a la vista
  useLayoutEffect(() => {
    const tira = caja.current;
    if (!activo || !tira || tira.scrollWidth <= tira.clientWidth) return;
    tira.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activo, caja]);

  const contenido = (e: ElementoTira) => (
    <>
      <span className="ob-tira__etiqueta" title={e.descripcion}>
        {e.icono ?? (e.forma ? <Glifo forma={e.forma} tono={e.tono} /> : null)}
        <span className="ob-tira__etiqueta-texto">{e.etiqueta}</span>
      </span>
      <span className="ob-tira__valor">
        {cargando ? (
          <Esqueleto forma="titulo" className="my-1 w-16" />
        ) : (
          <>
            <span className={cn('ob-tira__numero', e.apagado && 'text-texto-3')}>
              {e.prefijo && e.valor !== null ? (
                <span className="ob-tira__prefijo">{e.prefijo}</span>
              ) : null}
              <NumeroVivo valor={e.valor} decimales={e.decimales} />
              {e.unidad && e.valor !== null ? (
                <span className="ob-tira__unidad">{e.unidad}</span>
              ) : null}
            </span>
            {e.secundario ? <span className="ob-tira__secundario">{e.secundario}</span> : null}
          </>
        )}
      </span>
    </>
  );

  return (
    <div
      ref={caja}
      role="group"
      aria-label={etiqueta}
      aria-busy={cargando || undefined}
      className={cn('ob-tira', className)}
      style={{ '--columnas': elementos.length } as CSSProperties}
      data-ob-listo=""
    >
      {onActivo ? <span ref={pieza} className="ob-tira__indicador" aria-hidden /> : null}
      {elementos.map((e) =>
        onActivo ? (
          <button
            key={e.id}
            type="button"
            className="ob-tira__elemento"
            aria-pressed={e.id === activo}
            onClick={() => onActivo(e.id)}
          >
            {contenido(e)}
          </button>
        ) : (
          <div key={e.id} className="ob-tira__elemento">
            {contenido(e)}
          </div>
        ),
      )}
    </div>
  );
}
