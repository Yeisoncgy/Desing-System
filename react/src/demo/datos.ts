import type { ColumnaTablero, EstadoSistema, FilaCronograma } from '../obsidiana';

/*
 * Datos ficticios. Ningún nombre ni cifra corresponde a una empresa real. Son los mismos del catálogo
 * (catalogo/datos.js), con la misma semilla: si una pantalla dice 48, la otra también. Los totales no
 * se escriben a mano, salen de resumen(). Aquí siempre es martes 22 de diciembre de 2026.
 */
export const HOY = '2026-12-22';

export type Medio = 'Terrestre' | 'Marítimo' | 'Aéreo';

export interface Pedido {
  id: string;
  cliente: string;
  estado: EstadoSistema;
  producto: string;
  cantidad: number;
  valor: number;
  ciudad: string;
  medio: Medio;
  responsable: string;
  /** aaaa-mm-dd. */
  fecha: string;
  /** «S52». */
  semana: string;
  /** La fecha de entrega; un pedido anulado no tiene. */
  entrega: string | null;
  pagado: boolean;
  /** Para bodega. */
  nota?: string;
}

export const CLIENTES = [
  'Altamira',
  'Nordika',
  'Brisa Textil',
  'Corvel Industrial',
  'Lumen Andino',
  'Ferrovía Sur',
  'Tessera Diseño',
  'Quanta Labs',
  'Monteverde Café',
  'Arco Norte',
] as const;
export const PRODUCTOS = [
  'Paneles acústicos',
  'Mobiliario modular',
  'Luminarias LED',
  'Sillas de trabajo',
  'Señalética interior',
  'Mamparas de vidrio',
  'Alfombra modular',
  'Estanterías metálicas',
] as const;
export const CIUDADES = [
  'Bogotá',
  'Medellín',
  'Lima',
  'Quito',
  'Santiago',
  'Cali',
  'Guadalajara',
  'Ciudad de Panamá',
] as const;
export const PERSONAS = ['Ana Navarro', 'Bruno Salas', 'Carla Ríos', 'Diego Mora'] as const;
export const MEDIOS: readonly Medio[] = ['Terrestre', 'Marítimo', 'Aéreo'];
/** El color de cada persona: el mismo en todas las pantallas. */
export const tonoDe = (persona: string) =>
  ((PERSONAS.indexOf(persona as (typeof PERSONAS)[number]) + 1 || 1) as 1 | 2 | 3 | 4);

/* --- Fechas, en UTC para que la zona horaria no corra un día --- */
const DIA = 864e5;
const aFecha = (iso: string) => new Date(`${iso}T00:00:00Z`);
const aIso = (d: Date) => d.toISOString().slice(0, 10);
export const sumarDias = (iso: string, dias: number) => aIso(new Date(+aFecha(iso) + dias * DIA));
export const diasEntre = (a: string, b: string) => Math.round((+aFecha(b) - +aFecha(a)) / DIA);

/** Semana ISO: «S52». */
export function semanaDe(iso: string): string {
  const d = aFecha(iso);
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  return `S${Math.ceil(((+d - Date.UTC(d.getUTCFullYear(), 0, 1)) / DIA + 1) / 7)}`;
}
/** Lunes y domingo de una semana de 2026: «S51» va del 14 al 20 de diciembre. */
export function diasDeSemana(semana: string): [string, string] {
  const lunes = sumarDias('2025-12-29', (Number(semana.slice(1)) - 1) * 7);
  return [lunes, sumarDias(lunes, 6)];
}
function habiles(desde: string, hasta: string): string[] {
  const lista: string[] = [];
  for (let d = desde; d <= hasta; d = sumarDias(d, 1)) {
    if (aFecha(d).getUTCDay() && d !== '2026-12-25') lista.push(d);
  }
  return lista;
}

/* --- La semilla --- */
let semilla = 11;
const azar = () => {
  semilla = (semilla * 9301 + 49297) % 233280;
  return semilla / 233280;
};
const elegir = <T,>(lista: readonly T[]) => lista[Math.floor(azar() * lista.length)] as T;

function medioA(ciudad: string): Medio {
  if (['Bogotá', 'Medellín', 'Cali'].includes(ciudad)) return 'Terrestre';
  return azar() < (ciudad === 'Quito' ? 0.55 : 0.28) ? 'Aéreo' : 'Marítimo';
}

function pedido(
  numero: number,
  estado: EstadoSistema,
  fecha: string,
  fijo: Partial<Pedido> = {},
): Pedido {
  const cantidad = fijo.cantidad ?? Math.round(40 + azar() * azar() * 2300);
  const valor = fijo.valor ?? Math.round(cantidad * (18 + azar() * 34));
  const ciudad = fijo.ciudad ?? elegir(CIUDADES);
  return {
    id: `PE-${numero}`,
    cliente: fijo.cliente ?? elegir(CLIENTES),
    estado,
    producto: fijo.producto ?? elegir(PRODUCTOS),
    cantidad,
    valor,
    ciudad,
    medio: fijo.medio ?? medioA(ciudad),
    responsable:
      fijo.responsable ?? (estado === 'pendiente' && azar() < 0.4 ? '' : elegir(PERSONAS)),
    fecha,
    semana: semanaDe(fecha),
    entrega: estado === 'anulado' ? null : fecha,
    pagado: estado === 'completado' && (diasEntre(fecha, HOY) > 14 || azar() < 0.45),
  };
}

/* Octubre y noviembre: 96 pedidos cerrados */
const viejos = habiles('2026-10-05', '2026-11-28');
export const HISTORIA: readonly Pedido[] = Array.from({ length: 96 }, (_, i) =>
  pedido(
    25918 + i,
    azar() < 0.05 ? 'anulado' : 'completado',
    viejos[Math.floor(((i + azar()) / 96) * viejos.length)] as string,
  ),
);

/* Diciembre: 48. Lo de antes de hoy se entregó o se venció; lo de esta semana va en camino */
type Fila = [EstadoSistema, string, Partial<Pedido>?];
const FIJOS: Record<number, Fila> = {
  26014: ['en-curso', '2026-12-23', { cliente: 'Altamira', producto: 'Paneles acústicos', cantidad: 412, valor: 12480, ciudad: 'Bogotá', responsable: 'Ana Navarro' }],
  26015: ['pendiente', '2026-12-29', { cliente: 'Nordika', producto: 'Luminarias LED', cantidad: 260, valor: 8315, ciudad: 'Lima', responsable: 'Bruno Salas' }],
  26016: ['completado', '2026-12-11', { cliente: 'Brisa Textil', producto: 'Mobiliario modular', cantidad: 940, valor: 31900, ciudad: 'Medellín', responsable: 'Carla Ríos' }],
  26017: ['en-proceso', '2026-12-28', { cliente: 'Lumen Andino', producto: 'Señalética interior', cantidad: 180, valor: 4260, ciudad: 'Quito', responsable: 'Diego Mora' }],
  26018: ['completado', '2026-12-16', { cliente: 'Ferrovía Sur', producto: 'Estanterías metálicas', cantidad: 655, valor: 19750, ciudad: 'Santiago', responsable: 'Ana Navarro' }],
  26027: ['vencido', '2026-12-10', { cliente: 'Lumen Andino', cantidad: 318, valor: 9400 }],
  26033: ['vencido', '2026-12-17', { cliente: 'Corvel Industrial' }],
  26041: ['vencido', '2026-12-19', { cliente: 'Nordika' }],
  26022: ['anulado', '2026-12-15'],
  26036: ['anulado', '2026-12-22'],
  26049: ['anulado', '2026-12-30'],
};
const pasados = habiles('2026-12-01', '2026-12-21');
const cola: Fila[] = [
  ...Array.from(
    { length: 25 },
    (_, i): Fila => ['completado', pasados[Math.floor(((i + azar()) / 25) * pasados.length)] as string],
  ),
  ...['2026-12-22', '2026-12-22', '2026-12-23', '2026-12-23', '2026-12-24'].map((f): Fila => ['en-curso', f]),
  ...['2026-12-26', '2026-12-28', '2026-12-29'].map((f): Fila => ['en-proceso', f]),
  ...['2026-12-26', '2026-12-29', '2026-12-30', '2026-12-31'].map((f): Fila => ['pendiente', f]),
];
// Las referencias no van en orden de entrega: se barajan
for (let i = cola.length - 1; i > 0; i--) {
  const j = Math.floor(azar() * (i + 1));
  [cola[i], cola[j]] = [cola[j] as Fila, cola[i] as Fila];
}
export const PEDIDOS: readonly Pedido[] = Array.from({ length: 48 }, (_, i) => {
  const numero = 26014 + i;
  const [estado, fecha, fijo] = FIJOS[numero] ?? (cola.pop() as Fila);
  return pedido(numero, estado, fecha, fijo);
});
export const TODOS: readonly Pedido[] = [...HISTORIA, ...PEDIDOS];

/** Los estados en el orden en que hay que atenderlos. */
export const URGENCIA: readonly EstadoSistema[] = [
  'vencido',
  'en-curso',
  'en-proceso',
  'pendiente',
  'completado',
  'anulado',
];
/** Primero lo que hay que atender y, dentro de eso, lo que vence antes; de lo ya cerrado, lo más reciente. */
export function porUrgencia(a: Pedido, b: Pedido): number {
  const cerrado = a.estado === 'completado' || a.estado === 'anulado';
  return (
    URGENCIA.indexOf(a.estado) - URGENCIA.indexOf(b.estado) ||
    (cerrado ? b.fecha.localeCompare(a.fecha) : a.fecha.localeCompare(b.fecha)) ||
    a.id.localeCompare(b.id)
  );
}

/** Un pedido con otro estado. Al anularlo se queda sin entrega; si vuelve, la recupera. */
export const conEstado = (p: Pedido, estado: EstadoSistema): Pedido => ({
  ...p,
  estado,
  entrega: estado === 'anulado' ? null : p.fecha,
});
/** Un pedido con otra entrega: cambia también de semana. */
export const conFecha = (p: Pedido, fecha: string): Pedido => ({
  ...p,
  fecha,
  semana: semanaDe(fecha),
  entrega: p.estado === 'anulado' ? null : fecha,
});

/** Un pedido recién creado: el número que sigue y lo que se deduce de lo que se escribió. */
export function nuevoPedido(
  datos: Pick<Pedido, 'cliente' | 'producto' | 'cantidad' | 'valor' | 'responsable' | 'fecha'>,
  pedidos: readonly Pedido[],
): Pedido {
  const numero = Math.max(...pedidos.map((p) => Number(p.id.slice(3)))) + 1;
  return conFecha(
    {
      ...datos,
      id: `PE-${numero}`,
      estado: 'pendiente',
      ciudad: '',
      medio: 'Terrestre',
      semana: '',
      entrega: null,
      pagado: false,
    },
    datos.fecha,
  );
}

/* --- Las cuentas, una sola vez --- */
export function resumen(lista: readonly Pedido[] = PEDIDOS) {
  const suma = (l: readonly Pedido[], clave: 'cantidad' | 'valor') => l.reduce((s, p) => s + p[clave], 0);
  const de = (...estados: EstadoSistema[]) => lista.filter((p) => estados.includes(p.estado));
  const cuenta = (estado: EstadoSistema) => {
    const l = de(estado);
    return { n: l.length, unidades: suma(l, 'cantidad'), valor: suma(l, 'valor') };
  };
  const vivos = lista.filter((p) => p.estado !== 'anulado');
  const completados = de('completado');
  const vencidos = de('vencido').length;
  const deben = completados.filter((p) => !p.pagado);
  return {
    total: lista.length,
    unidades: suma(vivos, 'cantidad'),
    valor: suma(vivos, 'valor'),
    porEstado: {
      pendiente: cuenta('pendiente'),
      'en-proceso': cuenta('en-proceso'),
      'en-curso': cuenta('en-curso'),
      completado: cuenta('completado'),
      vencido: cuenta('vencido'),
      anulado: cuenta('anulado'),
    } satisfies Record<EstadoSistema, { n: number; unidades: number; valor: number }>,
    abiertos: de('pendiente', 'en-proceso', 'en-curso', 'vencido').length,
    hoy: vivos.filter((p) => p.fecha === HOY && p.estado !== 'completado').length,
    entregadas: suma(completados, 'cantidad'),
    porCobrar: { valor: suma(deben, 'valor'), clientes: new Set(deben.map((p) => p.cliente)).size },
    aTiempo: completados.length + vencidos
      ? Math.round((completados.length / (completados.length + vencidos)) * 100)
      : 100,
  };
}

export type SemanaPedidos = { semana: string; n: number } & Record<Medio, number>;
/** Pedidos por semana y por medio, en orden. */
export function porSemana(lista: readonly Pedido[] = TODOS): SemanaPedidos[] {
  const filas = new Map<string, SemanaPedidos>();
  for (const p of lista) {
    if (p.estado === 'anulado') continue;
    const f = filas.get(p.semana) ?? { semana: p.semana, n: 0, Terrestre: 0, Marítimo: 0, Aéreo: 0 };
    f.n++;
    f[p.medio]++;
    filas.set(p.semana, f);
  }
  return [...filas.values()].sort((a, b) => a.semana.localeCompare(b.semana, 'es', { numeric: true }));
}

export interface Despacho {
  id: string;
  titulo: string;
  persona: string;
  cuando: string;
}

export const DESPACHOS: readonly ColumnaTablero<Despacho>[] = [
  {
    id: 'por-hacer',
    titulo: 'Por hacer',
    vacio: 'Nada por hacer',
    fichas: [
      { id: 'D-201', titulo: 'Reservar cupo del barco a Lima', persona: 'Ana Navarro', cuando: 'Vence hoy' },
      { id: 'D-204', titulo: 'Pedir certificado de origen', persona: 'Bruno Salas', cuando: '23 dic' },
      { id: 'D-206', titulo: 'Cotizar flete a Medellín', persona: 'Carla Ríos', cuando: '26 dic' },
    ],
  },
  {
    id: 'en-curso',
    titulo: 'En curso',
    vacio: 'Nadie está en algo',
    fichas: [
      { id: 'D-198', titulo: 'Cargar 412 paneles de Altamira', persona: 'Diego Mora', cuando: 'Hoy' },
      { id: 'D-199', titulo: 'Empacar luminarias de Nordika', persona: 'Ana Navarro', cuando: '23 dic' },
    ],
  },
  {
    id: 'revision',
    titulo: 'Revisión',
    tope: 3,
    vacio: 'Todo revisado',
    fichas: [
      { id: 'D-190', titulo: 'Factura de Brisa Textil', persona: 'Carla Ríos', cuando: '22 dic' },
      { id: 'D-193', titulo: 'Lista de empaque de Corvel', persona: 'Bruno Salas', cuando: '24 dic' },
    ],
  },
  {
    id: 'despachado',
    titulo: 'Despachado',
    vacio: 'Suelta aquí lo que ya salió',
    fichas: [{ id: 'D-187', titulo: 'Sillas para Tessera', persona: 'Diego Mora', cuando: 'Salió ayer' }],
  },
];

export const TAREAS: readonly FilaCronograma[] = [
  { nombre: 'Paneles de Altamira', quien: 'DM', tonoQuien: 4, desde: '2026-12-18', hasta: '2026-12-24', avance: 0.6 },
  { nombre: 'Luminarias de Nordika', quien: 'AN', tonoQuien: 1, desde: '2026-12-21', hasta: '2026-12-23', avance: 0.3 },
  { nombre: 'Certificado de origen', quien: 'BS', tonoQuien: 2, desde: '2026-12-22', hasta: '2026-12-28', tono: 2 },
  { nombre: 'Barco a Lima', quien: 'AN', tonoQuien: 1, desde: '2026-12-27', hasta: '2027-01-06', tono: 3 },
  { nombre: 'Llega a Lima', hito: '2027-01-07' },
];
