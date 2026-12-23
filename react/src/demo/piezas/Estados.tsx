import { useState } from 'react';
import {
  Avatar,
  Avatares,
  Boton,
  Contador,
  Control,
  ElementoLista,
  Estado,
  ESTADOS,
  EstadoVacio,
  type EstadoSistema,
  Ficha,
  Fichas,
  IconoDocumento,
  IconoImportar,
  Insignia,
  Interruptor,
  Lista,
  NumeroVivo,
  Rejilla,
  useAccion,
} from '../../obsidiana';
import { PEDIDOS, type Pedido, PERSONAS, resumen, tonoDe } from '../datos';
import { espera } from '../exportar';
import { Muestra } from './Muestra';

export function Estados() {
  return (
    <>
      <LosSeis />
      <CuandoCambia />
      <PersonasYFichas />
      <NoHayNada />
    </>
  );
}

const QUIERE_DECIR: Record<EstadoSistema, string> = {
  pendiente: 'Nadie lo ha empezado',
  'en-proceso': 'Se está preparando',
  'en-curso': 'Está pasando ahora',
  completado: 'Ya se entregó',
  vencido: 'Se pasó de la fecha',
  anulado: 'Ya no va',
};
const SEIS = Object.keys(ESTADOS) as EstadoSistema[];

function LosSeis() {
  const [sinColor, setSinColor] = useState(false);
  const { porEstado } = resumen();
  return (
    <Muestra titulo="Los seis estados" codigo="Estados/LosSeis" columnas={7}>
      <Rejilla minimo={150} className={sinColor ? 'grayscale' : undefined}>
        {SEIS.map((estado) => (
          <div key={estado}>
            <Estado estado={estado} vivo={estado === 'en-curso'} />
            <p className="mt-1 ob-t-cifra-2">{porEstado[estado].n}</p>
            <p className="text-etiqueta text-texto-3">{QUIERE_DECIR[estado]}</p>
          </div>
        ))}
      </Rejilla>
      <Control
        className="mt-auto"
        etiqueta="Sin color"
        descripcion="Impresos en blanco y negro también se distinguen"
      >
        <Interruptor checked={sinColor} onCheckedChange={setSinColor} />
      </Control>
    </Muestra>
  );
}

function CuandoCambia() {
  const [cual, setCual] = useState(1);
  const estado = SEIS[cual] ?? 'pendiente';
  const siguiente = (cual + 1) % SEIS.length;
  return (
    <Muestra
      titulo="Cuando cambia"
      codigo="Estados/CuandoCambia"
      columnas={5}
      alVerse={() => setCual(siguiente)}
    >
      {/* La forma se aplasta hasta ser el guion de la marca, y de ahí sale la nueva */}
      <div className="flex min-h-24 flex-1 items-center" aria-hidden>
        <span className="origin-left scale-[2.6]">
          <Estado estado={estado} />
        </span>
      </div>
      <Lista aspecto="tarjetas">
        <ElementoLista titulo="PE-26017" subtitulo="Lumen Andino" fin={<Estado estado={estado} />} />
      </Lista>
      <Boton className="self-start" onClick={() => setCual(siguiente)}>
        Pasar a «{ESTADOS[SEIS[siguiente] ?? 'pendiente']}»
      </Boton>
    </Muestra>
  );
}

const FILTROS: Record<string, { valor: string; pasa: (p: Pedido) => boolean }> = {
  Cliente: { valor: 'Altamira', pasa: (p) => p.cliente === 'Altamira' },
  Estado: { valor: 'Abiertos', pasa: (p) => !/completado|anulado/.test(p.estado) },
};

function PersonasYFichas() {
  const [puestos, setPuestos] = useState(Object.keys(FILTROS));
  const quedan = PEDIDOS.filter((p) => puestos.every((x) => FILTROS[x]?.pasa(p)));
  const quienes = PERSONAS.filter((x) => quedan.some((p) => p.responsable === x));
  return (
    <Muestra titulo="Personas y fichas" codigo="Estados/PersonasYFichas">
      <div className="flex min-h-7 items-center justify-between gap-3">
        <Fichas>
          {puestos.map((x) => (
            <Ficha key={x} categoria={x} onQuitar={() => setPuestos(puestos.filter((y) => y !== x))}>
              {FILTROS[x]?.valor}
            </Ficha>
          ))}
        </Fichas>
        {puestos.length < 2 ? (
          <Boton variante="fantasma" tamano="sm" onClick={() => setPuestos(Object.keys(FILTROS))}>
            Volver a ponerlas
          </Boton>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <NumeroVivo className="ob-t-cifra-2" valor={quedan.length} />
        <span className="mr-auto text-texto-3">de {PEDIDOS.length} pedidos, a cargo de</span>
        <Avatares>
          {quienes.map((x) => (
            <Avatar key={x} nombre={x} tono={tonoDe(x)} />
          ))}
        </Avatares>
      </div>
      <Lista aspecto="lineas" className="mt-auto">
        <ElementoLista
          icono={<Avatar nombre="Ana Navarro" tono={1} enLinea />}
          titulo="Ana Navarro"
          subtitulo={`Lleva ${PEDIDOS.filter((p) => p.responsable === 'Ana Navarro').length} pedidos`}
          fin={<Insignia tono="verde">Conectada</Insignia>}
        />
        <ElementoLista
          icono={<Avatar nombre="Bruno Salas" tono={2} />}
          titulo="Bruno Salas"
          subtitulo="Pedidos por cerrar"
          fin={
            <Contador>
              {resumen(PEDIDOS.filter((p) => p.responsable === 'Bruno Salas')).abiertos}
            </Contador>
          }
        />
        <ElementoLista
          icono={<Avatar nombre="Altamira" empresa tono={3} />}
          titulo="Altamira"
          subtitulo="Las empresas van en cuadro"
          fin={<Insignia tono="ambar">Entrega mañana</Insignia>}
        />
      </Lista>
    </Muestra>
  );
}

function NoHayNada() {
  const [documentos, setDocumentos] = useState<readonly string[]>([]);
  const [estado, traer] = useAccion(async () => {
    await espera(900);
    setDocumentos(['Factura FV-2231.pdf', 'Lista de empaque.xlsx', 'Certificado de origen.pdf']);
  });
  return (
    <Muestra titulo="Todavía no hay nada" codigo="Estados/NoHayNada" className="justify-center">
      {documentos.length ? (
        <Lista aspecto="lineas" className="ob-entrar">
          {documentos.map((nombre) => (
            <ElementoLista key={nombre} icono={<IconoDocumento />} titulo={nombre} fin="Hoy" />
          ))}
          <ElementoLista titulo="Quitarlos todos" onClick={() => setDocumentos([])} />
        </Lista>
      ) : (
        <EstadoVacio
          compacto
          className="py-0"
          dibujo="sin-documentos"
          titulo="El pedido no tiene documentos"
          descripcion="Trae los que ya están en la carpeta del cliente."
          accion={
            <Boton estado={estado} textoCargando="Trayendo" onClick={traer}>
              <IconoImportar />
              Traerlos
            </Boton>
          }
        />
      )}
    </Muestra>
  );
}
