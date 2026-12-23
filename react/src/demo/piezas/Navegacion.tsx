import { useState } from 'react';
import {
  Acordeon,
  Banner,
  Boton,
  Campo,
  CampoFecha,
  Descripcion,
  EntradaNumero,
  fechaCorta,
  Formulario,
  formatearMoneda,
  GrupoRadio,
  type Hito,
  LineaTiempo,
  Miga,
  Paginacion,
  Pasos,
  Pestana,
  PestanaContenido,
  Pestanas,
  PestanasLista,
  Selector,
} from '../../obsidiana';
import { CIUDADES, CLIENTES, PRODUCTOS, resumen, TODOS } from '../datos';
import { hrefDe } from '../ruta';
import { Muestra } from './Muestra';

export function Navegacion() {
  return (
    <>
      <UnClienteALaVez />
      <UnTramite />
      <LoLargo />
      <LoQueHaPasado />
    </>
  );
}

const EN_LETRAS =
  'Cero Un Dos Tres Cuatro Cinco Seis Siete Ocho Nueve Diez Once Doce Trece Catorce Quince Dieciséis'.split(' ');

function UnClienteALaVez() {
  const [pagina, setPagina] = useState(0);
  const cliente = CLIENTES[pagina];
  const suyos = TODOS.filter((p) => p.cliente === cliente);
  const { total, porCobrar } = resumen(suyos);
  const pagos = suyos.filter((p) => p.pagado).length;
  return (
    <Muestra titulo="Miga, pestañas y páginas" codigo="Navegacion/UnClienteALaVez">
      <Miga
        camino={[
          { etiqueta: 'Subproceso', href: hrefDe('/') },
          { etiqueta: 'Pedidos', href: hrefDe('/pedidos') },
          { etiqueta: cliente },
        ]}
      />
      <Pestanas valorInicial="resumen">
        <PestanasLista aria-label="Lo que se sabe del cliente">
          <Pestana value="resumen">Resumen</Pestana>
          <Pestana value="pagos" cuenta={pagos}>
            Pagos
          </Pestana>
          <Pestana value="notas">Notas</Pestana>
        </PestanasLista>
        <div className="min-h-11">
          <PestanaContenido value="resumen">
            <Descripcion
              datos={[
                { nombre: 'Desde octubre', valor: `${total} pedidos` },
                { nombre: 'Por cobrar', valor: formatearMoneda(porCobrar.valor), tipo: 'cifras' },
              ]}
            />
          </PestanaContenido>
          <PestanaContenido value="pagos">
            {EN_LETRAS[pagos]} pagos desde octubre.{' '}
            {porCobrar.valor ? `Faltan ${formatearMoneda(porCobrar.valor)}.` : 'No debe nada.'}
          </PestanaContenido>
          <PestanaContenido value="notas">Todavía no hay notas.</PestanaContenido>
        </div>
      </Pestanas>
      <div className="mt-auto flex items-center justify-between gap-3">
        <span className="whitespace-nowrap text-texto-3">
          Cliente {pagina + 1} de {CLIENTES.length}
        </span>
        <Paginacion
          pagina={pagina}
          total={CLIENTES.length}
          onPagina={setPagina}
          etiqueta="Clientes"
        />
      </div>
    </Muestra>
  );
}

const opciones = (lista: readonly string[]) => lista.map((x) => ({ valor: x, etiqueta: x }));

function UnTramite() {
  const [paso, setPaso] = useState(1);
  const [producto, setProducto] = useState<string>(PRODUCTOS[0]);
  const [cantidad, setCantidad] = useState<number | null>(412);
  const [ciudad, setCiudad] = useState<string>(CIUDADES[0]);
  const [dia, setDia] = useState<string | null>('2026-12-23');
  const [pago, setPago] = useState<'anticipo' | 'entrega'>('anticipo');
  const partes = [
    <Formulario key="datos" columnas={2}>
      <Campo etiqueta="Producto">
        <Selector valor={producto} onCambio={setProducto} opciones={opciones(PRODUCTOS)} />
      </Campo>
      <Campo etiqueta="Cantidad">
        <EntradaNumero valor={cantidad} onCambio={setCantidad} unidad="u" />
      </Campo>
    </Formulario>,
    <Formulario key="entrega" columnas={2}>
      <Campo etiqueta="Ciudad">
        <Selector valor={ciudad} onCambio={setCiudad} opciones={opciones(CIUDADES)} />
      </Campo>
      <Campo etiqueta="Día">
        <CampoFecha valor={dia} onCambio={setDia} />
      </Campo>
    </Formulario>,
    <GrupoRadio
      key="pago"
      titulo="Cuándo se paga"
      valor={pago}
      onCambio={setPago}
      opciones={[
        { valor: 'anticipo', etiqueta: '30 % ahora y el resto a 45 días' },
        { valor: 'entrega', etiqueta: 'Todo al entregar' },
      ]}
    />,
    <Banner key="listo" tono="verde" titulo="El pedido quedó creado">
      {`${cantidad ?? 0} u de ${producto.toLowerCase()} para ${ciudad}.`}
    </Banner>,
  ];
  return (
    <Muestra titulo="Un trámite" codigo="Navegacion/UnTramite">
      <Pasos
        actual={paso}
        pasos={[
          { titulo: 'Datos', descripcion: `${cantidad ?? 0} u` },
          { titulo: 'Entrega', descripcion: `${ciudad}, ${fechaCorta(dia, true)}` },
          { titulo: 'Pago', descripcion: pago === 'anticipo' ? '30 % ahora' : 'Al entregar' },
        ]}
      />
      <div className="min-h-16">{partes[paso]}</div>
      <div className="mt-auto flex justify-end gap-2">
        <Boton variante="fantasma" disabled={!paso} onClick={() => setPaso(paso - 1)}>
          Atrás
        </Boton>
        <Boton onClick={() => setPaso((paso + 1) % partes.length)}>
          {['Seguir', 'Seguir', 'Crear el pedido', 'Empezar otro'][paso]}
        </Boton>
      </div>
    </Muestra>
  );
}

function LoLargo() {
  return (
    <Muestra titulo="Acordeón" codigo="Navegacion/LoLargo" className="py-2">
      <Acordeon
        uno
        nivel={4}
        abiertosInicial={['pago']}
        elementos={[
          {
            id: 'pago',
            titulo: 'Condiciones de pago',
            contenido: <p>30 % de anticipo y el resto a 45 días de la factura.</p>,
          },
          {
            id: 'entrega',
            titulo: 'Entrega',
            contenido: <p>En la bodega del cliente, de lunes a viernes, antes de las 4.</p>,
          },
          {
            id: 'garantia',
            titulo: 'Garantía',
            contenido: <p>Dos años por defectos de fábrica. El cambio sale en 5 días.</p>,
          },
        ]}
      />
    </Muestra>
  );
}

const CAMINO: readonly Hito[] = [
  { titulo: 'Entrega en Bogotá', meta: 'Mañana', previsto: true },
  { titulo: 'El resto va en camino', meta: 'Hoy, 7:40', tono: 'vivo', vivo: true },
  { titulo: 'Llegaron 120 de 412 unidades', meta: 'Ayer, 16:05', tono: 'verde' },
  { titulo: '6 cambios automáticos', plegado: true },
];

function LoQueHaPasado() {
  return (
    <Muestra titulo="Lo que ha pasado" codigo="Navegacion/LoQueHaPasado">
      <LineaTiempo hitos={CAMINO} />
    </Muestra>
  );
}
