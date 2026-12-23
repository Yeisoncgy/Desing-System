#!/usr/bin/env node
/*
 * Obsidiana · generador de tokens.
 *
 *   node tokens/generar.mjs
 *
 * Fuente única: tokens/tokens.css (variables) y tokens/tailwind.css (puente con Tailwind v4).
 * Escribe:
 *   - tokens/tokens.json              formato Design Tokens (DTCG 2025.10), con los colores ya
 *                                     calculados: sirve para Figma, Style Dictionary o una app nativa
 *   - react/src/estilos/tokens.css    copia para el kit de React (variables + puente)
 * Y comprueba el contraste con los 360 tonos de marca posibles: si alguno no se lee, falla.
 *
 * Sin dependencias. No edites a mano los archivos generados.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../js/piezas/color.js';

const { evaluar, aHex, contraste, deOklch, sobre } = globalThis.ObsidianaColor;
const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const leerArchivo = (...p) => readFileSync(join(RAIZ, ...p), 'utf8');

/* ---------------------------------------------------------------------------------------- */
/* Lectura: bloques `selector { --a: b; }` con valores de varias líneas, comillas y paréntesis */
/* ---------------------------------------------------------------------------------------- */
export function leerBloques(texto) {
  const css = texto.replace(/\/\*[\s\S]*?\*\//g, '');
  const bloques = [];
  let i = 0;
  while (i < css.length) {
    const abre = css.indexOf('{', i);
    if (abre === -1) break;
    const selector = css.slice(i, abre).trim().replace(/\s+/g, ' ');
    const tokens = [];
    let j = abre + 1;
    let comilla = null;
    let parentesis = 0;
    let actual = '';
    for (; j < css.length; j++) {
      const c = css[j];
      if (comilla) {
        if (c === comilla) comilla = null;
      } else if (c === '"' || c === "'") comilla = c;
      else if (c === '(') parentesis++;
      else if (c === ')') parentesis--;
      else if (parentesis === 0 && (c === ';' || c === '}')) {
        const m = actual.trim().match(/^--([\w-]+)\s*:\s*([\s\S]+)$/);
        if (m) tokens.push([m[1], m[2].replace(/\s+/g, ' ').trim()]);
        actual = '';
        if (c === '}') break;
        continue;
      }
      actual += c;
    }
    bloques.push({ selector, tokens });
    i = j + 1;
  }
  return bloques;
}

function grupoDe(selector) {
  const marca = selector.match(/data-marca="([\w-]+)"/);
  if (marca) return `marca-${marca[1]}`;
  const densidad = selector.match(/data-densidad="(\w+)"/);
  if (densidad) return `densidad-${densidad[1]}`;
  if (selector.includes('data-lateral="oscura"')) return 'claro-lateral-oscura';
  if (selector.includes('[data-marca]')) return 'derivados';
  if (selector.includes('"oscuro"')) return 'oscuro';
  if (selector.includes('"claro"')) return 'claro';
  return 'comunes';
}

/** Tokens por grupo y, de cada tema, la tabla completa de variables para poder calcular. */
export function leerTokens() {
  const grupos = {};
  for (const { selector, tokens } of leerBloques(leerArchivo('tokens', 'tokens.css'))) {
    Object.assign((grupos[grupoDe(selector)] ??= {}), Object.fromEntries(tokens));
  }
  const con = (...mas) => Object.assign({}, grupos.comunes, ...mas, grupos.derivados);
  return {
    grupos,
    temas: {
      oscuro: con(grupos.oscuro),
      claro: con(grupos.claro),
      'claro-lateral-oscura': con(grupos.claro, grupos['claro-lateral-oscura'])
    }
  };
}

/* ---------------------------------------------------------------------------------------- */
/* DTCG: cada token con el tipo que admite el estándar; lo que es solo CSS va en $extensions   */
/* ---------------------------------------------------------------------------------------- */
const r4 = (n) => Math.round(n * 1e4) / 1e4;
const valorColor = (c) => ({ colorSpace: 'srgb', components: c.slice(0, 3).map(r4), ...(c[3] < 1 && { alpha: r4(c[3]) }), hex: aHex(c) });
const px = (n) => ({ value: r4(n), unit: 'px' });

function partir(texto, separador) {
  const partes = [];
  let n = 0;
  let desde = 0;
  for (let i = 0; i <= texto.length; i++) {
    if (texto[i] === '(') n++;
    else if (texto[i] === ')') n--;
    if (i === texto.length || (n === 0 && (separador === ' ' ? /\s/.test(texto[i]) : texto[i] === separador))) {
      if (i > desde) partes.push(texto.slice(desde, i).trim());
      desde = i + 1;
    }
  }
  return partes.filter(Boolean);
}

function sombra(texto, vars) {
  const capas = partir(texto, ',').map((capa) => {
    const partes = partir(capa, ' ');
    const inset = partes.includes('inset');
    const medidas = partes.filter((p) => /^-?[\d.]+(px)?$/.test(p)).map(parseFloat);
    const color = evaluar(partes.find((p) => p !== 'inset' && !/^-?[\d.]+(px)?$/.test(p)) ?? '', vars);
    if (!color || medidas.length < 2 || partes.length !== medidas.length + 1 + (inset ? 1 : 0)) return null;
    const [x, y, difuso = 0, extension = 0] = medidas;
    return { color: valorColor(color), offsetX: px(x), offsetY: px(y), blur: px(difuso), spread: px(extension), ...(inset && { inset: true }) };
  });
  return capas.length && capas.every(Boolean) ? capas : null;
}

function tipar(nombre, valor, vars) {
  let m;
  if (nombre.startsWith('fuente-')) return ['fontFamily', valor.split(',').map((f) => f.trim().replace(/^["']|["']$/g, ''))];
  if ((m = valor.match(/^cubic-bezier\((.+)\)$/))) return ['cubicBezier', m[1].split(',').map(Number)];
  if ((m = valor.match(/^(-?[\d.]+)(ms|s)$/))) return ['duration', { value: Number(m[1]), unit: m[2] }];
  if ((m = valor.match(/^(-?[\d.]+)(px|rem)$/))) return ['dimension', { value: Number(m[1]), unit: m[2] }];
  if (/(^|-)peso(-|$)/.test(nombre) && /^\d+$/.test(valor)) return ['fontWeight', Number(valor)];
  if ((m = valor.match(/^(-?[\d.]+)(%?)$/))) return ['number', r4(Number(m[1]) / (m[2] ? 100 : 1))];
  if (/^sombra-(?!fija)/.test(nombre)) {
    const s = sombra(valor, vars);
    return s && ['shadow', s];
  }
  const color = /gradient|url\(|^linear\(/.test(valor) ? null : evaluar(valor, vars);
  return color && color.every((n) => Number.isFinite(n)) ? ['color', valorColor(color)] : null;
}

function armarJson({ grupos, temas }) {
  const soloCss = {};
  const pasar = (grupo, tokens, vars) => {
    const salida = {};
    for (const [nombre, valor] of Object.entries(tokens)) {
      const t = tipar(nombre, valor, vars);
      if (t) salida[nombre] = { $type: t[0], $value: t[1], $extensions: { 'obsidiana.css': /var\(|from|color-mix/.test(valor) ? { variable: `--${nombre}`, formula: valor } : { variable: `--${nombre}` } } };
      else (soloCss[grupo] ??= {})[`--${nombre}`] = valor;
    }
    return salida;
  };
  // Papeles de letra: compuestos, con el interlineado como múltiplo y el espaciado en px
  const letra = {};
  for (const n of Object.keys(grupos.comunes)) {
    const papel = n.match(/^txt-([\w-]+?)-alto$/)?.[1];
    if (!papel) continue;
    const de = (s) => grupos.comunes[`txt-${papel}${s}`];
    const tamano = parseFloat(de(''));
    const codigo = papel === 'codigo';
    letra[papel] = {
      $type: 'typography',
      $value: {
        fontFamily: codigo ? 'JetBrains Mono' : 'Asap Sharp',
        fontSize: px(tamano),
        fontWeight: Number(de('-peso') ?? grupos.oscuro['peso-texto']),
        letterSpacing: px(parseFloat(de('-espacio') ?? 0) * tamano),
        lineHeight: r4(parseFloat(de('-alto')) / tamano)
      },
      $extensions: { 'obsidiana.css': { ancho: /^titulo|portada/.test(papel) ? grupos.comunes['ancho-titulo'] : /^cifra/.test(papel) ? grupos.comunes['ancho-cifra'] : '100%' } }
    };
  }
  const json = {
    $description: 'Obsidiana 2 · tokens en formato Design Tokens (DTCG 2025.10). Generado desde tokens/tokens.css con «node tokens/generar.mjs». Los colores van calculados con la marca Subproceso; la fórmula original está en $extensions.',
    comunes: pasar('comunes', grupos.comunes, temas.oscuro),
    letra
  };
  for (const tema of ['oscuro', 'claro']) json[tema] = pasar(tema, { ...grupos[tema], ...grupos.derivados }, temas[tema]);
  json['claro-lateral-oscura'] = pasar('claro-lateral-oscura', grupos['claro-lateral-oscura'], temas['claro-lateral-oscura']);
  for (const g of Object.keys(grupos)) if (/^(densidad|marca)-/.test(g)) json[g] = pasar(g, grupos[g], temas.oscuro);
  json.$extensions = { 'obsidiana.css': { nota: 'Valores que solo existen en CSS (cantos de luz, curvas de resorte, texturas)', ...soloCss } };
  return json;
}

/* ---------------------------------------------------------------------------------------- */
/* Contraste: los 360 tonos, de gris a color puro, y el tinte del negro en cada tono            */
/* ---------------------------------------------------------------------------------------- */
const CROMAS = [0, 0.05, 0.1, 0.15, 0.22, 0.32];
const SUPERFICIES = ['lienzo', 'sup-1', 'sup-2', 'sup-3', 'sup-ventana'];
export function revisarContraste({ temas }) {
  const peores = new Map();
  const anotar = (tema, que, minimo, valor, donde) => {
    const k = `${tema}|${que}`;
    if (!peores.has(k) || valor < peores.get(k).valor) peores.set(k, { tema, que, minimo, valor, donde });
  };
  for (const tema of ['oscuro', 'claro']) {
    const base = temas[tema];
    const fijo = (vars, n) => evaluar(`var(--${n})`, vars);
    // La marca: cualquier tono y croma. La luminosidad de la marca solo la lee el cursor.
    const planos = Object.fromEntries([...SUPERFICIES, 'marco', 'campo'].map((n) => [n, fijo(base, n)]));
    for (let h = 0; h < 360; h++) {
      for (const c of CROMAS) {
        const vars = { ...base, marca: aHex(deOklch([0.6, c, h])) };
        const de = (n) => evaluar(`var(--${n})`, vars);
        const donde = `tono ${h}, croma ${c}`;
        const texto = de('acento-texto');
        for (const s of SUPERFICIES) anotar(tema, 'enlace y acento con texto', 4.5, contraste(texto, planos[s]), `${donde}, sobre ${s}`);
        anotar(tema, 'texto sobre lo elegido', 4.5, contraste(texto, sobre(de('acento-suave'), planos['sup-1'])), donde);
        for (const r of ['acento-relleno', 'acento-relleno-alto', 'acento-relleno-bajo', 'acento-relleno-pulsado'])
          anotar(tema, 'texto del botón principal', 4.5, contraste(de('sobre-acento'), de(r)), `${donde}, ${r}`);
        for (const s of ['sup-1', 'campo']) anotar(tema, 'acento sin texto (foco, marcas)', 3, contraste(de('acento'), planos[s]), `${donde}, sobre ${s}`);
        anotar(tema, 'barras de una serie', 3, contraste(de('grafica-barra'), planos['sup-1']), donde);
      }
      for (const l of [0.25, 0.45, 0.6, 0.75, 0.92]) {
        const vars = { ...base, marca: aHex(deOklch([l, 0.12, h])) };
        for (const s of ['lienzo', 'sup-1', 'marco']) anotar(tema, 'cursor', 3, contraste(evaluar('var(--cursor)', vars), planos[s]), `tono ${h}, luz ${l}, sobre ${s}`);
      }
      // El tinte del negro y de los grises, hasta el doble del que trae el sistema
      if (h % 5) continue;
      for (const c of ['0', '0.014', '0.028']) {
        const vars = { ...base, 'neutro-h': String(h), 'neutro-c': c };
        const de = (n) => evaluar(`var(--${n})`, vars);
        const donde = `tinte ${h}, croma ${c}`;
        for (const s of [...SUPERFICIES, 'campo'])
          for (const t of ['texto-1', 'texto-2', 'texto-3']) anotar(tema, t, 4.5, contraste(de(t), de(s)), `${donde}, sobre ${s}`);
        for (const t of ['lateral-texto-1', 'lateral-texto-2', 'lateral-texto-3']) anotar(tema, 'barra lateral', 4.5, contraste(de(t), de('lateral')), `${donde}, ${t}`);
        for (const s of ['sup-1', 'campo']) anotar(tema, 'borde de casilla e interruptor', 3, contraste(sobre(de('campo-borde'), de(s)), de(s)), `${donde}, sobre ${s}`);
      }
    }
    for (const e of ['vivo', 'ambar', 'rojo', 'verde', 'gris']) {
      const [t, f] = [`${e}-texto`, `fondo-${e}`].map((n) => fijo(base, n));
      for (const s of SUPERFICIES) anotar(tema, 'texto de estado sobre su tinte', 4.5, contraste(t, sobre(f, planos[s])), `${e}, sobre ${s}`);
    }
    for (const r of ['rojo-relleno', 'rojo-relleno-hover', 'rojo-relleno-pulsado']) anotar(tema, 'texto del botón de peligro', 4.5, contraste('#ffffff', fijo(base, r)), r);
    for (let i = 1; i <= 6; i++) anotar(tema, 'series de gráfica', 3, contraste(fijo(base, `grafica-${i}`), planos['sup-1']), `serie ${i}`);
  }
  const lat = temas['claro-lateral-oscura'];
  for (const t of ['lateral-texto-1', 'lateral-texto-2', 'lateral-texto-3'])
    anotar('claro, barra oscura', 'barra lateral', 4.5, contraste(evaluar(`var(--${t})`, lat), evaluar('var(--lateral)', lat)), t);
  return [...peores.values()];
}

/* ---------------------------------------------------------------------------------------- */
/* Copia para React: mismo cuerpo y el puente de Tailwind al final                             */
/* ---------------------------------------------------------------------------------------- */
function copiaReact() {
  const css = leerArchivo('tokens', 'tokens.css');
  const puente = leerArchivo('tokens', 'tailwind.css');
  return `/*
 * Obsidiana 2 · tokens y puente con Tailwind v4.
 *
 * GENERADO por tokens/generar.mjs desde tokens/tokens.css y tokens/tailwind.css. No editar aquí:
 * cambia la fuente y vuelve a generar.
 */

${css.slice(css.indexOf('/* ------')).trimEnd()}

/* ------------------------------------------------------------------------------------------ */
/* Puente con Tailwind v4                                                                      */
/* ------------------------------------------------------------------------------------------ */
${puente.slice(puente.indexOf('@theme')).trimEnd()}
`;
}

export function generar({ detalle = false, contraste: conContraste = true } = {}) {
  const tokens = leerTokens();
  // El puente solo puede nombrar variables que existan
  const todos = new Set(Object.values(tokens.grupos).flatMap(Object.keys));
  const perdidas = [...leerArchivo('tokens', 'tailwind.css').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/var\(--([\w-]+)\)/g)].map((m) => m[1]).filter((n) => !todos.has(n));
  if (perdidas.length) throw new Error(`tokens/tailwind.css usa variables que no existen: ${[...new Set(perdidas)].join(', ')}`);

  const json = armarJson(tokens);
  writeFileSync(join(AQUI, 'tokens.json'), `${JSON.stringify(json, null, 2)}\n`);
  writeFileSync(join(RAIZ, 'react', 'src', 'estilos', 'tokens.css'), copiaReact());

  const cuenta = Object.entries(json).filter(([k]) => !k.startsWith('$')).reduce((s, [, g]) => s + Object.keys(g).length, 0);
  if (!conContraste) return { malos: [] };
  const peores = revisarContraste(tokens);
  const malos = peores.filter((p) => p.valor < p.minimo);
  const linea = (p) => `  ${p.valor < p.minimo ? '✕' : '·'} ${p.tema.padEnd(20)} ${p.que.padEnd(34)} ${p.valor.toFixed(2).padStart(6)}  (mínimo ${p.minimo})  ${p.donde}`;
  console.log(`tokens.json  ${cuenta} tokens`);
  console.log(`contraste  360 tonos × ${CROMAS.length} cromas × 2 temas: ${malos.length ? `${malos.length} pares no llegan` : 'todo pasa'}`);
  if (detalle || malos.length) console.log((detalle ? peores : malos).map(linea).join('\n'));
  return { malos };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (generar({ detalle: true }).malos.length) process.exitCode = 1;
}
