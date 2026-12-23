import { type ComponentProps, type ReactNode, useLayoutEffect, useRef } from 'react';
import { cn } from '../lib/cn';
import { useRefs } from '../lib/controlado';
import { useControlDeCampo } from './campo';

/*
 * Casilla, radio e interruptor. Son controles nativos: valen dentro de un formulario y con el
 * teclado sin nada más. El texto va con <Control>.
 *
 *   <Control etiqueta="Recibir pedidos"><Interruptor checked={si} onCheckedChange={setSi} /></Control>
 *   <Casilla checked={algunas ? 'indeterminate' : todas} onCheckedChange={elegirTodas} aria-label="Elegir todas" />
 *   <GrupoRadio titulo="Prioridad" valor={p} onCambio={setP} opciones={[{ valor: 'baja', etiqueta: 'Baja' }]} />
 */

type PropsNativas = Omit<ComponentProps<'input'>, 'type' | 'checked' | 'size'>;

export interface PropsCasilla extends PropsNativas {
  /** 'indeterminate' muestra el guion: hay algunas, no todas. */
  checked?: boolean | 'indeterminate';
  onCheckedChange?: (marcada: boolean) => void;
}

export function Casilla({
  className,
  checked,
  onCheckedChange,
  onChange,
  ref,
  ...props
}: PropsCasilla) {
  const campo = useRef<HTMLInputElement>(null);
  const unida = useRefs(campo, ref);
  const control = useControlDeCampo(props);
  // «Indeterminada» no es un atributo de HTML: solo se puede poner como propiedad
  useLayoutEffect(() => {
    if (campo.current && checked !== undefined) campo.current.indeterminate = checked === 'indeterminate';
  });
  return (
    <span className={cn('ob-casilla', className)}>
      <input
        {...props}
        {...control}
        ref={unida}
        type="checkbox"
        checked={checked === undefined ? undefined : checked === true}
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
      />
      <svg viewBox="0 0 12 12" aria-hidden>
        <path className="ob-casilla__check" pathLength={1} d="M2.5 6.25 5 8.75l4.5-5.5" />
        <path className="ob-casilla__guion" d="M3 6h6" />
      </svg>
    </span>
  );
}

/** Un radio suelto. Para una pregunta completa, <GrupoRadio>. */
export function Radio({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  return (
    <span className={cn('ob-radio', className)}>
      <input {...props} type="radio" />
      <span className="ob-radio__punto" />
    </span>
  );
}

export interface PropsInterruptor extends PropsNativas {
  checked?: boolean;
  onCheckedChange?: (encendido: boolean) => void;
}

/** Para lo que se aplica en el momento, sin botón de guardar. */
export function Interruptor({
  className,
  onCheckedChange,
  onChange,
  ...props
}: PropsInterruptor) {
  const control = useControlDeCampo(props);
  return (
    <span className={cn('ob-interruptor', className)}>
      <input
        {...props}
        {...control}
        type="checkbox"
        role="switch"
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
      />
      <span className="ob-interruptor__pulgar" />
    </span>
  );
}

export interface PropsEleccion extends Omit<ComponentProps<'label'>, 'children' | 'title'> {
  /** El radio o la casilla. */
  children: ReactNode;
  titulo: ReactNode;
  texto?: ReactNode;
  /** Un dato a la derecha: el precio, el plazo. */
  meta?: ReactNode;
}

/** Una opción con explicación. Se elige tocando toda la tarjeta. */
export function Eleccion({ children, titulo, texto, meta, className, ...props }: PropsEleccion) {
  return (
    <label className={cn('ob-eleccion', className)} {...props}>
      {children}
      <span className="ob-eleccion__cuerpo">
        <span className="ob-eleccion__titulo">{titulo}</span>
        {texto ? <span className="ob-eleccion__texto">{texto}</span> : null}
      </span>
      {meta ? <span className="ob-eleccion__meta">{meta}</span> : null}
    </label>
  );
}
