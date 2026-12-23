import { type ReactNode, useRef, useState } from 'react';
import { IconoCerrar } from '../iconos';
import { AlCambiar } from '../lib/alCambiar';
import { formatearNumero } from '../lib/formato';
import { usePresencia } from '../lib/presencia';
import { motor } from '../motor';
import { BotonIcono } from '../ui/boton';
import { NumeroVivo } from './Cifra';

/*
 * Lote: la barra que aparece al elegir varias filas. Dice cuántas van, cuánto suman y qué se puede hacer
 * con ellas. <TablaDatos lote={…}> ya la trae; suelta sirve para una lista o un tablero.
 *
 *   <Lote cuantas={elegidas.size} sumas={[{ unidad: 'USD', valor: 38120 }]} total={447} onSoltar={soltar}
 *     onTodas={paginaEntera ? elegirTodas : undefined}>
 *     <Boton variante="fantasma" tamano="sm">Exportar</Boton>
 *   </Lote>
 *
 * En una tabla con totales se encaja en ese renglón; en un celular queda fija abajo, en dos.
 */
export interface SumaLote {
  /** Una moneda va delante del número; las demás unidades, detrás. */
  unidad: string;
  valor: number;
  decimales?: number;
}

export interface PropsLote {
  /** Cuántas van elegidas. Con 0 la barra se retira. */
  cuantas: number;
  /** Cuánto suma lo elegido: una por cada columna que se suma. */
  sumas?: readonly SumaLote[];
  /** Cuántas coinciden en total, contando las que no se ven. */
  total?: number;
  /** Elegir también las que no se ven. Sin ella no se ofrece. */
  onTodas?: () => void;
  onSoltar: () => void;
  /** Las acciones: <Boton variante="fantasma" tamano="sm">. */
  children: ReactNode;
  etiqueta?: string;
}

const SIN_SUMAS: readonly SumaLote[] = [];
const vaDelante = (unidad: string) => /^([A-Z]{3}|\p{Sc})$/u.test(unidad);

export function Lote({
  cuantas,
  sumas = SIN_SUMAS,
  total,
  onTodas,
  onSoltar,
  children,
  etiqueta = 'Acciones con lo elegido',
}: PropsLote) {
  const estado = usePresencia(cuantas > 0);
  const barra = useRef<HTMLDivElement>(null);
  // Mientras se retira sigue diciendo cuántas eran y cuánto sumaban
  const [ultima, setUltima] = useState({ cuantas, sumas });
  if (cuantas > 0 && (cuantas !== ultima.cuantas || sumas !== ultima.sumas)) setUltima({ cuantas, sumas });
  if (!estado) return null;
  return (
    // Al ofrecer las demás crece; no salta
    <AlCambiar
      clave={Boolean(onTodas)}
      mirar={() => (barra.current ? motor.movimiento.forma(barra.current) : null)}
    >
      <div ref={barra} className="ob-lote" role="toolbar" aria-label={etiqueta} data-estado={estado}>
        <span className="ob-lote__cuenta">
          <b>{formatearNumero(ultima.cuantas)}</b> {ultima.cuantas === 1 ? 'elegido' : 'elegidos'}
        </span>
        {ultima.sumas.map(({ unidad, valor, decimales }) => {
          const nombre = <span className="ob-lote__unidad">{unidad}</span>;
          return (
            <span key={unidad} className="ob-lote__suma">
              {vaDelante(unidad) ? nombre : null}
              <b>
                <NumeroVivo valor={valor} decimales={decimales} />
              </b>
              {vaDelante(unidad) ? null : nombre}
            </span>
          );
        })}
        {onTodas && total ? (
          <button type="button" className="ob-lote__todos" onClick={onTodas}>
            {`Elegir los ${formatearNumero(total)} que coinciden`}
          </button>
        ) : null}
        <span className="ob-lote__division" aria-hidden />
        {children}
        <BotonIcono etiqueta="Soltar la selección" tamano="sm" data-ob-lote-soltar="" onClick={onSoltar}>
          <IconoCerrar tamano={14} />
        </BotonIcono>
      </div>
    </AlCambiar>
  );
}
