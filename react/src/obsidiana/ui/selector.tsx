import { Select } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { IconoCheck, IconoChevronAbajo } from '../iconos';
import { cn } from '../lib/cn';
import { useControlDeCampo } from './campo';

/*
 * Selector: una lista cerrada de opciones. Con más de ocho, <Combobox>, que trae búsqueda. De dos a
 * cuatro a la vista, <Segmentado> o <GrupoRadio>. Escribir la inicial elige sin abrir, como en un <select>.
 *
 *   <Selector aria-label="Estado" valor={estado} onCambio={setEstado}
 *     opciones={[{ valor: 'pendiente', etiqueta: 'Pendiente' }]} />
 *
 * Para armar la lista a mano (grupos, separadores): SelectorRaiz, SelectorDisparador,
 * SelectorValor, SelectorContenido, SelectorGrupo, SelectorEtiqueta, SelectorOpcion y
 * SelectorSeparador.
 */

export interface OpcionSelector<T extends string = string> {
  valor: T;
  etiqueta: ReactNode;
  /** Un dato a la derecha. */
  meta?: ReactNode;
  deshabilitada?: boolean;
}

export interface PropsSelector<T extends string = string> {
  valor?: T;
  onCambio?: (valor: T) => void;
  opciones: readonly OpcionSelector<T>[];
  marcador?: string;
  deshabilitado?: boolean;
  invalido?: boolean;
  /** En un <Formulario>, no se envía sin elegir. El motivo va en <Campo siFalla>. */
  requerido?: boolean;
  id?: string;
  nombre?: string;
  className?: string;
  tamano?: 'sm' | 'md';
  'aria-label'?: string;
  'aria-describedby'?: string;
}

/** Radix no admite una opción de valor vacío («Todos»): se guarda con este otro. */
const VACIA = '\u0000';

export function Selector<T extends string = string>({
  valor,
  onCambio,
  opciones,
  marcador = 'Seleccionar',
  deshabilitado,
  invalido,
  requerido,
  nombre,
  className,
  tamano = 'md',
  ...props
}: PropsSelector<T>) {
  const hayVacia = opciones.some((o) => o.valor === '');
  return (
    <Select.Root
      value={valor === '' && hayVacia ? VACIA : valor}
      onValueChange={(v) => onCambio?.((v === VACIA ? '' : v) as T)}
      disabled={deshabilitado}
      required={requerido}
      name={nombre}
    >
      <SelectorDisparador
        tamano={tamano}
        claseCaja={className}
        aria-invalid={invalido || undefined}
        {...props}
      >
        <Select.Value placeholder={marcador} />
      </SelectorDisparador>
      <SelectorContenido>
        {opciones.map((o) => (
          <SelectorOpcion
            key={o.valor}
            value={o.valor === '' ? VACIA : o.valor}
            disabled={o.deshabilitada}
            meta={o.meta}
          >
            {o.etiqueta}
          </SelectorOpcion>
        ))}
      </SelectorContenido>
    </Select.Root>
  );
}

export const SelectorRaiz = Select.Root;
export const SelectorValor = Select.Value;
export const SelectorGrupo = Select.Group;

export function SelectorDisparador({
  className,
  claseCaja,
  tamano = 'md',
  children,
  ...props
}: ComponentProps<typeof Select.Trigger> & { tamano?: 'sm' | 'md'; claseCaja?: string }) {
  const control = useControlDeCampo(props);
  return (
    <div
      className={cn('ob-selector-caja', tamano === 'sm' && 'ob-selector-caja--sm', claseCaja)}
      data-ob-listo=""
    >
      <Select.Trigger
        {...props}
        {...control}
        className={cn('ob-selector__disparador', className)}
      >
        <span className="ob-selector__valor">{children}</span>
        <span className="ob-selector__chevron" data-gira="" aria-hidden>
          <IconoChevronAbajo tamano={14} />
        </span>
      </Select.Trigger>
    </div>
  );
}

export function SelectorContenido({
  className,
  children,
  position = 'popper',
  sideOffset = 6,
  collisionPadding = 12,
  ...props
}: ComponentProps<typeof Select.Content>) {
  return (
    <Select.Portal>
      <Select.Content
        className={cn('ob-lista-flotante min-w-(--radix-select-trigger-width)', className)}
        data-estado="abierto"
        position={position}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        {...props}
      >
        <Select.Viewport className="ob-lista-flotante__opciones">{children}</Select.Viewport>
      </Select.Content>
    </Select.Portal>
  );
}

export function SelectorOpcion({
  className,
  meta,
  children,
  ...props
}: ComponentProps<typeof Select.Item> & { meta?: ReactNode }) {
  return (
    <Select.Item className={cn('ob-opcion', className)} {...props}>
      <span className="ob-opcion__texto">
        <Select.ItemText>{children}</Select.ItemText>
      </span>
      {meta ? <span className="ob-opcion__meta">{meta}</span> : null}
      <span className="ob-opcion__marca" aria-hidden>
        <IconoCheck tamano={14} />
      </span>
    </Select.Item>
  );
}

export function SelectorEtiqueta({ className, ...props }: ComponentProps<typeof Select.Label>) {
  return <Select.Label className={cn('ob-menu__etiqueta', className)} {...props} />;
}

export function SelectorSeparador({
  className,
  ...props
}: ComponentProps<typeof Select.Separator>) {
  return <Select.Separator className={cn('ob-menu__separador', className)} {...props} />;
}
