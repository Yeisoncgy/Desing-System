import './Asistente.css';

import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  Avatar,
  BotonIcono,
  type CitaTocada,
  deslizar,
  Division,
  formatearNumero,
  Fuente,
  Fuentes,
  Hilo,
  IconoAdjunto,
  IconoRecibo,
  LOCALE,
  type Mientras,
  motor,
  Permiso,
  Pista,
  Redactor,
  type RespuestaPermiso,
  type TextoAsistente,
  Trabajo,
  type TrozoAsistente,
  Turno,
} from '../../obsidiana';
import { usePedidos } from '../compartido';
import { CAMBIOS, CONDICIONES, deudasDe, MESES_PAGOS, OCTUBRE } from '../condiciones';
import { espera } from '../exportar';
import { Condiciones, type Lote } from './Condiciones';

/*
 * Asistente: la conversación a la izquierda y la hoja que cambia a la derecha. Cuenta lo que va haciendo, explica
 * con citas, propone en la misma tabla y pide permiso; nada cambia hasta que alguien aprueba.
 */

const PEDIDO = 'Revisa quién paga bien y proponme mejores condiciones para ellos.';
const PASOS = ['Leer cómo ha pagado cada cliente', 'Comparar con lo que debe hoy', 'Preparar los cambios'];
const SOLO_SABE_ESO =
  'Esta pantalla es una muestra y solo sabe hacer el pedido de arriba. En tu herramienta contestaría tu modelo, con sus citas y su permiso.';
const NADA: Lote = { enLote: [], firmes: [] };

const ahora = () => new Date().toLocaleTimeString(LOCALE, { hour: 'numeric', minute: '2-digit' });
const pausa = (ms: number) => espera(motor.movimiento.reducido() ? 0 : ms);
const citar = (id: string, texto: string) => ({ texto, cita: `#condiciones-${id}` });

interface Entrada {
  id: number;
  de: 'persona' | 'asistente' | 'permiso';
  hora: string;
  texto?: string;
  /** Lo que va encontrando en cada paso. */
  datos?: readonly string[];
  escribir?: TextoAsistente;
  ritmo?: number;
  onEscrito?: (termino: boolean) => void;
  conFuente?: boolean;
}
let ultima = 0;

export function Asistente() {
  const [pedidos] = usePedidos();
  const deudas = useMemo(() => deudasDe(pedidos), [pedidos]);

  const caja = useRef<HTMLDivElement>(null);
  const [entradas, setEntradas] = useState<readonly Entrada[]>([]);
  const [puestas, setPuestas] = useState<readonly string[]>([]);
  const [retiradas, setRetiradas] = useState(false);
  const [lote, setLote] = useState(NADA);
  /** Cada respuesta (y cada «Repetir») deja sin efecto lo que la anterior tenía pendiente. */
  const vez = useRef(0);

  /* --- De quién se enseña cómo paga: el elegido; pasar por otro solo lo asoma --- */
  const [mirado, setMirado] = useState('altamira');
  const elegido = useRef('altamira');
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  const asomar = (id: string | undefined, ms = 110) => {
    clearTimeout(reloj.current);
    reloj.current = setTimeout(() => setMirado(id ?? elegido.current), ms);
  };
  const elegir = (id: string) => {
    elegido.current = id;
    asomar(id, 0);
  };
  const punto = useRef<ReturnType<typeof setTimeout>>(undefined);
  const alCitar = ({ cita, destino, encendida }: CitaTocada) => {
    const id = destino?.dataset.id;
    if (!id) return;
    // Mientras escribe, queda el último del que habló
    if (encendida && caja.current?.querySelector('.ob-turno[data-vivo]')) elegido.current = id;
    asomar(encendida ? id : undefined, encendida ? 0 : 260);
    clearTimeout(punto.current);
    // «octubre» señala además su barra, cuando las de Nordika ya llegaron a su sitio
    const grafica = document.getElementById('pagos-por-mes');
    if (cita.textContent !== 'octubre' || !grafica) return;
    const senalar = (i: number | null) => motor.graficas.senalar(grafica, i);
    if (encendida) punto.current = setTimeout(() => senalar(OCTUBRE), 640);
    else senalar(null);
  };

  /* --- Lo propuesto --- */
  const proponer = (...ids: string[]) => {
    flushSync(() => {
      setPuestas((antes) => [...antes, ...ids]);
      setLote((antes) => ({ ...antes, enLote: [...antes.enLote, ...ids] }));
    });
    const nuevas = ids.map((id) => caja.current?.querySelector(`[data-id="${id}"]`));
    motor.asistente.proponer(nuevas.filter((el) => el != null));
  };
  /** Lo que quedó a medias se retira: nada propuesto se queda sin forma de responderlo. */
  const retirar = () =>
    deslizar(caja.current?.querySelectorAll('.asistente__tabla .ob-propuesta > s'), () => {
      setRetiradas(true);
      setLote(NADA);
    });
  const responder = async ({ aprobado, aprobadas }: RespuestaPermiso) => {
    const mia = ++vez.current;
    if (aprobado) await pausa(560); // las cuentas cambian cuando los valores ya llegaron
    if (mia === vez.current) setLote(aprobado ? { enLote: [], firmes: aprobadas } : NADA);
  };
  const deshacer = ({ aprobadas }: RespuestaPermiso) => {
    vez.current++;
    setLote({ enLote: aprobadas, firmes: [] });
  };

  /* --- La conversación --- */
  const agregar = (entrada: Pick<Entrada, 'de'> & Partial<Entrada>) => {
    const id = ++ultima;
    setEntradas((antes) => [...antes, { hora: ahora(), ...entrada, id }]);
    return id;
  };
  const completar = (id: number, con: Partial<Entrada>) =>
    setEntradas((antes) => antes.map((e) => (e.id === id ? { ...e, ...con } : e)));

  async function* explicacion(): AsyncGenerator<TrozoAsistente> {
    yield citar('altamira', 'Altamira');
    yield ' y ';
    yield citar('brisa', 'Brisa');
    yield ' llevan dos años pagando antes de tiempo, así que les propongo más plazo ';
    proponer('altamira.plazo', 'brisa.plazo');
    yield 'y más cupo. ';
    proponer('altamira.cupo', 'brisa.cupo');
    yield 'A ';
    yield citar('nordika', 'Nordika');
    yield ', solo plazo: ';
    proponer('nordika.plazo');
    yield 'en ';
    yield citar('nordika', 'octubre');
    yield ' se atrasó una semana. Los otros tres quedan igual.';
  }
  const revisar = async (senal: AbortSignal) => {
    await pausa(600);
    if (senal.aborted) return;
    const turno = agregar({ de: 'asistente', datos: [] });
    const deuda = [...deudas.values()].reduce((s, v) => s + v, 0);
    const hallado = [`${MESES_PAGOS.length} meses`, `USD ${formatearNumero(deuda)}`, `${CAMBIOS.length}`];
    for (let van = 1; van <= hallado.length; van++) {
      await pausa(800);
      if (senal.aborted) return;
      completar(turno, { datos: hallado.slice(0, van) });
    }
    // Más despacio que de costumbre: lo que va diciendo pasa a la vez en la hoja
    const termino = await new Promise<boolean>((onEscrito) =>
      completar(turno, { escribir: explicacion(), ritmo: 56, onEscrito }),
    );
    if (!termino) return retirar();
    completar(turno, { conFuente: true });
    agregar({ de: 'permiso' });
  };
  const empezar = () => {
    vez.current++;
    setEntradas([]);
    setPuestas([]);
    setRetiradas(false);
    setLote(NADA);
    elegir('altamira');
    agregar({ de: 'persona', texto: PEDIDO });
    if (caja.current) void motor.asistente.mientras(caja.current, revisar);
  };
  const contestar = (texto: string, mientras: Mientras) => {
    agregar({ de: 'persona', texto });
    void mientras(async (senal) => {
      await espera(500);
      if (senal.aborted) return;
      await new Promise((onEscrito) => agregar({ de: 'asistente', escribir: SOLO_SABE_ESO, onEscrito }));
    });
  };
  useEffect(() => {
    empezar();
    return () => {
      clearTimeout(reloj.current);
      clearTimeout(punto.current);
    };
    // biome-ignore lint/correctness/useExhaustiveDependencies: solo al entrar
  }, []);

  return (
    <div ref={caja} className="asistente">
      <Division etiqueta="Ancho de la conversación" inicial={44} min={34} max={62}>
        <>
          <Hilo
            lleno
            aria-label="Conversación"
            onCita={alCitar}
            // Pulsar una cita es elegir a su cliente: la prueba se queda en él
            onClick={(e) => {
              const cita = (e.target as Element).closest<HTMLAnchorElement>('.ob-cita');
              const id = cita && document.querySelector<HTMLElement>(cita.hash)?.dataset.id;
              if (id) elegir(id);
            }}
          >
            {entradas.map(({ id, de, texto, datos, conFuente, ...turno }) =>
              de === 'permiso' ? (
                <Permiso
                  key={id}
                  className="ob-entrar"
                  titulo={`Cambiar las condiciones de ${CONDICIONES.filter((c) => c.nuevo).length} clientes`}
                  alcance="Se aplica a los pedidos nuevos. Los que van en camino siguen igual."
                  nota="Toca un dato para dejarlo por fuera"
                  propuestasEn="condiciones"
                  onPropuesta={({ aprobadas }) => setLote({ enLote: aprobadas, firmes: [] })}
                  onResponder={responder}
                  onDeshacer={deshacer}
                />
              ) : (
                <Turno
                  key={id}
                  de={de}
                  nombre={de === 'persona' ? 'Ana Navarro' : undefined}
                  marca={de === 'persona' ? <Avatar iniciales="AN" tamano="sm" /> : undefined}
                  trabajo={datos ? <Trabajo pasos={PASOS} datos={datos} /> : null}
                  fuentes={
                    conFuente ? (
                      <Fuentes>
                        <Fuente cita="#pagos" icono={<IconoRecibo tamano={14} />}>
                          {`Pagos · ${MESES_PAGOS.length} meses`}
                        </Fuente>
                      </Fuentes>
                    ) : null
                  }
                  {...turno}
                >
                  {texto}
                </Turno>
              ),
            )}
          </Hilo>
          <div className="asistente__redactor">
            <Redactor
              etiqueta="Escribirle al asistente"
              placeholder="Pide un cambio"
              onEnviar={contestar}
              acciones={
                <Pista contenido="Adjuntar">
                  <BotonIcono etiqueta="Adjuntar" tamano="sm">
                    <IconoAdjunto />
                  </BotonIcono>
                </Pista>
              }
            />
          </div>
        </>
        <Condiciones
          {...lote}
          deudas={deudas}
          puestas={puestas}
          retiradas={retiradas}
          mirado={mirado}
          onAsomar={asomar}
          onElegir={elegir}
          onRepetir={empezar}
        />
      </Division>
    </div>
  );
}
