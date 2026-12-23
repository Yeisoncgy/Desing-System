import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { TransicionVista } from '../componentes/TransicionVista';
import { CLAVES_PREFERENCIA, guardarPreferencia, leerPreferencia } from '../lib/almacen';
import { useAtajo } from '../lib/atajos';
import { PANTALLA_ANGOSTA, useMedia } from '../lib/pantalla';
import { motor } from '../motor';
import { ProveedorPistas } from '../ui/pista';
import { BarraLateral, destinoDe } from './BarraLateral';
import { BarraSuperior } from './BarraSuperior';
import { type AccionesArmazon, ContextoArmazon } from './contexto';
import { PaletaComandos } from './PaletaComandos';
import type {
  AccionPie,
  ContadorNav,
  DestinoNavegacion,
  ElementoPaleta,
  EstadoPie,
  FuentePaleta,
  GrupoNavegacion,
  MarcaArmazon,
  PersonaArmazon,
} from './tipos';

/*
 * El armazón de una herramienta: barra lateral, barra superior, la hoja de trabajo, la paleta de
 * comandos (Ctrl K), plegar la barra (Ctrl B) y los avisos. Va una vez, en la raíz.
 *
 *   <Armazon marca={MARCA} navegacion={NAVEGACION} rutaActual={ruta} navegar={ir}
 *     contadores={{ '/pedidos': { n: 71, descripcion: 'pedidos abiertos' } }}
 *     fuentesPaleta={[{ id: 'pedidos', grupo: 'Pedidos', elementos: PEDIDOS_PALETA }]}>
 *     <PantallaActual />
 *   </Armazon>
 *
 * Funciona con cualquier enrutador: recibe la ruta y cómo navegar, y sus enlaces son direcciones de
 * verdad (`hrefDe`). La pestaña del navegador dice dónde se está: «Pedidos · Mi herramienta». Entre 760 y
 * 1100 px la barra lateral se pliega sola; por debajo es un panel que se abre con el botón de menú.
 */
export interface PropsArmazon {
  marca: MarcaArmazon;
  /** Los grupos de la barra lateral. También son el «Ir a» de la paleta. */
  navegacion: readonly GrupoNavegacion[];
  rutaActual: string;
  navegar: (ruta: string) => void;
  /** Dirección de una ruta para el atributo href. Por defecto, la propia ruta. */
  hrefDe?: (ruta: string) => string;
  /** Cuántos hay pendientes en cada destino, por su ruta. */
  contadores?: Readonly<Record<string, ContadorNav | null | undefined>>;
  /** Destinos que no van en la barra lateral pero sí en la paleta y en la miga: ajustes. */
  destinosExtra?: readonly DestinoNavegacion[];
  /** Un nivel más en la miga: «Informes › Ventas». */
  subnivel?: string | null;
  /** Quién la está usando, en el pie de la barra lateral. */
  persona?: PersonaArmazon;
  /** Una nota en el pie de la barra lateral. */
  estadoPie?: EstadoPie;
  accionesPie?: readonly AccionPie[];
  /** En la barra superior, antes del conmutador de tema. */
  accionesSuperior?: ReactNode;
  textoBuscador?: string;
  /** Lo que dice la paleta antes de escribir. */
  marcadorPaleta?: string;
  /** Acciones de la paleta que valen en toda la herramienta. */
  comandos?: readonly ElementoPaleta[];
  /** Datos que se buscan desde la paleta. */
  fuentesPaleta?: readonly FuentePaleta[];
  /** Cuándo se considera otra pantalla. Por defecto, cuando cambia la ruta. */
  claveVista?: string;
  /** La pantalla está llegando: el cursor del enlace activo parpadea. */
  cargando?: boolean;
  children: ReactNode;
}

/** Por debajo de este ancho la barra lateral se pliega sola. */
const PANTALLA_MEDIANA = '(max-width: 1240px)';
const NADA: readonly never[] = [];
const identidad = (ruta: string) => ruta;

export function Armazon({
  marca,
  navegacion,
  rutaActual,
  navegar,
  hrefDe = identidad,
  contadores,
  destinosExtra = NADA,
  subnivel,
  persona,
  estadoPie,
  accionesPie,
  accionesSuperior,
  textoBuscador = 'Buscar o ir a…',
  marcadorPaleta,
  comandos,
  fuentesPaleta,
  claveVista = rutaActual,
  cargando,
  children,
}: PropsArmazon) {
  const mediana = useMedia(PANTALLA_MEDIANA);
  const celular = useMedia(PANTALLA_ANGOSTA);
  const segunAncho = () =>
    !celular && (mediana || leerPreferencia(CLAVES_PREFERENCIA.lateral) === 'plegada');
  const [plegada, setPlegada] = useState(segunAncho);
  const [panel, setPanel] = useState(false);
  const [paleta, setPaleta] = useState(false);
  // Al cruzar un corte se vuelve a decidir; entre cortes manda la persona
  const [ancho, setAncho] = useState({ mediana, celular });
  if (ancho.mediana !== mediana || ancho.celular !== celular) {
    setAncho({ mediana, celular });
    setPlegada(segunAncho());
    if (!celular) setPanel(false);
  }

  const app = useRef<HTMLDivElement>(null);
  /** Quién tenía el foco antes de abrir el panel del celular. */
  const devolver = useRef<HTMLElement | null>(null);
  const alternarLateral = () => {
    if (celular) {
      devolver.current = document.activeElement as HTMLElement | null;
      setPanel(true);
      return;
    }
    // La hoja se corre por encima de la barra; el motor mide antes y después de este cambio
    const cambiar = () => {
      flushSync(() => setPlegada(!plegada));
      motor.recolocar();
    };
    if (app.current) motor.movimiento.lateral(app.current, !plegada, cambiar);
    guardarPreferencia(CLAVES_PREFERENCIA.lateral, plegada ? 'abierta' : 'plegada');
  };

  // Celular: la barra entra como un panel y se queda con el foco; al cerrarla, lo devuelve
  useEffect(() => {
    if (!panel) return;
    const lateral = app.current?.querySelector('.ob-lateral');
    const primero =
      lateral?.querySelector<HTMLElement>('.ob-lateral__enlace[aria-current="page"]') ??
      lateral?.querySelector<HTMLElement>('a, button');
    primero?.focus({ preventScroll: true });
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) setPanel(false);
    };
    document.addEventListener('keydown', alTeclear);
    return () => {
      document.removeEventListener('keydown', alTeclear);
      devolver.current?.focus({ preventScroll: true });
    };
  }, [panel]);

  useAtajo({ tecla: 'k', mod: true, enCampos: true }, () => {
    setPanel(false);
    setPaleta(!paleta);
  });
  useAtajo({ tecla: 'b', mod: true, enCampos: true }, () => {
    // Con una ventana delante, el armazón está quieto
    if (!panel && !app.current?.closest('[inert]')) alternarLateral();
  });

  const acciones: AccionesArmazon = {
    abrirPaleta: () => {
      setPanel(false);
      setPaleta(true);
    },
    alternarLateral,
    lateralPlegada: plegada,
    panelAbierto: panel,
    navegar,
    hrefDe,
    rutaActual,
  };
  const destinos = [...navegacion.flatMap((g) => g.destinos), ...destinosExtra];
  const destino = destinoDe(destinos, rutaActual);

  // Antes que los efectos de la página: si ella pone otro título, manda el suyo
  const pantalla = subnivel || destino?.nombre;
  useLayoutEffect(() => {
    document.title = pantalla ? `${pantalla} · ${marca.nombre}` : marca.nombre;
  }, [pantalla, marca.nombre]);

  return (
    <ContextoArmazon value={acciones}>
      <ProveedorPistas>
        <a
          className="ob-saltar"
          href="#contenido"
          inert={panel}
          onClick={(e) => {
            // Sin cambiar la dirección: con enrutado por hash, «#contenido» sería una ruta
            e.preventDefault();
            document.getElementById('contenido')?.focus();
          }}
        >
          Saltar al contenido
        </a>
        <div
          ref={app}
          className="ob-app"
          data-lateral={plegada ? 'plegada' : undefined}
          data-lateral-abierta={panel ? '' : undefined}
          onClick={(e) => {
            // El velo del panel es el ::after de .ob-app: un clic que llega a ella misma es fuera
            const objetivo = e.target as Element;
            if (panel && (objetivo === e.currentTarget || objetivo.closest('.ob-lateral a'))) {
              setPanel(false);
            }
          }}
        >
          <BarraLateral
            marca={marca}
            navegacion={navegacion}
            contadores={contadores}
            persona={persona}
            estadoPie={estadoPie}
            accionesPie={accionesPie}
            cargando={cargando}
          />
          <div className="ob-app__principal">
            <BarraSuperior
              nombre={marca.nombre}
              rutaInicio={marca.ruta}
              destino={destino}
              subnivel={subnivel}
              textoBuscador={textoBuscador}
              acciones={accionesSuperior}
            />
            <main className="ob-app__contenido" id="contenido" tabIndex={-1} inert={panel}>
              <TransicionVista clave={claveVista} orden={destinos.map((d) => d.ruta)}>
                {children}
              </TransicionVista>
            </main>
          </div>
        </div>
        <PaletaComandos
          abierta={paleta}
          onAbiertaCambio={setPaleta}
          destinos={destinos}
          comandos={comandos}
          fuentes={fuentesPaleta}
          marcador={marcadorPaleta}
        />
      </ProveedorPistas>
    </ContextoArmazon>
  );
}
