import { useRef, useState } from 'react';
import {
  AreaTexto,
  Boton,
  Campo,
  CampoFecha,
  DialogoCerrar,
  Entrada,
  Estado,
  fechaCorta,
  Formulario,
  formatearNumero,
  type Hito,
  IconoCamion,
  IconoDocumento,
  IconoHistorial,
  LineaTiempo,
  Numero,
  revisar,
  Ventana,
} from '../../obsidiana';
import { conFecha, type Pedido, sumarDias } from '../datos';

/** Por dónde ha pasado el pedido. Lo que falta va sin tono. */
function hitosDe({ estado, fecha, ciudad }: Pedido): Hito[] {
  const lugar = ciudad || 'su ciudad';
  const dia = (iso: string) => fechaCorta(iso);
  const pasos: [string, string][] = [
    ['Pedido confirmado', dia(sumarDias(fecha, -21))],
    ['En fabricación', `Desde el ${Number(sumarDias(fecha, -15).slice(8))} ${dia(sumarDias(fecha, -15)).slice(3, 6)}`],
    [`Sale para ${lugar}`, dia(sumarDias(fecha, -2))],
    [`Entrega en ${lugar}`, dia(fecha)],
  ];
  if (estado === 'anulado') {
    return [
      { titulo: pasos[0]?.[0], meta: pasos[0]?.[1], tono: 'verde' },
      { titulo: 'Pedido anulado', meta: 'No se fabricó', tono: 'rojo' },
    ];
  }
  const va = { pendiente: 0, 'en-proceso': 1, 'en-curso': 2, vencido: 2, completado: 4 }[estado];
  const tarde = estado === 'vencido';
  return pasos.map(([titulo, meta], i) => ({
    titulo,
    meta: tarde && i === 3 ? `Era para el ${meta}` : meta,
    tono: i < va ? 'verde' : i === va ? (tarde ? 'ambar' : 'vivo') : tarde && i === 3 ? 'rojo' : undefined,
    vivo: i === va && !tarde,
    previsto: i > va && !(tarde && i === 3),
  }));
}

/** La ventana de un pedido. La abre también el Panel, que la trae cuando hace falta. */
export function DetallePedido({
  pedido,
  origen,
  onCerrar,
  onGuardar,
}: {
  pedido: Pedido | null;
  origen: Element | null;
  onCerrar: () => void;
  onGuardar: (p: Pedido) => void;
}) {
  // El último abierto sigue a la vista mientras la ventana se va
  const [ultimo, setUltimo] = useState(pedido);
  const [borrador, setBorrador] = useState(pedido);
  const forma = useRef<HTMLFormElement>(null);
  if (pedido && pedido !== ultimo) {
    setUltimo(pedido);
    setBorrador(pedido);
  }
  if (!ultimo || !borrador) return null;
  const cambiar = (parte: Partial<Pedido>) => setBorrador({ ...borrador, ...parte });
  const guardar = () => {
    if (!revisar(forma.current)) return;
    onGuardar({ ...borrador, cliente: borrador.cliente.trim() });
  };
  return (
    <Ventana
      abierta={pedido !== null}
      onAbiertaCambio={(si) => !si && onCerrar()}
      origen={origen}
      sucia={JSON.stringify(borrador) !== JSON.stringify(ultimo)}
      antetitulo={
        <>
          <span className="ob-codigo">{ultimo.id}</span>
          <Estado estado={ultimo.estado} />
        </>
      }
      titulo={[ultimo.cliente, ultimo.producto.toLowerCase().replace('led', 'LED')].filter(Boolean).join(', ')}
      resumen={[
        { etiqueta: 'Cantidad', valor: `${formatearNumero(ultimo.cantidad)} unidades` },
        { etiqueta: 'Valor', valor: ultimo.valor ? `USD ${formatearNumero(ultimo.valor)}` : '—' },
        { etiqueta: 'Entrega', valor: fechaCorta(ultimo.entrega) },
      ]}
      pestanas={[
        {
          id: 'general',
          etiqueta: 'General',
          icono: <IconoDocumento />,
          contenido: (
            <Formulario
              ref={forma}
              columnas={2}
              onSubmit={(e) => {
                e.preventDefault();
                guardar();
              }}
            >
              <Campo etiqueta="Cliente" siFalla="Escribe para quién es" ancho>
                <Entrada required value={borrador.cliente} onChange={(e) => cambiar({ cliente: e.target.value })} />
              </Campo>
              <Campo etiqueta="Producto">
                <Entrada value={borrador.producto} onChange={(e) => cambiar({ producto: e.target.value })} />
              </Campo>
              <Campo etiqueta="Cantidad" siFalla="Pon al menos una unidad">
                <Numero
                  required
                  valor={borrador.cantidad || null}
                  onCambio={(n) => cambiar({ cantidad: n ?? 0 })}
                  min={1}
                />
              </Campo>
              <Campo etiqueta="Entrega" siFalla="Ponle una fecha de entrega">
                <CampoFecha
                  requerido
                  valor={borrador.fecha}
                  onCambio={(fecha) => fecha && setBorrador(conFecha(borrador, fecha))}
                />
              </Campo>
              <Campo etiqueta="Ciudad">
                <Entrada value={borrador.ciudad} onChange={(e) => cambiar({ ciudad: e.target.value })} />
              </Campo>
              <Campo etiqueta="Nota para bodega" ancho>
                <AreaTexto
                  rows={3}
                  value={borrador.nota ?? ''}
                  onChange={(e) => cambiar({ nota: e.target.value || undefined })}
                />
              </Campo>
              {/* Con esto, Enter en un campo también guarda */}
              <button type="submit" hidden />
            </Formulario>
          ),
        },
        {
          id: 'entrega',
          etiqueta: 'Entrega',
          icono: <IconoCamion />,
          contenido: <LineaTiempo hitos={hitosDe(ultimo)} />,
        },
        {
          id: 'actividad',
          etiqueta: 'Actividad',
          icono: <IconoHistorial />,
          contenido: (
            <LineaTiempo
              hitos={[
                {
                  titulo: `${ultimo.responsable || 'Ana Navarro'} confirmó la fecha`,
                  meta: fechaCorta(sumarDias(ultimo.fecha, -20)),
                  tono: 'acento',
                },
                { titulo: 'Pedido creado', meta: fechaCorta(sumarDias(ultimo.fecha, -21)), tono: 'verde' },
              ]}
            />
          ),
        },
      ]}
      pie={
        <>
          <DialogoCerrar asChild>
            <Boton>Cancelar</Boton>
          </DialogoCerrar>
          <Boton variante="primario" onClick={guardar}>
            Guardar cambios
          </Boton>
        </>
      }
    />
  );
}
