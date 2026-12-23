import { useRef, useState } from 'react';
import {
  Boton,
  Calendario,
  Campo,
  CampoPeriodo,
  deslizar,
  Dialogo,
  DialogoContenido,
  DialogoCuerpo,
  DialogoEncabezado,
  ElementoLista,
  fechaCorta,
  Grafica,
  Lista,
  NumeroVivo,
  type Periodo,
} from '../../obsidiana';
import { diasEntre, HOY, PEDIDOS, type Pedido, sumarDias } from '../datos';
import { Muestra } from './Muestra';

export function Fechas() {
  return (
    <>
      <UnPeriodo />
      <Reprogramar />
    </>
  );
}

function UnPeriodo() {
  const [periodo, setPeriodo] = useState<Periodo | null>({ desde: '2026-12-01', hasta: HOY });
  const { desde, hasta } = periodo ?? { desde: '2026-12-01', hasta: '2026-12-31' };
  // Un punto por día, o por semana si el periodo es largo
  const paso = diasEntre(desde, hasta) > 31 ? 7 : 1;
  const cortes = Array.from({ length: Math.floor(diasEntre(desde, hasta) / paso) + 1 }, (_, i) =>
    sumarDias(desde, i * paso),
  );
  const unidades = cortes.map((dia) =>
    PEDIDOS.filter((p) => p.entrega && p.entrega >= dia && p.entrega < sumarDias(dia, paso)).reduce(
      (suma, p) => suma + p.cantidad,
      0,
    ),
  );
  return (
    <Muestra titulo="Un periodo" codigo="Fechas/UnPeriodo" columnas={7}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Campo etiqueta="Periodo" className="w-64">
          <CampoPeriodo valor={periodo} onCambio={setPeriodo} marcador="Todo diciembre" />
        </Campo>
        <p className="flex items-baseline gap-2">
          <NumeroVivo className="ob-t-cifra" valor={unidades.reduce((a, b) => a + b, 0)} />
          <span className="text-texto-3">unidades en esos días</span>
        </p>
      </div>
      <Grafica
        tipo="barras"
        alto="sm"
        etiqueta="Unidades por día en el periodo elegido"
        datos={{ nombre: 'Unidades', etiquetas: cortes.map((d) => fechaCorta(d, true)), valores: unidades }}
      />
    </Muestra>
  );
}

/** Los que no tienen fecha, de últimos. */
const porEntrega = (a: Pedido, b: Pedido) => (a.entrega ?? 'z').localeCompare(b.entrega ?? 'z');
const PROXIMAS = PEDIDOS.filter((p) => p.entrega && p.entrega > HOY)
  .sort(porEntrega)
  .slice(0, 5);

function Reprogramar() {
  const [filas, setFilas] = useState<readonly Pedido[]>(PROXIMAS);
  const [cual, setCual] = useState(PROXIMAS[0]);
  const [abierto, setAbierto] = useState(false);
  const lista = useRef<HTMLUListElement>(null);
  const pasarA = (entrega: string | null) =>
    // La ventana vuelve a su botón, que ya va camino de su nuevo puesto
    deslizar(lista.current?.children, () => {
      setFilas(filas.map((p) => (p === cual ? { ...p, entrega } : p)).sort(porEntrega));
      setAbierto(false);
    });
  return (
    <Muestra
      titulo="Cambiar una fecha"
      nota="La lista se vuelve a ordenar"
      codigo="Fechas/Reprogramar"
      columnas={5}
    >
      <Lista ref={lista} aspecto="lineas">
        {filas.map((p) => (
          <ElementoLista
            key={p.id}
            titulo={p.cliente}
            subtitulo={`${p.id} · ${p.producto}`}
            fin={
              <Boton
                tamano="sm"
                aria-label={`Cambiar la entrega de ${p.id}`}
                onClick={() => {
                  setCual(p);
                  setAbierto(true);
                }}
              >
                {p.entrega ? fechaCorta(p.entrega, true) : 'Poner fecha'}
              </Boton>
            }
          />
        ))}
      </Lista>
      <Dialogo open={abierto} onOpenChange={setAbierto}>
        <DialogoContenido className="w-fit">
          <DialogoEncabezado
            titulo={`Entrega de ${cual?.id}`}
            descripcion={`${cual?.cliente}, ${cual?.ciudad}`}
          />
          <DialogoCuerpo>
            <Calendario
              focoInicial
              valor={cual?.entrega ?? null}
              onCambio={pasarA}
              min={HOY}
              aria-label="Día de entrega"
            />
          </DialogoCuerpo>
        </DialogoContenido>
      </Dialogo>
    </Muestra>
  );
}
