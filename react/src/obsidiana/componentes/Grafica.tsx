import {
  type ComponentProps,
  type ReactNode,
  use,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react';
import { ContextoArmazon } from '../armazon/contexto';
import { IconoGraficaBarras, IconoTabla } from '../iconos';
import { cn } from '../lib/cn';
import { formatearNumero } from '../lib/formato';
import { useVistaConocida } from '../lib/movimiento';
import {
  type ColorSerie,
  type DatosAnillo,
  type DatosCalor,
  type DatosEjes,
  type DatosMeta,
  type DatoTocado,
  motor,
} from '../motor';
import { Boton, BotonIcono, type PropsBoton } from '../ui/boton';
import { Pista } from '../ui/pista';
import { Estado, type TonoEstado } from './Estado';

/*
 * Gráficas. Las dibuja el motor: aquí se dice cuál y con qué datos. Cuando los datos cambian, cada
 * barra y cada punto viaja a su valor nuevo. Se recorren con el cursor o con las flechas.
 *
 *   <Tarjeta>
 *     <EncabezadoTarjeta titulo="Entregas por semana" acciones={<VerTabla de="semanas" soloIcono />}>
 *       <Leyenda id="semanas-leyenda" />
 *     </EncabezadoTarjeta>
 *     <CuerpoTarjeta>
 *       <Grafica id="semanas" tipo="barras" leyenda="semanas-leyenda"
 *         etiqueta="Entregas por semana; de esta faltan 7 de 8"
 *         lleva={(dato) => `/pedidos?semana=${dato.etiqueta}`} llevaTexto="Ver sus pedidos"
 *         datos={{
 *           etiquetas: ['S50', 'S51', 'S52', 'S53'], eje: 'Semana', hoy: 2,
 *           apiladas: true, unidad: 'pedidos', previstoNombre: 'Por entregar',
 *           series: [
 *             { nombre: 'Terrestre', valores: [5, 5, 6, 2], previstos: [1, 1, 5, 2] },
 *             { nombre: 'Marítimo', valores: [4, 5, 2, 3], previstos: [0, 0, 2, 3] },
 *           ],
 *         }} />
 *     </CuerpoTarjeta>
 *   </Tarjeta>
 *
 * Lleno es lo que ya pasó; hueco, lo que falta. Una serie usa el color de la marca. Con varias, cada
 * una tiene el suyo por su posición y no cambia al filtrar; para fijarlo, en `serie` va su número, de
 * 1 a 6, o el nombre de un estado: `completado`, `vencido`… Con dos o más sale la leyenda.
 */

interface DatosDe {
  barras: DatosEjes;
  lineas: DatosEjes;
  /** La tendencia, en chiquito, al lado de una cifra. Con `etiquetas` también se recorre. */
  sparkline: DatosEjes;
  anillo: DatosAnillo;
  /** Dónde se junta el trabajo: un solo tono, de casi nada a lleno. */
  calor: DatosCalor;
  /** Lo que va contra lo prometido. */
  meta: DatosMeta;
}
export type TipoGrafica = keyof DatosDe;

const ALTOS = { sm: 160, md: 220, lg: 300 } as const;

interface PropsComunes {
  id?: string;
  /** Lo que se ve, dicho en una frase: es lo que oye quien usa lector de pantalla. */
  etiqueta: string;
  /** Solo barras y líneas; las demás miden lo que necesitan. Con `false` lo pone tu hoja de estilo. */
  alto?: keyof typeof ALTOS | false;
  /** El color de una sola serie, si no es el de la marca. */
  tono?: TonoEstado;
  /**
   * Con el `id` de una <Leyenda> vacía, sale allá: en la cabecera de la tarjeta, por ejemplo. `false` la
   * quita, si los nombres ya están a la vista. En un anillo, el de la <Leyenda> que se enciende con él.
   */
  leyenda?: boolean | string;
  /** Tocar un dato lleva a esta ruta, o a la que salga de él. */
  lleva?: string | ((dato: DatoTocado) => string);
  /** Lo que dice la pista si un dato se puede tocar: «Ver sus pedidos». Por defecto, «Abrir». */
  llevaTexto?: string;
  /** Se tocó un dato, con un clic o con Enter. Devolver `false` impide que lleve a otra parte. */
  alTocar?: (dato: DatoTocado) => unknown;
  className?: string;
}
interface PropsAnilloGrafica {
  /** Lo que dice el centro mientras no se señala una parte. Por defecto, el total. */
  centro?: { valor: string; etiqueta: string };
  /** Diámetro en píxeles. */
  tamano?: number;
}

export type PropsGrafica = PropsComunes &
  {
    [T in TipoGrafica]: { tipo: T; datos: DatosDe[T] } & (T extends 'anillo'
      ? PropsAnilloGrafica
      : { centro?: never; tamano?: never });
  }[TipoGrafica];

export function Grafica({
  id,
  tipo,
  datos,
  etiqueta,
  alto = 'md',
  tono,
  leyenda = true,
  lleva,
  llevaTexto,
  alTocar,
  centro,
  tamano,
  className,
}: PropsGrafica) {
  const caja = useRef<HTMLDivElement>(null);
  const armazon = use(ContextoArmazon);
  const conocida = useVistaConocida();

  // El motor escribe dentro de su caja. Al comparar por contenido, volver a pintar la página con los
  // mismos datos no la redibuja. Va con lo demás de la pantalla, en el mismo cuadro que las cifras.
  const contenido = JSON.stringify(datos);
  useLayoutEffect(() => {
    const el = caja.current;
    if (!el) return;
    const dibujar = motor.graficas[tipo] as (el: HTMLElement, datos: unknown) => void;
    dibujar(el, datos);
    // En una pantalla que ya se había visto aparece puesta: no vuelve a crecer
    if (conocida) el.setAttribute('data-ob-dibujada', '');
  }, [tipo, contenido, conocida]);

  const alDato = useEffectEvent((e: Event) => {
    const dato = (e as CustomEvent<DatoTocado>).detail;
    if (alTocar?.(dato) === false || !lleva) return;
    const ruta = typeof lleva === 'string' ? lleva : lleva(dato);
    if (armazon) armazon.navegar(ruta);
    else window.location.assign(ruta);
  });
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    el.addEventListener('ob:dato', alDato);
    return () => {
      el.removeEventListener('ob:dato', alDato);
      // Si la quitan con el cursor encima, el navegador no le avisa: su pista se quedaría en el aire
      el.dispatchEvent(new PointerEvent('pointerleave'));
    };
  }, [tipo]);

  const conEjes = tipo === 'barras' || tipo === 'lineas';
  const comunes = {
    ref: caja,
    id,
    'aria-label': etiqueta,
    'data-tono': tono,
    // Vacío: la mano y la pista las pone el motor, y a dónde se va lo dice React
    'data-ob-lleva': lleva || alTocar ? '' : undefined,
    'data-lleva-texto': llevaTexto,
  };
  if (tipo === 'sparkline') {
    return <span {...comunes} className={cn('ob-sparkline', className)} role="img" />;
  }
  return (
    // Envuelta: el motor pone la leyenda y la tabla a su lado, y así se van con ella
    <div key={tipo} className={cn('min-w-0', className)}>
      <div
        {...comunes}
        className={tipo === 'anillo' ? 'ob-dona' : 'ob-grafica'}
        role="group"
        data-leyenda={typeof leyenda === 'string' ? leyenda : leyenda ? undefined : 'no'}
        data-centro={centro?.valor}
        data-centro-etiqueta={centro?.etiqueta}
        data-tamano={tamano}
        style={conEjes && alto ? { height: ALTOS[alto] } : undefined}
      />
    </div>
  );
}

const oirTabla = (avisar: () => void) => {
  document.addEventListener('ob:tabla', avisar);
  return () => document.removeEventListener('ob:tabla', avisar);
};

export interface PropsVerTabla
  extends Omit<ComponentProps<'button'>, 'children' | 'onClick' | 'aria-label'>,
    Pick<PropsBoton, 'variante' | 'atajo'> {
  /** El id de la gráfica. */
  de: string;
  children?: string;
  textoVuelta?: string;
  /** Para la cabecera de una tarjeta: el texto pasa a su pista. */
  soloIcono?: boolean;
}

/** Acuesta la gráfica en su tabla y la vuelve a levantar: toda gráfica tiene una. */
export function VerTabla({
  de,
  children = 'Ver como tabla',
  textoVuelta = 'Ver como gráfica',
  soloIcono,
  variante,
  ...props
}: PropsVerTabla) {
  // Mientras se ve la tabla, el motor esconde la gráfica
  const enTabla = useSyncExternalStore(
    oirTabla,
    () => document.getElementById(de)?.hidden ?? false,
    () => false,
  );
  const texto = enTabla ? textoVuelta : children;
  const icono = enTabla ? <IconoGraficaBarras /> : <IconoTabla />;
  const cambiar = () => {
    const grafica = document.getElementById(de);
    if (grafica) motor.graficas.tabla(grafica);
  };
  if (soloIcono) {
    return (
      <Pista contenido={texto}>
        <BotonIcono etiqueta={texto} tamano="sm" {...props} onClick={cambiar}>
          {icono}
        </BotonIcono>
      </Pista>
    );
  }
  return (
    <Boton variante={variante} tamano="sm" {...props} onClick={cambiar}>
      {icono}
      {texto}
    </Boton>
  );
}

export interface ElementoLeyenda {
  nombre: ReactNode;
  /** El mismo color que lleva en la gráfica. Un estado va con su forma, la misma de la tabla. */
  serie: ColorSerie;
  valor?: number | string;
  /** Su parte del total: «80 %». */
  parte?: string;
}

/**
 * La leyenda de un anillo, con sus valores, o la de varias gráficas a la vez. Sin `elementos` es solo el
 * sitio: la llena la gráfica que la nombre en `leyenda`.
 */
export function Leyenda({
  elementos,
  filas,
  className,
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  elementos?: readonly ElementoLeyenda[];
  /** Una por renglón, con el valor y la parte a la derecha. */
  filas?: boolean;
}) {
  return (
    <div className={cn('ob-leyenda', filas && 'ob-leyenda--filas', className)} {...props}>
      {elementos?.map((e) => (
        <span key={e.serie} className="ob-leyenda__elemento">
          {typeof e.serie === 'string' && e.serie !== 'neutra' ? (
            <Estado estado={e.serie}>{e.nombre}</Estado>
          ) : (
            <>
              <span className="ob-leyenda__muestra" data-serie={e.serie} />
              {e.nombre}
            </>
          )}
          {e.valor == null ? null : (
            <span className="ob-leyenda__valor">
              {typeof e.valor === 'number' ? formatearNumero(e.valor) : e.valor}
            </span>
          )}
          {e.parte ? <span className="ob-leyenda__parte">{e.parte}</span> : null}
        </span>
      ))}
    </div>
  );
}
