import type { RefObject } from 'react';
import { flushSync } from 'react-dom';
import { motor, type SitioOrigen } from '../motor';

/*
 * Nacer y volver: una ventana sale de lo que la llamó y regresa ahí. El viaje es el del motor (el
 * mismo del catálogo); aquí se sabe de dónde sale y a quién vuelve el foco.
 *
 * Una pieza tuya, que ya está puesta en su sitio, puede hacer lo mismo:
 *
 *   useLayoutEffect(() => { if (abierta) nacer(pieza.current, boton.current); }, [abierta]);
 *   const cerrar = () => volver(pieza.current, boton.current).then((llego) => llego && setAbierta(false));
 *
 * Con movimiento reducido no se mueve nada y `volver` contesta enseguida.
 */

/** Lo que lanzó una capa: un elemento o un punto de la pantalla. */
export type OrigenCapa = Element | { x: number; y: number };

/** Sitio, forma y color del origen en un momento dado. */
export type Sitio = SitioOrigen;

/** Mide un origen. Devuelve null si no se ve: entonces la ventana entra con escala y fundido. */
export function sitioDe(origen: OrigenCapa | null | undefined): Sitio | null {
  if (origen instanceof Element && !origen.isConnected) return null;
  return origen ? motor.movimiento.origen(origen) : null;
}

/** La pieza sale de un botón, una fila o un punto, y crece hasta su sitio. Con `curvo`, viaja en arco. */
export function nacer(
  pieza: HTMLElement | null,
  origen: OrigenCapa | null,
  opciones?: { duracion?: number; curvo?: boolean },
): Promise<void> {
  return pieza && origen ? motor.movimiento.nacer(pieza, origen, opciones) : Promise.resolve();
}

/** La pieza se recoge en otra. Da true cuando ya se puede esconder; false si la reabrieron a mitad de camino. */
export function volver(pieza: HTMLElement | null, destino: OrigenCapa | null): Promise<boolean> {
  return pieza && destino ? motor.movimiento.volver(pieza, destino) : Promise.resolve(true);
}

/**
 * Lo que `cambio` mueve de sitio se desliza hasta él en vez de saltar: una lista que recibe algo arriba,
 * filas que se ordenan. `cambio` es el setState.
 *
 *   deslizar(lista.current?.children, () => setNotas([nota, ...notas]));
 */
export function deslizar(
  elementos: Iterable<Element> | null | undefined,
  cambio: () => void,
): void {
  motor.movimiento.deslizar([...(elementos ?? [])], () => flushSync(cambio));
}

/** Lo que una capa creó mientras estaba abierta: el elemento, un ref o una función que lo encuentra. */
export type LoCreado = Element | RefObject<Element | null> | (() => Element | null | undefined);

export function elementoDe(cosa: LoCreado | null | undefined): Element | null {
  if (!cosa || cosa instanceof Element) return cosa ?? null;
  return (typeof cosa === 'function' ? cosa() : cosa.current) ?? null;
}

/* --- El último gesto: quién lanzó lo que se abre ahora ---------------------------------------- */

const LANZADORES =
  'button, a, summary, tr, [role="button"], [role^="menuitem"], [role="option"], [data-ob-origen]';

let ultimo: { elemento: Element; sitio: Sitio; cuando: number } | null = null;

function recordar(evento: Event) {
  const elemento = evento.target instanceof Element ? evento.target.closest(LANZADORES) : null;
  const sitio = sitioDe(elemento);
  ultimo = elemento && sitio ? { elemento, sitio, cuando: performance.now() } : null;
}
document.addEventListener('click', recordar, true);
document.addEventListener('dblclick', recordar, true);
document.addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Enter' || e.key === ' ') recordar(e);
    // Un atajo de teclado no sale de ningún botón
    else if (e.ctrlKey || e.metaKey) ultimo = null;
  },
  true,
);

/** Lo último que se pulsó, si fue hace menos de un segundo. */
export function ultimoGesto(): { elemento: Element; sitio: Sitio } | null {
  return ultimo && performance.now() - ultimo.cuando < 1000 ? ultimo : null;
}

/* --- A quién vuelve el foco ------------------------------------------------------------------- */

let antesDelContextual: HTMLElement | null = null;

/** El menú de clic derecho no tiene botón: se guarda quién tenía el foco antes de abrirlo. */
export function recordarFocoPrevio() {
  const activo = document.activeElement;
  antesDelContextual = activo instanceof HTMLElement && activo !== document.body ? activo : null;
}

/** Quién recibe el foco cuando se cierre lo que se abre ahora. */
export function quienAbrio(): HTMLElement | null {
  let el = document.activeElement as HTMLElement | null;
  // Desde un menú, vuelve al botón del menú: la opción ya no existe
  for (let menu = el?.closest('[role="menu"]'); menu; menu = el?.closest('[role="menu"]')) {
    const id = menu.getAttribute('aria-labelledby');
    el = id ? document.getElementById(id) : antesDelContextual;
  }
  if (el && el !== document.body) return el;
  // Safari no enfoca los botones al pulsarlos con el ratón
  const lanzador = ultimoGesto()?.elemento;
  return lanzador instanceof HTMLElement && lanzador.isConnected ? lanzador : null;
}
