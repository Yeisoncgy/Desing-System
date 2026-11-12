import type { Transition } from 'motion/react';
import { useEffect, useState, useSyncExternalStore } from 'react';

/*
 * Movimiento de Obsidiana para Motion. Espejo exacto de los tokens de movimiento de
 * tokens/tokens.css (--curva*, --t-*, --escala-*, --desplazamiento-*, --escalonado), en el
 * formato que Motion necesita: segundos y arreglos. La tabla de uso completa está en la cabecera
 * de css/movimiento.css; si cambias un valor aquí, cámbialo también en el token.
 *
 * Reglas: cada animación responde a una acción; las entradas frenan (CURVA), las salidas son más
 * rápidas (DURACION.salida) y más pequeñas; nada rebota; solo transform, opacity y trazos SVG.
 * Lo que se usa cientos de veces al día (paleta, hover de filas, teclas) no se anima.
 */

/** --curva · cubic-bezier(0.16, 1, 0.3, 1): entradas y casi todo; arranca rápido y frena. */
export const CURVA = [0.16, 1, 0.3, 1] as const;
/** --curva-suave · cubic-bezier(0.2, 0, 0, 1): salidas, cambios de color y de foco. */
export const CURVA_SUAVE = [0.2, 0, 0, 1] as const;
/** --curva-media · cubic-bezier(0.65, 0, 0.35, 1): lo que se mueve sin entrar ni salir; bucles. */
export const CURVA_MEDIA = [0.65, 0, 0.35, 1] as const;

/** Duraciones en segundos (los tokens --t-* están en milisegundos). */
export const DURACION = {
  /** --t-pulsar: respuesta al pulsar */
  pulsar: 0.1,
  /** --t-hover: hover y cambios de color */
  hover: 0.12,
  /** --t-salida: cualquier salida (menú, ventana, aviso) */
  salida: 0.12,
  /** --t-menu: menús, popovers y pistas */
  menu: 0.16,
  /** --t-foco: el anillo de foco se posa */
  foco: 0.16,
  /** --t-vista: cambio de vista completo (salida + entrada) y entrada de un bloque */
  vista: 0.22,
  /** --t-vista-salida: la vista saliente se funde */
  vistaSalida: 0.07,
  /** --t-vista-entrada: la vista entrante sube y aparece */
  vistaEntrada: 0.15,
  /** --t-estado: filo de luz, sombras de borde, estados que aparecen */
  estado: 0.24,
  /** --t-aviso */
  aviso: 0.24,
  /** --t-ventana: ventanas y diálogos */
  ventana: 0.26,
  /** --t-cajon: panel lateral */
  cajon: 0.26,
  /** --t-tema: fundido cruzado al cambiar de tema */
  tema: 0.26,
  /** --t-resorte: lo que tarda en asentarse el resorte de los indicadores */
  resorte: 0.32,
  /** --t-reducido: fundido que se conserva con movimiento reducido */
  reducido: 0.12,
  /** --t-cifra: rodillo de cifras (dato, no interfaz) */
  cifra: 0.6,
  /** --t-trazo */
  trazo: 0.7,
  /** --t-ruta */
  ruta: 0.9,
} as const;

/** Recorridos en píxeles: --desplazamiento-vista y --desplazamiento-corto. */
export const DESPLAZAMIENTO = { vista: 8, corto: 4 } as const;

/** Escalas: las salidas son más pequeñas que las entradas. */
export const ESCALA = {
  /** --escala-pulsar */
  pulsar: 0.97,
  /** --escala-flotante */
  flotante: 0.97,
  /** --escala-flotante-salida */
  flotanteSalida: 0.985,
  /** --escala-ventana */
  ventana: 0.98,
  /** --escala-ventana-salida */
  ventanaSalida: 0.99,
} as const;

/** --escalonado: separación entre elementos de una entrada escalonada, en segundos. */
export const ESCALONADO = 0.024;
/** --escalonado-pasos: del octavo elemento en adelante entran juntos. */
export const ESCALONADO_PASOS = 8;

/**
 * Indicadores que se deslizan (navegación, pestañas, control segmentado, tira de cifras).
 * Resorte con amortiguamiento crítico (48 ≈ 2·√560): llega a su sitio y no se pasa. Es el mismo
 * que --curva-resorte en CSS (muestreado en --t-resorte, 320 ms).
 */
export const RESORTE_INDICADOR: Transition = { type: 'spring', stiffness: 560, damping: 48 };

/** Entrada de una vista o de un bloque: fundido + DESPLAZAMIENTO.vista. */
export const TRANSICION_VISTA: Transition = { duration: DURACION.vistaEntrada, ease: CURVA };

/** Salida de una vista: solo fundido, antes y más rápido que la entrada. */
export const TRANSICION_VISTA_SALIDA: Transition = {
  duration: DURACION.vistaSalida,
  ease: CURVA_SUAVE,
};

/** Bloque que aparece dentro de una vista: fundido + DESPLAZAMIENTO.vista en 220 ms. */
export const TRANSICION_BLOQUE: Transition = { duration: DURACION.vista, ease: CURVA };

/** Ventana de detalle: escala ESCALA.ventana a 1 con fundido. */
export const TRANSICION_VENTANA: Transition = { duration: DURACION.ventana, ease: CURVA };

/** Menús y popovers: escala ESCALA.flotante a 1 desde su disparador. */
export const TRANSICION_MENU: Transition = { duration: DURACION.menu, ease: CURVA };

/** Cualquier salida: más rápida que su entrada. */
export const TRANSICION_SALIDA: Transition = { duration: DURACION.salida, ease: CURVA_SUAVE };

/**
 * Retraso de una entrada escalonada: 24 ms por elemento y 8 pasos como máximo (del octavo en
 * adelante entran juntos, a los 168 ms).
 */
export function retrasoEscalonado(indice: number): number {
  return Math.min(Math.max(indice, 0), ESCALONADO_PASOS - 1) * ESCALONADO;
}

const aparecidas = new Set<string>();

/**
 * Las entradas escalonadas solo se ven la primera vez que la lista aparece: volver a la vista,
 * filtrar o paginar no las repite. Devuelve true durante todo el primer montaje que pregunta por
 * `clave` en la sesión, y false en los montajes siguientes.
 *
 *   const primera = usePrimeraAparicion('pedidos/tira');
 *   <motion.div initial={primera ? { opacity: 0, y: DESPLAZAMIENTO.corto } : false} … />
 *   <li className={primera ? 'entrar-tarjeta' : undefined} style={{ animationDelay: … }} />
 */
export function usePrimeraAparicion(clave: string): boolean {
  const [primera] = useState(() => !aparecidas.has(clave));
  useEffect(() => {
    aparecidas.add(clave);
  }, [clave]);
  return primera;
}

/* ---------------------------------------------------------------------------------------- */
/* Movimiento reducido: preferencia del sistema o interruptor propio de la herramienta        */
/* ---------------------------------------------------------------------------------------- */

const ATRIBUTO_MOVIMIENTO = 'data-movimiento';
const CLAVE_MOVIMIENTO = 'obsidiana-movimiento';

/** ¿Está activo el interruptor propio (data-movimiento="reducido" en <html>)? */
export function movimientoReducidoManual(): boolean {
  return document.documentElement.getAttribute(ATRIBUTO_MOVIMIENTO) === 'reducido';
}

/**
 * Activa o desactiva el movimiento reducido de la herramienta, además del que pida el sistema.
 * Pone data-movimiento="reducido" en <html> (las reglas de estilos/base.css quitan recorridos,
 * escalas y bucles) y lo recuerda. Motion lo sigue a través de <ProveedorMovimiento>.
 */
export function fijarMovimientoReducido(reducido: boolean): void {
  if (reducido) document.documentElement.setAttribute(ATRIBUTO_MOVIMIENTO, 'reducido');
  else document.documentElement.removeAttribute(ATRIBUTO_MOVIMIENTO);
  try {
    window.localStorage.setItem(CLAVE_MOVIMIENTO, reducido ? 'reducido' : 'normal');
  } catch {
    // Sin almacenamiento: la preferencia vive solo en esta sesión.
  }
}

/** Recupera la preferencia guardada. <ProveedorMovimiento> lo llama una vez al arrancar. */
export function restaurarMovimientoReducido(): void {
  try {
    if (window.localStorage.getItem(CLAVE_MOVIMIENTO) === 'reducido') {
      document.documentElement.setAttribute(ATRIBUTO_MOVIMIENTO, 'reducido');
    }
  } catch {
    // Sin almacenamiento: se queda con la preferencia del sistema.
  }
}

function suscribirMovimiento(avisar: () => void): () => void {
  const observador = new MutationObserver(avisar);
  observador.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [ATRIBUTO_MOVIMIENTO],
  });
  return () => observador.disconnect();
}

/** El interruptor propio como estado de React (se actualiza al cambiar el atributo). */
export function useMovimientoReducidoManual(): boolean {
  return useSyncExternalStore(suscribirMovimiento, movimientoReducidoManual, () => false);
}
