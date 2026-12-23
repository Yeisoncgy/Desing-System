import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { type ManejadorProceso, motor, type OpcionesProceso } from '../motor';

/*
 * Proceso: lo que un botón pone a trabajar. La cápsula se desprende del botón, se queda abajo al
 * centro mientras trabaja y no tapa ni detiene la pantalla.
 *
 *   async function exportar(e: MouseEvent<HTMLButtonElement>) {
 *     const p = proceso({ titulo: 'Exportando 447 pedidos', desde: e.currentTarget,
 *       pasos: ['Reunir los datos', 'Armar el archivo', 'Guardar'], alCancelar: parar });
 *     p.avanzar('447 filas');
 *     p.valor(0.6, '268 de 447');
 *     p.listo('Pedidos.xlsx', { texto: 'Abrir', hacer: abrir });
 *   }
 *
 * Registro: los mismos pasos, quietos en la página o dentro de lo que hizo el asistente.
 *
 *   <Registro>
 *     <PasoRegistro estado="hecho" dato="48 filas">Leyó los pedidos</PasoRegistro>
 *     <PasoRegistro estado="actual" dato="29 de 48">Armar el archivo</PasoRegistro>
 *   </Registro>
 */
export function proceso(opciones: OpcionesProceso): ManejadorProceso {
  return motor.proceso(opciones);
}

export function Registro({ className, ...props }: ComponentProps<'ol'>) {
  return <ol className={cn('ob-registro', className)} {...props} />;
}

export type EstadoPaso = 'pendiente' | 'actual' | 'hecho' | 'error';
const DICHO: Record<EstadoPaso, string> = {
  pendiente: 'Pendiente: ',
  actual: 'En curso: ',
  hecho: 'Hecho: ',
  error: 'Falló: ',
};

export interface PropsPasoRegistro extends ComponentProps<'li'> {
  estado?: EstadoPaso;
  /** Lo que encontró o cuánto lleva, a la derecha: «48 filas». */
  dato?: ReactNode;
  /** Una línea más, debajo: por qué falló. */
  detalle?: ReactNode;
}

export function PasoRegistro({
  estado = 'pendiente',
  dato,
  detalle,
  className,
  children,
  ...props
}: PropsPasoRegistro) {
  return (
    <li
      className={cn('ob-registro__paso', className)}
      data-estado={estado}
      aria-current={estado === 'actual' ? 'step' : undefined}
      {...props}
    >
      <span className="ob-registro__marca" />
      <span>
        <span className="ob-solo-lector">{DICHO[estado]}</span>
        {children}
      </span>
      {dato == null ? null : <span className="ob-registro__dato">{dato}</span>}
      {detalle ? <span className="ob-registro__detalle">{detalle}</span> : null}
    </li>
  );
}
