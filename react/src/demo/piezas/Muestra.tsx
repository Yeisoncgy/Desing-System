import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import {
  BloqueCodigo,
  Boton,
  cn,
  CuerpoTarjeta,
  EncabezadoTarjeta,
  IconoCodigo,
  motor,
  Tarjeta,
  useUltimo,
} from '../../obsidiana';
import { codigoDe, colorear } from './codigo';

/*
 * El marco de la página Piezas. Cada muestra es una tarjeta con algo que funciona, y su código debajo
 * cuando se pide. La rejilla es de 12 columnas; en una pantalla angosta va una muestra bajo otra.
 */
const ANCHOS = {
  5: '@4xl:col-span-5',
  6: '@4xl:col-span-6',
  7: '@4xl:col-span-7',
  12: '@4xl:col-span-12',
} as const;

export interface PropsMuestra {
  titulo: string;
  /** Qué hacer con ella, en pocas palabras. */
  nota?: string;
  /** De dónde sale su código: «Botones/QueTrabajan». */
  codigo: string;
  columnas?: keyof typeof ANCHOS;
  /** Lo que se muestra ya son tarjetas: van en una bandeja, no dentro de otra tarjeta. */
  bandeja?: boolean;
  /** Se hace sola una vez, cuando ya se ve casi entera, para que se entienda sin tocar nada. */
  alVerse?: () => void;
  /** Las clases del cuerpo. */
  className?: string;
  children: ReactNode;
}

export function Muestra({
  titulo,
  nota,
  codigo,
  columnas = 6,
  bandeja,
  alVerse,
  className,
  children,
}: PropsMuestra) {
  const [fuente, setFuente] = useState<string | null>(null);
  const id = useId();
  const marco = useRef<HTMLDivElement>(null);
  const estreno = useUltimo(alVerse);
  useEffect(() => {
    if (!marco.current || !estreno.current || motor.movimiento.reducido()) return;
    let reloj: ReturnType<typeof setTimeout>;
    const ojo = new IntersectionObserver(
      ([v]) => {
        if (!v?.isIntersecting) return;
        ojo.disconnect();
        // Si alguien ya la está usando, no se le mueve nada
        reloj = setTimeout(() => marco.current?.matches(':focus-within') || estreno.current?.(), 600);
      },
      { threshold: 0.75 },
    );
    ojo.observe(marco.current);
    return () => {
      ojo.disconnect();
      clearTimeout(reloj);
    };
  }, [estreno]);
  const encabezado = (
    <EncabezadoTarjeta
      titulo={titulo}
      // En un celular el título va entero y la nota sobra
      meta={nota && <span className="@max-2xl:hidden">{nota}</span>}
      nivel={3}
      sinLinea={bandeja}
      className="pr-28"
    />
  );
  return (
    <>
      <div ref={marco} className={cn('relative flex min-w-0 flex-col', ANCHOS[columnas])}>
        {bandeja ? (
          <div className="flex flex-1 flex-col rounded-tarjeta bg-carril shadow-hundido">
            {encabezado}
            <div className={cn('grid flex-1 p-4.5 pt-0', className)}>{children}</div>
          </div>
        ) : (
          <Tarjeta className="flex flex-1 flex-col">
            {encabezado}
            <CuerpoTarjeta className={cn('flex flex-1 flex-col gap-4', className)}>
              {children}
            </CuerpoTarjeta>
          </Tarjeta>
        )}
        {/* Es de la página, no de la pieza: por eso va por fuera de la tarjeta */}
        <Boton
          variante="fantasma"
          tamano="sm"
          className="absolute top-2.5 right-2 text-texto-3"
          aria-expanded={fuente !== null}
          aria-controls={fuente === null ? undefined : id}
          aria-label={`Código de «${titulo}»`}
          onClick={async () => setFuente(fuente === null ? await codigoDe(codigo) : null)}
        >
          <IconoCodigo tamano={14} />
          Código
        </Boton>
      </div>
      {fuente === null ? null : (
        <BloqueCodigo
          abierto
          id={id}
          titulo={`${codigo.split('/')[1]}.tsx`}
          codigo={fuente}
          className="ob-entrar col-span-full min-w-0"
        >
          {colorear(fuente)}
        </BloqueCodigo>
      )}
    </>
  );
}
