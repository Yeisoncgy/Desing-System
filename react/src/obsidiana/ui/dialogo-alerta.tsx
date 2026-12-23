import { Dialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { IconoAlerta } from '../iconos';
import { cn } from '../lib/cn';
import type { OrigenCapa } from '../lib/nacer';
import { Boton, type EstadoAccion } from './boton';
import { Capa, CapaModal } from './capa';

/*
 * Alerta: una pregunta que no se puede saltar. Pulsar fuera no la cierra y el foco entra en
 * «Cancelar», para que Enter nunca confirme por descuido. El botón dice lo que va a pasar.
 *
 *   <DialogoAlerta abierto={abierto} onAbiertoCambio={setAbierto} peligro
 *     titulo="¿Eliminar el pedido PE-26014?"
 *     descripcion="Se borra con sus 3 documentos. No se puede recuperar."
 *     textoConfirmar="Eliminar pedido" textoCancelar="Dejarlo como está" onConfirmar={eliminar} />
 *
 * Al confirmar se cierra sola. Si `onConfirmar` devuelve una promesa, espera a que termine; si
 * falla se queda abierta. Con `estado` la cierra quien la usa.
 */
export interface PropsDialogoAlerta {
  abierto: boolean;
  onAbiertoCambio: (abierto: boolean) => void;
  titulo: ReactNode;
  descripcion?: ReactNode;
  /** Debajo del texto: por ejemplo, un campo para escribir el motivo. */
  children?: ReactNode;
  textoConfirmar: string;
  textoCancelar?: string;
  onConfirmar: () => void | Promise<unknown>;
  /** Algo que se pierde o no se puede deshacer. */
  peligro?: boolean;
  estado?: EstadoAccion;
  confirmarDeshabilitado?: boolean;
  origen?: OrigenCapa | null;
}

export function DialogoAlerta({
  abierto,
  onAbiertoCambio,
  titulo,
  descripcion,
  children,
  textoConfirmar,
  textoCancelar = 'Cancelar',
  onConfirmar,
  peligro,
  estado,
  confirmarDeshabilitado,
  origen,
}: PropsDialogoAlerta) {
  const confirmar = () => {
    const trabajo = onConfirmar();
    if (trabajo instanceof Promise) {
      trabajo.then(
        () => onAbiertoCambio(false),
        () => {},
      );
    } else if (estado === undefined) onAbiertoCambio(false);
  };
  return (
    <Capa open={abierto} onOpenChange={onAbiertoCambio}>
      <CapaModal
        role="alertdialog"
        fija
        origen={origen}
        className={cn('ob-dialogo ob-dialogo--alerta', peligro && 'ob-dialogo--peligro')}
      >
        <div className="ob-dialogo__encabezado">
          <span className="ob-dialogo__icono" aria-hidden>
            <IconoAlerta tamano={18} />
          </span>
          <div className="ob-dialogo__textos">
            <Dialog.Title className="ob-dialogo__titulo">{titulo}</Dialog.Title>
            {descripcion ? (
              <Dialog.Description className="ob-dialogo__descripcion">
                {descripcion}
              </Dialog.Description>
            ) : null}
          </div>
        </div>
        {children ? <div className="ob-dialogo__cuerpo">{children}</div> : null}
        <div className="ob-dialogo__pie">
          <div className="ob-dialogo__pie-acciones">
            <Dialog.Close asChild>
              <Boton data-ob-foco-inicial="">{textoCancelar}</Boton>
            </Dialog.Close>
            <Boton
              variante={peligro ? 'destructivo' : 'primario'}
              estado={estado}
              disabled={confirmarDeshabilitado}
              onClick={confirmar}
            >
              {textoConfirmar}
            </Boton>
          </div>
        </div>
      </CapaModal>
    </Capa>
  );
}
