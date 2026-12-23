import { type ComponentProps, createContext, use } from 'react';
import { clicNormal } from '../lib/enlace';

/** Lo que cualquier pantalla puede pedirle al armazón: `const { abrirPaleta } = useArmazon()`. */
export interface AccionesArmazon {
  abrirPaleta: () => void;
  /** Pliega o despliega la barra lateral; en un celular, la abre. */
  alternarLateral: () => void;
  lateralPlegada: boolean;
  /** En un celular la barra lateral es un panel: si está a la vista. */
  panelAbierto: boolean;
  /** Va a una ruta con el enrutador de la herramienta. */
  navegar: (ruta: string) => void;
  /** Dirección real de una ruta, para el atributo href: '#/pedidos' si se enruta con hash. */
  hrefDe: (ruta: string) => string;
  rutaActual: string;
}

export const ContextoArmazon = createContext<AccionesArmazon | null>(null);

export function useArmazon(): AccionesArmazon {
  const contexto = use(ContextoArmazon);
  if (!contexto) throw new Error('useArmazon se usa dentro de <Armazon>');
  return contexto;
}

/**
 * Enlace interno: un <a href> de verdad, que se puede abrir en otra pestaña o copiar, y que en un
 * clic normal navega con el enrutador de la herramienta.
 */
export function Enlace({
  ruta,
  onClick,
  ...props
}: Omit<ComponentProps<'a'>, 'href'> & { ruta: string }) {
  const { navegar, hrefDe } = useArmazon();
  return (
    <a
      {...props}
      href={hrefDe(ruta)}
      onClick={(e) => {
        onClick?.(e);
        if (!clicNormal(e)) return;
        e.preventDefault();
        navegar(ruta);
      }}
    />
  );
}

/** Si la ruta actual pertenece a un destino. '/' solo con la ruta exacta. */
export function rutaCoincide(destino: string, ruta: string): boolean {
  if (destino === '/') return ruta === '/' || ruta === '';
  return ruta === destino || ruta.startsWith(`${destino}/`);
}
