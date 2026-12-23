import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { IconoBuscar, IconoCerrar, IconoFiltro } from '../iconos';
import { cn } from '../lib/cn';
import { formatearNumero } from '../lib/formato';
import { normalizarTexto } from '../lib/texto';
import { motor } from '../motor';
import { Boton, BotonIcono } from '../ui/boton';
import { Casilla } from '../ui/casilla';
import {
  Emergente,
  EmergenteCerrar,
  EmergenteContenido,
  EmergenteDisparador,
} from '../ui/emergente';
import { Entrada } from '../ui/entrada';
import { Contador, Ficha, Fichas } from '../ui/insignia';

/*
 * Barra de filtros: búsqueda, botón de filtros de dos niveles (categoría y valores), las fichas de
 * lo que está puesto y, a la derecha, cuántos quedan. El estado vive fuera: en la dirección o en la
 * pantalla.
 *
 *   <BarraFiltros etiqueta="Filtrar pedidos" marcadorBusqueda="Pedido, cliente o ciudad"
 *     busqueda={texto} onBusqueda={setTexto}
 *     categorias={[{ id: 'estado', etiqueta: 'Estado', opciones: [{ valor: 'pendiente', etiqueta: 'Pendiente', cuenta: 7 }] }]}
 *     seleccion={filtros} onSeleccion={setFiltros}
 *     conteo="12 de 48" />
 *
 * En una pantalla de tabla rinde más ponerlos por aparte: la búsqueda y el botón suben junto a las acciones
 * de la página, y las fichas van dentro de la tabla, en su encabezado. Así caben más filas.
 *
 *   const filtros = { categorias: CATEGORIAS, seleccion, onSeleccion: setSeleccion };
 *
 *   <EncabezadoPagina titulo="Pedidos" acciones={<><BotonFiltros {...filtros} />…</>} />
 *   <TablaDatos filtros={filtros} … />
 */

export interface OpcionFiltro {
  valor: string;
  etiqueta: string;
  /** Un dato más apagado al lado: «14 – 20 dic» en una semana. */
  nota?: string;
  /** Cuántos hay con este valor. */
  cuenta?: number;
}

export interface CategoriaFiltro {
  id: string;
  etiqueta: string;
  /** Un icono de 16 px. */
  icono?: ReactNode;
  opciones: readonly OpcionFiltro[];
}

export type SeleccionFiltros = Readonly<Record<string, readonly string[]>>;

export type AlcanceSeleccionarTodo = 'todas' | 'visibles';

/** Lo que comparten el botón, las fichas y la tabla. */
export interface FiltrosTabla {
  categorias: readonly CategoriaFiltro[];
  seleccion: SeleccionFiltros;
  onSeleccion: (seleccion: SeleccionFiltros) => void;
}

export interface PropsBarraFiltros {
  /** Nombre accesible de la barra: «Filtrar pedidos». */
  etiqueta?: string;
  busqueda: string;
  onBusqueda: (texto: string) => void;
  marcadorBusqueda?: string;
  /** Sin categorías no hay botón de filtros. */
  categorias?: readonly CategoriaFiltro[];
  seleccion?: SeleccionFiltros;
  onSeleccion?: (seleccion: SeleccionFiltros) => void;
  /** Cuántos quedan, a la derecha: «12 de 48». Se anuncia al cambiar. */
  conteo?: ReactNode;
  /** Controles a la derecha del conteo. */
  acciones?: ReactNode;
  /** Desde cuántas opciones una categoría trae su propia búsqueda. */
  umbralBusqueda?: number;
  /**
   * Qué marca «Seleccionar todo» cuando hay algo escrito en la búsqueda de la categoría: todas sus
   * opciones o solo las que se ven.
   */
  seleccionarTodo?: AlcanceSeleccionarTodo;
  /** Quita el «Quitar filtros» que aparece con más de una categoría puesta. */
  ocultarQuitarFiltros?: boolean;
  /** Fichas propias de la pantalla, delante de las de los filtros. */
  fichas?: ReactNode;
  className?: string;
}

/**
 * Lo que deja «Seleccionar todo» en una categoría. Si su alcance ya está completo, lo quita (la
 * casilla es un interruptor); si no, marca el alcance completo.
 */
export function aplicarSeleccionarTodo(
  opciones: readonly OpcionFiltro[],
  visibles: readonly OpcionFiltro[],
  elegidos: ReadonlySet<string>,
  alcance: AlcanceSeleccionarTodo,
): Set<string> {
  const objetivo = alcance === 'todas' ? opciones : visibles;
  const completo = objetivo.length > 0 && objetivo.every((o) => elegidos.has(o.valor));
  if (completo) {
    const resto = new Set(elegidos);
    for (const o of objetivo) resto.delete(o.valor);
    return resto;
  }
  return new Set(objetivo.map((o) => o.valor));
}

const SIN_CATEGORIAS: readonly CategoriaFiltro[] = [];
const SIN_SELECCION: SeleccionFiltros = {};
const SIN_VALORES: readonly string[] = [];

/** En el orden de las opciones, y sin dejar una categoría vacía. */
function conValores(
  seleccion: SeleccionFiltros,
  categoria: CategoriaFiltro,
  valores: ReadonlySet<string>,
): SeleccionFiltros {
  const lista = categoria.opciones.map((o) => o.valor).filter((v) => valores.has(v));
  if (lista.length) return { ...seleccion, [categoria.id]: lista };
  const { [categoria.id]: _, ...resto } = seleccion;
  return resto;
}

/** La opción de una categoría, por su valor o por lo que dice. */
export function buscarOpcion(
  categoria: CategoriaFiltro | undefined,
  dato: string,
): OpcionFiltro | undefined {
  return (
    categoria?.opciones.find((o) => o.valor === dato) ??
    categoria?.opciones.find((o) => normalizarTexto(o.etiqueta) === normalizarTexto(dato))
  );
}

/** Deja en una categoría solo una opción o, con `menos`, todas menos esa. */
export function soloEsa(
  seleccion: SeleccionFiltros,
  categoria: CategoriaFiltro,
  opcion: OpcionFiltro,
  menos = false,
): SeleccionFiltros {
  const quedan = categoria.opciones.filter((o) => (o === opcion) !== menos).map((o) => o.valor);
  return conValores(seleccion, categoria, new Set(quedan));
}

export function BarraFiltros({
  etiqueta = 'Filtrar',
  busqueda,
  onBusqueda,
  marcadorBusqueda = 'Buscar',
  categorias = SIN_CATEGORIAS,
  seleccion = SIN_SELECCION,
  onSeleccion,
  conteo,
  acciones,
  umbralBusqueda = 6,
  seleccionarTodo = 'todas',
  ocultarQuitarFiltros = false,
  fichas,
  className,
}: PropsBarraFiltros) {
  const campo = useRef<HTMLInputElement>(null);
  const puestas = categorias.filter((c) => seleccion[c.id]?.length).length;
  const fijar = (s: SeleccionFiltros) => onSeleccion?.(s);
  return (
    <div className={cn('ob-barra-herramientas', className)} role="toolbar" aria-label={etiqueta}>
      <Entrada
        ref={campo}
        type="search"
        value={busqueda}
        onChange={(e) => onBusqueda(e.target.value)}
        placeholder={marcadorBusqueda}
        aria-label={marcadorBusqueda}
        icono={<IconoBuscar tamano={16} />}
        claseContenedor="ob-barra-herramientas__busqueda"
        accion={
          busqueda ? (
            <BotonIcono
              etiqueta="Borrar la búsqueda"
              tamano="sm"
              onClick={() => {
                onBusqueda('');
                campo.current?.focus(); // el botón se va: el foco no se pierde con él
              }}
            >
              <IconoCerrar tamano={14} />
            </BotonIcono>
          ) : undefined
        }
      />
      {categorias.length > 0 ? (
        <>
          <BotonFiltros
            categorias={categorias}
            seleccion={seleccion}
            onSeleccion={fijar}
            umbralBusqueda={umbralBusqueda}
            seleccionarTodo={seleccionarTodo}
          />
          <FichasFiltros categorias={categorias} seleccion={seleccion} onSeleccion={fijar} propias={fichas}>
            {puestas > 1 && !ocultarQuitarFiltros ? (
              <button type="button" className="ob-barra-herramientas__limpiar" onClick={() => fijar({})}>
                Quitar filtros
              </button>
            ) : null}
          </FichasFiltros>
        </>
      ) : fichas ? (
        <Fichas>{fichas}</Fichas>
      ) : null}
      {conteo || acciones ? (
        <div className="ob-barra-herramientas__derecha">
          {conteo ? (
            <span className="ob-barra-herramientas__texto" aria-live="polite">
              {conteo}
            </span>
          ) : null}
          {acciones}
        </div>
      ) : null}
    </div>
  );
}

/* --- Las fichas de lo que está puesto ---------------------------------------------------------------- */

export interface PropsFichasFiltros extends FiltrosTabla {
  /** Fichas propias de la pantalla, delante. */
  propias?: ReactNode;
  /** Algo más, detrás. */
  children?: ReactNode;
}

/** Una ficha por categoría con algo elegido. <TablaDatos filtros={…}> las lleva en su encabezado. */
export function FichasFiltros({ categorias, seleccion, onSeleccion, propias, children }: PropsFichasFiltros) {
  // En el orden en que se pusieron: la nueva va de última. La que se quita sigue en la lista hasta que se va
  const [orden, setOrden] = useState<readonly string[]>([]);
  const nuevas = Object.keys(seleccion).filter((id) => seleccion[id]?.length && !orden.includes(id));
  if (nuevas.length) setOrden([...orden, ...nuevas]);
  return (
    <Fichas>
      {propias}
      {orden.map((id) => {
        const c = categorias.find((x) => x.id === id);
        return c ? (
          <FichaCategoria
            key={id}
            categoria={c}
            valores={seleccion[id] ?? SIN_VALORES}
            onQuitar={() => onSeleccion(conValores(seleccion, c, new Set()))}
            onIda={() => setOrden((o) => o.filter((x) => x !== id))}
          />
        ) : null;
      })}
      {children}
    </Fichas>
  );
}

/** Lo elegido en pocas palabras: uno o dos nombres, «Altamira y 3 más» o «todos menos Altamira». */
function enPalabras({ opciones }: CategoriaFiltro, valores: readonly string[]): string {
  const nombres = valores.map((v) => opciones.find((o) => o.valor === v)?.etiqueta ?? v);
  const faltan = opciones.filter((o) => !valores.includes(o.valor));
  if (nombres.length > 2 && faltan.length === 1) return `todos menos ${faltan[0]?.etiqueta}`;
  return nombres.length <= 2 ? nombres.join(', ') : `${nombres[0]} y ${nombres.length - 1} más`;
}

/** Quitar una ficha le pasa el foco a la de al lado y, si era la última, al botón de los filtros. */
function pasarFoco(ficha: HTMLElement | null) {
  if (!ficha?.contains(document.activeElement)) return;
  const vecina = [ficha.nextElementSibling, ficha.previousElementSibling].find((x) =>
    x?.matches('.ob-ficha:not([data-estado="saliendo"])'),
  );
  const boton = ficha.closest('.ob-barra-herramientas, .ob-pagina, body')?.querySelector('[data-boton-filtros]');
  (vecina?.querySelector('button') ?? (boton as HTMLElement | null))?.focus({ preventScroll: true });
}

/** La ficha de una categoría. Sin valores se despide y avisa cuando ya se fue. */
function FichaCategoria({
  categoria,
  valores,
  onQuitar,
  onIda,
}: {
  categoria: CategoriaFiltro;
  valores: readonly string[];
  onQuitar: () => void;
  onIda: () => void;
}) {
  const ficha = useRef<HTMLSpanElement>(null);
  const hay = valores.length > 0;
  // Mientras sale sigue diciendo lo que decía
  const [ultimos, setUltimos] = useState(valores);
  if (hay && valores !== ultimos) setUltimos(valores);
  const irse = useEffectEvent(() => {
    // Las demás se corren hasta cerrar el hueco
    const otras = [...(ficha.current?.parentElement?.children ?? [])].filter((x) => x !== ficha.current);
    motor.movimiento.deslizar(otras, () => flushSync(onIda));
  });
  useEffect(() => {
    if (hay) return;
    const espera = motor.movimiento.reducido() ? 0 : motor.movimiento.tiempo('--t-salida', 140);
    const reloj = setTimeout(irse, espera);
    return () => clearTimeout(reloj);
  }, [hay]);
  const nombres = ultimos.map((v) => categoria.opciones.find((o) => o.valor === v)?.etiqueta ?? v);
  return (
    <Ficha
      ref={ficha}
      categoria={categoria.etiqueta}
      etiquetaQuitar={`Quitar filtro ${categoria.etiqueta}`}
      title={`${categoria.etiqueta}: ${nombres.join(', ')}`}
      data-categoria={categoria.id}
      data-estado={hay ? 'entrando' : 'saliendo'}
      onQuitar={() => {
        pasarFoco(ficha.current);
        onQuitar();
      }}
    >
      {enPalabras(categoria, ultimos)}
    </Ficha>
  );
}

/** @deprecated Usa `Ficha`. */
export function FichaFiltro({
  categoria,
  children,
  etiquetaQuitar,
  onQuitar,
}: {
  categoria?: string;
  children: ReactNode;
  etiquetaQuitar: string;
  onQuitar: () => void;
}) {
  return (
    <Ficha categoria={categoria} etiquetaQuitar={etiquetaQuitar} onQuitar={onQuitar}>
      {children}
    </Ficha>
  );
}

/* --- El botón y su lista ------------------------------------------------------------------------------ */

export interface PropsBotonFiltros extends FiltrosTabla {
  /** Desde cuántas opciones una categoría trae su propia búsqueda. */
  umbralBusqueda?: number;
  seleccionarTodo?: AlcanceSeleccionarTodo;
}

/** «Filtros»: abre la lista de categorías y sus valores, y dice cuántos hay puestos. */
export function BotonFiltros({
  categorias,
  seleccion,
  onSeleccion,
  umbralBusqueda = 6,
  seleccionarTodo = 'todas',
}: PropsBotonFiltros) {
  const id = useId();
  const [abierto, setAbierto] = useState(false);
  const [elegida, setElegida] = useState(categorias[0]?.id);
  const [busqueda, setBusqueda] = useState('');
  const categoria = categorias.find((c) => c.id === elegida) ?? categorias[0];
  if (!categoria) return null;

  const total = categorias.reduce((n, c) => n + (seleccion[c.id]?.length ?? 0), 0);
  const elegidos = new Set(seleccion[categoria.id]);
  const conBusqueda = categoria.opciones.length >= umbralBusqueda;
  const termino = conBusqueda ? normalizarTexto(busqueda) : '';
  const visibles = categoria.opciones.filter(
    (o) => !termino || normalizarTexto(o.etiqueta).includes(termino),
  );
  // La casilla dice lo mismo que marca «Seleccionar todo»
  const alcance = seleccionarTodo === 'todas' ? categoria.opciones : visibles;
  const cuantos = alcance.filter((o) => elegidos.has(o.valor)).length;
  const buscarEn = `Buscar en ${categoria.etiqueta.toLowerCase()}`;

  const mostrar = (nueva: string | undefined) => {
    setElegida(nueva);
    setBusqueda('');
  };
  const fijar = (valores: ReadonlySet<string>) => onSeleccion(conValores(seleccion, categoria, valores));
  // Las categorías son pestañas: flechas, Inicio y Fin
  const alTeclear = (e: KeyboardEvent<HTMLElement>) => {
    const n = categorias.length;
    const i = categorias.indexOf(categoria);
    const destino = {
      ArrowDown: (i + 1) % n,
      ArrowRight: (i + 1) % n,
      ArrowUp: (i - 1 + n) % n,
      ArrowLeft: (i - 1 + n) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    mostrar(categorias[destino]?.id);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[destino]?.focus();
  };

  return (
    <Emergente
      open={abierto}
      onOpenChange={(si) => {
        setAbierto(si);
        if (!si) setBusqueda('');
      }}
    >
      <EmergenteDisparador asChild>
        <Boton contador={total} data-filtrando={total ? '' : undefined} data-boton-filtros="">
          <IconoFiltro tamano={16} />
          Filtros
        </Boton>
      </EmergenteDisparador>
      <EmergenteContenido sinRelleno className="ob-filtros" aria-label="Filtros">
        <div className="ob-filtros__cuerpo">
          <div
            className="ob-filtros__categorias"
            role="tablist"
            aria-orientation="vertical"
            aria-label="Categorías"
            onKeyDown={alTeclear}
          >
            {categorias.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                id={`${id}-${c.id}`}
                className="ob-filtros__categoria"
                aria-selected={c === categoria}
                aria-controls={`${id}-panel`}
                tabIndex={c === categoria ? 0 : -1}
                onClick={() => mostrar(c.id)}
              >
                {c.icono}
                <span className="ob-filtros__categoria-texto">{c.etiqueta}</span>
                {seleccion[c.id]?.length ? <Contador>{seleccion[c.id]?.length}</Contador> : null}
              </button>
            ))}
          </div>
          <div
            className="ob-filtros__panel"
            role="tabpanel"
            id={`${id}-panel`}
            aria-labelledby={`${id}-${categoria.id}`}
          >
            {conBusqueda ? (
              <div className="ob-filtros__buscar">
                <IconoBuscar tamano={14} />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder={buscarEn}
                  aria-label={buscarEn}
                />
              </div>
            ) : null}
            <div className="ob-filtros__lista">
              <label className="ob-filtros__opcion ob-filtros__opcion--todo">
                <Casilla
                  checked={
                    cuantos > 0 && cuantos < alcance.length
                      ? 'indeterminate'
                      : cuantos > 0 && cuantos === alcance.length
                  }
                  onCheckedChange={() =>
                    fijar(
                      aplicarSeleccionarTodo(
                        categoria.opciones,
                        visibles,
                        elegidos,
                        seleccionarTodo,
                      ),
                    )
                  }
                />
                Seleccionar todo
              </label>
              <div className="ob-filtros__division" />
              {visibles.map((o) => (
                <label key={o.valor} className="ob-filtros__opcion">
                  <Casilla
                    checked={elegidos.has(o.valor)}
                    onCheckedChange={(si) => {
                      const nuevos = new Set(elegidos);
                      if (si) nuevos.add(o.valor);
                      else nuevos.delete(o.valor);
                      fijar(nuevos);
                    }}
                  />
                  <span className="ob-filtros__opcion-texto">{o.etiqueta}</span>
                  {o.nota ? <span className="ob-texto-3">{o.nota}</span> : null}
                  {o.cuenta === undefined ? null : (
                    <span className="ob-filtros__cuenta">{formatearNumero(o.cuenta)}</span>
                  )}
                </label>
              ))}
              {visibles.length === 0 ? (
                <p className="ob-filtros__vacio">{termino ? 'Sin resultados' : 'Sin opciones'}</p>
              ) : null}
            </div>
          </div>
        </div>
        <div className="ob-filtros__pie">
          <span className="ob-filtros__resumen">
            {total === 0
              ? 'Sin filtros activos'
              : `${total} ${total === 1 ? 'valor elegido' : 'valores elegidos'}`}
          </span>
          <Boton
            variante="fantasma"
            tamano="sm"
            disabled={total === 0}
            onClick={() => onSeleccion({})}
          >
            Limpiar
          </Boton>
          <EmergenteCerrar asChild>
            <Boton variante="primario" tamano="sm">
              Listo
            </Boton>
          </EmergenteCerrar>
        </div>
      </EmergenteContenido>
    </Emergente>
  );
}
