import { useState } from 'react';
import {
  Boton,
  Cifra,
  CuerpoTarjeta,
  Dialogo,
  DialogoCerrar,
  DialogoContenido,
  DialogoCuerpo,
  DialogoEncabezado,
  DialogoPie,
  ElementoLista,
  EncabezadoTarjeta,
  Estado,
  fechaCorta,
  formatearNumero,
  Grafica,
  IconoCamion,
  Lista,
  PieTarjeta,
  Rejilla,
  Tarjeta,
  TarjetaElegible,
} from '../../obsidiana';
import { diasEntre, HOY, PEDIDOS, porSemana, resumen } from '../datos';
import { Muestra } from './Muestra';

export function Tarjetas() {
  return (
    <>
      <SeAbren />
      <SeEligen />
      <SeLee />
    </>
  );
}

/* Cómo iba el mes cada pocos días: las cuentas de los pedidos con fecha hasta ese día */
const DIAS = ['08', '10', '12', '15', '17', '19', '22'].map((d) => `2026-12-${d}`);
const HASTA = DIAS.map((dia) => resumen(PEDIDOS.filter((p) => p.fecha <= dia)));
const SEMANAS = porSemana().slice(-7);
const MES = resumen();

const ETIQUETAS = DIAS.map((dia) => fechaCorta(dia, true));
const INFORMES = [
  {
    cifra: {
      etiqueta: 'Pedidos de diciembre',
      valor: MES.total,
      contexto: `${MES.abiertos} siguen abiertos`,
    },
    titulo: 'Pedidos por semana',
    datos: {
      valores: SEMANAS.map((s) => s.n),
      etiquetas: SEMANAS.map((s) => s.semana),
      unidad: 'pedidos',
    },
  },
  {
    cifra: {
      etiqueta: 'Entregas a tiempo',
      valor: MES.aTiempo,
      unidad: '%',
      contexto: `${MES.porEstado.completado.n} llegaron y ${MES.porEstado.vencido.n} se vencieron`,
    },
    titulo: 'Entregas a tiempo, día a día',
    datos: { valores: HASTA.map((r) => r.aTiempo), etiquetas: ETIQUETAS, unidad: '%' },
  },
  {
    cifra: {
      etiqueta: 'Por cobrar',
      prefijo: 'USD',
      valor: MES.porCobrar.valor,
      contexto: `Lo deben ${MES.porCobrar.clientes} clientes`,
    },
    titulo: 'Por cobrar, día a día',
    datos: { valores: HASTA.map((r) => r.porCobrar.valor), etiquetas: ETIQUETAS, prefijo: 'USD' },
  },
];

function SeAbren() {
  const [informe, setInforme] = useState(INFORMES[0]);
  const [abierto, setAbierto] = useState(false);
  return (
    <Muestra
      bandeja
      titulo="Que se abren"
      nota="La tarjeta entera es el botón"
      codigo="Tarjetas/SeAbren"
      columnas={12}
    >
      <Rejilla minimo={240}>
        {INFORMES.map((i) => (
          <Tarjeta key={i.titulo} asChild interactiva>
            <button
              type="button"
              onClick={() => {
                setInforme(i);
                setAbierto(true);
              }}
            >
              <CuerpoTarjeta>
                <Cifra
                  {...i.cifra}
                  grafica={<Grafica tipo="sparkline" etiqueta={i.titulo} datos={i.datos} />}
                />
              </CuerpoTarjeta>
            </button>
          </Tarjeta>
        ))}
      </Rejilla>
      <Dialogo open={abierto} onOpenChange={setAbierto}>
        <DialogoContenido>
          <DialogoEncabezado titulo={informe?.titulo} descripcion={informe?.cifra.contexto} />
          <DialogoCuerpo>
            {informe ? (
              <Grafica tipo="lineas" alto="sm" etiqueta={informe.titulo} datos={informe.datos} />
            ) : null}
          </DialogoCuerpo>
          <DialogoPie>
            <DialogoCerrar asChild>
              <Boton>Cerrar</Boton>
            </DialogoCerrar>
          </DialogoPie>
        </DialogoContenido>
      </Dialogo>
    </Muestra>
  );
}

const PAGOS = [
  { id: 'contado', nombre: 'De contado', dice: '3 % menos, hoy mismo', valor: 12106 },
  { id: 'plazo', nombre: 'A 30 días', dice: 'Vence el 21 de enero', valor: 12480 },
  { id: 'dos', nombre: 'En dos pagos', dice: 'Hoy y al entregar', valor: 6240 },
];

function SeEligen() {
  const [pago, setPago] = useState('plazo');
  return (
    <Muestra bandeja titulo="Que se eligen" codigo="Tarjetas/SeEligen">
      <div role="radiogroup" aria-label="Forma de pago" className="grid gap-3">
        {PAGOS.map((p) => (
          <TarjetaElegible
            key={p.id}
            name="forma-de-pago"
            value={p.id}
            checked={pago === p.id}
            onElegir={setPago}
          >
            <span className="flex items-center justify-between gap-3">
              <span>
                <span className="block font-medio">{p.nombre}</span>
                <span className="text-etiqueta text-texto-3">{p.dice}</span>
              </span>
              <span className="ob-t-cifra-2">USD {formatearNumero(p.valor)}</span>
            </span>
          </TarjetaElegible>
        ))}
      </div>
    </Muestra>
  );
}

const EN_CURSO = PEDIDOS.filter((p) => p.estado === 'en-curso').sort((a, b) =>
  a.fecha.localeCompare(b.fecha),
);

function SeLee() {
  const [todos, setTodos] = useState(false);
  const vistos = todos ? EN_CURSO : EN_CURSO.slice(0, 3);
  return (
    <Muestra bandeja titulo="Que se leen" codigo="Tarjetas/SeLee" className="items-start">
      <Tarjeta>
        <EncabezadoTarjeta
          icono={<IconoCamion />}
          titulo="En curso"
          meta={`${vistos.length} de ${EN_CURSO.length}`}
        />
        <CuerpoTarjeta>
          <Lista aspecto="lineas">
            {vistos.map((p) => (
              <ElementoLista
                key={p.id}
                titulo={p.cliente}
                subtitulo={`${p.ciudad} · ${formatearNumero(p.cantidad)} u`}
                fin={
                  <Estado estado="en-curso">
                    {['Sale hoy', 'Mañana'][diasEntre(HOY, p.fecha)] ?? fechaCorta(p.fecha, true)}
                  </Estado>
                }
              />
            ))}
          </Lista>
        </CuerpoTarjeta>
        <PieTarjeta>
          {formatearNumero(MES.porEstado['en-curso'].unidades)} unidades
          <Boton variante="fantasma" tamano="sm" className="ml-auto" onClick={() => setTodos(!todos)}>
            {todos ? 'Ver menos' : `Ver los ${EN_CURSO.length}`}
          </Boton>
        </PieTarjeta>
      </Tarjeta>
    </Muestra>
  );
}
