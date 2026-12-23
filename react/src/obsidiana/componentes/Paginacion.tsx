import { useLayoutEffect, useRef } from 'react';
import { IconoChevronDerecha, IconoChevronIzquierda } from '../iconos';
import { cn } from '../lib/cn';

/*
 * Paginación. La página donde se está lleva el cursor debajo. <TablaDatos> ya la trae.
 *
 *   <Paginacion pagina={pagina} total={12} onPagina={setPagina} />
 */

/** Qué páginas se escriben: siempre la primera, la última y las vecinas de la actual. */
export function paginasVisibles(actual: number, total: number): (number | 'hueco')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const vistas = new Set([0, total - 1, actual - 1, actual, actual + 1]);
  if (actual <= 2) for (const p of [1, 2, 3]) vistas.add(p);
  if (actual >= total - 3) for (const p of [total - 4, total - 3, total - 2]) vistas.add(p);
  const lista = [...vistas].filter((p) => p >= 0 && p < total).sort((a, b) => a - b);
  return lista.flatMap((p, i) => (i > 0 && p - (lista[i - 1] ?? 0) > 1 ? ['hueco' as const, p] : [p]));
}

export interface PropsPaginacion {
  /** Desde 0. */
  pagina: number;
  /** Cuántas páginas hay. */
  total: number;
  onPagina: (pagina: number) => void;
  etiqueta?: string;
  className?: string;
}

export function Paginacion({
  pagina,
  total,
  onPagina,
  etiqueta = 'Paginación',
  className,
}: PropsPaginacion) {
  const nav = useRef<HTMLElement>(null);
  const teniaFoco = useRef(false);

  // Si la flecha que se pulsó llegó al tope y se apaga, el foco no se pierde: va a la página
  useLayoutEffect(() => {
    if (!teniaFoco.current) return;
    teniaFoco.current = false;
    const activo = document.activeElement;
    if (activo instanceof HTMLButtonElement && nav.current?.contains(activo) && !activo.disabled) {
      return;
    }
    nav.current?.querySelector<HTMLElement>('[aria-current="page"]')?.focus({ preventScroll: true });
  }, [pagina]);

  const ir = (p: number) => {
    teniaFoco.current = nav.current?.contains(document.activeElement) ?? false;
    onPagina(p);
  };

  return (
    <nav ref={nav} className={cn('ob-paginacion', className)} aria-label={etiqueta}>
      <button
        type="button"
        className="ob-paginacion__boton"
        aria-label="Página anterior"
        disabled={pagina <= 0}
        onClick={() => ir(pagina - 1)}
      >
        <IconoChevronIzquierda tamano={16} />
      </button>
      {paginasVisibles(pagina, total).map((p, i) =>
        p === 'hueco' ? (
          <span key={`hueco-${i}`} className="ob-paginacion__hueco" aria-hidden>
            ·
          </span>
        ) : (
          <button
            key={p}
            type="button"
            className="ob-paginacion__boton"
            aria-label={`Página ${p + 1}`}
            aria-current={p === pagina ? 'page' : undefined}
            onClick={() => ir(p)}
          >
            {p + 1}
          </button>
        ),
      )}
      <button
        type="button"
        className="ob-paginacion__boton"
        aria-label="Página siguiente"
        disabled={pagina >= total - 1}
        onClick={() => ir(pagina + 1)}
      >
        <IconoChevronDerecha tamano={16} />
      </button>
    </nav>
  );
}
