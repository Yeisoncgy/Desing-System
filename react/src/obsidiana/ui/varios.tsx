import { ScrollArea, Separator } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';

/** Una línea entre dos grupos. Con texto: «o», «hoy». */
export function Separador({
  className,
  orientation = 'horizontal',
  children,
  ...props
}: ComponentProps<typeof Separator.Root>) {
  if (children) return <div className={cn('ob-separador-texto', className)}>{children}</div>;
  return (
    <Separator.Root
      orientation={orientation}
      className={cn(
        'ob-separador',
        orientation === 'vertical' && 'ob-separador--vertical',
        className,
      )}
      {...props}
    />
  );
}

export interface PropsAreaDesplazable extends ComponentProps<typeof ScrollArea.Root> {
  /** Clases de la vista: por ejemplo, el alto máximo. */
  claseVista?: string;
  horizontal?: boolean;
  children: ReactNode;
}

function Barra({ orientacion }: { orientacion: 'vertical' | 'horizontal' }) {
  return (
    <ScrollArea.Scrollbar
      orientation={orientacion}
      className={cn(
        'flex touch-none p-0.5 select-none',
        orientacion === 'vertical' ? 'h-full w-2.5' : 'h-2.5 flex-col',
      )}
    >
      <ScrollArea.Thumb className="relative flex-1 rounded-pildora bg-(--barra-desplazamiento) hover:bg-(--barra-desplazamiento-hover)" />
    </ScrollArea.Scrollbar>
  );
}

/**
 * Una zona que se desliza con barras que no ocupan sitio y salen al pasar por encima. Las del
 * navegador ya tienen la cara del sistema: esta es para cuando no deben empujar el contenido.
 */
export function AreaDesplazable({
  className,
  claseVista,
  horizontal,
  children,
  ...props
}: PropsAreaDesplazable) {
  return (
    <ScrollArea.Root type="hover" className={cn('relative overflow-hidden', className)} {...props}>
      <ScrollArea.Viewport className={cn('size-full rounded-[inherit]', claseVista)}>
        {children}
      </ScrollArea.Viewport>
      <Barra orientacion="vertical" />
      {horizontal ? <Barra orientacion="horizontal" /> : null}
      <ScrollArea.Corner />
    </ScrollArea.Root>
  );
}
