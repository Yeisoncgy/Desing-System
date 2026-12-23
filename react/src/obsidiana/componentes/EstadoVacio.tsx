import type { ReactNode } from 'react';
import { ILUSTRACIONES, Ilustracion, type NombreIlustracion } from '../iconos/ilustraciones';
import { cn } from '../lib/cn';

/*
 * Todavía no hay nada: un dibujo mínimo que se traza una vez, qué falta y el botón para empezar.
 *
 *   <EstadoVacio dibujo="sin-datos" titulo="Aún no hay pedidos"
 *     descripcion="Importa un archivo para empezar." accion={<Boton variante="primario">Importar</Boton>} />
 */

/** Atajos de los dibujos más usados. Los doce están en ILUSTRACIONES. */
const ATAJOS = {
  lista: 'sin-datos',
  busqueda: 'sin-resultados',
  documento: 'sin-documentos',
  ruta: 'sin-rutas',
} as const satisfies Record<string, NombreIlustracion>;

export type DibujoVacio = NombreIlustracion | keyof typeof ATAJOS;

export interface PropsEstadoVacio {
  dibujo?: DibujoVacio;
  titulo: ReactNode;
  descripcion?: ReactNode;
  accion?: ReactNode;
  /** Dentro de una tabla o de una tarjeta. */
  compacto?: boolean;
  className?: string;
}

export function EstadoVacio({
  dibujo = 'sin-datos',
  titulo,
  descripcion,
  accion,
  compacto,
  className,
}: PropsEstadoVacio) {
  const nombre = dibujo in ILUSTRACIONES ? dibujo : ATAJOS[dibujo as keyof typeof ATAJOS];
  return (
    <div className={cn('ob-vacio', compacto && 'ob-vacio--compacto', className)}>
      <Ilustracion nombre={nombre as NombreIlustracion} className="ob-vacio__dibujo" />
      <div className="ob-vacio__textos">
        <p className="ob-vacio__titulo">{titulo}</p>
        {descripcion ? <p className="ob-vacio__descripcion">{descripcion}</p> : null}
      </div>
      {accion ? <div className="ob-vacio__accion">{accion}</div> : null}
    </div>
  );
}
