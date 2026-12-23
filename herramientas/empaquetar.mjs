#!/usr/bin/env node
/*
 * Obsidiana · empaquetar
 *
 *   node herramientas/empaquetar.mjs            arma todo lo que se genera
 *   node herramientas/empaquetar.mjs --mirar    lo repite cada vez que cambia una pieza
 *
 * js/obsidiana.js   sale de js/fuente/*.js en orden. Es un guion clásico: abre con doble clic.
 * dist/             para llevar a otro proyecto: obsidiana.css (una hoja), obsidiana.js (iconos,
 *                   dibujos y comportamientos) y fuentes/. Se copia la carpeta y nada más.
 *
 * react/src/estilos las mismas hojas para el kit de React, en una capa que Tailwind puede pisar.
 * index.html        el catálogo, con catalogo/plantilla.html y catalogo/vistas/.
 * tokens/tokens.json y la comprobación de contraste, con tokens/generar.mjs.
 *
 * Sin dependencias: solo Node.
 */
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { watch } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { generar } from "../tokens/generar.mjs";
import { armarCatalogo } from "./catalogo.mjs";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const en = (...p) => join(RAIZ, ...p);

const CABECERA = `/*!
 * Obsidiana 2 · comportamientos (JavaScript puro, sin dependencias).
 * Armado por herramientas/empaquetar.mjs con las piezas de js/fuente/. No editar aquí.
 *
 *   <link rel="stylesheet" href="css/obsidiana.css">
 *   <script src="iconos/iconos.js" defer></script>
 *   <script src="ilustraciones/ilustraciones.js" defer></script>
 *   <script src="js/obsidiana.js" defer></script>
 *
 * Guion clásico: funciona con doble clic (file://) y por http. Expone window.Obsidiana y arranca
 * solo con los atributos data-ob-*. Lo que se agregue después al documento también arranca solo.
 *
 * Para que el tema no parpadee al cargar, esto va en <head>, antes de las hojas de estilo:
 *   <script>
 *     try { document.documentElement.dataset.theme = localStorage.getItem("obsidiana:tema") === "claro" ? "claro" : "oscuro"; }
 *     catch { document.documentElement.dataset.theme = "oscuro"; }
 *   </script>
 */
`;

async function armarGuion() {
  const piezas = (await readdir(en("js/fuente"))).filter((n) => n.endsWith(".js")).sort();
  const partes = await Promise.all(piezas.map((n) => readFile(en("js/fuente", n), "utf8")));
  const cuerpo = partes.map((t) => t.trim()).join("\n\n");
  const guion = `${CABECERA}(function () {\n"use strict";\n\n${cuerpo}\n})();\n`;
  await writeFile(en("js/obsidiana.js"), guion);
  return { guion, cuerpo, piezas: piezas.length };
}

/** En Windows las rutas llevan «\\», y en una hoja de estilo «\\a» es otra letra: sin esto el sistema sale sin las suyas. */
const conBarras = (ruta) => ruta.split(sep).join("/");

/** Sigue los @import en su sitio y reescribe las rutas de las letras. `sin`: hojas que no entran. */
async function armarHoja(archivo, sin = []) {
  if (sin.some((n) => conBarras(archivo).endsWith(n))) return "";
  const texto = await readFile(archivo, "utf8");
  const carpeta = dirname(archivo);
  // Cada hoja arregla solo sus rutas: lo que ya viene armado de otra no se vuelve a tocar
  const propias = (css) =>
    css.replace(/url\("(?!data:|#|https?:)([^"]+\.woff2)"\)/g, (_, ruta) => `url("fuentes/${conBarras(relative(en("fuentes"), resolve(carpeta, ruta)))}")`);
  let salida = "";
  let desde = 0;
  const importes = /^@import url\("([^"]+)"\);\s*$/gm;
  for (const m of texto.matchAll(importes)) {
    salida += propias(texto.slice(desde, m.index)) + (await armarHoja(resolve(carpeta, m[1]), sin));
    desde = m.index + m[0].length;
  }
  return salida + propias(texto.slice(desde));
}

/** Quita comentarios y espacios de sobra sin tocar lo que va entre comillas. */
function apretar(css) {
  return css
    .replace(/("(?:[^"\\]|\\.)*")|\/\*[\s\S]*?\*\//g, (_, texto) => texto ?? "")
    .replace(/("(?:[^"\\]|\\.)*")|\s+/g, (_, texto) => texto ?? " ")
    .replace(/("(?:[^"\\]|\\.)*")|\s*([{};])\s*/g, (_, texto, signo) => texto ?? signo)
    .replace(/;}/g, "}")
    .replace(/}/g, "}\n")
    .trim();
}

/*
 * El motor del kit de React es el mismo, sin lo que allá ya hace cada componente (ventanas, menús, campos,
 * tablas, paleta…). Se quitan esos nombres públicos, esos iniciadores y lo que en js/fuente/ lleva encima el
 * comentario «solo sin React»; y después, todo lo que ya no llama nadie. Baja a la mitad.
 */
const SIN_REACT = {
  publico: "tecla posicionar flotante pista menu popover modal confirmar pestanas segmentado lateral vistas paleta pin selector boton tabla paginacion filtros reanimar vacio progreso".split(" "),
  iniciadores: "app mod menu menu-contextual emergente pestanas secciones segmentado tira tema fecha deslizador numero pin etiquetas archivo acordeon cuentas tabla lote filtros escalonar ver-tabla redactor vistas".split(" ").map((x) => `"[data-ob-${x}]"`).concat('"select[data-ob-selector]"', '".ob-casilla', '".ob-radio', '".ob-interruptor')
};
function recortarParaReact(texto) {
  // Un trozo es algo escrito al ras del margen, con el comentario que lleva encima
  const trozos = [];
  let actual = [];
  let abierto = false; // ya empezó el código, no solo su comentario
  let enComentario = false;
  for (const linea of texto.split("\n")) {
    const esComentario = enComentario || /^(\/\*|\/\/| \*)/.test(linea);
    if (abierto && /^\S/.test(linea) && !/^[)}\]]/.test(linea)) {
      trozos.push(actual);
      [actual, abierto] = [[], false];
    }
    actual.push(linea);
    if (/^\/\*/.test(linea)) enComentario = true;
    if (/\*\//.test(linea)) enComentario = false;
    if (!esComentario && /^\S/.test(linea)) abierto = true;
  }
  trozos.push(actual);
  const partes = trozos.map((lineas) => {
    const todo = lineas.join("\n");
    const codigo = todo.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, " ").trim();
    const m = codigo.match(/^(?:async )?function\*? ([\w$]+)|^(?:const|let|class) (?:([\w$]+)|[{[]([^=]*?)[}\]] =)/);
    const nombres = m ? (m[1] || m[2] ? [m[1] || m[2]] : m[3].split(",").map((x) => x.split(":").pop().trim())) : [];
    return { todo, codigo, nombres, palabras: new Set(codigo.match(/[\w$]+/g)) };
  });
  const sobra = ({ todo, codigo }) => /solo sin React/.test(todo) || SIN_REACT.publico.some((n) => new RegExp(`^O\\.${n}\\b`).test(codigo));
  for (const p of partes) {
    if (!/^const INICIADORES/.test(p.codigo)) continue;
    p.todo = p.todo.split("\n").filter((l) => !SIN_REACT.iniciadores.some((s) => l.trim().startsWith(`[${s}`))).join("\n");
    p.palabras = new Set(p.todo.match(/[\w$]+/g));
  }
  // Lo que corre al cargar se queda; de lo demás, solo lo que alguien nombra
  const quedan = new Set(partes.filter((p) => !p.nombres.length && p.codigo && !sobra(p)));
  const donde = new Map(partes.flatMap((p) => p.nombres.map((n) => [n, p])));
  const pila = [...quedan];
  while (pila.length)
    for (const palabra of pila.pop().palabras) {
      const p = donde.get(palabra);
      if (p && !quedan.has(p)) quedan.add(p), pila.push(p);
    }
  return partes.filter((p) => quedan.has(p)).map((p) => p.todo.trimEnd()).join("\n");
}

/** El kit de React usa la misma hoja: tokens aparte (con el puente de Tailwind) y lo demás en una capa. */
async function armarReact(cuerpo) {
  const destino = en("react/src/estilos");
  const avisoMotor = "/*! Generado por herramientas/empaquetar.mjs desde js/fuente/, sin lo que ya hacen los componentes. No editar aquí. */\n";
  const aviso = "/*! Generado por herramientas/empaquetar.mjs desde css/, iconos/ y fuentes/. No editar aquí. */\n";
  await writeFile(join(destino, "obsidiana.css"), `${aviso}${apretar(await armarHoja(en("css/obsidiana.css"), ["tokens/tokens.css", "fuentes/fuentes.css"]))}\n`);
  await writeFile(join(destino, "fuentes.css"), `${aviso}${apretar(await armarHoja(en("fuentes/fuentes.css")))}\n`);
  await rm(join(destino, "fuentes"), { recursive: true, force: true });
  await cp(en("fuentes"), join(destino, "fuentes"), { recursive: true, filter: (r) => !/\.css$/.test(r) });
  await cp(en("iconos/react"), en("react/src/obsidiana/iconos"), { recursive: true });
  // El motor sin compilar: la luz, las gráficas, el tablero… se comportan igual en los dos kits
  await mkdir(en("react/src/obsidiana/motor"), { recursive: true });
  await writeFile(en("react/src/obsidiana/motor/obsidiana.js"), `${avisoMotor}(function () {\n"use strict";\n\n${recortarParaReact(cuerpo)}\n})();\n`);
}

export async function empaquetar({ rapido = false } = {}) {
  const { malos } = generar({ contraste: !rapido });
  const { guion, cuerpo, piezas } = await armarGuion();
  const css = apretar(await armarHoja(en("css/obsidiana.css")));
  await rm(en("dist"), { recursive: true, force: true });
  await mkdir(en("dist"), { recursive: true });
  await writeFile(en("dist/obsidiana.css"), `@charset "utf-8";\n/*! Obsidiana 2 · armado por herramientas/empaquetar.mjs. No editar aquí. */\n${css}\n`);
  await writeFile(en("dist/obsidiana.js"), `\ufeff${await readFile(en("iconos/iconos.js"), "utf8")}\n${await readFile(en("ilustraciones/ilustraciones.js"), "utf8")}\n${guion}`); // con su marca de codificación: en una página que no diga la suya, una «ñ» rompería el guion entero
  await cp(en("fuentes"), en("dist/fuentes"), { recursive: true, filter: (r) => !/\.css$/.test(r) });
  const kb = (t) => `${(Buffer.byteLength(t) / 1024).toFixed(0)} KB`;
  console.log(`js/obsidiana.js  ${piezas} piezas, ${kb(guion)}\ndist/obsidiana.css  ${kb(css)}`);
  await armarReact(cuerpo);
  await armarCatalogo();
  if (malos.length) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await empaquetar();
  if (process.argv.includes("--mirar")) {
    let espera = 0;
    for (const carpeta of ["js/fuente", "css", "tokens", "iconos", "catalogo"]) {
      watch(en(carpeta), { recursive: true }, (_, archivo) => {
        if (/\.(css|js|html)$/.test(archivo || "") && !/^catalogo\.(css|js)$/.test(archivo)) {
          clearTimeout(espera);
          espera = setTimeout(() => empaquetar({ rapido: true }).catch(console.error), 120);
        }
      });
    }
  }
}
