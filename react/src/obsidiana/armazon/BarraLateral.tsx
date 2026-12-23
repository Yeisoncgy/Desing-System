import { useLayoutEffect, useRef } from 'react';
import { IconoLateral } from '../iconos';
import { formatearNumero } from '../lib/formato';
import { useIndicador } from '../lib/indicador';
import { motor } from '../motor';
import { Avatar, inicialesDe } from '../ui/insignia';
import { Pista } from '../ui/pista';
import { Enlace, rutaCoincide, useArmazon } from './contexto';
import type {
  AccionPie,
  ContadorNav,
  DestinoNavegacion,
  EstadoPie,
  GrupoNavegacion,
  MarcaArmazon,
  PersonaArmazon,
} from './tipos';

/*
 * Barra lateral. La página donde se está se escribe como el logo, con el cursor detrás. Se pliega a
 * solo iconos y, en un celular, es un panel que entra por la izquierda. <Armazon> ya la trae.
 */

const ATAJO_PLEGAR = ['Ctrl', 'B'];

/** El destino más específico gana: /informes/ventas antes que /informes. */
export function destinoDe(
  destinos: readonly DestinoNavegacion[],
  ruta: string,
): DestinoNavegacion | null {
  let mejor: DestinoNavegacion | null = null;
  for (const d of destinos) {
    if (rutaCoincide(d.ruta, ruta) && d.ruta.length > (mejor?.ruta.length ?? -1)) mejor = d;
  }
  return mejor;
}

export interface PropsBarraLateral {
  marca: MarcaArmazon;
  navegacion: readonly GrupoNavegacion[];
  contadores?: Readonly<Record<string, ContadorNav | null | undefined>>;
  persona?: PersonaArmazon;
  estadoPie?: EstadoPie;
  accionesPie?: readonly AccionPie[];
  /** La pantalla está llegando: el cursor del enlace activo parpadea. */
  cargando?: boolean;
}

export function BarraLateral({
  marca,
  navegacion,
  contadores,
  persona,
  estadoPie,
  accionesPie = [],
  cargando,
}: PropsBarraLateral) {
  const { lateralPlegada: plegada, panelAbierto, alternarLateral, rutaActual } = useArmazon();
  const activa = destinoDe(navegacion.flatMap((g) => g.destinos), rutaActual)?.ruta;
  const { caja, pieza } = useIndicador<HTMLElement>('[aria-current="page"]', activa);
  const aside = useRef<HTMLElement>(null);

  // El enlace activo queda siempre a la vista, aunque la lista sea más larga que la pantalla
  useLayoutEffect(() => {
    motor.movimiento.asomar();
  }, [activa, plegada, panelAbierto]);

  /** Plegar esconde el botón que se pulsó: con el teclado, el foco pasa al que lo reemplaza. */
  const alternar = (conTeclado: boolean) => {
    alternarLateral();
    if (!conTeclado) return;
    requestAnimationFrame(() => {
      const botones = aside.current?.querySelectorAll<HTMLElement>('.ob-lateral__plegar') ?? [];
      [...botones].find((b) => b.getClientRects().length)?.focus();
    });
  };

  const IconoEstado = estadoPie?.icono;
  const notaCompleta = [estadoPie?.titulo, estadoPie?.detalle].filter(Boolean).join(' · ');
  return (
    <aside ref={aside} className="ob-lateral" aria-label="Navegación principal">
      <div className="ob-lateral__marca">
        <Enlace
          ruta={marca.ruta ?? '/'}
          className="ob-lateral__logo"
          aria-label={`${marca.nombre}, ir al inicio`}
        >
          <span className="ob-lateral__simbolo" data-solo="plegada">
            {marca.simbolo}
          </span>
          <span className="ob-lateral__logo-texto">{marca.completa}</span>
        </Enlace>
        <Pista contenido="Plegar" atajo={ATAJO_PLEGAR} lado="right">
          <button
            type="button"
            className="ob-lateral__plegar"
            data-ob-plegar=""
            data-solo="desplegada"
            aria-label="Plegar barra lateral"
            aria-expanded={!plegada}
            aria-keyshortcuts="Control+B"
            onClick={(e) => alternar(e.detail === 0)}
          >
            <IconoLateral tamano={16} />
          </button>
        </Pista>
      </div>

      <nav ref={caja} className="ob-lateral__nav" aria-label="Secciones" data-ob-listo="">
        <span ref={pieza} className="ob-lateral__indicador" aria-hidden />
        {navegacion.map((grupo, i) => (
          <div
            key={grupo.nombre}
            className="ob-lateral__grupo"
            role="group"
            aria-label={grupo.nombre || undefined}
          >
            {i > 0 ? <span className="ob-lateral__separador" aria-hidden /> : null}
            {grupo.nombre ? (
              <div className="ob-lateral__grupo-titulo" aria-hidden>
                {grupo.nombre}
              </div>
            ) : null}
            {grupo.destinos.map((d) => (
              <EnlaceLateral
                key={d.ruta}
                destino={d}
                activo={d.ruta === activa}
                cargando={cargando}
                plegada={plegada}
                contador={contadores?.[d.ruta]}
              />
            ))}
          </div>
        ))}
      </nav>

      {plegada || persona || estadoPie || accionesPie.length ? (
        <div className="ob-lateral__pie">
          <Pista contenido="Desplegar" atajo={ATAJO_PLEGAR} lado="right">
            <button
              type="button"
              className="ob-lateral__plegar"
              data-ob-plegar=""
              data-solo="plegada"
              aria-label="Desplegar barra lateral"
              aria-expanded={!plegada}
              aria-keyshortcuts="Control+B"
              onClick={(e) => alternar(e.detail === 0)}
            >
              <IconoLateral tamano={16} />
            </button>
          </Pista>
          {estadoPie && IconoEstado ? (
            <Pista contenido={notaCompleta} lado="right" activa={plegada}>
              {/* Plegada es solo un icono: se puede enfocar para leer lo que dice */}
              <div
                className="ob-lateral__nota"
                role={plegada ? 'img' : undefined}
                aria-label={plegada ? notaCompleta : undefined}
                tabIndex={plegada ? 0 : undefined}
              >
                <IconoEstado tamano={16} />
                <span className="ob-lateral__nota-cuerpo">
                  <span className="ob-lateral__nota-titulo">{estadoPie.titulo}</span>
                  {estadoPie.detalle ? (
                    <span className="ob-lateral__nota-texto">{estadoPie.detalle}</span>
                  ) : null}
                </span>
              </div>
            </Pista>
          ) : null}
          {accionesPie.map((a) => (
            <Pista key={a.id} contenido={a.etiqueta} lado="right" activa={plegada}>
              <button
                type="button"
                className="ob-lateral__accion"
                aria-label={plegada ? a.etiqueta : undefined}
                aria-pressed={a.activa}
                onClick={a.alSeleccionar}
              >
                <a.icono tamano={16} />
                <span className="ob-lateral__accion-texto">{a.etiqueta}</span>
              </button>
            </Pista>
          ))}
          {persona ? (
            <Pista
              contenido={persona.nombre}
              secundario={persona.detalle}
              lado="right"
              activa={plegada}
            >
              <div
                className="flex items-center gap-2.5 rounded-control px-2 py-1 font-medio text-lateral-texto-1"
                role={plegada ? 'img' : undefined}
                aria-label={plegada ? persona.nombre : undefined}
                tabIndex={plegada ? 0 : undefined}
              >
                <Avatar iniciales={inicialesDe(persona.nombre)} tono={persona.tono} />
                <span className="ob-lateral__accion-texto">
                  {persona.nombre}
                  {persona.detalle ? (
                    <span className="block text-etiqueta font-normal text-lateral-texto-3">
                      {persona.detalle}
                    </span>
                  ) : null}
                </span>
              </div>
            </Pista>
          ) : null}
        </div>
      ) : null}
    </aside>
  );
}

function EnlaceLateral({
  destino,
  activo,
  cargando,
  plegada,
  contador,
}: {
  destino: DestinoNavegacion;
  activo: boolean;
  cargando?: boolean;
  plegada: boolean;
  contador?: ContadorNav | null;
}) {
  const Icono = destino.icono;
  const numero = contador ? formatearNumero(contador.n) : null;
  const cuenta = contador
    ? `${numero} ${contador.n === 1 ? (contador.descripcionUno ?? contador.descripcion) : contador.descripcion}`
    : undefined;
  return (
    <Pista contenido={destino.nombre} secundario={cuenta} lado="right" activa={plegada}>
      <Enlace
        ruta={destino.ruta}
        className="ob-lateral__enlace"
        aria-current={activo ? 'page' : undefined}
        aria-busy={(activo && cargando) || undefined}
        aria-label={cuenta ? `${destino.nombre}, ${cuenta}` : plegada ? destino.nombre : undefined}
      >
        <span className="ob-lateral__icono">
          <Icono tamano={16} />
        </span>
        <span className="ob-lateral__texto">{destino.nombre}</span>
        {numero ? <span className="ob-lateral__contador">{numero}</span> : null}
      </Enlace>
    </Pista>
  );
}
