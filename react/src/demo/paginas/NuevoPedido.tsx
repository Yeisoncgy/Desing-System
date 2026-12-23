import { useId, useState } from 'react';
import {
  Boton,
  Campo,
  CampoFecha,
  Combobox,
  Dialogo,
  DialogoCerrar,
  DialogoContenido,
  DialogoCuerpo,
  DialogoEncabezado,
  DialogoPie,
  EntradaNumero,
  Formulario,
  Numero,
  Selector,
} from '../../obsidiana';
import { CLIENTES, type nuevoPedido, PERSONAS, PRODUCTOS } from '../datos';

type Datos = Parameters<typeof nuevoPedido>[0];

/** Crear un pedido. Al crearlo, la ventana se convierte en su fila: es lo que hace `cerrarHacia`. */
export function NuevoPedido({
  abierto,
  onAbiertoCambio,
  cerrarHacia,
  onCrear,
}: {
  abierto: boolean;
  onAbiertoCambio: (si: boolean) => void;
  cerrarHacia: () => Element | null | undefined;
  onCrear: (datos: Datos) => void;
}) {
  const forma = useId();
  return (
    <Dialogo open={abierto} onOpenChange={onAbiertoCambio}>
      <DialogoContenido sinCerrar cerrarHacia={cerrarHacia}>
        <DialogoEncabezado
          titulo="Nuevo pedido"
          descripcion="Lo demás se llena después, en la tabla o abriendo el pedido."
        />
        <DialogoCuerpo>
          <Datos id={forma} onCrear={onCrear} />
        </DialogoCuerpo>
        <DialogoPie>
          <DialogoCerrar asChild>
            <Boton>Cancelar</Boton>
          </DialogoCerrar>
          <Boton variante="primario" type="submit" form={forma}>
            Crear pedido
          </Boton>
        </DialogoPie>
      </DialogoContenido>
    </Dialogo>
  );
}

/** Vive dentro del diálogo: cada vez que se abre empieza en blanco. */
function Datos({ id, onCrear }: { id: string; onCrear: (datos: Datos) => void }) {
  const [cliente, setCliente] = useState<string | null>(null);
  const [producto, setProducto] = useState('');
  const [cantidad, setCantidad] = useState<number | null>(100);
  const [valor, setValor] = useState<number | null>(null);
  const [fecha, setFecha] = useState<string | null>('2027-01-15');
  const [responsable, setResponsable] = useState('');
  return (
    <Formulario
      columnas={2}
      id={id}
      // Llega cuando todo cumple: lo que falta ya lo dijo cada campo
      onSubmit={(e) => {
        e.preventDefault();
        if (!cliente || !fecha) return;
        onCrear({ cliente, producto, cantidad: cantidad ?? 0, valor: valor ?? 0, fecha, responsable });
      }}
    >
      <Campo etiqueta="Cliente" siFalla="Elige para quién es">
        <Combobox
          requerido
          valor={cliente}
          onCambio={setCliente}
          marcador="Elegir cliente"
          opciones={CLIENTES.map((c) => ({ valor: c, etiqueta: c }))}
        />
      </Campo>
      <Campo etiqueta="Producto">
        <Selector
          valor={producto}
          onCambio={setProducto}
          marcador="Elegir producto"
          opciones={PRODUCTOS.map((p) => ({ valor: p, etiqueta: p }))}
        />
      </Campo>
      <Campo etiqueta="Cantidad">
        <Numero valor={cantidad} onCambio={setCantidad} min={1} paso={10} />
      </Campo>
      <Campo etiqueta="Valor USD">
        <EntradaNumero cuentas cifras={false} valor={valor} onCambio={setValor} placeholder="100 x 32,5" />
      </Campo>
      <Campo etiqueta="Entrega" siFalla="Ponle una fecha de entrega">
        <CampoFecha requerido valor={fecha} onCambio={setFecha} />
      </Campo>
      <Campo etiqueta="Responsable">
        <Selector
          valor={responsable}
          onCambio={setResponsable}
          marcador="Sin responsable"
          opciones={PERSONAS.map((p) => ({ valor: p, etiqueta: p }))}
        />
      </Campo>
    </Formulario>
  );
}
