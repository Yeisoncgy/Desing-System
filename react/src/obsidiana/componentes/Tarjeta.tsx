import { Slot } from 'radix-ui';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cn } from '../lib/cn';

/*
 * Tarjeta: un objeto que se abre, se elige o se lee solo. Para separar secciones basta el espacio,
 * y una tarjeta nunca va dentro de otra: adentro se divide con una línea. La luz la pone el motor.
 *
 *   <Tarjeta>
 *     <EncabezadoTarjeta titulo="Salen hoy" meta="3 de 8" />
 *     <CuerpoTarjeta>…</CuerpoTarjeta>
 *     <PieTarjeta>748 unidades</PieTarjeta>
 *   </Tarjeta>
 *
 *   Que se abre: toda la tarjeta es el enlace.
 *   <Tarjeta asChild interactiva>
 *     <a href="/reportes/ventas">
 *       <CuerpoTarjeta>
 *         <IconoTarjeta><IconoGraficaBarras tamano={20} /></IconoTarjeta>
 *         <TituloTarjeta>Ventas por cliente</TituloTarjeta>
 *         <SubtituloTarjeta>Cada lunes a las 7</SubtituloTarjeta>
 *       </CuerpoTarjeta>
 *     </a>
 *   </Tarjeta>
 *
 *   Que se elige: por dentro es un radio (o una casilla) y viaja en el formulario.
 *   <Rejilla role="radiogroup" aria-label="Forma de pago" columnas={3} minimo={190}>
 *     <TarjetaElegible name="pago" value="contado" checked={pago === 'contado'} onElegir={setPago}>
 *       <SubtituloTarjeta>De contado</SubtituloTarjeta>
 *       <span className="ob-t-cifra-2">USD 12.106</span>
 *     </TarjetaElegible>
 *   </Rejilla>
 */
export interface PropsTarjeta extends ComponentProps<'section'> {
  /** Filo encendido: está en uso. */
  filo?: boolean;
  /** Se pulsa entera: sube al acercarse la mano y se asienta al pulsar. */
  interactiva?: boolean;
  /** Pinta la tarjeta sobre su único hijo: un enlace o un botón. */
  asChild?: boolean;
}

export function Tarjeta({ filo, interactiva, asChild, className, ...props }: PropsTarjeta) {
  const Pieza = asChild ? Slot.Root : 'section';
  return (
    <Pieza
      className={cn('ob-tarjeta', interactiva && 'ob-tarjeta--interactiva', className)}
      data-filo={filo ? 'encendido' : undefined}
      {...props}
    />
  );
}

export interface PropsTarjetaElegible
  extends Omit<ComponentProps<'input'>, 'type' | 'size' | 'children'> {
  /** `casilla` si se pueden elegir varias. */
  tipo?: 'radio' | 'casilla';
  /** El valor de la que se eligió, o de la que cambió si es casilla. */
  onElegir?: (valor: string, elegida: boolean) => void;
  children: ReactNode;
}

export function TarjetaElegible({
  tipo = 'radio',
  onElegir,
  onChange,
  className,
  style,
  children,
  ...props
}: PropsTarjetaElegible) {
  return (
    <label className={cn('ob-tarjeta ob-tarjeta--interactiva', className)} style={style}>
      <input
        {...props}
        type={tipo === 'radio' ? 'radio' : 'checkbox'}
        className="ob-solo-lector"
        onChange={(e) => {
          onChange?.(e);
          onElegir?.(e.target.value, e.target.checked);
        }}
      />
      <span className="ob-tarjeta__cuerpo">{children}</span>
    </label>
  );
}

export interface PropsEncabezadoTarjeta {
  titulo: ReactNode;
  icono?: ReactNode;
  /** Pegado al título: la <Leyenda> de una gráfica. */
  children?: ReactNode;
  /** Un dato a la derecha: «12 esta semana». Cede antes que el título. */
  meta?: ReactNode;
  acciones?: ReactNode;
  /** Nivel del título en la página. */
  nivel?: 2 | 3 | 4;
  /** Sin raya debajo, cuando lo que sigue ya se separa solo. */
  sinLinea?: boolean;
  className?: string;
}

export function EncabezadoTarjeta({
  titulo,
  icono,
  children,
  meta,
  acciones,
  nivel = 2,
  sinLinea,
  className,
}: PropsEncabezadoTarjeta) {
  return (
    <header
      className={cn(
        'ob-tarjeta__encabezado',
        sinLinea && 'ob-tarjeta__encabezado--sin-linea',
        className,
      )}
    >
      {icono ? <span className="ob-tarjeta__icono">{icono}</span> : null}
      <TituloTarjeta nivel={nivel}>{titulo}</TituloTarjeta>
      {children}
      {meta ? <span className="ob-tarjeta__meta">{meta}</span> : null}
      {acciones ? <div className="ob-tarjeta__acciones">{acciones}</div> : null}
    </header>
  );
}

export function CuerpoTarjeta({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ob-tarjeta__cuerpo', className)} {...props} />;
}

/** Varias partes divididas por una línea: al lado si caben y, si no, una bajo otra. */
export function PartesTarjeta({
  minimo,
  className,
  style,
  ...props
}: ComponentProps<'div'> & {
  /** Lo más angosta que puede quedar una parte, en píxeles. Sin decirlo, 220. */
  minimo?: number;
}) {
  return (
    <div
      className={cn('ob-tarjeta__partes', className)}
      style={minimo ? ({ '--parte-min': `${minimo}px`, ...style } as CSSProperties) : style}
      {...props}
    />
  );
}

export function PieTarjeta({ className, ...props }: ComponentProps<'footer'>) {
  return <footer className={cn('ob-tarjeta__pie', className)} {...props} />;
}

/* Lo que lleva adentro una tarjeta que se abre o se elige: icono, nombre y una línea más */

export function IconoTarjeta({ className, ...props }: ComponentProps<'span'>) {
  return <span className={cn('ob-tarjeta__icono', className)} {...props} />;
}

export function TituloTarjeta({
  nivel = 3,
  className,
  ...props
}: ComponentProps<'h3'> & { nivel?: 2 | 3 | 4 }) {
  const Titulo = `h${nivel}` as const;
  return <Titulo className={cn('ob-tarjeta__titulo', className)} {...props} />;
}

export function SubtituloTarjeta({ className, ...props }: ComponentProps<'span'>) {
  return <span className={cn('ob-tarjeta__subtitulo', className)} {...props} />;
}
