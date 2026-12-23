import { Popover } from 'radix-ui';
import type { ComponentProps } from 'react';
import { useCanto } from '../lib/canto';
import { cn } from '../lib/cn';
import { useRefs } from '../lib/controlado';
import { esDeAvisos } from './avisos';

/*
 * Popover: una tarea corta sin salir de la pantalla. Nace del botón, el foco entra y al cerrar
 * vuelve a él. Escape o un clic fuera lo cierran.
 *
 *   <Emergente>
 *     <EmergenteDisparador asChild><Boton>Compartir</Boton></EmergenteDisparador>
 *     <EmergenteContenido aria-label="Compartir el pedido" className="w-80">
 *       <EmergenteTitulo>Compartir el pedido</EmergenteTitulo>
 *       <EmergentePie><EmergenteCerrar asChild><Boton tamano="sm">Cerrar</Boton></EmergenteCerrar></EmergentePie>
 *     </EmergenteContenido>
 *   </Emergente>
 */
export const Emergente = Popover.Root;
export const EmergenteDisparador = Popover.Trigger;
export const EmergenteAncla = Popover.Anchor;
export const EmergenteCerrar = Popover.Close;

/** El foco va a lo marcado con `data-ob-foco-inicial`; si no hay, al propio flotante. */
export function enfocarFlotante(e: Event) {
  const flotante = e.currentTarget as HTMLElement;
  e.preventDefault();
  (flotante.querySelector<HTMLElement>('[data-ob-foco-inicial]') ?? flotante).focus({
    preventScroll: true,
  });
}

export interface PropsEmergenteContenido extends ComponentProps<typeof Popover.Content> {
  /** Sin margen interior: lo que lleva dentro llega a los bordes. */
  sinRelleno?: boolean;
}

export function EmergenteContenido({
  className,
  sinRelleno,
  align = 'start',
  sideOffset = 6,
  collisionPadding,
  onOpenAutoFocus,
  onInteractOutside,
  ref,
  ...props
}: PropsEmergenteContenido) {
  const [margen, mirar] = useCanto();
  const unida = useRefs(mirar, ref);
  return (
    <Popover.Portal>
      <Popover.Content
        ref={unida}
        className={cn('ob-popover', sinRelleno && 'ob-popover--sin-relleno', className)}
        data-estado="abierto"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding ?? margen}
        onOpenAutoFocus={(e) => {
          onOpenAutoFocus?.(e);
          if (!e.defaultPrevented) enfocarFlotante(e);
        }}
        // «Deshacer» en un aviso no cierra lo que está abierto
        onInteractOutside={(e) => {
          onInteractOutside?.(e);
          if (esDeAvisos(e.target)) e.preventDefault();
        }}
        {...props}
      />
    </Popover.Portal>
  );
}

export function EmergenteTitulo({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('ob-popover__titulo', className)} {...props} />;
}
export function EmergenteTexto({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('ob-popover__texto', className)} {...props} />;
}
export function EmergentePie({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ob-popover__pie', className)} {...props} />;
}
