/*
 * Obsidiana · motor.
 *
 * obsidiana.js es el mismo motor del catálogo, sin compilar: lo escribe
 * `node herramientas/empaquetar.mjs` y no se edita aquí. Se carga una sola vez, como efecto. Con
 * eso la luz que sigue al cursor ya funciona en todas las piezas, también en las que React agrega
 * después. Además mueve lo que no tiene sentido escribir dos veces: gráficas, tablero, cronograma,
 * árbol, divisor, procesos y asistente.
 *
 *   import { motor } from './motor';
 *   motor.copiar('PE-26014');
 */
import './obsidiana.js';
import type { MotorFilas } from './filas';

export type { CeldaPegable, Copia, MarcaCambio, MotorFilas, Salida } from './filas';

/** Dónde está la luz, qué lanzó algo: un elemento o un punto de la pantalla. */
export type Origen = Element | { x: number; y: number };

/** Sitio, forma y color de lo que lanzó algo. */
export interface SitioOrigen {
  rect: { left: number; top: number; width: number; height: number };
  radio: number;
  /** Color de su cara; vacío si no tiene. */
  cara?: string;
}

export interface DatosAviso {
  titulo: string;
  descripcion?: string;
  tono?: 'exito' | 'error' | 'alerta' | 'info' | 'cargando';
  duracion?: number;
  progreso?: number;
  cerrable?: boolean;
  accion?: { texto: string; hacer?: () => void };
  alCerrar?: () => void;
}

export interface ManejadorAviso {
  elemento: HTMLElement;
  actualizar(datos: Partial<DatosAviso>): void;
  cerrar(): void;
}

export interface AccionProceso {
  texto: string;
  hacer?: () => void;
}

export interface OpcionesProceso {
  titulo: string;
  /** El botón del que se desprende la cápsula. */
  desde?: Element | null;
  pasos?: readonly (string | { texto: string; detalle?: string })[];
  /** Con esta función la cápsula trae su botón de cancelar. */
  alCancelar?: () => void;
}

export interface ManejadorProceso {
  elemento: HTMLElement;
  /** Termina el paso actual, con lo que encontró, y pasa al siguiente. */
  avanzar(detalle?: string): void;
  /** Avance del trabajo (0 a 1) y su dato: valor(0.6, '29 de 48'). */
  valor(avance: number, texto?: string): void;
  listo(titulo?: string, accion?: AccionProceso): void;
  error(titulo?: string, accion?: AccionProceso): void;
  cerrar(): void;
}

/** El color de una serie: del 1 al 6; `neutra`, que es gris; o el nombre de un estado, que lleva siempre el suyo. */
export type ColorSerie =
  | number
  | 'neutra'
  | 'completado'
  | 'en-curso'
  | 'en-proceso'
  | 'pendiente'
  | 'vencido'
  | 'anulado';

export interface SerieGrafica {
  nombre: string;
  /** Un null deja el hueco: ese dato no se tiene. */
  valores: readonly (number | null)[];
  /** Cuánto de cada valor falta por pasar: esa parte va hueca. */
  previstos?: readonly number[];
  /** Por defecto, el que le toca por su puesto. */
  serie?: ColorSerie;
}

/** Datos de barras y líneas, tal como los lee el motor. Con una sola serie, `valores`; con varias, `series`. */
export interface DatosEjes {
  valores?: readonly (number | null)[];
  etiquetas?: readonly string[];
  /** Qué hay en el eje: «Semana». Encabeza la pista y la tabla. */
  eje?: string;
  nombre?: string;
  /** Cuánto de cada valor falta por pasar: esa parte va hueca. */
  previstos?: readonly number[];
  /** Cómo se llama lo hueco: «Por entregar». Por defecto, «Previsto». */
  previstoNombre?: string;
  /** La misma medida, antes: va detrás y apagada. */
  comparacion?: readonly (number | null)[] | null;
  comparacionNombre?: string;
  series?: readonly SerieGrafica[];
  /** Una raya con su nombre: la meta, el promedio. */
  referencia?: number | { valor: number; nombre: string };
  prefijo?: string;
  unidad?: string;
  apiladas?: boolean;
  horizontal?: boolean;
  /** Líneas: el nombre al final de cada una, sin leyenda. */
  directas?: boolean;
  /** La categoría de hoy, desde 0: lleva el guion. */
  hoy?: number | null;
  /** Enciende una categoría, o un tramo [desde, hasta], y apaga el resto. */
  resaltar?: number | readonly [number, number] | null;
  /** Escribe el valor encima de todas las barras o solo de la última. */
  dato?: 'todos' | 'ultimo';
  /** Fijan la escala, para comparar una gráfica con otra. */
  min?: number;
  max?: number;
  /** Margen izquierdo fijo, en píxeles: dos gráficas, una bajo otra, quedan en la misma vertical. */
  margen?: number;
  /** Lo que dice cuando no hay nada: «Sin entregas en enero». */
  sinDatos?: string;
}

export interface DatosCalor {
  nombre: string;
  unidad?: string;
  prefijo?: string;
  /** Qué hay en las columnas: «Semana». */
  eje?: string;
  filas: readonly string[];
  columnas: readonly string[];
  /** Una lista por fila. Un null va rayado: ese dato no se tiene. */
  valores: readonly (readonly (number | null)[])[];
  min?: number;
  max?: number;
  /** La celda de hoy: [fila, columna]. */
  hoy?: readonly [number, number] | null;
  /** El mismo de la gráfica de arriba, para que sus columnas caigan en la misma vertical. */
  margen?: number;
}

export interface DatosMeta {
  unidad?: string;
  prefijo?: string;
  /** Qué hay en las filas: «Ciudad». */
  eje?: string;
  /** Cómo se llama la raya. Por defecto, «Meta». */
  nombre?: string;
  /** Cómo se llama lo que va. Por defecto, «Va». */
  valorNombre?: string;
  /** Cómo se llama lo hueco. Por defecto, «Previsto». */
  previstoNombre?: string;
  /** `previsto` es la parte del valor que falta por pasar. */
  elementos: readonly { nombre: string; valor: number; meta: number; previsto?: number }[];
}

export interface DatosAnillo {
  unidad?: string;
  prefijo?: string;
  segmentos: readonly { valor: number; etiqueta: string; serie?: ColorSerie }[];
}

/** Lo que se tocó en una gráfica, con un clic o con Enter. */
export interface DatoTocado {
  /** Su puesto, desde 0. */
  i: number;
  etiqueta: string;
  /** null si se tocó la pila entera, o si la gráfica no tiene series. En el calor, el nombre de la fila. */
  serie: string | null;
  valor: number;
  /** La barra, el punto o la celda: de ahí puede salir lo que sigue. */
  elemento: Element;
}

/** De qué color va una tarea: una serie, de 1 a 6; «neutra»; o el estado en que está, con su color de siempre. */
export type TonoTarea =
  | number
  | 'neutra'
  | 'completado'
  | 'en-curso'
  | 'en-proceso'
  | 'pendiente'
  | 'vencido'
  | 'anulado';

export interface FilaCronograma {
  /** Con él llega en cada evento, y con `mudar` se convierte en lo que lleve el mismo id en otra vista. */
  id?: string;
  nombre: string;
  /** Junto al nombre, más apagado: el cliente. */
  detalle?: string | null;
  /** Iniciales de quien responde. */
  quien?: string;
  tonoQuien?: number;
  /** Días aaaa-mm-dd. */
  desde?: string;
  hasta?: string;
  /** De 0 a 1. Sin él, la barra dice cuántos días pide. */
  avance?: number | null;
  tono?: TonoTarea;
  /** El día que no se puede pasar: un rombo unido a la barra por un hilo. Si se pasa, van en rojo. */
  limite?: string | null;
  /** Algo que ocurre en un solo día: un rombo en vez de una barra. */
  hito?: string;
}

export interface DatosCronograma {
  desde: string;
  hasta: string;
  hoy?: string;
  /** Días sin trabajo, aaaa-mm-dd: van sombreados, como los fines de semana. */
  festivos?: readonly string[];
  /** Cómo se llama aquí la fecha límite: «Entrega al cliente». */
  nombreLimite?: string;
  filas: readonly FilaCronograma[];
}

/** Un indicador puesto en su sitio: se le pide al motor y se le devuelve para moverlo. */
export interface Indicador {
  cont: HTMLElement;
}

/** Algo que se puede hacer en esta pantalla: un botón de la cabecera o de la barra de lo elegido. */
export interface AccionDeAqui {
  id: string;
  titulo: string;
  /** El SVG del botón, ya dibujado; vacío si no lleva. */
  iconoHtml: string;
  /** Sus teclas: ['N']. */
  atajo?: string[];
  /** Pulsa el botón de verdad: así lo que nazca sale de su sitio. */
  alElegir: () => void;
}

/** Lo que se deja por atender en la campana. */
export interface CosaPendiente {
  titulo: string;
  detalle?: string;
  tono?: 'exito' | 'error' | 'alerta' | 'info';
  accion?: { texto: string; hacer: () => void };
}

/** Un trozo de lo que escribe el asistente: texto, una cita que enciende su prueba («#fila-nordika») o un nodo tal cual. */
export type TrozoAsistente = string | { texto: string; cita: string } | Node;
/** Lo que se escribe a la vista: un texto, una lista de trozos o lo que va llegando de un modelo. */
export type TextoAsistente = string | Iterable<TrozoAsistente> | AsyncIterable<TrozoAsistente>;

/** Lo que va haciendo el asistente, un paso a la vez. */
export interface ManejadorTrabajo {
  elemento: HTMLElement;
  /** Termina el paso actual, con lo que encontró, y pasa al siguiente. */
  avanzar(dato?: string): void;
  /** Los pliega en una línea: «Hizo 3 pasos en 4 s», o lo que se le diga. */
  listo(resumen?: string): void;
}

/** Corre algo que se puede detener: hasta que termine, el botón de la conversación dice «Detener». */
export type Mientras = (hacer: (senal: AbortSignal) => unknown) => Promise<unknown>;

/** Lo que está en marcha en una conversación. */
export interface MarchaAsistente {
  mientras: Mientras;
  /** `callado`: sin decirlo en voz alta. */
  detener(callado?: boolean): void;
  /** La de lo que está en marcha, si hay algo. */
  senal(): AbortSignal | undefined;
}

export interface Motor {
  version: string;
  /** `hoy`, aaaa-mm-dd: el día que marcan los calendarios, si no es el del equipo. */
  config: { paleta?: boolean; hoy?: string };
  movimiento: {
    reducido(): boolean;
    tiempo(token: string, respaldo?: number): number;
    /** Lo que cambia de sitio dentro de `cambio` se desliza hasta él en vez de saltar. */
    deslizar(elementos: readonly Element[], cambio: () => void): void;
    /** Una cara lisa va de un rectángulo a otro y cambia de forma y de color. */
    viajar(
      de: DOMRectReadOnly,
      a: DOMRectReadOnly,
      opciones?: { cara?: string; llega?: string; radio?: number; retraso?: number; duracion?: number },
    ): Promise<void>;
    /**
     * La misma cosa en otra vista: lo que tenga el mismo data-id se pliega hasta ser un guion, corre y se
     * abre en su forma nueva. `cambio` esconde una y muestra la otra sin esperar nada: con flushSync.
     */
    mudar(desde: Element, hacia: Element, cambio: () => void): Promise<void>;
    /** Una pieza recién puesta sale del botón que la creó. */
    llegar(pieza: Element, desde: Element): void;
    /** Mide un origen. Da null si no se ve. */
    origen(cosa: Origen | SitioOrigen): SitioOrigen | null;
    /**
     * La pieza toma el sitio del origen y crece hasta el suyo; si iba de vuelta, sigue desde donde se ve.
     * Con `curvo`, viaja en arco, como la cápsula de un proceso.
     */
    nacer(
      el: HTMLElement,
      origen: Origen | SitioOrigen,
      opciones?: { duracion?: number; curvo?: boolean },
    ): Promise<void>;
    /** La pieza vuelve al origen. Da false si la reabrieron a mitad de camino. */
    volver(el: HTMLElement, origen: Origen | SitioOrigen): Promise<boolean>;
    /** La pieza se vuelve lo que creó. Da null si eso no se ve, y entonces no hace nada. */
    convertirse(el: HTMLElement, destino: Element): Promise<boolean> | null;
    /** Deja la pieza quieta, como si no hubiera nacido de nada. */
    soltar(el: HTMLElement): void;
    /** Mira cuánto mide una pieza; lo que devuelve la lleva, ya cambiada, de ese tamaño al nuevo. */
    forma(el: HTMLElement): () => void;
    /** La hoja tapa o destapa la barra lateral mientras `cambiar` la pliega. */
    lateral(app: Element, plegar: boolean, cambiar: () => void): void;
    /** Si la lista de la barra lateral no cabe, deja a la vista el enlace donde se está. */
    asomar(): void;
    /** Deja la caja a esa altura, aunque lo de adentro todavía esté creciendo. Devuelve cómo parar. */
    llevarA(caja: Element, contenido: Element, altura: number): () => void;
    /** Milisegundos entre cuadros de este equipo en reposo. */
    ritmo(): Promise<number>;
    /** Cuadros que se pierden mientras corre `hacer`. */
    medir(
      hacer: () => Promise<unknown> | void,
      periodo?: number,
    ): Promise<{ cuadros: number; perdidos: number; peor: number; saltos: number[] }>;
  };
  /** Cambia un estado pasando por el guion: la forma vieja se aplasta y de ahí sale la nueva. */
  estado(el: HTMLElement, estado: string, texto: string): void;
  /** Lo que terminó o quedó por hacer se guarda en la campana. */
  bandeja: { dejar(cosa: CosaPendiente): () => void; cuantos(): number };
  /** Cuánto adorno caro lleva este equipo: lo mide el motor y se puede fijar. */
  efectos: { nivel(): 'plenos' | 'ligeros'; fijar(nivel: 'plenos' | 'ligeros' | 'auto'): void };
  /** Lo que mide y mueve las filas de una tabla; las filas las pone <TablaDatos>. */
  filas: MotorFilas;
  atajos: {
    /** Abre la lista de las teclas que responden en esta pantalla. */
    lista(): void;
    deAqui(): { titulo: string; elementos: AccionDeAqui[] }[];
  };
  /** La pieza que se desliza hasta lo elegido. `clase` es la suya y `activo` dice cuál es lo elegido. */
  indicador: {
    poner(caja: HTMLElement, clase: string, activo: () => Element | null, modo?: 'caja' | 'linea'): Indicador;
    colocar(indicador: Indicador, animar: boolean): void;
  };
  /** Si el menú de clic derecho lo pidió el ratón, o fue la tecla Menú o Mayús F10. */
  delRaton(e: MouseEvent): boolean;
  utilidades: {
    calcular(texto: string): number | null;
    leerNumero(texto: string): number | null;
    /** El número que alguien escribió, también si es una cuenta: «1200+300». Null si no se entiende: «12a5». */
    numeroEscrito(texto: string): number | null;
    /** Lo que asoma mientras se escribe una cuenta: «= 1.500». Null si no es una. */
    resultadoDe(texto: string): string | null;
    /** Redondea una medida a píxeles enteros del monitor. */
    pixel(v: number): number;
  };
  anunciar(texto: string): void;
  copiar(texto: string): Promise<void>;
  luz: { llevar(x: number, y: number): void; apagar(): void };
  recolocar(): void;
  /** Los hijos de una lista entran uno tras otro. */
  escalonar(lista: Element): void;
  iniciar(contexto?: Element): void;
  tema: {
    actual(): 'claro' | 'oscuro';
    /** `desde`: el conmutador que se tocó, para que cambie de una y no espere a la luz. */
    fijar(tema: 'claro' | 'oscuro', opciones?: { animar?: boolean; desde?: HTMLElement | null }): void;
    alternar(): void;
  };
  fecha: {
    leer(texto: string): string | null;
    rango(desde: string, hasta: string): string;
    /** Por qué no sirve lo escrito, dicho para arreglarlo: «Febrero llega hasta el 28». */
    motivo(texto: string, limites: { min?: string; max?: string }): string;
  };
  /** El control no cumple su regla de HTML. `step` no cuenta: es cuánto suma cada paso. */
  estaMal(control: Element): boolean;
  aviso: {
    (datos: DatosAviso): ManejadorAviso;
    /** Avisos y procesos suben por encima del pie de la capa abierta, o bajan si ya no estorban. */
    despejar(): void;
  };
  proceso(opciones: OpcionesProceso): ManejadorProceso;
  /** La cifra rueda hasta el valor nuevo; null es «—». `quieta`: la que llega no rueda al estrenarse. */
  cifra(elemento: HTMLElement, valor: number | null, opciones?: { quieta?: boolean }): void;
  graficas: {
    barras(el: HTMLElement, datos: DatosEjes): void;
    lineas(el: HTMLElement, datos: DatosEjes): void;
    sparkline(el: HTMLElement, datos: DatosEjes): void;
    anillo(el: HTMLElement, datos: DatosAnillo): void;
    calor(el: HTMLElement, datos: DatosCalor): void;
    meta(el: HTMLElement, datos: DatosMeta): void;
    reproducir(el: HTMLElement): void;
    /** La acuesta en su tabla o la levanta. Las dos veces avisa con «ob:tabla». */
    tabla(el: HTMLElement): void;
    /** Marca un punto como si el cursor estuviera encima. Con null, lo suelta. */
    senalar(el: HTMLElement, i: number | null): void;
  };
  cronograma: {
    /** `estrena`: es la primera vez, y las barras crecen desde su primer día. */
    (el: HTMLElement, datos: DatosCronograma, opciones?: { estrena?: boolean }): void;
    /** Con una tarea nueva: sale de `desde`, cae en su fila y las de abajo le hacen sitio. */
    recibir(el: HTMLElement, datos: DatosCronograma, opciones: { id: string; desde?: Element | null }): void;
    /** Cambia las fechas de una fila sin redibujar: su barra se corre hasta ellas. */
    fechar(el: HTMLElement, fila: number, fechas: Pick<FilaCronograma, 'desde' | 'hasta'>): void;
  };
  tablero: {
    /** `callado`: no emite ob:mover; quien la mueve ya lo sabe. */
    mover(el: HTMLElement, id: string, columna: string, puesto?: number, opciones?: { callado?: boolean }): void;
    /** Una ficha nueva sale de `desde` y cae en su columna; las demás le hacen sitio. */
    recibir(
      el: HTMLElement,
      ficha: HTMLElement,
      opciones: { columna: string; puesto?: number; desde?: Element | null },
    ): HTMLElement;
    actualizar(el: HTMLElement): void;
  };
  arbol: {
    actualizar(el: HTMLElement): void;
    abrir(el: HTMLElement, nodo: Element | string, abierto?: boolean): void;
  };
  division: {
    fijar(el: HTMLElement, parte: number): void;
    plegar(el: HTMLElement, plegar?: boolean): void;
  };
  asistente: {
    /** Escribe en un turno, palabra por palabra; `ritmo`, los milisegundos entre una y otra. Da false si lo detuvieron. */
    escribir(
      turno: HTMLElement,
      texto: TextoAsistente,
      opciones?: { ritmo?: number; senal?: AbortSignal },
    ): Promise<boolean>;
    trabajar(donde: HTMLElement, pasos: readonly string[], opciones?: { senal?: AbortSignal }): ManejadorTrabajo;
    /** La entrada de lo propuesto: se tacha lo de hoy y lo nuevo se hunde a su lado, uno tras otro. */
    proponer(valores: Iterable<Element>, opciones?: { retraso?: number }): void;
    /** Algo que la herramienta corre por su cuenta en la conversación donde está `el`. */
    mientras(el: Element, hacer: (senal: AbortSignal) => unknown): Promise<unknown> | undefined;
    /** Lo mismo que pulsar «Detener». */
    detener(el: Element): void;
    /** Lleva el foco a una petición. */
    permiso(el: HTMLElement): void;
    /** Lleva lo que está en marcha en un cuadro de escribir y avisa cuando cambia. Lo usa <Redactor>. */
    redactor(caja: HTMLElement, alCambiar: (enMarcha: boolean) => void): MarchaAsistente;
    /** La señal que detiene lo de esta conversación. El botón dice «Detener» hasta soltar(). Con `senal`, manda esa. */
    ocupar(el: Element, senal?: AbortSignal): { senal: AbortSignal; soltar(): void };
  };
}

declare global {
  interface Window {
    Obsidiana: Motor;
  }
}

export const motor: Motor = window.Obsidiana;

// La paleta de comandos del kit es la de React: el motor no debe abrir la suya con ⌘K.
motor.config.paleta = false;
