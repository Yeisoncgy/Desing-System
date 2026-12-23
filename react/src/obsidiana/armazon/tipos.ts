import type { ReactNode } from 'react';
import type { ComponenteIcono } from '../iconos';

/*
 * Lo que una herramienta le dice al armazón: su marca, su navegación, sus contadores, su pie y sus
 * comandos. El armazón no sabe nada de pedidos ni de clientes.
 */

/** La marca de la barra lateral: completa y, plegada, solo el símbolo. */
export interface MarcaArmazon {
  /** Nombre de la herramienta: raíz de la miga y nombre accesible del enlace de la marca. */
  nombre: string;
  /** El logo con su nombre, unos 20 px de alto. */
  completa: ReactNode;
  /** Solo el símbolo, de 28 a 30 px. */
  simbolo: ReactNode;
  /** Adónde lleva la marca. Por defecto, '/'. */
  ruta?: string;
}

export interface DestinoNavegacion {
  /** '/' solo se enciende con la ruta exacta; las demás, también con lo que cuelga de ellas. */
  ruta: string;
  nombre: string;
  icono: ComponenteIcono;
  /** Otras palabras para encontrarlo en la paleta. */
  claves?: string;
}

export interface GrupoNavegacion {
  /** El título del grupo: «Operación». */
  nombre: string;
  destinos: readonly DestinoNavegacion[];
}

/** Cuántos hay pendientes en un destino. Con la barra plegada va debajo del icono. */
export interface ContadorNav {
  n: number;
  /** Qué se cuenta, en plural: «pedidos abiertos». */
  descripcion: string;
  /** En singular: «pedido abierto». */
  descripcionUno?: string;
}

/** Quién está usando la herramienta. Va en el pie de la barra lateral; plegada, queda su avatar. */
export interface PersonaArmazon {
  nombre: string;
  /** Su cargo o su equipo. */
  detalle?: string;
  /** El color con que sale en las demás pantallas, de 1 a 6. */
  tono?: 1 | 2 | 3 | 4 | 5 | 6;
}

/** Una nota en el pie de la barra lateral: «Corte de las 8:00». */
export interface EstadoPie {
  icono: ComponenteIcono;
  titulo: string;
  detalle?: string;
}

/** Algo que se hace desde el pie de la barra lateral: salir, reducir el movimiento. */
export interface AccionPie {
  id: string;
  etiqueta: string;
  icono: ComponenteIcono;
  alSeleccionar: () => void;
  /** Si es algo que se enciende y se apaga, si está encendido. */
  activa?: boolean;
}

/** Algo que se puede elegir en la paleta de comandos. */
export interface ElementoPaleta {
  id: string;
  titulo: string;
  subtitulo?: string;
  /** Más texto por el que se puede encontrar: un código, una ciudad, un sinónimo. */
  claves?: string;
  icono?: ComponenteIcono;
  /** O un SVG ya dibujado, si no es un icono del sistema. */
  iconoHtml?: string;
  /** Ruta a la que lleva. */
  ir?: string;
  /** O lo que hace, si no lleva a ninguna parte. */
  accion?: () => void;
  /** Su atajo, a la derecha: ['Ctrl', 'B']. */
  atajo?: readonly string[];
}

/**
 * Datos que se buscan desde la paleta: pedidos, clientes. Solo salen cuando hay algo escrito, como
 * mucho ocho por grupo. Pasa el mismo arreglo mientras no cambien los datos: sus textos se preparan
 * una vez por arreglo.
 */
export interface FuentePaleta {
  id: string;
  /** El título del grupo: «Pedidos». */
  grupo: string;
  elementos: readonly ElementoPaleta[];
  /** Ruta de la lista completa con esa búsqueda, para «Ver las 24 coincidencias en pedidos». */
  verTodos?: (busqueda: string) => string;
  /** Al revés: sale de primero mientras no se ha escrito nada, y después se quita. Lo que hay por atender. */
  sinEscribir?: boolean;
}
