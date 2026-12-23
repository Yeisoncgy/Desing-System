import { type RefObject, useCallback, useState } from 'react';

type Margen = number | { top: number; right: number; bottom: number; left: number };
const MARGEN = 12;
/** Con menos alto que este no cabe nada útil. */
const MINIMO = 260;

/**
 * Lo que el motor hace al colocar un flotante y Radix no. Si no cabe hacia la derecha, cae con el margen de su
 * página, que es el canto de la tabla, y no con el de la ventana. Si es más alto que el sitio, cede lo que se
 * desplaza por dentro; y si el sitio es mínimo, como con el zoom al 200 %, usa el alto de la pantalla.
 *
 *   const [margen, mirar] = useCanto();
 *   <Popover.Content ref={mirar} collisionPadding={margen} />
 *
 * Con `ancla`, se mide contra la caja de ese campo: en una fecha el botón es solo su icono.
 */
export function useCanto(ancla?: RefObject<HTMLElement | null>): [Margen, (flotante: HTMLElement | null) => void] {
  const [margen, setMargen] = useState<Margen>(MARGEN);
  const mirar = useCallback(
    (flotante: HTMLElement | null) => {
      const boton =
        flotante && (ancla?.current?.parentElement ?? document.querySelector(`[aria-controls="${CSS.escape(flotante.id)}"]`));
      if (!boton) return;
      const { top, bottom } = boton.getBoundingClientRect();
      const pagina = boton.closest('.ob-pagina');
      if (pagina) {
        const borde = pagina.getBoundingClientRect().right - parseFloat(getComputedStyle(pagina).paddingRight);
        const right = Math.max(MARGEN, Math.round(window.innerWidth - borde));
        setMargen((antes) =>
          typeof antes === 'object' && antes.right === right ? antes : { top: MARGEN, right, bottom: MARGEN, left: MARGEN },
        );
      }
      const sitio = Math.max(window.innerHeight - bottom, top) - MARGEN * 1.5;
      if (flotante.offsetHeight > sitio) {
        flotante.style.maxHeight = `${sitio < MINIMO ? window.innerHeight - MARGEN * 2 : sitio}px`;
      }
    },
    [ancla],
  );
  return [margen, mirar];
}
