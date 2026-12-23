import './Panel.css';

import { useMemo, useState } from 'react';
import {
  Boton,
  BotonIcono,
  CampoPeriodo,
  Cifra,
  CuerpoTarjeta,
  Delta,
  EncabezadoPagina,
  EncabezadoTarjeta,
  finMes,
  Grafica,
  GrupoCifras,
  IconoChevronDerecha,
  IconoChevronIzquierda,
  IconoExportar,
  inicioMes,
  Leyenda,
  Pagina,
  Pila,
  Pista,
  plural,
  sumarMeses,
  Tarjeta,
  VerTabla,
} from '../../obsidiana';
import { aparte } from '../aparte';
import {
  ESTE_MES,
  useGuardarPedido,
  useHistoria,
  usePedidos,
  usePeriodo,
  useResueltos,
} from '../compartido';
import { type Cosa, cosasDe, cuentasDe, PRIMER_DIA, ULTIMO_DIA } from '../cuentas';
import type { resumen } from '../datos';
import { exportar } from '../exportar';
import { dejarSalida, navegar } from '../ruta';
import { HayQueMirar } from './HayQueMirar';

/*
 * Panel: la cifra que manda va primero y ocupa el doble. Debajo, cómo va el trabajo y lo que hay que mirar
 * hoy. Todo sale de los pedidos (demo/cuentas.ts): al cambiar de mes, o al resolver algo de la lista, cada
 * pieza recibe sus datos nuevos y viaja de lo que decía a lo que dice. Ninguna se vuelve a montar.
 */

// La ventana vive con Pedidos y es de las piezas más pesadas: no baja con la primera pantalla
const DetallePedido = aparte(() => import('./DetallePedido').then((m) => m.DetallePedido));

/* --- Lo que dice la línea de abajo de una cifra --- */
const cambio = (valor: number, contra: string) => (
  <>
    <Delta valor={valor} /> {contra}
  </>
);
function cuantosVencidos({ total, abiertos, porEstado }: ReturnType<typeof resumen>) {
  const { n } = porEstado.vencido;
  if (n) {
    return (
      <span>
        <Delta valor={n} bueno="baja" signo={false} /> {n === 1 ? 'vencido' : 'vencidos'}
      </span>
    );
  }
  if (abiertos) return 'Ninguno vencido';
  return total ? 'Todo entregado' : 'Sin pedidos';
}

/** De qué color se ve una barra, esté de pie en la gráfica o acostada en la tabla. */
function colorDe(barra: Element) {
  const { fill, backgroundColor } = getComputedStyle(barra);
  return barra instanceof SVGElement ? fill : backgroundColor;
}

export function Panel() {
  const [pedidos, setPedidos] = usePedidos();
  const guardar = useGuardarPedido();
  const [historia] = useHistoria();
  const [resueltos, setResueltos] = useResueltos();
  const [periodo, setPeriodo] = usePeriodo();
  const [abierto, setAbierto] = useState<string | null>(null);
  const [origen, setOrigen] = useState<Element | null>(null);

  const c = useMemo(() => cuentasDe(historia, pedidos, periodo), [historia, pedidos, periodo]);
  const cosas = useMemo(() => cosasDe(pedidos), [pedidos]);

  const irAlMes = (cuantos: number) => {
    const desde = sumarMeses(inicioMes(periodo.desde), cuantos);
    setPeriodo({ desde, hasta: finMes(desde) });
  };
  const abrir = (cosa: Cosa, fila: Element) => {
    if (cosa.id === 'hoy') return navegar('/despachos');
    setOrigen(fila);
    setAbierto(cosa.pedidos[0]?.id ?? null);
  };
  const resolver = (cosa: Cosa) => {
    const antes = new Map(cosa.pedidos.map((p) => [p.id, p]));
    setPedidos((todos) => todos.map((p) => (antes.has(p.id) ? { ...p, ...cosa.cambia } : p)));
    setResueltos((n) => n + 1);
    return () => {
      setPedidos((todos) => todos.map((p) => antes.get(p.id) ?? p));
      setResueltos((n) => n - 1);
    };
  };

  return (
    <Pagina>
      <EncabezadoPagina
        titulo="Panel"
        contexto="Martes 22 de diciembre · corte de las 8:00"
        acciones={
          <>
            <div className="panel__periodo">
              <Pista contenido="Mes anterior">
                <BotonIcono etiqueta="Mes anterior" disabled={periodo.desde <= PRIMER_DIA} onClick={() => irAlMes(-1)}>
                  <IconoChevronIzquierda />
                </BotonIcono>
              </Pista>
              {/* «Borrar» vuelve a este mes */}
              <CampoPeriodo aria-label="Periodo" valor={periodo} onCambio={(p) => setPeriodo(p ?? ESTE_MES)} />
              <Pista contenido="Mes siguiente">
                <BotonIcono etiqueta="Mes siguiente" disabled={periodo.hasta >= ULTIMO_DIA} onClick={() => irAlMes(1)}>
                  <IconoChevronDerecha />
                </BotonIcono>
              </Pista>
            </div>
            <Boton atajo="E" onClick={(e) => exportar(e.currentTarget, pedidos.length)}>
              <IconoExportar />
              Exportar
            </Boton>
          </>
        }
      />
      <Pila>
        <GrupoCifras etiqueta="Resumen del periodo">
          <Cifra
            manda
            etiqueta={c.titulo}
            valor={c.ahora.entregadas}
            unidad="unidades"
            grafica={<Grafica tipo="sparkline" etiqueta="Lo entregado, sumando día a día" datos={c.linea} />}
            contexto={
              !c.empezo ? 'Todavía no empieza' : c.hayAntes ? cambio(c.cambio, c.contra) : 'Sin datos de antes'
            }
          />
          <Cifra
            etiqueta="Pedidos abiertos"
            valor={c.ahora.abiertos}
            recordar={`panel.abiertos.${periodo.desde}.${periodo.hasta}`}
            bueno="baja"
            contexto={cuantosVencidos(c.ahora)}
          />
          <Cifra
            etiqueta="Por cobrar"
            prefijo="USD"
            valor={c.ahora.porCobrar.valor}
            contexto={
              c.ahora.porCobrar.clientes
                ? plural(c.ahora.porCobrar.clientes, 'cliente', 'clientes')
                : 'Todo cobrado'
            }
          />
          <Cifra
            etiqueta="A tiempo"
            valor={c.ahora.total ? c.ahora.aTiempo : null}
            unidad="%"
            contexto={
              !c.hayAntes ? 'Sin datos de antes' : c.puntos ? cambio(c.puntos, c.contraTodo) : c.igual
            }
          />
        </GrupoCifras>

        <div className="panel">
          <Tarjeta className="panel__semanas" aria-label="Entregas por semana">
            <EncabezadoTarjeta titulo="Entregas por semana" acciones={<VerTabla de="semanas" soloIcono />}>
              <Leyenda id="semanas-leyenda" />
            </EncabezadoTarjeta>
            <CuerpoTarjeta>
              <Grafica
                id="semanas"
                tipo="barras"
                alto={false}
                etiqueta="Entregas por semana y por medio de transporte"
                leyenda="semanas-leyenda"
                datos={c.semanas}
                llevaTexto="Ver sus pedidos"
                lleva={(dato) => `/pedidos?semana=${dato.etiqueta}`}
                // La barra se queda en el aire mientras cambia la pantalla, y Pedidos la recoge
                alTocar={({ elemento }) =>
                  dejarSalida({ rect: elemento.getBoundingClientRect(), color: colorDe(elemento) })
                }
              />
            </CuerpoTarjeta>
          </Tarjeta>
          <HayQueMirar cosas={cosas} resueltos={resueltos} onAbrir={abrir} onResolver={resolver} />
          <Tarjeta className="panel__calor" aria-label="Cuándo se junta el trabajo">
            <EncabezadoTarjeta titulo="Cuándo se junta el trabajo" meta={c.pico} />
            <CuerpoTarjeta>
              <Grafica tipo="calor" etiqueta="Unidades por entregar cada día" datos={c.calor} />
            </CuerpoTarjeta>
          </Tarjeta>
          <Tarjeta aria-label="Meta por ciudad">
            <EncabezadoTarjeta titulo="Meta por ciudad" meta="Frente a un mes normal" />
            <CuerpoTarjeta>
              <Grafica tipo="meta" etiqueta="Pedidos de cada ciudad frente a su meta" datos={c.meta} />
            </CuerpoTarjeta>
          </Tarjeta>
        </div>
      </Pila>
      {origen ? (
        <DetallePedido
          pedido={pedidos.find((p) => p.id === abierto) ?? null}
          origen={origen}
          onCerrar={() => setAbierto(null)}
          onGuardar={(p) => {
            const antes = pedidos.find((x) => x.id === p.id);
            setAbierto(null);
            if (antes) guardar(antes, p);
          }}
        />
      ) : null}
    </Pagina>
  );
}
