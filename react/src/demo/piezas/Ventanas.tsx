import { type FormEvent, useRef, useState } from 'react';
import {
  Acciones,
  AreaTexto,
  Avatar,
  aviso,
  Boton,
  Cajon,
  CajonContenido,
  CajonDisparador,
  Campo,
  Descripcion,
  deslizar,
  Dialogo,
  DialogoAlerta,
  DialogoCerrar,
  DialogoContenido,
  DialogoCuerpo,
  DialogoDisparador,
  DialogoEncabezado,
  DialogoPie,
  ElementoLista,
  Entrada,
  EntradaNumero,
  Estado,
  EstadoVacio,
  type EstadoSistema,
  Formulario,
  type Hito,
  IconoAdjunto,
  IconoComentario,
  IconoDocumento,
  LineaTiempo,
  Lista,
  motor,
  Ventana,
} from '../../obsidiana';
import { tonoDe } from '../datos';
import { Muestra } from './Muestra';

export function Ventanas() {
  return (
    <>
      <LoQueSeCrea />
      <DesdeUnPedido />
    </>
  );
}

const NOTAS = [
  { id: 4, texto: 'Llegaron 120 de 412 unidades', quien: 'Carla Ríos', cuando: 'ayer, 16:05' },
  { id: 3, texto: 'El cliente pidió empaque sin marca', quien: 'Bruno Salas', cuando: '18 dic' },
  { id: 2, texto: 'El camión sale a las 6 de la mañana', quien: 'Diego Mora', cuando: '17 dic' },
  { id: 1, texto: 'Aprobado el presupuesto', quien: 'Ana Navarro', cuando: '2 nov' },
];

function LoQueSeCrea() {
  const [notas, setNotas] = useState(NOTAS);
  const [abierto, setAbierto] = useState(false);
  const lista = useRef<HTMLUListElement>(null);
  const publicar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const texto = String(new FormData(e.currentTarget).get('texto'));
    const id = (notas[0]?.id ?? 0) + 1;
    // Las que ya estaban le abren campo a la nueva, y la ventana se vuelve ella
    deslizar(lista.current?.children, () => {
      setNotas([{ id, texto, quien: 'Ana Navarro', cuando: 'ahora' }, ...notas].slice(0, 5));
      setAbierto(false);
    });
    motor.anunciar('Nota publicada');
  };
  return (
    <Muestra titulo="Lo que se crea" codigo="Ventanas/LoQueSeCrea">
      <div className="flex items-center justify-between gap-3">
        <p className="text-texto-2">Publica una nota y mira dónde cae</p>
        <Dialogo open={abierto} onOpenChange={setAbierto}>
          <DialogoDisparador asChild>
            <Boton>
              <IconoComentario />
              Nueva nota
            </Boton>
          </DialogoDisparador>
          <DialogoContenido cerrarHacia={() => lista.current?.firstElementChild}>
            <DialogoEncabezado titulo="Nueva nota" descripcion="La verán todas las personas del pedido." />
            <DialogoCuerpo>
              <Formulario id="nueva-nota" onSubmit={publicar}>
                <Campo etiqueta="Nota" siFalla="Escribe la nota antes de publicarla">
                  <AreaTexto name="texto" rows={3} required />
                </Campo>
              </Formulario>
            </DialogoCuerpo>
            <DialogoPie>
              <DialogoCerrar asChild>
                <Boton>Cancelar</Boton>
              </DialogoCerrar>
              <Boton type="submit" form="nueva-nota" variante="primario">
                Publicar nota
              </Boton>
            </DialogoPie>
          </DialogoContenido>
        </Dialogo>
      </div>
      <Lista ref={lista} aspecto="lineas">
        {notas.map((n) => (
          <ElementoLista
            key={n.id}
            icono={<Avatar nombre={n.quien} tono={tonoDe(n.quien)} tamano="sm" />}
            titulo={n.texto}
            subtitulo={`${n.quien} · ${n.cuando}`}
            actual={n === notas[0] && n.cuando === 'ahora'}
          />
        ))}
      </Lista>
    </Muestra>
  );
}

const ACTIVIDAD: readonly Hito[] = [
  { titulo: 'Sale de bodega', meta: 'Mañana, 6:00', previsto: true },
  { titulo: 'En fabricación', meta: 'Desde el 18 dic', vivo: true },
  { titulo: 'Diego aprobó la cotización', meta: '17 dic, 16:20', tono: 'verde' },
  { titulo: '6 cambios automáticos', plegado: true },
  { titulo: 'Ana creó el pedido', meta: '15 dic, 9:04' },
];

function DesdeUnPedido() {
  const [estado, setEstado] = useState<EstadoSistema>('en-curso');
  const [abierta, setAbierta] = useState(false);
  const [anular, setAnular] = useState(false);
  const [cantidad, setCantidad] = useState<number | null>(412);
  const activo = estado !== 'anulado';
  return (
    <Muestra titulo="Ventanas" codigo="Ventanas/DesdeUnPedido">
      <Descripcion
        filas
        className="-my-2.5"
        datos={[
          { nombre: 'Pedido', valor: 'PE-26014', tipo: 'codigo' },
          { nombre: 'Estado', valor: <Estado estado={estado} vivo={activo} /> },
          { nombre: 'Cantidad', valor: `${cantidad ?? 0} paneles acústicos` },
          { nombre: 'Valor', valor: 'USD 12.480', tipo: 'cifras' },
          { nombre: 'Entrega', valor: '23 dic 2026' },
        ]}
      />
      <Acciones className="mt-auto">
        <Boton onClick={() => setAbierta(true)}>Abrir el pedido</Boton>
        <Cajon>
          <CajonDisparador asChild>
            <Boton>Actividad</Boton>
          </CajonDisparador>
          <CajonContenido titulo="Actividad" descripcion="Lo que ha pasado con el PE-26014">
            <LineaTiempo hitos={ACTIVIDAD} />
          </CajonContenido>
        </Cajon>
        <Boton
          variante={activo ? 'destructivo-suave' : 'secundario'}
          onClick={() => (activo ? setAnular(true) : setEstado('en-curso'))}
        >
          {activo ? 'Anular pedido' : 'Reactivar pedido'}
        </Boton>
      </Acciones>

      <Ventana
        abierta={abierta}
        onAbiertaCambio={setAbierta}
        antetitulo={
          <>
            <span className="ob-codigo">PE-26014</span>
            <Estado estado={estado} vivo={activo} />
          </>
        }
        titulo="Altamira"
        resumen={[
          { etiqueta: 'Valor', valor: 'USD 12.480' },
          { etiqueta: 'Entrega', valor: '23 dic 2026' },
        ]}
        pestanas={[
          {
            id: 'general',
            etiqueta: 'General',
            icono: <IconoDocumento />,
            contenido: (
              <Formulario columnas={2}>
                <Campo etiqueta="Cliente" ancho>
                  <Entrada defaultValue="Altamira" />
                </Campo>
                <Campo etiqueta="Producto">
                  <Entrada defaultValue="Paneles acústicos" />
                </Campo>
                <Campo etiqueta="Cantidad">
                  <EntradaNumero valor={cantidad} onCambio={setCantidad} unidad="u" cuentas />
                </Campo>
                <Campo etiqueta="Orden de compra">
                  <Entrada codigo defaultValue="OC-7731" />
                </Campo>
                <Campo etiqueta="Responsable">
                  <Entrada defaultValue="Ana Navarro" />
                </Campo>
                <Campo etiqueta="Nota para bodega" ancho>
                  <AreaTexto rows={3} defaultValue="Entregar por la portería de la calle 80." />
                </Campo>
              </Formulario>
            ),
          },
          {
            id: 'adjuntos',
            etiqueta: 'Adjuntos',
            icono: <IconoAdjunto />,
            cuenta: '0/3',
            contenido: (
              <EstadoVacio
                compacto
                dibujo="sin-documentos"
                titulo="Faltan tres documentos"
                descripcion="La factura, la lista de empaque y el certificado de origen."
              />
            ),
          },
        ]}
        pie={
          <Boton variante="primario" onClick={() => setAbierta(false)}>
            Listo
          </Boton>
        }
      />
      <DialogoAlerta
        abierto={anular}
        onAbiertoCambio={setAnular}
        peligro
        titulo="¿Anular el pedido PE-26014?"
        descripcion="Altamira recibirá un aviso. Se puede reactivar durante 30 días."
        textoConfirmar="Anular pedido"
        textoCancelar="Dejarlo como está"
        onConfirmar={() => {
          setEstado('anulado');
          aviso('PE-26014 anulado', {
            accion: { texto: 'Deshacer', hacer: () => setEstado('en-curso') },
          });
        }}
      />
    </Muestra>
  );
}
