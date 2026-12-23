import { useSyncExternalStore } from 'react';

/** Los dos cortes del sistema: el armazón pasa a cajón y las ventanas a hoja que sube. */
export const PANTALLA_ANGOSTA = '(max-width: 760px)';
export const PANTALLA_CELULAR = '(max-width: 640px)';

/** Si la pantalla cumple una condición. Se vuelve a pintar solo cuando cambia la respuesta. */
export function useMedia(consulta: string): boolean {
  return useSyncExternalStore(
    (avisar) => {
      const media = window.matchMedia(consulta);
      media.addEventListener('change', avisar);
      return () => media.removeEventListener('change', avisar);
    },
    () => window.matchMedia(consulta).matches,
  );
}
