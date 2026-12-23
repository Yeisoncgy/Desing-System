import { IconoCampana } from '../iconos';
import { motor } from '../motor';
import { BotonIcono } from '../ui/boton';
import { Pista } from '../ui/pista';

/*
 * La campana: lo que terminó mientras se miraba otra cosa. Con ella en la página, el proceso que
 * termina y el aviso que dejó algo por hacer no se desvanecen: vuelan hasta aquí y quedan con su
 * acción viva. El guion de abajo parpadea mientras algo trabaja y se queda quieto si hay algo sin
 * ver. La lista la abre y la escribe el motor.
 *
 *   <Armazon accionesSuperior={<Campana />} …>
 *
 * También se le puede dejar algo sin aviso, por ejemplo lo que llegó del servidor. Devuelve cómo sacarlo:
 *
 *   const sacar = dejarEnCampana({
 *     titulo: 'Llegó la factura FV-2231', detalle: 'De Altamira',
 *     accion: { texto: 'Abrir', hacer: () => abrir('FV-2231') },
 *   });
 */
export function Campana() {
  return (
    <Pista contenido="Pendientes" lado="bottom">
      <BotonIcono etiqueta="Pendientes" data-ob-bandeja="">
        <IconoCampana tamano={16} />
        <span className="ob-cursor" aria-hidden />
      </BotonIcono>
    </Pista>
  );
}

export interface PorAtender {
  titulo: string;
  /** Una línea más, después de hace cuánto llegó. */
  detalle?: string;
  /** Por defecto, `exito`. */
  tono?: 'exito' | 'error' | 'alerta' | 'info';
  /** Lo que se hace con eso. Al pulsarlo sale de la lista. */
  accion?: { texto: string; hacer: () => void };
}

/** Deja algo por atender en la campana. */
export function dejarEnCampana({ accion, ...cosa }: PorAtender): () => void {
  return motor.bandeja.dejar({
    ...cosa,
    ...(accion && { accion }),
  });
}
