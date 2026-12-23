import { type RefObject, useLayoutEffect, useRef } from 'react';
import { type Indicador, motor } from '../motor';

/*
 * Indicador: la pieza que se desliza hasta lo elegido (pestañas, segmentado, barra lateral, tira). La
 * mueve el motor, que además la recoloca si cambia el tamaño de la caja, llega la letra o la ventana
 * pasa a otro monitor. Aquí solo se le dice cuándo cambió lo elegido.
 *
 *   const { caja, pieza } = useIndicador<HTMLDivElement>('[aria-checked="true"]', valor);
 *   <div ref={caja} data-ob-listo=""><span ref={pieza} className="ob-segmentado__indicador" />…</div>
 */

/** 'caja' toma sitio y tamaño; 'linea', sitio y ancho (la raya bajo una pestaña). */
export type ModoIndicador = 'caja' | 'linea';

/** Coloca el indicador sobre el hijo que cumple `selector` y lo desliza cada vez que cambia `clave`. */
export function useIndicador<C extends HTMLElement>(
  selector: string,
  clave: unknown,
  modo: ModoIndicador = 'caja',
): { caja: RefObject<C | null>; pieza: RefObject<HTMLSpanElement | null> } {
  const caja = useRef<C>(null);
  const pieza = useRef<HTMLSpanElement>(null);
  const puesto = useRef<Indicador>(null);
  useLayoutEffect(() => {
    const cont = caja.current;
    const clase = pieza.current?.classList[0];
    if (!cont || !clase) return;
    if (puesto.current?.cont === cont) motor.indicador.colocar(puesto.current, true);
    else puesto.current = motor.indicador.poner(cont, clase, () => cont.querySelector(selector), modo);
  }, [selector, clave, modo]);
  return { caja, pieza };
}
