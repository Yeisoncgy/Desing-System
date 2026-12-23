import { Dialog } from 'radix-ui';
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useControlado, useRefs } from '../lib/controlado';
import {
  elementoDe,
  type LoCreado,
  type OrigenCapa,
  quienAbrio,
  sitioDe,
  ultimoGesto,
} from '../lib/nacer';
import { PANTALLA_CELULAR } from '../lib/pantalla';
import { motor } from '../motor';

/*
 * Lo que comparten ventana, diálogo, alerta y panel lateral. No se usa suelta.
 *
 * Radix pone los papeles, los nombres y Escape. Aquí está lo que es propio del sistema: nace de lo
 * que la abrió y vuelve ahí, deja quieto lo de atrás, recibe el foco y lo devuelve al cerrarse. Los
 * avisos siguen a mano con una ventana abierta: por eso no se usa el modo modal de Radix.
 */

interface ValorCapa {
  abierto: boolean;
  fijar: (abierto: boolean) => void;
}
const ContextoCapa = createContext<ValorCapa | null>(null);

export interface PropsCapa {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (abierto: boolean) => void;
  children?: ReactNode;
}

export function Capa({ open, defaultOpen = false, onOpenChange, children }: PropsCapa) {
  const [abierto, fijar] = useControlado(open, defaultOpen, onOpenChange);
  return (
    <ContextoCapa value={{ abierto, fijar }}>
      <Dialog.Root modal={false} open={abierto} onOpenChange={fijar}>
        {children}
      </Dialog.Root>
    </ContextoCapa>
  );
}

/* --- La pila: la de arriba manda y lo de atrás queda inerte ------------------------------------ */

const pila: HTMLElement[] = [];
const SIGUEN_A_MANO = '.ob-avisos, .ob-procesos, .ob-pista, .ob-voz';

/** Deja sin foco ni clics a los hermanos de la capa y dice cómo devolverlos. */
export function apartar(...capas: (Element | null)[]): () => void {
  const apartados = [...document.body.children].filter(
    (el) => !capas.includes(el) && !el.matches(SIGUEN_A_MANO) && !el.hasAttribute('inert'),
  );
  for (const el of apartados) el.setAttribute('inert', '');
  return () => {
    for (const el of apartados) el.removeAttribute('inert');
  };
}

/*
 * Atrás (el botón del ratón, Alt ←, el gesto del trackpad) cierra primero lo que está encima: la página
 * no cambia por debajo de una ventana.
 */
const cierres: (() => void)[] = [];
/** Mientras esté abierta, Atrás la cierra. Devuelve cómo dejar de oír. */
export function cerrarConAtras(cerrar: () => void): () => void {
  cierres.push(cerrar);
  return () => {
    cierres.splice(cierres.indexOf(cerrar), 1);
  };
}
(window as { navigation?: EventTarget }).navigation?.addEventListener('navigate', (e) => {
  const vuelve = (e as Event & { navigationType?: string }).navigationType === 'traverse';
  if (!vuelve || !cierres.length || !e.cancelable) return;
  e.preventDefault();
  cierres.at(-1)?.();
});

const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

const enfocables = (el: Element | null) =>
  [...(el?.querySelectorAll<HTMLElement>(ENFOCABLES) ?? [])].filter(
    (x) => x.tabIndex >= 0 && x.getClientRects().length && !x.closest('[hidden], [inert]'),
  );

/** Lo marcado; en una ventana, ella misma; si no, el primer control del cuerpo. */
function focoInicial(el: HTMLElement): HTMLElement {
  const marcado = el.querySelector<HTMLElement>('[data-ob-foco-inicial]');
  if (marcado) return marcado;
  if (el.matches('.ob-ventana')) return el;
  const cuerpo = el.querySelector('.ob-dialogo__cuerpo, .ob-cajon__cuerpo');
  return enfocables(cuerpo)[0] ?? el;
}

/** Devuelve el foco. Si quien abrió la capa también se está cerrando, es de quien lo abrió a él. */
export function regresar(lanzador: HTMLElement | null | undefined) {
  if (lanzador?.isConnected && !lanzador.closest('[data-estado="cerrando"]')) {
    lanzador.focus({ preventScroll: true });
  }
}

/* --- La capa ------------------------------------------------------------------------------------ */

export interface PropsCapaModal extends ComponentProps<typeof Dialog.Content> {
  /**
   * De dónde nace: un elemento o un punto. Sin decirlo, de lo que se acaba de pulsar. Con `null`
   * entra con escala y fundido.
   */
  origen?: OrigenCapa | null;
  /**
   * Lo que la capa creó: la fila, la nota, la ficha. Al cerrarse se convierte en eso en vez de volver a
   * su botón. Un ref, o una función que lo encuentre; ya tiene que estar en su sitio. Si es lo mismo que
   * había al abrir, no se creó nada y vuelve a donde nació.
   */
  cerrarHacia?: LoCreado | null;
  /** Pulsar fuera no la cierra: hay que elegir. */
  fija?: boolean;
  /** Entra desde un borde de la pantalla y no de lo que la abrió. */
  lateral?: boolean;
}

export function CapaModal({
  origen,
  cerrarHacia,
  fija,
  lateral,
  children,
  ref,
  onKeyDown,
  onEscapeKeyDown,
  ...props
}: PropsCapaModal) {
  const contexto = use(ContextoCapa);
  const abierto = contexto?.abierto ?? false;
  const [montada, setMontada] = useState(abierto);
  if (abierto && !montada) setMontada(true);

  const capa = useRef<HTMLDivElement>(null);
  const velo = useRef<HTMLDivElement>(null);
  const procedencia = useRef<OrigenCapa | null>(null);
  const habia = useRef<Element | null>(null);
  const lanzador = useRef<HTMLElement | null>(null);
  const refs = useRefs(ref, capa);

  // Mientras se va, sigue enseñando lo último que enseñó
  const ultimo = useRef(children);
  const cerrar = useRef(() => {});
  useLayoutEffect(() => {
    cerrar.current = () => contexto?.fijar(false);
    if (abierto) ultimo.current = children;
  });

  useLayoutEffect(() => {
    const el = capa.current;
    if (!el || !montada) return;
    const reducido = motor.movimiento.reducido();
    const hoja = window.matchMedia(PANTALLA_CELULAR).matches;

    if (!abierto) {
      // Al limpiar es temprano: React deja el foco donde estaba cuando termina de pintar
      regresar(lanzador.current);
      let sigue = true;
      const quitar = () => {
        if (sigue) setMontada(false);
      };
      const irse = () => {
        const creado = elementoDe(cerrarHacia);
        const nuevo = creado === habia.current ? null : creado;
        nuevo?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // lo que se acaba de crear se tiene que ver
        if (reducido) return quitar();
        const sitio = hoja ? null : sitioDe(procedencia.current);
        const viaje =
          (nuevo && !hoja && motor.movimiento.convertirse(el, nuevo)) ||
          (sitio && motor.movimiento.volver(el, sitio));
        if (viaje) return void viaje.then((llego) => llego && quitar());
        motor.movimiento.soltar(el); // sin a dónde volver, sale con escala y fundido
        const espera =
          hoja || lateral
            ? motor.movimiento.tiempo('--t-vista', 240) + 20
            : motor.movimiento.tiempo('--t-salida', 140);
        setTimeout(quitar, espera);
      };
      // React pone los refs de lo que se creó un instante después; nada se ha pintado todavía
      queueMicrotask(() => sigue && irse());
      // Si la reabren a mitad de camino no se corta nada: el motor sigue desde donde se ve
      return () => {
        sigue = false;
      };
    }

    // Quién la abrió se mira antes de mover el foco
    const gesto = ultimoGesto();
    const conFocoPropio = el.contains(document.activeElement);
    lanzador.current = conFocoPropio
      ? ((gesto?.elemento as HTMLElement | undefined) ?? null)
      : quienAbrio();
    const sitio = origen === undefined ? (gesto?.sitio ?? null) : sitioDe(origen);
    const nace = Boolean(sitio) && !lateral && !hoja && !reducido;
    procedencia.current = nace ? (origen ?? gesto?.elemento ?? null) : null;
    queueMicrotask(() => {
      habia.current = elementoDe(cerrarHacia);
    });

    const nivel = pila.push(el) - 1;
    el.style.zIndex = String(51 + nivel * 2);
    if (velo.current) velo.current.style.zIndex = String(50 + nivel * 2);
    const descripcion = el.querySelector('.ob-dialogo__descripcion, .ob-cajon__descripcion');
    if (descripcion?.id) el.setAttribute('aria-describedby', descripcion.id);
    if (nace && sitio) void motor.movimiento.nacer(el, sitio);
    else motor.movimiento.soltar(el);
    if (!conFocoPropio) focoInicial(el).focus({ preventScroll: true });
    const devolver = apartar(el, velo.current);
    const olvidar = cerrarConAtras(() => cerrar.current());
    motor.aviso.despejar(); // que ninguno quede encima de «Guardar»
    return () => {
      pila.splice(pila.indexOf(el), 1);
      olvidar();
      devolver();
      regresar(lanzador.current);
      queueMicrotask(motor.aviso.despejar); // cuando la página ya sabe que se cerró
    };
    // `origen` solo cuenta en el momento de abrir, y `cerrarHacia` en el de cerrar
  }, [abierto, montada, lateral]);

  if (!montada) return null;
  const estado = abierto ? 'abierta' : 'cerrando';
  return createPortal(
    <>
      <div
        ref={velo}
        className="ob-velo"
        data-estado={estado}
        aria-hidden
        onClick={() => {
          if (pila.at(-1) !== capa.current) return;
          if (!fija) contexto?.fijar(false);
          else if (!motor.movimiento.reducido()) {
            // Un gesto leve de «aquí» en lugar de cerrarse
            capa.current?.animate([{ scale: '1' }, { scale: '1.012' }, { scale: '1' }], {
              duration: 220,
              easing: 'ease-out',
            });
          }
        }}
      />
      <Dialog.Content
        forceMount
        ref={refs}
        data-estado={estado}
        aria-modal="true"
        aria-describedby={undefined}
        tabIndex={-1}
        {...props}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          // Con el foco en la propia capa, Mayús + Tab va al último control y no se sale
          if (e.key !== 'Tab' || !e.shiftKey || document.activeElement !== capa.current) return;
          e.preventDefault();
          enfocables(capa.current).at(-1)?.focus();
        }}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => {
          onEscapeKeyDown?.(e);
          // Lo de adentro que usa Escape para lo suyo: una celda que se edita, filas elegidas
          if ((e.target as Element).closest?.('[data-ob-escape]')) e.preventDefault();
        }}
      >
        {abierto ? children : ultimo.current}
      </Dialog.Content>
    </>,
    document.body,
  );
}
