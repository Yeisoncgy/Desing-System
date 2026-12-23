import { useSyncExternalStore } from 'react';
import { motor } from '../motor';

/*
 * Tema claro u oscuro. El script de index.html fija `data-theme` en <html> antes del primer
 * pintado; el cambio lo hace el motor: guarda la preferencia y la luz barre la pantalla en
 * diagonal (sin barrido si se pidió menos movimiento).
 */
export type Tema = 'claro' | 'oscuro';

const leerTema = (): Tema =>
  document.documentElement.getAttribute('data-theme') === 'claro' ? 'claro' : 'oscuro';

function suscribir(aviso: () => void) {
  const obs = new MutationObserver(aviso);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => obs.disconnect();
}

/** Tema actual; se vuelve a pintar cuando cambia, venga de donde venga. */
export function useTema(): Tema {
  return useSyncExternalStore(suscribir, leerTema, () => 'oscuro');
}

/** `desde`: el conmutador que se tocó. Cambia de una, sin esperar a que le llegue la luz. */
export function fijarTema(tema: Tema, desde?: HTMLElement | null) {
  motor.tema.fijar(tema, { desde });
}

export function alternarTema() {
  fijarTema(leerTema() === 'claro' ? 'oscuro' : 'claro');
}

/** Avisa de cada cambio de tema (por ejemplo, para guardarlo también en un servidor). */
export function alCambiarTema(oyente: (tema: Tema) => void): () => void {
  return suscribir(() => oyente(leerTema()));
}
