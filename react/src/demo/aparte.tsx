import { type ComponentType, useEffect, useState } from 'react';

/*
 * Lo que baja aparte, cuando hace falta: una pantalla, la ventana de un pedido.
 *
 *   const Pedidos = aparte(() => import('./paginas/Pedidos').then((m) => m.Pedidos));
 *   Pedidos.traer();   // para tenerla antes de que la pidan
 *
 * Es lazy() sin su espera: aunque el archivo ya esté aquí, React deja 300 ms en blanco antes de enseñar lo
 * que llegó tarde. Así, lo que ya bajó se pinta de una.
 */
export function aparte<P extends object>(importar: () => Promise<ComponentType<P>>) {
  let lista: ComponentType<P> | undefined;
  const traer = async () => {
    lista = await importar();
  };
  function Aparte(props: P) {
    const [Pieza, setPieza] = useState(() => lista);
    useEffect(() => {
      if (!Pieza) void traer().then(() => setPieza(() => lista));
    }, [Pieza]);
    return Pieza ? <Pieza {...props} /> : null;
  }
  return Object.assign(Aparte, { traer });
}
