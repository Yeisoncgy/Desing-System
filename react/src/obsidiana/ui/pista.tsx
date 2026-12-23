import { Tooltip } from 'radix-ui';
import { createContext, isValidElement, type ReactNode, use, useRef, useState } from 'react';
import { Teclas } from './tecla';

/*
 * Pista: qué hace un botón de solo icono y con qué tecla. Espera 450 ms; al recorrer una fila de
 * botones, las siguientes salen al instante.
 *
 *   <Pista contenido="Actualizar">
 *     <BotonIcono etiqueta="Actualizar" atajo="U"><IconoActualizar /></BotonIcono>
 *   </Pista>
 *
 * La tecla la toma del botón: se escribe una sola vez.
 */

const ContextoProveedor = createContext(false);

/** Uno en la raíz de la aplicación, para que las pistas vecinas se den el relevo sin espera. */
export function ProveedorPistas({ children }: { children: ReactNode }) {
  return (
    <ContextoProveedor value>
      <Tooltip.Provider delayDuration={450} skipDelayDuration={250} disableHoverableContent>
        {children}
      </Tooltip.Provider>
    </ContextoProveedor>
  );
}

export interface PropsPista {
  contenido: ReactNode;
  /** Un dato más apagado, después del texto. */
  secundario?: ReactNode;
  /** Las teclas, si el botón no lleva su `atajo`. Se escriben con «Ctrl»: en un Mac se leen con ⌘. */
  atajo?: readonly string[];
  lado?: 'top' | 'right' | 'bottom' | 'left';
  alineacion?: 'start' | 'center' | 'end';
  /** Con false no sale: el elemento sigue igual. */
  activa?: boolean;
  /** Un solo elemento que pueda recibir el foco. */
  children: ReactNode;
}

export function Pista({
  contenido,
  secundario,
  atajo,
  lado = 'top',
  alineacion = 'center',
  activa = true,
  children,
}: PropsPista) {
  const conProveedor = use(ContextoProveedor);
  const delBoton = isValidElement<{ atajo?: unknown }>(children) ? children.props.atajo : undefined;
  const teclas = atajo ?? (typeof delBoton === 'string' ? delBoton.split(/\s+/) : undefined);
  // Siempre controlada: encenderla o apagarla no vuelve a crear lo que lleva dentro
  const [abierta, setAbierta] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const cambiar = (si: boolean) => {
    // Con su menú o su popover abierto, el botón ya se explicó: la pista lo taparía
    setAbierta(si && !boton.current?.matches('[aria-haspopup][aria-expanded="true"]'));
  };
  const pista = (
    <Tooltip.Root open={activa && Boolean(contenido) && abierta} onOpenChange={cambiar}>
      <Tooltip.Trigger ref={boton} asChild>
        {children}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          className="ob-pista"
          data-estado="abierto"
          side={lado}
          align={alineacion}
          sideOffset={8}
          collisionPadding={8}
        >
          {contenido}
          {secundario ? <span className="ob-pista__secundario">{secundario}</span> : null}
          {teclas?.length ? <Teclas teclas={teclas} /> : null}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
  return conProveedor ? pista : <ProveedorPistas>{pista}</ProveedorPistas>;
}
