import type { ComponentProps, ReactNode } from 'react';
import type { FormaGlifo } from '../iconos/glifos';
import { IconoCerrar } from '../iconos';
import { cn } from '../lib/cn';
import { formatearNumero } from '../lib/formato';

/*
 * Marcas pequeñas: insignia, contador, ficha y avatar. Para el estado de un pedido, <Estado>.
 *
 *   <Insignia tono="ambar">Vence hoy</Insignia>
 *   <Contador>{12}</Contador>
 *   <Ficha categoria="Cliente" onQuitar={quitar}>Altamira</Ficha>
 *   <Avatar iniciales="AN" tono={1} nombre="Ana Navarro" />
 */

export type Tono = 'neutro' | 'acento' | 'vivo' | 'ambar' | 'rojo' | 'verde' | 'gris';

export interface PropsInsignia extends ComponentProps<'span'> {
  tono?: Tono | 'borde';
  /** Un punto delante, o la forma que se pida. */
  punto?: boolean | FormaGlifo;
}

export function Insignia({ tono = 'neutro', punto, className, children, ...props }: PropsInsignia) {
  return (
    <span className={cn('ob-insignia', className)} data-tono={tono} {...props}>
      {punto ? (
        <span className="ob-glifo" data-forma={punto === true ? 'punto' : punto} aria-hidden />
      ) : null}
      {children}
    </span>
  );
}

/** Cuántos hay pendientes. `suave` cuando solo informa. */
export function Contador({
  suave,
  className,
  children,
  ...props
}: ComponentProps<'span'> & { suave?: boolean }) {
  return (
    <span className={cn('ob-contador', suave && 'ob-contador--suave', className)} {...props}>
      {typeof children === 'number' ? formatearNumero(children) : children}
    </span>
  );
}

export interface PropsFicha extends ComponentProps<'span'> {
  /** Qué clase de valor es: «Cliente». */
  categoria?: ReactNode;
  onQuitar?: () => void;
  /** Nombre del botón de quitar. */
  etiquetaQuitar?: string;
}

/** Algo que está puesto y se puede quitar: un filtro, una etiqueta. */
export function Ficha({
  categoria,
  onQuitar,
  etiquetaQuitar,
  className,
  children,
  ...props
}: PropsFicha) {
  return (
    <span className={cn('ob-ficha', className)} {...props}>
      {categoria ? <span className="ob-ficha__categoria">{categoria}</span> : null}
      <span className="ob-ficha__valor">{children}</span>
      {onQuitar ? (
        <button
          type="button"
          className="ob-ficha__cerrar"
          aria-label={
            etiquetaQuitar ??
            `Quitar ${[categoria, children].filter((x) => typeof x === 'string').join(' ')}`.trim()
          }
          onClick={onQuitar}
        >
          <IconoCerrar tamano={12} />
        </button>
      ) : null}
    </span>
  );
}

export function Fichas({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ob-fichas', className)} {...props} />;
}

export interface PropsAvatar {
  iniciales?: string;
  /** Una foto, si la hay. */
  imagen?: string;
  /** Nombre completo. Sin él es adorno y el lector de pantalla lo salta. */
  nombre?: string;
  /** Color propio de la persona, de 1 a 6. */
  tono?: 1 | 2 | 3 | 4 | 5 | 6;
  tamano?: 'sm' | 'md' | 'lg';
  /** Las empresas van en cuadro; las personas, en círculo. */
  empresa?: boolean;
  /** Punto verde: está conectada. */
  enLinea?: boolean;
  className?: string;
}

/** Las iniciales de un nombre: «Ana Navarro» → «AN». */
export const inicialesDe = (nombre: string): string =>
  nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

export function Avatar({
  iniciales,
  imagen,
  nombre,
  tono = 1,
  tamano = 'md',
  empresa,
  enLinea,
  className,
}: PropsAvatar) {
  const avatar = (
    <span
      className={cn(
        'ob-avatar',
        tamano !== 'md' && `ob-avatar--${tamano}`,
        empresa && 'ob-avatar--empresa',
        !enLinea && className,
      )}
      data-tono={tono}
      role={nombre ? 'img' : undefined}
      aria-label={nombre}
      title={nombre}
      aria-hidden={nombre ? undefined : true}
    >
      {imagen ? <img src={imagen} alt="" /> : (iniciales ?? inicialesDe(nombre ?? ''))}
    </span>
  );
  if (!enLinea) return avatar;
  return (
    <span className={cn('ob-avatar-caja', className)}>
      {avatar}
      <span className="ob-avatar__estado" role="img" aria-label="En línea" />
    </span>
  );
}

/** Varias personas juntas. */
export function Avatares({ className, ...props }: ComponentProps<'span'>) {
  return <span className={cn('ob-avatares', className)} {...props} />;
}
