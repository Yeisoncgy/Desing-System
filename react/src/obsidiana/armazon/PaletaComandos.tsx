import { Command } from 'cmdk';
import { Dialog } from 'radix-ui';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import {
  type ComponenteIcono,
  IconoBuscar,
  IconoFlecha,
  IconoLateral,
  IconoLuna,
  IconoSol,
} from '../iconos';
import { formatearNumero } from '../lib/formato';
import { quienAbrio } from '../lib/nacer';
import { PANTALLA_ANGOSTA, useMedia } from '../lib/pantalla';
import { alternarTema, useTema } from '../lib/tema';
import { normalizarTexto } from '../lib/texto';
import { motor } from '../motor';
import { apartar, cerrarConAtras, regresar } from '../ui/capa';
import { Tecla, Teclas } from '../ui/tecla';
import { useArmazon } from './contexto';
import {
  type ElementoIndexado,
  filtrarPaleta,
  indexarPaleta,
  leerRecientes,
  recordarReciente,
  type ResultadoPaleta,
  type TramoHallado,
  useAccionesPantalla,
} from './registro';
import type { DestinoNavegacion, ElementoPaleta, FuentePaleta } from './tipos';

/*
 * Paleta de comandos (Ctrl K). Perdona tildes, mayúsculas y letras salteadas; sin nada escrito
 * enseña lo que se usó hace poco y lo que se puede hacer justo aquí: los botones de la cabecera de la
 * página y los de la barra de lo elegido entran solos, con su icono y su tecla. Se abre y se cierra sin
 * animación: se usa decenas de veces al día. <Armazon> ya la trae.
 *
 * La búsqueda la hace el kit y no cmdk: así es la misma del catálogo y cada grupo pinta como mucho
 * ocho. De cmdk son las flechas, el resaltado y los nombres para el lector de pantalla.
 */

const MAX_POR_GRUPO = 8;
const MAX_RECIENTES = 4;
const ACCIONES = 'Acciones';
const IR_A = 'Ir a';

/** Los textos se preparan una vez por arreglo: mientras los datos no cambien, no se repite. */
const indices = new WeakMap<readonly ElementoPaleta[], ElementoIndexado[]>();
function indiceDe(elementos: readonly ElementoPaleta[]): ElementoIndexado[] {
  let indice = indices.get(elementos);
  if (!indice) {
    indice = indexarPaleta(elementos);
    indices.set(elementos, indice);
  }
  return indice;
}

/** Con qué nombre se recuerda y se resalta un elemento. Es el mismo que usa el catálogo. */
const claveDe = (grupo: string, e: ElementoPaleta) => `${grupo}›${e.id}`;

interface GrupoPaleta {
  titulo: string;
  elementos: readonly ElementoPaleta[];
  /** Cuándo sale: solo al escribir, siempre, o solo mientras no hay nada escrito. */
  cuando?: 'siempre' | 'sin-escribir';
  /** Lleva una flecha a la derecha cuando está resaltado. */
  lleva?: boolean;
  verTodos?: (busqueda: string) => string;
}

interface GrupoVisible {
  titulo: string;
  filas: (ResultadoPaleta & { clave: string; lleva?: boolean })[];
  total: number;
  mejor: number;
  verTodos?: (busqueda: string) => string;
}

/** Lo que se ve con lo que hay escrito. */
function armarGrupos(grupos: readonly GrupoPaleta[], termino: string): GrupoVisible[] {
  const recientes = leerRecientes();
  const visibles: GrupoVisible[] = [];
  const puestos = new Set<string>();

  if (!termino && recientes.length) {
    const todos = new Map(
      grupos.flatMap((g) =>
        g.elementos.map((elemento) => [claveDe(g.titulo, elemento), { elemento, lleva: g.lleva }] as const),
      ),
    );
    const filas = recientes
      .flatMap((clave) => {
        const hallado = todos.get(clave);
        return hallado ? [{ ...hallado, clave, puntos: 0, tramos: [] }] : [];
      })
      .slice(0, MAX_RECIENTES);
    if (filas.length) visibles.push({ titulo: 'Reciente', filas, total: filas.length, mejor: 0 });
    for (const f of filas) puestos.add(f.clave);
  }

  for (const g of grupos) {
    if (termino ? g.cuando === 'sin-escribir' : !g.cuando) continue;
    const indice = indiceDe(g.elementos).filter(
      ({ elemento }) => !puestos.has(claveDe(g.titulo, elemento)),
    );
    const { resultados, total, mejor } = filtrarPaleta(indice, termino, MAX_POR_GRUPO, (e) =>
      recientes.includes(claveDe(g.titulo, e)),
    );
    if (!total) continue;
    const filas = resultados.map((r) => ({
      ...r,
      clave: claveDe(g.titulo, r.elemento),
      lleva: g.lleva,
    }));
    visibles.push({ titulo: g.titulo, filas, total, mejor, verTodos: g.verTodos });
  }
  // El grupo que mejor coincide encabeza
  return termino ? visibles.sort((a, b) => b.mejor - a.mejor) : visibles;
}

export interface PropsPaletaComandos {
  abierta: boolean;
  onAbiertaCambio: (abierta: boolean) => void;
  /** El grupo «Ir a». */
  destinos: readonly DestinoNavegacion[];
  /** Acciones de la herramienta, además de las de la pantalla y las del armazón. */
  comandos?: readonly ElementoPaleta[];
  /** Datos que se buscan: pedidos, clientes. */
  fuentes?: readonly FuentePaleta[];
  marcador?: string;
}

const NADA: readonly never[] = [];

export function PaletaComandos(props: PropsPaletaComandos) {
  const { abierta, onAbiertaCambio } = props;
  return (
    // Sin el modo modal de Radix: cambia estilos en toda la página al abrir. Lo de atrás se aparta
    // aquí mismo, como en las ventanas.
    <Dialog.Root modal={false} open={abierta} onOpenChange={onAbiertaCambio}>
      <Dialog.Portal>
        <Contenido {...props} />
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Contenido({
  onAbiertaCambio,
  destinos,
  comandos = NADA,
  fuentes = NADA,
  marcador = 'Buscar o ir a',
}: PropsPaletaComandos) {
  const { navegar, alternarLateral, lateralPlegada } = useArmazon();
  const tema = useTema();
  const celular = useMedia(PANTALLA_ANGOSTA);
  const accionesPantalla = useAccionesPantalla();
  const [busqueda, setBusqueda] = useState('');
  // Se mira una vez, al abrir: la página se queda quieta detrás
  const [deAqui] = useState(() =>
    motor.atajos.deAqui().map(
      (g): GrupoPaleta => ({
        titulo: g.titulo,
        cuando: 'siempre',
        elementos: g.elementos.map(({ alElegir, ...e }) => ({ ...e, accion: alElegir })),
      }),
    ),
  );
  const velo = useRef<HTMLDivElement>(null);
  const capa = useRef<HTMLDivElement>(null);
  const cerrar = useRef(onAbiertaCambio);
  useLayoutEffect(() => {
    cerrar.current = onAbiertaCambio;
  });
  useLayoutEffect(() => {
    const lanzador = quienAbrio();
    const devolver = apartar(velo.current, capa.current);
    const olvidar = cerrarConAtras(() => cerrar.current(false));
    return () => {
      olvidar();
      devolver();
      regresar(lanzador);
    };
  }, []);

  const delArmazon: ElementoPaleta[] = [
    {
      id: 'tema',
      titulo: tema === 'claro' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro',
      claves: 'tema apariencia modo claro oscuro',
      icono: tema === 'claro' ? IconoLuna : IconoSol,
      accion: alternarTema,
    },
  ];
  if (!celular) {
    delArmazon.push({
      id: 'lateral',
      titulo: lateralPlegada ? 'Desplegar barra lateral' : 'Plegar barra lateral',
      claves: 'barra lateral menú navegación',
      icono: IconoLateral,
      atajo: ['Ctrl', 'B'],
      accion: alternarLateral,
    });
  }
  const yaEstan = new Set(deAqui.flatMap((g) => g.elementos.map((e) => e.titulo)));
  const deFuentes = (sinEscribir: boolean) =>
    fuentes
      .filter((f) => Boolean(f.sinEscribir) === sinEscribir)
      .map(
        (f): GrupoPaleta => ({
          titulo: f.grupo,
          elementos: f.elementos,
          verTodos: f.verTodos,
          cuando: sinEscribir ? 'sin-escribir' : undefined,
        }),
      );
  const grupos: GrupoPaleta[] = [
    ...deAqui,
    ...deFuentes(true),
    {
      titulo: IR_A,
      cuando: 'siempre',
      lleva: true,
      elementos: destinos.map((d) => ({
        id: d.nombre,
        titulo: d.nombre,
        claves: d.claves,
        icono: d.icono,
        ir: d.ruta,
      })),
    },
    {
      titulo: ACCIONES,
      cuando: 'siempre',
      // Lo que ya salió con los botones de la página no se repite
      elementos: [...accionesPantalla, ...comandos, ...delArmazon].filter((e) => !yaEstan.has(e.titulo)),
    },
    ...deFuentes(false),
  ];
  const termino = normalizarTexto(busqueda);
  const visibles = armarGrupos(grupos, termino);

  // Siempre hay algo resaltado: lo primero que se ve cada vez que cambia lo escrito
  const primera = visibles[0]?.filas[0]?.clave ?? '';
  const [resaltada, setResaltada] = useState(primera);
  const [antes, setAntes] = useState({ termino, primera });
  if (antes.termino !== termino || antes.primera !== primera) {
    setAntes({ termino, primera });
    setResaltada(primera);
  }

  const ejecutar = (accion: () => void) => {
    onAbiertaCambio(false);
    // Después de cerrar, para que el foco vuelva antes a su sitio
    requestAnimationFrame(accion);
  };
  const elegir = (clave: string, { ir, accion }: ElementoPaleta) => {
    recordarReciente(clave);
    ejecutar(() => (ir === undefined ? accion?.() : navegar(ir)));
  };

  return (
    <>
      <div
        ref={velo}
        className="ob-velo ob-velo--paleta"
        aria-hidden
        onPointerDown={() => onAbiertaCambio(false)}
      />
      <Dialog.Content
        ref={capa}
        className="ob-paleta"
        aria-modal="true"
        aria-describedby={undefined}
        // La búsqueda es el único control con foco
        onKeyDown={(e) => {
          if (e.key === 'Tab') e.preventDefault();
        }}
        onInteractOutside={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <Dialog.Title className="ob-solo-lector">Paleta de comandos</Dialog.Title>
        <Command
          shouldFilter={false}
          loop
          vimBindings={false}
          label="Paleta de comandos"
          value={resaltada}
          onValueChange={setResaltada}
        >
          <div className="ob-paleta__buscar">
            <IconoBuscar tamano={18} />
            <Command.Input
              className="ob-paleta__entrada"
              aria-label={marcador}
              placeholder={marcador}
              value={busqueda}
              onValueChange={setBusqueda}
            />
            <Tecla tamano="sm">Esc</Tecla>
          </div>
          <Command.List className="ob-paleta__lista" label="Resultados">
            {visibles.length === 0 ? (
              <div className="ob-paleta__vacio" role="presentation">
                {`Nada coincide con «${busqueda.trim()}»`}
              </div>
            ) : null}
            {visibles.map((g) => (
              <Command.Group
                key={g.titulo}
                className="ob-paleta__grupo"
                heading={<div className="ob-paleta__grupo-titulo">{g.titulo}</div>}
              >
                {g.filas.map(({ elemento, clave, tramos, lleva }) => (
                  <Fila
                    key={clave}
                    clave={clave}
                    icono={elemento.icono}
                    iconoHtml={elemento.iconoHtml}
                    titulo={<Resaltado texto={elemento.titulo} tramos={tramos} />}
                    subtitulo={elemento.subtitulo}
                    atajo={elemento.atajo}
                    lleva={lleva}
                    onElegir={() => elegir(clave, elemento)}
                  />
                ))}
                {g.total > g.filas.length && g.verTodos ? (
                  <Fila
                    clave={`ver-todos›${g.titulo}`}
                    icono={IconoBuscar}
                    titulo={`Ver las ${formatearNumero(g.total)} coincidencias en ${g.titulo.toLowerCase()}`}
                    tenue
                    lleva
                    onElegir={() => {
                      const ruta = g.verTodos?.(busqueda.trim());
                      if (ruta !== undefined) ejecutar(() => navegar(ruta));
                    }}
                  />
                ) : null}
              </Command.Group>
            ))}
          </Command.List>
          <div className="ob-paleta__pie" aria-hidden>
            <span>
              <Tecla tamano="sm">↑</Tecla>
              <Tecla tamano="sm">↓</Tecla>
              para moverte
            </span>
            <span>
              <Tecla tamano="sm">Enter</Tecla>
              para elegir
            </span>
            <span>
              <Teclas teclas={['Ctrl', 'K']} />
              abre y cierra
            </span>
          </div>
        </Command>
      </Dialog.Content>
    </>
  );
}

/**
 * Un texto con lo que coincide subrayado por el cursor. Con `coincidencia` sirve para una lista propia
 * que busque igual que la paleta:
 *
 *   const h = coincidencia(cliente, busqueda);   // null si no coincide; h.puntos dice cuánto se parece
 *   <span className="ob-paleta__titulo"><Resaltado texto={cliente} tramos={h.tramos} /></span>
 */
export function Resaltado({ texto, tramos }: { texto: string; tramos: readonly TramoHallado[] }) {
  // Si al quitar las tildes cambió el largo, los tramos no caen en su sitio: se deja sin subrayar
  if (!tramos.length || normalizarTexto(texto).length !== texto.length) return texto;
  const partes: ReactNode[] = [];
  let fin = 0;
  for (const [a, b] of tramos) {
    partes.push(texto.slice(fin, a), <mark key={a}>{texto.slice(a, b)}</mark>);
    fin = b;
  }
  partes.push(texto.slice(fin));
  return partes;
}

function Fila({
  clave,
  icono: Icono,
  iconoHtml,
  titulo,
  subtitulo,
  atajo,
  lleva,
  tenue,
  onElegir,
}: {
  clave: string;
  icono?: ComponenteIcono;
  iconoHtml?: string;
  titulo: ReactNode;
  subtitulo?: string;
  atajo?: readonly string[];
  lleva?: boolean;
  tenue?: boolean;
  onElegir: () => void;
}) {
  return (
    <Command.Item value={clave} className="ob-paleta__elemento" onSelect={onElegir}>
      {Icono ? (
        <span className="ob-paleta__icono">
          <Icono tamano={16} />
        </span>
      ) : iconoHtml ? (
        <span className="ob-paleta__icono" dangerouslySetInnerHTML={{ __html: iconoHtml }} />
      ) : null}
      <span className={tenue ? 'ob-paleta__titulo ob-texto-2' : 'ob-paleta__titulo'}>{titulo}</span>
      {subtitulo ? <span className="ob-paleta__subtitulo">{subtitulo}</span> : null}
      <span className="ob-paleta__detalle">{lleva ? <IconoFlecha tamano={14} /> : null}</span>
      {atajo ? <Teclas teclas={atajo} /> : null}
    </Command.Item>
  );
}
