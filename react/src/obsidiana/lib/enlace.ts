import type { MouseEvent } from 'react';

/**
 * Un clic normal: con el botón principal y sin teclas. Los demás (abrir en otra pestaña, descargar)
 * los resuelve el navegador, y para eso el enlace lleva siempre su dirección real.
 */
export const clicNormal = (e: MouseEvent): boolean =>
  !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
