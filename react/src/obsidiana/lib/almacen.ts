/**
 * Preferencias de la interfaz en `localStorage` (tema, barra lateral, movimiento…).
 * Toda lectura y escritura tolera un navegador sin almacenamiento: nunca lanza.
 */
export function leerPreferencia(clave: string): string | null {
  try {
    return window.localStorage.getItem(clave);
  } catch {
    return null;
  }
}

export function guardarPreferencia(clave: string, valor: string | null): void {
  try {
    if (valor === null) window.localStorage.removeItem(clave);
    else window.localStorage.setItem(clave, valor);
  } catch {
    // Sin almacenamiento: la preferencia vive solo en esta sesión.
  }
}

/**
 * Claves que usa el kit. Son las mismas del motor, así que una página hecha con HTML y otra con
 * React comparten la preferencia. La del tema se repite en el script de index.html.
 */
export const CLAVES_PREFERENCIA = {
  /** 'claro' | 'oscuro' */
  tema: 'obsidiana:tema',
  /** 'plegada' | 'abierta' */
  lateral: 'obsidiana:lateral',
  /** 'reducido' | 'normal' */
  movimiento: 'obsidiana:movimiento',
  /** Lo último que se eligió en la paleta de comandos. */
  recientes: 'obsidiana:recientes',
} as const;
