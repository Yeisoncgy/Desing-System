import './Pedidos.css';

import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  aviso,
  Boton,
  BotonFiltros,
  type CategoriaFiltro,
  type ColumnaTabla,
  type ControlTabla,
  crearBuscador,
  EncabezadoPagina,
  Entrada,
  Estado,
  ESTADOS,
  type EstadoSistema,
  fechaCorta,
  type FiltrosTabla,
  formatearNumero,
  IconoArchivoExcel,
  IconoBuscar,
  IconoCalendario,
  IconoCheck,
  IconoClientes,
  IconoCopiar,
  IconoEliminar,
  IconoExportar,
  IconoFiltro,
  IconoImprimir,
  IconoInventario,
  IconoNuevo,
  IconoUbicacion,
  IconoUsuario,
  IconoVer,
  Menu,
  MenuContenido,
  MenuDisparador,
  MenuElemento,
  MenuSeparador,
  motor,
  Pagina,
  Pila,
  plural,
  type SeleccionTabla,
  TablaDatos,
  TiraCifras,
  useFiltradas,
  usePorSubir,
} from '../../obsidiana';
import {
  TODO_A_LA_VISTA,
  useCambiarPedidos,
  useGuardarPedido,
  useHistoria,
  usePedidos,
  useVistaPedidos,
} from '../compartido';
import {
  conEstado,
  diasDeSemana,
  nuevoPedido,
  PEDIDOS,
  type Pedido,
  PERSONAS,
  porSemana,
  porUrgencia,
  resumen,
  URGENCIA,
} from '../datos';
import { espera, exportar } from '../exportar';
import { salidaReciente } from '../ruta';
import { DetallePedido } from './DetallePedido';
import { NuevoPedido } from './NuevoPedido';

/*
 * Pantalla de trabajo: la búsqueda y los filtros en la cabecera, una tira que filtra por estado y la tabla,
 * que ocupa lo que queda con sus totales abajo. Todo sale de los pedidos y vuelve a ellos.
 */
const COLUMNAS: readonly ColumnaTabla<Pedido>[] = [
  { id: 'id', encabezado: 'Pedido', valor: (p) => p.id, tipo: 'codigo', ancho: 92 },
  { id: 'cliente', encabezado: 'Cliente', valor: (p) => p.cliente, ancho: 128 },
  {
    id: 'estado',
    encabezado: 'Estado',
    valor: (p) => ESTADOS[p.estado],
    celda: (p) => <Estado estado={p.estado} />,
    editable: 'estado',
    opciones: URGENCIA,
    ancho: 118,
  },
  { id: 'producto', encabezado: 'Producto', valor: (p) => p.producto, tono: 'secundario', ancho: 154 },
  {
    id: 'cantidad',
    encabezado: 'Cantidad',
    valor: (p) => p.cantidad || null,
    tipo: 'numero',
    editable: 'numero',
    suma: 'u',
    ancho: 89,
  },
  {
    id: 'valor',
    encabezado: 'Valor USD',
    valor: (p) => p.valor || null,
    tipo: 'numero',
    editable: 'numero',
    suma: 'USD',
    ancho: 95,
  },
  {
    id: 'responsable',
    encabezado: 'Responsable',
    valor: (p) => p.responsable,
    editable: 'lista',
    opciones: PERSONAS,
    ancho: 121,
  },
  {
    id: 'fecha',
    encabezado: 'Entrega',
    valor: (p) => p.entrega,
    celda: (p) => p.entrega && fechaCorta(p.entrega),
    tono: 'secundario',
    ancho: 103,
  },
];

/** Cada cifra lleva la marca del estado que cuenta: la misma de la tabla. */
const TIRA = [
  { id: 'vencido', etiqueta: 'Vencidos', forma: 'rombo', tono: 'rojo' },
  { id: 'en-curso', etiqueta: 'En curso', forma: 'cursor', tono: 'cursor' },
  { id: 'en-proceso', etiqueta: 'En proceso', forma: 'medio', tono: 'acento' },
  { id: 'pendiente', etiqueta: 'Pendientes', forma: 'anillo', tono: 'ambar' },
  { id: 'completado', etiqueta: 'Completados', forma: 'lleno', tono: 'verde' },
  { id: 'anulado', etiqueta: 'Anulados', forma: 'guion', tono: 'gris' },
] as const;

/* --- Los filtros: cada opción dice cuántos hay con lo demás que ya está puesto ------------------------------ */

type Clave = 'cliente' | 'producto' | 'ciudad' | 'responsable' | 'semana';
/** «Sin responsable» va de último. */
const valoresDe = (clave: Clave) =>
  [...new Set(PEDIDOS.map((p) => p[clave]))]
    .map((valor) => ({ valor, etiqueta: valor || `Sin ${clave}`, nota: undefined as string | undefined }))
    .sort((a, b) => Number(!a.valor) - Number(!b.valor) || a.etiqueta.localeCompare(b.etiqueta, 'es'));
const CATEGORIAS = [
  { id: 'cliente', etiqueta: 'Cliente', icono: <IconoClientes />, opciones: valoresDe('cliente') },
  { id: 'producto', etiqueta: 'Producto', icono: <IconoInventario />, opciones: valoresDe('producto') },
  { id: 'ciudad', etiqueta: 'Ciudad', icono: <IconoUbicacion />, opciones: valoresDe('ciudad') },
  { id: 'responsable', etiqueta: 'Responsable', icono: <IconoUsuario />, opciones: valoresDe('responsable') },
  {
    id: 'semana',
    etiqueta: 'Semana',
    icono: <IconoCalendario />,
    opciones: porSemana()
      .reverse()
      .map(({ semana }) => ({
        valor: semana,
        etiqueta: semana,
        nota: motor.fecha.rango(...diasDeSemana(semana)).replace(/ \d{4}/g, ''),
      })),
  },
] as const;

const idDe = (p: Pedido) => p.id;
const busca = crearBuscador((p: Pedido) => [p.id, p.cliente, p.ciudad, p.producto, p.responsable]);

/** Un servidor de mentira: tarda lo que tarda uno y falla si no hay red. */
async function subir() {
  await espera(420 + Math.random() * 480);
  if (!navigator.onLine) throw new Error('sin red');
}

export function Pedidos({
  busquedaInicial,
  semanaInicial,
  pedidoInicial,
  nuevoInicial,
}: {
  busquedaInicial: string | null;
  /** «S51»: los pedidos de esa semana. Es a donde lleva tocar una barra del Panel. */
  semanaInicial: string | null;
  pedidoInicial: string | null;
  nuevoInicial: boolean;
}) {
  const [pedidos, setPedidos] = usePedidos();
  const [historia] = useHistoria();
  const [vista, setVista] = useVistaPedidos();
  const { estado, filtros: seleccion } = vista;
  // La dirección puede pedir algo: una búsqueda o una semana. Lo que ya estaba puesto se quita
  const [pedida] = useState({ busquedaInicial, semanaInicial });
  useLayoutEffect(() => {
    if (pedida.busquedaInicial !== null) setVista({ ...TODO_A_LA_VISTA, texto: pedida.busquedaInicial });
    if (pedida.semanaInicial !== null) setVista((v) => ({ ...v, texto: '', estado: 'todos' }));
  }, [pedida, setVista]);

  const tabla = useRef<ControlTabla>(null);
  const [abierto, setAbierto] = useState<string | null>(pedidoInicial);
  const [origen, setOrigen] = useState<Element | null>(null);
  const [creando, setCreando] = useState(nuevoInicial);
  const porSubir = usePorSubir();

  /* Qué se ve. La pantalla es la del mes; al pedir una semana se busca también en las de antes */
  const texto = useDeferredValue(vista.texto);
  const todos = useMemo(() => [...historia, ...pedidos], [historia, pedidos]);
  const donde = seleccion.semana?.length ? todos : pedidos;
  const { cumple, sin } = useMemo(() => {
    const dice = busca(texto);
    /** Los filtros puestos, menos uno: con lo demás se cuenta cuántos hay de cada cosa. */
    const sin = (este?: Clave | 'estado') => (p: Pedido) =>
      dice(p) &&
      (este === 'estado' || estado === 'todos' || p.estado === estado) &&
      CATEGORIAS.every(({ id }) => id === este || !seleccion[id]?.length || seleccion[id]?.includes(p[id]));
    return { cumple: sin(), sin };
  }, [texto, estado, seleccion]);
  const [pasan, dejarVer] = useFiltradas(donde, idDe, cumple);
  const visibles = useMemo(() => [...pasan].sort(porUrgencia), [pasan]);
  // Cada número de la tira es lo que se encuentra al tocarlo
  const cifras = useMemo(() => resumen(donde.filter(sin('estado'))), [donde, sin]);
  const categorias = useMemo(
    () =>
      CATEGORIAS.map((c): CategoriaFiltro => {
        const cuenta = new Map<string, number>();
        for (const p of (c.id === 'semana' ? todos : donde).filter(sin(c.id))) {
          cuenta.set(p[c.id], (cuenta.get(p[c.id]) ?? 0) + 1);
        }
        return { ...c, opciones: c.opciones.map((o) => ({ ...o, cuenta: cuenta.get(o.valor) ?? 0 })) };
      }),
    [todos, donde, sin],
  );
  const filtros: FiltrosTabla = {
    categorias,
    seleccion,
    onSeleccion: (s) => setVista({ ...vista, filtros: s }),
  };
  const verEstado = (id: string) => setVista({ ...vista, estado: id });

  // Desde el Panel, la barra que se tocó viaja hasta volverse la ficha de su semana
  useEffect(() => {
    if (semanaInicial === null) return;
    const salida = salidaReciente();
    // Al salir del efecto: adentro React todavía no pone la ficha, y hay que medir a dónde llega la barra
    queueMicrotask(() => {
      // La pantalla solo aparece: si además subiera, la barra mediría mal
      if (salida) document.querySelector('[data-ob-vista="entra"]')?.getAnimations().forEach((a) => a.finish());
      tabla.current?.filtrar('semana', semanaInicial, { desde: salida && { rect: salida.rect, cara: salida.color } });
    });
  }, [semanaInicial]);

  // Los avisos se paran encima del renglón de totales: abajo taparían justo la suma que se está mirando
  useLayoutEffect(() => {
    document.body.setAttribute('data-sobre-totales', '');
    return () => document.body.removeAttribute('data-sobre-totales');
  }, []);

  /* Qué se cambia */
  const cambiar = useCambiarPedidos();
  // La ventana vuelve a su fila y el guion pasa por lo que cambió
  const guardar = useGuardarPedido((id, claves) => tabla.current?.subrayar(id, claves));
  /** La luz sale de una fila y cada estado cambia cuando le llega. Devuelve cómo deshacerlo. */
  const pasarA = (ids: readonly string[], a: EstadoSistema, desde?: Element) => {
    const antes = new Map(todos.filter((p) => ids.includes(p.id)).map((p) => [p.id, p.estado]));
    const enOnda = (estadoDe: (p: Pedido) => EstadoSistema, sale?: Element) => {
      const cambio = () => cambiar(ids, (p) => conEstado(p, estadoDe(p)));
      // Para deshacer puede que ya se esté en otra pantalla
      if (tabla.current) tabla.current.onda(ids, cambio, sale);
      else cambio();
    };
    enOnda(() => a, desde);
    return () => enOnda((p) => antes.get(p.id) ?? p.estado);
  };
  const enLote = (a: 'completado' | 'anulado', { ids, soltar }: SeleccionTabla) => {
    const deshacer = pasarA(ids, a);
    soltar();
    aviso.exito(`${plural(ids.length, 'pedido', 'pedidos')} ${a}${ids.length === 1 ? '' : 's'}`, {
      accion: { texto: 'Deshacer', hacer: deshacer },
    });
  };

  const abrir = (p: Pedido, desde: Element) => {
    setOrigen(desde);
    setAbierto(p.id);
  };
  const pedido = todos.find((p) => p.id === abierto) ?? null;

  const semanas = seleccion.semana ?? [];
  const cuando =
    semanas.length === 1
      ? motor.fecha.rango(...diasDeSemana(semanas[0] ?? ''))
      : semanas.length
        ? `${semanas.length} semanas`
        : 'Diciembre de 2026';
  const { hoy } = resumen(pedidos);
  const que = porSubir
    ? `${plural(porSubir, 'cambio', 'cambios')} por subir`
    : !semanas.length && hoy
      ? `${plural(hoy, 'entrega', 'entregas')} hoy`
      : '';

  return (
    <Pagina llena>
      <EncabezadoPagina
        titulo="Pedidos"
        contexto={[cuando, que].filter(Boolean).join(' · ')}
        acciones={
          <>
            <Entrada
              type="search"
              value={vista.texto}
              onChange={(e) => setVista({ ...vista, texto: e.target.value })}
              placeholder="Pedido, cliente o ciudad"
              aria-label="Buscar pedidos"
              icono={<IconoBuscar />}
              atajo="/"
              claseContenedor="ob-barra-herramientas__busqueda"
            />
            <BotonFiltros {...filtros} />
            <Exportar cuantos={visibles.length} />
            <Boton variante="primario" atajo="N" onClick={() => setCreando(true)}>
              <IconoNuevo />
              Nuevo pedido
            </Boton>
          </>
        }
      />
      <Pila>
        <TiraCifras
          etiqueta="Filtrar por estado"
          activo={estado}
          onActivo={verEstado}
          elementos={[
            {
              id: 'todos',
              etiqueta: 'Todos',
              valor: cifras.total,
              apagado: cifras.total === 0,
              secundario: `${formatearNumero(cifras.unidades)} u`,
            },
            ...TIRA.map((e) => {
              const { n, unidades } = cifras.porEstado[e.id];
              return {
                ...e,
                valor: n,
                apagado: n === 0,
                secundario: e.id === 'anulado' ? 'no suman' : `${formatearNumero(unidades)} u`,
              };
            }),
          ]}
        />
        <TablaDatos
          ref={tabla}
          etiqueta="Pedidos"
          nombrePlural="pedidos"
          filas={visibles}
          total={donde.length}
          columnas={COLUMNAS}
          idFila={idDe}
          sinSuma={(p) => p.estado === 'anulado'}
          ordenInicial={[{ id: 'estado', desc: false }]}
          filtros={filtros}
          aire="var(--esp-2-5)"
          recordar="pedidos"
          pie={false}
          onAbrirFila={abrir}
          onEditar={async ({ id, columna, valor }) => {
            await subir();
            cambiar([id], (p) => {
              if (columna === 'estado') return conEstado(p, valor as EstadoSistema);
              return { ...p, [columna]: columna === 'responsable' ? valor : Number(valor) || 0 };
            });
          }}
          menuFila={(p, fila, columna) => (
            <>
              {columna === 'estado' ? (
                <>
                  {/* El estado ya se filtra en la tira: es lo mismo que tocarla */}
                  <MenuElemento icono={<IconoFiltro />} onSelect={() => verEstado(p.estado)}>
                    Solo {TIRA.find((e) => e.id === p.estado)?.etiqueta.toLowerCase()}
                  </MenuElemento>
                  <MenuSeparador />
                </>
              ) : null}
              <MenuElemento icono={<IconoVer />} meta="Enter" onSelect={() => abrir(p, fila)}>
                Abrir
              </MenuElemento>
              <MenuElemento
                icono={<IconoCopiar />}
                onSelect={() => motor.copiar(p.id).then(() => aviso.exito(`Copiado: ${p.id}`, { duracion: 2000 }))}
              >
                Copiar referencia
              </MenuElemento>
              <MenuSeparador />
              <MenuElemento
                peligro
                icono={<IconoEliminar />}
                onSelect={() =>
                  aviso(`Pedido ${p.id} anulado`, {
                    accion: { texto: 'Deshacer', hacer: pasarA([p.id], 'anulado', fila) },
                  })
                }
              >
                Anular
              </MenuElemento>
            </>
          )}
          lote={(s) => (
            <>
              <Boton variante="fantasma" tamano="sm" onClick={() => enLote('completado', s)}>
                <IconoCheck />
                Completar
              </Boton>
              <Boton variante="fantasma" tamano="sm" onClick={(e) => exportar(e.currentTarget, s.ids.length)}>
                <IconoExportar />
                Exportar
              </Boton>
              <Boton variante="fantasma" tamano="sm" onClick={() => enLote('anulado', s)}>
                <IconoEliminar />
                Anular
              </Boton>
            </>
          )}
        />
      </Pila>
      <DetallePedido
        pedido={pedido}
        origen={origen}
        onCerrar={() => setAbierto(null)}
        onGuardar={(nuevo) => {
          setAbierto(null);
          if (pedido) guardar(pedido, nuevo);
        }}
      />
      <NuevoPedido
        abierto={creando}
        onAbiertoCambio={setCreando}
        cerrarHacia={() => tabla.current?.recibida()}
        onCrear={(datos) => {
          const nuevo = nuevoPedido(datos, pedidos);
          tabla.current?.recibir(() => {
            setPedidos([...pedidos, nuevo]);
            dejarVer(nuevo.id); // se ve aunque no pase el filtro
            setCreando(false);
          });
          aviso.exito(`${nuevo.id} creado`, {
            accion: { texto: 'Deshacer', hacer: () => setPedidos((hay) => hay.filter((p) => p.id !== nuevo.id)) },
          });
        }}
      />
    </Pagina>
  );
}

function Exportar({ cuantos }: { cuantos: number }) {
  const boton = useRef<HTMLButtonElement>(null);
  return (
    <Menu>
      <MenuDisparador asChild>
        <Boton ref={boton} desplegable atajo="E">
          <IconoExportar />
          Exportar
        </Boton>
      </MenuDisparador>
      <MenuContenido align="end">
        <MenuElemento
          icono={<IconoArchivoExcel />}
          onSelect={() => boton.current && exportar(boton.current, cuantos)}
        >
          Excel
        </MenuElemento>
        <MenuElemento icono={<IconoImprimir />} onSelect={() => window.print()}>
          PDF para imprimir
        </MenuElemento>
      </MenuContenido>
    </Menu>
  );
}
