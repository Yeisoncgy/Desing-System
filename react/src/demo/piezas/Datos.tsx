import { useState } from 'react';
import {
  Arbol,
  CuerpoTarjeta,
  Division,
  ElementoLista,
  Estado,
  formatearNumero,
  formatearPorcentaje,
  Grafica,
  IconoComentario,
  IconoKanban,
  IconoPanel,
  IconoTabla,
  IconoTarjeta,
  IconoUbicacion,
  Leyenda,
  Lista,
  plural,
  Rejilla,
  Segmentado,
  SubtituloTarjeta,
  Tarjeta,
  TituloTarjeta,
} from '../../obsidiana';
import { diasEntre, MEDIOS, PEDIDOS, porSemana, resumen } from '../datos';
import { hrefDe } from '../ruta';
import { Muestra } from './Muestra';

export function Datos() {
  return (
    <>
      <LosMismosPedidos />
      <EnSuPantalla />
      <DondeEntregamos />
    </>
  );
}

const SEMANAS = porSemana().slice(-9);
const DE_CADA = resumen().porEstado;
const PARTES = [
  { etiqueta: 'Completados', valor: DE_CADA.completado.n, serie: 6 },
  { etiqueta: 'En marcha', valor: DE_CADA['en-curso'].n + DE_CADA['en-proceso'].n, serie: 1 },
  { etiqueta: 'Pendientes', valor: DE_CADA.pendiente.n, serie: 2 },
  { etiqueta: 'Vencidos y anulados', valor: DE_CADA.vencido.n + DE_CADA.anulado.n, serie: 5 },
];
const POR_MEDIO = {
  etiquetas: SEMANAS.map((s) => s.semana),
  unidad: 'pedidos',
  series: MEDIOS.map((medio) => ({
    nombre: medio,
    ...(medio === 'Marítimo' && { serie: 'neutra' as const }),
    valores: SEMANAS.map((s) => s[medio]),
  })),
};
/** Las semanas de diciembre, desde el lunes 30 de noviembre. */
const LUNES = '2026-11-30';
const GRAFICAS = {
  barras: (
    <Grafica
      tipo="barras"
      etiqueta="Pedidos por semana y por medio de transporte"
      datos={{ ...POR_MEDIO, apiladas: true }}
    />
  ),
  lineas: (
    <Grafica tipo="lineas" etiqueta="Pedidos por semana, una línea por medio" datos={POR_MEDIO} />
  ),
  anillo: (
    <div className="flex flex-wrap items-center gap-8">
      <Grafica
        tipo="anillo"
        tamano={200}
        etiqueta="Los pedidos de diciembre según su estado"
        centro={{ valor: `${PEDIDOS.length}`, etiqueta: 'pedidos' }}
        datos={{ segmentos: PARTES }}
      />
      <Leyenda
        filas
        className="min-w-52 flex-1"
        elementos={PARTES.map((p) => ({
          nombre: p.etiqueta,
          serie: p.serie,
          valor: p.valor,
          parte: formatearPorcentaje(p.valor / PEDIDOS.length, 0),
        }))}
      />
    </div>
  ),
  calor: (
    <Grafica
      tipo="calor"
      etiqueta="Entregas de diciembre según el día de la semana"
      datos={{
        nombre: 'Entregas',
        unidad: 'pedidos',
        filas: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
        columnas: ['S49', 'S50', 'S51', 'S52', 'S53'],
        valores: [0, 1, 2, 3, 4, 5].map((dia) =>
          [0, 1, 2, 3, 4].map(
            (semana) => PEDIDOS.filter((p) => diasEntre(LUNES, p.fecha) === semana * 7 + dia).length,
          ),
        ),
      }}
    />
  ),
  meta: (
    <Grafica
      tipo="meta"
      etiqueta="Unidades entregadas por ciudad, frente a las pedidas"
      datos={{
        unidad: 'u',
        elementos: ['Bogotá', 'Medellín', 'Cali', 'Lima', 'Quito'].map((ciudad) => {
          const { entregadas, unidades } = resumen(PEDIDOS.filter((p) => p.ciudad === ciudad));
          return { nombre: ciudad, valor: entregadas, meta: unidades };
        }),
      }}
    />
  ),
};

function LosMismosPedidos() {
  const [cual, setCual] = useState<keyof typeof GRAFICAS>('barras');
  return (
    <Muestra
      titulo="Cinco gráficas"
      nota="Los mismos pedidos"
      codigo="Datos/LosMismosPedidos"
      columnas={7}
    >
      <Segmentado
        className="self-start"
        aria-label="Tipo de gráfica"
        valor={cual}
        onCambio={setCual}
        opciones={[
          { valor: 'barras', etiqueta: 'Barras' },
          { valor: 'lineas', etiqueta: 'Líneas' },
          { valor: 'anillo', etiqueta: 'Anillo' },
          { valor: 'calor', etiqueta: 'Calor' },
          { valor: 'meta', etiqueta: 'Meta' },
        ]}
      />
      <div key={cual} className="ob-entrar grid min-h-64 flex-1 content-center">
        {GRAFICAS[cual]}
      </div>
    </Muestra>
  );
}

const PAISES = {
  Colombia: ['Bogotá', 'Medellín', 'Cali'],
  Chile: ['Santiago'],
  Ecuador: ['Quito'],
  México: ['Guadalajara'],
  Panamá: ['Ciudad de Panamá'],
  Perú: ['Lima'],
};
const pedidosDe = (ciudades: readonly string[]) => PEDIDOS.filter((p) => ciudades.includes(p.ciudad));
const NODOS = Object.entries(PAISES).map(([pais, ciudades]) => ({
  id: pais,
  texto: pais,
  meta: pedidosDe(ciudades).length,
  abierto: pais === 'Colombia',
  hijos: ciudades.map((ciudad) => ({
    id: ciudad,
    texto: ciudad,
    icono: <IconoUbicacion />,
    meta: pedidosDe([ciudad]).length,
  })),
}));

function DondeEntregamos() {
  const [sitio, setSitio] = useState('Bogotá');
  const suyos = pedidosDe(PAISES[sitio as keyof typeof PAISES] ?? [sitio]);
  const { total, unidades } = resumen(suyos);
  return (
    <Muestra
      titulo="Árbol y divisor"
      nota="Arrastra la junta, o muévela con las flechas"
      codigo="Datos/DondeEntregamos"
      columnas={12}
      className="p-0"
    >
      <Division
        etiqueta="Ancho del árbol"
        inicial={36}
        min={24}
        max={60}
        className="overflow-clip rounded-b-tarjeta"
      >
        <Arbol
          etiqueta="Dónde entregamos"
          className="p-3"
          valor={sitio}
          onValor={setSitio}
          nodos={NODOS}
        />
        <div className="p-4.5">
          <p className="mb-2 flex items-baseline gap-2">
            <span className="ob-t-titulo-tarjeta">{sitio}</span>
            <span className="text-texto-3">
              {plural(total, 'pedido', 'pedidos')} · {formatearNumero(unidades)} u
            </span>
          </p>
          <Lista aspecto="lineas" className="min-h-60">
            {suyos.slice(0, 5).map((p) => (
              <ElementoLista
                key={p.id}
                href={hrefDe(`/pedidos?pedido=${p.id}`)}
                titulo={p.cliente}
                subtitulo={`${p.id} · ${p.producto}`}
                fin={<Estado estado={p.estado} />}
              />
            ))}
          </Lista>
        </div>
      </Division>
    </Muestra>
  );
}

const PANTALLAS = [
  { ruta: '/pedidos', icono: <IconoTabla />, titulo: 'Tablas y filtros', donde: 'En Pedidos' },
  { ruta: '/', icono: <IconoPanel />, titulo: 'Tira y cifras', donde: 'En el Panel' },
  { ruta: '/despachos', icono: <IconoKanban />, titulo: 'Tablero y cronograma', donde: 'En Despachos' },
  { ruta: '/asistente', icono: <IconoComentario />, titulo: 'Una conversación', donde: 'En el Asistente' },
];

function EnSuPantalla() {
  return (
    <Muestra bandeja titulo="Las piezas grandes" codigo="Datos/EnSuPantalla" columnas={5}>
      <Rejilla columnas={2} minimo={150}>
        {PANTALLAS.map((p) => (
          <Tarjeta key={p.ruta} asChild interactiva>
            <a href={hrefDe(p.ruta)}>
              <CuerpoTarjeta className="h-full">
                <IconoTarjeta className="mb-auto">{p.icono}</IconoTarjeta>
                <TituloTarjeta nivel={4}>{p.titulo}</TituloTarjeta>
                <SubtituloTarjeta>{p.donde}</SubtituloTarjeta>
              </CuerpoTarjeta>
            </a>
          </Tarjeta>
        ))}
      </Rejilla>
    </Muestra>
  );
}
