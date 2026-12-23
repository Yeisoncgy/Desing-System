import { type ReactNode, useState } from 'react';
import { restaurarMovimientoReducido } from '../lib/movimiento';

/*
 * Movimiento para toda la aplicación. Va una vez, en la raíz.
 *
 *   <ProveedorMovimiento><App /></ProveedorMovimiento>
 *
 * Recupera, antes del primer pintado, si la persona pidió aquí menos movimiento o todo el movimiento
 * (`fijarMovimientoReducido`). Si no ha dicho nada, manda la preferencia de su equipo. Con poco
 * movimiento no hay recorridos ni escalas: solo fundidos muy cortos.
 */
export function ProveedorMovimiento({ children }: { children: ReactNode }) {
  useState(restaurarMovimientoReducido);
  return children;
}
