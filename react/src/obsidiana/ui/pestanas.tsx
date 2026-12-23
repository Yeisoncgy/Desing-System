import { Tabs } from 'radix-ui';
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type RefObject,
  use,
  useLayoutEffect,
  useRef,
} from 'react';
import { cn } from '../lib/cn';
import { useControlado, useRefs } from '../lib/controlado';
import { useIndicador } from '../lib/indicador';
import { motor } from '../motor';

/*
 * Pestañas: partes de una misma cosa. El guion bajo de la marca dice dónde estás y se estira al
 * pasar de una a otra, y lo de abajo entra por el lado hacia donde se va. Si no caben, la fila se
 * desliza y la elegida queda al centro.
 *
 *   <Pestanas valorInicial="resumen">
 *     <PestanasLista aria-label="Secciones">
 *       <Pestana value="resumen">Resumen</Pestana>
 *       <Pestana value="pagos" cuenta={12}>Pagos</Pestana>
 *     </PestanasLista>
 *     <PestanaContenido value="resumen">…</PestanaContenido>
 *     <PestanaContenido value="pagos">…</PestanaContenido>
 *   </Pestanas>
 */
type AspectoPestanas = 'linea' | 'pildora';
const Contexto = createContext<{ valor: string; aspecto: AspectoPestanas }>({
  valor: '',
  aspecto: 'linea',
});

export interface PropsPestanas
  extends Omit<ComponentProps<typeof Tabs.Root>, 'value' | 'onValueChange' | 'defaultValue'> {
  valor?: string;
  valorInicial?: string;
  onCambio?: (valor: string) => void;
  /** `linea`: el cursor bajo la palabra. `pildora`: un carril con su tecla. */
  aspecto?: AspectoPestanas;
}

export function Pestanas({
  valor,
  valorInicial = '',
  onCambio,
  aspecto = 'linea',
  ...props
}: PropsPestanas) {
  const [actual, fijar] = useControlado(valor, valorInicial, onCambio);
  return (
    <Contexto value={{ valor: actual, aspecto }}>
      <Tabs.Root value={actual} onValueChange={fijar} {...props} />
    </Contexto>
  );
}

/** El panel que se abre entra por el lado hacia donde se va, y la pestaña elegida queda a la vista. */
export function useCambioDePestana(
  lista: RefObject<HTMLElement | null>,
  valor: string,
  vertical = false,
) {
  const previa = useRef(-1);
  useLayoutEffect(() => {
    const fila = lista.current;
    const todas = [...(fila?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])];
    const i = todas.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    const elegida = todas[i];
    if (!fila || !elegida) return;
    const lado = String(previa.current < 0 ? 0 : Math.sign(i - previa.current));
    previa.current = i;
    const panel = document.getElementById(elegida.getAttribute('aria-controls') ?? '');
    panel?.style.setProperty('--ob-dx', vertical ? '0' : lado);
    panel?.style.setProperty('--ob-dy', vertical ? lado : '0');
    if (fila.scrollWidth <= fila.clientWidth) return;
    fila.scrollTo({
      left: elegida.offsetLeft - (fila.clientWidth - elegida.offsetWidth) / 2,
      behavior: motor.movimiento.reducido() ? 'auto' : 'smooth',
    });
  }, [valor, lista, vertical]);
}

export function PestanasLista({
  className,
  children,
  ref,
  ...props
}: ComponentProps<typeof Tabs.List>) {
  const { valor, aspecto } = use(Contexto);
  const pildora = aspecto === 'pildora';
  const { caja, pieza } = useIndicador<HTMLDivElement>(
    '[aria-selected="true"]',
    valor,
    pildora ? 'caja' : 'linea',
  );
  const refs = useRefs(ref, caja);
  useCambioDePestana(caja, valor);
  return (
    <Tabs.List
      ref={refs}
      className={cn('ob-pestanas', pildora && 'ob-pestanas--pildora', className)}
      data-ob-listo=""
      {...props}
    >
      {children}
      <span ref={pieza} className="ob-pestanas__indicador" aria-hidden />
    </Tabs.List>
  );
}

export function Pestana({
  className,
  children,
  cuenta,
  ...props
}: ComponentProps<typeof Tabs.Trigger> & { cuenta?: ReactNode }) {
  return (
    <Tabs.Trigger className={cn('ob-pestana', className)} {...props}>
      {children}
      {cuenta === undefined ? null : <span className="ob-pestana__cuenta">{cuenta}</span>}
    </Tabs.Trigger>
  );
}

export function PestanaContenido({ className, ...props }: ComponentProps<typeof Tabs.Content>) {
  return <Tabs.Content className={cn('ob-panel-pestana', className)} {...props} />;
}
