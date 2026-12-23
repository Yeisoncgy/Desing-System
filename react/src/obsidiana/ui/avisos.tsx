import type { ComponentProps, ReactNode } from 'react';
import { IconoAlerta, IconoError, IconoExito, IconoInfo } from '../iconos';
import { cn } from '../lib/cn';
import { type ManejadorAviso, motor } from '../motor';

/*
 * Avisos: algo terminó o algo falló, abajo a la derecha. Los pone el motor, los mismos del catálogo:
 * no hay nada que montar.
 *
 *   aviso.exito('Pedido guardado');
 *   aviso('PE-26014 anulado', { accion: { texto: 'Deshacer', hacer: devolver } });
 *   aviso.error('No se pudo leer el archivo', { descripcion: 'Tiene que ser un .xlsx' });
 *   aviso.promesa(guardar(), { cargando: 'Guardando', exito: 'Guardado' });
 *
 *   const id = aviso.cargando('Exportando', { progreso: 0 });
 *   aviso.cargando('Exportando', { id, progreso: 0.6 });   // el mismo aviso, puesto al día
 *   aviso.exito('Exportado', { id });
 *
 * El tiempo se detiene al pasar el cursor, con el foco dentro y en otra pestaña. F6 lleva el foco a
 * los avisos y lo devuelve. Si la acción dice «Deshacer», Ctrl Z también la hace, aunque el aviso ya
 * no esté; con una <Campana /> en la página, lo que quedó por hacer se guarda en ella. Un trabajo
 * largo con pasos es un proceso: proceso().
 *
 * Para un problema de esta pantalla, que no se va solo: <Banner tono="ambar" titulo="…">…</Banner>
 */

export type TonoAviso = 'exito' | 'error' | 'alerta' | 'info' | 'cargando';
export type IdAviso = string | number;

export interface OpcionesAviso {
  /** El de otro aviso: lo cambia en vez de poner uno nuevo. */
  id?: IdAviso;
  descripcion?: string;
  accion?: { texto: string; hacer?: () => void };
  /** En ms. Por defecto 5000; con una acción, 7000; si es un error, 8000. 0 lo deja puesto. */
  duracion?: number;
  /** De 0 a 1, para algo que avanza. */
  progreso?: number;
  cerrable?: boolean;
  alCerrar?: () => void;
}

const vivos = new Map<IdAviso, ManejadorAviso>();
let cuenta = 0;

function mostrar(tono: TonoAviso, titulo: string, opciones: OpcionesAviso = {}): IdAviso {
  const { id = ++cuenta, accion, alCerrar, ...resto } = opciones;
  const datos = {
    descripcion: undefined, // al poner al día uno que ya está, lo que no se dice se quita
    ...resto,
    tono,
    titulo,
    accion,
    alCerrar: () => {
      vivos.delete(id);
      alCerrar?.();
    },
  };
  const previo = vivos.get(id);
  if (previo) previo.actualizar(datos);
  else vivos.set(id, motor.aviso(datos));
  return id;
}

const de = (tono: TonoAviso) => (titulo: string, opciones?: OpcionesAviso) =>
  mostrar(tono, titulo, opciones);

export interface TextosPromesa<T> {
  cargando: string;
  exito: string | ((valor: T) => string);
  /** Por defecto, «Algo falló», con el motivo debajo. */
  error?: string | ((error: unknown) => string);
}

/** El aviso sigue al trabajo: cargando y luego éxito o error. Devuelve la misma promesa. */
function promesa<T>(trabajo: Promise<T>, textos: TextosPromesa<T>): Promise<T> {
  const id = mostrar('cargando', textos.cargando);
  const { exito, error = 'Algo falló' } = textos;
  trabajo.then(
    (valor) => mostrar('exito', typeof exito === 'function' ? exito(valor) : exito, { id }),
    (motivo: unknown) =>
      mostrar('error', typeof error === 'function' ? error(motivo) : error, {
        id,
        descripcion: motivo instanceof Error ? motivo.message : undefined,
      }),
  );
  return trabajo;
}

export const aviso = Object.assign(de('info'), {
  exito: de('exito'),
  error: de('error'),
  alerta: de('alerta'),
  info: de('info'),
  cargando: de('cargando'),
  promesa,
  /** Sin id, los cierra todos. */
  cerrar: (id?: IdAviso) => {
    for (const [cual, uno] of [...vivos]) if (id === undefined || cual === id) uno.cerrar();
  },
});

/** Los avisos quedan a mano aunque haya una ventana abierta: pulsar uno no cierra nada. */
export function esDeAvisos(objetivo: EventTarget | null): boolean {
  return objetivo instanceof Element && objetivo.closest('.ob-avisos, .ob-procesos') !== null;
}

/* --- Aviso en línea ------------------------------------------------------------------------------- */

export interface PropsBanner extends Omit<ComponentProps<'div'>, 'title'> {
  tono?: 'acento' | 'vivo' | 'ambar' | 'rojo' | 'verde' | 'gris';
  titulo?: ReactNode;
  icono?: ReactNode;
  acciones?: ReactNode;
}

const ICONOS_BANNER = {
  acento: IconoInfo,
  vivo: IconoInfo,
  gris: IconoInfo,
  ambar: IconoAlerta,
  rojo: IconoError,
  verde: IconoExito,
};

/** Algo de esta pantalla que hay que saber. Se queda hasta que se resuelve. */
export function Banner({
  tono = 'acento',
  titulo,
  icono,
  acciones,
  className,
  children,
  ...props
}: PropsBanner) {
  const Icono = ICONOS_BANNER[tono];
  return (
    <div
      className={cn('ob-banner', className)}
      data-tono={tono}
      role={tono === 'rojo' ? 'alert' : 'status'}
      {...props}
    >
      <span className="ob-banner__icono" aria-hidden>
        {icono ?? <Icono />}
      </span>
      <div className="ob-banner__cuerpo">
        {titulo ? <p className="ob-banner__titulo">{titulo}</p> : null}
        {children ? <p className="ob-banner__texto">{children}</p> : null}
      </div>
      {acciones ? <div className="ob-banner__acciones">{acciones}</div> : null}
    </div>
  );
}
