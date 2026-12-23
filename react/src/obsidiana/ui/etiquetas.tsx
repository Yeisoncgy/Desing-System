import { Popover } from 'radix-ui';
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { IconoCerrar } from '../iconos';
import { cn } from '../lib/cn';
import { normalizarTexto } from '../lib/texto';
import { motor } from '../motor';
import { useControlDeCampo } from './campo';

/*
 * Entrada de etiquetas: un campo que guarda varias palabras como fichas. Enter, coma o Tab agregan;
 * Retroceso con el campo vacío se lleva la última; las flechas recorren las fichas y Suprimir quita
 * la enfocada. Pegar «a, b, c» agrega las tres. Si ya está puesta, se enciende la que hay.
 *
 *   <Etiquetas valores={etiquetas} onCambio={setEtiquetas} sugerencias={['urgente', 'frágil']} />
 */
export interface PropsEtiquetas {
  valores: readonly string[];
  onCambio: (valores: string[]) => void;
  sugerencias?: readonly string[];
  /** Se ve solo mientras no hay ninguna. */
  marcador?: string;
  /** Con false solo se puede elegir de las sugerencias. */
  permitirNuevas?: boolean;
  deshabilitado?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

const MAXIMO = 8;

export function Etiquetas({
  valores,
  onCambio,
  sugerencias = [],
  marcador = 'Agregar',
  permitirNuevas = true,
  deshabilitado,
  className,
  ...props
}: PropsEtiquetas) {
  const caja = useRef<HTMLDivElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const [texto, setTexto] = useState('');
  const [abierta, setAbierta] = useState(false);
  const [activo, setActivo] = useState(-1);
  const [repetida, setRepetida] = useState<string | null>(null);
  const [nuevas, setNuevas] = useState<ReadonlySet<string>>(new Set());
  const idLista = useId();
  const control = useControlDeCampo(props);

  useEffect(() => {
    if (repetida === null) return;
    const reloj = setTimeout(() => setRepetida(null), 640);
    return () => clearTimeout(reloj);
  }, [repetida]);

  const buscado = normalizarTexto(texto);
  const puestas = valores.map(normalizarTexto);
  const opciones: { texto: string; crear?: boolean }[] = sugerencias
    .filter((s) => !puestas.includes(normalizarTexto(s)) && normalizarTexto(s).includes(buscado))
    .slice(0, MAXIMO)
    .map((s) => ({ texto: s }));
  if (
    permitirNuevas &&
    buscado &&
    !puestas.includes(buscado) &&
    !sugerencias.some((s) => normalizarTexto(s) === buscado)
  ) {
    opciones.push({ texto: texto.trim(), crear: true });
  }
  const visible = abierta && opciones.length > 0;

  const agregar = (crudo: string) => {
    const lista = [...valores];
    const recien = new Set(nuevas);
    for (const parte of crudo.split(/[,;\n]/)) {
      const v = parte.trim().replace(/\s+/g, ' ');
      if (!v) continue;
      const igual = lista.find((x) => normalizarTexto(x) === normalizarTexto(v));
      if (igual !== undefined) {
        setRepetida(igual);
        motor.anunciar(`${v} ya está`);
        continue;
      }
      const propuesta = sugerencias.find((s) => normalizarTexto(s) === normalizarTexto(v));
      if (!permitirNuevas && propuesta === undefined) continue;
      lista.push(propuesta ?? v);
      recien.add(propuesta ?? v);
    }
    setNuevas(recien);
    setTexto('');
    setActivo(-1);
    if (lista.length !== valores.length) onCambio(lista);
  };

  const fichas = () => Array.from(caja.current?.querySelectorAll<HTMLElement>('.ob-ficha') ?? []);
  const quitar = (indice: number, seguirEnFichas: boolean) => {
    const v = valores[indice];
    if (v === undefined) return;
    motor.anunciar(`Quitada ${v}`);
    onCambio(valores.filter((_, i) => i !== indice));
    // El vecino ocupa el sitio de la que se fue; si no queda ninguna, se sigue escribiendo
    requestAnimationFrame(() => {
      const quedan = fichas();
      const vecina = quedan[Math.min(indice, quedan.length - 1)];
      (seguirEnFichas && vecina ? vecina : entrada.current)?.focus();
    });
  };

  const alEscribir = (e: KeyboardEvent<HTMLInputElement>) => {
    const n = opciones.length;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && n) {
      e.preventDefault();
      if (!abierta) setAbierta(true);
      else setActivo(e.key === 'ArrowDown' ? (activo + 1) % n : (activo - 1 + n) % n);
    } else if (e.key === 'Enter' || (e.key === 'Tab' && texto.trim())) {
      const elegida = visible ? opciones[activo]?.texto : undefined;
      if (!(elegida ?? texto).trim()) return;
      e.preventDefault();
      agregar(elegida ?? texto);
    } else if (e.key === 'Escape' && visible) {
      e.preventDefault();
      setAbierta(false);
    } else if (e.key === 'Backspace' && !texto && valores.length) {
      quitar(valores.length - 1, false);
    } else if (e.key === 'ArrowLeft' && e.currentTarget.selectionStart === 0 && valores.length) {
      e.preventDefault();
      setAbierta(false);
      fichas().at(-1)?.focus();
    }
  };
  const enFicha = (e: KeyboardEvent, indice: number) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      quitar(indice, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      fichas()[Math.max(0, indice - 1)]?.focus();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      (fichas()[indice + 1] ?? entrada.current)?.focus();
    }
  };

  return (
    <Popover.Root open={visible} onOpenChange={setAbierta}>
      <Popover.Anchor asChild>
        <div
          ref={caja}
          className={cn('ob-etiquetas', className)}
          onClick={(e) => {
            if (!(e.target as Element).closest('.ob-ficha')) entrada.current?.focus();
          }}
        >
          {valores.map((v, i) => (
            <span
              key={v}
              className="ob-ficha"
              tabIndex={-1}
              data-estado={nuevas.has(v) ? 'entrando' : undefined}
              data-repetida={v === repetida ? '' : undefined}
              onKeyDown={(e) => enFicha(e, i)}
            >
              {v}
              <button
                type="button"
                className="ob-ficha__cerrar"
                tabIndex={-1}
                aria-label={`Quitar ${v}`}
                disabled={deshabilitado}
                onClick={() => quitar(i, false)}
              >
                <IconoCerrar tamano={12} />
              </button>
            </span>
          ))}
          <input
            aria-label={control.id ? undefined : 'Agregar etiqueta'}
            {...props}
            {...control}
            ref={entrada}
            className="ob-etiquetas__entrada"
            role="combobox"
            aria-controls={idLista}
            aria-expanded={visible}
            aria-autocomplete="list"
            aria-activedescendant={visible && activo >= 0 ? `${idLista}-${activo}` : undefined}
            autoComplete="off"
            placeholder={valores.length ? undefined : marcador}
            disabled={deshabilitado}
            value={texto}
            onChange={(e) => {
              const nuevo = e.target.value;
              if (/[,;]/.test(nuevo)) return agregar(nuevo);
              setTexto(nuevo);
              setAbierta(true);
              setActivo(nuevo.trim() ? 0 : -1);
            }}
            onPaste={(e) => {
              const pegado = e.clipboardData.getData('text');
              if (!/[,;\n]/.test(pegado)) return;
              e.preventDefault();
              agregar(texto + pegado);
            }}
            onFocus={() => setAbierta(true)}
            onBlur={() => setAbierta(false)}
            onKeyDown={alEscribir}
          />
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          className="ob-lista-flotante min-w-(--radix-popover-trigger-width)"
          data-estado="abierto"
          align="start"
          sideOffset={6}
          collisionPadding={12}
          role="presentation"
          // El foco se queda en el campo: la lista solo propone
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (caja.current?.contains(e.target as Node)) e.preventDefault();
          }}
          onPointerDown={(e) => e.preventDefault()}
        >
          <div
            className="ob-lista-flotante__opciones"
            role="listbox"
            id={idLista}
            aria-label="Sugerencias"
          >
            {opciones.map((o, i) => (
              <div
                key={o.texto}
                id={`${idLista}-${i}`}
                role="option"
                aria-selected={false}
                tabIndex={-1}
                className={cn('ob-opcion', o.crear && 'ob-opcion--crear')}
                data-activo={i === activo ? '' : undefined}
                onPointerMove={() => i !== activo && setActivo(i)}
                onClick={() => agregar(o.texto)}
              >
                <span className="ob-opcion__texto">
                  {o.crear ? `Crear «${o.texto}»` : o.texto}
                </span>
              </div>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
