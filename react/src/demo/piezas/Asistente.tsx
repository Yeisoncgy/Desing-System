import { useState } from 'react';
import {
  Avatar,
  Boton,
  BotonIcono,
  Cita,
  formatearNumero,
  Fuente,
  Fuentes,
  Hilo,
  IconoAdjunto,
  IconoCamion,
  IconoTabla,
  PasoRegistro,
  Permiso,
  Pista,
  type PropsTurno,
  Redactor,
  Trabajo,
  Turno,
} from '../../obsidiana';
import { PEDIDOS, resumen } from '../datos';
import { espera } from '../exportar';
import { hrefDe } from '../ruta';
import { Muestra } from './Muestra';

export function Asistente() {
  return (
    <>
      <DatoPorDato />
      <Conversacion />
      <LoQueVaHaciendo />
    </>
  );
}

const aplicar = (ids: readonly string[]) => espera(ids.length * 200);

function DatoPorDato() {
  return (
    <Muestra
      bandeja
      titulo="Pedir permiso, dato por dato"
      nota="Toca un valor para dejarlo por fuera. Aprobar siempre se puede deshacer"
      codigo="Asistente/DatoPorDato"
      columnas={12}
      className="items-center gap-x-10 gap-y-6 @4xl:grid-cols-[minmax(220px,1fr)_minmax(0,600px)] @4xl:px-10 @4xl:pb-8"
    >
      <Turno de="asistente" hora="10:42">
        Altamira paga 6 días antes desde hace dos años: puede tener más{' '}
        <Cita href="#cambio-plazo">plazo</Cita> y más <Cita href="#cambio-cupo">cupo</Cita>. No tiene{' '}
        <Cita href="#cambio-responsable">responsable</Cita>, y Ana ya lleva su pedido en curso.
      </Turno>
      <Permiso
        titulo="Cambiar las condiciones de Altamira"
        alcance="Se aplica a los pedidos nuevos. Los que van en camino siguen igual."
        cambios={[
          { id: 'plazo', nombre: 'Plazo de pago', antes: '45 días', despues: '60 días' },
          { id: 'cupo', nombre: 'Cupo', antes: 'USD 60.000', despues: 'USD 80.000' },
          { id: 'responsable', nombre: 'Responsable', despues: 'Ana Navarro' },
        ]}
        // Si da false, o si falla, la petición vuelve a quedar abierta
        onResponder={({ aprobadas }) => aplicar(aprobadas)}
      />
    </Muestra>
  );
}

const ANA = {
  de: 'persona',
  nombre: 'Ana Navarro',
  marca: <Avatar iniciales="AN" tamano="sm" />,
} as const;
const contestar = async function* (senal: AbortSignal) {
  // Aquí iría tu modelo: fetch('/asistente', { signal: senal }), y un yield con cada trozo que llega
  await espera(600);
  if (senal.aborted) return;
  yield 'Esto es una muestra, así que no consulto nada de verdad. ';
  yield 'En tu herramienta aquí llegaría la respuesta, palabra por palabra, con sus fuentes debajo.';
};

function Conversacion() {
  const [turnos, setTurnos] = useState<PropsTurno[]>([]);
  const preguntar = (texto: string) =>
    setTurnos([...turnos, { ...ANA, children: texto }, { de: 'asistente', escribir: contestar }]);
  return (
    <Muestra
      titulo="Conversación"
      nota="Escríbele. Mientras contesta, «Enviar» dice «Detener»"
      codigo="Asistente/Conversacion"
      columnas={7}
    >
      <Hilo className="flex-1">
        <Turno {...ANA} hora="10:42">
          ¿Qué pedidos corren riesgo de llegar tarde esta semana?
        </Turno>
        <Turno
          de="asistente"
          hora="10:42"
          trabajo={
            <Trabajo resumen="Hizo 3 pasos en 4 s">
              <PasoRegistro estado="hecho" dato={`${resumen().porEstado['en-curso'].n}`}>
                Leyó los pedidos en curso
              </PasoRegistro>
              <PasoRegistro estado="hecho" dato={`${resumen().porEstado['en-curso'].n}`}>
                Buscó por dónde va cada uno
              </PasoRegistro>
              <PasoRegistro estado="hecho" dato="falta 1">
                Revisó sus documentos
              </PasoRegistro>
            </Trabajo>
          }
          fuentes={
            <Fuentes>
              <Fuente icono={<IconoTabla tamano={14} />} href={hrefDe('/pedidos')}>
                {`Pedidos · ${PEDIDOS.length} filas`}
              </Fuente>
              <Fuente icono={<IconoCamion tamano={14} />} href={hrefDe('/despachos')}>
                Despachos
              </Fuente>
            </Fuentes>
          }
        >
          Dos de seis. Ferrovía Sur entrega hoy en Ciudad de Panamá y su barco todavía no atraca. A
          Monteverde Café, que entrega mañana en Guadalajara, le falta un documento. Los otros cuatro van a
          tiempo.
        </Turno>
        {turnos.map((turno, i) => (
          <Turno key={i} {...turno} />
        ))}
      </Hilo>
      <Redactor
        etiqueta="Escribirle al asistente"
        onEnviar={preguntar}
        acciones={
          <Pista contenido="Adjuntar">
            <BotonIcono etiqueta="Adjuntar" tamano="sm">
              <IconoAdjunto />
            </BotonIcono>
          </Pista>
        }
      />
    </Muestra>
  );
}

const CUENTAS = resumen();
const FALTAN = PEDIDOS.filter((p) => p.estado === 'completado' && !p.pagado).length;
const FRASE = `Faltan por cobrar ${FALTAN} pedidos: USD ${formatearNumero(CUENTAS.porCobrar.valor)} de ${CUENTAS.porCobrar.clientes} clientes.`;
const PASOS = ['Leer los pedidos entregados', 'Cruzarlos con los pagos', 'Sumar lo que falta'];
/** Lo que encuentra en cada uno. */
const HALLADO = [
  `${CUENTAS.porEstado.completado.n}`,
  `${CUENTAS.porEstado.completado.n - FALTAN} pagados`,
  `${FALTAN} pedidos`,
];

const FUENTE = (
  <Fuentes className="ob-entrar">
    <Fuente icono={<IconoTabla tamano={14} />} href={hrefDe('/pedidos')}>
      {`Pedidos · ${CUENTAS.porEstado.completado.n} entregados`}
    </Fuente>
  </Fuentes>
);

function LoQueVaHaciendo() {
  const [vez, setVez] = useState(0);
  const [datos, setDatos] = useState<readonly string[]>([]);
  const [dicho, setDicho] = useState(false);
  // Lo que está corriendo. Con un cuadro de escribir al lado no hace falta llevarlo: él lo detiene
  const [control, setControl] = useState<AbortController | null>(null);
  const correr = async () => {
    const mio = new AbortController();
    setVez(vez + 1);
    setDatos([]);
    setDicho(false);
    setControl(mio);
    for (let van = 1; van <= PASOS.length; van++) {
      await espera(1000);
      if (mio.signal.aborted) return;
      setDatos(HALLADO.slice(0, van));
    }
  };
  const detener = () => {
    control?.abort();
    setControl(null);
  };
  return (
    <Muestra titulo="Lo que va haciendo" codigo="Asistente/LoQueVaHaciendo" columnas={5} alVerse={correr}>
      <Hilo>
        <Turno {...ANA} hora="10:42">
          ¿Cuánto nos deben de este mes?
        </Turno>
        {vez ? (
          <Turno
            key={vez}
            de="asistente"
            hora="10:42"
            senal={control?.signal}
            trabajo={<Trabajo pasos={PASOS} datos={datos} senal={control?.signal} />}
            escribir={datos.length === PASOS.length ? FRASE : undefined}
            onEscrito={(termino) => {
              setControl(null);
              setDicho(termino);
            }}
            fuentes={dicho ? FUENTE : null}
          />
        ) : (
          <Turno
            de="asistente"
            hora="10:42"
            trabajo={
              <Trabajo resumen="Hizo 3 pasos en 3 s">
                {PASOS.map((paso, i) => (
                  <PasoRegistro key={paso} estado="hecho" dato={HALLADO[i]}>
                    {paso}
                  </PasoRegistro>
                ))}
              </Trabajo>
            }
            fuentes={FUENTE}
          >
            {FRASE}
          </Turno>
        )}
      </Hilo>
      <div className="mt-auto flex items-center justify-between gap-3">
        <span className="text-etiqueta text-texto-3">Al terminar, los pasos se pliegan solos</span>
        <Boton tamano="sm" onClick={control ? detener : correr}>
          {control ? 'Detener' : 'Repetir'}
        </Boton>
      </div>
    </Muestra>
  );
}
