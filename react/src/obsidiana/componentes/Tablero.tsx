import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal, flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { cn } from '../lib/cn';
import { useRefs, useUltimo } from '../lib/controlado';
import { usePrimeraAparicion } from '../lib/movimiento';
import { motor, type TonoTarea } from '../motor';

/*
 * Tablero: columnas hundidas y fichas que se levantan para cambiar de sitio. Con el ratón, el dedo,
 * el teclado (Espacio levanta, flechas llevan, Espacio suelta) o el menú de cada ficha.
 *
 *   const nuevo = useRef<HTMLButtonElement>(null);
 *   <Boton ref={nuevo} onClick={agregar}>Nuevo despacho</Boton>
 *   <Tablero etiqueta="Despachos" columnas={columnas} naceDe={nuevo} onMover={guardar} onAbrir={abrir}
 *     onMenu={(id) => [{ texto: `Copiar ${id}`, icono: <IconoCopiar />, hacer: () => motor.copiar(id) }]}>
 *     {(d) => (
 *       <FichaTablero codigo={d.id} cliente={d.cliente} titulo={d.que} avance={d.avance}
 *         pie={<><Estado estado="en-curso">En bodega</Estado><Avatar iniciales="AN" tamano="sm" /></>} />
 *     )}
 *   </Tablero>
 *
 * Las fichas las mueve el motor y React pinta lo que llevan dentro: por eso una ficha conserva el
 * foco y termina su viaje aunque el estado cambie a mitad de camino. En `onMover` actualiza tus
 * datos; si devuelves `false`, o una promesa que da `false`, la ficha vuelve a donde estaba. Si
 * después la devuelven tus datos (un «Deshacer»), hace el viaje de regreso.
 *
 * El Tab entra a una sola ficha y las flechas pasan a las demás: no les pongas `tabIndex`. Para
 * escribir una ahí mismo, pinta un `<input type="text">` en lugar del título.
 *
 * Que se vuelva un cronograma: los dos montados, `hidden` en el que no se ve y el mismo id en los dos.
 *
 *   motor.movimiento.mudar(tablero.current, cronograma.current, () => flushSync(() => setVista('cronograma')));
 */
export interface ColumnaTablero<T> {
  id: string;
  titulo: string;
  fichas: readonly T[];
  /** Cuántas admite: un guion por puesto, y en ámbar la que sobra. No impide soltarla. */
  tope?: number;
  /** Lo que dice cuando no hay nada: «Nada por hacer». */
  vacio?: string;
  /** Un botón a la derecha del título. */
  acciones?: ReactNode;
}

export interface MovimientoTablero {
  id: string;
  de: string;
  a: string;
  /** Su lugar en la columna, desde 0. */
  puesto: number;
}

export interface AccionFicha {
  texto: string;
  icono?: ReactNode;
  /** La tecla que hace lo mismo sobre la ficha: «Enter». Aquí solo se lee. */
  atajo?: string;
  hacer: () => void;
}

export interface PropsTablero<T extends { id: string }>
  extends Omit<ComponentProps<'div'>, 'children'> {
  /** Qué se está moviendo, para el lector de pantalla. */
  etiqueta: string;
  columnas: readonly ColumnaTablero<T>[];
  children: (ficha: T) => ReactNode;
  onMover?: (m: MovimientoTablero) => unknown;
  /** Clic o Enter sobre una ficha. `ficha` sirve de origen a la ventana que se abra. */
  onAbrir?: (id: string, ficha: HTMLElement) => void;
  /** Lo que va en el menú de una ficha, antes de «Mover a». */
  onMenu?: (id: string, ficha: HTMLElement) => readonly AccionFicha[];
  /** El botón que crea fichas: la nueva sale de él y cae en su columna. Si hay varios, apunta la ref al que se pulsó. */
  naceDe?: RefObject<Element | null>;
  /** Ocupa el alto que le den y las columnas llegan hasta abajo. */
  lleno?: boolean;
  nivel?: 2 | 3 | 4;
}

const FICHA = 'ob-ficha-kanban';
const fichasDe = (caja: Element) => [...caja.querySelectorAll<HTMLElement>(`.${FICHA}:not([data-fantasma])`)];

/** Un icono de React ya dibujado, para el menú que escribe el motor. */
function dibujar(icono: ReactNode): Element | null {
  const caja = document.createElement('div');
  flushSync(() => createRoot(caja).render(icono));
  return caja.firstElementChild;
}

export function Tablero<T extends { id: string }>({
  etiqueta,
  columnas,
  children,
  onMover,
  onAbrir,
  onMenu,
  naceDe,
  lleno,
  nivel = 3,
  className,
  hidden,
  ref,
  ...props
}: PropsTablero<T>) {
  const caja = useRef<HTMLDivElement>(null);
  const refs = useRefs(caja, ref);
  const [sitios] = useState(() => new Map<string, HTMLLIElement>());
  const [, repintar] = useState(0);
  const pintadas = useRef(new Map<string, ReactNode>());
  const montado = useRef(false);
  const estrena = useRef(usePrimeraAparicion(`tablero/${etiqueta}`) && !hidden);
  const eventos = useUltimo({ onMover, onAbrir, onMenu });
  const Titulo = `h${nivel}` as const;

  const sitioDe = (id: string) => {
    let li = sitios.get(id);
    if (!li) {
      li = document.createElement('li');
      li.className = FICHA;
      li.dataset.id = id;
      sitios.set(id, li);
    }
    return li;
  };
  const fichas = new Map(columnas.flatMap((c) => c.fichas.map((f) => [f.id, children(f)] as const)));
  // La que se acaba de ir sigue pintada hasta que las demás midan de dónde salen; vacía, saltarían
  for (const id of sitios.keys()) if (!fichas.has(id)) fichas.set(id, pintadas.current.get(id));

  // Lleva cada ficha a la columna y al puesto que dicen los datos. Si ya está ahí, no la toca.
  useLayoutEffect(() => {
    const tablero = caja.current;
    if (!tablero) return;
    let reloj = 0;
    const colocar = () => {
      // Hay una en la mano: se espera a que la suelten
      if (tablero.querySelector('[data-arrastrada]:not([data-fantasma])')) {
        reloj = window.setTimeout(colocar, 160);
        return;
      }
      const listas = new Map(
        [...tablero.querySelectorAll('.ob-columna')].map((c) => [
          c.getAttribute('data-columna'),
          c.querySelector('.ob-columna__lista'),
        ]),
      );
      const enSuSitio = () =>
        columnas.every((c) => {
          const lista = listas.get(c.id);
          const hoy = lista ? fichasDe(lista) : [];
          return hoy.length === c.fichas.length && c.fichas.every((f, i) => hoy[i]?.dataset.id === f.id);
        });
      const ordenar = () => {
        const vigentes = new Set<string>();
        for (const c of columnas) {
          const lista = listas.get(c.id);
          c.fichas.forEach((f, i) => {
            vigentes.add(f.id);
            const li = sitioDe(f.id);
            const ahi = lista ? fichasDe(lista)[i] : undefined;
            if (lista && ahi !== li) lista.insertBefore(li, ahi ?? null);
          });
        }
        for (const [id, li] of sitios) {
          if (vigentes.has(id)) continue;
          li.remove();
          sitios.delete(id);
          repintar((n) => n + 1);
        }
      };

      if (!enSuSitio()) {
        const cambian = columnas.flatMap((c) =>
          c.fichas.flatMap((f, puesto) => {
            const de = sitioDe(f.id).closest<HTMLElement>('.ob-columna')?.dataset.columna;
            return de === c.id ? [] : { id: f.id, columna: c.id, puesto, nueva: !de };
          }),
        );
        const [una] = cambian;
        const vacio = fichasDe(tablero).length === 0;
        if (vacio && (!montado.current || cambian.length > 1)) {
          ordenar();
          // La ola pasa de una columna a la siguiente, solo la primera vez que se ve este tablero
          if (estrena.current) for (const lista of listas.values()) if (lista) motor.escalonar(lista);
          estrena.current = false;
        } else if (una && cambian.length === 1) {
          // Una sola que llega o que cambia de columna hace su viaje; si son varias, todas se deslizan
          const { id, columna, puesto, nueva } = una;
          if (!nueva) motor.tablero.mover(tablero, id, columna, puesto, { callado: true });
          else if (naceDe) motor.tablero.recibir(tablero, sitioDe(id), { columna, puesto, desde: naceDe.current });
        }
        if (!enSuSitio()) motor.movimiento.deslizar(fichasDe(tablero), ordenar);
      }
      montado.current = true;
      pintadas.current = fichas;
      motor.tablero.actualizar(tablero);
    };
    colocar();
    return () => clearTimeout(reloj);
  });

  useEffect(() => {
    const tablero = caja.current;
    if (!tablero) return;
    const alMover = async (e: Event) => {
      const { id, de, a, puesto, devolver } = (
        e as CustomEvent<MovimientoTablero & { devolver: () => void }>
      ).detail;
      try {
        if ((await eventos.current.onMover?.({ id, de, a, puesto })) === false) devolver();
      } catch (error) {
        devolver();
        throw error;
      }
    };
    const alAbrir = (e: Event) => {
      const { id, ficha } = (e as CustomEvent<{ id: string; ficha: HTMLElement }>).detail;
      eventos.current.onAbrir?.(id, ficha);
    };
    const alMenu = (e: Event) => {
      const { id, ficha, acciones } = (
        e as CustomEvent<{ id: string; ficha: HTMLElement; acciones: object[] }>
      ).detail;
      for (const { texto, icono, atajo, hacer } of eventos.current.onMenu?.(id, ficha) ?? [])
        acciones.push({ texto, atajo, icono: icono && dibujar(icono), hacer });
    };
    tablero.addEventListener('ob:mover', alMover);
    tablero.addEventListener('ob:abrir', alAbrir);
    tablero.addEventListener('ob:menu', alMenu);
    return () => {
      tablero.removeEventListener('ob:mover', alMover);
      tablero.removeEventListener('ob:abrir', alAbrir);
      tablero.removeEventListener('ob:menu', alMenu);
    };
  }, [eventos]);

  return (
    <>
      <div
        ref={refs}
        className={cn('ob-tablero', className)}
        data-ob-tablero
        data-lleno={lleno ? '' : undefined}
        role="group"
        aria-label={etiqueta}
        hidden={hidden}
        {...props}
      >
        {columnas.map((c) => (
          <section key={c.id} className="ob-columna" data-columna={c.id} data-tope={c.tope}>
            <header className="ob-columna__cabeza">
              <Titulo className="ob-columna__titulo">{c.titulo}</Titulo>
              {/* La cuenta la lleva el motor: cambia mientras la ficha va en la mano */}
              <span className="ob-columna__cuenta" />
              {c.acciones}
            </header>
            <ul className="ob-columna__lista" data-vacio={c.vacio ?? 'Nada aquí'} />
          </section>
        ))}
      </div>
      {[...fichas].map(([id, contenido]) => createPortal(contenido, sitioDe(id), id))}
    </>
  );
}

export interface PropsFichaTablero {
  codigo?: ReactNode;
  /** Junto al código, más apagado: de quién es. */
  cliente?: ReactNode;
  titulo: ReactNode;
  /** A la izquierda la fecha o el estado; lo último va a la derecha. */
  pie?: ReactNode;
  /** De 0 a 1: lo que va hecho, en el borde de abajo. */
  avance?: number;
  /** El color de ese avance, el mismo que lleva su barra en un cronograma. */
  tono?: TonoTarea;
  /** Un filtro la deja por fuera: sigue en su sitio, más tenue. */
  apagada?: boolean;
}

/** Lo que suele llevar una ficha. Si necesitas otra cosa, escribe lo tuyo en su lugar. */
export function FichaTablero({
  codigo,
  cliente,
  titulo,
  pie,
  avance = 0,
  tono = 'en-curso',
  apagada = false,
}: PropsFichaTablero) {
  const nombre = useRef<HTMLParagraphElement>(null);
  // La ficha es del motor; lo que se ve en toda ella se le escribe a ella y no a lo de adentro
  useLayoutEffect(() => {
    const ficha = nombre.current?.parentElement;
    if (!ficha) return;
    ficha.style.setProperty('--ob-avance', String(avance));
    ficha.dataset.serie = String(tono);
    ficha.toggleAttribute('data-apagada', apagada);
  }, [avance, tono, apagada]);
  return (
    <>
      {codigo || cliente ? (
        <p className="ob-ficha-kanban__antetitulo">
          {codigo ? <span className="ob-codigo">{codigo}</span> : null}
          {cliente}
        </p>
      ) : null}
      <p ref={nombre} className="ob-ficha-kanban__titulo">
        {titulo}
      </p>
      {pie ? <div className="ob-ficha-kanban__pie">{pie}</div> : null}
    </>
  );
}
