import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cn } from '../lib/cn';

/*
 * Página: el aire del área de trabajo, su título y cómo se apila lo demás.
 *
 *   <Pagina>
 *     <EncabezadoPagina titulo="Pedidos" contexto="48 pedidos · diciembre de 2026"
 *       acciones={<Boton variante="primario">Nuevo pedido</Boton>} />
 *     <Pila>…</Pila>
 *   </Pagina>
 */
export interface PropsPagina extends ComponentProps<'div'> {
  /**
   * Ocupa justo el alto de la hoja: se desplaza la tabla y no la página, y en un portátil el título y
   * la tira se compactan. La tabla va de última en una <Pila> y toma el alto que sobra; a otra cosa que
   * deba crecer se le pone `min-h-0 flex-1`.
   */
  llena?: boolean;
}

export function Pagina({ llena, className, ...props }: PropsPagina) {
  return <div className={cn('ob-pagina', llena && 'ob-pagina--llena', className)} {...props} />;
}

export interface PropsEncabezadoPagina {
  titulo: ReactNode;
  /** La línea que ubica: cuántos hay, de qué fecha son, a qué hora fue el corte. */
  contexto?: ReactNode;
  /** @deprecated Se llama `contexto`. */
  subtitulo?: ReactNode;
  /** A la derecha. La principal, de última. */
  acciones?: ReactNode;
  className?: string;
}

export function EncabezadoPagina({
  titulo,
  subtitulo,
  contexto = subtitulo,
  acciones,
  className,
}: PropsEncabezadoPagina) {
  return (
    <header className={cn('ob-pagina__encabezado', className)}>
      <div className="ob-pagina__titulos">
        <h1 className="ob-pagina__titulo">{titulo}</h1>
        {contexto ? <p className="ob-pagina__contexto">{contexto}</p> : null}
      </div>
      {acciones ? <div className="ob-pagina__acciones">{acciones}</div> : null}
    </header>
  );
}

/** Bloques uno debajo de otro, con el mismo aire. */
export function Pila({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ob-pila', className)} {...props} />;
}

/** Como mucho tantas columnas; las que no quepan bajan solas. */
export function Rejilla({
  columnas = 3,
  minimo,
  className,
  style,
  ...props
}: ComponentProps<'div'> & {
  columnas?: number;
  /** Lo más angosta que puede quedar una columna, en píxeles. */
  minimo?: number;
}) {
  return (
    <div
      className={cn('ob-rejilla', className)}
      style={
        {
          '--columnas': columnas,
          ...(minimo ? { '--columna-min': `${minimo}px` } : null),
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  );
}
