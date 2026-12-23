import { Dialog, Tabs } from 'radix-ui';
import { type ReactNode, useState } from 'react';
import { IconoCerrar } from '../iconos';
import { cn } from '../lib/cn';
import { useControlado } from '../lib/controlado';
import { useIndicador } from '../lib/indicador';
import type { LoCreado, OrigenCapa } from '../lib/nacer';
import { PANTALLA_CELULAR, useMedia } from '../lib/pantalla';
import { BotonIcono } from './boton';
import { Capa, CapaModal } from './capa';
import { DialogoAlerta } from './dialogo-alerta';
import { useCambioDePestana } from './pestanas';
import { Tecla } from './tecla';

/*
 * Ventana de detalle: algo entero, con sus pestañas a la izquierda, un resumen siempre a la vista y
 * un pie con «Cancelar» y la acción principal. Nace de la fila que la abrió.
 *
 *   <Ventana abierta={abierta} onAbiertaCambio={setAbierta} titulo="Altamira"
 *     antetitulo={<><span className="ob-codigo">PE-26014</span><Estado estado="en-curso" /></>}
 *     pestanas={[{ id: 'general', etiqueta: 'General', icono: <IconoDocumento />, contenido: … }]}
 *     resumen={[{ etiqueta: 'Cantidad', valor: '1.240 u' }]}
 *     pie={<><Boton>Cancelar</Boton><Boton variante="primario">Guardar cambios</Boton></>}
 *     sucia={hayCambios} />
 *
 * Con `sucia`, cerrar pregunta antes de perder los cambios. Lo que se pasa en `children` va en vez
 * de las pestañas.
 */

export interface PestanaVentana {
  id: string;
  etiqueta: string;
  icono?: ReactNode;
  /** Dato pequeño a la derecha: «3/7». */
  cuenta?: ReactNode;
  contenido: ReactNode;
}

export interface DatoResumen {
  etiqueta: string;
  valor: ReactNode;
}

export interface PropsVentana {
  abierta: boolean;
  onAbiertaCambio: (abierta: boolean) => void;
  titulo: ReactNode;
  /** Encima del título: el código y el estado. */
  antetitulo?: ReactNode;
  /** Botones a la derecha del título, antes de cerrar. */
  accionesEncabezado?: ReactNode;
  pestanas?: readonly PestanaVentana[];
  pestana?: string;
  onPestana?: (id: string) => void;
  /** Debajo de las pestañas, siempre a la vista. */
  resumen?: readonly DatoResumen[];
  pie?: ReactNode;
  /** A la izquierda del pie. Por defecto, cómo cerrarla. */
  notaPie?: ReactNode;
  /** La fila o la tarjeta de la que sale. Sin decirlo, de lo que se acaba de pulsar. */
  origen?: OrigenCapa | null;
  /** Lo que creó: al cerrarse se convierte en eso. Lo mismo que en <DialogoContenido>. */
  cerrarHacia?: LoCreado | null;
  /** Hay cambios sin guardar. */
  sucia?: boolean;
  className?: string;
  children?: ReactNode;
}

function Secciones({
  pestanas,
  activa,
  onActiva,
  resumen,
}: {
  pestanas: readonly PestanaVentana[];
  activa: string;
  onActiva: (id: string) => void;
  resumen?: readonly DatoResumen[];
}) {
  const enFila = useMedia(PANTALLA_CELULAR);
  const { caja, pieza } = useIndicador<HTMLDivElement>('[aria-selected="true"]', activa);
  useCambioDePestana(caja, activa, !enFila);
  return (
    <Tabs.Root
      className="ob-ventana__cuerpo"
      orientation={enFila ? 'horizontal' : 'vertical'}
      value={activa}
      onValueChange={onActiva}
    >
      <div className="ob-ventana__carril">
        <Tabs.List
          ref={caja}
          className="ob-ventana__pestanas"
          aria-label="Secciones"
          data-ob-listo=""
        >
          {pestanas.map((p) => (
            <Tabs.Trigger key={p.id} value={p.id} className="ob-ventana__pestana">
              {p.icono}
              {p.etiqueta}
              {p.cuenta === undefined ? null : (
                <span className="ob-ventana__cuenta">{p.cuenta}</span>
              )}
            </Tabs.Trigger>
          ))}
          <span ref={pieza} className="ob-ventana__indicador" aria-hidden />
        </Tabs.List>
        {resumen?.length ? (
          <dl className="ob-ventana__resumen">
            {resumen.map((r) => (
              <div key={r.etiqueta}>
                <dt>{r.etiqueta}</dt>
                <dd>{r.valor}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      <div className="ob-ventana__contenido">
        {pestanas.map((p) => (
          // Todas montadas: lo escrito en una se revisa y se guarda aunque se esté viendo otra
          <Tabs.Content key={p.id} value={p.id} forceMount hidden={p.id !== activa} className="ob-ventana__panel">
            {p.contenido}
          </Tabs.Content>
        ))}
      </div>
    </Tabs.Root>
  );
}

export function Ventana({
  abierta,
  onAbiertaCambio,
  titulo,
  antetitulo,
  accionesEncabezado,
  pestanas,
  pestana,
  onPestana,
  resumen,
  pie,
  notaPie,
  origen,
  cerrarHacia,
  sucia,
  className,
  children,
}: PropsVentana) {
  const [activa, setActiva] = useControlado(pestana, pestanas?.[0]?.id ?? '', onPestana);
  const [preguntando, setPreguntando] = useState(false);
  return (
    <>
      <Capa
        open={abierta}
        onOpenChange={(abrir) => {
          if (!abrir && sucia) setPreguntando(true);
          else onAbiertaCambio(abrir);
        }}
      >
        <CapaModal
          className={cn('ob-ventana', className)}
          origen={origen}
          cerrarHacia={cerrarHacia}
        >
          <div className="ob-ventana__encabezado">
            <div className="ob-ventana__titulos">
              {antetitulo ? <div className="ob-ventana__antetitulo">{antetitulo}</div> : null}
              <Dialog.Title className="ob-ventana__titulo">{titulo}</Dialog.Title>
            </div>
            <div className="ob-ventana__acciones">
              {accionesEncabezado}
              <Dialog.Close asChild>
                <BotonIcono etiqueta="Cerrar">
                  <IconoCerrar />
                </BotonIcono>
              </Dialog.Close>
            </div>
          </div>
          {children ? (
            <div className="ob-ventana__contenido flex-1">
              <div className="ob-ventana__panel">{children}</div>
            </div>
          ) : (
            <Secciones
              pestanas={pestanas ?? []}
              activa={activa}
              onActiva={setActiva}
              resumen={resumen}
            />
          )}
          {pie ? (
            <div className="ob-ventana__pie">
              <span className="ob-ventana__nota">
                {notaPie ?? (
                  <>
                    <Tecla tamano="sm">Esc</Tecla>cierra
                  </>
                )}
              </span>
              <div className="ob-ventana__pie-acciones">{pie}</div>
            </div>
          ) : null}
        </CapaModal>
      </Capa>
      <DialogoAlerta
        abierto={preguntando}
        onAbiertoCambio={setPreguntando}
        titulo="¿Descartar los cambios?"
        descripcion="Hay cambios sin guardar en esta ventana. Si la cierras ahora, se perderán."
        textoConfirmar="Descartar cambios"
        textoCancelar="Seguir editando"
        peligro
        onConfirmar={() => onAbiertaCambio(false)}
      />
    </>
  );
}
