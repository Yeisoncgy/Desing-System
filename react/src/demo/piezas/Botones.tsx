import { type Ref, useRef, useState } from 'react';
import {
  aviso,
  Boton,
  BotonCopiar,
  BotonIcono,
  cn,
  ElementoLista,
  fechaCorta,
  GrupoBotones,
  IconoChevronDerecha,
  IconoChevronIzquierda,
  IconoCopiar,
  IconoEditar,
  IconoEliminar,
  IconoExportar,
  Lista,
  motor,
  Pista,
  plural,
  Tecla,
  useAccion,
} from '../../obsidiana';
import { HOY, PEDIDOS, sumarDias } from '../datos';
import { espera, exportar } from '../exportar';
import { Muestra } from './Muestra';

export function Botones() {
  return (
    <>
      <VariantesYEstados />
      <QueTrabajan />
      <GruposYTeclas />
    </>
  );
}

/** La variante, para qué es, y lo que dice en reposo, trabajando y al terminar. */
const CARAS = [
  ['primario', 'Una por pantalla', 'Guardar', 'Guardando', 'Guardado'],
  ['secundario', 'Todo lo demás', 'Duplicar', 'Duplicando', 'Duplicado'],
  ['fantasma', 'Salir sin cambiar nada', 'Cancelar', 'Cancelando', 'Cancelado'],
  ['destructivo-suave', 'Se puede deshacer', 'Anular', 'Anulando', 'Anulado'],
  ['destructivo', 'No tiene vuelta atrás', 'Eliminar', 'Eliminando', 'Eliminado'],
] as const;

function VariantesYEstados() {
  const principal = useRef<HTMLButtonElement>(null);
  return (
    <Muestra
      titulo="Variantes y estados"
      nota="La primera columna está viva: púlsala"
      codigo="Botones/VariantesYEstados"
      columnas={12}
      alVerse={() => principal.current?.click()}
      className="overflow-x-auto rounded-b-tarjeta bg-sup-1 py-2.5"
    >
      <table className="w-full min-w-220 table-fixed">
        <thead>
          <tr className="ob-codigo h-8 text-texto-3">
            <th scope="col" className="w-42 text-left font-normal">
              variante
            </th>
            <td />
            {['estado="cargando"', 'estado="listo"', 'disabled', 'tamano="sm"', 'tamano="lg"'].map((x) => (
              <th key={x} scope="col" className="font-normal">
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CARAS.map((cara, i) => (
            <FilaDeBoton key={cara[0]} cara={cara} ref={i ? undefined : principal} />
          ))}
        </tbody>
      </table>
    </Muestra>
  );
}

/** El primer botón es de verdad, y la fila enciende el estado en que va. */
function FilaDeBoton({
  cara,
  ref,
}: {
  cara: (typeof CARAS)[number];
  ref?: Ref<HTMLButtonElement>;
}) {
  const [variante, para, reposo, textoCargando, textoListo] = cara;
  const [estado, trabajar] = useAccion(() => espera(1000));
  const textos = { textoCargando, textoListo, variante };
  const quietos = [
    <Boton {...textos} estado="cargando" />,
    <Boton {...textos} estado="listo" />,
    <Boton variante={variante} disabled>
      {reposo}
    </Boton>,
    <Boton variante={variante} tamano="sm">
      {reposo}
    </Boton>,
    <Boton variante={variante} tamano="lg">
      {reposo}
    </Boton>,
  ];
  return (
    <tr className="h-11.5 text-center">
      <th scope="row" className="text-left font-normal">
        <span className="ob-codigo block text-texto-1">{variante}</span>
        <span className="text-etiqueta text-texto-3">{para}</span>
      </th>
      <td>
        <Boton {...textos} ref={ref} estado={estado} onClick={trabajar}>
          {reposo}
        </Boton>
      </td>
      {quietos.map((boton, i) => (
        <td
          key={i}
          inert
          className={cn(
            // Aquí el cursor va quieto: solo parpadea lo que de verdad está pasando
            'rounded-control transition-colors duration-150 [&_.ob-cursor]:animate-none',
            ['cargando', 'listo'][i] === estado && 'bg-lavado-3',
          )}
        >
          {boton}
        </td>
      ))}
    </tr>
  );
}

function QueTrabajan() {
  const [guardado, guardar] = useAccion(() => espera(1100));
  const intentos = useRef(0);
  const [enviado, enviar] = useAccion(
    async () => {
      await espera(900);
      if (intentos.current++ % 2 === 0) throw new Error('Sin conexión');
    },
    {
      alFallar: () =>
        aviso.error('No se envió la factura', {
          descripcion: 'No hay conexión. La factura sigue aquí.',
          accion: { texto: 'Reintentar', hacer: enviar },
        }),
    },
  );
  return (
    <Muestra titulo="Que trabajan" codigo="Botones/QueTrabajan">
      <Lista aspecto="lineas">
        <ElementoLista
          titulo="Sale bien"
          subtitulo="Trabaja, dice que quedó y vuelve"
          fin={
            <Boton
              variante="primario"
              estado={guardado}
              textoCargando="Guardando"
              textoListo="Guardado"
              onClick={guardar}
            >
              Guardar cambios
            </Boton>
          }
        />
        <ElementoLista
          titulo="Falla"
          subtitulo="Dice por qué y deja intentarlo otra vez"
          fin={
            <Boton estado={enviado} textoCargando="Enviando" textoListo="Enviada" onClick={enviar}>
              Enviar factura
            </Boton>
          }
        />
        <ElementoLista
          titulo="Se demora"
          subtitulo="Suelta una cápsula que cuenta sus pasos"
          fin={
            <Boton onClick={(e) => exportar(e.currentTarget, PEDIDOS.length)}>
              <IconoExportar />
              Exportar
            </Boton>
          }
        />
        <ElementoLista
          titulo="Copia"
          subtitulo="Y lo confirma en el mismo sitio"
          fin={
            <BotonCopiar texto="PE-26014">
              <IconoCopiar />
              PE-26014
            </BotonCopiar>
          }
        />
      </Lista>
    </Muestra>
  );
}

function GruposYTeclas() {
  const [dia, setDia] = useState(HOY);
  const [enviado, enviar] = useAccion(() => espera(900));
  const entregas = PEDIDOS.filter((p) => p.entrega === dia).length;
  const hacer = (que: string) => () =>
    aviso(`PE-26014 ${que}`, {
      accion: { texto: 'Deshacer', hacer: () => aviso.exito('Quedó como estaba') },
    });
  return (
    <Muestra titulo="Grupos y teclas" codigo="Botones/GruposYTeclas">
      <Lista aspecto="lineas">
        <ElementoLista
          titulo={dia === HOY ? 'Hoy' : fechaCorta(dia, true)}
          subtitulo={plural(entregas, 'entrega', 'entregas')}
          fin={
            <GrupoBotones>
              <BotonIcono etiqueta="Día anterior" onClick={() => setDia(sumarDias(dia, -1))}>
                <IconoChevronIzquierda />
              </BotonIcono>
              <Boton onClick={() => setDia(HOY)}>Hoy</Boton>
              <BotonIcono etiqueta="Día siguiente" onClick={() => setDia(sumarDias(dia, 1))}>
                <IconoChevronDerecha />
              </BotonIcono>
            </GrupoBotones>
          }
        />
        <ElementoLista
          titulo="Solo iconos"
          subtitulo="El nombre y la tecla salen en la pista"
          fin={
            <GrupoBotones>
              <Pista contenido="Editar">
                <BotonIcono
                  etiqueta="Editar"
                  atajo="E"
                  onClick={() => aviso('PE-26014 listo para editar')}
                >
                  <IconoEditar />
                </BotonIcono>
              </Pista>
              <Pista contenido="Duplicar">
                <BotonIcono etiqueta="Duplicar" atajo="D" onClick={hacer('duplicado')}>
                  <IconoCopiar />
                </BotonIcono>
              </Pista>
              <Pista contenido="Eliminar">
                <BotonIcono etiqueta="Eliminar" onClick={hacer('eliminado')}>
                  <IconoEliminar />
                </BotonIcono>
              </Pista>
            </GrupoBotones>
          }
        />
        <ElementoLista
          titulo="Con su letra"
          subtitulo="Oprímela en el teclado y se pulsa solo"
          fin={
            <>
              <Tecla>B</Tecla>
              <Boton atajo="B" estado={enviado} textoCargando="Enviando" textoListo="En bodega" onClick={enviar}>
                Enviar a bodega
              </Boton>
            </>
          }
        />
        <ElementoLista
          titulo="Todas las teclas"
          subtitulo="La lista sale en cualquier pantalla"
          fin={
            <>
              <Tecla>?</Tecla>
              <Boton onClick={() => motor.atajos.lista()}>Ver las teclas</Boton>
            </>
          }
        />
      </Lista>
    </Muestra>
  );
}
