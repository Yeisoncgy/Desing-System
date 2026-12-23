import { type ComponentProps, type RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import { cn } from '../lib/cn';
import { useRefs, useUltimo } from '../lib/controlado';
import { usePrimeraAparicion } from '../lib/movimiento';
import { type DatosCronograma, type FilaCronograma, motor } from '../motor';

/*
 * Cronograma: quién hace qué y cuándo. Una barra se arrastra para moverla y de las puntas para
 * estirarla; con el teclado, las flechas la mueven y Mayús con flecha la estira. Abre con el día de
 * hoy a la vista.
 *
 *   <Cronograma etiqueta="Montaje de Altamira" desde="2026-12-07" hasta="2027-01-10"
 *     festivos={['2026-12-25', '2027-01-01']} nombreLimite="Fecha límite"
 *     filas={[
 *       { id: 'T-1', nombre: 'Fabricar paneles', quien: 'DM', desde: '2026-12-07', hasta: '2026-12-18',
 *         avance: 1, tono: 'completado' },
 *       { id: 'T-4', nombre: 'Transporte', quien: 'AN', desde: '2026-12-26', hasta: '2026-12-30',
 *         tono: 'pendiente', limite: '2026-12-29' },
 *       { id: 'T-6', nombre: 'Entrega y firma', hito: '2027-01-08' },
 *     ]}
 *     onCambio={guardar} onAbrir={(tarea, barra) => abrir(tarea.id, barra)} />
 *
 * En `onCambio` actualiza tus filas; si devuelves `false`, o una promesa que da `false`, la barra
 * vuelve a sus fechas. Cuando en tus datos solo cambian fechas, las barras se corren hasta ellas; con
 * cualquier otro cambio se dibuja de nuevo y se queda donde la persona lo dejó. Para que las filas no
 * salten mientras alguien corre una barra, no las reordenes en ese momento.
 *
 * Con `hidden` no se dibuja: sale con lo último al mostrarse. Así puede vivir al lado de un tablero.
 */
export interface TareaCronograma extends FilaCronograma {
  /** Un filtro la deja por fuera: sigue en su sitio, más tenue. */
  apagada?: boolean;
}

export interface CambioCronograma {
  id?: string;
  fila: FilaCronograma;
  indice: number;
  desde: string;
  hasta: string;
}

export interface PropsCronograma
  extends Omit<DatosCronograma, 'filas'>,
    Omit<ComponentProps<'div'>, 'children'> {
  etiqueta: string;
  filas: readonly TareaCronograma[];
  onCambio?: (cambio: CambioCronograma) => unknown;
  /** Clic o Enter sobre una barra. `barra` sirve de origen a la ventana que se abra. */
  onAbrir?: (fila: FilaCronograma, barra: HTMLElement) => void;
  /** El botón que crea tareas: la nueva sale de él, cae en su fila y las de abajo le hacen sitio. */
  naceDe?: RefObject<Element | null>;
  /** Ocupa el alto que le den y se desplaza por dentro, con los días siempre arriba. */
  lleno?: boolean;
}

/** Los mismos datos sin las fechas de sus barras: si coinciden, basta con correrlas. */
const sinFechas = (d: DatosCronograma) =>
  JSON.stringify({ ...d, filas: d.filas.map((f) => (f.desde ? { ...f, desde: '', hasta: '' } : f)) });

export function Cronograma({
  etiqueta,
  desde,
  hasta,
  hoy,
  festivos,
  nombreLimite,
  filas,
  onCambio,
  onAbrir,
  naceDe,
  lleno,
  className,
  hidden,
  ref,
  ...props
}: PropsCronograma) {
  const caja = useRef<HTMLDivElement>(null);
  const refs = useRefs(caja, ref);
  /** Lo que el motor tiene dibujado; vacío si hay que empezar de nuevo. */
  const dibujado = useRef('');
  const estrena = useRef(usePrimeraAparicion(`cronograma/${etiqueta}`) && !hidden);
  const eventos = useUltimo({ onCambio, onAbrir });
  // Lo apagado no se dibuja, se marca encima: así filtrar es un fundido y no un dibujo nuevo
  const datos = JSON.stringify({ desde, hasta, hoy, festivos, nombreLimite, filas }, (clave, valor) =>
    clave === 'apagada' ? undefined : valor,
  );

  useLayoutEffect(() => {
    const el = caja.current;
    if (!el) return;
    if (hidden) {
      dibujado.current = '';
      return;
    }
    if (dibujado.current !== datos) {
      const nuevo: DatosCronograma = JSON.parse(datos);
      const viejo: DatosCronograma | null = dibujado.current ? JSON.parse(dibujado.current) : null;
      const [una, otra] = nuevo.filas.filter((f) => f.id && !viejo?.filas.some((v) => v.id === f.id));
      if (viejo && sinFechas(viejo) === sinFechas(nuevo)) {
        nuevo.filas.forEach((f, i) => {
          const v = viejo.filas[i];
          if (f.desde !== v?.desde || f.hasta !== v?.hasta) {
            motor.cronograma.fechar(el, i, { desde: f.desde, hasta: f.hasta });
          }
        });
      } else if (viejo && una?.id && !otra && naceDe && !estrena.current) {
        motor.cronograma.recibir(el, nuevo, { id: una.id, desde: naceDe.current });
      } else {
        motor.cronograma(el, nuevo, { estrena: estrena.current });
        if (nuevo.filas.length) estrena.current = false;
      }
      dibujado.current = datos;
    }
    for (const clase of ['nombre', 'fila']) {
      el.querySelectorAll(`.ob-cronograma__${clase}`).forEach((x, i) =>
        x.toggleAttribute('data-apagada', filas[i]?.apagada ?? false),
      );
    }
  });

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    /** La mano ya corrió la barra: se anota, para no dibujar otra vez cuando los datos digan lo mismo. */
    const anotar = (indice: number, fechas: Pick<FilaCronograma, 'desde' | 'hasta'>) => {
      if (!dibujado.current) return; // mientras se guardaba la escondieron: saldrá con lo último
      const d = JSON.parse(dibujado.current) as { filas: FilaCronograma[] };
      d.filas = d.filas.map((f, i) => (i === indice ? { ...f, ...fechas } : f));
      dibujado.current = JSON.stringify(d);
    };
    const alCambiar = async (e: Event) => {
      const { devolver, ...cambio } = (e as CustomEvent<CambioCronograma & { devolver: () => void }>).detail;
      const antes = (JSON.parse(dibujado.current) as DatosCronograma).filas[cambio.indice];
      const regresar = () => {
        devolver();
        if (antes) anotar(cambio.indice, { desde: antes.desde, hasta: antes.hasta });
      };
      anotar(cambio.indice, { desde: cambio.desde, hasta: cambio.hasta });
      try {
        if ((await eventos.current.onCambio?.({ ...cambio, fila: { ...cambio.fila } })) === false) regresar();
      } catch (error) {
        regresar();
        throw error;
      }
    };
    const alAbrir = (e: Event) => {
      const { fila, barra } = (e as CustomEvent<{ fila: FilaCronograma; barra: HTMLElement }>).detail;
      eventos.current.onAbrir?.({ ...fila }, barra);
    };
    el.addEventListener('ob:cambio', alCambiar);
    el.addEventListener('ob:abrir', alAbrir);
    return () => {
      el.removeEventListener('ob:cambio', alCambiar);
      el.removeEventListener('ob:abrir', alAbrir);
    };
  }, [eventos]);

  return (
    <div
      ref={refs}
      className={cn('ob-cronograma', className)}
      data-lleno={lleno ? '' : undefined}
      role="group"
      aria-label={etiqueta}
      hidden={hidden}
      {...props}
    />
  );
}
