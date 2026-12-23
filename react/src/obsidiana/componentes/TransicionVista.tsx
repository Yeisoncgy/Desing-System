import { type CSSProperties, type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { ContextoVistaConocida, DURACION } from '../lib/movimiento';
import { motor } from '../motor';

/*
 * Cambio de pantalla. Dura 240 ms en total: la que sale se funde en 70 sin moverse y la que entra
 * sube 10 px. La primera no se anima. Si se navega dos veces seguidas la salida se omite, así que
 * nunca se hace cola. La que entra empieza arriba, salvo al volver con Atrás o Adelante: entonces
 * queda en el sitio donde iba.
 *
 *   <TransicionVista clave={ruta} orden={['panel', 'pedidos', 'despachos']}>{pantalla}</TransicionVista>
 *
 * La clave es la ruta sin la búsqueda: filtrar o pasar de página no es cambiar de pantalla. Con
 * `orden`, el del menú, cada pantalla entra por el lado hacia donde se va. Los fotogramas son los
 * del sistema ([data-ob-vista], en movimiento.css).
 *
 * A una pantalla que ya se vio se vuelve sin estreno: sus cifras y sus gráficas aparecen puestas
 * (`useVistaConocida`).
 */

/** El contenedor que se desliza más cercano. */
function desplazable(vista: Element | null): Element | null {
  for (let el = vista?.parentElement; el; el = el.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
  }
  return null;
}

/* Por dónde iba cada pantalla, y si se llegó a esta con Atrás o Adelante */
const alturas = new Map<string, number>();
let volviendo = false;
(window as { navigation?: EventTarget }).navigation?.addEventListener('navigate', (e) => {
  volviendo = (e as Event & { navigationType?: string }).navigationType === 'traverse';
});

export interface PropsTransicionVista {
  clave: string;
  /** Las claves en el orden del menú. */
  orden?: readonly string[];
  children: ReactNode;
}

export function TransicionVista({ clave, orden, children }: PropsTransicionVista) {
  // La que está pintada: mientras se va, sigue enseñando lo último que enseñó
  const [{ puesta, lado, conocida }, setVista] = useState({ puesta: clave, lado: 0, conocida: false });
  const sale = puesta !== clave;
  const caja = useRef<HTMLDivElement>(null);
  const ultimo = useRef(children);
  const cambio = useRef(Number.NEGATIVE_INFINITY);

  useLayoutEffect(() => {
    if (!sale) ultimo.current = children;
  });

  useLayoutEffect(() => {
    if (!sale) return;
    alturas.set(puesta, desplazable(caja.current)?.scrollTop ?? 0);
    const siguiente = {
      puesta: clave,
      lado: orden && orden.indexOf(clave) < orden.indexOf(puesta) ? -1 : 1,
      conocida: alturas.has(clave),
    };
    const ahora = performance.now();
    const seguida = ahora - cambio.current < DURACION.vista * 1000;
    cambio.current = ahora;
    if (seguida || motor.movimiento.reducido()) return setVista(siguiente);
    const reloj = setTimeout(() => setVista(siguiente), DURACION.vistaSalida * 1000);
    return () => clearTimeout(reloj);
    // `orden` solo cuenta en el momento de cambiar
  }, [sale, clave, puesta]);

  // La que llega se coloca antes de verse
  useLayoutEffect(() => {
    const contenedor = lado ? desplazable(caja.current) : null;
    if (!contenedor || !caja.current) return;
    return motor.movimiento.llevarA(contenedor, caja.current, (volviendo && alturas.get(puesta)) || 0);
  }, [puesta, lado]);

  return (
    // Lo que asoma de la que entra corrida se recorta aquí: si no, sacaría un instante la barra de la hoja
    <div className="grid min-h-full grid-cols-1" data-ob-vistas="">
      <div
        key={puesta}
        ref={caja}
        className="min-h-full"
        data-ob-vista={sale ? 'sale' : lado ? 'entra' : undefined}
        style={{ '--ob-dy': lado || 1 } as CSSProperties}
      >
        <ContextoVistaConocida value={conocida}>{sale ? ultimo.current : children}</ContextoVistaConocida>
      </div>
    </div>
  );
}
