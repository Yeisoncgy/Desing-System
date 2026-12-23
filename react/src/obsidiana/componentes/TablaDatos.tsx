import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { IconoFiltro, IconoFlechaArriba, IconoOcultar } from '../iconos';
import { AlCambiar } from '../lib/alCambiar';
import { cn } from '../lib/cn';
import { useControlado, useUltimo } from '../lib/controlado';
import { diaISO, formatearNumero } from '../lib/formato';
import { ultimoGesto } from '../lib/nacer';
import { type CeldaPegable, type Copia, motor, type Salida } from '../motor';
import { Casilla } from '../ui/casilla';
import {
  MenuContextual,
  MenuContextualContenido,
  MenuContextualZona,
  MenuElemento,
  MenuSeparador,
} from '../ui/menu';
import { Esqueleto } from '../ui/progreso';
import { Selector } from '../ui/selector';
import { buscarOpcion, FichasFiltros, type FiltrosTabla, soloEsa } from './BarraFiltros';
import { NumeroVivo } from './Cifra';
import { ESTADOS, Estado, type EstadoSistema } from './Estado';
import { EstadoVacio } from './EstadoVacio';
import { Lote } from './Lote';
import { Paginacion } from './Paginacion';
import {
  ListaCelda,
  type MarcaCelda,
  type OpcionCelda,
  type SalidaCelda,
  type ValorEditado,
} from './TablaEdicion';
import { type AccionesFila, alineacionDe, escribir, estaVacio, Fila, type Sitio } from './TablaFila';

/*
 * Tabla de datos. Se ordena, se elige, se suma, se copia a Excel, se filtra desde un dato y se edita en la
 * misma celda; todo también con el teclado. Con más de 200 filas a la vista solo pone las que se ven.
 *
 *   const COLUMNAS: ColumnaTabla<Pedido>[] = [
 *     { id: 'id', encabezado: 'Pedido', valor: (p) => p.id, tipo: 'codigo', ancho: 92 },
 *     { id: 'cliente', encabezado: 'Cliente', valor: (p) => p.cliente, ancho: 128 },
 *     { id: 'estado', encabezado: 'Estado', valor: (p) => ESTADOS[p.estado], ancho: 118,
 *       celda: (p) => <Estado estado={p.estado} />, editable: 'estado' },
 *     { id: 'cantidad', encabezado: 'Cantidad', valor: (p) => p.cantidad, tipo: 'numero', ancho: 89,
 *       editable: 'numero', suma: 'u' },                       // su total va debajo y sigue a lo elegido
 *     { id: 'responsable', encabezado: 'Responsable', valor: (p) => p.responsable, ancho: 121,
 *       editable: 'lista', opciones: ['Ana Navarro', 'Bruno Salas'] },
 *     { id: 'fecha', encabezado: 'Entrega', valor: (p) => p.entrega, ancho: 103, tono: 'secundario',
 *       celda: (p) => p.entrega && fechaCorta(p.entrega) },
 *   ];
 *
 *   const tabla = useRef<ControlTabla>(null);
 *   const filtros = { categorias: CATEGORIAS, seleccion, onSeleccion: setSeleccion };
 *
 *   <Pagina llena>
 *     <EncabezadoPagina titulo="Pedidos" contexto="Diciembre de 2026" acciones={<BotonFiltros {...filtros} />} />
 *     <Pila>
 *       <TablaDatos
 *         ref={tabla}
 *         etiqueta="Pedidos"
 *         nombrePlural="pedidos"
 *         filas={visibles}
 *         total={pedidos.length}                               // «3 de 48»
 *         columnas={COLUMNAS}
 *         idFila={(p) => p.id}
 *         sinSuma={(p) => p.estado === 'anulado'}              // se ve tachado y no cuenta
 *         ordenInicial={[{ id: 'estado', desc: false }]}
 *         filtros={filtros}                                    // las fichas, y «Solo Altamira» en el clic derecho
 *         recordar="pedidos"                                   // al volver a la pantalla sigue donde iba
 *         pie={false}
 *         onAbrirFila={(pedido, origen) => abrir(pedido, origen)}   // <Ventana origen={origen}>: nace de la fila
 *         onEditar={async ({ id, columna, valor }) => {
 *           await guardar(id, columna, valor);                 // la celda cuenta en qué va
 *           cambiar([id], { [columna]: valor });               // y tus datos cambian cuando se cumplió, no antes
 *         }}
 *         menuFila={(p, origen) => <MenuElemento onSelect={() => abrir(p, origen)}>Abrir</MenuElemento>}
 *         lote={({ ids, onda, soltar }) => (
 *           <Boton variante="fantasma" tamano="sm" onClick={() => {
 *             onda(() => cambiar(ids, { estado: 'completado' }));   // cada estado cambia cuando le llega la luz
 *             soltar();
 *           }}>
 *             <IconoCheck /> Completar
 *           </Boton>
 *         )}
 *       />
 *     </Pila>
 *   </Pagina>
 *
 * Lo que se crea cae en su sitio, y la ventana que lo creó se convierte en su fila:
 *
 *   tabla.current?.recibir(() => { setPedidos([nuevo, ...pedidos]); setCreando(false); });
 *   <DialogoContenido cerrarHacia={() => tabla.current?.recibida()}>…</DialogoContenido>
 *
 * Al guardar, la celda dice en qué va: el guion parpadea mientras sube, se estira al quedar y se parte en
 * rojo si la promesa falla o da `false`; ahí vuelve lo de antes, con un aviso para reintentar. Sin red lo
 * escrito se queda y sube al volver (`usePorSubir()` dice cuántos faltan). Ctrl Z lo deshace.
 *
 * El orden, la página, el tamaño y lo elegido los lleva la tabla; si además le pasas su valor y su `on…`, los
 * llevas tú. Cambiar un dato no mueve su fila: el orden se rehace cuando se pide otro, o cuando entran o
 * salen filas. Para que tampoco la saque del filtro, está `useFiltradas`. Mientras se escribe en un campo las filas cambian sin viajar. Las columnas van fuera del
 * componente o en un useMemo.
 *
 * Teclado, en una fila: flechas, Inicio, Fin, RePág y AvPág la cambian (con Mayús se van eligiendo), Espacio
 * la elige, Ctrl A las elige todas, Ctrl C las copia, Enter la abre, Escape suelta lo elegido, → entra a su
 * primera celda editable y F2 la edita. En una celda: Enter, F2 o escribir la editan, Suprimir la vacía, ← y →
 * recorren las editables y Escape vuelve a la fila. Con el ratón: arrastrar por las casillas o Mayús y clic
 * elige un tramo; Ctrl y clic suma una fila.
 */

export type AlineacionColumna = 'izquierda' | 'derecha' | 'centro';

export interface ColumnaTabla<T> {
  /** Si se llama igual que una categoría de `filtros`, sus datos se pueden volver filtro. */
  id: string;
  encabezado: string;
  /** El dato. Con él se ordena, se suma y se copia; si no hay `celda`, es lo que se escribe. */
  valor: (fila: T) => unknown;
  /** Cómo se ve. Sin nada que decir (null, «—») sale la raya de vacío. */
  celda?: (fila: T) => ReactNode;
  /** Los números van a la derecha sin decirlo. */
  alineacion?: AlineacionColumna;
  /** Ancho inicial en píxeles. */
  ancho?: number;
  anchoMinimo?: number;
  ordenable?: boolean;
  tipo?: 'texto' | 'numero' | 'codigo';
  /** Las columnas de apoyo retroceden: secundario o tenue. */
  tono?: 'principal' | 'secundario' | 'tenue';
  /** Letra de código. Lo mismo que `tipo: 'codigo'`, para una columna que se ordena de otra forma. */
  codigo?: boolean;
  /** Lo que se lee al detenerse encima. Sin él, el dato completo si quedó recortado. */
  titulo?: (fila: T) => string | null | undefined;
  /** Se edita en la misma celda, con doble clic, Enter o empezando a escribir. */
  editable?: 'texto' | 'numero' | 'lista' | 'estado';
  /** Las opciones de una lista. En `estado`, por defecto, los seis del sistema; la columna se ordena como ellas. */
  opciones?: readonly (string | OpcionCelda)[];
  /** Pone su total en el renglón de abajo. Es la unidad de la suma, «USD» o «u»: sale en la barra de lo elegido. */
  suma?: string;
  /** Los decimales del total. Sin esto, los que traigan los números de la columna, hasta dos. */
  decimales?: number;
}

export interface OrdenTabla {
  id: string;
  desc: boolean;
}

/** `ajustada`: las que quepan en el alto que tenga la tabla. */
export type TamanoPagina = number | 'todas' | 'ajustada';

export interface EdicionTabla<T> {
  fila: T;
  id: string;
  /** El id de la columna. */
  columna: string;
  antes: unknown;
  /** Un número en las columnas de número, el valor de la opción en las listas y, si no, el texto. */
  valor: ValorEditado;
}

export interface SeleccionTabla {
  /** Lo elegido, también lo que está en otras páginas. */
  ids: readonly string[];
  soltar: () => void;
  /**
   * Aplica algo a lo elegido: la luz sale de una fila y recorre las demás. `cambio` corre una vez, con todos
   * los ids; el <Estado> de cada fila se ve cambiar cuando le llega. Enseña hasta dónde llegó la acción.
   */
  onda: (cambio: (ids: readonly string[]) => void) => void;
}

/** Lo que se le puede pedir a la tabla con un `ref`. */
export interface ControlTabla {
  /**
   * Algo nuevo entra: cae arriba, y lo que lo creó se convierte en su fila. `agregar` lo pone en tus datos en
   * ese momento y, si hay una ventana, la cierra. `desde` es la ventana o el botón; por defecto, lo que se
   * acaba de pulsar.
   */
  recibir: (agregar: () => void, opciones?: { desde?: Element | null }) => void;
  /** La última fila que entró. Para `cerrarHacia`, en la ventana que la crea. */
  recibida: () => HTMLElement | null;
  /** Lo mismo que en `lote`, sobre las filas que digas. `desde`: de cuál sale la luz. */
  onda: (ids: readonly string[], cambio: (ids: readonly string[]) => void, desde?: Element | null) => void;
  /** El guion pasa bajo esas celdas: cambiaron desde otra parte, por ejemplo la ventana de detalle. */
  subrayar: (id: string, columnas: readonly string[]) => void;
  /**
   * Deja en una categoría de `filtros` solo ese valor o, con `menos`, todos menos ese. Lo que se tocó
   * (`desde`: un elemento, o su sitio y su color) viaja hasta volverse la ficha.
   */
  filtrar: (categoria: string, valor: string, opciones?: { desde?: Element | Salida | null; menos?: boolean }) => void;
}

export interface PropsTablaDatos<T> {
  ref?: Ref<ControlTabla>;
  /** Con «clientes», la fila de Altamira es «clientes-altamira»: así la puede señalar una <Cita>. */
  id?: string;
  filas: readonly T[];
  /**
   * Cuántas son sin filtrar: el pie dice «3 de 48». Con él, además, la tabla sabe si lo que cambió fue el
   * filtro, y vuelve arriba, o si entró o salió una fila, y se queda donde iba.
   */
  total?: number;
  columnas: readonly ColumnaTabla<T>[];
  idFila: (fila: T) => string;
  /** Nombre accesible de la tabla. */
  etiqueta: string;
  /** La que está abierta al lado. */
  seleccionada?: string | null;
  /** Clic o Enter sobre una fila. `origen` es la fila: con él, la ventana nace de ella. */
  onAbrirFila?: (fila: T, origen: HTMLElement) => void;
  /** Las que se ven pero no cuentan en los totales: sus cifras van tachadas. */
  sinSuma?: (fila: T) => boolean;

  orden?: OrdenTabla[];
  ordenInicial?: OrdenTabla[];
  onOrden?: (orden: OrdenTabla[]) => void;
  /** Las filas ya llegan ordenadas: la tabla solo marca la columna y avisa. */
  ordenExterno?: boolean;

  /** Desde 0. */
  pagina?: number;
  onPagina?: (pagina: number) => void;
  tamanoPagina?: TamanoPagina;
  onTamanoPagina?: (tamano: TamanoPagina) => void;
  tamanosPagina?: readonly TamanoPagina[];

  /** Pone las casillas. Con `lote` ya vienen. */
  elegible?: boolean;
  elegidas?: readonly string[];
  onElegidas?: (ids: string[]) => void;
  /** Los botones de la barra que aparece al elegir. */
  lote?: (seleccion: SeleccionTabla) => ReactNode;
  /**
   * Los filtros de la pantalla, los mismos de <BotonFiltros>. Sus fichas van en el encabezado, y el clic
   * derecho sobre un dato ofrece «Solo Altamira» y «Todos menos Altamira».
   */
  filtros?: FiltrosTabla;
  /** Los elementos del menú de clic derecho. `columna` es la de la celda que se tocó. */
  menuFila?: (fila: T, origen: HTMLElement, columna: string | null) => ReactNode;

  /**
   * Alguien cambió una celda. Devuelve la promesa de guardarla y cambia tus filas cuando se cumpla. Si falla o
   * da `false`, la celda vuelve a decir lo de antes.
   */
  onEditar?: (edicion: EdicionTabla<T>) => unknown;

  /**
   * Filas que creó otra persona: esperan en un botón bajo el encabezado, para no mover lo que se está
   * leyendo. `onMostrar` las pone en tus datos.
   */
  llegaron?: { cuantas: number; onMostrar: () => void };

  cargando?: boolean;
  /** Qué se ve cuando no hay filas. */
  vacio?: ReactNode;
  /** Una <BarraFiltros> como cabecera de la misma tarjeta. */
  barra?: ReactNode;
  /** Alto máximo de la parte que se desliza, en CSS. */
  altoMaximo?: string;
  /** Lo que se cuenta: «pedidos». */
  nombrePlural?: string;
  densidad?: 'normal' | 'compacta' | 'amplia';
  /** Lo que separa las columnas, en CSS. Si son muchas: `var(--esp-2-5)`. */
  aire?: string;
  /** La primera columna se queda quieta al deslizar de lado. */
  primeraFija?: boolean;
  /** Las columnas cambian de ancho; doble clic en la junta ajusta al contenido. */
  redimensionable?: boolean;
  /**
   * Un nombre para recordarla: al volver a la pantalla sigue donde iba, con su orden, lo elegido y la última
   * que se abrió. Dura lo que la página.
   */
  recordar?: string;
  /** Al abrir, las filas ya están puestas en vez de entrar en cadena: para una tabla que acompaña a otra cosa. */
  quieta?: boolean;
  /** Algo más en el pie, después del conteo. Con `false` no hay pie y se ven todas las filas. */
  pie?: ReactNode;
  className?: string;
}

/** Hasta aquí van todas en el documento, y Ctrl F las encuentra. Con más, solo las que se ven. */
const TOPE_FILAS = 200;
/** Mientras no se pueda medir. */
const ALTO_FILA = 46;
const ANCHO_CASILLA = 46;
/** Con qué puede empezar un número o una cuenta. */
const DE_NUMERO = /[\d.,=(+-]/;
/** Esa columna no tiene id: así se llama su ancho entre los demás. */
const CASILLAS = '';
const ANCHO_COLUMNA = 160;
const ANCHO_MINIMO = 64;
const ANCHO_MAXIMO = 480;
/** Por debajo de esto la tabla se desliza en vez de encoger la página. */
const MINIMO_AJUSTADA = 6;
const TAMANOS: readonly TamanoPagina[] = [25, 50, 100, 'todas'];
const SIN_ORDEN: OrdenTabla[] = [];
const NINGUNA: readonly string[] = [];
const SIN_MARCAS: ReadonlyMap<string, ReadonlyMap<string, MarcaCelda>> = new Map();

const limitar = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function opcionesDe<T>(columna: ColumnaTabla<T>): OpcionCelda[] {
  const deEstado = columna.editable === 'estado';
  const dadas = columna.opciones ?? (deEstado ? Object.keys(ESTADOS) : []);
  return dadas.map((o) => {
    const valor = typeof o === 'string' ? o : o.valor;
    const conocido = deEstado && valor in ESTADOS ? (valor as EstadoSistema) : null;
    const etiqueta = typeof o === 'string' ? (conocido ? ESTADOS[conocido] : o) : o.etiqueta;
    const contenido =
      (typeof o === 'string' ? undefined : o.contenido) ??
      (conocido ? <Estado estado={conocido}>{etiqueta}</Estado> : undefined);
    return { valor, etiqueta, contenido };
  });
}

/* --- El orden de las filas ------------------------------------------------------------------------------ */

const COTEJO = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
const comparar = (a: unknown, b: unknown): number => {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return COTEJO.compare(String(a), String(b));
};

/** Los ids en el orden que pide una columna. Lo vacío va al final, suba o baje. */
function ordenar<T>(
  porId: ReadonlyMap<string, T>,
  columna: ColumnaTabla<T> | undefined,
  desc: boolean,
): readonly string[] {
  const ids = [...porId.keys()];
  if (!columna) return ids;
  // Un estado no va por abecedario sino como sus opciones: de lo más urgente a lo cerrado
  const puestos =
    columna.editable === 'estado'
      ? new Map(opcionesDe(columna).flatMap((o, i) => [[o.valor, i] as const, [o.etiqueta, i] as const]))
      : null;
  // Con qué se compara cada una se calcula una vez, no en cada comparación
  const claves = [...porId.values()].map((fila) => {
    const v = columna.valor(fila);
    return estaVacio(v) ? null : (puestos?.get(String(v)) ?? v);
  });
  const signo = desc ? -1 : 1;
  return claves
    .map((_, i) => i)
    .sort((a, b) => {
      const [x, y] = [claves[a], claves[b]];
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      return signo * comparar(x, y);
    })
    .map((i) => ids[i] as string);
}

/** Cómo quedaron acomodadas las filas. */
interface Acomodo {
  /** Qué columna las ordena y hacia dónde; vacío si van como llegan. */
  por: string;
  ids: readonly string[];
  /** Cuántas son sin filtrar, si se sabe. */
  total: number | undefined;
  /** Las nuevas cayeron arriba: se quedan ahí hasta que se pida otra cosa. */
  recibio: boolean;
  /** Cuenta las veces que lo que se ve es otra cosa: otro orden, otro filtro. Ahí se vuelve arriba. */
  vez: number;
}

/**
 * El acomodo que sigue. Es el mismo objeto si nada cambió de puesto. Cambiar un dato no mueve su fila: el orden solo se
 * rehace cuando se pide otro, o cuando entran o salen filas.
 */
function acomodar<T>(
  antes: Acomodo,
  porId: ReadonlyMap<string, T>,
  columna: ColumnaTabla<T> | undefined,
  desc: boolean,
  total: number | undefined,
  recibe: boolean,
): Acomodo {
  const por = columna ? `${columna.id} ${desc}` : '';
  const mismoOrden = por === antes.por;
  const siguen = antes.ids.length === porId.size && antes.ids.every((id) => porId.has(id));
  let ids = antes.ids;
  let recibio = antes.recibio && mismoOrden;
  if (!siguen && recibe) {
    const estaban = new Set(antes.ids);
    ids = [...[...porId.keys()].filter((id) => !estaban.has(id)), ...antes.ids.filter((id) => porId.has(id))];
    recibio = true;
  } else if (!siguen || !mismoOrden || !(por || recibio)) {
    ids = ordenar(porId, columna, desc);
    recibio = false;
    if (ids.length === antes.ids.length && ids.every((id, i) => id === antes.ids[i])) ids = antes.ids;
  }
  if (ids === antes.ids && mismoOrden && total === antes.total) return antes;
  // Una fila que entra o sale no es un filtro. Si no se sabe cuántas eran, se supone por cuántas cambiaron
  const otroFiltro =
    ids !== antes.ids &&
    (total === undefined ? Math.abs(ids.length - antes.ids.length) !== 1 && !siguen : total === antes.total && !siguen);
  return { por, ids, total, recibio, vez: antes.vez + (otroFiltro || recibe || !mismoOrden ? 1 : 0) };
}
const SIN_ACOMODO: Acomodo = { por: '', ids: NINGUNA, total: undefined, recibio: false, vez: 0 };

/* --- Lo que recuerda entre visitas ------------------------------------------------------------------------ */

interface Memoria {
  arriba: number;
  orden: OrdenTabla[];
  elegidas: readonly string[];
  ultima: string | null;
}
const memorias = new Map<string, Memoria>();

/* --- Ayudas -------------------------------------------------------------------------------------------------- */

const esPromesa = (x: unknown): x is Promise<unknown> =>
  typeof (x as { then?: unknown } | null | undefined)?.then === 'function';

const mismaCelda = (s: Sitio | null | undefined, fila: string, columna: string) =>
  s?.fila === fila && s.columna === columna;

const altoDeFila = (caja: HTMLElement): number =>
  caja.querySelector('tr[data-fila]')?.getBoundingClientRect().height ||
  Number.parseFloat(getComputedStyle(caja.querySelector('table') ?? caja).getPropertyValue('--alto-fila')) ||
  ALTO_FILA;

/** Hay alguien escribiendo en un campo: las filas cambian sin viajar, que distrae. */
const escribiendo = () =>
  document.activeElement?.matches(
    'input:not([type="checkbox"], [type="radio"], [type="range"]), textarea, [contenteditable="true"]',
  ) ?? false;

/** Un dato para el portapapeles, con lo que es: Excel recibe un número como número y una fecha como fecha. */
function paraPegar(valor: unknown, codigo: boolean | undefined): CeldaPegable {
  const texto = escribir(valor);
  if (typeof valor === 'number') return { texto, numero: Number.isNaN(valor) ? null : valor };
  if (valor instanceof Date) return { texto, fecha: diaISO(valor) };
  return { texto, codigo, fecha: /^\d{4}-\d{2}-\d{2}$/.test(texto) ? texto : null };
}

export function TablaDatos<T>({
  ref,
  id: idTabla,
  filas,
  total,
  columnas,
  idFila,
  etiqueta,
  seleccionada,
  onAbrirFila,
  sinSuma,
  orden,
  ordenInicial = SIN_ORDEN,
  onOrden,
  ordenExterno = false,
  pagina,
  onPagina,
  tamanoPagina,
  onTamanoPagina,
  tamanosPagina = TAMANOS,
  lote,
  elegidas,
  onElegidas,
  elegible = Boolean(lote || elegidas || onElegidas),
  filtros,
  menuFila,
  onEditar,
  llegaron,
  cargando = false,
  vacio,
  barra,
  altoMaximo,
  nombrePlural = 'filas',
  densidad = 'normal',
  aire,
  primeraFija = true,
  redimensionable = true,
  recordar,
  quieta,
  pie,
  className,
}: PropsTablaDatos<T>) {
  const propia = useId();
  const marco = useRef<HTMLDivElement>(null);
  const desplazable = useRef<HTMLDivElement>(null);
  const cuerpo = useRef<HTMLTableSectionElement>(null);
  const renglonFiltros = useRef<HTMLTableRowElement>(null);
  const [recuerdo] = useState(() => (recordar === undefined ? undefined : memorias.get(recordar)));

  const [ordenActual, fijarOrden] = useControlado(orden, recuerdo?.orden ?? ordenInicial, onOrden);
  const [paginaPedida, fijarPagina] = useControlado(pagina, 0, onPagina);
  const [tamano, fijarTamano] = useControlado(tamanoPagina, tamanosPagina[0] ?? 25, onTamanoPagina);
  const [ids, fijarElegidas] = useControlado<readonly string[]>(elegidas, recuerdo?.elegidas ?? NINGUNA, (nuevas) =>
    onElegidas?.([...nuevas]),
  );
  /** Cuántas filas caben a lo alto, para la página ajustada. */
  const [caben, setCaben] = useState(0);
  const [anchos, setAnchos] = useState<Readonly<Record<string, number>>>({});
  const [arrastrada, setArrastrada] = useState<string | null>(null);
  const [foco, setFoco] = useState<string | null>(recuerdo?.ultima ?? null);
  /** La última que se abrió: al volver se sabe cuál era. */
  const [ultima, setUltima] = useState(recuerdo?.ultima ?? null);
  const [edicion, setEdicion] = useState<(Sitio & { letra?: string }) | null>(null);
  /** `vez` la hace nueva cada vez que se abre, también si la anterior todavía se está yendo. */
  const [lista, setLista] = useState<(Sitio & { celda: HTMLElement; abierta: boolean; vez: number }) | null>(null);
  /** En qué va lo que se escribió, por fila y por columna. */
  const [marcas, setMarcas] = useState(SIN_MARCAS);
  const [menu, setMenu] = useState<{ fila: HTMLElement; celda: HTMLElement | null } | null>(null);
  const [imprimiendo, setImprimiendo] = useState(false);

  /* --- Orden y página -------------------------------------------------------------------------------------- */

  const porId = useMemo(() => new Map(filas.map((f) => [idFila(f), f])), [filas]);
  const pedido = ordenExterno ? undefined : ordenActual[0];
  const columnaOrden = columnas.find((c) => c.id === pedido?.id);
  const desc = pedido?.desc ?? false;
  const [recibe, setRecibe] = useState(false);
  const [previo, setAcomodo] = useState(() => ({
    ...acomodar(SIN_ACOMODO, porId, columnaOrden, desc, total, false),
    vez: 0,
  }));
  const acomodo = useMemo(
    () => acomodar(previo, porId, columnaOrden, desc, total, recibe),
    [previo, porId, columnaOrden, desc, total, recibe],
  );
  if (acomodo !== previo) setAcomodo(acomodo);

  const cuantas = acomodo.ids.length;
  const sinPaginar = pie === false || tamano === 'todas' || imprimiendo;
  const porPagina = sinPaginar
    ? Math.max(cuantas, 1)
    : tamano === 'ajustada'
      ? caben || MINIMO_AJUSTADA * 2
      : tamano;
  const totalPaginas = Math.max(1, Math.ceil(cuantas / porPagina));
  // Con otro orden u otro filtro se empieza por la primera página
  const [vezPagina, setVezPagina] = useState(0);
  const paginaActual = vezPagina === acomodo.vez ? limitar(paginaPedida, 0, totalPaginas - 1) : 0;
  useEffect(() => {
    if (vezPagina === acomodo.vez) return;
    setVezPagina(acomodo.vez);
    fijarPagina(0);
  }, [acomodo.vez]);
  const idsPagina = useMemo(
    () =>
      cuantas <= porPagina
        ? acomodo.ids
        : acomodo.ids.slice(paginaActual * porPagina, (paginaActual + 1) * porPagina),
    [acomodo.ids, cuantas, paginaActual, porPagina],
  );

  const alternarOrden = (id: string) => {
    const va = ordenActual[0]?.id === id ? ordenActual[0] : undefined;
    // Ascendente, descendente y como venían
    fijarOrden(va?.desc ? SIN_ORDEN : [{ id, desc: Boolean(va) }]);
  };

  /* --- Qué filas están puestas -------------------------------------------------------------------------------- */

  const virtual = !cargando && !imprimiendo && idsPagina.length > TOPE_FILAS;
  const [ventana, setVentana] = useState({ vez: 0, desde: 0, hasta: 40, alto: ALTO_FILA });
  if (ventana.vez !== acomodo.vez) {
    setVentana({ ...ventana, vez: acomodo.vez, desde: 0, hasta: Math.max(40, ventana.hasta - ventana.desde) });
  }
  const desde = virtual ? Math.min(ventana.desde, idsPagina.length) : 0;
  const hasta = virtual ? Math.min(ventana.hasta, idsPagina.length) : idsPagina.length;
  const iFoco = foco === null ? -1 : idsPagina.indexOf(foco);
  const conTab = iFoco < 0 ? idsPagina[desde] : foco;

  function filasPintadas(): HTMLElement[] {
    return [...(cuerpo.current?.querySelectorAll<HTMLElement>(':scope > tr[data-fila]') ?? [])];
  }
  const filaPintada = (id: string) => filasPintadas().find((tr) => tr.dataset.id === id);
  const celdaDe = ({ fila, columna }: Sitio) =>
    filaPintada(fila)?.querySelector<HTMLElement>(`td[data-columna="${CSS.escape(columna)}"]`);

  /** Lo que depende del tamaño: bordes, barras, qué filas se ponen y cuántas caben. */
  const medir = () => {
    const caja = desplazable.current;
    if (!caja) return;
    motor.filas.medir(caja);
    const alto = altoDeFila(caja);
    if (virtual) {
      const puestas = alto === ventana.alto ? ([ventana.desde, ventana.hasta] as const) : null;
      const tramo = motor.filas.tramo(caja, idsPagina.length, alto, puestas);
      if (tramo !== puestas) setVentana({ vez: acomodo.vez, desde: tramo[0], hasta: tramo[1], alto });
    }
    if (tamano !== 'ajustada' || imprimiendo) return;
    const { tHead, tFoot } = caja.querySelector('table') ?? {};
    const libre = caja.clientHeight - (tHead?.offsetHeight ?? 0) - (tFoot?.offsetHeight ?? 0);
    const nuevas = Math.max(MINIMO_AJUSTADA, Math.floor(libre / alto));
    if (nuevas === caben) return;
    // La primera fila que se veía sigue a la vista
    if (paginaActual > 0) fijarPagina(Math.floor((paginaActual * porPagina) / nuevas));
    setCaben(nuevas);
  };
  const medirAhora = useUltimo(medir);
  useEffect(() => {
    const caja = desplazable.current;
    if (!caja?.firstElementChild) return;
    const ojo = new ResizeObserver(() => medirAhora.current());
    ojo.observe(caja);
    ojo.observe(caja.firstElementChild);
    return () => ojo.disconnect();
  }, [medirAhora]);

  /* --- Las filas viajan ------------------------------------------------------------------------------------------ */

  const hayFiltros = filtros?.categorias.some((c) => filtros.seleccion[c.id]?.length) ?? false;
  /** Lo que está entrando con recibir(), y de dónde sale. */
  const llegada = useRef<{ salida: Salida | null; conVentana: boolean } | null>(null);
  const recibida = useRef<HTMLElement | null>(null);
  const pintada = useRef({ vez: 0, pagina: 0, porPagina, imprimiendo });
  const mirar = () => {
    const caja = desplazable.current;
    if (!caja) return null;
    const llega = llegada.current;
    const antes = pintada.current;
    const otraVista = antes.vez !== acomodo.vez;
    const otraPagina = !otraVista && (antes.pagina !== paginaActual || antes.porPagina !== porPagina);
    // Al pasar de página son otras filas: no van a ninguna parte
    const quietas = !llega && (otraPagina || antes.imprimiendo !== imprimiendo || escribiendo());
    const estaban = new Set(filasPintadas().map((tr) => tr.dataset.id));
    const llevar = quietas ? null : motor.filas.mirar(caja);
    return () => {
      if (otraVista) caja.scrollTop = 0;
      medir();
      llevar?.();
      if (!llega) return;
      const nuevas = filasPintadas().filter((tr) => !estaban.has(tr.dataset.id));
      const primera = nuevas[0];
      if (!primera) return;
      recibida.current = primera;
      // La ventana que la creó empieza a recogerse en la cola de este mismo instante: la luz va después
      queueMicrotask(() =>
        queueMicrotask(() => motor.filas.aterrizar(nuevas, llega.salida, llega.conVentana)),
      );
    };
  };
  const seVeOtraCosa = useMemo(() => ({}), [idsPagina, hayFiltros]);
  useLayoutEffect(() => {
    pintada.current = { vez: acomodo.vez, pagina: paginaActual, porPagina, imprimiendo };
  });
  useLayoutEffect(() => {
    if (hayFiltros && renglonFiltros.current) motor.filas.desenrollar(renglonFiltros.current);
  }, [hayFiltros]);

  // Al llegar a la pantalla entran en cadena; al volver a ella, está donde iba
  const arriba = useRef(recuerdo?.arriba ?? 0);
  const paraRecordar = useUltimo({ orden: ordenActual, elegidas: ids, ultima });
  useLayoutEffect(() => {
    const caja = desplazable.current;
    if (!caja) return;
    medir();
    if (recuerdo) caja.scrollTop = arriba.current;
    else if (!quieta) motor.filas.mirar(caja, true)();
    return () => {
      if (recordar !== undefined) memorias.set(recordar, { arriba: arriba.current, ...paraRecordar.current });
    };
  }, [recordar]);

  // En papel salen todas, no las que se estaban viendo
  useEffect(() => {
    const poner = (si: boolean) => () => flushSync(() => setImprimiendo(si));
    const [antes, despues] = [poner(true), poner(false)];
    document.addEventListener('ob:imprimir', antes);
    document.addEventListener('ob:impreso', despues);
    return () => {
      document.removeEventListener('ob:imprimir', antes);
      document.removeEventListener('ob:impreso', despues);
    };
  }, []);

  /* --- Elegir ------------------------------------------------------------------------------------------------------ */

  const marcadas = useMemo(() => new Set(ids), [ids]);
  const marcadasEnPagina = idsPagina.filter((id) => marcadas.has(id)).length;
  const paginaEntera = marcadasEnPagina > 0 && marcadasEnPagina === idsPagina.length;
  /** Lo elegido que un filtro escondió se sigue sumando y copiando. */
  const vistas = useRef(new Map<string, T>());
  for (const id of ids) {
    const fila = porId.get(id);
    if (fila !== undefined) vistas.current.set(id, fila);
  }
  const filaElegida = (id: string) => porId.get(id) ?? vistas.current.get(id);

  /** De dónde sale un tramo: la fila, si se elige o se suelta, qué había elegido y hasta dónde va. */
  const ancla = useRef<{ fila: string; si: boolean; antes: readonly string[]; hasta: string } | null>(null);
  const elegir = (cuales: readonly string[], si: boolean, partida: readonly string[] = ids) => {
    const nuevas = new Set(partida);
    for (const id of cuales) {
      if (si) nuevas.add(id);
      else nuevas.delete(id);
    }
    const quedan = [...nuevas];
    fijarElegidas(quedan);
    return quedan;
  };
  /** Lleva el tramo desde el ancla hasta una fila. Lo que queda por fuera vuelve a como estaba. */
  const estirar = (hastaCual: string) => {
    const a = ancla.current;
    if (!a) return;
    a.hasta = hastaCual;
    const [i = 0, j = 0] = [idsPagina.indexOf(a.fila), idsPagina.indexOf(hastaCual)].sort((x, y) => x - y);
    elegir(i < 0 ? [hastaCual] : idsPagina.slice(i, j + 1), a.si, a.antes);
  };
  const tocar = (id: string, conMayus: boolean) => {
    if (conMayus && ancla.current) return estirar(id);
    const si = !marcadas.has(id);
    ancla.current = { fila: id, si, antes: elegir([id], si), hasta: id };
  };
  const soltar = () => {
    const desdeLaBarra = document.activeElement?.closest('.ob-lote');
    ancla.current = null;
    fijarElegidas(NINGUNA);
    if (desdeLaBarra) cuerpo.current?.querySelector<HTMLElement>('tr[tabindex="0"]')?.focus({ preventScroll: true });
  };
  /** El clic que cierra un arrastre no cuenta. */
  const arrastro = useRef(false);
  const alBajar = (e: PointerEvent) => {
    const caja = desplazable.current;
    if (!caja || !elegible) return;
    motor.filas.arrastrar(e.nativeEvent, caja, {
      alEmpezar(tr) {
        const fila = tr.dataset.id ?? '';
        arrastro.current = true;
        ancla.current = { fila, si: !marcadas.has(fila), antes: ids, hasta: fila };
      },
      alPasar: (tr) => estirar(tr.dataset.id ?? ''),
      alSoltar(tr) {
        tr.focus({ preventScroll: true }); // Ctrl C, Escape o las flechas siguen desde ahí
        setTimeout(() => {
          arrastro.current = false;
        });
      },
    });
  };
  const onda: ControlTabla['onda'] = (cuales, cambio, sale) => {
    const caja = desplazable.current;
    const van = new Set(cuales);
    const pintadas = filasPintadas();
    if (caja) motor.filas.recorrer(caja, pintadas, pintadas.filter((tr) => van.has(tr.dataset.id ?? '')), null, sale);
    cambio(cuales);
  };

  /* --- Totales ------------------------------------------------------------------------------------------------------- */

  const conTotales = columnas.some((c) => c.suma !== undefined);
  const sumas = useMemo(() => {
    const cuales = ids.length ? ids.map(filaElegida).filter((f) => f !== undefined) : filas;
    const cuentan = sinSuma ? cuales.filter((f) => !sinSuma(f)) : cuales;
    return columnas
      .filter((c) => c.suma !== undefined)
      .map((c) => {
        // Lo que se acaba de escribir ya cuenta, aunque todavía esté subiendo
        const dato = (f: T) => marcas.get(idFila(f))?.get(c.id)?.valor ?? c.valor(f);
        let valor = 0;
        let decimales = 0;
        for (const f of cuentan) {
          const n = Number(dato(f)) || 0;
          valor += n;
          if (decimales < 2 && !Number.isInteger(n)) decimales = Number.isInteger(Number((n * 10).toFixed(6))) ? Math.max(1, decimales) : 2;
        }
        return { id: c.id, unidad: c.suma ?? '', valor, decimales: c.decimales ?? decimales };
      });
  }, [filas, ids, columnas, marcas]);

  /* --- Ctrl C --------------------------------------------------------------------------------------------------------- */

  const paraCopiar = useUltimo((activo: Element | null): Copia | null => {
    const orden = new Set(acomodo.ids);
    const cuales = [...acomodo.ids.filter((id) => marcadas.has(id)), ...ids.filter((id) => !orden.has(id))];
    if (!cuales.length) {
      if (activo?.matches('td[data-editable]')) return { suelto: activo.textContent.trim() };
      const conFoco = activo?.closest<HTMLElement>('tr[data-fila]')?.dataset.id;
      if (conFoco === undefined) return null;
      cuales.push(conFoco);
    }
    const datos = cuales.map(filaElegida).filter((f) => f !== undefined);
    return {
      titulos: columnas.map((c) => c.encabezado),
      filas: datos.map((f) => columnas.map((c) => paraPegar(c.valor(f), c.codigo || c.tipo === 'codigo'))),
      cuenta: datos.length,
      alCopiar: () => onda(cuales, () => {}),
    };
  });
  useEffect(() => {
    if (marco.current) motor.filas.copiable(marco.current, (activo) => paraCopiar.current(activo), ids.length > 0);
  }, [ids, paraCopiar]);

  /* --- Moverse --------------------------------------------------------------------------------------------------------- */

  const enfocar = (el: HTMLElement | null | undefined) => {
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  /** Lleva el foco a una fila, o a la celda de esa columna en ella. La que tiene el foco siempre está puesta. */
  const irAFila = (id: string, columna?: string) => {
    flushSync(() => setFoco(id));
    enfocar(columna ? celdaDe({ fila: id, columna }) : filaPintada(id));
  };
  const vecina = (celda: HTMLElement | undefined | null, atras: boolean) => {
    const todas = [...(cuerpo.current?.querySelectorAll<HTMLElement>('td[data-editable]') ?? [])];
    return celda ? todas[todas.indexOf(celda) + (atras ? -1 : 1)] : undefined;
  };

  /* --- Abrir y editar --------------------------------------------------------------------------------------------------- */

  const abrir = (tr: HTMLElement) => {
    const fila = porId.get(tr.dataset.id ?? '');
    if (fila === undefined || !onAbrirFila) return;
    setUltima(tr.dataset.id ?? null);
    onAbrirFila(fila, tr);
  };
  const editar = (celda: HTMLElement | null | undefined, letra?: string) => {
    const fila = celda?.closest('tr')?.dataset.id;
    const columna = celda?.dataset.columna;
    if (!celda || !fila || !columna || celda.hasAttribute('data-editando')) return;
    setFoco(fila);
    if (celda.dataset.editable === 'lista' || celda.dataset.editable === 'estado') {
      // El doble clic deja la palabra marcada
      window.getSelection()?.removeAllRanges();
      setEdicion(null);
      setLista((antes) => ({ fila, columna, celda, abierta: true, vez: (antes?.vez ?? 0) + 1 }));
    } else {
      setEdicion({ fila, columna, letra });
    }
  };
  const salir = (sitio: Sitio, hacia: SalidaCelda) => {
    const celda = celdaDe(sitio);
    const destino = hacia === 'siguiente' || hacia === 'anterior' ? vecina(celda, hacia === 'anterior') : null;
    const cerrar = () => {
      setEdicion((e) => (e && mismaCelda(e, sitio.fila, sitio.columna) ? null : e));
      setLista((l) => (l && mismaCelda(l, sitio.fila, sitio.columna) ? { ...l, abierta: false } : l));
    };
    // Al pulsar en otra parte el foco ya está donde tiene que estar
    if (hacia === null) return cerrar();
    flushSync(cerrar);
    if (destino) editar(destino);
    else celda?.focus({ preventScroll: true }); // ya se estaba viendo: la tabla no se corre
  };

  const marcar = ({ fila, columna }: Sitio, marca: MarcaCelda | null) =>
    setMarcas((antes) => {
      const suyas = new Map(antes.get(fila));
      const todas = new Map(antes);
      if (marca) suyas.set(columna, marca);
      else suyas.delete(columna);
      if (suyas.size) todas.set(fila, suyas);
      else todas.delete(fila);
      return todas;
    });
  // Deshacer o reintentar puede pasar mucho después: se lee lo de ese momento
  const alDia = useUltimo({ porId, columnas, onEditar });
  const guardar = (sitio: Sitio, valor: ValorEditado, dice: ReactNode, esVuelta = false) => {
    const fila = alDia.current.porId.get(sitio.fila);
    const columna = alDia.current.columnas.find((c) => c.id === sitio.columna);
    if (fila === undefined || !columna) return;
    const antes = columna.valor(fila);
    const texto = escribir(antes);
    const nombre = alDia.current.columnas.map((c) => escribir(c.valor(fila))).find(Boolean) ?? '';
    // Lo de antes, como lo diría quien lo escribe: el valor de su opción, su número o su texto
    const opcion = columna.editable === 'numero' ? undefined : opcionesDe(columna).find((o) => o.valor === texto || o.etiqueta === texto);
    const [valorAntes, diceAntes]: [ValorEditado, ReactNode] = opcion
      ? [opcion.valor, opcion.contenido ?? opcion.etiqueta]
      : [typeof antes === 'number' ? antes : columna.editable === 'numero' ? null : texto, texto];
    motor.filas.guardar(`${propia} ${sitio.fila} ${sitio.columna}`, {
      que: `${columna.encabezado} de ${nombre}`,
      antes: { valor: texto },
      deshacer: esVuelta ? undefined : () => guardar(sitio, valorAntes, diceAntes, true),
      subir() {
        const actual = alDia.current.porId.get(sitio.fila) ?? fila;
        const respuesta = alDia.current.onEditar?.({ fila: actual, id: sitio.fila, columna: sitio.columna, antes, valor });
        if (respuesta === false) return Promise.resolve(false);
        return esPromesa(respuesta) ? respuesta : null;
      },
      marcar(va, firme) {
        const pista = motor.filas.pista(va, firme);
        marcar(sitio, va === null ? null : va === 'fallo' ? { va, pista } : { va, pista, dice, valor });
      },
    });
  };

  /* --- Ratón y teclado -------------------------------------------------------------------------------------------------- */

  const alPulsar = (e: MouseEvent) => {
    const objetivo = e.target as Element;
    const tr = objetivo.closest<HTMLElement>('tr[data-fila]');
    const id = tr?.dataset.id;
    if (!tr || !id) return;
    if (arrastro.current) return e.preventDefault();
    // Con Mayús o Ctrl, toda la fila hace de casilla
    if (objetivo.closest('td[data-elegir]') || (elegible && (e.shiftKey || e.ctrlKey || e.metaKey))) {
      tocar(id, e.shiftKey);
      tr.focus({ preventScroll: true });
      return;
    }
    if (objetivo.closest('button, a, input, label, select, textarea')) return;
    if (!objetivo.closest('td[data-editable]')) abrir(tr); // ahí se escribe
  };

  const alTeclear = (e: KeyboardEvent) => {
    const objetivo = e.target as HTMLElement;
    const celda = objetivo.closest<HTMLElement>('td[data-editable]');
    const tr = objetivo.closest<HTMLElement>('tr[data-fila]');
    const id = tr?.dataset.id;
    if (!tr || !id || (objetivo !== tr && objetivo !== celda)) return;
    const { key: tecla } = e;
    if ((e.ctrlKey || e.metaKey) && tecla.toLowerCase() === 'a' && elegible) {
      e.preventDefault();
      elegir(idsPagina, true);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const i = idsPagina.indexOf(id);
    const caja = desplazable.current;
    const visible = (caja?.clientHeight ?? 0) - (caja?.querySelector('thead')?.offsetHeight ?? 0);
    const paso = Math.max(1, Math.floor(visible / (tr.offsetHeight || 1)) - 1);
    const ir = {
      ArrowDown: i + 1,
      ArrowUp: i - 1,
      Home: 0,
      End: idsPagina.length - 1,
      PageDown: i + paso,
      PageUp: i - paso,
    }[tecla];
    if (ir !== undefined) {
      e.preventDefault();
      const destino = idsPagina[limitar(ir, 0, idsPagina.length - 1)] ?? id;
      if (e.shiftKey && elegible) {
        if (ancla.current?.hasta !== id) ancla.current = { fila: id, si: true, antes: ids, hasta: id };
        estirar(destino);
      }
      return irAFila(destino, celda?.dataset.columna);
    }

    const editables = [...tr.querySelectorAll<HTMLElement>(':scope > td[data-editable]')];
    if (celda) {
      const k = editables.indexOf(celda);
      const deTexto = !['lista', 'estado'].includes(celda.dataset.editable ?? '');
      if (tecla === 'Enter' || tecla === 'F2') {
        e.preventDefault();
        editar(celda);
      } else if (tecla === 'ArrowRight') {
        e.preventDefault();
        enfocar(editables[k + 1] ?? celda);
      } else if (tecla === 'ArrowLeft') {
        e.preventDefault();
        enfocar(editables[k - 1] ?? tr);
      } else if (tecla === 'Escape') {
        e.preventDefault();
        enfocar(tr);
      } else if (deTexto && (tecla === 'Delete' || tecla === 'Backspace')) {
        e.preventDefault();
        if (!celda.querySelector('.ob-vacio-valor')) {
          const columna = celda.dataset.columna ?? '';
          guardar({ fila: id, columna }, celda.dataset.editable === 'numero' ? null : '', '');
        }
      } else if (deTexto && tecla.length === 1 && (celda.dataset.editable !== 'numero' || DE_NUMERO.test(tecla))) {
        e.preventDefault();
        editar(celda, tecla);
      }
      return;
    }
    if (tecla === 'ArrowRight' && editables.length) {
      e.preventDefault();
      enfocar(editables[0]);
    } else if (tecla === 'F2' && editables.length) {
      e.preventDefault();
      editar(editables[0]);
    } else if (tecla === ' ' && elegible) {
      e.preventDefault();
      tocar(id, false);
    } else if ((tecla === 'Enter' || tecla === ' ') && onAbrirFila) {
      e.preventDefault();
      abrir(tr);
    } else if (tecla === 'Escape' && ids.length) {
      e.preventDefault();
      soltar();
    }
  };

  /* --- Del dato al filtro -------------------------------------------------------------------------------------------------- */

  /** La opción de los filtros que corresponde a lo que dice una celda. Si su columna no se filtra, null. */
  const datoDe = (celda: HTMLElement | null) => {
    const categoria = filtros?.categorias.find((c) => c.id === celda?.dataset.columna);
    const columna = columnas.find((c) => c.id === categoria?.id);
    const fila = porId.get(celda?.closest('tr')?.dataset.id ?? '');
    if (!categoria || !columna || fila === undefined) return null;
    const dato = escribir(columna.valor(fila));
    const opcion = buscarOpcion(categoria, dato);
    // «Solo sin responsable»: lo vacío no es un nombre propio
    return opcion && { categoria, opcion, nombre: dato ? opcion.etiqueta : opcion.etiqueta.toLowerCase() };
  };
  const filtrar: ControlTabla['filtrar'] = (cual, valor, { desde: sale = null, menos = false } = {}) => {
    const categoria = filtros?.categorias.find((c) => c.id === cual);
    const opcion = buscarOpcion(categoria, valor);
    if (!filtros || !categoria || !opcion) return;
    const salida = motor.filas.salida(sale);
    flushSync(() => filtros.onSeleccion(soloEsa(filtros.seleccion, categoria, opcion, menos)));
    const ficha = renglonFiltros.current?.querySelector(`[data-categoria="${CSS.escape(cual)}"]`);
    motor.filas.llegarAFicha(ficha ?? null, salida);
  };

  /* --- Lo que llega --------------------------------------------------------------------------------------------------------- */

  const recibir: ControlTabla['recibir'] = (agregar, { desde: sale } = {}) => {
    const enVentana = document.activeElement?.closest('[aria-modal="true"]');
    const de = sale === undefined ? (enVentana ?? ultimoGesto()?.elemento ?? null) : sale;
    const conVentana = de?.closest('[aria-modal="true"]') ?? null;
    llegada.current = { salida: motor.filas.salida(conVentana ?? de), conVentana: conVentana !== null };
    flushSync(() => {
      setRecibe(true);
      agregar();
    });
    llegada.current = null;
    setRecibe(false);
    const id = recibida.current?.dataset.id;
    if (id === undefined) return;
    setFoco(id);
    const celdas = [...(recibida.current?.querySelectorAll('td[data-columna]') ?? [])];
    motor.anunciar(`Agregada: ${celdas.slice(0, 3).map((td) => td.textContent.trim()).filter(Boolean).join(', ')}`);
  };
  const esperan = llegaron?.cuantas ?? 0;
  const textoEsperan = `${formatearNumero(esperan)} ${esperan === 1 ? 'nuevo' : 'nuevos'}`;
  useEffect(() => {
    if (esperan > 0) motor.anunciar(`Llegaron ${textoEsperan}`);
  }, [esperan]);

  useImperativeHandle(ref, () => ({
    recibir,
    recibida: () => recibida.current,
    onda,
    subrayar(id, cuales) {
      for (const columna of cuales) {
        const celda = celdaDe({ fila: id, columna });
        if (celda) motor.filas.subrayar(celda);
      }
    },
    filtrar,
  }));

  /* --- Ancho de las columnas ------------------------------------------------------------------------------------------------- */

  const anchoDe = (c: ColumnaTabla<T>) => anchos[c.id] ?? c.ancho ?? ANCHO_COLUMNA;
  const anchoCasillas = elegible ? (anchos[CASILLAS] ?? ANCHO_CASILLA) : 0;
  const anchoTotal = columnas.reduce((n, c) => n + anchoDe(c), anchoCasillas);
  // Con miles de filas el ancho según el contenido cambiaría al bajar: ahí se quedan los fijos
  const anchosFijos = virtual || redimensionable;
  /** Lo que miden ahora: sobra sitio cuando la tabla es más ancha que la suma de sus columnas. */
  const anchosALaVista = () =>
    Object.fromEntries(
      [...(desplazable.current?.querySelectorAll<HTMLElement>('thead th') ?? [])].map((th) => [
        th.dataset.columna ?? CASILLAS,
        th.offsetWidth,
      ]),
    );
  const arrastrar = (e: PointerEvent<HTMLElement>, c: ColumnaTabla<T>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const asa = e.currentTarget;
    const x0 = e.clientX;
    const partida = anchosALaVista();
    const w0 = partida[c.id] ?? anchoDe(c);
    const mover = (ev: globalThis.PointerEvent) =>
      setAnchos({ ...partida, [c.id]: Math.max(c.anchoMinimo ?? ANCHO_MINIMO, Math.round(w0 + ev.clientX - x0)) });
    asa.setPointerCapture(e.pointerId);
    setArrastrada(c.id);
    asa.addEventListener('pointermove', mover);
    asa.addEventListener(
      'lostpointercapture',
      () => {
        asa.removeEventListener('pointermove', mover);
        setArrastrada(null);
      },
      { once: true },
    );
  };
  /** El ancho justo para lo más largo que se ve. */
  const ajustar = (th: HTMLElement | null, c: ColumnaTabla<T>) => {
    if (!th) return;
    const rango = document.createRange();
    const medida = (nodo: Element | null | undefined) => {
      if (!nodo) return 0;
      rango.selectNodeContents(nodo);
      return rango.getBoundingClientRect().width;
    };
    const celdas = filasPintadas().map((tr) => tr.querySelector(`td[data-columna="${CSS.escape(c.id)}"]`));
    const mayor = Math.max(medida(th.querySelector('.ob-tabla__orden-texto') ?? th) + 20, ...celdas.map(medida));
    setAnchos({
      ...anchosALaVista(),
      [c.id]: limitar(Math.ceil(mayor) + 28, c.anchoMinimo ?? ANCHO_MINIMO, ANCHO_MAXIMO),
    });
  };

  /* --- Lo que se ve --------------------------------------------------------------------------------------------------------------- */

  const ancho = columnas.length + (elegible ? 1 : 0);
  const esFija = (i: number) => (primeraFija && i === 0 ? '' : undefined);
  const columnaLista = lista && columnas.find((c) => c.id === lista.columna);
  const filaLista = lista && porId.get(lista.fila);
  const acciones = useUltimo<AccionesFila>({
    haySiguiente: (sitio, atras) => Boolean(vecina(celdaDe(sitio), atras)),
    guardar,
    salir,
  });

  const pintarFila = (i: number) => {
    const id = idsPagina[i];
    const fila = id === undefined ? undefined : porId.get(id);
    if (id === undefined || fila === undefined) return null;
    return (
      <Fila
        key={id}
        fila={fila}
        id={id}
        ancla={idTabla && `${idTabla}-${id}`}
        puesto={paginaActual * porPagina + i + 2}
        columnas={columnas}
        editable={Boolean(onEditar)}
        primeraFija={primeraFija}
        abrible={Boolean(onAbrirFila)}
        elegida={elegible ? marcadas.has(id) : undefined}
        seleccionada={seleccionada === id}
        ultima={ultima === id}
        sinSuma={sinSuma?.(fila) ?? false}
        conTab={conTab === id}
        edicion={edicion?.fila === id ? edicion : null}
        enLista={lista?.abierta && lista.fila === id ? lista.columna : null}
        marcas={marcas.get(id)}
        acciones={acciones}
      />
    );
  };
  /** Las puestas y, entre ellas, un renglón vacío del alto de las que faltan. */
  const pintarFilas = () => {
    const puestas: ReactNode[] = [];
    let fin = 0;
    const saltar = (n: number) => {
      if (n > 0) puestas.push(<Hueco key={`hueco-${fin}`} ancho={ancho} alto={n * ventana.alto} />);
    };
    const poner = (i: number) => {
      saltar(i - fin);
      puestas.push(pintarFila(i));
      fin = i + 1;
    };
    // La que tiene el foco nunca se quita: ahí se está escribiendo
    if (iFoco >= 0 && iFoco < desde) poner(iFoco);
    for (let i = desde; i < hasta; i++) poner(i);
    if (iFoco >= hasta) poner(iFoco);
    saltar(idsPagina.length - fin);
    return puestas;
  };

  const cuerpoTabla = (
    <tbody
      ref={cuerpo}
      onClick={alPulsar}
      onKeyDown={alTeclear}
      onPointerDown={alBajar}
      onDoubleClick={(e) => editar((e.target as Element).closest<HTMLElement>('td[data-editable]'))}
      onFocus={(e) => {
        const fila = e.target.closest<HTMLElement>('tr[data-fila]');
        if (fila) setFoco(fila.dataset.id ?? null);
      }}
      // Sin nada que ofrecer sobre esa celda sale el menú del navegador, no uno vacío
      onContextMenuCapture={(e) => {
        if (!menuFila && !datoDe((e.target as Element).closest('td'))) e.stopPropagation();
      }}
      // Con Mayús el navegador marcaría el texto del tramo
      onMouseDown={(e) => {
        if (e.shiftKey && elegible) e.preventDefault();
      }}
      // Dentro de una ventana, Escape primero suelta lo elegido
      data-ob-escape={ids.length ? '' : undefined}
    >
      {cargando ? (
        Array.from({ length: 8 }, (_, i) => (
          <tr key={i} style={{ opacity: 1 - i * 0.1 }}>
            {elegible ? <td data-elegir="" /> : null}
            {columnas.map((c, j) => (
              <td key={c.id} data-alineacion={alineacionDe(c)}>
                <Esqueleto
                  className={cn(
                    'inline-block max-w-full align-middle',
                    j === 0 ? 'w-20' : alineacionDe(c) === 'derecha' ? 'w-12' : (i + j) % 2 ? 'w-24' : 'w-16',
                  )}
                />
              </td>
            ))}
          </tr>
        ))
      ) : cuantas === 0 ? (
        <tr className="ob-tabla__nada">
          <td className="ob-tabla__celda-completa" colSpan={ancho}>
            {vacio ?? (
              <EstadoVacio
                compacto
                dibujo="sin-resultados"
                titulo="Nada coincide"
                descripcion="Prueba con menos letras o quita algún filtro."
              />
            )}
          </td>
        </tr>
      ) : (
        pintarFilas()
      )}
      {/* Con pocas filas el total sigue abajo, en su sitio */}
      {conTotales ? <Hueco ancho={ancho} alto="100%" /> : null}
    </tbody>
  );

  const pintarTotales = () => {
    const celdas: ReactNode[] = [];
    let sinTotal = 0;
    const saltar = (antes: string) => {
      if (sinTotal) celdas.push(<td key={`antes de ${antes}`} colSpan={sinTotal} />);
      sinTotal = 0;
    };
    for (const c of columnas.slice(1)) {
      const suma = sumas.find((s) => s.id === c.id);
      if (!suma) {
        sinTotal++;
        continue;
      }
      saltar(c.id);
      celdas.push(
        <td key={c.id} data-total="" data-alineacion={alineacionDe(c)}>
          <NumeroVivo valor={suma.valor} decimales={suma.decimales} />
        </td>,
      );
    }
    saltar('el final');
    const todas = total ?? cuantas;
    const cuentan = ids.length || cuantas; // si la suma es de lo elegido, la cuenta también
    return (
      <tfoot data-elegidas={ids.length ? '' : undefined}>
        <tr>
          {elegible ? <td data-elegir="" /> : null}
          <td data-fija={esFija(0)} aria-live="polite">
            {pie === false ? (
              <>
                <b>{formatearNumero(cuentan)}</b>{' '}
                {cuentan === todas ? nombrePlural : `de ${formatearNumero(todas)}`}
              </>
            ) : (
              'Total' // cuántas son ya lo dice el pie
            )}
          </td>
          {celdas}
        </tr>
      </tfoot>
    );
  };

  const filaMenu = menu && porId.get(menu.fila.dataset.id ?? '');
  const dato = menu && datoDe(menu.celda);
  const conMenu = menuFila || filtros;
  const primera = paginaActual * porPagina + 1;
  return (
    <div
      ref={marco}
      id={idTabla}
      className={cn('ob-tabla-marco', className)}
      data-ob-tabla=""
      data-con-totales={conTotales ? '' : undefined}
    >
      {barra}
      <div className="ob-tabla-ventana">
        <span className="ob-tabla__sombra-derecha" aria-hidden />
        <div
          ref={desplazable}
          className="ob-tabla-desplazable"
          data-filtrada={hayFiltros ? '' : undefined}
          style={{
            maxHeight: altoMaximo,
            // Lo que se enfoca no queda debajo de la columna fija
            scrollPaddingLeft: primeraFija && columnas[0] ? anchoDe(columnas[0]) + anchoCasillas : undefined,
          }}
          onScroll={(e) => {
            arriba.current = e.currentTarget.scrollTop;
            if (virtual) flushSync(medir);
            else medir();
          }}
        >
          <table
            // Con flechas se recorre como una rejilla; así lo dice también a quien no la ve
            role="grid"
            className="ob-tabla"
            aria-label={etiqueta}
            aria-rowcount={cuantas + 1}
            aria-busy={cargando || undefined}
            aria-multiselectable={elegible || undefined}
            data-densidad={densidad === 'normal' ? undefined : densidad}
            data-redimensionable={anchosFijos ? '' : undefined}
            style={
              {
                '--aire-celda': aire,
                width: anchosFijos ? `max(${anchoTotal}px, 100%)` : undefined,
              } as CSSProperties
            }
            onPointerOver={(e) => {
              const celda = (e.target as Element).closest<HTMLElement>('td[data-columna]');
              const suyo = columnas.find((c) => c.id === celda?.dataset.columna)?.titulo;
              const fila = porId.get(celda?.closest('tr')?.dataset.id ?? '');
              if (celda && suyo && fila !== undefined) celda.title = suyo(fila) ?? '';
              else motor.filas.recortada(e.nativeEvent);
            }}
          >
            <colgroup>
              {elegible ? <col style={{ width: anchoCasillas }} /> : null}
              {columnas.map((c) => (
                <col key={c.id} style={{ width: anchoDe(c) }} />
              ))}
            </colgroup>
            <thead>
              <tr>
                {elegible ? (
                  <th scope="col" data-elegir="">
                    <Casilla
                      aria-label="Elegir todas las filas"
                      disabled={cargando}
                      checked={paginaEntera || (marcadasEnPagina > 0 ? 'indeterminate' : false)}
                      onCheckedChange={(si) => elegir(idsPagina, si)}
                    />
                  </th>
                ) : null}
                {columnas.map((c, i) => {
                  const direccion = ordenActual[0]?.id === c.id ? ordenActual[0].desc : undefined;
                  const seOrdena = c.ordenable ?? true;
                  return (
                    <th
                      key={c.id}
                      scope="col"
                      data-columna={c.id}
                      data-fija={esFija(i)}
                      data-alineacion={alineacionDe(c)}
                      // Para el papel, que no repite un botón en cada hoja
                      data-titulo={seOrdena ? c.encabezado : undefined}
                      aria-sort={direccion === undefined ? undefined : direccion ? 'descending' : 'ascending'}
                    >
                      {seOrdena ? (
                        <button type="button" className="ob-tabla__orden" onClick={() => alternarOrden(c.id)}>
                          <span className="ob-tabla__orden-texto">{c.encabezado}</span>
                          <span className="ob-tabla__orden-flecha" aria-hidden>
                            <IconoFlechaArriba className="block" tamano={12} strokeWidth={1.9} />
                          </span>
                        </button>
                      ) : (
                        c.encabezado
                      )}
                      {redimensionable ? (
                        <span
                          className="ob-tabla__asa"
                          aria-hidden
                          data-activa={arrastrada === c.id ? '' : undefined}
                          onPointerDown={(e) => arrastrar(e, c)}
                          onDoubleClick={(e) => ajustar(e.currentTarget.parentElement, c)}
                        />
                      ) : null}
                    </th>
                  );
                })}
              </tr>
              {filtros ? (
                <tr ref={renglonFiltros} className="ob-tabla__filtros" hidden={!hayFiltros}>
                  <td colSpan={ancho}>
                    <FichasFiltros {...filtros} />
                  </td>
                </tr>
              ) : null}
            </thead>
            <AlCambiar clave={seVeOtraCosa} mirar={mirar}>
              {conMenu ? (
                <MenuContextual
                  onObjetivo={(el, tocado) => {
                    const fila = el.closest<HTMLElement>('tr[data-fila]');
                    setMenu(fila && { fila, celda: tocado.closest<HTMLElement>('td[data-columna]') });
                  }}
                >
                  <MenuContextualZona disabled={cargando || cuantas === 0}>{cuerpoTabla}</MenuContextualZona>
                  <MenuContextualContenido
                    onCloseAutoFocus={(e) => {
                      if (menu?.fila.isConnected) return;
                      // La fila se fue con lo que se eligió: el teclado sigue en la primera de las que quedan
                      e.preventDefault();
                      cuerpo.current?.querySelector<HTMLElement>('tr[tabindex="0"]')?.focus({ preventScroll: true });
                    }}
                  >
                    {dato && menu ? (
                      <>
                        <MenuElemento
                          icono={<IconoFiltro />}
                          onSelect={() => filtrar(dato.categoria.id, dato.opcion.valor, { desde: menu.celda })}
                        >
                          Solo {dato.nombre}
                        </MenuElemento>
                        <MenuElemento
                          icono={<IconoOcultar />}
                          onSelect={() => filtrar(dato.categoria.id, dato.opcion.valor, { desde: menu.celda, menos: true })}
                        >
                          Todos menos {dato.nombre}
                        </MenuElemento>
                        {menuFila ? <MenuSeparador /> : null}
                      </>
                    ) : null}
                    {menu && filaMenu !== undefined && filaMenu !== null
                      ? menuFila?.(filaMenu, menu.fila, menu.celda?.dataset.columna ?? null)
                      : null}
                  </MenuContextualContenido>
                </MenuContextual>
              ) : (
                cuerpoTabla
              )}
            </AlCambiar>
            {conTotales ? pintarTotales() : null}
          </table>
        </div>
        {esperan > 0 ? (
          <button
            type="button"
            className="ob-boton ob-boton--sm ob-tabla__llegaron"
            onClick={(e) => recibir(() => llegaron?.onMostrar(), { desde: e.currentTarget })}
          >
            <span className="ob-cursor" />
            <span>{textoEsperan}</span>
          </button>
        ) : null}
      </div>
      {pie === false ? null : (
        <footer className="ob-tabla__pie">
          <span className="ob-tabla__conteo" aria-live="polite">
            {cargando ? (
              <Esqueleto className="inline-block w-28 align-middle" />
            ) : cuantas === 0 ? (
              `Sin ${nombrePlural}`
            ) : (
              <>
                <b>
                  {formatearNumero(primera)}–{formatearNumero(Math.min(cuantas, primera + porPagina - 1))}
                </b>{' '}
                de {formatearNumero(cuantas)} {nombrePlural}
              </>
            )}
          </span>
          {pie}
          <div className="ob-tabla__pie-derecha">
            {tamano === 'ajustada' || tamanosPagina.length < 2 ? null : (
              <div className="ob-tabla__por-pagina">
                <span>Por página</span>
                <Selector
                  tamano="sm"
                  aria-label="Filas por página"
                  valor={String(tamano)}
                  onCambio={(v) => {
                    fijarTamano(v === 'todas' ? 'todas' : Number(v));
                    fijarPagina(0);
                  }}
                  opciones={tamanosPagina.map((t) => ({
                    valor: String(t),
                    etiqueta: t === 'todas' ? 'Todas' : String(t),
                  }))}
                />
              </div>
            )}
            <Paginacion
              pagina={paginaActual}
              total={totalPaginas}
              onPagina={(p) => {
                fijarPagina(p);
                desplazable.current?.scrollTo({ top: 0 });
              }}
            />
          </div>
        </footer>
      )}
      {lista && columnaLista && filaLista !== undefined && filaLista !== null ? (
        <ListaCelda
          key={lista.vez}
          celda={lista.celda}
          abierta={lista.abierta}
          nombre={columnaLista.encabezado}
          opciones={opcionesDe(columnaLista)}
          elegida={String(marcas.get(lista.fila)?.get(lista.columna)?.valor ?? columnaLista.valor(filaLista) ?? '')}
          onElegir={(o) => guardar(lista, o.valor, o.contenido ?? o.etiqueta)}
          onSalir={(hacia) => salir(lista, hacia)}
        />
      ) : null}
      {lote ? (
        <Lote
          cuantas={ids.length}
          sumas={sumas}
          total={cuantas}
          onSoltar={soltar}
          onTodas={
            paginaEntera && cuantas > idsPagina.length && ids.length < cuantas
              ? () => fijarElegidas(acomodo.ids)
              : undefined
          }
        >
          {lote({ ids, soltar, onda: (cambio) => onda(ids, cambio) })}
        </Lote>
      ) : null}
    </div>
  );
}

/** El sitio de las filas que no están puestas. */
function Hueco({ ancho, alto }: { ancho: number; alto: number | string }) {
  return (
    <tr className="ob-tabla__hueco" aria-hidden>
      <td colSpan={ancho} style={{ height: alto }} />
    </tr>
  );
}
