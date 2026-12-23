import { createContext, use, useEffect, useState, useSyncExternalStore } from 'react';
import { motor } from '../motor';
import { CLAVES_PREFERENCIA, guardarPreferencia, leerPreferencia } from './almacen';

/*
 * Los valores de movimiento de los tokens (--curva*, --t-*, --escala-*, --desplazamiento-*,
 * --escalonado) para usarlos desde JavaScript, en segundos y arreglos. El kit se mueve por CSS y por
 * el motor, sin librería de animación; si una herramienta usa una (Motion, por ejemplo), estos
 * objetos se le pasan tal cual y todo se mueve igual.
 *
 * Reglas: cada animación responde a una acción; las entradas frenan, las salidas son más cortas y
 * más pequeñas; nada rebota. Lo que se usa cientos de veces al día no se anima.
 */

/** --curva: entradas y casi todo; arranca rápido y frena. */
export const CURVA = [0.16, 1, 0.3, 1] as const;
/** --curva-suave: salidas, cambios de color y de foco. */
export const CURVA_SUAVE = [0.2, 0, 0, 1] as const;
/** --curva-media: lo que se mueve sin entrar ni salir. */
export const CURVA_MEDIA = [0.65, 0, 0.35, 1] as const;

/** Duraciones en segundos (los tokens --t-* están en milisegundos). */
export const DURACION = {
  pulsar: 0.1,
  hover: 0.12,
  salida: 0.14,
  foco: 0.16,
  menu: 0.18,
  /** Cambio de vista completo y entrada de un bloque. */
  vista: 0.24,
  vistaSalida: 0.07,
  vistaEntrada: 0.17,
  estado: 0.24,
  aviso: 0.34,
  cajon: 0.34,
  resorte: 0.34,
  ventana: 0.38,
  luz: 0.42,
  morfo: 0.48,
  tema: 0.7,
  cifra: 0.7,
  trazo: 0.7,
  ruta: 0.9,
  /** Fundido que se conserva con movimiento reducido. */
  reducido: 0.12,
} as const;

/** Recorridos en píxeles. */
export const DESPLAZAMIENTO = { vista: 10, corto: 5 } as const;

export const ESCALA = {
  pulsar: 0.985,
  flotante: 0.96,
  flotanteSalida: 0.985,
  ventana: 0.97,
  ventanaSalida: 0.985,
} as const;

/** Separación entre elementos de una entrada escalonada, en segundos. */
export const ESCALONADO = 0.026;
/** Del décimo elemento en adelante entran juntos. */
export const ESCALONADO_PASOS = 10;

/** Un indicador hecho a mano. Los del kit usan `useIndicador`, que además se estira. */
export const RESORTE_INDICADOR = { type: 'spring', stiffness: 520, damping: 46 } as const;
/** Entrada de una vista: fundido y DESPLAZAMIENTO.vista. */
export const TRANSICION_VISTA = { duration: DURACION.vistaEntrada, ease: CURVA } as const;
/** Salida de una vista: solo fundido, antes y más rápido. */
export const TRANSICION_VISTA_SALIDA = {
  duration: DURACION.vistaSalida,
  ease: CURVA_SUAVE,
} as const;
/** Bloque que aparece dentro de una vista. */
export const TRANSICION_BLOQUE = { duration: DURACION.vista, ease: CURVA } as const;
export const TRANSICION_VENTANA = { duration: DURACION.vista, ease: CURVA } as const;
export const TRANSICION_MENU = { duration: DURACION.menu, ease: CURVA } as const;
export const TRANSICION_SALIDA = { duration: DURACION.salida, ease: CURVA_SUAVE } as const;

/** Retraso de una entrada escalonada, en segundos. */
export function retrasoEscalonado(indice: number): number {
  return Math.min(Math.max(indice, 0), ESCALONADO_PASOS - 1) * ESCALONADO;
}

const aparecidas = new Set<string>();

/**
 * Las entradas escalonadas solo se ven la primera vez que la lista aparece: volver a la vista,
 * filtrar o paginar no las repite. Devuelve true durante el primer montaje que pregunta por
 * `clave` y false en los siguientes.
 *
 *   const primera = usePrimeraAparicion('pedidos/tira');
 *   <div className={primera ? 'ob-escalonar' : undefined}>…</div>
 */
export function usePrimeraAparicion(clave: string): boolean {
  const [primera] = useState(() => !aparecidas.has(clave));
  useEffect(() => {
    aparecidas.add(clave);
  }, [clave]);
  return primera;
}

/** Si esta pantalla ya se había visto. Lo dice <TransicionVista>. */
export const ContextoVistaConocida = createContext(false);

/**
 * Lo mismo para una pantalla entera: al volver a ella, sus cifras y sus gráficas aparecen puestas en vez
 * de entrar otra vez.
 */
export const useVistaConocida = (): boolean => use(ContextoVistaConocida);

/* ---------------------------------------------------------------------------------------- */
/* Con movimiento o sin él: lo que eligió la persona aquí o, si no ha elegido, lo de su equipo */
/* ---------------------------------------------------------------------------------------- */

const ATRIBUTO = 'data-movimiento';

/**
 * Con menos movimiento, o con todo. Le gana a lo que diga el equipo en los dos sentidos: muchos
 * Windows de oficina traen las animaciones apagadas, y así se pueden encender solo aquí.
 */
export function fijarMovimientoReducido(reducido: boolean): void {
  const elegido = reducido ? 'reducido' : 'pleno';
  document.documentElement.setAttribute(ATRIBUTO, elegido);
  guardarPreferencia(CLAVES_PREFERENCIA.movimiento, elegido);
}

/** Recupera lo que se eligió la última vez. <ProveedorMovimiento> lo llama una vez al arrancar. */
export function restaurarMovimientoReducido(): void {
  const elegido = leerPreferencia(CLAVES_PREFERENCIA.movimiento);
  if (elegido === 'reducido' || elegido === 'pleno') {
    document.documentElement.setAttribute(ATRIBUTO, elegido);
  }
}

function suscribirMovimiento(avisar: () => void): () => void {
  const observador = new MutationObserver(avisar);
  observador.observe(document.documentElement, { attributes: true, attributeFilter: [ATRIBUTO] });
  const equipo = matchMedia('(prefers-reduced-motion: reduce)');
  equipo.addEventListener('change', avisar);
  return () => {
    observador.disconnect();
    equipo.removeEventListener('change', avisar);
  };
}

/** Si ahora mismo todo aparece sin recorridos. Sirve para el botón que lo cambia. */
export function useMovimientoReducido(): boolean {
  return useSyncExternalStore(suscribirMovimiento, motor.movimiento.reducido, () => false);
}
