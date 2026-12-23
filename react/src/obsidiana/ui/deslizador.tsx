import type { ComponentProps, CSSProperties } from 'react';
import { cn } from '../lib/cn';
import { useControlado } from '../lib/controlado';
import { formatearNumero } from '../lib/formato';
import { useControlDeCampo } from './campo';

/*
 * Deslizador: para tantear. Si importa el número exacto, <Numero> o <EntradaNumero>.
 *
 *   <Deslizador valor={anticipo} onCambio={setAnticipo} sufijo=" %" aria-label="Anticipo" />
 */
export interface PropsDeslizador
  extends Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'step'> {
  valor?: number;
  valorInicial?: number;
  onCambio?: (valor: number) => void;
  min?: number;
  max?: number;
  paso?: number;
  prefijo?: string;
  sufijo?: string;
  /** Muestra el valor a la derecha. */
  salida?: boolean;
}

export function Deslizador({
  valor,
  valorInicial = 0,
  onCambio,
  min = 0,
  max = 100,
  paso = 1,
  prefijo = '',
  sufijo = '',
  salida = true,
  className,
  style,
  ...props
}: PropsDeslizador) {
  const [actual, fijar] = useControlado(valor, valorInicial, onCambio);
  const control = useControlDeCampo(props);
  const texto = `${prefijo}${formatearNumero(actual)}${sufijo}`;
  const parte = ((actual - min) / (max - min || 1)) * 100;
  return (
    <div className={cn('ob-deslizador-caja', className)} style={style}>
      <input
        {...props}
        {...control}
        type="range"
        className="ob-deslizador"
        style={{ '--ob-valor': `${parte}%` } as CSSProperties}
        min={min}
        max={max}
        step={paso}
        value={actual}
        aria-valuetext={prefijo || sufijo ? texto : undefined}
        onChange={(e) => fijar(e.target.valueAsNumber)}
      />
      {salida ? <output className="ob-deslizador-caja__salida">{texto}</output> : null}
    </div>
  );
}
