import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Boton,
  cn,
  type ColumnaTabla,
  formatearNumero,
  Grafica,
  IconoActualizar,
  motor,
  NumeroVivo,
  plural,
  Propuesta,
  TablaDatos,
  Tarjeta,
} from '../../obsidiana';
import {
  type Campo,
  comoPaga,
  type Condicion,
  CONDICIONES,
  cupoTotal,
  DICE,
  MESES_PAGOS,
  plazoMedio,
} from '../condiciones';

/*
 * La hoja que está al lado de la conversación: las condiciones de cada cliente con lo propuesto a su lado, qué
 * cambiaría y por qué. Lo que se propone va hundido; las cuentas se mueven al aprobar, no antes.
 */

/** En qué va lo propuesto. Mientras se espera la respuesta está en el lote; aprobado, ya cuenta. */
export interface Lote {
  enLote: readonly string[];
  firmes: readonly string[];
}

/* --- La tabla --- */
interface Renglon extends Condicion {
  debe: number;
  /** Lo que ya se le propuso, por su id. */
  puestas: readonly string[];
  retiradas: boolean;
}
function celdaDe(campo: Campo) {
  return (c: Renglon) => {
    const id = `${c.id}.${campo}`;
    const nuevo = c.nuevo?.[campo];
    const hoy = DICE[campo](c[campo]);
    if (nuevo === undefined || !c.puestas.includes(id)) return hoy;
    const despues = DICE[campo](nuevo);
    return <Propuesta id={id} antes={hoy} despues={despues} estado={c.retiradas ? 'rechazada' : undefined} />;
  };
}
// Los anchos son la parte de cada una: la tabla los estira hasta llenar la hoja
const COLUMNAS: readonly ColumnaTabla<Renglon>[] = [
  {
    id: 'cliente',
    encabezado: 'Cliente',
    valor: (c) => c.cliente,
    celda: (c) => (
      <>
        {c.cliente}
        <span className="asistente__debe">{`Debe ${formatearNumero(c.debe)}`}</span>
      </>
    ),
    ancho: 27,
    ordenable: false,
  },
  { id: 'plazo', encabezado: 'Plazo', valor: (c) => c.plazo, celda: celdaDe('plazo'), ancho: 28, ordenable: false },
  {
    id: 'debe',
    encabezado: 'Debe USD',
    valor: (c) => c.debe,
    tipo: 'numero',
    tono: 'secundario',
    ancho: 17,
    ordenable: false,
  },
  {
    id: 'cupo',
    encabezado: 'Cupo USD',
    valor: (c) => c.cupo || null,
    celda: celdaDe('cupo'),
    tipo: 'numero',
    ancho: 28,
    ordenable: false,
  },
];

export interface PropsCondiciones extends Lote {
  /** Cuánto debe cada uno, por su nombre. */
  deudas: ReadonlyMap<string, number>;
  /** Lo que ya se ve propuesto en la tabla. */
  puestas: readonly string[];
  /** Se detuvo a medias: lo propuesto ya no va. */
  retiradas: boolean;
  /** El cliente del que se enseña cómo paga. */
  mirado: string;
  /** Pasó por la fila de un cliente, o por ninguna. `ms`: cuánto se espera para enseñarlo. */
  onAsomar: (id: string | undefined, ms?: number) => void;
  onElegir: (id: string) => void;
  onRepetir: () => void;
}

export function Condiciones({
  deudas,
  puestas,
  retiradas,
  enLote,
  firmes,
  mirado,
  onAsomar,
  onElegir,
  onRepetir,
}: PropsCondiciones) {
  const filas = useMemo(
    () => CONDICIONES.map((c) => ({ ...c, debe: deudas.get(c.cliente) ?? 0, puestas, retiradas })),
    [deudas, puestas, retiradas],
  );
  const deuda = filas.reduce((s, c) => s + c.debe, 0);
  const cuantos = enLote.length + firmes.length;
  const cambios = plural(cuantos, 'cambio', 'cambios');
  const dicho = `${firmes.length ? 'aplicado' : 'propuesto'}${cuantos === 1 ? '' : 's'}`;
  const filaDe = (e: { target: EventTarget }) =>
    (e.target as Element).closest<HTMLElement>('tr[data-id]')?.dataset.id;
  return (
    <>
      <header className="asistente__cabeza">
        <div>
          <h1 className="ob-t-titulo-ventana">Condiciones de pago</h1>
          <p className="ob-texto-3">
            {`${CONDICIONES.length} clientes · ${cuantos ? `${cambios} ${dicho}` : 'sin cambios'}`}
          </p>
        </div>
        <Boton tamano="sm" className="asistente__repetir" onClick={onRepetir}>
          <IconoActualizar />
          Repetir
        </Boton>
      </header>
      <div
        className="contents"
        onPointerOver={(e) => onAsomar(filaDe(e))}
        onPointerLeave={() => onAsomar(undefined, 260)}
        onFocus={(e) => onAsomar(filaDe(e), 0)}
      >
        <TablaDatos
          id="condiciones"
          className="asistente__tabla"
          etiqueta="Condiciones de pago"
          filas={filas}
          columnas={COLUMNAS}
          idFila={(c) => c.id}
          seleccionada={mirado}
          onAbrirFila={(c) => onElegir(c.id)}
          quieta
          primeraFija={false}
          redimensionable={false}
          pie={false}
        />
      </div>
      <Tarjeta className="asistente__prueba" aria-label="Qué cambia y por qué">
        <QueCambia enLote={enLote} firmes={firmes} deuda={deuda} />
        <PorQue cliente={CONDICIONES.find((c) => c.id === mirado) ?? (CONDICIONES[0] as Condicion)} />
      </Tarjeta>
    </>
  );
}

function QueCambia({ enLote, firmes, deuda }: Lote & { deuda: number }) {
  const ids = [...firmes, ...enLote];
  const quienes = new Set(ids.map((id) => id.split('.')[0])).size;
  const cupo = cupoTotal(firmes);
  // La barra mide lo que quedaría: lo que ya deben, el cupo de hoy y, hundido, lo que se propone sumar
  const quedaria = cupoTotal(ids);
  const hasta = (v: number) => ({ transform: `scaleX(${v / quedaria})` });
  return (
    <div>
      <header className="asistente__rotulo">
        <h2>Qué cambia</h2>
        <span>{quienes ? `${quienes} de ${CONDICIONES.length} clientes` : ''}</span>
      </header>
      <div className="asistente__cifra">
        <p>Cupo total</p>
        <p className="asistente__valor">
          <span className="ob-t-cifra-2">
            <small>USD</small> <NumeroVivo valor={cupo} />
          </span>
          <Mas valor={quedaria - cupoTotal([])} firme={firmes.length > 0} />
        </p>
        <div className="asistente__uso" aria-hidden>
          <i style={hasta(cupo)} />
          <i style={hasta(deuda)} />
        </div>
        <p className="asistente__deben">
          {`Deben USD ${formatearNumero(deuda)}, el ${Math.round((deuda / cupo) * 100)} %`}
        </p>
      </div>
      <div className="asistente__cifra">
        <p>Plazo medio</p>
        <p className="asistente__valor">
          <span className="ob-t-cifra-2">
            <NumeroVivo valor={plazoMedio(firmes)} /> <small>días</small>
          </span>
          <Mas valor={plazoMedio(ids) - plazoMedio([])} firme={firmes.length > 0} />
        </p>
      </div>
    </div>
  );
}

/** Cuánto sumaría lo propuesto, al lado de la cuenta de hoy. Si ya no suma nada, se va con su último número. */
function Mas({ valor, firme }: { valor: number; firme: boolean }) {
  const caja = useRef<HTMLSpanElement>(null);
  const [ultimo, setUltimo] = useState(valor);
  if (valor && valor !== ultimo) setUltimo(valor);
  const hay = valor !== 0;
  useLayoutEffect(() => {
    if (hay && caja.current) motor.asistente.proponer([caja.current]);
  }, [hay]);
  return (
    <span
      ref={caja}
      className="ob-propuesta"
      data-estado={firme ? 'aprobada' : 'propuesta'}
      data-nada={hay ? undefined : ''}
    >
      <ins>+{ultimo ? <NumeroVivo valor={ultimo} /> : null}</ins>
    </span>
  );
}

function PorQue({ cliente }: { cliente: Condicion }) {
  const titulo = useRef<HTMLParagraphElement>(null);
  // Uno de contado no tiene plazo que cumplir: detrás del aviso se queda la gráfica del anterior
  const [conPlazo, setConPlazo] = useState(cliente);
  if (cliente.plazo && cliente !== conPlazo) setConPlazo(cliente);
  const datos = useMemo(
    () => ({
      valores: conPlazo.pagos.map((v) => conPlazo.plazo - v),
      etiquetas: MESES_PAGOS,
      unidad: 'días',
      // La misma escala para todos: si cada uno trajera la suya, un día tarde se vería como diez
      min: -10,
      max: 10,
    }),
    [conPlazo],
  );
  useLayoutEffect(() => {
    if (motor.movimiento.reducido()) return;
    titulo.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
  }, [cliente]);
  return (
    <div className="asistente__porque ob-filo" id="pagos" tabIndex={-1}>
      <header className="asistente__rotulo">
        <h2>Por qué</h2>
        <span>Días antes del plazo</span>
      </header>
      <p ref={titulo} className="ob-t-titulo-tarjeta">
        {`${cliente.cliente} paga ${comoPaga(cliente)}`}
      </p>
      <Grafica
        id="pagos-por-mes"
        tipo="barras"
        alto={false}
        className={cn('asistente__grafica', !cliente.plazo && 'asistente__grafica--sin')}
        etiqueta={`Con cuántos días de adelanto pagó ${conPlazo.cliente} cada mes, en dos años`}
        datos={datos}
      />
      <p className="asistente__sin">Sin plazo ni cupo, así que no debe nada.</p>
    </div>
  );
}
