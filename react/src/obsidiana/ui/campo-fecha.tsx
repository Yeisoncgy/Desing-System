import { Popover } from 'radix-ui';
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { IconoCalendario, IconoChevronDerecha, IconoChevronIzquierda } from '../iconos';
import { useCanto } from '../lib/canto';
import { cn } from '../lib/cn';
import {
  diaHablado,
  DIAS_SEMANA,
  diaSemana,
  diasEntre,
  diaVista,
  hoyISO,
  inicioMes,
  MESES,
  partesDia,
  type Periodo,
  periodosListos,
  sumarDias,
  sumarMeses,
} from '../lib/fechas';
import { plural } from '../lib/formato';
import { CURVA } from '../lib/movimiento';
import { motor } from '../motor';
import { BotonIcono } from './boton';
import { useControlDeCampo, useMotivo } from './campo';

/*
 * Fechas de solo día. El valor es texto `aaaa-mm-dd` y nunca pasa por UTC.
 *
 *   <CampoFecha valor={entrega} onCambio={setEntrega} min="2026-11-01" />
 *   <CampoPeriodo valor={periodo} onCambio={setPeriodo} aria-label="Periodo" />
 *   <Calendario valor={dia} onCambio={setDia} aria-label="Día de entrega" />
 *
 * Se escribe 14/11/2026, 14/11, «14 nov», «hoy» o «mañana»; Alt + ↓ abre el calendario. Ahí las
 * flechas mueven un día, RePág y AvPág un mes (con Mayús, un año), Inicio y Fin van a los extremos
 * de la semana, Enter elige y Escape cierra. Hoy lleva el cursor debajo.
 */

/** Lee lo escrito: «14/11/2026», «14/11», «2026-11-14», «14 nov», «hoy». Null si no es una fecha. */
export const interpretarFecha = (texto: string): string | null => motor.fecha.leer(texto);

interface Limites {
  min?: string;
  max?: string;
}
const dentro = (dia: string, { min, max }: Limites) =>
  !(min && dia < min) && !(max && dia > max);

/* --- La rejilla de un mes --------------------------------------------------------------------- */

interface MarcasDia {
  'aria-pressed'?: boolean;
  'data-inicio'?: '';
  'data-fin'?: '';
  'data-en-rango'?: '';
}

interface PropsMes extends Limites {
  enfocado: string;
  onEnfocado: (dia: string) => void;
  hoy: string;
  marcas: (dia: string) => MarcasDia;
  onElegir: (dia: string) => void;
  onSobre?: (dia: string) => void;
  focoInicial?: boolean;
  pie: ReactNode;
}

function Mes({
  enfocado,
  onEnfocado,
  hoy,
  marcas,
  onElegir,
  onSobre,
  focoInicial,
  pie,
  min,
  max,
}: PropsMes) {
  const caja = useRef<HTMLDivElement>(null);
  const rejilla = useRef<HTMLDivElement>(null);
  const seguirFoco = useRef(false);
  useLayoutEffect(() => {
    if (!seguirFoco.current) return;
    seguirFoco.current = false;
    caja.current
      ?.querySelector<HTMLElement>(`[data-dia="${enfocado}"]`)
      ?.focus({ preventScroll: true });
  }, [enfocado]);

  /** Los días del mes que llega entran por el lado hacia donde se va. */
  const pasar = (lado: 1 | -1) => {
    onEnfocado(sumarMeses(enfocado, lado));
    if (motor.movimiento.reducido()) return;
    rejilla.current?.animate(
      [
        { opacity: 0, translate: `${lado * 12}px 0` },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: motor.movimiento.tiempo('--t-menu', 180), easing: `cubic-bezier(${CURVA.join()})` },
    );
  };

  const [anio, mes] = partesDia(enfocado);
  const primero = inicioMes(enfocado);
  const inicio = sumarDias(primero, -diaSemana(primero));
  const nombre = MESES[mes - 1] ?? '';

  const teclear = (e: KeyboardEvent) => {
    const s = diaSemana(enfocado);
    const destinos: Record<string, () => string> = {
      ArrowLeft: () => sumarDias(enfocado, -1),
      ArrowRight: () => sumarDias(enfocado, 1),
      ArrowUp: () => sumarDias(enfocado, -7),
      ArrowDown: () => sumarDias(enfocado, 7),
      PageUp: () => sumarMeses(enfocado, e.shiftKey ? -12 : -1),
      PageDown: () => sumarMeses(enfocado, e.shiftKey ? 12 : 1),
      Home: () => sumarDias(enfocado, -s),
      End: () => sumarDias(enfocado, 6 - s),
    };
    const destino = destinos[e.key]?.();
    if (!destino) return;
    e.preventDefault();
    seguirFoco.current = true;
    onEnfocado(destino);
    onSobre?.(destino);
  };

  return (
    <div className="ob-calendario" ref={caja}>
      <div className="ob-calendario__cabeza">
        <span className="ob-calendario__mes" aria-live="polite">
          {`${nombre.charAt(0).toUpperCase()}${nombre.slice(1)} ${anio}`}
        </span>
        <div className="ob-calendario__navegar">
          <BotonIcono
            etiqueta="Mes anterior"
            tamano="sm"
            onClick={() => pasar(-1)}
          >
            <IconoChevronIzquierda />
          </BotonIcono>
          <BotonIcono
            etiqueta="Mes siguiente"
            tamano="sm"
            onClick={() => pasar(1)}
          >
            <IconoChevronDerecha />
          </BotonIcono>
        </div>
      </div>
      <div ref={rejilla} className="ob-calendario__rejilla" onKeyDown={teclear}>
        {DIAS_SEMANA.map((d) => (
          <span key={d} className="ob-calendario__dia-semana" aria-hidden>
            {d}
          </span>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const dia = sumarDias(inicio, i);
          const [, m, d] = partesDia(dia);
          return (
            <button
              key={dia}
              type="button"
              className="ob-calendario__dia"
              data-dia={dia}
              tabIndex={dia === enfocado ? 0 : -1}
              data-ob-foco-inicial={focoInicial && dia === enfocado ? '' : undefined}
              aria-label={diaHablado(dia)}
              data-fuera={m === mes ? undefined : ''}
              data-hoy={dia === hoy ? '' : undefined}
              aria-current={dia === hoy ? 'date' : undefined}
              disabled={!dentro(dia, { min, max })}
              {...marcas(dia)}
              onClick={() => {
                seguirFoco.current = dia !== enfocado;
                onElegir(dia);
              }}
              onPointerEnter={() => onSobre?.(dia)}
            >
              {d}
            </button>
          );
        })}
      </div>
      <div className="ob-calendario__pie">{pie}</div>
    </div>
  );
}

function BotonPie({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="ob-calendario__hoy" onClick={onClick}>
      {children}
    </button>
  );
}

/* --- Un día ----------------------------------------------------------------------------------- */

function PanelDia({
  valor,
  onElegir,
  zonaHoraria,
  focoInicial,
  min,
  max,
}: Limites & {
  valor: string | null;
  onElegir: (dia: string | null) => void;
  zonaHoraria?: string;
  focoInicial?: boolean;
}) {
  const hoy = hoyISO(zonaHoraria);
  const [enfocado, setEnfocado] = useState(valor ?? hoy);
  const elegir = (dia: string) => {
    setEnfocado(dia);
    onElegir(dia);
  };
  return (
    <Mes
      enfocado={enfocado}
      onEnfocado={setEnfocado}
      hoy={hoy}
      min={min}
      max={max}
      focoInicial={focoInicial}
      marcas={(dia) => ({ 'aria-pressed': dia === valor })}
      onElegir={elegir}
      pie={
        <>
          {dentro(hoy, { min, max }) ? (
            <BotonPie onClick={() => elegir(hoy)}>Hoy</BotonPie>
          ) : null}
          {valor ? <BotonPie onClick={() => onElegir(null)}>Borrar</BotonPie> : null}
        </>
      }
    />
  );
}

export interface PropsCampoFecha extends Limites {
  /** `aaaa-mm-dd`, o null si está vacía. */
  valor: string | null;
  onCambio: (valor: string | null) => void;
  id?: string;
  marcador?: string;
  deshabilitado?: boolean;
  invalido?: boolean;
  requerido?: boolean;
  className?: string;
  /** Zona de «hoy»; por defecto, la del equipo. */
  zonaHoraria?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
}

const enfocarDia = (e: Event) => {
  e.preventDefault();
  (e.currentTarget as HTMLElement)
    .querySelector<HTMLElement>('.ob-calendario__dia[tabindex="0"]')
    ?.focus({ preventScroll: true });
};

export function CampoFecha({
  valor,
  onCambio,
  marcador = 'dd/mm/aaaa',
  deshabilitado,
  invalido,
  requerido,
  className,
  zonaHoraria,
  min,
  max,
  ...props
}: PropsCampoFecha) {
  const campo = useRef<HTMLInputElement>(null);
  const [margen, mirar] = useCanto(campo);
  const [borrador, setBorrador] = useState<string | null>(null);
  const [abierto, setAbierto] = useState(false);
  // Se marca al terminar de escribir, no mientras
  const [ilegible, setIlegible] = useState(false);
  const control = useControlDeCampo({ ...props, 'aria-invalid': invalido || undefined });
  const decir = useMotivo(campo);
  const marcar = (motivo: string) => {
    setIlegible(motivo !== '');
    decir(motivo);
  };

  const fijar = (nuevo: string | null) => {
    setBorrador(null);
    if (ilegible) marcar('');
    if (nuevo !== valor) onCambio(nuevo);
  };
  const confirmar = () => {
    if (borrador === null) return;
    const texto = borrador.trim();
    const leida = texto ? interpretarFecha(texto) : null;
    if (!texto || (leida && dentro(leida, { min, max }))) fijar(leida);
    else marcar(motor.fecha.motivo(texto, { min, max }));
  };
  const abrir = (si: boolean) => {
    if (si) confirmar();
    setAbierto(si);
  };

  return (
    <Popover.Root open={abierto} onOpenChange={abrir}>
      <Popover.Anchor asChild>
        <div className={cn('ob-fecha', className)}>
          <input
            {...props}
            {...control}
            ref={campo}
            className="ob-entrada"
            autoComplete="off"
            placeholder={marcador}
            disabled={deshabilitado}
            required={requerido}
            aria-invalid={ilegible || control['aria-invalid']}
            value={borrador ?? (valor ? diaVista(valor) : '')}
            onChange={(e) => {
              setBorrador(e.target.value);
              if (ilegible) marcar('');
            }}
            onBlur={() => !abierto && confirmar()}
            onKeyDown={(e) => {
              if (e.key === 'Enter') confirmar();
              else if (e.key === 'ArrowDown' && e.altKey) {
                e.preventDefault();
                abrir(true);
              }
            }}
          />
          <Popover.Trigger asChild>
            <BotonIcono
              etiqueta="Abrir calendario"
              tamano="sm"
              className="ob-fecha__boton"
              disabled={deshabilitado}
            >
              <IconoCalendario />
            </BotonIcono>
          </Popover.Trigger>
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          ref={mirar}
          className="ob-calendario-flotante"
          data-estado="abierto"
          align="start"
          sideOffset={6}
          collisionPadding={margen}
          aria-label={props['aria-label'] ?? 'Elegir fecha'}
          onOpenAutoFocus={enfocarDia}
          onEscapeKeyDown={() => campo.current?.focus()}
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          <PanelDia
            valor={valor}
            zonaHoraria={zonaHoraria}
            min={min}
            max={max}
            onElegir={(dia) => {
              fijar(dia);
              setAbierto(false);
              campo.current?.focus();
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** El calendario a la vista, sin campo. */
export function Calendario({
  valor,
  onCambio,
  zonaHoraria,
  min,
  max,
  focoInicial,
  className,
  'aria-label': etiqueta = 'Fecha',
}: Limites &
  Pick<PropsCampoFecha, 'valor' | 'onCambio' | 'zonaHoraria' | 'className' | 'aria-label'> & {
    /** En un diálogo o un popover que se abre para elegir el día: el foco entra al que está puesto. */
    focoInicial?: boolean;
  }) {
  return (
    <div className={cn('ob-fecha', className)} data-en-linea="">
      <div className="ob-calendario-flotante" data-estatico="" role="group" aria-label={etiqueta}>
        <PanelDia valor={valor} onElegir={onCambio} {...{ zonaHoraria, min, max, focoInicial }} />
      </div>
    </div>
  );
}

/* --- Un periodo ------------------------------------------------------------------------------- */

const ordenar = (x: string, y: string): Periodo =>
  y < x ? { desde: y, hasta: x } : { desde: x, hasta: y };

function PanelPeriodo({
  valor,
  onFijar,
  onRecoger,
  zonaHoraria,
  min,
  max,
}: Limites & {
  valor: Periodo | null;
  onFijar: (periodo: Periodo | null) => void;
  onRecoger: () => void;
  zonaHoraria?: string;
}) {
  const hoy = hoyISO(zonaHoraria);
  const [enfocado, setEnfocado] = useState(valor?.hasta ?? hoy);
  /** El primer día, mientras se elige el último. */
  const [inicio, setInicio] = useState<string | null>(null);
  const [sobre, setSobre] = useState<string | null>(null);
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const tramo = inicio ? ordenar(inicio, sobre ?? inicio) : valor;
  const elegir = (dia: string) => {
    clearTimeout(reloj.current);
    setEnfocado(dia);
    if (!inicio) {
      setInicio(dia);
      setSobre(dia);
      return;
    }
    setInicio(null);
    onFijar(ordenar(inicio, dia));
    // Un instante para ver el tramo pintado antes de recogerse
    reloj.current = setTimeout(onRecoger, motor.movimiento.reducido() ? 0 : 240);
  };
  const dias = !inicio && valor ? diasEntre(valor.desde, valor.hasta) + 1 : 0;

  return (
    <>
      <div className="ob-calendario__periodos" role="group" aria-label="Periodos">
        {periodosListos(hoy).map(({ nombre, desde, hasta }) => (
          <button
            key={nombre}
            type="button"
            className="ob-calendario__periodo"
            aria-pressed={!inicio && valor?.desde === desde && valor.hasta === hasta}
            onClick={() => {
              onFijar({ desde, hasta });
              onRecoger();
            }}
          >
            {nombre}
          </button>
        ))}
      </div>
      <Mes
        enfocado={enfocado}
        onEnfocado={setEnfocado}
        hoy={hoy}
        min={min}
        max={max}
        marcas={(dia) =>
          tramo
            ? {
                'data-inicio': dia === tramo.desde ? '' : undefined,
                'data-fin': dia === tramo.hasta ? '' : undefined,
                'data-en-rango': dia > tramo.desde && dia < tramo.hasta ? '' : undefined,
              }
            : {}
        }
        onElegir={elegir}
        onSobre={(dia) => inicio && setSobre(dia)}
        pie={
          <>
            <span className="ob-calendario__resumen" aria-live="polite">
              {dias
                ? plural(dias, 'día', 'días')
                : inicio
                  ? 'Elige el último día'
                  : 'Elige el primer día'}
            </span>
            {dias ? (
              <BotonPie
                onClick={() => {
                  onFijar(null);
                  onRecoger();
                }}
              >
                Borrar
              </BotonPie>
            ) : null}
          </>
        }
      />
    </>
  );
}

export interface PropsCampoPeriodo
  extends Omit<PropsCampoFecha, 'valor' | 'onCambio'>,
    Limites {
  valor: Periodo | null;
  onCambio: (valor: Periodo | null) => void;
}

/** Del día tal al día tal, con los periodos que más se piden a un lado. */
export function CampoPeriodo({
  valor,
  onCambio,
  marcador = 'Elegir periodo',
  deshabilitado,
  invalido,
  className,
  zonaHoraria,
  min,
  max,
  ...props
}: PropsCampoPeriodo) {
  const campo = useRef<HTMLInputElement>(null);
  const [margen, mirar] = useCanto(campo);
  const [abierto, setAbierto] = useState(false);
  const control = useControlDeCampo({ ...props, 'aria-invalid': invalido || undefined });
  return (
    <Popover.Root open={abierto} onOpenChange={setAbierto}>
      <Popover.Anchor asChild>
        <div className={cn('ob-fecha', className)} data-rango="">
          <input
            {...props}
            {...control}
            ref={campo}
            className="ob-entrada"
            readOnly
            aria-haspopup="dialog"
            aria-expanded={abierto}
            placeholder={marcador}
            disabled={deshabilitado}
            value={valor ? motor.fecha.rango(valor.desde, valor.hasta) : ''}
            onClick={() => setAbierto(!abierto)}
            onKeyDown={(e) => {
              if (!['Enter', ' ', 'ArrowDown'].includes(e.key)) return;
              e.preventDefault();
              setAbierto(true);
            }}
          />
          <BotonIcono
            etiqueta="Abrir calendario"
            tamano="sm"
            className="ob-fecha__boton"
            tabIndex={-1}
            disabled={deshabilitado}
            onClick={() => setAbierto(!abierto)}
          >
            <IconoCalendario />
          </BotonIcono>
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          ref={mirar}
          className="ob-calendario-flotante ob-calendario-flotante--rango"
          data-estado="abierto"
          align="start"
          sideOffset={6}
          collisionPadding={margen}
          aria-label={props['aria-label'] ?? 'Elegir periodo'}
          onOpenAutoFocus={enfocarDia}
          onEscapeKeyDown={() => campo.current?.focus()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          // Pulsar el propio campo lo cierra él: aquí se cerraría y se volvería a abrir
          onInteractOutside={(e) => {
            if (campo.current?.parentElement?.contains(e.target as Node)) e.preventDefault();
          }}
        >
          <PanelPeriodo
            valor={valor}
            zonaHoraria={zonaHoraria}
            min={min}
            max={max}
            onFijar={onCambio}
            onRecoger={() => {
              setAbierto(false);
              campo.current?.focus();
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
