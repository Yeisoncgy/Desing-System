import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../lib/cn';
import { useUltimo } from '../lib/controlado';
import { motor } from '../motor';

/*
 * Árbol: lo que tiene hijos. Y Division: dos paneles que se reparten la pantalla con una junta que
 * se arrastra. Suelen ir juntos.
 *
 *   <Division cajas etiqueta="Ancho del árbol" inicial={37} min={28} max={60} recordar="centros">
 *     <Arbol bandeja etiqueta="Centros de costo" valor={id} onValor={fijarId} nodos={[
 *       { id: 'operacion', texto: 'Operación', icono: <IconoCarpeta />, abierto: true, hijos: [
 *         { id: 'norte', texto: 'Bodega norte', meta: <><Progreso fina valor={0.65} /><span>65 %</span></> },
 *       ] },
 *     ]} />
 *     <Detalle id={id} />
 *   </Division>
 *
 * Lo elegido es una pieza que se desliza de fila en fila, también cuando `valor` cambia desde afuera.
 *
 * Teclado del árbol: derecha abre o baja, izquierda cierra o sube, escribir salta al nombre, Enter
 * elige y * abre los hermanos.
 */
export interface NodoArbol {
  id: string;
  texto: string;
  icono?: ReactNode;
  /** A la derecha: cuántos tiene dentro, un valor, o una barra fina con su número. */
  meta?: ReactNode;
  hijos?: readonly NodoArbol[];
  /** Empieza abierto. */
  abierto?: boolean;
}

export interface PropsArbol {
  etiqueta: string;
  nodos: readonly NodoArbol[];
  /** El nodo elegido. */
  valor?: string | null;
  onValor?: (id: string, nodo: NodoArbol) => void;
  /** Alguien abrió o cerró una rama; sirve para traer sus hijos en ese momento. */
  onAbrir?: (id: string, abierto: boolean) => void;
  /** Hundido y en su propia caja. Sin ella va sobre lo que haya debajo. */
  bandeja?: boolean;
  className?: string;
}

const buscar = (nodos: readonly NodoArbol[], id: string): NodoArbol | undefined => {
  for (const n of nodos) {
    const hallado = n.id === id ? n : n.hijos && buscar(n.hijos, id);
    if (hallado) return hallado;
  }
  return undefined;
};

export function Arbol({ etiqueta, nodos, valor, onValor, onAbrir, bandeja, className }: PropsArbol) {
  const caja = useRef<HTMLUListElement>(null);
  const ultimo = useUltimo({ nodos, onValor, onAbrir });

  useLayoutEffect(() => {
    const arbol = caja.current;
    if (!arbol) return;
    // Lo elegido manda desde afuera. Sus padres se abren para que se vea
    if (valor !== undefined) {
      for (const li of arbol.querySelectorAll<HTMLElement>('[role="treeitem"]')) {
        if (li.dataset.id === valor) li.setAttribute('aria-selected', 'true');
        else li.removeAttribute('aria-selected');
      }
      let padre = arbol.querySelector('[aria-selected="true"]')?.parentElement?.closest('[role="treeitem"]');
      while (padre) {
        padre.setAttribute('aria-expanded', 'true');
        padre = padre.parentElement?.closest('[role="treeitem"]');
      }
    }
    // Niveles, sangrías, flechas y la pieza que marca lo elegido son del motor
    motor.arbol.actualizar(arbol);
  }, [valor, nodos]);

  useEffect(() => {
    const arbol = caja.current;
    if (!arbol) return;
    const alElegir = (e: Event) => {
      const { id } = (e as CustomEvent<{ id: string }>).detail;
      const nodo = buscar(ultimo.current.nodos, id);
      if (nodo) ultimo.current.onValor?.(id, nodo);
    };
    const alAbrir = (e: Event) => {
      const { nodo, abierto } = (e as CustomEvent<{ nodo: HTMLElement; abierto: boolean }>).detail;
      if (nodo.dataset.id) ultimo.current.onAbrir?.(nodo.dataset.id, abierto);
    };
    arbol.addEventListener('ob:elegir', alElegir);
    arbol.addEventListener('ob:abrir', alAbrir);
    return () => {
      arbol.removeEventListener('ob:elegir', alElegir);
      arbol.removeEventListener('ob:abrir', alAbrir);
    };
  }, [ultimo]);

  return (
    <ul
      ref={caja}
      className={cn('ob-arbol', bandeja && 'ob-arbol--bandeja', className)}
      role="tree"
      aria-label={etiqueta}
      data-ob-arbol
    >
      {nodos.map((n) => (
        <Rama key={n.id} nodo={n} />
      ))}
    </ul>
  );
}

function Rama({ nodo }: { nodo: NodoArbol }) {
  // Solo dice cómo empieza: después, abrir y cerrar es del motor
  const [abierto] = useState(nodo.abierto ?? false);
  return (
    <li role="treeitem" data-id={nodo.id} aria-expanded={nodo.hijos ? abierto : undefined}>
      <div className="ob-arbol__fila">
        {nodo.icono}
        <span className="ob-arbol__texto">{nodo.texto}</span>
        {nodo.meta == null ? null : <span className="ob-arbol__meta">{nodo.meta}</span>}
      </div>
      {nodo.hijos ? (
        <ul role="group">
          {nodo.hijos.map((h) => (
            <Rama key={h.id} nodo={h} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export interface PropsDivision {
  /** Los dos paneles, en orden. */
  children: [ReactNode, ReactNode];
  /** Qué reparte la junta: «Ancho del árbol». */
  etiqueta: string;
  /** Cuánto ocupa el primer panel al abrir, en porcentaje. */
  inicial?: number;
  min?: number;
  /** Pasado este punto, el segundo panel se pliega. */
  max?: number;
  /** Uno encima del otro. */
  vertical?: boolean;
  /** Cada panel ya es una caja (una bandeja, una tarjeta): entre ellos no va el hilo, solo de dónde agarrar. */
  cajas?: boolean;
  /** Con un nombre, el equipo recuerda la medida que dejó la persona. */
  recordar?: string;
  onCambio?: (parte: number, plegada: boolean) => void;
  className?: string;
}

export function Division({
  children,
  etiqueta,
  inicial = 60,
  min = 25,
  max = 75,
  vertical,
  cajas,
  recordar,
  onCambio,
  className,
}: PropsDivision) {
  const caja = useRef<HTMLDivElement>(null);
  const alCambiar = useUltimo(onCambio);
  // La medida de partida: de ahí en adelante la lleva el motor
  const [estilo] = useState(() => ({ '--ob-parte': `${inicial}%` }) as CSSProperties);
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const oir = (e: Event) => {
      if (e.target !== el) return; // una división dentro de otra
      const { parte, plegada } = (e as CustomEvent<{ parte: number; plegada: boolean }>).detail;
      alCambiar.current?.(parte, plegada);
    };
    el.addEventListener('ob:division', oir);
    return () => el.removeEventListener('ob:division', oir);
  }, [alCambiar]);

  return (
    <div
      ref={caja}
      className={cn('ob-division', cajas && 'ob-division--cajas', className)}
      data-ob-division={vertical ? 'vertical' : ''}
      data-min={min}
      data-max={max}
      data-recordar={recordar}
      style={estilo}
    >
      <div className="ob-division__panel">{children[0]}</div>
      <div className="ob-divisor" role="separator" tabIndex={0} aria-label={etiqueta} />
      <div className="ob-division__panel">{children[1]}</div>
    </div>
  );
}
