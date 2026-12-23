import { Dialog } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { IconoCerrar } from '../iconos';
import { cn } from '../lib/cn';
import { BotonIcono } from './boton';
import { Capa, CapaModal, type PropsCapaModal } from './capa';

/*
 * Diálogo: una tarea corta o una pregunta. Nace del botón que lo abrió y vuelve a él. Escape, un
 * clic fuera o la equis lo cierran. Para ver algo entero, <Ventana>.
 *
 *   <Dialogo>
 *     <DialogoDisparador asChild><Boton>Nueva nota</Boton></DialogoDisparador>
 *     <DialogoContenido>
 *       <DialogoEncabezado titulo="Nueva nota" descripcion="La verán todas las personas del pedido." />
 *       <DialogoCuerpo>…</DialogoCuerpo>
 *       <DialogoPie nota="Se guarda al publicar">
 *         <DialogoCerrar asChild><Boton>Cancelar</Boton></DialogoCerrar>
 *         <Boton variante="primario" onClick={publicar}>Publicar nota</Boton>
 *       </DialogoPie>
 *     </DialogoContenido>
 *   </Dialogo>
 *
 * El foco entra al primer control del cuerpo, o al que lleve `data-ob-foco-inicial`.
 *
 * Cuando crea algo no vuelve a su botón: se convierte en eso, y las demás filas le abren campo. Se
 * agrega y se cierra en el mismo paso.
 *
 *   const lista = useRef<HTMLUListElement>(null);
 *   const publicar = () => deslizar(lista.current?.children, () => {
 *     setNotas([nota, ...notas]);
 *     setAbierto(false);
 *   });
 *   <Dialogo open={abierto} onOpenChange={setAbierto}>
 *     <DialogoContenido cerrarHacia={() => lista.current?.firstElementChild}>…</DialogoContenido>
 *   </Dialogo>
 */
export const Dialogo = Capa;
export const DialogoDisparador = Dialog.Trigger;
export const DialogoCerrar = Dialog.Close;

export interface PropsDialogoContenido extends PropsCapaModal {
  /** 640 px en vez de 480. */
  ancho?: boolean;
  /** Oculta la equis de la esquina. */
  sinCerrar?: boolean;
}

export function DialogoContenido({
  ancho,
  sinCerrar,
  className,
  children,
  ...props
}: PropsDialogoContenido) {
  return (
    <CapaModal className={cn('ob-dialogo', ancho && 'ob-dialogo--ancho', className)} {...props}>
      {children}
      {sinCerrar ? null : (
        <Dialog.Close asChild>
          <BotonIcono etiqueta="Cerrar" tamano="sm" className="ob-dialogo__cerrar">
            <IconoCerrar />
          </BotonIcono>
        </Dialog.Close>
      )}
    </CapaModal>
  );
}

export interface PropsDialogoEncabezado {
  titulo: ReactNode;
  descripcion?: ReactNode;
  children?: ReactNode;
}

export function DialogoEncabezado({ titulo, descripcion, children }: PropsDialogoEncabezado) {
  return (
    <div className="ob-dialogo__encabezado">
      <Dialog.Title className="ob-dialogo__titulo">{titulo}</Dialog.Title>
      {descripcion ? (
        <Dialog.Description className="ob-dialogo__descripcion">{descripcion}</Dialog.Description>
      ) : null}
      {children}
    </div>
  );
}

export function DialogoCuerpo({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ob-dialogo__cuerpo', className)} {...props} />;
}

export interface PropsDialogoPie {
  /** Una línea a la izquierda de los botones. */
  nota?: ReactNode;
  children: ReactNode;
}

export function DialogoPie({ nota, children }: PropsDialogoPie) {
  return (
    <div className="ob-dialogo__pie">
      {nota ? <span className="ob-dialogo__nota">{nota}</span> : null}
      <div className="ob-dialogo__pie-acciones">{children}</div>
    </div>
  );
}
