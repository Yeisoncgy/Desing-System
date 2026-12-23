import { aviso, plural, proceso } from '../obsidiana';

export const espera = (ms: number) => new Promise<void>((listo) => setTimeout(listo, ms));

/** Un trabajo de mentira, para ver la cápsula: nace del botón, cuenta sus pasos y termina. */
export async function exportar(boton: Element, cuantos: number, nombre = 'Pedidos.xlsx') {
  let sigue = true;
  const p = proceso({
    titulo: `Exportando ${plural(cuantos, 'pedido', 'pedidos')}`,
    desde: boton,
    pasos: ['Reunir los datos', 'Armar el archivo', 'Guardar'],
    alCancelar: () => {
      sigue = false;
    },
  });
  await espera(900);
  if (!sigue) return;
  p.avanzar(plural(cuantos, 'fila', 'filas'));
  for (let i = 1; i <= 12 && sigue; i++) {
    p.valor(0.33 + (i / 12) * 0.4, `${Math.round((cuantos * i) / 12)} de ${cuantos}`);
    await espera(170);
  }
  if (!sigue) return;
  p.avanzar();
  await espera(700);
  if (!sigue) return;
  p.listo(`${nombre} está listo`, { texto: 'Abrir', hacer: () => aviso('Aquí se abriría el archivo') });
}
