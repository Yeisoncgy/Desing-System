import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { IconoChevronAbajo, IconoCopiar } from '../iconos';
import { cn } from '../lib/cn';
import { useRefs } from '../lib/controlado';
import { motor } from '../motor';

/*
 * Botón: una tecla. Sobresale, y al pulsarla se hunde un píxel. Uno principal por pantalla.
 *
 *   <Boton variante="primario" atajo="N">Nuevo pedido</Boton>
 *   <Boton desplegable>Exportar</Boton>
 *   <BotonIcono etiqueta="Editar" atajo="E"><IconoEditar /></BotonIcono>
 *
 * El atajo es una letra sola: con Ctrl casi todas son del navegador. Se escribe una vez y sale en la
 * pista, en Ctrl K, en la lista de «?» y encima del botón al dejar Ctrl pulsado.
 *
 *   const [estado, guardar] = useAccion(() => guardarPedido());
 *   <Boton variante="primario" estado={estado} textoCargando="Guardando" textoListo="Guardado"
 *     onClick={guardar}>Guardar cambios</Boton>
 */

export const variantesBoton = cva('ob-boton', {
  variants: {
    variante: {
      primario: 'ob-boton--primario',
      secundario: 'ob-boton--secundario',
      fantasma: 'ob-boton--fantasma',
      destructivo: 'ob-boton--destructivo',
      'destructivo-suave': 'ob-boton--destructivo-suave',
    },
    tamano: { sm: 'ob-boton--sm', md: '', lg: 'ob-boton--lg' },
    /** Ocupa todo el ancho disponible. */
    bloque: { true: 'ob-boton--bloque', false: '' },
  },
  defaultVariants: { variante: 'secundario', tamano: 'md' },
});

export const variantesBotonIcono = cva('ob-boton ob-boton--icono', {
  variants: {
    tamano: { xs: 'ob-boton--xs', sm: 'ob-boton--sm', md: '', lg: 'ob-boton--lg' },
    variante: { fantasma: '', borde: 'ob-boton--borde' },
  },
  defaultVariants: { tamano: 'md', variante: 'fantasma' },
});

export type EstadoAccion = 'reposo' | 'cargando' | 'listo';

/** Las tres caras ocupan la misma celda: el ancho es el de la más ancha y no cambia. */
function Caras({
  estado,
  textoCargando,
  textoListo,
  children,
}: {
  estado: EstadoAccion;
  textoCargando?: ReactNode;
  textoListo?: ReactNode;
  children: ReactNode;
}) {
  return (
    <span className="ob-boton__caras">
      <span
        className="ob-boton__cara ob-boton__cara--reposo"
        aria-hidden={estado !== 'reposo' || undefined}
      >
        {children}
      </span>
      <span
        className="ob-boton__cara ob-boton__cara--cargando"
        aria-hidden={estado !== 'cargando' || undefined}
      >
        <span>
          <span className="ob-boton__texto-cargando">{textoCargando}</span>
          <span className="ob-cursor" data-vivo="" />
        </span>
      </span>
      <span
        className="ob-boton__cara ob-boton__cara--listo"
        aria-hidden={estado !== 'listo' || undefined}
      >
        <svg
          viewBox="0 0 24 24"
          width={16}
          height={16}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M5 12.5 10 17.5 19 7" pathLength={1} />
        </svg>
        <span className="ob-boton__texto-listo">{textoListo}</span>
      </span>
    </span>
  );
}

const atributosEstado = (estado: EstadoAccion | undefined, disabled: boolean | undefined) => ({
  'data-estado': estado,
  'aria-busy': estado === 'cargando' || undefined,
  disabled: disabled || estado === 'cargando',
});

/**
 * Mientras trabaja, el botón se apaga y el navegador le quita el foco. Al terminar se le devuelve, si
 * nadie más lo tomó: quien va con el teclado sigue donde estaba.
 */
function useFocoQueVuelve(estado: EstadoAccion | undefined, ref: Ref<HTMLButtonElement> | undefined) {
  const boton = useRef<HTMLButtonElement>(null);
  const loTenia = useRef(false);
  useLayoutEffect(() => {
    if (estado === 'cargando') loTenia.current ||= document.activeElement === boton.current;
    else if (loTenia.current) {
      loTenia.current = false;
      if (document.activeElement === document.body) boton.current?.focus({ preventScroll: true });
    }
  }, [estado]);
  return useRefs(ref, boton);
}

export interface PropsBoton extends ComponentProps<'button'>, VariantProps<typeof variantesBoton> {
  asChild?: boolean;
  /** Estado de una acción que tarda. El ancho del botón no cambia entre estados. */
  estado?: EstadoAccion;
  /** Lo que dice al terminar. Por defecto, «Listo». */
  textoListo?: ReactNode;
  /** Lo que dice mientras trabaja; el cursor de la marca va al lado. */
  textoCargando?: ReactNode;
  /** Un número dentro del botón: «Filtros 2». Con 0 no se muestra. */
  contador?: number;
  /** Abre un menú: lleva la flecha, que gira cuando está abierto. */
  desplegable?: boolean;
  /** Su tecla: «N», «Ctrl Enter». La pulsa aunque el foco esté en otra parte, menos dentro de un campo. */
  atajo?: string;
}

export function Boton({
  className,
  variante,
  tamano,
  bloque,
  asChild = false,
  estado,
  textoListo = 'Listo',
  textoCargando,
  contador,
  desplegable,
  atajo,
  children,
  disabled,
  ref,
  ...props
}: PropsBoton) {
  const clase = cn(variantesBoton({ variante, tamano, bloque }), className);
  const unida = useFocoQueVuelve(estado, ref);
  if (asChild) {
    return (
      <Slot.Root ref={ref} className={clase} data-ob-atajo={atajo} {...props}>
        {children}
      </Slot.Root>
    );
  }
  const contenido = (
    <>
      {children}
      {contador ? <span className="ob-boton__contador">{contador}</span> : null}
      {desplegable ? <IconoChevronAbajo tamano={14} className="ob-boton__chevron" /> : null}
    </>
  );
  return (
    <button
      ref={unida}
      type="button"
      className={clase}
      data-ob-atajo={atajo}
      {...props}
      {...atributosEstado(estado, disabled)}
    >
      {estado ? (
        <Caras estado={estado} textoCargando={textoCargando} textoListo={textoListo}>
          {contenido}
        </Caras>
      ) : (
        contenido
      )}
    </button>
  );
}

export interface PropsBotonIcono
  extends Omit<ComponentProps<'button'>, 'aria-label'>,
    VariantProps<typeof variantesBotonIcono> {
  /** Nombre accesible obligatorio: un botón de solo icono no tiene texto a la vista. */
  etiqueta: string;
  estado?: EstadoAccion;
  asChild?: boolean;
  /** Su tecla: «E», «/». */
  atajo?: string;
}

export function BotonIcono({
  etiqueta,
  className,
  tamano,
  variante,
  estado,
  asChild,
  atajo,
  disabled,
  children,
  ref,
  ...props
}: PropsBotonIcono) {
  const clase = cn(variantesBotonIcono({ tamano, variante }), className);
  const unida = useFocoQueVuelve(estado, ref);
  if (asChild) {
    return (
      <Slot.Root ref={ref} aria-label={etiqueta} className={clase} data-ob-atajo={atajo} {...props}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <button
      ref={unida}
      type="button"
      aria-label={etiqueta}
      className={clase}
      data-ob-atajo={atajo}
      {...props}
      {...atributosEstado(estado, disabled)}
    >
      {estado ? <Caras estado={estado}>{children}</Caras> : children}
    </button>
  );
}

/** Copia un texto y lo dice en el propio botón. Sin `children` es solo el icono. */
export function BotonCopiar({
  texto,
  etiqueta = 'Copiar',
  children,
  ...props
}: Omit<PropsBotonIcono, 'etiqueta' | 'estado' | 'asChild' | 'variante'> & {
  texto: string;
  etiqueta?: string;
  /** Con texto al lado del icono, la cara del botón. */
  variante?: PropsBoton['variante'];
}) {
  const [copiado, copiar] = useAccion(() => motor.copiar(texto), {
    listo: 1400,
    alFallar: () =>
      motor.aviso({
        titulo: 'No se pudo copiar',
        descripcion: 'El navegador no dejó usar el portapapeles.',
        tono: 'error',
      }),
  });
  const estado = copiado === 'listo' ? 'listo' : 'reposo';
  const { variante, ...comunes } = props;
  if (children) {
    const { tamano, ...resto } = comunes;
    return (
      <Boton
        variante={variante}
        tamano={tamano === 'xs' ? 'sm' : tamano}
        estado={estado}
        textoListo="Copiado"
        {...resto}
        onClick={copiar}
      >
        {children}
      </Boton>
    );
  }
  return (
    <BotonIcono etiqueta={etiqueta} tamano="sm" estado={estado} {...comunes} onClick={copiar}>
      <IconoCopiar />
    </BotonIcono>
  );
}

/** Botones pegados que forman una sola pieza: acercar y alejar, anterior y siguiente. */
export function GrupoBotones({ className, ...props }: ComponentProps<'div'>) {
  return <div role="group" className={cn('ob-grupo-botones', className)} {...props} />;
}

/** Fila de acciones separadas. */
export function Acciones({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ob-acciones', className)} {...props} />;
}

/**
 * La secuencia completa de un botón que trabaja: cargando, listo (1,6 s) y reposo. Si el trabajo
 * falla vuelve a reposo y deja pasar el error a `alFallar`.
 */
export function useAccion(
  trabajo: () => unknown,
  { listo = 1600, alFallar }: { listo?: number; alFallar?: (error: unknown) => void } = {},
): [EstadoAccion, () => Promise<void>] {
  const [estado, setEstado] = useState<EstadoAccion>('reposo');
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(reloj.current), []);
  const correr = async () => {
    clearTimeout(reloj.current);
    setEstado('cargando');
    try {
      await trabajo();
      setEstado('listo');
      reloj.current = setTimeout(() => setEstado('reposo'), listo);
    } catch (error) {
      setEstado('reposo');
      if (!alFallar) throw error;
      alFallar(error);
    }
  };
  return [estado, correr];
}
