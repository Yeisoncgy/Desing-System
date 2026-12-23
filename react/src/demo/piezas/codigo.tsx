import type { ReactNode } from 'react';

/*
 * El código de cada muestra sale del mismo archivo que la dibuja: lo que se lee es lo que está
 * corriendo, y se puede pegar entero en una herramienta. Baja solo cuando alguien lo pide.
 */
const ARCHIVOS = import.meta.glob<string>('./*.tsx', { query: '?raw', import: 'default' });

/** De dónde sale cada cosa en esta página y cómo se importa en una herramienta. */
const ORIGENES = [
  ['react', 'react'],
  ['../../obsidiana', './obsidiana'],
  ['../datos', './datos'],
  ['../exportar', './exportar'],
  ['../ruta', './ruta'],
] as const;

/** Se nombra en el texto, y no como atributo ni como llave de un objeto. */
const usa = (texto: string, nombre: string) => new RegExp(`\\b${nombre}\\b(?![:=])`).test(texto);

/** Lo que un archivo declara al margen, por nombre: funciones, constantes y tipos. */
const declaraciones = (fuente: string) =>
  fuente
    .split(/^(?=(?:export )?(?:const|function|type) )/m)
    .slice(1)
    .map((trozo) => ({
      nombre: trozo.match(/(?:const|function|type) (\w+)/)?.[1] ?? '',
      // Hasta donde empieza el comentario de la que sigue
      texto: trozo.replace(/^export /, '').replace(/\n\/[*/].*$/s, '').trim(),
    }));

/** `ruta` es «Botones/QueTrabajan»: el archivo y la función que dibuja la muestra. */
export async function codigoDe(ruta: string): Promise<string> {
  const [archivo, muestra] = ruta.split('/');
  const fuente = (await ARCHIVOS[`./${archivo}.tsx`]?.()) ?? '';
  const todas = declaraciones(fuente);
  // Va con lo del archivo que la muestra usa: una constante, el dibujo de una fila
  const puestas = new Set([muestra]);
  const conLoSuyo = (texto: string): string[] => [
    ...todas.flatMap((d) => {
      if (puestas.has(d.nombre) || !usa(texto, d.nombre)) return [];
      puestas.add(d.nombre);
      return conLoSuyo(d.texto);
    }),
    texto,
  ];
  // El marco de esta página no hace falta afuera
  const suya = (todas.find((d) => d.nombre === muestra)?.texto ?? '')
    .replace(/<Muestra.*?>\n/s, '<>\n')
    .replace('</Muestra>', '</>');
  const cuerpo = conLoSuyo(suya).join('\n\n');

  const importa = ORIGENES.flatMap(([aqui, afuera]) => {
    const lista = fuente.match(new RegExp(`import \\{([^}]*)\\} from '${aqui}'`))?.[1] ?? '';
    const nombres = lista
      .split(',')
      .map((x) => x.trim())
      .filter((x) => x && usa(cuerpo, x.replace('type ', '')));
    const linea = `import { ${nombres.join(', ')} } from '${afuera}';`;
    return nombres.length ? [linea.replace(/(.{76,90}?,) /g, '$1\n  ')] : [];
  });
  return `${importa.join('\n')}\n\n${cuerpo}`;
}

const TROZOS =
  /(?<c>\/\/.*|\/\*[\s\S]*?\*\/)|(?<v>'[^'\n]*'|"[^"\n]*"|`[^`]*`)|(?<t>(?<=[\s({>]<\/?)[A-Za-z][\w.]*)|(?<a>\b[\w-]+(?==["{]))/g;

/** Lo mínimo para leerlo de un vistazo: etiquetas, atributos, valores y comentarios. */
export function colorear(codigo: string): ReactNode[] {
  const partes: ReactNode[] = [];
  let hasta = 0;
  for (const m of codigo.matchAll(TROZOS)) {
    const clase = Object.entries(m.groups ?? {}).find(([, texto]) => texto)?.[0];
    partes.push(
      codigo.slice(hasta, m.index),
      <span key={m.index} className={clase}>
        {m[0]}
      </span>,
    );
    hasta = m.index + m[0].length;
  }
  return [...partes, codigo.slice(hasta)];
}
