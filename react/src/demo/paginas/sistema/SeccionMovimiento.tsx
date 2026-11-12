import {
  alternarTema,
  Boton,
  BotonIcono,
  Cifra,
  cn,
  DESPLAZAMIENTO,
  DURACION,
  ESCALA,
  ESTADOS_EJEMPLO,
  type EstadoAccion,
  fijarMovimientoReducido,
  IconoActualizar,
  IconoDescargar,
  IconoDocumento,
  IconoEstrella,
  IconoRayo,
  IconoSol,
  LineaRuta,
  PildoraEstado,
  retrasoEscalonado,
  Segmentado,
  Tarjeta,
  TRANSICION_VENTANA,
  TRANSICION_VISTA,
  TRANSICION_VISTA_SALIDA,
  useMovimientoReducidoManual,
} from '../../../obsidiana';
import { AnimatePresence, motion } from 'motion/react';
import { type CSSProperties, type ReactNode, useState } from 'react';
import { Seccion } from './Seccion';

/*
 * Cada animación del sistema, con un botón para repetirla, las cuatro curvas dibujadas desde su
 * token y la tabla de uso. Gemela de la página Movimiento del catálogo HTML.
 */

function Demo({
  titulo,
  specs,
  onRepetir,
  textoRepetir = 'Repetir',
  columna,
  children,
}: {
  titulo: string;
  specs: string;
  onRepetir?: () => void;
  textoRepetir?: string;
  columna?: boolean;
  children: ReactNode;
}) {
  return (
    <Tarjeta className="flex flex-col">
      <div className="flex items-center gap-3 border-b border-linea px-4.5 py-2.5">
        <div className="flex min-w-0 flex-col">
          <h3 className="truncate text-titulo-tarjeta text-texto-1">{titulo}</h3>
          <span className="truncate text-etiqueta text-texto-3">{specs}</span>
        </div>
        {onRepetir ? (
          <Boton variante="fantasma" tamano="sm" className="ml-auto" onClick={onRepetir}>
            <IconoActualizar tamano={14} />
            {textoRepetir}
          </Boton>
        ) : null}
      </div>
      <div
        className={cn(
          'flex min-h-42 flex-1 items-center justify-center p-5',
          columna && 'flex-col gap-3',
        )}
      >
        {children}
      </div>
    </Tarjeta>
  );
}

/* ---------------------------------------------------------------------------------------- */
/* Curvas: la gráfica se dibuja con el valor del token                                        */
/* ---------------------------------------------------------------------------------------- */

const CURVAS = [
  {
    token: '--curva',
    duracion: '--t-vista',
    uso: 'Entradas y casi todo',
    texto: 'Arranca rápido y frena: la interfaz responde en el primer cuadro.',
  },
  {
    token: '--curva-suave',
    duracion: '--t-salida',
    uso: 'Salidas, color y foco',
    texto: 'Sin arranque brusco; para lo que se va o solo cambia de tono.',
  },
  {
    token: '--curva-media',
    duracion: '--t-estado',
    uso: 'Lo que se mueve en pantalla',
    texto: 'Acelera y frena por igual: esqueletos, progreso, lo que no entra ni sale.',
  },
  {
    token: '--curva-resorte',
    duracion: '--t-resorte',
    uso: 'Indicadores que se deslizan',
    texto: 'Resorte con amortiguamiento crítico: llega a su sitio y no se pasa.',
  },
] as const;

const ANCHO = 200;
const ALTO = 96;
const MARGEN = 6;

/** Puntos (tiempo, avance) de una curva CSS: cubic-bezier(…) o linear(…). */
function puntosDeCurva(valor: string): [number, number][] {
  const numeros = valor
    .slice(valor.indexOf('(') + 1, -1)
    .split(',')
    .map(Number);
  if (valor.startsWith('cubic-bezier')) {
    const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = numeros;
    return Array.from({ length: 49 }, (_, i) => {
      const u = i / 48;
      const a = 3 * (1 - u) * (1 - u) * u;
      const b = 3 * (1 - u) * u * u;
      const c = u * u * u;
      return [a * x1 + b * x2 + c, a * y1 + b * y2 + c];
    });
  }
  if (valor.startsWith('linear')) {
    return numeros.map((y, i) => [i / (numeros.length - 1), y]);
  }
  return [];
}

function leerCurva(token: string, duracion: string) {
  const estilo = getComputedStyle(document.documentElement);
  const trazo = puntosDeCurva(estilo.getPropertyValue(token).trim())
    .map(
      ([x, y], i) =>
        `${i ? 'L' : 'M'}${(MARGEN + x * (ANCHO - 2 * MARGEN)).toFixed(1)} ${(ALTO - MARGEN - y * (ALTO - 2 * MARGEN)).toFixed(1)}`,
    )
    .join(' ');
  return { trazo, ms: Math.round(Number.parseFloat(estilo.getPropertyValue(duracion))) };
}

function Curva({ curva, ida }: { curva: (typeof CURVAS)[number]; ida: boolean }) {
  const [{ trazo, ms }] = useState(() => leerCurva(curva.token, curva.duracion));
  return (
    <Tarjeta className="flex flex-col gap-3 p-4.5">
      <svg
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        fill="none"
        aria-hidden="true"
        className="h-auto w-full overflow-visible text-acento"
      >
        <path
          d={`M${MARGEN} ${ALTO - MARGEN}H${ANCHO - MARGEN}M${MARGEN} ${MARGEN}H${ANCHO - MARGEN}`}
          stroke="var(--linea)"
          strokeDasharray="2 4"
        />
        <path
          d={`M${MARGEN} ${ALTO - MARGEN}L${ANCHO - MARGEN} ${MARGEN}`}
          stroke="var(--linea-fuerte)"
        />
        <path
          d={trazo}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex min-h-23 flex-col gap-0.5">
        <code className="codigo text-texto-3">
          {curva.token} · {ms} ms
        </code>
        <span className="font-medium text-texto-1">{curva.uso}</span>
        <span className="text-etiqueta text-texto-3">{curva.texto}</span>
      </div>
      {/* El punto recorre la pista con la curva y la duración de sus tokens (solo transform). */}
      <div aria-hidden="true" className="h-2.5 rounded-pildora bg-carril">
        <span
          style={
            {
              '--demo-curva': `var(${curva.token})`,
              '--demo-duracion': `var(${curva.duracion})`,
            } as CSSProperties
          }
          className={cn(
            'block w-full transition-transform duration-(--demo-duracion) ease-(--demo-curva)',
            ida && 'translate-x-[calc(100%-10px)]',
          )}
        >
          <span className="block size-2.5 rounded-pildora bg-acento shadow-(--resplandor-acento)" />
        </span>
      </div>
    </Tarjeta>
  );
}

/* ---------------------------------------------------------------------------------------- */
/* Tabla de uso                                                                               */
/* ---------------------------------------------------------------------------------------- */

const TABLA = [
  [
    'Cambio de vista',
    'La saliente se funde en 70 ms; la entrante sube 8 px con fundido en 150 ms',
    'TRANSICION_VISTA',
    'Filtros, paginación y la primera carga',
  ],
  ['Bloque que aparece', 'Fundido + 8 px, 220 ms', 'TRANSICION_BLOQUE', 'Contenido que ya estaba en pantalla'],
  [
    'Listas',
    '4 px + fundido; 24 ms entre elementos, 8 pasos',
    'retrasoEscalonado',
    'Al volver a la vista, filtrar o añadir filas',
  ],
  [
    'Indicadores',
    'Resorte sin rebote (560/48), unos 320 ms',
    'RESORTE_INDICADOR',
    'Al cambiar de tamaño la ventana',
  ],
  [
    'Ventana y diálogo',
    'Escala 0,98 → 1 + fundido, 260 ms; sale a 0,99 en 120 ms',
    'TRANSICION_VENTANA',
    'Paleta de comandos',
  ],
  [
    'Menús y popovers',
    'Escala 0,97 → 1 desde su disparador, 160 ms; salen en 120 ms',
    'TRANSICION_MENU',
    'Pistas seguidas (al instante)',
  ],
  ['Anillo de foco', 'Se posa desde 3 px más afuera, 160 ms', '--t-foco', 'Campos (borde + halo) y tarjetas (filo de luz)'],
  ['Cifras', 'NumberFlow, 600 ms', 'DURACION.cifra', 'Mientras se escribe en una búsqueda'],
  ['Hover', 'Solo color o fondo, 120 ms', 'DURACION.hover', 'Filas de tabla: al instante'],
  ['Pulsar', 'Escala 0,97, 100 ms', 'ESCALA.pulsar', 'Controles deshabilitados'],
  [
    'Salidas',
    'Siempre más rápidas y más pequeñas que la entrada, 120 ms',
    'TRANSICION_SALIDA',
    '—',
  ],
  ['Tema', 'Fundido cruzado, 260 ms', 'DURACION.tema', 'Movimiento reducido'],
  [
    'Movimiento reducido',
    'Sin recorridos, escalas ni bucles; fundidos de 120 ms',
    'ProveedorMovimiento',
    '—',
  ],
] as const;

const NO_SE_ANIMA = [
  'Abrir y cerrar la paleta de comandos',
  'Hover y selección de filas de tabla',
  'Escribir, ordenar, filtrar y paginar',
  'La primera vista al cargar la página',
];

const VISTAS = [
  { titulo: 'Pedidos', detalle: '48 pedidos · 6 en curso' },
  { titulo: 'Clientes', detalle: '126 clientes · 8 con saldo pendiente' },
] as const;

export function SeccionMovimiento() {
  const [vista, setVista] = useState(0);
  const [segmento, setSegmento] = useState<'a' | 'b' | 'c'>('a');
  const [lista, setLista] = useState(0);
  const [foco, setFoco] = useState(0);
  const [ventana, setVentana] = useState(0);
  const [cifra, setCifra] = useState(3284120);
  const [ruta, setRuta] = useState(0);
  const [filo, setFilo] = useState(true);
  const [iconos, setIconos] = useState(0);
  const [guardar, setGuardar] = useState<EstadoAccion>('reposo');
  const [ida, setIda] = useState(false);
  const reducido = useMovimientoReducidoManual();

  const repetirGuardar = () => {
    setGuardar('cargando');
    setTimeout(() => setGuardar('listo'), 1100);
    setTimeout(() => setGuardar('reposo'), 2600);
  };

  const ciclar = () => {
    const orden = ['a', 'b', 'c'] as const;
    setSegmento((s) => orden[(orden.indexOf(s) + 1) % 3] ?? 'a');
  };

  const vistaActual = VISTAS[vista % VISTAS.length] ?? VISTAS[0];
  // El mismo anillo que :focus-visible, repetible sin teclado.
  const anillo =
    foco > 0 &&
    'outline-(length:--foco-grosor) outline-offset-(--foco-separacion) outline-acento animate-[foco-posar_var(--t-foco)_var(--curva)]';

  return (
    <Seccion
      id="movimiento"
      titulo="Movimiento"
      descripcion="Cada animación responde a una acción y dice qué cambió. Las entradas frenan, las salidas son más rápidas y más pequeñas, y nada rebota. Lo que se usa cientos de veces al día responde al instante."
    >
      <div className="grid grid-cols-3 gap-4">
        <Demo
          titulo="Cambio de vista"
          specs="Sale en 70 ms · entra en 150 ms"
          textoRepetir="Cambiar"
          onRepetir={() => setVista((n) => n + 1)}
        >
          <div className="w-full">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={vista}
                initial={{ opacity: 0, y: DESPLAZAMIENTO.vista }}
                animate={{ opacity: 1, y: 0, transition: TRANSICION_VISTA }}
                exit={{ opacity: 0, transition: TRANSICION_VISTA_SALIDA }}
                className="rounded-interno border border-linea bg-sup-2 p-4"
              >
                <p className="text-titulo-tarjeta">{vistaActual.titulo}</p>
                <p className="mt-1 text-etiqueta text-texto-3">{vistaActual.detalle}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </Demo>

        <Demo titulo="Indicador que se desliza" specs="Resorte sin rebote · 560 / 48" onRepetir={ciclar}>
          <Segmentado
            aria-label="Demostración"
            valor={segmento}
            onCambio={setSegmento}
            opciones={[
              { valor: 'a', etiqueta: 'Activos' },
              { valor: 'b', etiqueta: 'Inactivos' },
              { valor: 'c', etiqueta: 'Todos los pedidos' },
            ]}
          />
        </Demo>

        <Demo
          titulo="Entrada de listas"
          specs="24 ms entre elementos · máximo 8"
          onRepetir={() => setLista((n) => n + 1)}
        >
          <div key={lista} className="flex w-full flex-col gap-1.5">
            {(['camino', 'preparacion', 'entregado', 'pendiente'] as const).map((estado, i) => (
              <div
                key={estado}
                style={{ animationDelay: `${retrasoEscalonado(i) * 1000}ms` }}
                className="entrar-tarjeta flex h-9 items-center gap-2.5 rounded-control border border-linea bg-sup-2 px-3"
              >
                <span className="codigo">PED-2611-{114 + i}</span>
                <span className="ml-auto">
                  <PildoraEstado estado={ESTADOS_EJEMPLO[estado] ?? ESTADOS_EJEMPLO.camino} />
                </span>
              </div>
            ))}
          </div>
        </Demo>

        <Demo
          titulo="Anillo de foco"
          specs="Se posa desde 3 px · 160 ms"
          columna
          onRepetir={() => setFoco((n) => n + 1)}
        >
          <div key={foco} className="flex items-center gap-3 p-2">
            <Boton variante="primario" className={cn(anillo)}>
              Guardar
            </Boton>
            <Boton variante="secundario" className={cn(anillo)}>
              Exportar
            </Boton>
            <BotonIcono etiqueta="Favorito" variante="borde" className={cn(anillo)}>
              <IconoEstrella />
            </BotonIcono>
          </div>
          <p className="text-etiqueta text-texto-3">Pulsa Tab para verlo en cualquier control</p>
        </Demo>

        <Demo
          titulo="Ventanas y menús"
          specs="Escala 0,98 → 1 con fundido · 260 ms"
          onRepetir={() => setVentana((n) => n + 1)}
        >
          <motion.div
            key={ventana}
            initial={{ opacity: 0, scale: ESCALA.ventana }}
            animate={{ opacity: 1, scale: 1 }}
            transition={TRANSICION_VENTANA}
            className="flotante w-full rounded-ventana p-4"
          >
            <p className="text-titulo-tarjeta">Pedido PED-2611-114</p>
            <p className="mt-1 text-etiqueta text-texto-3">La ventana nace de la fila pulsada</p>
          </motion.div>
        </Demo>

        <Demo titulo="Respuesta al pulsar" specs="Escala 0,97 · 100 ms">
          <div className="flex items-center gap-3">
            <Boton variante="primario" tamano="lg">
              Mantén pulsado
            </Boton>
            <BotonIcono etiqueta="Favorito" variante="borde" tamano="lg">
              <IconoEstrella />
            </BotonIcono>
          </div>
        </Demo>

        <Demo
          titulo="Cifras"
          specs="NumberFlow · 600 ms"
          textoRepetir="Cambiar"
          onRepetir={() => setCifra((c) => (c === 3284120 ? 3412875 : 3284120))}
        >
          <Cifra
            className="w-60"
            etiqueta="Por cobrar"
            valor={cifra}
            prefijo="USD"
            contexto="8 clientes"
          />
        </Demo>

        <Demo
          titulo="Rutas"
          specs="De 0 a 1 en 900 ms, una vez"
          onRepetir={() => setRuta((n) => n + 1)}
        >
          <LineaRuta
            className="w-full"
            progreso={0.68}
            estado="curso"
            claveAnimacion={ruta}
            origen={<span className="font-medium text-texto-1">Almacén central</span>}
            destino={<span className="font-medium text-texto-1">Lima</span>}
          />
        </Demo>

        <Demo titulo="Guardar" specs="Reposo → progreso → confirmado" onRepetir={repetirGuardar}>
          <Boton
            variante="primario"
            estado={guardar}
            textoListo="Guardado"
            onClick={repetirGuardar}
          >
            Guardar cambios
          </Boton>
        </Demo>

        <Demo
          titulo="Filo de luz"
          specs="Fundido de 240 ms"
          textoRepetir="Alternar"
          onRepetir={() => setFilo((v) => !v)}
        >
          <div
            data-filo={filo ? 'encendido' : undefined}
            className="filo-luz w-full rounded-interno border border-linea bg-sup-2 p-4"
          >
            <p className="font-medium">Proyecto Nordika</p>
            <p className="mt-1 text-etiqueta text-texto-3">Seleccionado, enfocado o activo</p>
          </div>
        </Demo>

        <Demo
          titulo="Iconos al pasar el cursor"
          specs="Microanimación con sentido · una vez"
          onRepetir={() => setIconos((n) => n + 1)}
        >
          <div
            key={iconos}
            className={cn('flex gap-3 text-texto-2', iconos > 0 && 'icono-reproducir')}
          >
            {[IconoDescargar, IconoDocumento, IconoSol, IconoActualizar].map((Icono) => (
              <span
                key={Icono.nombreIcono}
                className="icono-vivo grid size-16 place-items-center rounded-interno border border-linea bg-sup-2"
              >
                <Icono tamano={20} />
              </span>
            ))}
          </div>
        </Demo>

        <Demo titulo="En curso" specs="Único bucle permitido · 2,4 s · opacidad 0,5 → 1">
          <div className="flex items-center gap-3">
            <span className="relative grid size-6 place-items-center">
              <span className="pulso-vivo absolute inset-0 rounded-pildora bg-fondo-vivo" />
              <span className="size-2 rounded-pildora bg-vivo" />
            </span>
            <span className="text-texto-2">En camino a Lima · 62 % del recorrido</span>
          </div>
        </Demo>

        <Demo titulo="Transición de tema" specs="Fundido cruzado de 260 ms">
          <Boton variante="secundario" onClick={() => alternarTema()}>
            <IconoSol />
            Cambiar de tema
          </Boton>
        </Demo>

        <Demo
          titulo="Movimiento reducido"
          specs={`Sin recorridos ni bucles · fundidos de ${DURACION.reducido * 1000} ms`}
          columna
        >
          <Boton
            variante="secundario"
            aria-pressed={reducido}
            onClick={() => fijarMovimientoReducido(!reducido)}
          >
            <IconoRayo />
            {reducido ? 'Movimiento reducido: activo' : 'Reducir movimiento'}
          </Boton>
          <p className="text-etiqueta text-texto-3">
            Actívalo y repite las demás: todo llega a su sitio sin moverse
          </p>
        </Demo>

        <Demo titulo="Lo que no se anima" specs="Lo que se usa cientos de veces al día" columna>
          <ul className="flex w-full flex-col gap-1.5 text-texto-2">
            {NO_SE_ANIMA.map((texto) => (
              <li key={texto} className="flex items-baseline gap-2">
                <span aria-hidden="true" className="h-px w-2 flex-none -translate-y-1 bg-texto-4" />
                {texto}
              </li>
            ))}
          </ul>
        </Demo>
      </div>

      <div className="mt-10 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-cifra-2 text-texto-1">Curvas</h3>
          <p className="max-w-3xl text-texto-2">
            Cuatro curvas, cada una con su trabajo. La gráfica se dibuja con el valor del token y el
            punto recorre la pista con esa curva y su duración habitual.
          </p>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {CURVAS.map((c) => (
            <Curva key={c.token} curva={c} ida={ida} />
          ))}
        </div>
        <div>
          <Boton variante="secundario" tamano="sm" onClick={() => setIda((v) => !v)}>
            <IconoActualizar tamano={14} />
            Mover los cuatro puntos
          </Boton>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-cifra-2 text-texto-1">Tabla de movimiento</h3>
          <p className="max-w-3xl text-texto-2">
            Toda la interfaz queda por debajo de 300 ms. Con movimiento reducido (el del sistema o
            el interruptor de esta página) los recorridos, escalas y desenfoques valen cero: quedan
            fundidos breves y nada se desplaza.
          </p>
        </div>
        <Tarjeta className="overflow-hidden">
          <table className="tabla-datos w-full">
            <thead>
              <tr>
                <th scope="col" className="w-[16%]">
                  Uso
                </th>
                <th scope="col" className="w-[42%]">
                  Especificación
                </th>
                <th scope="col" className="w-[16%]">
                  Constante
                </th>
                <th scope="col">Cuándo no</th>
              </tr>
            </thead>
            <tbody>
              {TABLA.map(([uso, especificacion, constante, cuandoNo]) => (
                <tr key={uso}>
                  <td>{uso}</td>
                  <td data-tono="secundario">{especificacion}</td>
                  <td data-codigo="">{constante}</td>
                  <td data-tono="tenue">{cuandoNo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Tarjeta>
      </div>
    </Seccion>
  );
}
