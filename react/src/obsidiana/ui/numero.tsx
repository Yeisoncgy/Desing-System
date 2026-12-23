import { type ComponentProps, type PointerEvent, type ReactNode, useEffect, useRef } from 'react';
import { IconoMas, IconoMenos } from '../iconos';
import { cn } from '../lib/cn';
import { useRefs, useUltimo } from '../lib/controlado';
import { formatearDecimal } from '../lib/formato';
import { useControlDeCampo } from './campo';

/*
 * Número con pasos: menos y más. Si se dejan pulsados, repiten cada vez más rápido. Con las flechas
 * sube y baja de uno en uno; con Mayús, de diez en diez.
 *
 *   <Numero valor={cajas} onCambio={setCajas} min={0} max={240} aria-label="Cajas" />
 */
export interface PropsNumero
  extends Omit<
    ComponentProps<'input'>,
    'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'
  > {
  valor: number | null;
  onCambio: (valor: number | null) => void;
  min?: number;
  max?: number;
  paso?: number;
}

export function Numero({
  valor,
  onCambio,
  min,
  max,
  paso = 1,
  disabled,
  className,
  style,
  onKeyDown,
  ref,
  ...props
}: PropsNumero) {
  const campo = useRef<HTMLInputElement>(null);
  const unida = useRefs(campo, ref);
  const control = useControlDeCampo(props);
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  const avisar = useUltimo(onCambio);
  useEffect(() => () => clearTimeout(reloj.current), []);

  // El último valor, aunque React todavía no haya vuelto a pintar entre un paso y el siguiente
  const ahora = useRef(valor);
  ahora.current = valor;
  const dar = (veces: number) => {
    const v = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, (ahora.current ?? 0) + veces * paso));
    ahora.current = Number(v.toFixed(6)); // sin el polvo de los decimales
    avisar.current(ahora.current);
  };
  // Quieto se lee como el resto de la pantalla, 1.793 y no 1793. Al enfocarlo queda lo que se escribe
  const escrito = valor === null ? '' : formatearDecimal(valor, String(valor).split('.')[1]?.length ?? 0);
  const boton = (signo: 1 | -1, nombre: string, icono: ReactNode, agotado: boolean) => {
    const parar = () => clearTimeout(reloj.current);
    const pulsar = (e: PointerEvent<HTMLButtonElement>) => {
      if (e.button) return;
      e.preventDefault(); // el foco se queda en el campo
      const quien = e.currentTarget;
      let espera = 420;
      const repetir = () => {
        espera = Math.max(38, espera === 420 ? 120 : espera * 0.86);
        if (quien.disabled) return;
        dar(signo);
        reloj.current = setTimeout(repetir, espera);
      };
      dar(signo);
      reloj.current = setTimeout(repetir, espera);
    };
    return (
      <button
        type="button"
        className="ob-numero__paso"
        // Con el teclado bastan las flechas dentro del campo
        tabIndex={-1}
        aria-label={nombre}
        disabled={disabled || agotado}
        onPointerDown={pulsar}
        onPointerUp={parar}
        onPointerLeave={parar}
        onPointerCancel={parar}
        // Un clic sin puntero (lector de pantalla) también cuenta
        onClick={(e) => e.detail === 0 && dar(signo)}
      >
        {icono}
      </button>
    );
  };

  return (
    <div
      className={cn('ob-numero', className)}
      style={style}
      data-escrito={escrito === String(valor ?? '') ? undefined : escrito}
    >
      {boton(-1, 'Restar', <IconoMenos tamano={14} />, valor !== null && min !== undefined && valor <= min)}
      <input
        {...props}
        {...control}
        ref={unida}
        type="number"
        className="ob-entrada"
        value={valor ?? ''}
        min={min}
        max={max}
        step={paso}
        disabled={disabled}
        onChange={(e) => onCambio(e.target.value === '' ? null : e.target.valueAsNumber)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || e.currentTarget.readOnly) return;
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          dar((e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
        }}
      />
      {boton(1, 'Sumar', <IconoMas tamano={14} />, valor !== null && max !== undefined && valor >= max)}
    </div>
  );
}
