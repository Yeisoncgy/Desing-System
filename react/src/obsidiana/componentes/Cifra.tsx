import { Children, type ComponentProps, type CSSProperties, type ReactNode, useLayoutEffect, useRef } from 'react';
import { cn } from '../lib/cn';
import { formatearDecimal } from '../lib/formato';
import { useVistaConocida } from '../lib/movimiento';
import { motor } from '../motor';

/*
 * Cifras. Una manda y las demás acompañan; la unidad va pequeña y lo que cambió va en palabras.
 *
 *   <GrupoCifras etiqueta="Resumen de diciembre">
 *     <Cifra manda etiqueta="Entregado en diciembre" valor={13009} unidad="unidades"
 *       contexto={<><Delta valor={-11687} /> frente al 22 de noviembre</>}
 *       grafica={<Grafica tipo="sparkline" etiqueta="Lo entregado día a día" datos={{ valores }} />} />
 *     <Cifra etiqueta="Pedidos abiertos" valor={18} contexto="3 vencidos" recordar="abiertos" bueno="baja" />
 *     <Cifra etiqueta="Por cobrar" prefijo="USD" valor={130065} contexto="6 clientes" />
 *   </GrupoCifras>
 *
 * Con `recordar`, sale de la última que viste y suma al contexto cuánto cambió: «−3 desde ayer». Por
 * dentro solo lleva <span>, así que también cabe en una tarjeta que es un botón.
 */

export interface PropsNumeroVivo {
  /** Sin dato, null: se escribe «—». */
  valor: number | null | undefined;
  decimales?: number;
  /** Con qué nombre se guarda la última que viste, para salir de ella la próxima vez. */
  recordar?: string;
  /** Hacia dónde es buena noticia lo que cambió desde entonces. Sin decirlo, va sin color. */
  bueno?: 'sube' | 'baja';
  className?: string;
}

/**
 * El número que rueda: una vez, al entrar en la vista, y después cada vez que cambia. Lo pinta el
 * motor; aquí solo se le dice el valor.
 */
export function NumeroVivo({ valor, decimales, recordar, bueno, className }: PropsNumeroVivo) {
  const numero = useRef<HTMLSpanElement>(null);
  const conocida = useVistaConocida();
  // Cada vez que se pinta y no solo cuando cambia el valor: si React reescribió el contexto de la cifra,
  // el motor vuelve a poner ahí cuánto cambió. Con el mismo valor no se mueve nada
  useLayoutEffect(() => {
    if (numero.current) motor.cifra(numero.current, valor ?? null, { quieta: conocida });
  });
  return (
    <span
      ref={numero}
      className={className}
      data-decimales={decimales || undefined}
      data-recordar={recordar}
      data-bueno={bueno}
    />
  );
}

export interface PropsCifra
  extends Omit<PropsNumeroVivo, 'className'>,
    Omit<ComponentProps<'span'>, 'children' | 'prefix'> {
  etiqueta: ReactNode;
  icono?: ReactNode;
  /** Moneda delante: «USD». */
  prefijo?: ReactNode;
  /** Unidad detrás: «días», «%». */
  unidad?: ReactNode;
  /** La línea de abajo: contra qué se compara o de dónde sale. */
  contexto?: ReactNode;
  /** Una <Grafica tipo="sparkline"> a la derecha. En la que manda ocupa lo que sobra. */
  grafica?: ReactNode;
  /** `secundaria` para una tarjeta o al lado de una gráfica. */
  tamano?: 'principal' | 'secundaria';
  /** La que responde la pregunta de la pantalla: en un grupo va primero y mide el doble. */
  manda?: boolean;
}

export function Cifra({
  etiqueta,
  icono,
  valor,
  prefijo,
  unidad,
  decimales,
  recordar,
  bueno,
  contexto,
  grafica,
  tamano = 'principal',
  manda,
  className,
  ...props
}: PropsCifra) {
  const hay = valor != null && Number.isFinite(valor);
  return (
    <span
      className={cn('ob-cifra', tamano === 'secundaria' && 'ob-cifra--secundaria', className)}
      data-principal={manda ? '' : undefined}
      {...props}
    >
      <span className="ob-cifra__etiqueta">
        {icono}
        {etiqueta}
      </span>
      <span className="ob-cifra__fila">
        <span className="ob-cifra__valor">
          {hay && prefijo ? <span className="ob-cifra__prefijo">{prefijo}</span> : null}
          <NumeroVivo
            className="ob-cifra__numero"
            valor={valor}
            decimales={decimales}
            recordar={recordar}
            bueno={bueno}
          />
          {hay && unidad ? <span className="ob-cifra__unidad">{unidad}</span> : null}
        </span>
        {grafica ? <span className="ob-cifra__grafica">{grafica}</span> : null}
      </span>
      {contexto || recordar ? <span className="ob-cifra__contexto">{contexto}</span> : null}
    </span>
  );
}

export interface PropsDelta {
  valor: number;
  decimales?: number;
  /** «%», «días». */
  unidad?: string;
  /** Cuándo es buena noticia. En devoluciones o en días de espera, cuando baja. */
  bueno?: 'sube' | 'baja';
  /** Con `false`, la cantidad sola, con su color: «3 vencidos». */
  signo?: boolean;
  className?: string;
}

/** Lo que cambió, con su signo. El color dice si es bueno o malo, no si sube o baja. */
export function Delta({ valor, decimales = 0, unidad, bueno = 'sube', signo = true, className }: PropsDelta) {
  const tono = valor === 0 ? undefined : valor > 0 === (bueno === 'sube') ? 'verde' : 'rojo';
  return (
    <span className={cn('ob-delta', className)} data-tono={tono}>
      {signo && valor > 0 ? '+' : null}
      {formatearDecimal(valor, decimales)}
      {unidad ? ` ${unidad}` : null}
    </span>
  );
}

/** Varias cifras en una sola tarjeta, separadas por dentro. */
export function GrupoCifras({
  children,
  etiqueta,
  columnas,
  className,
}: {
  children: ReactNode;
  /** Nombre accesible del grupo. */
  etiqueta?: string;
  /** Sin decirlo, tantas como cifras. Con una que manda no hace falta. */
  columnas?: number;
  className?: string;
}) {
  return (
    <section
      aria-label={etiqueta}
      className={cn('ob-grupo-cifras', className)}
      style={{ '--columnas': columnas ?? Children.count(children) } as CSSProperties}
    >
      {children}
    </section>
  );
}
