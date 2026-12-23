import { type ReactNode, useId } from 'react';
import { cn } from '../lib/cn';
import { Control, GrupoControles } from './campo';
import { Eleccion, Radio } from './casilla';

/*
 * Una sola respuesta entre varias, todas a la vista.
 *
 *   <GrupoRadio titulo="Envío" aspecto="tarjetas" valor={envio} onCambio={setEnvio}
 *     opciones={[{ valor: 'junto', etiqueta: 'Todo junto', descripcion: 'Un solo despacho.' }]} />
 */
export interface OpcionRadio<T extends string> {
  valor: T;
  etiqueta: ReactNode;
  descripcion?: ReactNode;
  meta?: ReactNode;
  deshabilitada?: boolean;
}

export interface PropsGrupoRadio<T extends string> {
  titulo: ReactNode;
  valor: T | null;
  onCambio: (valor: T) => void;
  opciones: readonly OpcionRadio<T>[];
  /** 'tarjetas' cuando la diferencia entre una y otra necesita explicación. */
  aspecto?: 'lista' | 'tarjetas';
  className?: string;
}

export function GrupoRadio<T extends string>({
  titulo,
  valor,
  onCambio,
  opciones,
  aspecto = 'lista',
  className,
}: PropsGrupoRadio<T>) {
  const nombre = useId();
  return (
    <GrupoControles titulo={titulo} className={cn(className)}>
      {opciones.map((o) => {
        const radio = (
          <Radio
            name={nombre}
            value={o.valor}
            checked={o.valor === valor}
            disabled={o.deshabilitada}
            onChange={() => onCambio(o.valor)}
          />
        );
        return aspecto === 'tarjetas' ? (
          <Eleccion key={o.valor} titulo={o.etiqueta} texto={o.descripcion} meta={o.meta}>
            {radio}
          </Eleccion>
        ) : (
          <Control key={o.valor} etiqueta={o.etiqueta} descripcion={o.descripcion}>
            {radio}
          </Control>
        );
      })}
    </GrupoControles>
  );
}
