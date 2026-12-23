import { useState } from 'react';
import {
  Boton,
  Campo,
  Casilla,
  Combobox,
  ComboboxVarios,
  Control,
  ElementoLista,
  Estado,
  ESTADOS,
  type EstadoSistema,
  Formulario,
  GrupoRadio,
  Interruptor,
  Lista,
  NumeroVivo,
  Segmentado,
  Selector,
} from '../../obsidiana';
import { CIUDADES, CLIENTES, diasEntre, HOY, PEDIDOS } from '../datos';
import { Muestra } from './Muestra';

export function Elegir() {
  return (
    <>
      <DeUnaLista />
      <ALaVista />
    </>
  );
}

const opciones = (lista: readonly string[]) => lista.map((x) => ({ valor: x, etiqueta: x }));
const DE_ESTADO = (Object.keys(ESTADOS) as EstadoSistema[]).map((valor) => ({
  valor,
  etiqueta: ESTADOS[valor],
}));

function DeUnaLista() {
  const [estado, setEstado] = useState<EstadoSistema | ''>('');
  const [cliente, setCliente] = useState<string | null>(null);
  const [ciudades, setCiudades] = useState<string[]>(['Lima', 'Quito']);
  const quedan = PEDIDOS.filter(
    (p) =>
      (!estado || p.estado === estado) &&
      (!cliente || p.cliente === cliente) &&
      (!ciudades.length || ciudades.includes(p.ciudad)),
  );
  return (
    <Muestra titulo="De una lista" codigo="Elegir/DeUnaLista">
      <Formulario columnas={2}>
        <Campo etiqueta="Estado">
          <Selector valor={estado} onCambio={setEstado} opciones={DE_ESTADO} marcador="Cualquiera" />
        </Campo>
        <Campo etiqueta="Cliente">
          <Combobox
            valor={cliente}
            onCambio={setCliente}
            opciones={opciones(CLIENTES)}
            marcador="Cualquiera"
          />
        </Campo>
        <Campo etiqueta="Ciudades" ancho>
          <ComboboxVarios
            valores={ciudades}
            onCambio={setCiudades}
            opciones={opciones(CIUDADES)}
            marcador="Todas"
          />
        </Campo>
      </Formulario>
      <div className="flex items-baseline gap-2">
        <NumeroVivo className="ob-t-cifra-2" valor={quedan.length} />
        <span className="text-texto-3">de {PEDIDOS.length} pedidos</span>
        <Boton
          variante="fantasma"
          tamano="sm"
          className="ml-auto"
          disabled={!estado && !cliente && !ciudades.length}
          onClick={() => {
            setEstado('');
            setCliente(null);
            setCiudades([]);
          }}
        >
          Quitar los filtros
        </Boton>
      </div>
      <Lista aspecto="lineas" className="min-h-36">
        {quedan.slice(0, 3).map((p) => (
          <ElementoLista
            key={p.id}
            titulo={p.cliente}
            subtitulo={`${p.id} · ${p.ciudad}`}
            fin={<Estado estado={p.estado} />}
          />
        ))}
        {quedan.length ? null : (
          <ElementoLista titulo="Ninguno cumple con todo" subtitulo="Quita un filtro para ver más" />
        )}
      </Lista>
    </Muestra>
  );
}

/** Cuántas entregas hay hoy, en los próximos siete días y en todo el mes. */
const PLAZOS = [
  { valor: 'dia', etiqueta: 'Día', dias: 1, dice: 'entregas hoy' },
  { valor: 'semana', etiqueta: 'Semana', dias: 7, dice: 'entregas en los próximos 7 días' },
  { valor: 'mes', etiqueta: 'Mes', dias: 0, dice: 'entregas en diciembre' },
] as const;
type Plazo = (typeof PLAZOS)[number]['valor'];

function ALaVista() {
  const [plazo, setPlazo] = useState<Plazo>('semana');
  const [envio, setEnvio] = useState<'junto' | 'partes'>('junto');
  const [avisar, setAvisar] = useState(true);
  const [asegurar, setAsegurar] = useState(false);
  const { dias, dice } = PLAZOS.find((p) => p.valor === plazo) ?? PLAZOS[1];
  const cuantas = PEDIDOS.filter((p) => {
    const faltan = p.entrega ? diasEntre(HOY, p.entrega) : -1;
    return p.entrega && (!dias || (faltan >= 0 && faltan < dias));
  }).length;
  return (
    <Muestra titulo="A la vista" codigo="Elegir/ALaVista" className="justify-between">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Segmentado aria-label="Entregas por" valor={plazo} onCambio={setPlazo} opciones={PLAZOS} />
        <span className="flex items-baseline gap-2">
          <NumeroVivo className="ob-t-cifra-2" valor={cuantas} />
          <span className="text-texto-3">{dice}</span>
        </span>
      </div>
      <GrupoRadio
        titulo="Envío del PE-26014"
        aspecto="tarjetas"
        valor={envio}
        onCambio={setEnvio}
        opciones={[
          { valor: 'junto', etiqueta: 'Todo junto', descripcion: 'Las 412 unidades, el 23 de diciembre' },
          { valor: 'partes', etiqueta: 'Por partes', descripcion: '120 hoy y el resto cuando lleguen' },
        ]}
      />
      <Control etiqueta="Avisar al cliente" descripcion="Un correo cuando salga de bodega">
        <Interruptor checked={avisar} onCheckedChange={setAvisar} />
      </Control>
      <Control etiqueta="Asegurar la carga" descripcion="USD 62, el 0,5 % del valor">
        <Casilla checked={asegurar} onCheckedChange={setAsegurar} />
      </Control>
    </Muestra>
  );
}
