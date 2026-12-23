import { Command } from 'cmdk';
import { Popover } from 'radix-ui';
import { type ReactNode, useState } from 'react';
import { IconoBuscar, IconoCheck, IconoFlechas } from '../iconos';
import { useCanto } from '../lib/canto';
import { cn } from '../lib/cn';
import { normalizarTexto } from '../lib/texto';
import { useControlDeCampo } from './campo';

/*
 * Combobox: elegir entre muchas opciones escribiendo. La búsqueda perdona tildes y mayúsculas.
 *
 *   <Combobox aria-label="Cliente" valor={cliente} onCambio={setCliente}
 *     opciones={[{ valor: 'altamira', etiqueta: 'Altamira', meta: '128' }]} />
 *
 * Varias a la vez: <ComboboxVarios valores={ciudades} onCambio={setCiudades} … />
 */

export interface OpcionCombobox {
  valor: string;
  etiqueta: string;
  /** Texto atenuado a la derecha: un código, un conteo. También se puede buscar. */
  meta?: ReactNode;
  /** Más palabras por las que se puede encontrar. */
  claves?: string;
  deshabilitada?: boolean;
}

interface PropsComunes {
  opciones: readonly OpcionCombobox[];
  marcador?: string;
  marcadorBusqueda?: string;
  textoVacio?: string;
  /** Permite crear un valor con lo que se escribió. */
  onCrear?: (texto: string) => void;
  deshabilitado?: boolean;
  invalido?: boolean;
  /** En un <Formulario>, no se envía sin elegir. El motivo va en <Campo siFalla>. */
  requerido?: boolean;
  id?: string;
  className?: string;
  tamano?: 'sm' | 'md';
  'aria-label'?: string;
  'aria-describedby'?: string;
}

export interface PropsCombobox extends PropsComunes {
  valor: string | null;
  onCambio: (valor: string | null) => void;
  /** Elegir la que ya estaba la deja sin valor. */
  permitirVaciar?: boolean;
}

export interface PropsComboboxVarios extends PropsComunes {
  valores: readonly string[];
  onCambio: (valores: string[]) => void;
}

/** Filtro para cmdk: coincidencia literal, sin tildes ni mayúsculas. */
export function filtroLiteral(valor: string, busqueda: string, claves?: string[]): number {
  const termino = normalizarTexto(busqueda);
  if (!termino) return 1;
  return normalizarTexto([valor, ...(claves ?? [])].join(' ')).includes(termino) ? 1 : 0;
}

// El valor es interno (un id): se busca por lo que se lee
const filtrar = (_: string, busqueda: string, claves?: string[]) =>
  filtroLiteral('', busqueda, claves);

export function Combobox({ valor, onCambio, permitirVaciar = true, ...props }: PropsCombobox) {
  return (
    <Base
      {...props}
      elegidas={valor === null ? [] : [valor]}
      onElegir={(v) => onCambio(v === valor && permitirVaciar ? null : v)}
    />
  );
}

/** Igual, con varias a la vez: la lista no se cierra al elegir. */
export function ComboboxVarios({ valores, onCambio, ...props }: PropsComboboxVarios) {
  return (
    <Base
      {...props}
      varias
      elegidas={valores}
      onElegir={(v) =>
        onCambio(valores.includes(v) ? valores.filter((x) => x !== v) : [...valores, v])
      }
    />
  );
}

function Base({
  elegidas,
  onElegir,
  varias,
  opciones,
  marcador = 'Seleccionar',
  marcadorBusqueda = 'Buscar',
  textoVacio = 'Sin resultados',
  onCrear,
  deshabilitado,
  invalido,
  requerido,
  className,
  tamano = 'md',
  ...props
}: PropsComunes & {
  elegidas: readonly string[];
  onElegir: (valor: string) => void;
  varias?: boolean;
}) {
  const [abierto, setAbierto] = useState(false);
  const [margen, mirar] = useCanto();
  const [busqueda, setBusqueda] = useState('');
  const control = useControlDeCampo({ ...props, 'aria-invalid': invalido || undefined });
  const puestas = opciones.filter((o) => elegidas.includes(o.valor));
  const escrito = busqueda.trim();
  const hayExacta = opciones.some((o) => normalizarTexto(o.etiqueta) === normalizarTexto(escrito));

  const abrir = (si: boolean) => {
    setAbierto(si);
    if (!si) setBusqueda('');
  };

  return (
    <Popover.Root open={abierto} onOpenChange={abrir}>
      <div
        className={cn('ob-selector-caja', tamano === 'sm' && 'ob-selector-caja--sm', className)}
        data-ob-listo=""
      >
        <Popover.Trigger
          {...props}
          {...control}
          role="combobox"
          aria-haspopup="listbox"
          disabled={deshabilitado}
          className="ob-selector__disparador"
          data-vacio={puestas.length ? undefined : ''}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            e.preventDefault();
            abrir(true);
          }}
        >
          <span className="ob-selector__valor">
            {puestas.length ? puestas.map((o) => o.etiqueta).join(', ') : marcador}
          </span>
          {varias && puestas.length > 1 ? (
            <span className="ob-selector__cuenta">{puestas.length}</span>
          ) : null}
          <span className="ob-selector__chevron" aria-hidden>
            <IconoFlechas tamano={14} />
          </span>
        </Popover.Trigger>
        {/* La regla de HTML necesita un control que la lleve */}
        {requerido ? (
          <input
            className="ob-solo-lector"
            tabIndex={-1}
            aria-hidden
            required
            value={elegidas.join()}
            onChange={() => {}}
          />
        ) : null}
      </div>
      <Popover.Portal>
        <Popover.Content
          ref={mirar}
          className="ob-lista-flotante w-[max(240px,var(--radix-popover-trigger-width))]"
          data-estado="abierto"
          align="start"
          sideOffset={6}
          collisionPadding={margen}
          aria-label={props['aria-label'] ?? 'Opciones'}
        >
          <Command
            filter={filtrar}
            loop
            vimBindings={false}
            defaultValue={puestas[0]?.valor}
            label={marcadorBusqueda}
          >
            <div className="ob-lista-flotante__buscar">
              <IconoBuscar tamano={14} />
              <Command.Input
                value={busqueda}
                onValueChange={setBusqueda}
                placeholder={marcadorBusqueda}
              />
            </div>
            <Command.List
              className="ob-lista-flotante__opciones"
              label={props['aria-label'] ?? 'Opciones'}
            >
              <Command.Empty className="ob-lista-flotante__vacio">{textoVacio}</Command.Empty>
              {opciones.map((o) => (
                <Command.Item
                  key={o.valor}
                  value={o.valor}
                  keywords={[o.etiqueta, o.claves ?? '', typeof o.meta === 'string' ? o.meta : '']}
                  disabled={o.deshabilitada}
                  className="ob-opcion"
                  aria-checked={elegidas.includes(o.valor)}
                  onSelect={() => {
                    onElegir(o.valor);
                    if (!varias) abrir(false);
                  }}
                >
                  <span className="ob-opcion__texto">{o.etiqueta}</span>
                  {o.meta ? <span className="ob-opcion__meta">{o.meta}</span> : null}
                  <span className="ob-opcion__marca" aria-hidden>
                    <IconoCheck tamano={14} />
                  </span>
                </Command.Item>
              ))}
              {onCrear && escrito && !hayExacta ? (
                <Command.Item
                  value={`\u0000crear ${escrito}`}
                  forceMount
                  className="ob-opcion ob-opcion--crear"
                  onSelect={() => {
                    onCrear(escrito);
                    if (!varias) abrir(false);
                    else setBusqueda('');
                  }}
                >
                  <span className="ob-opcion__texto">{`Crear «${escrito}»`}</span>
                </Command.Item>
              ) : null}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
