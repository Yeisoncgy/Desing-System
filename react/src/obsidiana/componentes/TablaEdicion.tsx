import { Popover } from 'radix-ui';
import {
  type KeyboardEvent,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { IconoCheck } from '../iconos';
import { formatearNumero } from '../lib/formato';
import { normalizarTexto } from '../lib/texto';
import { type MarcaCambio, motor } from '../motor';

/*
 * Edición dentro de una celda de <TablaDatos>. No se usa suelta.
 *
 * Enter guarda y vuelve a la celda, Escape la deja como estaba y Tab guarda y pasa a la siguiente
 * que se pueda editar. En una lista, además, escribir salta al nombre. En un número se puede escribir una
 * cuenta, «1200+300»: el resultado asoma mientras se escribe.
 */

/** Adónde va el foco al salir. `null`: se pulsó en otra parte y ya está ahí. */
export type SalidaCelda = 'celda' | 'siguiente' | 'anterior' | null;

export type ValorEditado = string | number | null;

export interface OpcionCelda {
  valor: string;
  etiqueta: string;
  /** Cómo se ve en la lista y en la celda. Por defecto, la etiqueta. */
  contenido?: ReactNode;
}

/** En qué va lo que se escribió en una celda, y lo que dice mientras tanto. */
export interface MarcaCelda {
  va: MarcaCambio;
  /** Lo nuevo, ya dibujado. Si falló no lo hay: la celda vuelve a decir lo de antes. */
  dice?: ReactNode;
  valor?: ValorEditado;
  /** Lo que se lee al detenerse en ella: «No se guardó», «Sigue en 412». */
  pista: readonly string[];
}

/** Cuántos cambios esperan la red, para decirlo en la pantalla: «3 cambios por subir». */
export function usePorSubir(): number {
  return useSyncExternalStore(
    (avisar) => {
      document.addEventListener('ob:por-subir', avisar);
      return () => document.removeEventListener('ob:por-subir', avisar);
    },
    () => motor.filas.porSubir(),
  );
}

export function EditorCelda({
  nombre,
  inicial,
  letra,
  numerico,
  haySiguiente,
  onGuardar,
  onSalir,
}: {
  /** El nombre de la columna. */
  nombre: string;
  /** Lo que decía la celda; vacío si no decía nada. */
  inicial: string;
  /** La tecla con la que se empezó a escribir: reemplaza lo que había. */
  letra?: string;
  numerico?: boolean;
  haySiguiente: (atras: boolean) => boolean;
  onGuardar: (valor: ValorEditado) => void;
  onSalir: (hacia: SalidaCelda) => void;
}) {
  const campo = useRef<HTMLInputElement>(null);
  const hecho = useRef(false);
  const [texto, setTexto] = useState(letra ?? inicial);
  const [ilegible, setIlegible] = useState(false);

  useLayoutEffect(() => {
    campo.current?.focus({ preventScroll: true });
    if (letra === undefined) campo.current?.select();
  }, [letra]);

  // La cuenta asoma en la celda, al otro lado de lo que se escribe
  useLayoutEffect(() => {
    const celda = campo.current?.parentElement;
    const resultado = numerico ? motor.utilidades.resultadoDe(texto) : null;
    if (!celda || !resultado) return;
    celda.setAttribute('data-resultado', resultado);
    return () => celda.removeAttribute('data-resultado');
  }, [texto, numerico]);

  /** Guarda si cambió. Devuelve false si lo escrito no es un número: ahí se queda. */
  const guardar = (): boolean => {
    const escrito = texto.trim();
    const numero = numerico ? motor.utilidades.numeroEscrito(escrito) : null;
    if (numerico && escrito !== '' && numero === null) {
      setIlegible(true);
      return false;
    }
    hecho.current = true;
    const dicho = numerico && numero !== null ? formatearNumero(numero) : escrito;
    if (dicho !== inicial) onGuardar(numerico ? numero : escrito);
    return true;
  };

  const alTeclear = (e: KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (guardar()) onSalir('celda');
    } else if (e.key === 'Escape') {
      e.preventDefault();
      hecho.current = true;
      onSalir('celda');
    } else if (e.key === 'Tab' && haySiguiente(e.shiftKey)) {
      // En la última, Tab sigue su camino y al salir se guarda
      e.preventDefault();
      if (guardar()) onSalir(e.shiftKey ? 'anterior' : 'siguiente');
    }
  };

  return (
    <input
      ref={campo}
      type="text"
      className="ob-entrada ob-tabla__editor"
      aria-label={`${nombre}, editando`}
      aria-invalid={ilegible || undefined}
      inputMode={numerico ? 'decimal' : undefined}
      autoComplete="off"
      value={texto}
      onChange={(e) => {
        setTexto(e.target.value);
        setIlegible(false);
      }}
      onKeyDown={alTeclear}
      onBlur={() => {
        if (hecho.current) return;
        // Lo que no se puede leer no se guarda: vuelve lo que había
        guardar();
        hecho.current = true;
        onSalir(null);
      }}
    />
  );
}

/** La lista cuelga de la celda: la celda hace de selector. */
export function ListaCelda({
  celda,
  abierta,
  nombre,
  opciones,
  elegida,
  onElegir,
  onSalir,
}: {
  celda: HTMLElement;
  abierta: boolean;
  nombre: string;
  opciones: readonly OpcionCelda[];
  /** Lo que tiene la celda: el valor o la etiqueta de una opción. */
  elegida: string;
  onElegir: (opcion: OpcionCelda) => void;
  onSalir: (hacia: SalidaCelda) => void;
}) {
  const id = useId();
  const ancla = useRef(celda);
  const lista = useRef<HTMLDivElement>(null);
  const letras = useRef({ texto: '', reloj: 0 });
  const esLaPuesta = (o: OpcionCelda) => o.valor === elegida || o.etiqueta === elegida;
  const [activa, setActiva] = useState(() => Math.max(0, opciones.findIndex(esLaPuesta)));

  useLayoutEffect(() => {
    lista.current?.children[activa]?.scrollIntoView({ block: 'nearest' });
  }, [activa]);

  const elegir = (i: number, hacia: SalidaCelda) => {
    const opcion = opciones[i];
    if (!opcion) return;
    if (!esLaPuesta(opcion)) onElegir(opcion);
    onSalir(hacia);
  };

  const alTeclear = (e: KeyboardEvent) => {
    const n = opciones.length;
    let destino = {
      ArrowDown: (activa + 1) % n,
      ArrowUp: (activa - 1 + n) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab') {
      e.preventDefault();
      // La tecla con la que se abrió puede seguir abajo
      if (e.repeat) return;
      return elegir(activa, e.key !== 'Tab' ? 'celda' : e.shiftKey ? 'anterior' : 'siguiente');
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      clearTimeout(letras.current.reloj);
      letras.current.texto += normalizarTexto(e.key);
      letras.current.reloj = window.setTimeout(() => {
        letras.current.texto = '';
      }, 600);
      const i = opciones.findIndex((o) =>
        normalizarTexto(o.etiqueta).startsWith(letras.current.texto),
      );
      if (i >= 0) destino = i;
    }
    if (destino === undefined) return;
    e.preventDefault();
    setActiva(destino);
  };

  return (
    <Popover.Root open={abierta} onOpenChange={(si) => !si && onSalir(null)}>
      <Popover.Anchor virtualRef={ancla} />
      <Popover.Portal>
        <Popover.Content
          className="ob-lista-flotante min-w-(--radix-popover-trigger-width)"
          role="presentation"
          data-estado="abierto"
          align="start"
          sideOffset={6}
          collisionPadding={12}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            lista.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => {
            e.preventDefault();
            onSalir('celda');
          }}
        >
          <div
            ref={lista}
            className="ob-lista-flotante__opciones"
            role="listbox"
            tabIndex={-1}
            aria-label={nombre}
            aria-activedescendant={`${id}-${activa}`}
            onKeyDown={alTeclear}
          >
            {opciones.map((o, i) => (
              <div
                key={o.valor}
                id={`${id}-${i}`}
                className="ob-opcion"
                role="option"
                aria-selected={esLaPuesta(o)}
                data-activo={i === activa ? '' : undefined}
                onPointerMove={() => setActiva(i)}
                onClick={() => elegir(i, 'celda')}
              >
                <span className="ob-opcion__texto">{o.contenido ?? o.etiqueta}</span>
                <span className="ob-opcion__marca" aria-hidden>
                  <IconoCheck tamano={14} />
                </span>
              </div>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
