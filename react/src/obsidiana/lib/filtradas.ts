import { useMemo, useState } from 'react';

const NINGUNA: ReadonlySet<string> = new Set();

/**
 * Las filas que pasan el filtro y las que ya se estaban viendo. Completar un pedido con «Vencidos» puesto no lo
 * quita de la vista: se ve cambiar y se puede deshacer. Al pedir otro filtro se escogen de nuevo. `cumple` va en
 * un useMemo: el filtro es otro cuando la función es otra.
 *
 *   const cumple = useMemo(() => {
 *     const dice = busca(texto); // crearBuscador
 *     return (p: Pedido) => dice(p) && (estado === 'todos' || p.estado === estado);
 *   }, [texto, estado]);
 *   const [visibles, dejarVer] = useFiltradas(pedidos, idDe, cumple);
 *
 * `dejarVer(id)` pone a la vista una que no pasa: la que se acaba de crear.
 */
export function useFiltradas<T>(
  filas: readonly T[],
  idFila: (fila: T) => string,
  cumple: (fila: T) => boolean,
): [visibles: readonly T[], dejarVer: (id: string) => void] {
  const [vistas, setVistas] = useState({ cumple, ids: NINGUNA });
  const siguen = vistas.cumple === cumple ? vistas.ids : NINGUNA;
  const visibles = useMemo(
    () => filas.filter((f) => siguen.has(idFila(f)) || cumple(f)),
    [filas, siguen, cumple],
  );
  if (vistas.cumple !== cumple || visibles.some((f) => !siguen.has(idFila(f)))) {
    setVistas({ cumple, ids: new Set(visibles.map(idFila)) });
  }
  return [visibles, (id) => setVistas((v) => ({ ...v, ids: new Set(v.ids).add(id) }))];
}
