/*
 * Obsidiana · motor: lo que <TablaDatos> toma prestado (js/fuente/09-datos.js, Obsidiana.filas). Medir las filas, moverlas,
 * recorrerlas con la luz, guardarlas y copiarlas es lo mismo aquí que en el catálogo; React solo las pone.
 */

/** De dónde sale algo que viaja: su sitio y su color. */
export interface Salida {
  rect: { left: number; top: number; width: number; height: number };
  cara?: string;
}

/** En qué va un cambio: el guion lo cuenta debajo del valor. */
export type MarcaCambio = 'subiendo' | 'guardada' | 'fallo' | 'por-subir';

export interface CambioPorGuardar {
  /** Su nombre para una persona: «Cantidad de PE-26014». */
  que: string;
  /** Lo que decía, ya escrito. */
  antes: { valor: string };
  /** Lo guarda. Sin promesa, quedó de una vez; con una que falla o da `false`, vuelve lo de antes. */
  subir(): Promise<unknown> | null;
  /** `antes`: lo último que sí quedó guardado. */
  marcar(marca: MarcaCambio | null, antes: { valor: string }): void;
  /** Lo que hace Ctrl Z. */
  deshacer?: () => void;
}

/** Una celda para el portapapeles: su texto y, si es algo más, qué es. */
export interface CeldaPegable {
  texto: string;
  codigo?: boolean;
  /** aaaa-mm-dd. */
  fecha?: string | null;
  numero?: number | null;
}

/** Lo que se lleva Ctrl C: filas para Excel, o el texto de una sola celda. */
export type Copia =
  | { suelto: string }
  | {
      suelto?: undefined;
      titulos: readonly string[];
      filas: readonly (readonly CeldaPegable[])[];
      cuenta: number;
      alCopiar: () => void;
    };

/** `caja` es siempre .ob-tabla-desplazable. */
export interface MotorFilas {
  /** Escribe en la caja lo que cambia con su tamaño: si todo cabe, si hay barras, cuánto mide el encabezado. */
  medir(caja: HTMLElement): void;
  /** De cuál a cuál fila se ponen cuando son muchas. Devuelve el mismo `puesto` mientras alcance. */
  tramo(
    caja: HTMLElement,
    total: number,
    alto: number,
    puesto: readonly [number, number] | null,
  ): readonly [number, number];
  /** Mira dónde está cada fila; lo que devuelve las lleva, ya cambiadas, de donde estaban a donde quedaron. */
  mirar(caja: HTMLElement, estreno?: boolean): () => void;
  /** Un renglón de fichas que aparece en el encabezado se desenrolla. */
  desenrollar(renglon: HTMLElement): void;
  /** Le pone letrero a la celda que está recortada, y se lo quita a la que cabe. */
  recortada(e: PointerEvent): void;
  /** Elegir arrastrando por las casillas: se llama con el pointerdown. */
  arrastrar(
    e: PointerEvent,
    caja: HTMLElement,
    avisos: {
      alEmpezar(fila: HTMLElement): void;
      alPasar(fila: HTMLElement): void;
      alSoltar(fila: HTMLElement): void;
    },
  ): void;
  /** Mide de dónde sale algo, antes de que nada cambie. */
  salida(cosa: Element | Salida | null): Salida | null;
  /** Las filas nuevas ya están arriba: lo que las creó cae en ellas y se vuelve su luz. */
  aterrizar(nuevas: readonly HTMLElement[], salida: Salida | null, conVentana: boolean): void;
  /** El dato que se tocó viaja hasta su ficha, que ya está en su sitio. */
  llegarAFicha(ficha: Element | null, salida: Salida | null): void;
  /** La luz recorre `cuales`; el estado que cambie en ellas pasa por el guion cuando le llega. */
  recorrer(
    marco: HTMLElement,
    todas: readonly HTMLElement[],
    cuales: readonly HTMLElement[],
    alPasar?: ((fila: HTMLElement) => void) | null,
    desde?: Element | null,
  ): void;
  /** El guion pasa bajo una celda y se va: lo que dice acaba de quedar. */
  subrayar(celda: HTMLElement): void;
  /** Guarda un cambio y dice en qué va. `clave` es la cosa que cambia. */
  guardar(clave: string, cambio: CambioPorGuardar): void;
  /** Lo que se lee al detenerse en una celda que no se guardó o que espera la red. */
  pista(marca: MarcaCambio | null, antes: { valor: string }): string[];
  /** Cuántos cambios esperan la red. Cada vez que cambia se emite ob:por-subir en el documento. */
  porSubir(): number;
  /** Ctrl C sobre una tabla se lleva lo que diga `dar`. Con `ahora`, es donde se acaba de elegir. */
  copiable(marco: HTMLElement, dar: (foco: Element | null) => Copia | null, ahora?: boolean): void;
}
