import type { ReactNode } from 'react';
import { Miga, type TramoMiga } from '../componentes/Navegacion';
import { IconoBuscar, IconoMenu } from '../iconos';
import { BotonIcono } from '../ui/boton';
import { Tecla } from '../ui/tecla';
import { useArmazon } from './contexto';
import { InterruptorTema } from './InterruptorTema';
import type { DestinoNavegacion } from './tipos';

/*
 * Barra superior: dónde se está, el buscador que abre la paleta y, a la derecha, lo propio de la
 * herramienta y el conmutador de tema. <Armazon> ya la trae.
 */
export interface PropsBarraSuperior {
  /** Nombre de la herramienta: el primer tramo de la miga. */
  nombre: string;
  /** Adónde lleva ese tramo. Por defecto, '/'. */
  rutaInicio?: string;
  /** Dónde se está; null si la ruta no es de nadie. */
  destino?: DestinoNavegacion | null;
  /** Un nivel más: «Informes › Ventas». */
  subnivel?: string | null;
  textoBuscador?: string;
  /** A la derecha, antes del conmutador de tema: un menú, un botón. */
  acciones?: ReactNode;
}

export function BarraSuperior({
  nombre,
  rutaInicio = '/',
  destino,
  subnivel,
  textoBuscador = 'Buscar o ir a…',
  acciones,
}: PropsBarraSuperior) {
  const { abrirPaleta, alternarLateral, panelAbierto, navegar, hrefDe } = useArmazon();
  const tramo = (etiqueta: string, ruta: string): TramoMiga => ({
    etiqueta,
    href: hrefDe(ruta),
    alIr: () => navegar(ruta),
  });
  const camino: TramoMiga[] = [tramo(nombre, rutaInicio)];
  if (destino) camino.push(tramo(destino.nombre, destino.ruta));
  if (destino && subnivel) camino.push({ etiqueta: subnivel });

  return (
    <header className="ob-superior" inert={panelAbierto}>
      <BotonIcono
        etiqueta="Abrir el menú"
        className="ob-superior__menu"
        aria-expanded={panelAbierto}
        onClick={alternarLateral}
      >
        <IconoMenu tamano={18} />
      </BotonIcono>
      <Miga camino={camino} />
      <button
        type="button"
        className="ob-buscador"
        data-ob-paleta-abrir=""
        aria-label={`${textoBuscador} (Ctrl K)`}
        aria-keyshortcuts="Control+K"
        onClick={abrirPaleta}
      >
        <IconoBuscar tamano={16} />
        <span className="ob-buscador__texto">{textoBuscador}</span>
        <span className="ob-buscador__atajo" aria-hidden>
          <Tecla tamano="sm">Ctrl</Tecla>
          <Tecla tamano="sm">K</Tecla>
        </span>
      </button>
      <div className="ob-superior__acciones">
        {acciones}
        {acciones ? <span className="ob-superior__divisor" aria-hidden /> : null}
        <InterruptorTema />
      </div>
    </header>
  );
}
