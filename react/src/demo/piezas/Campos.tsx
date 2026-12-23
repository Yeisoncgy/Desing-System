import { useRef, useState } from 'react';
import {
  AreaTexto,
  aviso,
  Boton,
  Campo,
  CampoFecha,
  coincideBusqueda,
  Deslizador,
  Entrada,
  EntradaNumero,
  Etiquetas,
  Formulario,
  formatearDecimal,
  formatearMoneda,
  IconoBuscar,
  Numero,
  Pin,
  Selector,
  useAccion,
  ZonaArchivo,
} from '../../obsidiana';
import { PEDIDOS, PERSONAS } from '../datos';
import { espera } from '../exportar';
import { Muestra } from './Muestra';

export function Campos() {
  return (
    <>
      <FormularioDePedido />
      <div className="flex min-w-0 flex-col gap-4 @4xl:col-span-5">
        <Busqueda />
        <CodigoDeEntrega />
        <Archivos />
      </div>
    </>
  );
}

function FormularioDePedido() {
  const [valor, setValor] = useState<number | null>(12480);
  const [cajas, setCajas] = useState<number | null>(24);
  const [entrega, setEntrega] = useState<string | null>('2026-12-23');
  const [anticipo, setAnticipo] = useState(30);
  const [responsable, setResponsable] = useState<string>('');
  const [etiquetas, setEtiquetas] = useState(['frágil', 'urgente']);
  const [guardado, setGuardado] = useState(false);
  const [estado, guardar] = useAccion(async () => {
    await espera(1000);
    setGuardado(true);
  });
  const correo = useRef<HTMLInputElement>(null);
  const ahora = ((valor ?? 0) * anticipo) / 100;
  return (
    <Muestra
      titulo="Un formulario"
      nota="PE-26014"
      codigo="Campos/FormularioDePedido"
      columnas={7}
      alVerse={() => correo.current?.dispatchEvent(new Event('invalid'))}
    >
      <Formulario
        columnas={2}
        className="flex-1 content-between"
        // Llega aquí cuando todo cumple; si no, el foco ya va para el primero que falta
        onSubmit={(e) => {
          e.preventDefault();
          void guardar();
        }}
      >
        <Campo etiqueta="Cliente" siFalla="Escribe para quién es">
          <Entrada defaultValue="Altamira" required />
        </Campo>
        <Campo etiqueta="Valor" ayuda="Hace cuentas: 12.480 + 19 %">
          <EntradaNumero valor={valor} onCambio={setValor} prefijo="USD" cuentas />
        </Campo>
        <Campo etiqueta="Cajas" ayuda={cajas ? `${formatearDecimal(412 / cajas, 1)} unidades en cada una` : 'Faltan las cajas'}>
          <Numero valor={cajas} onCambio={setCajas} min={0} max={240} />
        </Campo>
        <Campo etiqueta="Entrega" ayuda="También «mañana» o «28 dic»">
          <CampoFecha valor={entrega} onCambio={setEntrega} />
        </Campo>
        <Campo
          etiqueta="Correo"
          ayuda="Ahí llegan los avisos de la entrega"
          siFalla="Falta la terminación, por ejemplo .com"
        >
          <Entrada
            ref={correo}
            type="email"
            required
            pattern=".+@.+\..{2,}"
            defaultValue="compras@altamira"
          />
        </Campo>
        <Campo
          etiqueta="Anticipo"
          ayuda={`${formatearMoneda(ahora)} ahora y ${formatearMoneda((valor ?? 0) - ahora)} al entregar`}
        >
          <Deslizador valor={anticipo} onCambio={setAnticipo} sufijo=" %" />
        </Campo>
        <Campo etiqueta="Responsable" siFalla="Elige quién lo lleva">
          <Selector
            requerido
            valor={responsable}
            onCambio={setResponsable}
            opciones={PERSONAS.map((x) => ({ valor: x, etiqueta: x }))}
            marcador="Elegir"
          />
        </Campo>
        <Campo etiqueta="Etiquetas">
          <Etiquetas
            valores={etiquetas}
            onCambio={setEtiquetas}
            sugerencias={['por la mañana', 'con seguro', 'empaque sin marca']}
          />
        </Campo>
        <Campo etiqueta="Nota para bodega" marca="Opcional" ancho>
          <AreaTexto rows={2} defaultValue="Entregar por la portería de la calle 80." />
        </Campo>
        <div className="ob-formulario__ancho flex items-center justify-between gap-3">
          <span className="text-etiqueta text-texto-3">
            {guardado ? 'Guardado ahora mismo' : 'Sin guardar'}
          </span>
          <Boton
            type="submit"
            variante="primario"
            estado={estado}
            textoCargando="Guardando"
            textoListo="Guardado"
          >
            Guardar pedido
          </Boton>
        </div>
      </Formulario>
    </Muestra>
  );
}

function Busqueda() {
  const [texto, setTexto] = useState('');
  const hallados = PEDIDOS.filter((p) => coincideBusqueda(`${p.id} ${p.cliente} ${p.ciudad}`, texto));
  return (
    <Muestra titulo="Buscar" codigo="Campos/Busqueda">
      <Campo etiqueta="Buscar pedido" ayuda={`${hallados.length} de ${PEDIDOS.length} pedidos`}>
        <Entrada
          type="search"
          atajo="/"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Pedido, cliente o ciudad"
          icono={<IconoBuscar tamano={16} />}
        />
      </Campo>
    </Muestra>
  );
}

function CodigoDeEntrega() {
  const [estado, setEstado] = useState<'error' | 'listo'>();
  const comprobar = (codigo: string) => {
    const bueno = codigo === '123456';
    setEstado(bueno ? 'listo' : 'error');
    if (bueno) aviso.exito('Código correcto', { descripcion: 'Altamira recibió las 24 cajas.' });
  };
  return (
    <Muestra titulo="Confirmar la entrega" codigo="Campos/CodigoDeEntrega">
      <Campo
        etiqueta="Código"
        ayuda={estado === 'error' ? 'No coincide. En esta muestra es 123456' : 'Lo tiene quien recibe. Prueba 123456'}
      >
        <Pin onCambio={() => setEstado(undefined)} onCompleto={comprobar} estado={estado} />
      </Campo>
    </Muestra>
  );
}

function Archivos() {
  const [archivos, setArchivos] = useState<File[]>([]);
  return (
    <Muestra titulo="Archivos" codigo="Campos/Archivos">
      <ZonaArchivo
        archivos={archivos}
        onArchivos={setArchivos}
        acepta=".pdf,.xlsx,.csv"
        multiple
        titulo="Factura y lista de empaque"
        ayuda="PDF, Excel o CSV, hasta 20 MB"
      />
    </Muestra>
  );
}
