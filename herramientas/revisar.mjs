#!/usr/bin/env node
/*
 * Obsidiana · revisar
 *
 *   node herramientas/revisar.mjs                el propio sistema (lo empaqueta y lo revisa)
 *   node herramientas/revisar.mjs ../mi-app      una herramienta hecha con él
 *   node herramientas/revisar.mjs --sobrantes    además, tokens y clases que nadie usa
 *
 * Dice con archivo y línea lo que se sale del sistema: colores a mano, variables que no existen,
 * clases ob-* inventadas, letras ajenas, animar «all», emojis… Sale con código 1 si encuentra algo.
 *
 * Una excepción con su motivo se deja escrita en la misma línea o en la de arriba:
 *   /* obsidiana-permitir: el azul del mapa lo exige el proveedor *\/
 * y para un bloque entero, hasta la llave que lo cierra:
 *   /* obsidiana-permitir-bloque: maqueta en 3D, solo del catálogo *\/
 *
 * Sin dependencias: solo Node.
 */
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const en = (...p) => join(RAIZ, ...p);
const args = process.argv.slice(2);
const destino = args.find((a) => !a.startsWith("--"));
const propio = !destino || resolve(destino) === RAIZ;
const carpeta = propio ? RAIZ : resolve(destino);

const EXTENSIONES = new Set([".css", ".scss", ".html", ".htm", ".js", ".mjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro"]);
const FUERA = new Set(["node_modules", ".git", "dist", "build", "out", ".next", ".nuxt", ".svelte-kit", "coverage", "vendor", "public"]);
/** En el sistema propio solo cuenta lo que se escribe a mano. */
const GENERADO = [/^js\/obsidiana\.js$/, /^index\.html$/, /^iconos\/(?!fuente\/)/, /^ilustraciones\//, /^react\//, /^tokens\//, /^herramientas\//];

async function archivos(desde, lista = []) {
  if ((await stat(desde)).isFile()) return [desde];
  for (const e of await readdir(desde, { withFileTypes: true })) {
    if (e.name.startsWith(".") || FUERA.has(e.name)) continue;
    const ruta = join(desde, e.name);
    if (e.isDirectory()) await archivos(ruta, lista);
    else if (EXTENSIONES.has(extname(e.name))) lista.push(ruta);
  }
  return lista;
}

/* ---------- Lo que existe ---------- */
const DEFINE = /(?:^|[\s;{"'`(,[])(--[a-zA-Z][\w-]*)["'`\]]?\s*:/g;
const FIJA = /(?:setProperty|registerProperty)\(\s*(?:\{\s*name:\s*)?["'`](--[\w-]+)/g;
const PROPIEDAD = /@property\s+(--[\w-]+)/g;
const definidas = (texto, en = new Set()) => {
  for (const re of [DEFINE, FIJA, PROPIEDAD]) for (const m of texto.matchAll(re)) en.add(m[1]);
  return en;
};
const clasesDe = (css, en = new Set()) => {
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\.(ob-[a-z][\w-]*)/g)) en.add(m[1]);
  return en;
};

/* ---------- Reglas: cada una mira una línea y devuelve lo que sobra ---------- */
const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|hwb|oklch|oklab|lch|lab)\((?!\s*from\s+var)[^)]*\)?/gi;
const FAMILIAS = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const esHoja = (f) => /\.(css|scss)$/.test(f);
const REGLAS = [
  {
    id: "Color a mano",
    arreglo: "usa un token: --acento, --texto-2, --sup-1, --rojo…",
    mira(l, f) {
      if (/mask|--marca\s*:|data:image|filter id=/.test(l)) return [];
      l = l.replace(/var\(\s*--[\w-]+\s*,\s*(?:[^()]|\([^()]*\))*\)/g, "var()"); // el respaldo de un token está bien
      if (esHoja(f)) return l.match(COLOR) || [];
const enEstilo = [...l.matchAll(/(?=(?:style=|(?:color|background|border\w*|fill|stroke|shadow)["'`]?\s*[:=])\s*\{?["'`]?([^;"'`}]{0,60}))/gi)].map((m) => m[1]);
      return [...enEstilo.flatMap((t) => t.match(COLOR) || []), ...(l.match(/-\[(?:#[0-9a-f]{3,8}|rgba?\([^\]]*|oklch\([^\]]*)\]/gi) || [])];
    }
  },
  {
    id: "Color de Tailwind que no es del sistema",
    arreglo: "usa los del puente: bg-sup-1, text-texto-2, border-linea…",
    mira: (l) => l.match(new RegExp(`\\b(?:bg|text|border|ring|outline|fill|stroke|from|via|to|shadow|decoration|divide)-(?:${FAMILIAS})-\\d{2,3}\\b`, "g")) || []
  },
  {
    id: "Variable que no existe",
    arreglo: "mira los nombres en tokens/tokens.css",
    mira: (l, f, s) => [...l.matchAll(/var\(\s*(--[a-zA-Z][\w-]*)\s*([,)])/g)].filter((m) => m[2] === ")" && !m[1].startsWith("--radix-") && !s.variables.has(m[1])).map((m) => m[1])
  },
  {
    id: "Clase ob- que no existe",
    arreglo: "busca la pieza en PIEZAS.md",
    mira(l, f, s) {
      if (esHoja(f)) return [];
      const grupos = [...l.matchAll(/(?:class|className|clase)\s*[=:]\s*\{?\s*(["'`])((?:(?!\1).)*)\1/g), ...l.matchAll(/(?:classList\.\w+|crear)\(([^)]*)\)()/g)].map((m) => m[2] || m[1]);
      return grupos.flatMap((g) => g.match(/(?<![\w-])ob-[a-z][\w-]*(?![\w-]*\$\{)/g) || []).filter((c) => !c.endsWith("-") && !s.clases.has(c));
    }
  },
  {
    id: "Letra ajena",
    arreglo: "usa var(--fuente-texto) o var(--fuente-codigo)",
    mira: (l) => [...l.matchAll(/font-?family["']?\s*:\s*([^;}]+)/gi)].map((m) => m[1].trim()).filter((v) => !/^["'`]?(?:var\(--|inherit)|^"(?:Asap Sharp|JetBrains Mono)"$/.test(v))
  },
  { id: "Cursiva o mayúsculas de adorno", arreglo: "la jerarquía sale del tamaño, el peso y el ancho", mira: (l) => l.match(/font-style:\s*(?:italic|oblique)|text-transform:\s*uppercase|\bclassName?=["'][^"']*\b(?:italic|uppercase)\b/g) || [] },
  { id: "Anima todo", arreglo: "nombra las propiedades: background-color, transform…", mira: (l) => l.match(/transition(?:-property)?:\s*all\b|\btransition-all\b/g) || [] },
  { id: "Desenfoque de fondo", arreglo: "el único desenfoque es el de lo que queda detrás de una ventana, y ya viene puesto", mira: (l) => (/backdrop-filter:(?!\s*none)|\bbackdrop-blur/.test(l) ? [l.trim().slice(0, 60)] : []) },
  { id: "Esquina cara", arreglo: "corner-shape dobla el costo de pintar y no se nota; usa var(--r-control), var(--r-tarjeta)…", mira: (l) => l.match(/corner-shape:(?!\s*round\s*[;}])[^;]*/g) || [] },
  // «linear both» es de las que siguen al desplazamiento: esas no terminan
  { id: "Deja una capa viva", arreglo: "con both la animación nunca suelta la pieza; usa backwards", mira: (l, f) => (esHoja(f) && /animation(?:-fill-mode)?:[^;]*\bboth\b/.test(l) && !/linear both/.test(l) ? [l.trim().slice(0, 70)] : []) },
  { id: "Frena a Windows", arreglo: "con scrollbar-gutter la caja se repinta entera al desplazar; usa overflow-y: scroll", mira: (l) => l.match(/scrollbar-gutter:(?!\s*auto)[^;]*/g) || [] },
  { id: "Emoji", arreglo: "usa un icono: <span data-icono=\"…\">", mira: (l) => l.match(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu) || [] }
];

/* ---------- Revisión ---------- */
const PERMISO = /obsidiana-permitir(?:-bloque)?:\s*\S/;

/** Lo que se desplaza de arriba abajo y no tiene un color propio debajo: Chrome y Edge en Windows lo repintan entero. */
const SIN_FONDO = { id: "Se desplaza sin fondo", arreglo: "ponle background-color: var(--ob-superficie), o en Windows se repinta entera en cada cuadro" };
const ultimaClase = (selector) => selector.match(/\.[\w-]+(?=[^.]*$)/)?.[0];
/** Las clases que en alguna parte ya tienen su color. */
const conFondo = (css, en = new Set()) => {
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) if (/background-color:(?!\s*(?:transparent|inherit))|background:\s*var\(--(?:sup|lienzo|marco|campo|carril|ob-superficie)/.test(m[2])) for (const s of m[1].split(",")) en.add(ultimaClase(s));
  return en;
};
function sinFondo(texto, sistema) {
  const fallos = [];
  for (const m of texto.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const desliza = m[2].match(/overflow(?:-y)?:\s*(?:auto|scroll)/);
    if (!desliza || /background(?:-color)?:/.test(m[2]) || PERMISO.test(m[2]) || PERMISO.test(m[1])) continue;
    const quien = m[1].replace(/\/\*[\s\S]*?\*\//g, "").trim().split("\n").pop();
    if (sistema.pintadas.has(ultimaClase(quien))) continue;
    fallos.push({ regla: SIN_FONDO, que: quien.slice(0, 70), linea: texto.slice(0, m.index + m[0].indexOf(desliza[0])).split("\n").length });
  }
  return fallos;
}
/** Una variable registrada con «inherits: false» no baja a los hijos en ninguna otra hoja: allá valdría siempre su valor inicial. */
const TOMADA = { id: "Nombre ya tomado", arreglo: "otra hoja registró esa variable sin herencia; ponle otro nombre a la tuya" };
const registradas = (texto) => [...texto.matchAll(/@property\s+(--ob-[\w-]+)\s*\{([^}]*)\}/g)].filter((m) => /inherits:\s*false/.test(m[2])).map((m) => m[1]);
function tomadas(texto, archivo, sistema) {
  return [...texto.matchAll(/(--ob-[\w-]+)\s*:/g)]
    .filter((m) => (sistema.registradas.get(m[1]) ?? archivo) !== archivo)
    .map((m) => ({ regla: TOMADA, que: `${m[1]} es de ${sistema.registradas.get(m[1])}`, linea: texto.slice(0, m.index).split("\n").length }));
}
function revisar(texto, archivo, sistema) {
  const fallos = [];
  // Los comentarios no cuentan, pero las líneas conservan su número
  if (esHoja(archivo)) fallos.push(...sinFondo(texto, sistema), ...tomadas(texto, archivo, sistema));
  const limpio = texto
    .replace(/\((\s*\n\s*)from\s+var/g, "(from var$1")
    .replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, (t) => (PERMISO.test(t) ? t : t.replace(/[^\n]/g, " ")))
    .replace(/(^|\s)\/\/(?!.*obsidiana-permitir).*$/gm, (t) => " ".repeat(t.length));
  const lineas = limpio.split("\n");
  // Una propiedad que sigue en la línea de abajo hereda su nombre (mask, --marca…)
  let abierta = "";
  let permitido = false;
  lineas.forEach((l, i) => {
    if (l.length > 6000) return;
    if (/obsidiana-permitir-bloque:/.test(l)) permitido = true;
    else if (permitido && /^\s*[}\]]/.test(l)) permitido = false;
    if (permitido) return;
    const con = esHoja(archivo) && abierta ? `${abierta} ${l}` : l;
    const nueva = l.match(/^\s*(-{0,2}[a-z][\w-]*)\s*:/i);
    if (nueva) abierta = nueva[1];
    if (/;\s*$|[{}]\s*$/.test(l)) abierta = "";
    if (PERMISO.test(l) || PERMISO.test(lineas[i - 1] || "")) return;
    for (const r of REGLAS) for (const que of r.mira(con, archivo, sistema)) fallos.push({ regla: r, que, linea: i + 1 });
  });
  return fallos;
}

const generados = ["js/obsidiana.js", "dist/obsidiana.css", "dist/obsidiana.js", "index.html", "catalogo/catalogo.css", "catalogo/catalogo.js", "PIEZAS.md", "tokens/tokens.json", "react/src/estilos/obsidiana.css", "react/src/estilos/tokens.css", "react/src/obsidiana/motor/obsidiana.js"];
const foto = () => Promise.all(generados.map((g) => readFile(en(g), "utf8").catch(() => "")));

if (propio) {
  const antes = await foto();
  const { empaquetar } = await import("./empaquetar.mjs");
  await empaquetar();
  const despues = await foto();
  const viejos = generados.filter((_, i) => antes[i] !== despues[i]);
  console.log(viejos.length ? `\nEstaban atrasados y ya quedaron al día: ${viejos.join(", ")}` : "\nLo generado estaba al día");
}

const css = await readFile(en("dist/obsidiana.css"), "utf8").catch(() => {
  console.error("Falta dist/: corre antes «node herramientas/empaquetar.mjs»");
  process.exit(1);
});
const guion = await readFile(en("js/obsidiana.js"), "utf8");
const sistema = { variables: definidas(guion, definidas(css)), clases: clasesDe(css) };
// Lo que el puente de Tailwind expone, y las clases que solo son un punto de agarre para el guion
definidas(await readFile(en("tokens/tailwind.css"), "utf8"), sistema.variables);
const dibujos = await readFile(en("dist/obsidiana.js"), "utf8");
for (const m of dibujos.matchAll(/["'`.\s](ob-[a-z][\w-]*)/g)) sistema.clases.add(m[1]);

const lista = [];
for (const ruta of await archivos(carpeta)) {
  const nombre = (relative(carpeta, ruta) || ruta).split(sep).join("/");
  if (propio && GENERADO.some((re) => re.test(nombre))) continue;
  const texto = await readFile(ruta, "utf8");
  if (/^(?:@charset "utf-8";\s*)?\/\*!? ?(?:Obsidiana 2|Generado)|^\s*\/\*!\s*Generado por|GENERADO por/.test(texto.slice(0, 300))) continue;
  lista.push([nombre, texto]);
}
sistema.pintadas = conFondo(css);
sistema.registradas = new Map();
for (const [nombre, texto] of lista) {
  if (!esHoja(nombre)) continue;
  conFondo(texto, sistema.pintadas);
  if (nombre.includes("componentes/")) for (const v of registradas(texto)) sistema.registradas.set(v, nombre); // las de las hojas comunes son para todas
}
// La herramienta puede tener sus propias variables y clases: esas también existen
for (const [nombre, texto] of lista) {
  definidas(texto, sistema.variables);
  if (esHoja(nombre) || /<style/.test(texto)) clasesDe(texto, sistema.clases);
}

const tope = args.includes("--todo") ? Infinity : 12;
const fallos = lista.flatMap(([nombre, texto]) => revisar(texto, nombre, sistema).map((f) => ({ ...f, nombre })));
for (const r of [...REGLAS, SIN_FONDO, TOMADA]) {
  const suyos = fallos.filter((f) => f.regla === r);
  if (!suyos.length) continue;
  console.log(`\n${r.id} (${suyos.length}) · ${r.arreglo}`);
  for (const f of suyos.slice(0, tope)) console.log(`  ${f.nombre}:${f.linea}  ${f.que}`);
  if (suyos.length > tope) console.log(`  … y ${suyos.length - tope} más (--todo los enseña)`);
}

if (args.includes("--sobrantes") && propio) {
  const todo = `${lista.map(([, t]) => t).join("\n")}\n${css}\n${await readFile(en("tokens/tailwind.css"), "utf8")}`;
  const usadas = new Set([...todo.matchAll(/var\(\s*(--[\w-]+)/g), ...guion.matchAll(/["'`](--[\w-]+)["'`]/g)].map((m) => m[1]));
  const tokens = [...definidas(await readFile(en("tokens/tokens.css"), "utf8"))].filter((v) => !usadas.has(v));
  const enUso = `${lista.filter(([n]) => !esHoja(n)).map(([, t]) => t).join("\n")}\n${guion}`;
  const clases = [...clasesDe(css)].filter((c) => !new RegExp(`${c}(?![\\w-])`).test(enUso));
  console.log(`\nTokens que nadie usa (${tokens.length}): ${tokens.join(" ")}`);
  console.log(`\nClases sin ejemplo en el catálogo (${clases.length}): ${clases.join(" ")}`);
}

console.log(fallos.length ? `\n${fallos.length} ${fallos.length === 1 ? "cosa se sale" : "cosas se salen"} del sistema` : `\nTodo dentro del sistema: ${lista.length} ${lista.length === 1 ? "archivo" : "archivos"}, ${REGLAS.length + 2} reglas`);
if (fallos.length) process.exitCode = 1;
