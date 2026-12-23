import { type ReactNode, useId } from 'react';
import { IconoChevronAbajo } from '../iconos';
import { cn } from '../lib/cn';
import { useControlado } from '../lib/controlado';

/*
 * Acordeón: partes largas que se abren cuando hacen falta. El panel baja y empuja lo demás.
 *
 *   <Acordeon uno abiertosInicial={['pago']} elementos={[
 *     { id: 'pago', titulo: 'Condiciones de pago', contenido: <p>…</p> },
 *     { id: 'entrega', titulo: 'Entrega', contenido: <p>…</p> },
 *   ]} />
 */
export interface ElementoAcordeon {
  id: string;
  titulo: ReactNode;
  contenido: ReactNode;
}

export interface PropsAcordeon {
  elementos: readonly ElementoAcordeon[];
  /** Al abrir uno se cierra el otro. */
  uno?: boolean;
  abiertos?: readonly string[];
  abiertosInicial?: readonly string[];
  onCambio?: (abiertos: readonly string[]) => void;
  /** Nivel del título, para que el esquema de la página tenga sentido. */
  nivel?: 2 | 3 | 4;
  className?: string;
}

export function Acordeon({
  elementos,
  uno,
  abiertos,
  abiertosInicial = [],
  onCambio,
  nivel = 3,
  className,
}: PropsAcordeon) {
  const base = useId();
  const [actuales, fijar] = useControlado<readonly string[]>(abiertos, abiertosInicial, onCambio);
  const Titulo = `h${nivel}` as const;
  return (
    <div className={cn('ob-acordeon', className)}>
      {elementos.map(({ id, titulo, contenido }) => {
        const abierto = actuales.includes(id);
        const boton = `${base}-${id}-titulo`;
        const panel = `${base}-${id}-panel`;
        return (
          <div key={id} className="ob-acordeon__elemento">
            <Titulo>
              <button
                type="button"
                id={boton}
                className="ob-acordeon__disparador"
                aria-expanded={abierto}
                aria-controls={panel}
                onClick={() => {
                  if (abierto) fijar(actuales.filter((x) => x !== id));
                  else fijar(uno ? [id] : [...actuales, id]);
                }}
              >
                {titulo}
                <span className="ob-acordeon__chevron" aria-hidden>
                  <IconoChevronAbajo />
                </span>
              </button>
            </Titulo>
            <div
              className="ob-acordeon__panel"
              id={panel}
              role="region"
              aria-labelledby={boton}
              inert={!abierto}
            >
              <div className="ob-acordeon__contenido">
                <div>{contenido}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
