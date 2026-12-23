import { type ReactNode, useMemo } from 'react';
import {
  Armazon,
  Campana,
  type ElementoPaleta,
  ESTADOS,
  type FuentePaleta,
  type GrupoNavegacion,
  IconoCamion,
  IconoClientes,
  IconoComentario,
  IconoDocumento,
  IconoInventario,
  IconoNuevo,
  IconoPanel,
  IconoSistema,
  plural,
} from '../obsidiana';
import { aparte } from './aparte';
import { usePedidos } from './compartido';
import { CLIENTES, type Pedido, porUrgencia } from './datos';
import { useDespachos } from './despachos';
import { MarcaCompleta, Simbolo } from './Marca';
import { hrefDe, navegar, useRuta } from './ruta';

/*
 * Cada pantalla es un archivo aparte: al abrir baja solo la que se va a ver, y las demás llegan cuando
 * el equipo queda libre. Quien entra al Panel no espera por la tabla ni por el asistente.
 */
const Panel = aparte(() => import('./paginas/Panel').then((m) => m.Panel));
const Pedidos = aparte(() => import('./paginas/Pedidos').then((m) => m.Pedidos));
const Despachos = aparte(() => import('./paginas/Despachos').then((m) => m.Despachos));
const Asistente = aparte(() => import('./paginas/Asistente').then((m) => m.Asistente));
const Piezas = aparte(() => import('./paginas/Piezas').then((m) => m.Piezas));
const NoEncontrada = aparte(() => import('./paginas/Otras').then((m) => m.NoEncontrada));
// Safari no trae requestIdleCallback
const enReposo = window.requestIdleCallback ?? ((hacer: () => void) => setTimeout(hacer, 900));
enReposo(() => {
  // Si alguna no baja ahora, se pide otra vez al abrirla
  for (const pantalla of [Panel, Pedidos, Despachos, Asistente, Piezas]) pantalla.traer().catch(() => {});
});

/*
 * Herramienta de muestra: el armazón completo con su configuración. Todo lo propio de una
 * herramienta (marca, navegación, contadores, pie, comandos y datos de la paleta) vive aquí, en
 * props: el kit no sabe nada de pedidos ni de clientes.
 */

const NAVEGACION: readonly GrupoNavegacion[] = [
  {
    nombre: 'Operación',
    destinos: [
      { ruta: '/', nombre: 'Panel', icono: IconoPanel, claves: 'inicio resumen' },
      { ruta: '/pedidos', nombre: 'Pedidos', icono: IconoInventario, claves: 'ventas órdenes tabla' },
      { ruta: '/despachos', nombre: 'Despachos', icono: IconoCamion, claves: 'tablero cronograma' },
      { ruta: '/asistente', nombre: 'Asistente', icono: IconoComentario, claves: 'ia preguntar' },
    ],
  },
  {
    nombre: 'Kit',
    destinos: [{ ruta: '/piezas', nombre: 'Piezas', icono: IconoSistema, claves: 'componentes obsidiana' }],
  },
];

const MARCA = { nombre: 'Subproceso', completa: <MarcaCompleta />, simbolo: <Simbolo /> };

const COMANDOS: readonly ElementoPaleta[] = [
  { id: 'nuevo', titulo: 'Nuevo pedido', claves: 'crear', icono: IconoNuevo, ir: '/pedidos?nuevo=1' },
];

/** Lo que se puede encontrar en la paleta, además de las páginas. Sale de los pedidos como estén ahora. */
function fuentesDe(pedidos: readonly Pedido[]): readonly FuentePaleta[] {
  const enPaleta = [...pedidos].sort(porUrgencia).map((p) => ({
    id: p.id,
    titulo: `${p.id} · ${p.cliente}`,
    subtitulo: `${ESTADOS[p.estado]} · ${p.producto}`,
    claves: p.ciudad,
    icono: IconoDocumento,
    ir: `/pedidos?pedido=${p.id}`,
  }));
  return [
    { id: 'atender', grupo: 'Por atender', sinEscribir: true, elementos: enPaleta.slice(0, 5) },
    {
      id: 'pedidos',
      grupo: 'Pedidos',
      elementos: enPaleta,
      verTodos: (q) => `/pedidos?q=${encodeURIComponent(q)}`,
    },
    {
      id: 'clientes',
      grupo: 'Clientes',
      elementos: CLIENTES.map((c) => ({
        id: c,
        titulo: `Pedidos de ${c}`,
        subtitulo: plural(pedidos.filter((p) => p.cliente === c).length, 'pedido', 'pedidos'),
        icono: IconoClientes,
        ir: `/pedidos?q=${encodeURIComponent(c)}`,
      })),
    },
  ];
}

export function App() {
  const { ruta, parametros } = useRuta();
  const [pedidos] = usePedidos();
  const abiertos = useDespachos().lista.filter((d) => d.etapa !== 'despachado').length;
  const fuentes = useMemo(() => fuentesDe(pedidos), [pedidos]);
  const paginas: Record<string, ReactNode> = {
    '/': <Panel />,
    // Con otra dirección (una búsqueda, un pedido) la página empieza de nuevo
    '/pedidos': (
      <Pedidos
        key={parametros.toString()}
        busquedaInicial={parametros.get('q')}
        semanaInicial={parametros.get('semana')}
        pedidoInicial={parametros.get('pedido')}
        nuevoInicial={parametros.has('nuevo')}
      />
    ),
    '/despachos': <Despachos />,
    '/asistente': <Asistente />,
    '/piezas': <Piezas />,
  };
  return (
    <Armazon
      marca={MARCA}
      navegacion={NAVEGACION}
      accionesSuperior={<Campana />}
      rutaActual={ruta}
      navegar={navegar}
      hrefDe={hrefDe}
      contadores={{
        '/pedidos': { n: pedidos.length, descripcion: 'pedidos', descripcionUno: 'pedido' },
        '/despachos': { n: abiertos, descripcion: 'despachos abiertos', descripcionUno: 'despacho abierto' },
      }}
      persona={{ nombre: 'Ana Navarro', detalle: 'Operaciones' }}
      textoBuscador="Buscar pedido, cliente o pantalla"
      comandos={COMANDOS}
      fuentesPaleta={fuentes}
    >
      {paginas[ruta] ?? <NoEncontrada />}
    </Armazon>
  );
}
