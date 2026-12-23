import { Component, type ReactNode } from 'react';

/*
 * Mirar justo antes de que cambie la pantalla y seguir justo después: así lo que se mueve sale de donde
 * estaba. Un efecto llega tarde, porque cuando corre lo de antes ya no está; por eso es una clase.
 *
 *   <AlCambiar clave={orden} mirar={() => motor.filas.mirar(caja.current)}>{filas}</AlCambiar>
 */
export interface PropsAlCambiar {
  /** Cuando es otra, se mira. */
  clave: unknown;
  /** Corre con lo de antes todavía puesto. Lo que devuelva corre con lo nuevo ya en su sitio, sin pintar. */
  mirar: () => (() => void) | null;
  children: ReactNode;
}

export class AlCambiar extends Component<PropsAlCambiar> {
  override getSnapshotBeforeUpdate(antes: PropsAlCambiar) {
    return Object.is(antes.clave, this.props.clave) ? null : this.props.mirar();
  }
  override componentDidUpdate(_antes: PropsAlCambiar, _estado: unknown, seguir: (() => void) | null) {
    seguir?.();
  }
  override render() {
    return this.props.children;
  }
}
