import { type ComponentProps, useEffect, useRef, useState } from 'react';
import { cn } from '../lib/cn';
import { useControlado, useRefs } from '../lib/controlado';
import { motor } from '../motor';
import { useControlDeCampo } from './campo';

/*
 * Código de verificación: un solo campo real, dibujado como casillas. Se pega entero de una vez y
 * el teléfono propone el que llegó por mensaje.
 *
 *   <Pin onCompleto={comprobar} estado={malo ? 'error' : undefined} />
 */
export interface PropsPin
  extends Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type'> {
  valor?: string;
  onCambio?: (valor: string) => void;
  /** Se escribieron todas las casillas. */
  onCompleto?: (valor: string) => void;
  /** Cuántas casillas. Por defecto, 6. */
  largo?: number;
  /** Acepta letras además de números. */
  letras?: boolean;
  estado?: 'error' | 'listo';
}

export function Pin({
  valor,
  onCambio,
  onCompleto,
  largo = 6,
  letras,
  estado,
  className,
  onFocus,
  onBlur,
  ref,
  ...props
}: PropsPin) {
  const [codigo, fijar] = useControlado(valor, '', onCambio);
  const [enfocado, setEnfocado] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const unida = useRefs(campo, ref);
  const control = useControlDeCampo(props);

  useEffect(() => {
    if (estado !== 'error' || motor.movimiento.reducido()) return;
    caja.current?.animate(
      [0, -5, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 260, easing: 'ease-out' },
    );
  }, [estado]);

  // Siempre se escribe al final: el cursor no se queda en medio de las casillas
  const alFinal = () => campo.current?.setSelectionRange(codigo.length, codigo.length);
  const activa = enfocado ? Math.min(codigo.length, largo - 1) : -1;

  return (
    <div ref={caja} className={cn('ob-codigo-pin', className)} data-estado={estado}>
      <input
        aria-label={control.id ? undefined : `Código de ${largo} ${letras ? 'caracteres' : 'números'}`}
        {...props}
        {...control}
        ref={unida}
        type="text"
        inputMode={letras ? 'text' : 'numeric'}
        autoComplete="one-time-code"
        spellCheck={false}
        maxLength={largo}
        aria-invalid={estado === 'error' || control['aria-invalid']}
        value={codigo}
        onChange={(e) => {
          const limpio = e.target.value
            .replace(letras ? /[^\p{L}\d]/gu : /\D/g, '')
            .toUpperCase()
            .slice(0, largo);
          fijar(limpio);
          if (limpio.length === largo) onCompleto?.(limpio);
        }}
        onFocus={(e) => {
          setEnfocado(true);
          alFinal();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setEnfocado(false);
          onBlur?.(e);
        }}
        onClick={alFinal}
        onKeyUp={alFinal}
      />
      {Array.from({ length: largo }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="ob-codigo-pin__casilla"
          data-activa={i === activa ? '' : undefined}
        >
          {codigo[i]}
        </span>
      ))}
    </div>
  );
}
