#!/usr/bin/env node
/*
 * Obsidiana · generador de tokens.
 *
 *   node tokens/generar.mjs
 *
 * Fuente única: tokens/tokens.css (variables) y tokens/tailwind.css (puente con Tailwind v4).
 * Genera:
 *   - tokens/tokens.json                 formato Design Tokens (DTCG)
 *   - react/src/estilos/tokens.css       copia para el kit React (variables + puente)
 * Sin dependencias. No edites a mano los archivos generados.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '..');
const css = readFileSync(join(aqui, 'tokens.css'), 'utf8');
const puente = readFileSync(join(aqui, 'tailwind.css'), 'utf8');

/* ---------------------------------------------------------------------------------------- */
/* Lectura: bloques `selector { --a: b; }` con valores de varias líneas, comillas y paréntesis */
/* ---------------------------------------------------------------------------------------- */
function leerBloques(texto) {
  const sinComentarios = texto.replace(/\/\*[\s\S]*?\*\//g, '');
  const bloques = [];
  let i = 0;
  while (i < sinComentarios.length) {
    const abre = sinComentarios.indexOf('{', i);
    if (abre === -1) break;
    const selector = sinComentarios.slice(i, abre).trim().replace(/\s+/g, ' ');
    let j = abre + 1;
    let comilla = null;
    let parentesis = 0;
    let actual = '';
    const declaraciones = [];
    for (; j < sinComentarios.length; j++) {
      const c = sinComentarios[j];
      if (comilla) {
        actual += c;
        if (c === comilla) comilla = null;
        continue;
      }
      if (c === '"' || c === "'") {
        comilla = c;
        actual += c;
        continue;
      }
      if (c === '(') parentesis++;
      if (c === ')') parentesis--;
      if (c === ';' && parentesis === 0) {
        declaraciones.push(actual.trim());
        actual = '';
        continue;
      }
      if (c === '}' && parentesis === 0) break;
      actual += c;
    }
    const tokens = [];
    for (const d of declaraciones) {
      const m = d.match(/^--([\w-]+)\s*:\s*([\s\S]+)$/);
      if (m) tokens.push([m[1], m[2].replace(/\s+/g, ' ').trim()]);
    }
    bloques.push({ selector, tokens });
    i = j + 1;
  }
  return bloques;
}

function grupoDe(selector) {
  const marca = selector.match(/data-marca="([\w-]+)"/);
  if (marca) return `marca-${marca[1]}-${selector.includes('"claro"') ? 'claro' : 'oscuro'}`;
  if (selector.includes('data-lateral="oscura"')) return 'lateral-oscura';
  if (selector.includes('"oscuro"') && selector.includes('"claro"')) return 'derivados';
  if (selector.includes('"oscuro"')) return 'oscuro';
  if (selector.includes('"claro"')) return 'claro';
  return 'comunes';
}

function tipar(nombre, valor) {
  if (nombre.startsWith('fuente-')) {
    return ['fontFamily', valor.split(',').map((f) => f.trim().replace(/^["']|["']$/g, ''))];
  }
  if (/^cubic-bezier\(/.test(valor)) {
    return ['cubicBezier', valor.slice(13, -1).split(',').map((n) => Number(n.trim()))];
  }
  if (/^-?\d+(\.\d+)?ms$/.test(valor)) return ['duration', valor];
  if (nombre.endsWith('-peso') && /^\d+$/.test(valor)) return ['fontWeight', Number(valor)];
  if (/^-?\d+(\.\d+)?(px|em|rem)$/.test(valor)) return ['dimension', valor];
  if (/^(#[0-9a-f]{3,8}|rgba?\(|color-mix\()/i.test(valor)) return ['color', valor];
  return ['string', valor];
}

const bloques = leerBloques(css);
const json = {
  $description:
    'Obsidiana · tokens en formato Design Tokens (DTCG). Generado desde tokens/tokens.css con `node tokens/generar.mjs`. Los valores con var() o funciones CSS se guardan como texto ($type string).',
};
let total = 0;
for (const { selector, tokens } of bloques) {
  const grupo = grupoDe(selector);
  json[grupo] ??= {};
  for (const [nombre, valor] of tokens) {
    const [$type, $value] = tipar(nombre, valor);
    json[grupo][nombre] = { $type, $value, $extensions: { 'obsidiana.css': `--${nombre}` } };
    total++;
  }
}
writeFileSync(join(aqui, 'tokens.json'), `${JSON.stringify(json, null, 2)}\n`);

/* ---------------------------------------------------------------------------------------- */
/* Copia para React: mismo cuerpo, nombres de marca del kit y el puente de Tailwind al final   */
/* ---------------------------------------------------------------------------------------- */
const inicioCuerpo = css.indexOf('/* ------');
const cuerpo = css
  .slice(inicioCuerpo)
  .replaceAll('--ibc-logo-tinta', '--logo-tinta')
  .replace(/--ibc-logo-azul:[^;]+;/g, '--logo-acento: var(--acento);')
  .replace('/* Logo: sobre fondo oscuro el gris pasa a un neutro claro; el azul se conserva */', '/* Marca: sobre fondo oscuro la tinta pasa a un neutro claro; el acento se conserva */');
const cuerpoPuente = puente.slice(puente.indexOf('@theme'));
const cabeceraReact = `/*
 * Obsidiana: tokens del sistema de diseño (docs/DISENO.md).
 *
 * GENERADO por design-system/tokens/generar.mjs desde tokens/tokens.css y tokens/tailwind.css.
 * No lo edites a mano: cambia la fuente y vuelve a generar.
 *
 * Única fuente de color, radio, sombra, tipografía y movimiento de la interfaz. Ningún componente
 * escribe un color o una medida a mano: usa estas variables, directamente o a través de las
 * utilidades de Tailwind generadas en \`@theme inline\` al final del archivo
 * (bg-sup-1, text-texto-2, border-linea, rounded-tarjeta, shadow-flotante, text-cifra…).
 *
 * Temas: \`data-theme="oscuro"\` (nativo, por defecto) y \`data-theme="claro"\` en <html>. Los mismos
 * atributos en un contenedor reescriben los tokens dentro de él (la página Sistema los usa para
 * mostrar los dos temas lado a lado).
 * Barra lateral oscura en tema claro: \`data-lateral="oscura"\` en <html>.
 */

`;
const react = `${cabeceraReact}${cuerpo.trimEnd()}

/* ------------------------------------------------------------------------------------------ */
/* Puente con Tailwind v4                                                                      */
/* ------------------------------------------------------------------------------------------ */
${cuerpoPuente.trimEnd()}
`;
writeFileSync(join(raiz, 'react', 'src', 'estilos', 'tokens.css'), react);

console.log(`tokens.json: ${total} tokens en ${Object.keys(json).length - 1} grupos`);
console.log('react/src/estilos/tokens.css: actualizado');
