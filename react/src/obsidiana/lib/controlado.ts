import {
  type Ref,
  type RefCallback,
  type RefObject,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

/**
 * Un valor que puede llevar quien usa la pieza (controlado) o la propia pieza.
 *
 *   const [abierto, fijarAbierto] = useControlado(props.abierto, false, props.onAbiertoCambio);
 */
export function useControlado<T>(
  valor: T | undefined,
  inicial: T,
  onCambio?: (valor: T) => void,
): [T, (valor: T) => void] {
  const [interno, setInterno] = useState(inicial);
  const actual = valor === undefined ? interno : valor;
  const fijar = (nuevo: T) => {
    if (valor === undefined) setInterno(nuevo);
    if (!Object.is(nuevo, actual)) onCambio?.(nuevo);
  };
  return [actual, fijar];
}

/** Une varias referencias en una: la propia de la pieza y la que pasa quien la usa. */
export function useRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return useMemo(
    () => (nodo: T | null) => {
      const limpiar = refs.map((ref) => {
        if (typeof ref === 'function') return ref(nodo);
        if (ref) ref.current = nodo;
        return undefined;
      });
      return () => {
        refs.forEach((ref, i) => {
          const fin = limpiar[i];
          if (typeof fin === 'function') fin();
          else if (typeof ref === 'function') ref(null);
          else if (ref) ref.current = null;
        });
      };
    },
    refs,
  );
}

/** Lo último que se pintó, para leerlo desde un temporizador o un evento del motor. */
export function useUltimo<T>(valor: T): RefObject<T> {
  const ref = useRef(valor);
  useLayoutEffect(() => {
    ref.current = valor;
  });
  return ref;
}
