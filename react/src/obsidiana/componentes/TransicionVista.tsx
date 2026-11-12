import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { type ReactNode, useEffect, useRef } from 'react';
import {
  CURVA,
  DESPLAZAMIENTO,
  DURACION,
  TRANSICION_VISTA,
  TRANSICION_VISTA_SALIDA,
} from '../lib/movimiento';

/*
 * Transición de vista (gemela de css/movimiento.css › [data-ob-vista]), cada vez que cambia
 * `clave` (normalmente, la ruta sin parámetros de búsqueda: filtrar o paginar no debe dispararla).
 * 220 ms en total, pensada para repetirse todo el día:
 *
 *   1. la vista saliente se funde en 70 ms, sin moverse;
 *   2. la entrante sube 8 px con fundido en 150 ms.
 *
 * La primera vista de la página no se anima. Si se navega otra vez antes de 220 ms, la salida se
 * omite (nunca se hace cola), y con movimiento reducido queda un fundido de 120 ms sin recorrido.
 * La vista entrante empieza siempre arriba (el desplazamiento de la anterior no se hereda).
 *
 *   <TransicionVista clave={location.pathname}>{vista}</TransicionVista>
 */
/** La vista entrante empieza arriba: pone a cero el contenedor con desplazamiento más cercano. */
function empezarArriba(vista: HTMLDivElement | null) {
  for (let el = vista?.parentElement; el; el = el.parentElement) {
    const desborde = getComputedStyle(el).overflowY;
    if (desborde === 'auto' || desborde === 'scroll') {
      el.scrollTop = 0;
      return;
    }
  }
}

export function TransicionVista({ clave, children }: { clave: string; children: ReactNode }) {
  // Preferencia del sistema o interruptor propio (<ProveedorMovimiento>).
  const reducido = useReducedMotionConfig();
  // Instantes de los dos últimos cambios de vista. Se leen al empezar la salida, no en el render.
  const cambios = useRef({ ultimo: Number.NEGATIVE_INFINITY, previo: Number.NEGATIVE_INFINITY });
  const anterior = useRef(clave);
  useEffect(() => {
    if (anterior.current === clave) return;
    anterior.current = clave;
    cambios.current = { previo: cambios.current.ultimo, ultimo: performance.now() };
  }, [clave]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={clave}
        variants={{
          fuera: { opacity: 0, y: reducido ? 0 : DESPLAZAMIENTO.vista },
          puesta: {
            opacity: 1,
            y: 0,
            transition: reducido ? { duration: DURACION.reducido, ease: CURVA } : TRANSICION_VISTA,
          },
          // Función: se resuelve cuando la salida empieza, con el reloj de ese momento.
          sale: () => {
            const ahora = performance.now();
            const { ultimo, previo } = cambios.current;
            // Si el efecto de este mismo cambio ya corrió, `ultimo` es este cambio: vale el previo.
            const cambioAnterior = ahora - ultimo < 16 ? previo : ultimo;
            const seguida = ahora - cambioAnterior < DURACION.vista * 1000;
            return {
              opacity: 0,
              transition: reducido || seguida ? { duration: 0 } : TRANSICION_VISTA_SALIDA,
            };
          },
        }}
        initial="fuera"
        animate="puesta"
        exit="sale"
        ref={empezarArriba}
        className="min-h-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
