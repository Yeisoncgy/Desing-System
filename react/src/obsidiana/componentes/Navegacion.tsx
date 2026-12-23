import { Fragment, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { IconoChevronDerecha } from '../iconos';
import { cn } from '../lib/cn';
import { clicNormal } from '../lib/enlace';
import { useIndicador } from '../lib/indicador';
import { motor } from '../motor';

/*
 * Dónde se está y qué ha pasado: miga, secciones de una página larga, pasos y línea de tiempo.
 *
 *   <Miga camino={[
 *     { etiqueta: 'Pedidos', href: '/pedidos', alIr: () => navegar('/pedidos') },
 *     { etiqueta: 'PE-26014' },
 *   ]} />
 *   <Secciones secciones={[{ id: 'empresa', etiqueta: 'Empresa' }, { id: 'pagos', etiqueta: 'Pagos' }]} />
 *   <Pasos actual={1} pasos={[{ titulo: 'Datos' }, { titulo: 'Entrega' }, { titulo: 'Pago' }]} />
 *   <LineaTiempo hitos={[{ titulo: 'En fabricación', meta: 'Desde el 06 nov', vivo: true }]} />
 */

export interface TramoMiga {
  etiqueta: ReactNode;
  icono?: ReactNode;
  /** Adónde lleva. El último, que es donde se está, no lo necesita. */
  href?: string;
  /** Un clic normal llega aquí para que navegue tu enrutador, sin volver a cargar la página. */
  alIr?: () => void;
}

export function Miga({
  camino,
  className,
}: {
  camino: readonly TramoMiga[];
  className?: string;
}) {
  return (
    <nav className={cn('ob-miga', className)} aria-label="Ubicación">
      <ol>
        {camino.map((tramo, i) => {
          const { href, alIr } = tramo;
          const contenido = (
            <>
              {tramo.icono}
              {tramo.etiqueta}
            </>
          );
          return (
            <Fragment key={i}>
              {i > 0 ? (
                <li className="ob-miga__sep" aria-hidden>
                  <IconoChevronDerecha tamano={14} />
                </li>
              ) : null}
              <li>
                {href && i < camino.length - 1 ? (
                  <a
                    className="ob-miga__enlace"
                    href={href}
                    onClick={(e) => {
                      if (!alIr || !clicNormal(e)) return;
                      e.preventDefault();
                      alIr();
                    }}
                  >
                    {contenido}
                  </a>
                ) : (
                  <span className="ob-miga__actual" aria-current="page">
                    {contenido}
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

export interface SeccionPagina {
  /** El id del bloque al que lleva. */
  id: string;
  etiqueta: ReactNode;
}

/** La caja que se desliza y contiene a un elemento; null si es la página entera. */
function cajaQueDesliza(el: Element): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  }
  return null;
}

/** Barra fija con las partes de una página larga. El guion avanza solo mientras se lee. */
export function Secciones({
  secciones,
  etiqueta = 'Secciones',
  className,
}: {
  secciones: readonly SeccionPagina[];
  etiqueta?: string;
  className?: string;
}) {
  const [actual, setActual] = useState(secciones[0]?.id);
  const { caja, pieza } = useIndicador<HTMLElement>('a[aria-current="true"]', actual, 'linea');
  // La que se pulsó manda hasta que la persona vuelva a deslizar
  const pulsada = useRef(false);

  useEffect(() => {
    const nav = caja.current;
    if (!nav) return;
    const contenedor = cajaQueDesliza(nav);
    const oyente: HTMLElement | Window = contenedor ?? window;
    let cuadro = 0;
    const leer = () => {
      cuadro = 0;
      const rueda = contenedor ?? document.scrollingElement;
      if (pulsada.current || !rueda) return;
      const bloques = secciones
        .map((s) => document.getElementById(s.id))
        .filter((b): b is HTMLElement => b !== null);
      const alFinal =
        rueda.scrollTop > 0 && rueda.scrollTop + rueda.clientHeight >= rueda.scrollHeight - 2;
      const techo = (contenedor?.getBoundingClientRect().top ?? 0) + nav.offsetHeight + 28;
      const leida = alFinal
        ? bloques.at(-1)
        : (bloques.filter((b) => b.getBoundingClientRect().top <= techo).at(-1) ?? bloques[0]);
      if (leida) setActual(leida.id);
    };
    const alDeslizar = () => {
      cuadro ||= requestAnimationFrame(leer);
    };
    const soltar = (e: Event) => {
      if (e.type !== 'keydown' || !nav.contains(e.target as Node)) pulsada.current = false;
    };
    oyente.addEventListener('scroll', alDeslizar, { passive: true });
    for (const gesto of ['wheel', 'touchmove', 'keydown']) {
      oyente.addEventListener(gesto, soltar, { passive: true });
    }
    return () => {
      cancelAnimationFrame(cuadro);
      oyente.removeEventListener('scroll', alDeslizar);
      for (const gesto of ['wheel', 'touchmove', 'keydown']) {
        oyente.removeEventListener(gesto, soltar);
      }
    };
  }, [secciones, caja]);

  // En una pantalla angosta la barra se desliza: la actual queda al centro
  useEffect(() => {
    const nav = caja.current;
    const enlace = nav?.querySelector<HTMLElement>('a[aria-current="true"]');
    if (!nav || !enlace || !actual || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({
      left: enlace.offsetLeft - (nav.clientWidth - enlace.offsetWidth) / 2,
      behavior: motor.movimiento.reducido() ? 'auto' : 'smooth',
    });
  }, [actual, caja]);

  const ir = (e: MouseEvent, id: string) => {
    const nav = caja.current;
    const bloque = document.getElementById(id);
    if (!nav || !bloque || !clicNormal(e)) return;
    e.preventDefault();
    pulsada.current = true;
    setActual(id);
    const contenedor = cajaQueDesliza(nav);
    const rueda = contenedor ?? document.scrollingElement;
    const techo = (contenedor?.getBoundingClientRect().top ?? 0) + nav.offsetHeight;
    rueda?.scrollTo({
      top: rueda.scrollTop + bloque.getBoundingClientRect().top - techo,
      behavior: motor.movimiento.reducido() ? 'auto' : 'smooth',
    });
    // El foco va con la lectura: el siguiente Tab sigue desde ahí
    if (!bloque.hasAttribute('tabindex')) bloque.tabIndex = -1;
    bloque.focus({ preventScroll: true });
  };

  return (
    <nav ref={caja} className={cn('ob-subnav', className)} aria-label={etiqueta} data-ob-listo="">
      {secciones.map((s) => (
        <a
          key={s.id}
          className="ob-subnav__enlace"
          href={`#${s.id}`}
          aria-current={s.id === actual || undefined}
          onClick={(e) => ir(e, s.id)}
        >
          {s.etiqueta}
        </a>
      ))}
      <span ref={pieza} className="ob-subnav__indicador" aria-hidden />
    </nav>
  );
}

export interface Paso {
  titulo: ReactNode;
  descripcion?: ReactNode;
}

/** Un trámite con orden. El visto y el número los pone el sistema. */
export function Pasos({
  pasos,
  actual,
  vertical,
  className,
}: {
  pasos: readonly Paso[];
  /** En cuál se está, desde 0. Con `pasos.length`, todos hechos. */
  actual: number;
  vertical?: boolean;
  className?: string;
}) {
  return (
    <ol className={cn('ob-pasos', vertical && 'ob-pasos--vertical', className)}>
      {pasos.map((p, i) => (
        <li
          key={i}
          className="ob-paso"
          data-estado={i < actual ? 'completado' : i === actual ? 'actual' : 'pendiente'}
          aria-current={i === actual ? 'step' : undefined}
        >
          <span className="ob-paso__marca" />
          <span className="ob-paso__texto">
            <span className="ob-paso__titulo">{p.titulo}</span>
            {p.descripcion ? <span className="ob-paso__descripcion">{p.descripcion}</span> : null}
            {i < actual ? <span className="ob-solo-lector">Hecho</span> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

export interface Hito {
  titulo: ReactNode;
  /** Cuándo y quién: «Hoy · 10:42». */
  meta?: ReactNode;
  texto?: ReactNode;
  tono?: 'acento' | 'vivo' | 'verde' | 'ambar' | 'rojo';
  /** Está pasando ahora: el cursor de la marca. */
  vivo?: boolean;
  /** Todavía no pasa: va en anillo, como un estado pendiente. */
  previsto?: boolean;
  /** Varios cambios automáticos juntos: «6 cambios automáticos». */
  plegado?: boolean;
}

/** Lo que ha pasado con algo, de lo más nuevo a lo más viejo. */
export function LineaTiempo({
  hitos,
  className,
}: {
  hitos: readonly Hito[];
  className?: string;
}) {
  return (
    <ol className={cn('ob-linea-tiempo', className)}>
      {hitos.map((h, i) => (
        <li
          key={i}
          className={cn('ob-hito', h.plegado && 'ob-hito--plegado')}
          data-tono={h.tono}
          data-vivo={h.vivo ? '' : undefined}
          data-previsto={h.previsto ? '' : undefined}
        >
          <span className="ob-hito__punto" />
          <div className="ob-hito__cuerpo">
            <p className="ob-hito__titulo">{h.titulo}</p>
            {h.meta ? <p className="ob-hito__meta">{h.meta}</p> : null}
            {h.texto ? <div className="ob-hito__texto">{h.texto}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
