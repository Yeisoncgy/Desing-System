import { HoverCard } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/*
 * Tarjeta emergente: lo justo para no tener que abrir algo. Sale al detenerse sobre un enlace y da
 * tiempo a pasar a ella. Lo que diga tiene que estar también en otra parte: con el dedo no sale.
 *
 *   <TarjetaEmergente titulo="Altamira" texto="Bogotá, cliente desde 2019"
 *     avatar={<Avatar iniciales="AL" empresa tamano="lg" />}
 *     datos={[{ etiqueta: 'Pedidos', valor: 128 }]}>
 *     <a className="ob-enlace" href="#/clientes/altamira">Altamira</a>
 *   </TarjetaEmergente>
 */
export interface PropsTarjetaEmergente {
  /** El enlace. Un solo elemento. */
  children: ReactNode;
  titulo?: ReactNode;
  texto?: ReactNode;
  avatar?: ReactNode;
  datos?: readonly { etiqueta: string; valor: ReactNode }[];
  /** Contenido libre, debajo de lo anterior. */
  contenido?: ReactNode;
  lado?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
}

export function TarjetaEmergente({
  children,
  titulo,
  texto,
  avatar,
  datos,
  contenido,
  lado = 'bottom',
  className,
}: PropsTarjetaEmergente) {
  return (
    <HoverCard.Root openDelay={380} closeDelay={160}>
      <HoverCard.Trigger asChild>{children}</HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content
          className={cn('ob-tarjeta-emergente', className)}
          data-estado="abierto"
          side={lado}
          align="start"
          sideOffset={8}
          collisionPadding={12}
        >
          {titulo ? (
            <div className="ob-tarjeta-emergente__cabeza">
              {avatar}
              <div>
                <p className="ob-tarjeta-emergente__titulo">{titulo}</p>
                {texto ? <p className="ob-tarjeta-emergente__texto">{texto}</p> : null}
              </div>
            </div>
          ) : null}
          {datos?.length ? (
            <dl className="ob-tarjeta-emergente__datos">
              {datos.map((d) => (
                <div key={d.etiqueta}>
                  <dt>{d.etiqueta}</dt>
                  <dd>{d.valor}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {contenido}
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}
