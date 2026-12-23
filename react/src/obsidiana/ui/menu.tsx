import { ContextMenu, DropdownMenu } from 'radix-ui';
import {
  type ComponentProps,
  createContext,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  use,
  useMemo,
  useRef,
} from 'react';
import { IconoCheck, IconoChevronDerecha } from '../iconos';
import { useCanto } from '../lib/canto';
import { cn } from '../lib/cn';
import { useControlado, useRefs } from '../lib/controlado';
import { recordarFocoPrevio } from '../lib/nacer';
import { atajoLocal } from '../lib/teclas';
import { motor } from '../motor';

/*
 * Menú desplegable, submenú y menú de clic derecho. Los elementos son los mismos en los dos.
 *
 *   <Menu>
 *     <MenuDisparador asChild><Boton desplegable atajo="E">Exportar</Boton></MenuDisparador>
 *     <MenuContenido>
 *       <MenuElemento icono={<IconoTabla />} meta="32 KB" onSelect={exportar}>Excel</MenuElemento>
 *       <MenuSeparador />
 *       <MenuElemento peligro icono={<IconoEliminar />}>Borrar</MenuElemento>
 *     </MenuContenido>
 *   </Menu>
 *
 *   <MenuContextual>
 *     <MenuContextualZona><section>…</section></MenuContextualZona>
 *     <MenuContextualContenido><MenuElemento>Abrir</MenuElemento></MenuContextualContenido>
 *   </MenuContextual>
 *
 * Teclado: flechas, Inicio, Fin, letra inicial, derecha entra al submenú, izquierda sale, Escape
 * cierra y devuelve el foco. La letra del atajo va en el botón, que está a la vista: adentro de un menú
 * las letras buscan. Lo peligroso va al final y separado.
 */

/** Los dos menús de Radix tienen las mismas piezas; el contexto dice de cuál es cada elemento. */
type Familia = typeof DropdownMenu;
const ContextoFamilia = createContext<Familia>(DropdownMenu);

const ContextoAbrir = createContext<() => void>(() => {});

/** No es modal: un clic fuera cierra el menú y también hace lo suyo, como en el catálogo. */
export function Menu({
  open,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ComponentProps<typeof DropdownMenu.Root>) {
  const [abierto, fijar] = useControlado(open, defaultOpen, onOpenChange);
  return (
    <ContextoAbrir value={() => fijar(true)}>
      <DropdownMenu.Root modal={false} open={abierto} onOpenChange={fijar} {...props} />
    </ContextoAbrir>
  );
}

export function MenuDisparador({
  onClick,
  ...props
}: ComponentProps<typeof DropdownMenu.Trigger>) {
  const abrir = use(ContextoAbrir);
  return (
    <DropdownMenu.Trigger
      {...props}
      onClick={(e) => {
        onClick?.(e);
        // Radix abre al bajar el ratón. Su tecla, la paleta o un lector de pantalla dan un clic sin ratón
        if (e.detail === 0) abrir();
      }}
    />
  );
}

export function MenuContenido({
  className,
  align = 'start',
  sideOffset = 6,
  collisionPadding,
  ref,
  ...props
}: ComponentProps<typeof DropdownMenu.Content>) {
  const [margen, mirar] = useCanto();
  const unida = useRefs(mirar, ref);
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        ref={unida}
        className={cn('ob-menu', className)}
        data-estado="abierto"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding ?? margen}
        loop
        {...props}
      />
    </DropdownMenu.Portal>
  );
}

/* --- Clic derecho ------------------------------------------------------------------------- */

const OBJETIVOS = '[data-id], tr, li, [data-contexto]';

interface ValorContextual {
  /** Marca sobre qué se abre, mientras el menú está a la vista, y lo avisa. */
  senalar(tocado: Element | null, zona?: Element): void;
  /** Lo último que se tocó en la zona, y la zona. */
  toque: RefObject<[Element, Element] | null>;
}
const ContextoContextual = createContext<ValorContextual | null>(null);

export interface PropsMenuContextual extends ComponentProps<typeof ContextMenu.Root> {
  /** Sobre qué se abrió (la fila, el elemento de lista o la zona entera) y qué se tocó adentro. */
  onObjetivo?: (objetivo: Element, tocado: Element) => void;
}

/** Levantar el dedo que abrió el menú es el mismo gesto: no da un clic en lo que quedó debajo. */
function soltarSinClic() {
  const fin = new AbortController();
  const op = { capture: true, signal: fin.signal };
  const soltar = (e: Event) => (e.preventDefault(), fin.abort());
  window.addEventListener('touchend', soltar, { ...op, passive: false });
  window.addEventListener('touchcancel', () => fin.abort(), op);
}

export function MenuContextual({ onObjetivo, onOpenChange, ...props }: PropsMenuContextual) {
  const marcado = useRef<Element | null>(null);
  const toque = useRef<[Element, Element] | null>(null);
  const valor = useMemo<ValorContextual>(
    () => ({
      toque,
      senalar(tocado, zona) {
        marcado.current?.removeAttribute('data-con-menu');
        marcado.current = tocado?.closest(OBJETIVOS) ?? zona ?? null;
        if (!tocado || !marcado.current) return;
        marcado.current.setAttribute('data-con-menu', '');
        recordarFocoPrevio();
        onObjetivo?.(marcado.current, tocado);
      },
    }),
    [onObjetivo],
  );
  return (
    <ContextoContextual value={valor}>
      <ContextMenu.Root
        modal={false}
        onOpenChange={(abierto) => {
          if (!abierto) valor.senalar(null);
          else if (!marcado.current && toque.current) {
            // En el iPhone se abre por dejar el dedo quieto, sin evento de clic derecho
            valor.senalar(...toque.current);
            soltarSinClic();
          }
          onOpenChange?.(abierto);
        }}
        {...props}
      />
    </ContextoContextual>
  );
}

/** La zona donde vale el clic derecho (o Mayús F10). Envuelve un solo elemento. */
export function MenuContextualZona({
  children,
  ...props
}: Omit<ComponentProps<typeof ContextMenu.Trigger>, 'asChild'>) {
  const contexto = use(ContextoContextual);
  return (
    <ContextMenu.Trigger
      asChild
      {...props}
      // En un campo de texto manda el menú del navegador: ahí está «Pegar»
      onContextMenuCapture={(e: MouseEvent) => {
        if ((e.target as Element).closest('input, textarea')) e.stopPropagation();
      }}
      onPointerDown={(e) => {
        if (contexto) contexto.toque.current = [e.target as Element, e.currentTarget];
      }}
      onContextMenu={(e) => {
        const tocado = e.target as Element;
        if (!motor.delRaton(e.nativeEvent)) {
          // Con la tecla Menú el navegador manda el centro de la fila: el menú sale de su comienzo
          const r = (tocado.closest(OBJETIVOS) ?? e.currentTarget).getBoundingClientRect();
          e.clientX = r.left + 12;
          e.clientY = r.bottom - 6;
        }
        contexto?.senalar(tocado, e.currentTarget);
      }}
    >
      {children}
    </ContextMenu.Trigger>
  );
}

export function MenuContextualContenido({
  className,
  collisionPadding = 12,
  ...props
}: ComponentProps<typeof ContextMenu.Content>) {
  return (
    <ContextoFamilia value={ContextMenu as unknown as Familia}>
      <ContextMenu.Portal>
        <ContextMenu.Content
          className={cn('ob-menu', className)}
          data-estado="abierto"
          // Debajo del punto, y encima si no cabe. Radix lo abre a un lado, y en un celular salía cortado
          side="bottom"
          align="start"
          sideOffset={2}
          collisionPadding={collisionPadding}
          loop
          {...props}
        />
      </ContextMenu.Portal>
    </ContextoFamilia>
  );
}

/* --- Elementos ------------------------------------------------------------------------------ */

export function MenuGrupo(props: ComponentProps<typeof DropdownMenu.Group>) {
  const R = use(ContextoFamilia);
  return <R.Group {...props} />;
}
export function MenuGrupoRadio(props: ComponentProps<typeof DropdownMenu.RadioGroup>) {
  const R = use(ContextoFamilia);
  return <R.RadioGroup {...props} />;
}
export function MenuSub(props: ComponentProps<typeof DropdownMenu.Sub>) {
  const R = use(ContextoFamilia);
  return <R.Sub {...props} />;
}

interface PropsContenidoElemento {
  icono?: ReactNode;
  /** Una segunda línea que lo explica. */
  descripcion?: ReactNode;
  /** Un dato a la derecha: un código, un conteo. */
  meta?: ReactNode;
  /** Atajo a la derecha, escrito con «Ctrl»: en un Mac se lee con ⌘. */
  atajo?: string;
  children?: ReactNode;
}

function ContenidoElemento({ icono, descripcion, meta, atajo, children }: PropsContenidoElemento) {
  return (
    <>
      {icono}
      {descripcion ? (
        <span className="ob-menu__cuerpo">
          <span>{children}</span>
          <span className="ob-menu__descripcion">{descripcion}</span>
        </span>
      ) : (
        <span className="ob-menu__texto">{children}</span>
      )}
      {meta || atajo ? (
        <span className="ob-menu__meta">{atajo ? atajoLocal(atajo) : meta}</span>
      ) : null}
    </>
  );
}

const Marca = () => (
  <span className="ob-menu__marca" aria-hidden>
    <IconoCheck tamano={14} />
  </span>
);

export interface PropsMenuElemento
  extends Omit<ComponentProps<typeof DropdownMenu.Item>, 'children'>,
    PropsContenidoElemento {
  peligro?: boolean;
}

/** Con `asChild` lleva un solo hijo, por ejemplo un enlace, y su contenido lo pone quien lo usa. */
export function MenuElemento({
  icono,
  descripcion,
  meta,
  atajo,
  peligro,
  className,
  children,
  ...props
}: PropsMenuElemento) {
  const R = use(ContextoFamilia);
  return (
    <R.Item
      className={cn('ob-menu__elemento', peligro && 'ob-menu__elemento--peligro', className)}
      {...props}
    >
      {props.asChild ? (
        children
      ) : (
        <ContenidoElemento {...{ icono, descripcion, meta, atajo }}>{children}</ContenidoElemento>
      )}
    </R.Item>
  );
}

/** Se marca y se desmarca sin cerrar el menú. */
export function MenuCasilla({
  icono,
  descripcion,
  className,
  children,
  onSelect,
  ...props
}: ComponentProps<typeof DropdownMenu.CheckboxItem> &
  Pick<PropsContenidoElemento, 'icono' | 'descripcion'>) {
  const R = use(ContextoFamilia);
  return (
    <R.CheckboxItem
      className={cn('ob-menu__elemento', className)}
      onSelect={(e) => {
        onSelect?.(e);
        e.preventDefault();
      }}
      {...props}
    >
      <ContenidoElemento {...{ icono, descripcion }}>{children}</ContenidoElemento>
      <Marca />
    </R.CheckboxItem>
  );
}

export function MenuRadio({
  icono,
  descripcion,
  className,
  children,
  ...props
}: ComponentProps<typeof DropdownMenu.RadioItem> &
  Pick<PropsContenidoElemento, 'icono' | 'descripcion'>) {
  const R = use(ContextoFamilia);
  return (
    <R.RadioItem className={cn('ob-menu__elemento', className)} {...props}>
      <ContenidoElemento {...{ icono, descripcion }}>{children}</ContenidoElemento>
      <Marca />
    </R.RadioItem>
  );
}

export function MenuSubDisparador({
  icono,
  className,
  children,
  ...props
}: ComponentProps<typeof DropdownMenu.SubTrigger> & { icono?: ReactNode }) {
  const R = use(ContextoFamilia);
  return (
    <R.SubTrigger className={cn('ob-menu__elemento', className)} {...props}>
      <ContenidoElemento icono={icono}>{children}</ContenidoElemento>
      <span className="ob-menu__flecha" aria-hidden>
        <IconoChevronDerecha tamano={14} />
      </span>
    </R.SubTrigger>
  );
}

export function MenuSubContenido({
  className,
  sideOffset = 4,
  alignOffset = -7,
  collisionPadding = 12,
  ...props
}: ComponentProps<typeof DropdownMenu.SubContent>) {
  const R = use(ContextoFamilia);
  return (
    <R.Portal>
      <R.SubContent
        className={cn('ob-menu', className)}
        data-estado="abierto"
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        loop
        {...props}
      />
    </R.Portal>
  );
}

export function MenuEtiqueta({ className, ...props }: ComponentProps<typeof DropdownMenu.Label>) {
  const R = use(ContextoFamilia);
  return <R.Label className={cn('ob-menu__etiqueta', className)} {...props} />;
}

export function MenuSeparador({
  className,
  ...props
}: ComponentProps<typeof DropdownMenu.Separator>) {
  const R = use(ContextoFamilia);
  return <R.Separator className={cn('ob-menu__separador', className)} {...props} />;
}
