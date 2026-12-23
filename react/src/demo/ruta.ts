import { useSyncExternalStore } from 'react';
import { motor } from '../obsidiana';

/*
 * Enrutado mínimo por hash para la muestra («#/pedidos?q=altamira»). Una herramienta de verdad puede
 * usar TanStack Router o React Router: el armazón solo necesita la ruta actual y una función
 * `navegar`.
 */
const leer = () => window.location.hash.replace(/^#/, '') || '/';

function suscribir(aviso: () => void) {
  window.addEventListener('hashchange', aviso);
  return () => window.removeEventListener('hashchange', aviso);
}

export function useRuta() {
  const completa = useSyncExternalStore(suscribir, leer, () => '/');
  const [ruta = '/', consulta = ''] = completa.split('?');
  return { ruta: ruta || '/', parametros: new URLSearchParams(consulta) };
}

export function navegar(ruta: string) {
  window.location.hash = ruta;
}

export const hrefDe = (ruta: string) => `#${ruta}`;

/*
 * Lo que se toca en una pantalla y sigue en la otra: la barra de una semana que en Pedidos se vuelve la
 * ficha de su filtro. Quien sale deja su sitio y su color, y la barra espera quieta mientras cambia la
 * pantalla; quien llega la recoge y sigue desde ahí. Si nadie la recoge, se va sola.
 */
export interface Salida {
  rect: DOMRect;
  color: string;
}
let ultima: (Salida & { cuando: number }) | null = null;

export function dejarSalida(salida: Salida) {
  ultima = { ...salida, cuando: performance.now() };
  void motor.movimiento.viajar(salida.rect, salida.rect, { cara: salida.color, radio: 3, duracion: 260 });
}
/** Lo que dejó la pantalla anterior, si se acaba de salir de ella. La barra que esperaba se quita. */
export function salidaReciente(): Salida | null {
  if (!ultima || performance.now() - ultima.cuando > 1000) return null;
  for (const quieta of document.querySelectorAll('.ob-viajero')) quieta.remove();
  return ultima;
}
