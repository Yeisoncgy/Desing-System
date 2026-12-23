import {
  type ComponentProps,
  createContext,
  type CSSProperties,
  type ReactNode,
  type RefObject,
  use,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { cn } from '../lib/cn';
import { motor } from '../motor';

/*
 * Campo de formulario: etiqueta, control y una línea de ayuda o de error.
 *
 *   <Formulario columnas={2} onSubmit={guardar}>
 *     <Campo etiqueta="Valor" ayuda="Sin impuestos">
 *       <EntradaNumero valor={valor} onCambio={fijarValor} prefijo="USD" />
 *     </Campo>
 *     <Campo etiqueta="Correo" siFalla="Falta la terminación, por ejemplo .com">
 *       <Entrada type="email" required pattern=".+@.+\..{2,}" />
 *     </Campo>
 *   </Formulario>
 *
 * La regla la pone el HTML del control (`required`, `type`, `min`, `pattern`) y `siFalla` dice cómo
 * arreglarlo. Sale al dejar el campo y se va en cuanto se corrige, nunca mientras se escribe. Las fechas y
 * los números ya traen su motivo. <Formulario> no envía mientras algo falte: lo enseña y lleva el foco al
 * primero. En `error` va lo que solo sabe tu código: «Ese número ya existe».
 *
 * El control de adentro toma solo su id, su descripción y su estado de error: la etiqueta queda
 * enlazada sin escribir nada. Con dos controles en un mismo campo, al segundo se le pone
 * `aria-label`.
 */

interface ValorCampo {
  id: string;
  descripcion: string | undefined;
  invalido: boolean;
  decir: (motivo: string) => void;
}

const ContextoCampo = createContext<ValorCampo | null>(null);

interface AtributosControl {
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: ComponentProps<'input'>['aria-invalid'];
}

/** Lo que un control toma del Campo que lo contiene. Lo que se escribe a mano manda. */
export function useControlDeCampo(propios: AtributosControl): AtributosControl {
  const campo = use(ContextoCampo);
  const etiquetado = propios['aria-label'] !== undefined;
  return {
    id: propios.id ?? (etiquetado ? undefined : campo?.id),
    'aria-describedby': propios['aria-describedby'] ?? campo?.descripcion,
    'aria-invalid': propios['aria-invalid'] ?? (campo?.invalido || undefined),
  };
}

/** Para la pieza que lee lo escrito a su manera: dice en su campo por qué no lo entendió. Con '' lo quita. */
export function useMotivo(control: RefObject<HTMLInputElement | null>): (motivo: string) => void {
  const campo = use(ContextoCampo);
  return (motivo) => {
    control.current?.setCustomValidity(motivo); // y así tampoco se envía
    campo?.decir(motivo);
  };
}

type ControlNativo = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/**
 * Antes de guardar, si no hay un <Formulario> que lo haga: enseña lo que falta en `caja`, lleva el foco al
 * primero y dice si todo está bien.
 */
export function revisar(caja: HTMLElement | null): boolean {
  const malos = [...(caja?.querySelectorAll<ControlNativo>('input, select, textarea') ?? [])].filter(
    motor.estaMal,
  );
  for (const c of malos) c.dispatchEvent(new Event('invalid', { cancelable: true }));
  const [primero] = malos;
  const tapado = primero?.closest('[role="tabpanel"][hidden]'); // está en otra pestaña: se pasa a ella
  if (tapado) flushSync(() => document.getElementById(tapado.getAttribute('aria-labelledby') ?? '')?.focus());
  // Una lista propia guarda su regla en un control que no se ve: el foco va a su botón
  const boton = primero?.matches('[aria-hidden]')
    ? primero.closest('.ob-campo')?.querySelector<HTMLElement>('.ob-selector__disparador')
    : null;
  (boton ?? primero)?.focus();
  return !malos.length;
}

/** Etiqueta de un campo de formulario. */
export function Etiqueta({ className, ...props }: ComponentProps<'label'>) {
  return <label className={cn('ob-etiqueta', className)} {...props} />;
}

export interface PropsCampo {
  etiqueta: ReactNode;
  /** id del control. Sin él, el campo pone uno y se lo da al control de adentro. */
  htmlFor?: string;
  ayuda?: ReactNode;
  /** Qué pasó y cómo se arregla, si solo lo sabe tu código. Sustituye a la ayuda. */
  error?: ReactNode;
  /** Cómo se arregla cuando el control no cumple su regla de HTML. */
  siFalla?: string;
  /** Una palabra a la derecha de la etiqueta: «Opcional», «Calculado». */
  marca?: ReactNode;
  /** En un formulario de varias columnas, ocupa la fila entera. */
  ancho?: boolean;
  className?: string;
  children: ReactNode;
}

export function Campo({
  etiqueta,
  htmlFor,
  ayuda,
  error,
  siFalla,
  marca,
  ancho,
  className,
  children,
}: PropsCampo) {
  const propio = useId();
  const id = htmlFor ?? propio;
  // Lo que falla según el propio control: su regla de HTML, o que no entendió lo escrito
  const [motivo, setMotivo] = useState('');
  const control = useRef<ControlNativo>(null);
  const mirar = (c: ControlNativo) => {
    control.current = c;
    const { customError } = c.validity;
    setMotivo(motor.estaMal(c) ? (!customError && siFalla) || c.validationMessage : '');
  };
  // Corregido por otro lado: una lista donde se eligió, un valor que puso el código
  useEffect(() => {
    if (motivo && control.current && !motor.estaMal(control.current)) setMotivo('');
  });
  const falla = error || motivo;
  const descripcion = falla || ayuda ? `${id}-nota` : undefined;
  return (
    <div
      className={cn('ob-campo', ancho && 'ob-formulario__ancho', className)}
      onInvalid={(e) => {
        e.preventDefault(); // sin el globo del navegador
        mirar(e.target as ControlNativo);
      }}
      onBlur={(e) => {
        const c = e.target as ControlNativo;
        if (c.value && c.validity) mirar(c); // vacío no se regaña hasta enviar
      }}
      onInput={(e) => {
        if (!motivo) return;
        const c = e.target as ControlNativo;
        c.setCustomValidity(''); // lo que dijo la pieza se vuelve a mirar al salir
        if (!motor.estaMal(c)) setMotivo('');
      }}
    >
      {marca ? (
        <div className="ob-campo__cabeza">
          <Etiqueta htmlFor={id}>{etiqueta}</Etiqueta>
          <span className="ob-campo__marca">{marca}</span>
        </div>
      ) : (
        <Etiqueta htmlFor={id}>{etiqueta}</Etiqueta>
      )}
      <ContextoCampo value={{ id, descripcion, invalido: Boolean(falla), decir: setMotivo }}>
        {children}
      </ContextoCampo>
      {falla ? (
        <p className="ob-campo__error" id={descripcion} role="alert">
          {falla}
        </p>
      ) : ayuda ? (
        <p className="ob-campo__ayuda" id={descripcion}>
          {ayuda}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Formulario en rejilla. En pantallas angostas pasa solo a una columna. `onSubmit` llega cuando todo cumple.
 * Un botón que quedó por fuera, en el pie de un diálogo, lo envía igual: `<Boton type="submit" form="id">`.
 */
export function Formulario({
  columnas = 1,
  className,
  style,
  onSubmit,
  ...props
}: ComponentProps<'form'> & { columnas?: number }) {
  return (
    <form
      noValidate
      className={cn('ob-formulario', className)}
      style={{ '--columnas': columnas, ...style } as CSSProperties}
      onSubmit={(e) => {
        if (revisar(e.currentTarget)) onSubmit?.(e);
        else e.preventDefault();
      }}
      {...props}
    />
  );
}

export interface PropsControl extends Omit<ComponentProps<'label'>, 'children'> {
  /** La casilla, el radio o el interruptor. */
  children: ReactNode;
  etiqueta: ReactNode;
  descripcion?: ReactNode;
}

/** Una casilla, un radio o un interruptor con su texto: se toca en cualquier parte. */
export function Control({ children, etiqueta, descripcion, className, ...props }: PropsControl) {
  return (
    <label className={cn('ob-control', className)} {...props}>
      {children}
      {descripcion ? (
        <span className="ob-control__texto">
          {etiqueta}
          <span className="ob-control__descripcion">{descripcion}</span>
        </span>
      ) : (
        etiqueta
      )}
    </label>
  );
}

/** Varias casillas o varios radios que responden a una misma pregunta. */
export function GrupoControles({
  titulo,
  className,
  children,
  ...props
}: ComponentProps<'fieldset'> & { titulo: ReactNode }) {
  return (
    <fieldset className={cn('ob-grupo-controles', className)} {...props}>
      <legend>{titulo}</legend>
      {children}
    </fieldset>
  );
}
