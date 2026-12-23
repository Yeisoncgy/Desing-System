import type { ComponentProps, ReactNode } from 'react';
import { IconoChevronDerecha } from '../iconos';
import { cn } from '../lib/cn';
import { BotonCopiar } from './boton';

/*
 * Código: en línea y en bloque que se pliega, con su botón de copiar.
 *
 *   <CodigoLinea>--marca</CodigoLinea>
 *   <BloqueCodigo titulo="Respuesta" codigo={JSON.stringify(datos, null, 2)} abierto />
 *
 * Si tu herramienta colorea el código, pásalo ya coloreado como hijo: la hoja trae `t` (etiquetas),
 * `a` (atributos), `v` (valores) y `c` (comentarios). Lo que se copia siempre es `codigo`.
 */
export function CodigoLinea({ className, ...props }: ComponentProps<'code'>) {
  return <code className={cn('ob-codigo-linea', className)} {...props} />;
}

export interface PropsBloqueCodigo {
  titulo: ReactNode;
  codigo: string;
  /** Empieza desplegado. */
  abierto?: boolean;
  id?: string;
  className?: string;
  /** El mismo código, coloreado. */
  children?: ReactNode;
}

export function BloqueCodigo({
  titulo,
  codigo,
  abierto,
  id,
  className,
  children = codigo,
}: PropsBloqueCodigo) {
  return (
    <details id={id} className={cn('ob-bloque-codigo', className)} open={abierto}>
      <summary className="ob-bloque-codigo__cabeza">
        <span className="ob-bloque-codigo__chevron" aria-hidden>
          <IconoChevronDerecha tamano={14} />
        </span>
        {titulo}
        {/* Copiar no pliega ni despliega el bloque */}
        <span className="ob-bloque-codigo__copiar" onClick={(e) => e.preventDefault()}>
          <BotonCopiar texto={codigo} variante="fantasma">
            Copiar
          </BotonCopiar>
        </span>
      </summary>
      <pre className="ob-bloque-codigo__pre">
        <code>{children}</code>
      </pre>
    </details>
  );
}
