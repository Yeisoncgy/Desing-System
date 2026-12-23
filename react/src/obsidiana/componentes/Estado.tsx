import { type CSSProperties, type ReactNode, useLayoutEffect, useRef } from 'react';
import type { FormaGlifo } from '../iconos/glifos';
import { cn } from '../lib/cn';
import { motor } from '../motor';

/*
 * Estado: una marca con forma propia y su palabra. Se distingue sin depender del color y no lleva
 * caja: en una tabla de cincuenta filas, cincuenta cajas de color son ruido.
 *
 * Cuando cambia, pasa por el guion: la forma vieja se aplasta hasta ser la raya y de ahí sale la nueva.
 *
 *   <Estado estado="en-curso" vivo />
 *   <Estado estado="completado">Entregado</Estado>
 *
 * Cada herramienta declara los suyos una vez, a partir de los del sistema:
 *
 *   export const ESTADOS_PEDIDO = definirEstados({
 *     pago: { como: 'pendiente', etiqueta: 'Pendiente de pago', corta: 'Pdte. pago' },
 *     ruta: { como: 'en-curso', etiqueta: 'En camino' },
 *     frio: { forma: 'punto', tono: 'gris', etiqueta: 'En reserva' },
 *   });
 *   <Estado estado={ESTADOS_PEDIDO.pago} corta />
 */

export type TonoEstado = 'acento' | 'vivo' | 'ambar' | 'rojo' | 'verde' | 'gris';

/** Los estados que trae el sistema, con su forma y su color. */
export const ESTADOS = {
  pendiente: 'Pendiente',
  'en-proceso': 'En proceso',
  'en-curso': 'En curso',
  completado: 'Completado',
  vencido: 'Vencido',
  anulado: 'Anulado',
} as const;

export type EstadoSistema = keyof typeof ESTADOS;

export interface AparienciaEstado {
  etiqueta: string;
  /** A cuál del sistema equivale: toma su forma y su color. */
  como?: EstadoSistema;
  /** Si ninguno sirve, una forma y un tono. Dentro de un juego, una forma distinta por estado. */
  forma?: FormaGlifo;
  tono?: TonoEstado;
  /** Para tablas densas. La etiqueta completa queda como título. */
  corta?: string;
}

/** Declara un juego de estados y conserva sus claves para el autocompletado. */
export function definirEstados<K extends string>(
  estados: Record<K, AparienciaEstado>,
): Readonly<Record<K, AparienciaEstado>> {
  return estados;
}

export interface PropsEstado {
  estado?: EstadoSistema | AparienciaEstado;
  tono?: TonoEstado;
  forma?: FormaGlifo;
  /** Usa la etiqueta corta, si la hay. */
  corta?: boolean;
  /** Está ocurriendo ahora mismo: el cursor parpadea. Uno a la vez, nunca en cada fila. */
  vivo?: boolean;
  /** Con fondo, para una cabecera o un aviso. */
  caja?: boolean;
  /** Solo la forma, donde lo demás ya se dice al lado. La palabra la oye quien usa lector de pantalla. */
  soloForma?: boolean;
  /** Cambia la palabra sin cambiar la marca. */
  children?: ReactNode;
  className?: string;
}

export function Estado({
  estado,
  tono,
  forma,
  corta,
  vivo,
  caja,
  soloForma,
  children,
  className,
}: PropsEstado) {
  const juego: Partial<AparienciaEstado> =
    typeof estado === 'string' ? { como: estado, etiqueta: ESTADOS[estado] } : (estado ?? {});
  const abreviada = Boolean(corta && juego.corta && !children);
  const palabra = abreviada ? null : (children ?? juego.etiqueta ?? '');

  const marca = useRef<HTMLSpanElement>(null);
  const previo = useRef<{ como?: string; palabra: ReactNode } | null>(null);
  useLayoutEffect(() => {
    const el = marca.current;
    const antes = previo.current;
    previo.current = { como: juego.como, palabra };
    if (!el || !antes?.como || !juego.como || antes.como === juego.como) return;
    if (typeof palabra !== 'string' || typeof antes.palabra !== 'string') return;
    // React ya puso el nuevo: vuelve un instante al de antes para que el cambio lo haga el motor
    el.setAttribute('data-estado', antes.como);
    if (el.lastChild) el.lastChild.textContent = antes.palabra;
    motor.estado(el, juego.como, palabra);
  }, [juego.como, palabra]);

  return (
    <span
      ref={marca}
      className={cn('ob-estado', caja && 'ob-estado--caja', className)}
      data-estado={juego.como}
      data-tono={juego.como ? undefined : (tono ?? juego.tono ?? 'gris')}
      data-vivo={vivo ? '' : undefined}
      title={abreviada ? juego.etiqueta : undefined}
    >
      <span
        className="ob-glifo"
        data-forma={juego.como ? undefined : (forma ?? juego.forma ?? 'punto')}
        aria-hidden
      />
      {abreviada ? (
        <>
          <span aria-hidden>{juego.corta}</span>
          <span className="ob-solo-lector">{juego.etiqueta}</span>
        </>
      ) : soloForma ? (
        <span className="ob-solo-lector">{palabra}</span>
      ) : (
        palabra
      )}
    </span>
  );
}

/** @deprecated Se llama `Estado`. */
export const PildoraEstado = Estado;

/** El color de una marca suelta. «cursor» es el de la marca: lo que está en curso. */
export type TonoGlifo = TonoEstado | 'cursor';

/** Solo la marca, sin palabra: en una tira de cifras o en una leyenda. */
export function Glifo({ forma, tono }: { forma: FormaGlifo; tono?: TonoGlifo }) {
  const color = tono && `var(--${tono === 'gris' ? 'gris-estado' : tono})`;
  return (
    <span
      className="ob-glifo"
      data-forma={forma}
      style={color ? ({ '--ob-glifo': color } as CSSProperties) : undefined}
      aria-hidden
    />
  );
}
