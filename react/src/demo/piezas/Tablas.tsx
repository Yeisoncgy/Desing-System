import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarraFiltros,
  Boton,
  type ColumnaTabla,
  type ControlTabla,
  crearBuscador,
  Entrada,
  Estado,
  ESTADOS,
  fechaCorta,
  IconoBuscar,
  IconoNuevo,
  Segmentado,
  type SeleccionFiltros,
  TablaDatos,
  useFiltradas,
  usePorSubir,
} from '../../obsidiana';
import { HISTORIA, nuevoPedido, PEDIDOS, type Pedido } from '../datos';
import { espera } from '../exportar';
import { Muestra } from './Muestra';

export function Tablas() {
  return (
    <>
      <LaCeldaDice />
      <LoNuevo />
      <ConSuBarra />
      <MilesDeFilas />
    </>
  );
}

const CUPOS = [
  { cliente: 'Altamira', cupo: 40000, plazo: 45 },
  { cliente: 'Nordika', cupo: 25000, plazo: 30 },
  { cliente: 'Corvel Industrial', cupo: 60000, plazo: 60 },
  { cliente: 'Brisa Textil', cupo: 18000, plazo: 45 },
];
const COLUMNAS_CUPOS: readonly ColumnaTabla<(typeof CUPOS)[number]>[] = [
  { id: 'cliente', encabezado: 'Cliente', valor: (c) => c.cliente, ordenable: false },
  { id: 'cupo', encabezado: 'Cupo USD', valor: (c) => c.cupo, ordenable: false, tipo: 'numero', editable: 'numero' },
  { id: 'plazo', encabezado: 'Plazo, días', valor: (c) => c.plazo, ordenable: false, tipo: 'numero', editable: 'numero' },
];

function LaCeldaDice() {
  const [cupos, setCupos] = useState(CUPOS);
  const [red, setRed] = useState('bien');
  const porSubir = usePorSubir();
  // Aquí la red se escoge a mano: se avisa lo mismo que avisa el navegador cuando se va y cuando vuelve
  const conRed = useRef(red);
  useEffect(() => {
    conRed.current = red;
    if (red !== 'sin') return;
    window.dispatchEvent(new Event('offline'));
    return () => {
      conRed.current = 'bien';
      window.dispatchEvent(new Event('online'));
    };
  }, [red]);
  return (
    <Muestra
      bandeja
      titulo="La celda dice en qué va"
      nota="Cambia un cupo, y prueba con otra red"
      codigo="Tablas/LaCeldaDice"
      className="content-start gap-3.5"
    >
      <div className="flex items-center gap-3 text-texto-3">
        La red
        <Segmentado
          tamano="sm"
          aria-label="Cómo está la red"
          valor={red}
          onCambio={setRed}
          opciones={[
            { valor: 'bien', etiqueta: 'Va bien' },
            { valor: 'falla', etiqueta: 'Falla' },
            { valor: 'sin', etiqueta: 'No hay' },
          ]}
        />
        <span className="ml-auto" aria-live="polite">
          {porSubir ? `${porSubir} por subir` : null}
        </span>
      </div>
      <TablaDatos
        etiqueta="Cupos por cliente"
        filas={cupos}
        columnas={COLUMNAS_CUPOS}
        idFila={(c) => c.cliente}
        redimensionable={false}
        pie={false}
        // Devuelve una promesa: la celda cuenta el resto
        onEditar={async ({ id, columna, valor }) => {
          await espera(1100);
          if (conRed.current !== 'bien') throw new Error('sin red');
          setCupos((todos) => todos.map((c) => (c.cliente === id ? { ...c, [columna]: valor } : c)));
        }}
      />
    </Muestra>
  );
}

const COLUMNAS_CORTAS: readonly ColumnaTabla<Pedido>[] = [
  { id: 'id', encabezado: 'Pedido', valor: (p) => p.id, tipo: 'codigo', ancho: 104, ordenable: false },
  { id: 'cliente', encabezado: 'Cliente', valor: (p) => p.cliente, ancho: 138, ordenable: false },
  {
    id: 'estado',
    encabezado: 'Estado',
    valor: (p) => ESTADOS[p.estado],
    celda: (p) => <Estado estado={p.estado} />,
    ancho: 128,
    ordenable: false,
  },
  { id: 'valor', encabezado: 'Valor USD', valor: (p) => p.valor, tipo: 'numero', ancho: 92, ordenable: false },
];
/** El que sigue: otro número, de otro cliente. */
const otroPedido = (hay: readonly Pedido[]) =>
  nuevoPedido(PEDIDOS[(hay.length * 7) % PEDIDOS.length] as Pedido, hay);

function LoNuevo() {
  const [pedidos, setPedidos] = useState<readonly Pedido[]>(() => PEDIDOS.slice(0, 4));
  const [esperan, setEsperan] = useState<readonly Pedido[]>([]);
  const tabla = useRef<ControlTabla>(null);
  const llegan3 = () => {
    let nuevos = esperan;
    for (let i = 0; i < 3; i++) nuevos = [otroPedido([...nuevos, ...pedidos]), ...nuevos];
    setEsperan(nuevos);
  };
  return (
    <Muestra
      bandeja
      titulo="Lo nuevo cae en su sitio"
      nota="Lo de otra persona espera arriba"
      codigo="Tablas/LoNuevo"
      className="content-start gap-3.5"
    >
      <div className="flex gap-2">
        <Boton
          variante="primario"
          tamano="sm"
          // El botón se convierte en la fila. Desde una ventana es igual, con `cerrarHacia`
          onClick={() =>
            tabla.current?.recibir(() => setPedidos([otroPedido([...esperan, ...pedidos]), ...pedidos]))
          }
        >
          <IconoNuevo />
          Crear uno
        </Boton>
        <Boton tamano="sm" onClick={llegan3}>
          Que lleguen 3
        </Boton>
      </div>
      <TablaDatos
        ref={tabla}
        etiqueta="Últimos pedidos"
        className="h-56"
        filas={pedidos}
        columnas={COLUMNAS_CORTAS}
        idFila={(p) => p.id}
        redimensionable={false}
        pie={false}
        llegaron={{
          cuantas: esperan.length,
          onMostrar: () => {
            setPedidos([...esperan, ...pedidos]);
            setEsperan([]);
          },
        }}
      />
    </Muestra>
  );
}

const COLUMNAS: readonly ColumnaTabla<Pedido>[] = [
  { id: 'id', encabezado: 'Pedido', valor: (p) => p.id, tipo: 'codigo', ancho: 116 },
  { id: 'cliente', encabezado: 'Cliente', valor: (p) => p.cliente, ancho: 200 },
  { id: 'ciudad', encabezado: 'Ciudad', valor: (p) => p.ciudad, tono: 'secundario', ancho: 172 },
  { id: 'valor', encabezado: 'Valor USD', valor: (p) => p.valor, tipo: 'numero', suma: 'USD', ancho: 120 },
  {
    id: 'fecha',
    encabezado: 'Entrega',
    valor: (p) => p.fecha,
    celda: (p) => fechaCorta(p.fecha),
    tono: 'secundario',
    ancho: 132,
  },
];
const idDe = (p: Pedido) => p.id;
const buscarPedido = crearBuscador((p: Pedido) => [p.id, p.cliente, p.ciudad]);
/** Una categoría con lo que hay en los pedidos, y cuántos de cada cosa. */
const categoria = (id: 'cliente' | 'ciudad', etiqueta: string) => ({
  id,
  etiqueta,
  opciones: [...new Set(HISTORIA.map((p) => p[id]))]
    .sort((a, b) => a.localeCompare(b, 'es'))
    .map((valor) => ({ valor, etiqueta: valor, cuenta: HISTORIA.filter((p) => p[id] === valor).length })),
});
const CATEGORIAS = [categoria('cliente', 'Cliente'), categoria('ciudad', 'Ciudad')];

function ConSuBarra() {
  const [texto, setTexto] = useState('');
  const [seleccion, setSeleccion] = useState<SeleccionFiltros>({});
  const cumple = useMemo(() => {
    const dice = buscarPedido(texto);
    return (p: Pedido) =>
      dice(p) &&
      (['cliente', 'ciudad'] as const).every((c) => !seleccion[c]?.length || seleccion[c]?.includes(p[c]));
  }, [texto, seleccion]);
  const [visibles] = useFiltradas(HISTORIA, idDe, cumple);
  return (
    <Muestra
      bandeja
      titulo="Con su barra y sus páginas"
      nota="Las columnas cambian de ancho"
      codigo="Tablas/ConSuBarra"
      columnas={12}
    >
      <TablaDatos
        etiqueta="Pedidos de octubre y noviembre"
        filas={visibles}
        columnas={COLUMNAS}
        idFila={idDe}
        nombrePlural="pedidos"
        elegible
        tamanosPagina={[8, 25, 50, 'todas']}
        altoMaximo="460px"
        barra={
          <BarraFiltros
            marcadorBusqueda="Pedido, cliente o ciudad"
            busqueda={texto}
            onBusqueda={setTexto}
            categorias={CATEGORIAS}
            seleccion={seleccion}
            onSeleccion={setSeleccion}
          />
        }
      />
    </Muestra>
  );
}

const TODOS = [...HISTORIA, ...PEDIDOS];
/** Los mismos pedidos, repetidos hasta completar. */
const muchos = (cuantos: number): Pedido[] =>
  Array.from({ length: cuantos }, (_, i) => {
    const p = TODOS[i % TODOS.length] as Pedido;
    return { ...p, id: `PE-${26061 - i}`, valor: p.valor + ((i * 37) % 900) };
  });

function MilesDeFilas() {
  const [cuantos, setCuantos] = useState('144');
  const pedidos = useMemo(() => muchos(Number(cuantos)), [cuantos]);
  const [texto, setTexto] = useState('');
  // La letra sale enseguida; las filas, cuando el equipo pueda
  const termino = useDeferredValue(texto);
  const cumple = useMemo(() => buscarPedido(termino), [termino]);
  const [visibles] = useFiltradas(pedidos, idDe, cumple);
  return (
    <Muestra
      bandeja
      titulo="Miles de filas"
      nota="Ordenar o buscar entre diez mil se siente igual que entre cuarenta"
      codigo="Tablas/MilesDeFilas"
      columnas={12}
      className="gap-3.5"
    >
      <div className="flex flex-wrap items-center gap-3">
        <Entrada
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Pedido, cliente o ciudad"
          aria-label="Buscar entre miles"
          icono={<IconoBuscar />}
          claseContenedor="w-64"
        />
        <Segmentado
          tamano="sm"
          aria-label="Cuántas filas"
          valor={cuantos}
          onCambio={setCuantos}
          opciones={[
            { valor: '144', etiqueta: '144' },
            { valor: '2000', etiqueta: '2.000' },
            { valor: '10000', etiqueta: '10.000' },
          ]}
        />
      </div>
      <TablaDatos
        etiqueta="Todos los pedidos"
        className="h-80"
        filas={visibles}
        total={pedidos.length}
        columnas={COLUMNAS}
        idFila={idDe}
        nombrePlural="pedidos"
        densidad="compacta"
        pie={false}
      />
    </Muestra>
  );
}
