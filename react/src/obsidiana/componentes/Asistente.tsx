import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { IconoChevronDerecha } from '../iconos';
import { cn } from '../lib/cn';
import { useControlado, useRefs, useUltimo } from '../lib/controlado';
import { VACIO } from '../lib/formato';
import {
  type ManejadorTrabajo,
  type MarchaAsistente,
  type Mientras,
  motor,
  type TextoAsistente,
} from '../motor';
import { Boton } from '../ui/boton';
import { Cursor } from '../ui/progreso';

/*
 * Asistente: lo que hace una IA (o un compañero), a la vista. Nada se aplica sin permiso: lo que propone va
 * hundido, porque todavía no es verdad, y al aprobarlo sube. React pone los datos; escribir, tachar, volar y
 * plegar lo hace el motor.
 *
 *   const [turnos, setTurnos] = useState<(PropsTurno & { id: string })[]>([]);
 *   const preguntar = (texto: string) =>
 *     setTurnos([
 *       ...turnos,
 *       { id: crypto.randomUUID(), de: 'persona', nombre: 'Ana Navarro', children: texto },
 *       { id: crypto.randomUUID(), de: 'asistente', escribir: (senal) => pedir(texto, senal) },
 *     ]);
 *
 *   <Hilo lleno aria-label="Conversación">
 *     {turnos.map((t) => <Turno key={t.id} {...t} />)}
 *   </Hilo>
 *   <Redactor etiqueta="Escribirle al asistente" onEnviar={preguntar} />
 *
 *   // Lo que va llegando de tu modelo. Cada trozo es texto o una cita, que se enciende junto con su prueba
 *   async function* pedir(texto: string, signal: AbortSignal) {
 *     const r = await fetch('/asistente', { method: 'POST', body: texto, signal });
 *     yield* trozosDe(r);   // 'Sube ', { texto: 'Altamira', cita: '#clientes-altamira' }, '.'
 *   }
 *
 * Mientras un turno escribe, «Enviar» dice «Detener». Al pulsarlo, o al salir de la pantalla, `senal` corta
 * también lo que se estaba pidiendo.
 *
 *   <Permiso
 *     titulo="Cambiar las condiciones de Altamira"
 *     alcance="Se aplica a los pedidos nuevos. Los que van en camino siguen igual."
 *     cambios={[
 *       { id: 'plazo', nombre: 'Plazo de pago', antes: '45 días', despues: '60 días' },
 *       { id: 'cupo', nombre: 'Cupo', antes: 'USD 60.000', despues: 'USD 80.000' },
 *     ]}
 *     onResponder={({ aprobadas }) => aplicar(aprobadas)}   // ['plazo', 'cupo']; si da false, sigue abierta
 *     onDeshacer={({ aprobado, aprobadas }) => aprobado && devolver(aprobadas)}
 *   />
 *
 * Cada valor se puede dejar por fuera con un toque. Si están en otra parte de la pantalla, en una tabla por
 * ejemplo, la petición dice dónde y al responder se pliega en una línea:
 *
 *   celda: (c) => <Propuesta id={`${c.id}.plazo`} antes={c.plazo} despues={c.nuevoPlazo} />
 *
 *   <TablaDatos id="clientes" … />
 *   <Permiso titulo="Cambiar 3 clientes" alcance="…" propuestasEn="clientes" onResponder={responder} />
 */

/** Oye lo que cuenta el motor desde adentro de una pieza, con la última función que se pintó. */
function useEvento<D>(
  caja: RefObject<HTMLElement | null>,
  nombre: string,
  hacer: ((detalle: D, de: HTMLElement) => void) | undefined,
) {
  const ultimo = useUltimo(hacer);
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const oir = (e: Event) =>
      ultimo.current?.((e as CustomEvent<D>).detail, e.target as HTMLElement);
    el.addEventListener(nombre, oir);
    return () => el.removeEventListener(nombre, oir);
  }, [caja, nombre, ultimo]);
}

/* ---------- Conversación ---------- */

export interface CitaTocada {
  cita: HTMLElement;
  /** Su prueba. Null si no está en la pantalla. */
  destino: HTMLElement | null;
  encendida: boolean;
}
type AlCitar = (cual: CitaTocada) => void;

function useCitas(caja: RefObject<HTMLElement | null>, onCita: AlCitar | undefined) {
  useEvento<Omit<CitaTocada, 'cita'>>(
    caja,
    'ob:cita',
    onCita && ((detalle, cita) => onCita({ cita, ...detalle })),
  );
}

export interface PropsHilo extends ComponentProps<'div'> {
  /** Ocupa el alto que le den, se desliza por dentro y sigue lo último que llega. A quien subió a leer no lo mueve. */
  lleno?: boolean;
  /** Se encendió o se apagó una cita de la conversación, también las que va escribiendo el asistente. */
  onCita?: AlCitar;
}

export function Hilo({ lleno, onCita, className, ref, ...props }: PropsHilo) {
  const caja = useRef<HTMLDivElement>(null);
  const refs = useRefs(caja, ref);
  useCitas(caja, onCita);
  return (
    <div
      ref={refs}
      className={cn('ob-hilo', className)}
      data-lleno={lleno ? '' : undefined}
      data-ob-hilo={lleno ? '' : undefined}
      {...props}
    />
  );
}

export interface PropsTurno extends Omit<ComponentProps<'article'>, 'children'> {
  de: 'persona' | 'asistente';
  nombre?: string;
  hora?: ReactNode;
  /** El <Avatar> de la persona. El asistente ya trae su marca. */
  marca?: ReactNode;
  /** Lo que hizo antes de contestar: <Trabajo>. */
  trabajo?: ReactNode;
  /** Lo que ya está dicho. */
  children?: ReactNode;
  /** Lo que está en `children` todavía está llegando: el cursor va al final. */
  vivo?: boolean;
  /**
   * Lo que se escribe a la vista, palabra por palabra: un texto, una lista de trozos, lo que va llegando de un
   * modelo, o una función que lo pide y recibe la señal para cortarlo. Se escribe una vez, al aparecer el
   * turno; si es otro texto, se escribe de nuevo. Lo que pueda fallar se atrapa ahí mismo, y se dice.
   */
  escribir?: TextoAsistente | ((senal: AbortSignal) => TextoAsistente);
  /** Milisegundos entre una palabra y la siguiente. */
  ritmo?: number;
  /** Para detenerlo desde tu código. Sin ella lo detiene el <Redactor> de la conversación. */
  senal?: AbortSignal;
  /** Acabó de escribir. Es false si lo detuvieron. */
  onEscrito?: (termino: boolean) => void;
  fuentes?: ReactNode;
}

export function Turno({
  de,
  nombre = de === 'persona' ? 'Tú' : 'Asistente',
  hora,
  marca,
  trabajo,
  children,
  vivo,
  escribir,
  ritmo,
  senal,
  onEscrito,
  fuentes,
  className,
  ref,
  ...props
}: PropsTurno) {
  const caja = useRef<HTMLElement>(null);
  const refs = useRefs(caja, ref);
  const ultimo = useUltimo({ escribir, onEscrito });
  const que = typeof escribir === 'string' ? escribir : escribir !== undefined;
  /** Lo que ya se escribió. Si la pantalla se esconde y vuelve (<Activity>), no se pide otra vez. */
  const escrito = useRef<typeof que>(false);

  useLayoutEffect(() => {
    const turno = caja.current;
    if (que === false) escrito.current = false;
    if (!turno || que === escrito.current) return;
    const seFue = new AbortController();
    // En una microtarea: StrictMode monta dos veces seguidas, y así al modelo se le pregunta una sola
    queueMicrotask(async () => {
      if (seFue.signal.aborted) return;
      const marcha = motor.asistente.ocupar(turno, senal);
      const hasta = AbortSignal.any([marcha.senal, seFue.signal]);
      const { escribir: texto = '' } = ultimo.current;
      let termino = false;
      try {
        termino = await motor.asistente.escribir(
          turno,
          typeof texto === 'function' ? texto(hasta) : texto,
          { ritmo, senal: hasta },
        );
      } finally {
        marcha.soltar();
      }
      if (seFue.signal.aborted) return;
      escrito.current = que;
      ultimo.current.onEscrito?.(termino);
    });
    return () => seFue.abort();
  }, [que]);

  return (
    <article
      ref={refs}
      className={cn('ob-turno', className)}
      data-de={de}
      data-vivo={vivo ? '' : undefined}
      {...props}
    >
      <header className="ob-turno__quien">
        {marca ??
          (de === 'asistente' ? (
            <span className="ob-turno__marca" aria-hidden>
              <Cursor />
            </span>
          ) : null)}
        <b>{nombre}</b>
        {hora ? <time>{hora}</time> : null}
      </header>
      {trabajo}
      {que !== false ? (
        // Vacío para React: lo que lleva dentro lo escribe el motor
        <p key="escrito" className="ob-turno__texto" />
      ) : vivo || (children != null && children !== '') ? (
        <p
          key="dicho"
          className="ob-turno__texto"
          aria-live={vivo ? 'polite' : undefined}
          aria-busy={vivo || undefined}
        >
          {children}
        </p>
      ) : null}
      {fuentes}
    </article>
  );
}

interface PropsTrabajoHecho extends ComponentProps<'details'> {
  /** «Hizo 3 pasos en 4 s». Adentro van sus <PasoRegistro>. */
  resumen: ReactNode;
  pasos?: undefined;
}
interface PropsTrabajoEnMarcha {
  /** Lo que va a hacer, en orden. */
  pasos: readonly string[];
  /** Lo que encontró en cada paso que ya terminó: «24 meses». Con el del último se pliega solo en una línea. */
  datos: readonly string[];
  /** Para detenerlo desde tu código. Sin ella lo detiene el <Redactor> de la conversación. */
  senal?: AbortSignal;
}
export type PropsTrabajo = PropsTrabajoHecho | PropsTrabajoEnMarcha;

/**
 * Lo que hace antes de contestar. En marcha se ve paso a paso; hecho, es una línea que se despliega.
 *
 *   <Trabajo pasos={['Leer los pagos', 'Comparar los cupos']} datos={van} />     // van: ['24 meses']
 *   <Trabajo resumen="Hizo 2 pasos en 3 s"><PasoRegistro estado="hecho">…</PasoRegistro></Trabajo>
 */
export function Trabajo(props: PropsTrabajo) {
  return props.pasos ? <TrabajoEnMarcha {...props} /> : <TrabajoHecho {...props} />;
}

function TrabajoHecho({ resumen, pasos: _, className, children, ...props }: PropsTrabajoHecho) {
  return (
    <details className={cn('ob-trabajo', className)} {...props}>
      <summary>
        <IconoChevronDerecha tamano={14} />
        {resumen}
      </summary>
      <ol className="ob-registro">{children}</ol>
    </details>
  );
}

interface Obra {
  cuales: string;
  trabajo: ManejadorTrabajo;
  /** Cuántos pasos terminó. */
  van: number;
  senal: AbortSignal;
  soltar: () => void;
}

/** Los pasos los pone, los marca y los pliega el motor: aquí solo se le dice qué se va encontrando. */
function TrabajoEnMarcha({ pasos, datos, senal }: PropsTrabajoEnMarcha) {
  const caja = useRef<HTMLDivElement>(null);
  const obra = useRef<Obra>(null);
  const cuales = pasos.join('\n');

  useLayoutEffect(() => {
    if (!caja.current) return;
    const antes = obra.current;
    // Lo que terminó, o detuvieron, se queda como está si la pantalla se esconde y vuelve
    if (antes?.cuales === cuales && (antes.van === pasos.length || antes.senal.aborted)) return;
    antes?.trabajo.elemento.remove();
    const seFue = new AbortController();
    const marcha = motor.asistente.ocupar(caja.current, senal);
    const trabajo = motor.asistente.trabajar(caja.current, pasos, {
      senal: AbortSignal.any([marcha.senal, seFue.signal]),
    });
    obra.current = { cuales, trabajo, van: 0, ...marcha };
    return () => {
      seFue.abort();
      marcha.soltar();
    };
  }, [cuales]);

  useLayoutEffect(() => {
    const o = obra.current;
    if (!o || o.van === pasos.length) return;
    while (o.van < Math.min(datos.length, pasos.length)) o.trabajo.avanzar(datos[o.van++]);
    if (o.van < pasos.length) return;
    o.trabajo.listo();
    o.soltar();
  }, [cuales, datos.length]);

  return <div ref={caja} className="contents" />;
}

export function Fuentes({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ob-fuentes', className)} {...props} />;
}

export type PropsFuente = { icono?: ReactNode } & (
  | (ComponentProps<'a'> & { cita?: undefined })
  | (ComponentProps<'button'> & {
      /** Está en esta misma pantalla, por su id: las dos se encienden juntas, como en una <Cita>. */
      cita: `#${string}`;
    })
);

/**
 * De dónde sacó lo que dice, con su cantidad.
 *
 *   <Fuente icono={<IconoTabla tamano={14} />} href="/pedidos">Pedidos · 48 filas</Fuente>
 *   <Fuente icono={<IconoRecibo tamano={14} />} cita="#pagos">Pagos · 24 meses</Fuente>
 */
export function Fuente({ icono, className, children, ...props }: PropsFuente) {
  const clase = cn('ob-fuente', className);
  if (props.cita === undefined) {
    const { cita: _, ...enlace } = props;
    return (
      <a className={clase} {...enlace}>
        {icono}
        {children}
      </a>
    );
  }
  const { cita, ...boton } = props;
  return (
    <button type="button" className={clase} data-ob-cita={cita} {...boton}>
      {icono}
      {children}
    </button>
  );
}

export interface PropsCita extends ComponentProps<'a'> {
  /** Su prueba, por su id: «#clientes-nordika». Puede ser la fila de una tabla, un renglón o una tarjeta. */
  href: `#${string}`;
  onCita?: AlCitar;
}

/**
 * Lo que se afirma y su prueba se encienden juntos, al pasar por cualquiera de los dos. Se cita un nombre o un
 * dato, no una frase entera.
 *
 *   A <Cita href="#clientes-nordika">Nordika</Cita>, solo plazo.
 */
export function Cita({ onCita, className, ref, ...props }: PropsCita) {
  const caja = useRef<HTMLAnchorElement>(null);
  const refs = useRefs(caja, ref);
  useCitas(caja, onCita);
  return <a ref={refs} className={cn('ob-cita', className)} data-ob-cita="" {...props} />;
}

/* ---------- Permiso ---------- */

export type EstadoPropuesta = 'propuesta' | 'fuera' | 'aprobada' | 'rechazada';

export interface PropsPropuesta {
  /** Con qué nombre llega en la respuesta: «altamira.plazo». */
  id?: string;
  /** Lo de hoy. Si no había nada, sale la raya. */
  antes?: ReactNode;
  despues: ReactNode;
  /** Va con los demás: no se puede dejar por fuera. */
  fija?: boolean;
  /** Solo para la que no está en una petición: a las otras se lo pone el motor. */
  estado?: EstadoPropuesta;
}

/**
 * Lo de hoy, tachado, y a su lado lo que quedaría. Tocarla la deja por fuera, desde que hay una petición a quien
 * responderle: antes está apagada.
 */
export function Propuesta({ id, antes, despues, fija, estado }: PropsPropuesta) {
  const vacia = antes == null || antes === VACIO;
  const valores = (
    <>
      <s data-vacio={vacia ? '' : undefined}>{vacia ? VACIO : antes}</s>
      <ins>{despues}</ins>
    </>
  );
  if (fija || id === undefined) {
    return (
      <span className="ob-propuesta" data-id={id} data-estado={estado}>
        {valores}
      </span>
    );
  }
  return (
    <button type="button" className="ob-propuesta" data-id={id} data-estado={estado} disabled>
      {valores}
    </button>
  );
}

export interface CambioPropuesto extends Pick<PropsPropuesta, 'antes' | 'despues' | 'fija'> {
  /** Con qué nombre llega en la respuesta. Su renglón lleva el id «cambio-plazo», para citarlo. */
  id: string;
  nombre: string;
}

export interface RespuestaPermiso {
  aprobado: boolean;
  /** Los id de lo que se aplica. */
  aprobadas: readonly string[];
  /** Los de lo que queda como está. */
  fuera: readonly string[];
}
/** Alguien dejó un valor por fuera o lo volvió a incluir. */
export interface PropuestaTocada extends Omit<RespuestaPermiso, 'aprobado'> {
  id: string;
  dentro: boolean;
}

export interface PropsPermiso extends Omit<ComponentProps<'section'>, 'children' | 'ref'> {
  /** Lo que va a pasar: «Cambiar las condiciones de Altamira». */
  titulo: ReactNode;
  /** Qué toca y qué no: «Los pedidos que van en camino siguen igual». */
  alcance: ReactNode;
  cambios?: readonly CambioPropuesto[];
  /** El id de donde están los valores, si no van adentro. Tienen que estar puestos cuando aparece la petición. */
  propuestasEn?: string;
  nota?: string;
  textoAprobar?: string;
  textoRechazar?: string;
  /** Lo que ya se respondió, al volver a abrir una conversación guardada: nace en su última línea y no se deshace. */
  respondido?: { aprobado: boolean; cuando: string; fuera?: readonly string[] };
  onPropuesta?: (tocada: PropuestaTocada) => void;
  /** La respuesta. Con `false`, o una promesa que da `false` o falla, la petición vuelve a quedar abierta. */
  onResponder?: (respuesta: RespuestaPermiso) => unknown;
  /**
   * Se arrepintió, con el botón o con Ctrl Z. `aprobado` es lo que había respondido, y `aprobadas`, lo que
   * vuelve a estar propuesto: si estaba aprobado, es justo lo que hay que devolver.
   */
  onDeshacer?: (respuesta: RespuestaPermiso) => void;
}

/**
 * Pide permiso, dato por dato. Al aprobar, del botón sale una tecla para cada valor. Lo respondido queda en una
 * línea que se puede deshacer.
 */
export function Permiso(props: PropsPermiso) {
  // El motor cuenta los valores una sola vez, al aparecer: con otros datos es otra petición
  const cuales = props.cambios?.map((c) => c.id).join(' ') ?? props.propuestasEn;
  return <Peticion key={cuales} {...props} />;
}

interface DetallePermiso extends Omit<RespuestaPermiso, 'aprobado'> {
  /** null al deshacer. */
  aprobado: boolean | null;
  devolver?: () => void;
}

function Peticion({
  titulo,
  alcance,
  cambios,
  propuestasEn,
  nota = 'Nada ha cambiado todavía',
  textoAprobar = 'Aprobar',
  textoRechazar = 'Rechazar',
  respondido,
  onPropuesta,
  onResponder,
  onDeshacer,
  className,
  ...props
}: PropsPermiso) {
  const caja = useRef<HTMLElement>(null);
  /** La respuesta que está en pie. */
  const enPie = useRef<RespuestaPermiso | null>(null);
  useEvento(caja, 'ob:propuesta', onPropuesta);

  const atender = useUltimo(async ({ aprobado, aprobadas, fuera, devolver }: DetallePermiso) => {
    const era = enPie.current;
    enPie.current = aprobado === null ? null : { aprobado, aprobadas, fuera };
    const esta = enPie.current;
    if (!esta) {
      if (era) onDeshacer?.({ ...era, aprobadas, fuera });
      return;
    }
    let quedo = false;
    try {
      quedo = (await onResponder?.(esta)) !== false;
    } finally {
      if (!quedo && enPie.current === esta) {
        enPie.current = null; // nadie se arrepintió: no es deshacer
        devolver?.();
      }
    }
  });
  const [oir] = useState(
    () => (e: Event) => void atender.current((e as CustomEvent<DetallePermiso>).detail),
  );
  // No se quita al desmontar: Ctrl Z también deshace lo que se respondió en una pantalla de la que ya se salió
  useEffect(() => caja.current?.addEventListener('ob:permiso', oir), [oir]);

  return (
    <section
      ref={caja}
      className={cn('ob-permiso', className)}
      data-ob-permiso=""
      data-ob-propuestas={propuestasEn}
      data-respondida={respondido && (respondido.aprobado ? 'aprobado' : 'rechazado')}
      data-cuando={respondido?.cuando}
      data-fuera={respondido?.fuera?.join()}
      aria-label="Cambios propuestos"
      {...props}
    >
      <header className="ob-permiso__cabeza">{titulo}</header>
      <p className="ob-permiso__alcance">{alcance}</p>
      {cambios?.length ? (
        <dl className="ob-cambios">
          {cambios.map(({ id, nombre, ...valores }) => (
            <div key={id} id={`cambio-${id}`} className="ob-cambio">
              <dt>{nombre}</dt>
              <dd>
                <Propuesta id={id} {...valores} />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      <footer className="ob-permiso__pie">
        <span className="ob-permiso__nota">{nota}</span>
        <Boton variante="fantasma" data-ob-rechazar="">
          {textoRechazar}
        </Boton>
        {/* La cuenta al lado del texto la pone el motor */}
        <Boton variante="primario" data-ob-aprobar="">
          {textoAprobar}
        </Boton>
      </footer>
    </section>
  );
}

/* ---------- Escribir ---------- */

export interface PropsRedactor
  extends Omit<
    ComponentProps<'textarea'>,
    'value' | 'defaultValue' | 'onChange' | 'rows' | 'children'
  > {
  etiqueta: string;
  valor?: string;
  onCambio?: (texto: string) => void;
  /**
   * Enter manda; Mayús con Enter baja de línea. Con `false` el texto no se borra. Lo que escribe un <Turno> ya
   * se puede detener; cualquier otra cosa, si corre dentro de `mientras`.
   */
  onEnviar: (texto: string, mientras: Mientras) => unknown;
  /** Antes del botón: adjuntar, lo que lleva de contexto. */
  acciones?: ReactNode;
  textoEnviar?: ReactNode;
  /** Está contestando algo que corre por fuera: el botón dice «Detener» y se puede seguir escribiendo. */
  ocupado?: boolean;
  /** Pulsaron «Detener», o Escape. */
  onDetener?: () => void;
}

/** Donde se le escribe. «Enviar» pasa a «Detener» en el mismo botón mientras hay algo en marcha. */
export function Redactor({
  etiqueta,
  valor,
  onCambio,
  onEnviar,
  acciones,
  textoEnviar = 'Enviar',
  ocupado,
  onDetener,
  placeholder = 'Pregunta o pide un cambio',
  className,
  onKeyDown,
  ref,
  ...props
}: PropsRedactor) {
  const [texto, fijarTexto] = useControlado(valor, '', onCambio);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const refs = useRefs(area, ref);
  const marcha = useRef<MarchaAsistente>(null);
  const [enMarcha, setEnMarcha] = useState(false);
  const trabaja = ocupado || enMarcha;
  const listo = texto.trim();
  const apagado = !trabaja && !listo;

  useLayoutEffect(() => {
    if (!caja.current) return;
    const mia = motor.asistente.redactor(caja.current, (hayAlgo) => {
      if (hayAlgo) return setEnMarcha(true);
      // Un instante, por si enseguida empieza otra cosa: de los pasos al texto el botón no parpadea
      queueMicrotask(() => queueMicrotask(() => marcha.current?.senal() || setEnMarcha(false)));
    });
    marcha.current = mia;
    // Al salir de la pantalla se corta lo que seguía en marcha
    return () => mia.detener(true);
  }, []);

  // El botón que se apaga pierde el foco: pasa a donde se sigue escribiendo
  useLayoutEffect(() => {
    if (!trabaja && document.activeElement === boton.current) {
      area.current?.focus({ preventScroll: true });
    }
  }, [trabaja, apagado]);

  // Donde el navegador no la hace crecer sola (field-sizing), crece aquí
  useLayoutEffect(() => {
    const el = area.current;
    if (!el || CSS.supports('field-sizing', 'content')) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [texto]);

  const enviar = () => {
    if (!listo || trabaja || !marcha.current) return;
    if (onEnviar(listo, marcha.current.mientras) !== false) fijarTexto('');
  };
  const detener = () => {
    if (enMarcha) marcha.current?.detener();
    else motor.anunciar('Detenido');
    onDetener?.();
  };
  const alTeclear = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    enviar();
  };

  return (
    <div
      ref={caja}
      className={cn('ob-redactor', className)}
      data-ob-redactor=""
      data-ocupado={trabaja ? '' : undefined}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !trabaja || e.defaultPrevented) return;
        e.preventDefault();
        detener();
      }}
    >
      <textarea
        ref={refs}
        className="ob-redactor__area"
        rows={1}
        aria-label={etiqueta}
        placeholder={placeholder}
        value={texto}
        onChange={(e) => fijarTexto(e.target.value)}
        onKeyDown={alTeclear}
        {...props}
      />
      <div className="ob-redactor__pie">
        {acciones}
        <Boton
          ref={boton}
          variante="primario"
          tamano="sm"
          data-ob-enviar=""
          disabled={apagado}
          // El segundo clic de un doble clic en «Enviar» ya cae en «Detener»: no cuenta
          onClick={(e) => (!trabaja ? enviar() : e.detail < 2 ? detener() : undefined)}
        >
          <span className="ob-boton__caras">
            <span className="ob-boton__cara ob-boton__cara--reposo" aria-hidden={trabaja}>
              {textoEnviar}
            </span>
            <span className="ob-boton__cara ob-boton__cara--detener" aria-hidden={!trabaja}>
              <i className="ob-redactor__alto" />
              Detener
            </span>
          </span>
        </Boton>
      </div>
    </div>
  );
}
