import { Dialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { IconoCerrar } from '../iconos';
import { cn } from '../lib/cn';
import { BotonIcono } from './boton';
import { Capa, CapaModal, type PropsCapaModal } from './capa';

/*
 * Panel lateral: algo que se mira junto a la pantalla y se suelta. Entra por un borde y sale por el
 * mismo sitio.
 *
 *   <Cajon>
 *     <CajonDisparador asChild><Boton>Actividad</Boton></CajonDisparador>
 *     <CajonContenido titulo="Actividad" descripcion="Últimos cambios del pedido PE-26014">
 *       <LineaTiempo hitos={hitos} />
 *     </CajonContenido>
 *   </Cajon>
 */
export const Cajon = Capa;
export const CajonDisparador = Dialog.Trigger;
export const CajonCerrar = Dialog.Close;

export interface PropsCajonContenido
  extends Omit<PropsCapaModal, 'origen' | 'cerrarHacia' | 'lateral'> {
  titulo: ReactNode;
  descripcion?: ReactNode;
  lado?: 'derecha' | 'izquierda';
  /** Botones abajo. */
  pie?: ReactNode;
}

export function CajonContenido({
  titulo,
  descripcion,
  lado = 'derecha',
  pie,
  className,
  children,
  ...props
}: PropsCajonContenido) {
  return (
    <CapaModal
      lateral
      className={cn('ob-cajon', lado === 'izquierda' && 'ob-cajon--izquierda', className)}
      {...props}
    >
      <div className="ob-cajon__encabezado">
        <div className="ob-cajon__titulos">
          <Dialog.Title className="ob-cajon__titulo">{titulo}</Dialog.Title>
          {descripcion ? (
            <Dialog.Description className="ob-cajon__descripcion">{descripcion}</Dialog.Description>
          ) : null}
        </div>
        <Dialog.Close asChild>
          <BotonIcono etiqueta="Cerrar">
            <IconoCerrar />
          </BotonIcono>
        </Dialog.Close>
      </div>
      <div className="ob-cajon__cuerpo">{children}</div>
      {pie ? <div className="ob-cajon__pie">{pie}</div> : null}
    </CapaModal>
  );
}
