import { MarcaObsidiana, SimboloObsidiana } from '../../Marca';
import { CuerpoTarjeta, EncabezadoTarjeta, Entrada, Tarjeta } from '../../../obsidiana';
import { Boton } from '../../../obsidiana';
import { CATALOGO_ICONOS, IconoActualizar } from '../../../obsidiana';
import { cn } from '../../../obsidiana';
import { type ReactNode, useState } from 'react';
import { Seccion } from './Seccion';

/* Escala tipográfica, juego de iconos y logo. */

/*
 * Escala tipográfica. La especificación de cada rol (tamaño / interlínea · peso · interletraje)
 * se lee de los tokens en el navegador, así la página nunca enseña un valor distinto del real.
 */
const ESCALA: { rol: string; token: string; clase: string; peso?: string; muestra: ReactNode }[] = [
  { rol: 'Título de página', token: '--txt-titulo', clase: 'text-titulo', muestra: 'Pedidos de noviembre' },
  {
    rol: 'Título de ventana',
    token: '--txt-titulo-ventana',
    clase: 'text-titulo-ventana',
    muestra: 'Altamira · pedido PED-2611-114',
  },
  {
    rol: 'Título de tarjeta',
    token: '--txt-titulo-tarjeta',
    clase: 'text-titulo-tarjeta',
    muestra: 'Requiere tu atención',
  },
  {
    rol: 'Cifra principal',
    token: '--txt-cifra',
    clase: 'text-cifra cifras',
    muestra: (
      <>
        <span className="mr-1.5 text-cuerpo font-medium tracking-normal text-texto-3">USD</span>
        3.284.120
      </>
    ),
  },
  {
    rol: 'Cifra secundaria',
    token: '--txt-cifra-2',
    clase: 'text-cifra-2 cifras',
    muestra: (
      <>
        1.560,5
        <span className="ml-1 text-cuerpo font-medium tracking-normal text-texto-3">t</span>
      </>
    ),
  },
  {
    rol: 'Texto',
    token: '--txt-cuerpo',
    clase: 'text-cuerpo',
    muestra: 'Los pedidos llegan desde el formulario y se confirman en un día hábil.',
  },
  {
    rol: 'Texto destacado',
    token: '--txt-cuerpo',
    clase: 'text-cuerpo font-medium',
    peso: '500',
    muestra: 'Nordika confirmó la entrega',
  },
  {
    rol: 'Etiqueta',
    token: '--txt-etiqueta',
    clase: 'text-etiqueta font-medium text-texto-2',
    peso: '500',
    muestra: 'Fecha de entrega',
  },
  {
    rol: 'Etiqueta de columna',
    token: '--txt-columna',
    clase: 'text-columna font-medium text-texto-3',
    peso: '500',
    muestra: 'Valor del pedido',
  },
  {
    rol: 'Mini',
    token: '--txt-mini',
    clase: 'text-mini text-texto-3',
    muestra: 'Hace 3 minutos · actualizado por Marta',
  },
  { rol: 'Micro', token: '--txt-micro', clase: 'text-micro text-texto-3 cifras', muestra: '128' },
  { rol: 'Código', token: '--txt-codigo', clase: 'codigo', muestra: 'PED-2611-114 · REF-A7-0042' },
];

const enEspanol = (valor: string | number) => String(valor).replace('-', '−').replace('.', ',');

/** "24 / 32 · 640 · −0,024em", leído de --txt-*, --txt-*-alto, --txt-*-peso y --txt-*-espacio. */
function leerEspecificacion(token: string, peso?: string): string {
  const estilo = getComputedStyle(document.documentElement);
  const leer = (nombre: string) => estilo.getPropertyValue(nombre).trim();
  const espacio = leer(`${token}-espacio`) || '0';
  return [
    `${enEspanol(Number.parseFloat(leer(token)))} / ${enEspanol(Number.parseFloat(leer(`${token}-alto`)))}`,
    peso ?? (leer(`${token}-peso`) || '400'),
    espacio === '0' ? '0' : enEspanol(espacio),
  ].join(' · ');
}

function Especificacion({ token, peso }: { token: string; peso?: string }) {
  const [texto] = useState(() => leerEspecificacion(token, peso));
  return (
    <span className="flex flex-col font-mono text-columna whitespace-nowrap text-texto-2">
      {texto}
      <span className="text-texto-3">{token}</span>
    </span>
  );
}

function Par({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-etiqueta font-medium text-texto-3">{etiqueta}</span>
      {children}
    </div>
  );
}

function Detalle({ nombre, children }: { nombre: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_minmax(0,1fr)] items-center gap-4 border-b border-linea py-2 last:border-b-0">
      <dt className="text-texto-2">{nombre}</dt>
      <dd className="min-w-0 font-medium text-texto-1">{children}</dd>
    </div>
  );
}

export function SeccionTipografia() {
  return (
    <Seccion
      id="tipografia"
      titulo="Tipografía"
      descripcion="Inter Variable con eje óptico para todo y Geist Mono para códigos y referencias. El interletraje cambia con el tamaño; las cifras son tabulares donde se comparan números. Solo mayúscula inicial de oración."
    >
      <div className="flex flex-col gap-4">
        <Tarjeta>
          <EncabezadoTarjeta
            titulo="Escala"
            meta="Tamaño / interlínea · peso · interletraje, leídos de los tokens"
          />
          {ESCALA.map((e) => (
            <div
              key={e.rol}
              className="grid grid-cols-[180px_minmax(0,1fr)_220px] items-baseline gap-6 border-b border-linea px-4.5 py-4 last:border-b-0"
            >
              <span className="text-etiqueta font-medium text-texto-3">{e.rol}</span>
              <span className={cn('min-w-0 truncate text-texto-1', e.clase)}>{e.muestra}</span>
              <Especificacion token={e.token} peso={e.peso} />
            </div>
          ))}
        </Tarjeta>

        <div className="grid grid-cols-3 gap-4">
          <Tarjeta>
            <EncabezadoTarjeta titulo="Inter Variable" meta="100–900 · eje óptico" />
            <CuerpoTarjeta className="flex flex-col gap-3">
              <span className="text-cifra">Aa Ññ 0123</span>
              <span className="text-texto-2">
                ABCDEFGHIJKLMNÑOPQRSTUVWXYZ
                <br />
                abcdefghijklmnñopqrstuvwxyz áéíóú ü ¿?¡!
              </span>
              <p className="text-etiqueta text-texto-3">
                Rasgos <code className="codigo">cv11</code> (a de un piso) y{' '}
                <code className="codigo">ss03</code> (comillas y comas redondas). Las alternativas
                contextuales siguen activas: <code className="codigo">3x4</code> se compone 3×4 y{' '}
                <code className="codigo">{'->'}</code> se vuelve →.
              </p>
            </CuerpoTarjeta>
          </Tarjeta>
          <Tarjeta>
            <EncabezadoTarjeta titulo="Geist Mono Variable" meta="100–900" />
            <CuerpoTarjeta className="flex flex-col gap-3">
              <span className="codigo text-cifra">PED-2611</span>
              <span className="codigo text-texto-2">
                REF-A7-0042 · 2026-11-14 · #4C8DFF
                <br />
                const tema = "oscuro";
              </span>
              <p className="text-etiqueta text-texto-3">
                Solo para referencias, códigos y valores técnicos. Nunca para texto corrido. Sin
                ligaduras ni rasgos de Inter.
              </p>
            </CuerpoTarjeta>
          </Tarjeta>
          <Tarjeta>
            <EncabezadoTarjeta titulo="Cifras" meta=".cifras" />
            <CuerpoTarjeta className="flex flex-col gap-3">
              <dl>
                <Detalle nombre="Proporcionales">
                  1.111.111
                  <br />
                  8.888.888
                </Detalle>
                <Detalle nombre="Tabulares">
                  <span className="cifras">
                    1.111.111
                    <br />
                    8.888.888
                  </span>
                </Detalle>
                <Detalle nombre="Con unidad">
                  <span className="cifras">USD 1.090.148 · 176.351 t</span>
                </Detalle>
              </dl>
              <p className="text-etiqueta text-texto-3">
                Tabulares donde se comparan números (columnas, cifras que cambian); proporcionales
                dentro de una frase. Las cifras de dinero se escriben completas, nunca con «$» y
                «M».
              </p>
            </CuerpoTarjeta>
          </Tarjeta>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Tarjeta>
            <EncabezadoTarjeta titulo="Eje óptico" meta="font-optical-sizing: auto" />
            <CuerpoTarjeta className="flex flex-col gap-3">
              <Par etiqueta="Con eje óptico">
                <span className="text-cifra">Entregas 0689</span>
              </Par>
              <Par etiqueta="Sin él">
                <span className="text-cifra [font-optical-sizing:none]">Entregas 0689</span>
              </Par>
              <p className="text-etiqueta text-texto-3">
                A 13 px Inter usa su corte de texto (formas abiertas, más aire). En títulos y cifras
                pasa al de exhibición: trazos más finos y letras más juntas, sin tocar nada a mano.
              </p>
            </CuerpoTarjeta>
          </Tarjeta>
          <Tarjeta>
            <EncabezadoTarjeta titulo="Ajuste de líneas" meta="text-wrap" />
            <CuerpoTarjeta className="flex flex-col gap-3">
              <Par etiqueta="Título equilibrado">
                <h3 className="max-w-80 text-titulo-ventana">
                  Pedidos pendientes de confirmar esta semana
                </h3>
              </Par>
              <Par etiqueta="Sin equilibrar">
                <h3 className="max-w-80 text-titulo-ventana text-wrap">
                  Pedidos pendientes de confirmar esta semana
                </h3>
              </Par>
              <p className="text-etiqueta text-texto-3">
                Los títulos reparten sus líneas (<code className="codigo">balance</code>); los
                párrafos evitan dejar una palabra suelta al final (
                <code className="codigo">pretty</code>).
              </p>
            </CuerpoTarjeta>
          </Tarjeta>
          <Tarjeta>
            <EncabezadoTarjeta titulo="Detalles del navegador" meta="Todos con tokens" />
            <CuerpoTarjeta className="flex flex-col gap-3">
              <dl>
                <Detalle nombre="Selección">
                  Entrega <span className="bg-(--seleccion-texto)">prevista el 14 de noviembre</span>
                </Detalle>
                <Detalle nombre="Enlace">
                  <a className="enlace" href="#/sistema">
                    Ver todos los pedidos
                  </a>
                </Detalle>
                <Detalle nombre="En un párrafo">
                  <p>
                    Revisa la{' '}
                    <a className="enlace" href="#/sistema">
                      guía de envíos
                    </a>{' '}
                    antes de confirmar.
                  </p>
                </Detalle>
                <Detalle nombre="Abreviatura">
                  <abbr title="Dólar estadounidense">USD</abbr> · comillas <q>de cita</q>
                </Detalle>
                <Detalle nombre="Campo">
                  <Entrada placeholder="Marcador en texto-3" aria-label="Campo de muestra" />
                </Detalle>
              </dl>
              <p className="text-etiqueta text-texto-3">
                Selección, cursor de texto, subrayados, marcadores, autocompletado y barras de
                desplazamiento leen los tokens del tema.
              </p>
            </CuerpoTarjeta>
          </Tarjeta>
        </div>
      </div>
    </Seccion>
  );
}

export function SeccionIconos() {
  const [reproducir, setReproducir] = useState(0);
  const grupos = [...new Set(CATALOGO_ICONOS.map((i) => i.grupo))];
  return (
    <Seccion
      id="iconos"
      titulo="Iconos"
      descripcion="Retícula de 24 px, trazo de 1,5 px con extremos redondeados y relleno al 12 % en las formas cerradas. Pasa el cursor: los que tienen sentido se mueven (el documento se traza, la flecha de descarga cae)."
    >
      <Tarjeta className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-etiqueta text-texto-3">
            {CATALOGO_ICONOS.length} iconos · obsidiana/iconos
          </span>
          <Boton variante="secundario" tamano="sm" onClick={() => setReproducir((n) => n + 1)}>
            <IconoActualizar tamano={14} />
            Reproducir animaciones
          </Boton>
        </div>
        <div
          key={reproducir}
          className={cn('flex flex-col gap-5', reproducir > 0 && 'icono-reproducir')}
        >
          {grupos.map((g) => (
            <div key={g} className="flex flex-col gap-2">
              <span className="text-etiqueta font-medium text-texto-3">{g}</span>
              <div className="grid grid-cols-8 gap-2">
                {CATALOGO_ICONOS.filter((i) => i.grupo === g).map(({ icono: Icono }) => (
                  <div
                    key={Icono.nombreIcono}
                    className="icono-vivo flex h-20 flex-col items-center justify-center gap-2.5 rounded-interno border border-linea bg-sup-2 text-texto-2 transition-colors duration-(--t-hover) hover:border-linea-fuerte hover:text-texto-1"
                  >
                    <Icono tamano={20} />
                    <span className="text-mini text-texto-3">{Icono.nombreIcono}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Tarjeta>
    </Seccion>
  );
}

export function SeccionMarca() {
  return (
    <Seccion
      id="marca"
      titulo="Marca"
      descripcion="La marca de la demo es un ejemplo: sustitúyela por la de tu herramienta y pásala a <Armazon marca>. Lee --logo-tinta y --logo-acento; dentro de la barra lateral la tinta pasa a --lateral-logo-tinta, porque la barra es oscura en los dos temas."
    >
      <div className="grid grid-cols-4 gap-4">
        <Tarjeta className="flex h-36 flex-col items-center justify-center gap-4 text-texto-1">
          <MarcaObsidiana alto={34} />
          <span className="text-mini text-texto-3">Completa · tema actual</span>
        </Tarjeta>
        <div
          data-theme="claro"
          className="flex h-36 flex-col items-center justify-center gap-4 rounded-tarjeta border border-linea bg-sup-1 text-texto-1"
        >
          <MarcaObsidiana alto={34} />
          <span className="text-mini text-texto-3">Completa · fondo claro</span>
        </div>
        <div
          data-theme="oscuro"
          className="flex h-36 flex-col items-center justify-center gap-4 rounded-tarjeta border border-linea bg-sup-1 text-texto-1"
        >
          <MarcaObsidiana alto={34} />
          <span className="text-mini text-texto-3">Completa · fondo oscuro</span>
        </div>
        <Tarjeta className="flex h-36 flex-col items-center justify-center gap-4">
          <SimboloObsidiana alto={44} />
          <span className="text-mini text-texto-3">Símbolo (barra plegada)</span>
        </Tarjeta>
      </div>
    </Seccion>
  );
}
