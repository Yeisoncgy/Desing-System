import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { cn } from '../lib/cn';
import { useRefs } from '../lib/controlado';
import { LOCALE } from '../lib/formato';
import { motor } from '../motor';
import { useControlDeCampo, useMotivo } from './campo';

/*
 * Campos de texto: Entrada (una línea, con icono, prefijo, sufijo o acción), AreaTexto y
 * EntradaNumero (cifras y dinero).
 *
 *   <Entrada type="search" placeholder="Pedido, cliente o ciudad" icono={<IconoBuscar />} atajo="/" />
 *   <EntradaNumero valor={valor} onCambio={fijar} prefijo="USD" cuentas />
 */

export interface PropsEntrada extends ComponentProps<'input'> {
  /** Icono a la izquierda (16 px). */
  icono?: ReactNode;
  /** Texto a la izquierda, atenuado: «USD». */
  prefijo?: ReactNode;
  /** Unidad a la derecha, atenuada: «u», «días». */
  sufijo?: ReactNode;
  /** Algo que se pulsa a la derecha: un BotonIcono de tamaño sm. */
  accion?: ReactNode;
  tamano?: 'sm' | 'md';
  /** Alineada a la derecha, con cifras del mismo ancho. */
  cifras?: boolean;
  /** Para referencias y códigos: letra de ancho fijo. */
  codigo?: boolean;
  /** Su tecla: «/». Lleva el foco al campo desde cualquier parte. */
  atajo?: string;
  /** Lo que asoma tenue al otro lado de lo escrito. Lo pone <EntradaNumero cuentas>; con '' no asoma nada. */
  resultado?: string;
  claseContenedor?: string;
}

export function Entrada({
  className,
  claseContenedor,
  icono,
  prefijo,
  sufijo,
  accion,
  tamano = 'md',
  cifras,
  codigo,
  atajo,
  resultado,
  type = 'text',
  ...props
}: PropsEntrada) {
  const control = useControlDeCampo(props);
  const campo = (
    <input
      type={type}
      data-ob-atajo={atajo}
      {...props}
      {...control}
      className={cn(
        'ob-entrada',
        tamano === 'sm' && 'ob-entrada--sm',
        cifras && 'ob-entrada--cifras',
        codigo && 'ob-entrada--codigo',
        className,
      )}
    />
  );
  if (!icono && !prefijo && !sufijo && !accion && resultado === undefined) return campo;
  return (
    <div
      className={cn('ob-entrada-caja', claseContenedor)}
      data-resultado={resultado || undefined}
      style={{ '--ob-resultado': resultado?.length } as CSSProperties} // el sitio que pide
    >
      {icono ? <span className="ob-entrada-caja__icono">{icono}</span> : null}
      {prefijo ? <span className="ob-entrada-caja__prefijo">{prefijo}</span> : null}
      {campo}
      {sufijo ? <span className="ob-entrada-caja__sufijo">{sufijo}</span> : null}
      {accion ? <span className="ob-entrada-caja__accion">{accion}</span> : null}
    </div>
  );
}

/** Varias líneas. Crece con lo que se escribe. */
export function AreaTexto({ className, rows = 4, ...props }: ComponentProps<'textarea'>) {
  const control = useControlDeCampo(props);
  return <textarea rows={rows} {...props} {...control} className={cn('ob-area', className)} />;
}

const FORMATO_LIBRE = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 6 });
/** Una división da seis decimales; para leerla bastan dos. */
const FORMATO_CUENTA = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });

function formatear(valor: number | null, decimales?: number, cuentas?: boolean): string {
  if (valor === null || Number.isNaN(valor)) return '';
  if (decimales === undefined) return (cuentas ? FORMATO_CUENTA : FORMATO_LIBRE).format(valor);
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(valor);
}

/** Lee lo escrito en formato colombiano («1.234,5») o internacional («1234.5»). */
export function interpretarNumero(texto: string): number | null {
  let t = texto.replace(/\s/g, '').replace(/[−–]/g, '-');
  if (t === '' || t === '-') return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  // Un punto con tres cifras detrás separa miles; con otras, es decimal
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Una cuenta a medias: ya lleva un signo, pero todavía no da un número. */
const A_MEDIAS = /^\s*=|\d\s*[-+*/×÷x(]/i;

/** Lo que se escribe mientras se edita: sin separadores de miles. */
const suelto = (n: number) => String(n).replace('.', ',');

export interface PropsEntradaNumero
  extends Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type'> {
  valor: number | null;
  onCambio: (valor: number | null) => void;
  /** Moneda a la izquierda: «USD». */
  prefijo?: ReactNode;
  /** Unidad a la derecha: «u», «t». */
  unidad?: ReactNode;
  /** Decimales fijos al mostrar el valor (sin foco). */
  decimales?: number;
  /**
   * Acepta cuentas: «12.480 + 19 %», «3 x 655», «(412 + 260) / 24». El resultado asoma mientras se
   * escribe, y al salir o con Enter queda puesto.
   */
  cuentas?: boolean;
  /** Con `false` va a la izquierda, como los campos de texto que la acompañan. */
  cifras?: boolean;
  icono?: ReactNode;
  tamano?: 'sm' | 'md';
  /** Avisa si lo escrito no es un número, para que el formulario no lo guarde vacío. */
  onIlegible?: (ilegible: boolean) => void;
}

/**
 * Número o dinero. Con el foco se edita sin separadores de miles; al salir se muestra con formato. Lo
 * que no se puede leer se conserva y se marca en rojo al dejar el campo, no mientras se escribe. Para
 * pasos de uno en uno, <Numero>.
 */
export function EntradaNumero({
  valor,
  onCambio,
  unidad,
  decimales,
  cuentas,
  onFocus,
  onBlur,
  onKeyDown,
  onIlegible,
  ref,
  ...props
}: PropsEntradaNumero) {
  const [borrador, setBorrador] = useState<string | null>(null);
  const [marcado, setMarcado] = useState(false);
  const mostrado = borrador ?? formatear(valor, decimales, cuentas);
  const calcular = (texto: string) => (cuentas ? motor.utilidades.calcular(texto) : null);
  const leer = (texto: string) => calcular(texto) ?? interpretarNumero(texto);
  /** No se puede leer como número. Vacío y un signo menos solo no cuentan. */
  const esIlegible = (texto: string) => !/^\s*-?\s*$/.test(texto) && leer(texto) === null;
  // Al entrar con todo seleccionado, el valor con formato se cambia por el número suelto y ese
  // cambio perdía la selección: lo que se escribía quedaba pegado al final.
  const campo = useRef<HTMLInputElement>(null);
  const unida = useRefs(campo, ref);
  const decir = useMotivo(campo);
  const reseleccionar = useRef(false);
  useLayoutEffect(() => {
    if (!reseleccionar.current) return;
    reseleccionar.current = false;
    campo.current?.select();
  });
  const ilegible = borrador !== null && esIlegible(borrador);
  const cuenta = borrador === null ? null : calcular(borrador);
  const asoma =
    cuenta !== null ? `= ${formatear(cuenta, decimales, true)}` : A_MEDIAS.test(borrador ?? '') ? '=' : '';
  const marcar = (si: boolean) => {
    setMarcado(si);
    const ejemplo = cuentas ? 'un número o una cuenta: 100 x 32,5' : 'un número, por ejemplo 1.234,5';
    decir(si ? `No se entiende. Escribe ${ejemplo}` : '');
  };
  /** Lo propuesto se vuelve lo escrito: sale tenue, como el resultado que asomaba, y sube a pleno. */
  const asentar = (n: number) => {
    motor.anunciar(formatear(n, decimales, true));
    if (motor.movimiento.reducido()) return;
    campo.current?.animate([{ color: 'var(--texto-3)' }, { color: 'var(--texto-1)' }], {
      duration: motor.movimiento.tiempo('--t-morfo', 480),
      easing: 'ease-out',
    });
  };
  return (
    <Entrada
      cifras
      {...props}
      ref={unida}
      aria-invalid={marcado && ilegible ? true : props['aria-invalid']}
      // El teclado de números del celular no trae los signos
      inputMode={cuentas ? undefined : 'decimal'}
      autoComplete="off"
      sufijo={unidad}
      resultado={cuentas ? asoma : undefined}
      value={mostrado}
      onFocus={(e) => {
        onFocus?.(e); // antes: puede ser quien selecciona todo
        if (ilegible) return; // lo que no se pudo leer se conserva para corregirlo
        const el = e.currentTarget;
        reseleccionar.current =
          el.value !== '' && el.selectionStart === 0 && el.selectionEnd === el.value.length;
        setBorrador(valor === null ? '' : suelto(valor));
      }}
      onChange={(e) => {
        const texto = e.target.value;
        const n = leer(texto);
        setBorrador(texto);
        if (marcado) marcar(false);
        // Con la cuenta a medias sigue valiendo el último número: el formulario no pasa por vacío
        if (n !== null || !cuentas || !A_MEDIAS.test(texto)) onCambio(n);
        onIlegible?.(esIlegible(texto));
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.key !== 'Enter') return;
        if (ilegible) marcar(true);
        if (cuenta === null) return;
        setBorrador(suelto(cuenta));
        asentar(cuenta);
      }}
      onBlur={(e) => {
        if (ilegible) marcar(true);
        else {
          setBorrador(null);
          if (cuenta !== null) asentar(cuenta);
        }
        onBlur?.(e);
      }}
    />
  );
}
