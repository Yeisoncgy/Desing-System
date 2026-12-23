import { type Dispatch, type SetStateAction, useSyncExternalStore } from 'react';
import { aviso, finMes, inicioMes, type Periodo, type SeleccionFiltros } from '../obsidiana';
import { HISTORIA, HOY, PEDIDOS, type Pedido } from './datos';

/*
 * Lo que comparten las pantallas de la muestra. Vive fuera de ellas: lo que se crea o se edita en Pedidos lo
 * ven el Panel, la barra lateral y la paleta, y al volver a una pantalla sigue como se dejó. En una
 * herramienta de verdad es lo que llega del servidor.
 *
 *   const [pedidos, setPedidos] = usePedidos();   // igual que un useState
 */
function compartido<T>(inicial: T) {
  let valor = inicial;
  const oyentes = new Set<() => void>();
  const suscribir = (avisar: () => void) => {
    oyentes.add(avisar);
    return () => void oyentes.delete(avisar);
  };
  const fijar: Dispatch<SetStateAction<T>> = (nuevo) => {
    valor = typeof nuevo === 'function' ? (nuevo as (antes: T) => T)(valor) : nuevo;
    for (const avisar of oyentes) avisar();
  };
  return () => [useSyncExternalStore(suscribir, () => valor), fijar] as const;
}

/** Los de diciembre: con ellos trabaja la pantalla Pedidos. */
export const usePedidos = compartido(PEDIDOS);
/** Los de octubre y noviembre. También se editan, al pedir una semana de esas. */
export const useHistoria = compartido(HISTORIA);

/** Cambia unos pedidos, sean del mes o de antes. */
export function useCambiarPedidos() {
  const [, setPedidos] = usePedidos();
  const [, setHistoria] = useHistoria();
  return (ids: readonly string[], como: (p: Pedido) => Pedido) => {
    const cuales = new Set(ids);
    const pasar = (lista: readonly Pedido[]) =>
      lista.some((p) => cuales.has(p.id)) ? lista.map((p) => (cuales.has(p.id) ? como(p) : p)) : lista;
    setPedidos(pasar);
    setHistoria(pasar);
  };
}

/**
 * Guarda lo que se cambió en la ventana de un pedido, desde la pantalla que sea, y se puede deshacer.
 * `alPoner` recibe los datos que cambiaron, también al deshacer: para señalar dónde.
 */
export function useGuardarPedido(alPoner?: (id: string, claves: readonly string[]) => void) {
  const cambiar = useCambiarPedidos();
  return (antes: Pedido, nuevo: Pedido) => {
    const claves = (Object.keys(nuevo) as (keyof Pedido)[]).filter((k) => nuevo[k] !== antes[k]);
    if (!claves.length) return;
    const poner = (de: Pedido) => {
      const suyo = Object.fromEntries(claves.map((k) => [k, de[k]]));
      cambiar([antes.id], (p) => ({ ...p, ...suyo }));
      alPoner?.(antes.id, claves);
    };
    poner(nuevo);
    aviso.exito(`${antes.id} guardado`, { accion: { texto: 'Deshacer', hacer: () => poner(antes) } });
  };
}

/** Lo que se estaba viendo en Pedidos. */
export interface VistaPedidos {
  texto: string;
  estado: string;
  filtros: SeleccionFiltros;
}
export const TODO_A_LA_VISTA: VistaPedidos = { texto: '', estado: 'todos', filtros: {} };
export const useVistaPedidos = compartido(TODO_A_LA_VISTA);

export const ESTE_MES: Periodo = { desde: inicioMes(HOY), hasta: finMes(HOY) };
/** El periodo que se estaba mirando en el Panel. */
export const usePeriodo = compartido(ESTE_MES);
/** Cuánto se ha resuelto hoy en «Hay que mirar». */
export const useResueltos = compartido(3);
