import { Slot } from 'radix-ui';
import { Children, type ComponentProps, type CSSProperties, isValidElement, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { VACIO } from '../lib/formato';

/*
 * Lista y ficha técnica.
 *
 *   <Lista aspecto="lineas">
 *     <ElementoLista icono={<IconoDocumento />} titulo="Pedido PE-26014" subtitulo="Altamira · 14 nov"
 *       fin={<Estado estado="en-curso" />} onClick={abrir} />
 *   </Lista>
 *
 *   <Descripcion columnas={2} datos={[{ nombre: 'Cliente', valor: 'Altamira' }]} />
 */
export function Lista({
  aspecto,
  className,
  children,
  ...props
}: ComponentProps<'ul'> & {
  /** `lineas` separa con una raya; `tarjetas` deja cada elemento suelto. */
  aspecto?: 'lineas' | 'tarjetas';
}) {
  return (
    <ul className={cn('ob-lista', aspecto && `ob-lista--${aspecto}`, className)} {...props}>
      {Children.map(children, (hijo) =>
        // Los que se pulsan son botones o enlaces: van dentro de su <li>
        isValidElement<PropsElementoLista>(hijo) && hijo.type === ElementoLista && sePulsa(hijo.props) ? (
          <li>{hijo}</li>
        ) : (
          hijo
        ),
      )}
    </ul>
  );
}

export interface PropsElementoLista {
  /** Cómo se la reconoce en un menú de clic derecho, o si la lista se vuelve un tablero. */
  id?: string;
  titulo: ReactNode;
  subtitulo?: ReactNode;
  icono?: ReactNode;
  /** A la derecha: un estado, una fecha, un contador. */
  fin?: ReactNode;
  /** Es la que está abierta al lado. */
  actual?: boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  href?: string;
  /** Un solo hijo, por ejemplo el enlace de tu enrutador, que toma el sitio del elemento. */
  enlace?: ReactNode;
  className?: string;
}

const sePulsa = (p: PropsElementoLista) => Boolean(p.onClick || p.href || p.enlace);

export function ElementoLista({
  id,
  titulo,
  subtitulo,
  icono,
  fin,
  actual,
  onClick,
  href,
  enlace,
  className,
}: PropsElementoLista) {
  const contenido = (
    <>
      {icono ? <span className="ob-lista__icono">{icono}</span> : null}
      <span className="ob-lista__cuerpo">
        <span className="ob-lista__titulo">{titulo}</span>
        {subtitulo ? <span className="ob-lista__subtitulo">{subtitulo}</span> : null}
      </span>
      {fin ? <span className="ob-lista__fin">{fin}</span> : null}
    </>
  );
  const comunes = {
    className: cn('ob-lista__elemento', className),
    'aria-current': actual || undefined,
    'data-id': id,
  };
  if (isValidElement<{ children?: ReactNode }>(enlace)) {
    return (
      <Slot.Root {...comunes} onClick={onClick}>
        <enlace.type {...enlace.props}>{contenido}</enlace.type>
      </Slot.Root>
    );
  }
  if (href) {
    return (
      <a href={href} onClick={onClick} {...comunes}>
        {contenido}
      </a>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} {...comunes}>
        {contenido}
      </button>
    );
  }
  return <li {...comunes}>{contenido}</li>;
}

export interface DatoDescripcion {
  nombre: ReactNode;
  valor: ReactNode;
  /** Cifras del mismo ancho, o letra de código para una referencia. */
  tipo?: 'cifras' | 'codigo';
}

/** Los datos de una sola cosa: nombre y valor. */
export function Descripcion({
  datos,
  columnas = 2,
  filas,
  className,
}: {
  datos: readonly DatoDescripcion[];
  columnas?: number;
  /** Una fila por dato, con el nombre a la izquierda. */
  filas?: boolean;
  className?: string;
}) {
  return (
    <dl
      className={cn('ob-descripcion', filas && 'ob-descripcion--filas', className)}
      style={filas ? undefined : ({ '--columnas': columnas } as CSSProperties)}
    >
      {datos.map((d, i) => (
        <div key={i} className="ob-descripcion__par">
          <dt>{d.nombre}</dt>
          <dd
            data-cifras={d.tipo === 'cifras' ? '' : undefined}
            data-codigo={d.tipo === 'codigo' ? '' : undefined}
          >
            {d.valor === null || d.valor === undefined || d.valor === '' ? (
              <span className="ob-vacio-valor">{VACIO}</span>
            ) : (
              d.valor
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
