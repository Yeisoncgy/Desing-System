import { type CSSProperties, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import {
  Avatar,
  aviso,
  Boton,
  type CambioCronograma,
  cn,
  coincideBusqueda,
  Cronograma,
  Cursor,
  EncabezadoPagina,
  Entrada,
  Estado,
  FichaTablero,
  IconoBuscar,
  IconoCalendario,
  IconoCopiar,
  IconoDocumento,
  IconoKanban,
  IconoNuevo,
  inicialesDe,
  Insignia,
  motor,
  type MovimientoTablero,
  NumeroVivo,
  Pagina,
  Segmentado,
  Tablero,
  useAccionesPaleta,
  useIndicador,
} from '../../obsidiana';
import { useGuardarPedido, usePedidos } from '../compartido';
import { HOY, type Pedido, PERSONAS, semanaDe, sumarDias, tonoDe } from '../datos';
import {
  type Despacho,
  diaCorto,
  ETAPAS,
  etapaDe,
  FESTIVOS,
  fijarDespachos,
  mover,
  nombreDia,
  pedidoDe,
  porFecha,
  reconocer,
  SEMANA,
  useDespachos,
  type VistaDespachos,
} from '../despachos';
import type { DetallePedido } from './DetallePedido';

/*
 * Despachos: el mismo trabajo visto por etapa o por fecha. Las dos vistas están montadas a la vez y son la
 * misma lista: al pasar de una a otra, cada ficha se pliega hasta ser un guion, corre y se abre como su
 * barra. En las dos se arrastra, se crea y se deshace.
 */

const coincide = (d: Despacho, texto: string) => {
  const p = pedidoDe(d);
  return coincideBusqueda([d.id, d.que, d.quien, p?.id, p?.cliente, p?.ciudad].join(' '), texto);
};

/** Lo que un filtro deja encendido puede haber quedado más abajo: su columna baja hasta ahí. */
function traer(panel: HTMLElement, filtra: boolean, suave: boolean) {
  const columnas = panel.querySelectorAll('.ob-columna__lista');
  const [pieza, techo] = columnas.length ? ['.ob-ficha-kanban', 3] : ['.ob-cronograma__fila', 46];
  for (const caja of columnas.length ? columnas : [panel]) {
    const primera = filtra ? caja.querySelector<HTMLElement>(`${pieza}:not([data-apagada])`) : null;
    const alto = primera
      ? caja.scrollTop + primera.getBoundingClientRect().top - caja.getBoundingClientRect().top - techo
      : 0;
    const seVe =
      primera &&
      alto >= caja.scrollTop &&
      alto + primera.offsetHeight < caja.scrollTop + caja.clientHeight - 46;
    if (!seVe) caja.scrollTo({ top: alto, behavior: suave ? 'smooth' : 'auto' });
  }
}

export function Despachos() {
  const { lista, vista, dia, busqueda } = useDespachos();
  const [pedidos] = usePedidos();
  const guardar = useGuardarPedido();
  const [borrador, setBorrador] = useState<Despacho | null>(null);
  const [abierto, setAbierto] = useState<{ pedido: Pedido; origen: Element } | null>(null);
  /** La ventana del pedido viene con su pantalla: se pide al abrir la primera. Con `lazy` tardaría 300 ms de más. */
  const [Detalle, setDetalle] = useState<typeof DetallePedido | null>(null);
  const tablero = useRef<HTMLDivElement>(null);
  const cronograma = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const panelDe = (v: VistaDespachos) => (v === 'tablero' ? tablero : cronograma).current;

  /* --- Buscar y elegir un día no quita nada: apaga lo demás --- */
  const buscando = busqueda.trim() !== '';
  const filtra = buscando || dia !== '';
  const encendido = (d: Despacho) => (!dia || d.vence === dia) && coincide(d, busqueda);
  useEffect(() => {
    const panel = panelDe(vista);
    if (panel) traer(panel, filtra, !motor.movimiento.reducido());
  }, [dia, busqueda, lista.length]);

  const abiertos = lista.filter((d) => d.etapa !== 'despachado');
  const hoy = abiertos.filter((d) => d.vence === HOY).length;
  const hallados = lista.filter(encendido).length;
  const contexto = buscando
    ? hallados
      ? `${hallados} de ${lista.length} coinciden`
      : 'Nada coincide. Prueba con menos letras'
    : `${abiertos.length} abiertos, ${hoy ? `${hoy} ${hoy === 1 ? 'vence' : 'vencen'} hoy` : 'ninguno vence hoy'}`;

  const cambiarVista = (nueva: VistaDespachos) => {
    const [sale, entra] = [panelDe(vista), panelDe(nueva)];
    if (nueva === vista || !sale || !entra) return;
    void motor.movimiento.mudar(sale, entra, () => {
      flushSync(() => fijarDespachos(() => ({ vista: nueva })));
      traer(entra, filtra, false); // se mide enseguida: tiene que estar en su sitio
    });
  };

  const abrir = async (id: string | undefined, origen: Element) => {
    const d = lista.find((x) => x.id === id);
    const pedido = pedidos.find((p) => p.id === d?.pedido);
    if (!pedido) return;
    const ventana = await import('./DetallePedido');
    setDetalle(() => ventana.DetallePedido);
    setAbierto({ pedido, origen });
  };

  /* --- Lo que cambia en una vista cambia en la otra, y se puede devolver --- */
  const alMover = ({ id, de, a, puesto }: MovimientoTablero) => {
    const d = lista.find((x) => x.id === id);
    const etapa = ETAPAS.find((e) => e.id === a);
    if (!d || !etapa) return;
    const estaba = lista.filter((x) => x.etapa === d.etapa).indexOf(d);
    const parte =
      de === a
        ? {}
        : a === 'despachado'
          ? { avance: 1, salio: HOY }
          : de === 'despachado'
            ? { avance: 0.5, salio: undefined }
            : {};
    fijarDespachos((antes) => ({ lista: mover(antes.lista, id, etapa.id, puesto, parte) }));
    if (de === a) return;
    const sobra = etapa.tope && lista.filter((x) => x.etapa === a).length >= etapa.tope;
    const avisar = sobra ? aviso.alerta : aviso;
    avisar(sobra ? `${etapa.nombre} admite ${etapa.tope}: sobra una` : `${id} pasó a ${etapa.nombre.toLowerCase()}`, {
      duracion: 4200,
      accion: {
        texto: 'Deshacer',
        hacer: () => fijarDespachos((antes) => ({ lista: mover(antes.lista, id, d.etapa, estaba, d) })),
      },
    });
  };
  // Varias flechas seguidas sobre la misma barra son un solo cambio
  const corrida = useRef<Despacho | null>(null);
  const alCorrer = ({ id, desde, hasta }: CambioCronograma) => {
    const d = lista.find((x) => x.id === id);
    if (!d) return;
    const estaba = corrida.current?.id === d.id ? corrida.current : d;
    corrida.current = estaba;
    const fechar = (fechas: Pick<Despacho, 'desde' | 'vence'>) =>
      fijarDespachos((antes) => ({ lista: antes.lista.map((x) => (x.id === id ? { ...x, ...fechas } : x)) }));
    fechar({ desde, vence: hasta });
    aviso(`${id} va del ${nombreDia(desde)} al ${nombreDia(hasta)}`, {
      id: `fechas ${id}`,
      duracion: 4200,
      alCerrar: () => {
        if (corrida.current === estaba) corrida.current = null;
      },
      accion: {
        texto: 'Deshacer',
        hacer: () => fechar({ desde: estaba.desde, vence: estaba.vence }),
      },
    });
  };

  /* --- Nuevo: sale del botón, cae en su sitio y ahí mismo se escribe --- */
  const pendiente = useRef<Despacho | null>(null);
  const crear = () => {
    const numero = Math.max(...lista.map((d) => Number(d.id.slice(2)))) + 1;
    const manana = SEMANA.find((x) => x > HOY && !FESTIVOS.includes(x)) ?? sumarDias(HOY, 1);
    pendiente.current = {
      id: `D-${numero}`,
      pedido: null,
      etapa: 'por-hacer',
      desde: HOY,
      vence: dia >= HOY ? dia : manana,
      que: '',
      quien: PERSONAS[0],
      avance: 0,
      nuevo: true,
    };
    if (vista === 'cronograma') cronograma.current?.scrollTo({ top: 0 });
    setBorrador(pendiente.current);
  };
  /** Con texto lo crea; sin él, vuelve al botón del que salió. */
  const terminar = (texto: string) => {
    const d = pendiente.current;
    const panel = panelDe(vista);
    if (!d || !panel) return;
    pendiente.current = null;
    const pieza = () => panel.querySelector<HTMLElement>(`[data-id="${d.id}"]`);
    const que = texto.trim();
    if (que) {
      const p = reconocer(que);
      const creado = { ...d, que, pedido: p?.id ?? null, quien: p?.responsable || d.quien };
      flushSync(() => {
        setBorrador(null);
        fijarDespachos((antes) => ({ lista: [creado, ...antes.lista] }));
      });
      pieza()?.focus({ preventScroll: true });
      return;
    }
    const de = pieza()?.getBoundingClientRect();
    flushSync(() => setBorrador(null));
    if (!de || !boton.current) return;
    void motor.movimiento.viajar(de, boton.current.getBoundingClientRect(), {
      cara: vista === 'tablero' ? 'var(--ficha)' : 'var(--grafica-neutra)',
      llega: 'var(--acento-relleno)',
      duracion: motor.movimiento.tiempo('--t-ventana', 380),
    });
    boton.current.focus({ preventScroll: true });
  };
  // Ctrl K ofrece lo mismo que el botón, y también nace de él
  const acciones = useMemo(
    () => [
      { id: 'nuevo-despacho', titulo: 'Nuevo despacho', icono: IconoNuevo, atajo: ['N'], accion: () => boton.current?.click() },
    ],
    [],
  );
  useAccionesPaleta(acciones);
  // En el cronograma la celda del nombre la dibuja el motor: el campo se pone adentro
  const [celda, setCelda] = useState<Element | null>(null);
  useLayoutEffect(() => {
    const fila = borrador && cronograma.current?.querySelector(`[data-con="${borrador.id}"]`);
    setCelda(fila ?? null);
  }, [borrador]);

  /* --- Las dos vistas --- */
  const columnas = ETAPAS.map((e) => {
    const suyos = lista.filter((d) => d.etapa === e.id);
    const escribe = borrador && vista === 'tablero' && e.id === borrador.etapa;
    return { id: e.id, titulo: e.nombre, tope: e.tope, vacio: e.vacio, fichas: escribe ? [borrador, ...suyos] : suyos };
  });
  // El orden se decide al entrar, al crear y al cambiar algo de etapa: mientras se corre una barra, su fila no salta
  const orden = useMemo(
    () => new Map(porFecha(lista).map((d, i) => [d.id, i])),
    [vista, borrador?.id, lista.map((d) => d.id + d.etapa).join()],
  );
  const filas = [
    ...(borrador && vista === 'cronograma' ? [borrador] : []),
    ...lista.toSorted((a, b) => (orden.get(a.id) ?? 0) - (orden.get(b.id) ?? 0)),
  ].map((d) => {
    const p = pedidoDe(d);
    return {
      id: d.id,
      nombre: d.que,
      detalle: p?.cliente,
      quien: inicialesDe(d.quien),
      tonoQuien: tonoDe(d.quien),
      desde: d.desde,
      hasta: d.vence,
      avance: d.avance || null, // sin empezar no hay porcentaje: la barra dice cuántos días pide
      tono: etapaDe(d).tono,
      limite: p && p.estado !== 'completado' ? p.fecha : null,
      apagada: d !== borrador && !encendido(d),
    };
  });

  return (
    <Pagina llena className="celular:h-auto print:h-auto">
      <EncabezadoPagina
        className="celular:*:last:w-full"
        titulo="Despachos"
        contexto={<span aria-live="polite">{contexto}</span>}
        acciones={
          <>
            <Entrada
              type="search"
              claseContenedor="ob-barra-herramientas__busqueda celular:w-full celular:flex-[1_1_100%]"
              icono={<IconoBuscar />}
              placeholder="Pedido, cliente o tarea"
              aria-label="Buscar despachos"
              atajo="/"
              value={busqueda}
              onChange={(e) => fijarDespachos(() => ({ busqueda: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key !== 'Escape' || !busqueda) return;
                e.preventDefault();
                fijarDespachos(() => ({ busqueda: '' }));
              }}
            />
            <Segmentado
              aria-label="Vista"
              className="celular:flex-1 celular:[&>button]:flex-1"
              valor={vista}
              onCambio={cambiarVista}
              opciones={[
                { valor: 'tablero', etiqueta: 'Tablero', icono: <IconoKanban />, atajo: 'T' },
                { valor: 'cronograma', etiqueta: 'Cronograma', icono: <IconoCalendario />, atajo: 'C' },
              ]}
            />
            <Boton
              ref={boton}
              variante="primario"
              atajo="N"
              onClick={crear}
            >
              <IconoNuevo />
              <span>
                Nuevo<span className="celular:sr-only"> despacho</span>
              </span>
            </Boton>
          </>
        }
      />
      <Semana lista={lista} dia={dia} onDia={(nuevo) => fijarDespachos(() => ({ dia: nuevo }))} />
      {/* Las dos vistas ocupan el mismo sitio: lo que cambia es la forma de lo que hay adentro */}
      <div className="mt-3 grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] *:[grid-area:1/1] celular:block print:block">
        <Tablero
          ref={tablero}
          etiqueta="Despachos por etapa"
          lleno
          nivel={2}
          hidden={vista !== 'tablero'}
          className="celular:-mx-pagina celular:h-auto celular:px-pagina celular:[&>*]:scroll-mx-pagina"
          columnas={columnas}
          naceDe={boton}
          onMover={alMover}
          onAbrir={abrir}
          onMenu={(id, ficha) => {
            const d = lista.find((x) => x.id === id);
            const p = d && pedidoDe(d);
            const copiar = () => motor.copiar(id).then(() => aviso.exito(`Copiado: ${id}`, { duracion: 2000 }));
            return [
              ...(p
                ? [{ texto: `Abrir ${p.id}`, icono: <IconoDocumento />, atajo: 'Enter', hacer: () => abrir(id, ficha) }]
                : []),
              { texto: `Copiar ${id}`, icono: <IconoCopiar />, hacer: copiar },
            ];
          }}
        >
          {(d) =>
            d === borrador ? (
              <FichaNueva d={d} onTerminar={terminar} />
            ) : (
              <FichaTablero
                codigo={d.id}
                cliente={pedidoDe(d)?.cliente}
                titulo={d.que}
                avance={d.etapa === 'en-curso' || d.etapa === 'revision' ? d.avance : 0}
                tono={etapaDe(d).tono}
                apagada={!encendido(d)}
                pie={<Pie d={d} />}
              />
            )
          }
        </Tablero>
        <Cronograma
          ref={cronograma}
          etiqueta="Despachos por fecha"
          lleno
          hidden={vista !== 'cronograma'}
          className="[--ob-alto-dias:46px] [--ob-fila:var(--alto-fila-compacta)] celular:max-h-none celular:[--ob-fila:var(--alto-fila)]"
          desde="2026-12-14"
          hasta="2026-12-31"
          hoy={HOY}
          festivos={FESTIVOS}
          nombreLimite="Entrega al cliente"
          filas={filas}
          naceDe={boton}
          onCambio={alCorrer}
          onAbrir={(fila, barra) => abrir(fila.id, barra)}
        />
        {borrador && celda && createPortal(<Escribir id={borrador.id} onTerminar={terminar} />, celda)}
      </div>
      {Detalle ? (
        <Detalle
          pedido={abierto?.pedido ?? null}
          origen={abierto?.origen ?? null}
          onCerrar={() => setAbierto(null)}
          onGuardar={(nuevo) => {
            setAbierto(null);
            if (abierto) guardar(abierto.pedido, nuevo);
          }}
        />
      ) : null}
    </Pagina>
  );
}

/* ---------- La semana: cada día con su carga, un trazo por despacho; lleno si ya salió ---------- */

function Semana({ lista, dia, onDia }: { lista: readonly Despacho[]; dia: string; onDia: (dia: string) => void }) {
  const { caja, pieza } = useIndicador<HTMLDivElement>('[aria-pressed="true"]', dia);
  return (
    <div
      ref={caja}
      role="group"
      aria-label="Filtrar por día"
      className={cn(
        'ob-tira ob-tira--seguida', // los días van en orden: no pasan a otro renglón
        'max-[900px]:not-print:pointer-coarse:auto-cols-[minmax(108px,1fr)] max-[900px]:not-print:pointer-coarse:grid-cols-[136px]',
      )}
      style={{ '--columnas': 7 } as CSSProperties}
      data-ob-listo=""
    >
      <span ref={pieza} className="ob-tira__indicador" aria-hidden />
      {['', ...SEMANA].map((x) => {
        const libre = FESTIVOS.includes(x);
        const suyos = libre ? [] : lista.filter((d) => !x || d.vence === x);
        const salieron = suyos.filter((d) => d.etapa === 'despachado').length;
        const nombre = x ? nombreDia(x) : `semana ${semanaDe(HOY).slice(1)}`;
        return (
          <button
            key={x}
            type="button"
            className="ob-tira__elemento grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-[5px] px-3 pt-1.5 pb-[9px] disabled:cursor-default max-[760px]:not-print:pointer-fine:px-2"
            aria-pressed={x === dia}
            disabled={libre}
            onClick={() => onDia(x)}
          >
            <span className="ob-tira__etiqueta mt-px block leading-5">
              {nombre.charAt(0).toUpperCase() + nombre.slice(1)}
              {x === HOY ? (
                <>
                  <Cursor />
                  <span className="ob-solo-lector">, hoy</span>
                </>
              ) : null}
            </span>
            {libre ? (
              <span className="ob-tira__numero text-[17px] leading-5">
                <span className="relative top-0.5 text-[length:var(--txt-etiqueta)] font-(--peso-texto) text-texto-3 [font-stretch:var(--ancho-texto)]">
                  Festivo
                </span>
              </span>
            ) : (
              <NumeroVivo className="ob-tira__numero text-[17px] leading-5" valor={suyos.length} />
            )}
            <span className="col-span-full flex h-[3px] gap-0.5" aria-hidden>
              {suyos.map((_, n) => (
                <i
                  key={n}
                  className={cn(
                    'max-w-3.5 flex-1 transition-colors duration-(--t-estado) ease-suave forced-colors:border forced-colors:border-[CanvasText]',
                    n < salieron ? 'bg-verde forced-colors:bg-[CanvasText]' : 'bg-linea-hover',
                  )}
                />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- La ficha ---------- */

const Persona = ({ nombre }: { nombre: string }) => (
  <Avatar iniciales={inicialesDe(nombre)} tono={tonoDe(nombre)} tamano="sm" nombre={nombre} />
);

function Pie({ d }: { d: Despacho }) {
  const montada = useRef(false);
  useEffect(() => {
    montada.current = true;
  }, []);
  if (d.etapa === 'despachado') {
    const cuando = d.salio === HOY ? 'hoy' : d.salio === sumarDias(HOY, -1) ? 'ayer' : `el ${nombreDia(d.salio ?? HOY)}`;
    return (
      <>
        <Salio recien={montada.current}>{`Salió ${cuando}`}</Salio>
        <Persona nombre={d.quien} />
      </>
    );
  }
  const finDeSemana = SEMANA.at(-1) ?? HOY;
  return (
    <>
      {d.etapa === 'en-curso' ? <Estado estado="en-curso">{d.donde ?? 'Empezó hoy'}</Estado> : null}
      {d.vence === HOY ? (
        <Insignia tono="ambar">Vence hoy</Insignia>
      ) : d.vence < HOY ? (
        <Insignia tono="rojo">Venció el {nombreDia(d.vence)}</Insignia>
      ) : (
        <span>{d.vence <= finDeSemana ? nombreDia(d.vence) : diaCorto(d.vence)}</span>
      )}
      <Persona nombre={d.quien} />
    </>
  );
}

/** Al salir, el estado pasa por el guion: de «en curso» a «salió». */
function Salio({ recien, children }: { recien: boolean; children: string }) {
  const [estado, setEstado] = useState<'en-curso' | 'completado'>(recien ? 'en-curso' : 'completado');
  useEffect(() => setEstado('completado'), []);
  return <Estado estado={estado}>{children}</Estado>;
}

/* ---------- La que se está escribiendo ---------- */

function Escribir({
  id,
  onTexto,
  onTerminar,
}: {
  id: string;
  onTexto?: (texto: string) => void;
  onTerminar: (texto: string) => void;
}) {
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => campo.current?.focus({ preventScroll: true }), []);
  return (
    <input
      ref={campo}
      type="text"
      maxLength={60}
      placeholder="Qué hay que hacer"
      autoComplete="off"
      aria-label={`Qué hay que hacer, ${id}. Enter lo crea y Escape lo cancela`}
      onChange={(e) => onTexto?.(e.target.value)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== 'Escape') return;
        e.preventDefault();
        e.stopPropagation();
        onTerminar(e.key === 'Enter' ? e.currentTarget.value : '');
      }}
      onBlur={(e) => {
        if (document.hasFocus()) onTerminar(e.target.value); // cambiar de ventana no lo da por terminado
      }}
    />
  );
}

function FichaNueva({ d, onTerminar }: { d: Despacho; onTerminar: (texto: string) => void }) {
  const [texto, setTexto] = useState('');
  const p = reconocer(texto);
  return (
    <>
      <p className="ob-ficha-kanban__antetitulo">
        <span className="ob-codigo">{d.id}</span>
        {p?.cliente}
      </p>
      <Escribir id={d.id} onTexto={setTexto} onTerminar={onTerminar} />
      <div className="ob-ficha-kanban__pie">
        <span>
          {p
            ? `${p.id}, ${p.fecha < HOY ? 'venció' : 'entrega'} el ${diaCorto(p.fecha)}`
            : 'Nombra un cliente o un pedido'}
        </span>
        <Persona nombre={p?.responsable || d.quien} />
      </div>
    </>
  );
}
