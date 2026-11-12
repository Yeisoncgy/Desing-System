import { MotionConfig } from 'motion/react';
import { type ReactNode, useState } from 'react';
import { restaurarMovimientoReducido, useMovimientoReducidoManual } from '../lib/movimiento';

/*
 * Movimiento reducido para todo lo que anima Motion. Envuelve la app una vez, en lugar de
 * <MotionConfig reducedMotion="user">:
 *
 *   <ProveedorMovimiento><App /></ProveedorMovimiento>
 *
 * Sigue la preferencia del sistema y, además, el interruptor propio de la herramienta
 * (fijarMovimientoReducido / data-movimiento="reducido" en <html>, el mismo atributo que usa la
 * versión HTML). Con cualquiera de los dos, Motion quita recorridos y escalas y conserva los
 * fundidos; el CSS hace lo propio en estilos/base.css.
 */
export function ProveedorMovimiento({ children }: { children: ReactNode }) {
  // Una sola vez, antes del primer pintado: recupera el interruptor guardado.
  useState(() => {
    restaurarMovimientoReducido();
    return null;
  });
  const manual = useMovimientoReducidoManual();
  return <MotionConfig reducedMotion={manual ? 'always' : 'user'}>{children}</MotionConfig>;
}
