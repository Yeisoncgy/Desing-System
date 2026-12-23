#!/usr/bin/env node
/*
 * Obsidiana · armar el catálogo
 *
 *   node herramientas/catalogo.mjs       junta catalogo/plantilla.html y catalogo/vistas/*.html en index.html,
 *                                        catalogo/estilo/*.css en catalogo.css y catalogo/guion/*.js en catalogo.js
 *
 * De las mismas vistas sale PIEZAS.md: el código de cada muestra en texto, para que un agente lo
 * encuentre con una búsqueda en vez de leer la página.
 *
 * index.html es un solo archivo para que abra con doble clic. Cada vista empieza con sus datos:
 *   <!--{ "id": "botones", "titulo": "Botones", "grupo": "Piezas", "icono": "rayo", "claves": "…", "contexto": "…" }-->
 * y dentro puede usar:
 *   {i:nombre} {i:nombre:14}                       un icono
 *   <muestra id titulo texto escena codigo="no">   una muestra viva con su código al lado; con `ancha` ocupa
 *                                                  todo el ancho y con `media`, media página
 *   <guion> … </guion>  (dentro de una muestra)    JavaScript que se enseña debajo del HTML
 *   <parte titulo texto/>                          un corte dentro de la página
 *   <teclas>Enter | abre …</teclas>                tabla de teclado, una por línea
 *   <uso>Sí | … / No | …</uso>                     cuándo usarlo y cuándo no
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const en = (...p) => join(RAIZ, ...p);
const escapar = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const atributos = (t) => Object.fromEntries([...t.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map((m) => [m[1], m[2] ?? ""]));
const ancla = (t) =>
  t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Una cifra no se separa de su unidad, ni «Ctrl» de su tecla: el espacio no se parte. */
const pegar = (t) => (t || "").replace(/(\d) (%|px|ms|cm|mm|kg|KB|MB|Hz|u\b)/g, "$1\u00a0$2").replace(/\b(USD|Tailwind|Ctrl|React) (?=[\dA-Z])/g, "$1\u00a0");
const iconos = (t) => t.replace(/\{i:([a-z-]+)(?::(\d+))?\}/g, (_, n, tam) => `<span data-icono="${n}" data-tamano="${tam || 16}"></span>`);

/** Quita la sangría común y lo que solo existe para el catálogo. */
function limpiar(html) {
  const lineas = html
    .replace(/<!--#[\s\S]*?-->/g, "")
    .replace(/class="([^"]*)"/g, (_, c) => {
      const propias = c.split(/\s+/).filter((x) => x && !x.startsWith("cat-"));
      return propias.length ? `class="${propias.join(" ")}"` : "";
    })
    .replace(/\s+data-cat-[\w-]+(="[^"]*")?/g, "")
    .replace(/ +>/g, ">")
    .replace(/^\s*\n/, "")
    .trimEnd()
    .split("\n");
  const min = Math.min(...lineas.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lineas.map((l) => l.slice(min)).join("\n");
}
export function resaltarHtml(html) {
  return html.replace(/<!--[\s\S]*?-->|<\/?([a-z][\w-]*)((?:\s+[^\s=>]+(?:="[^"]*"|='[^']*')?)*)\s*\/?>|[^<]+|</g, (todo, etiqueta, attrs) => {
    if (todo.startsWith("<!--")) return `<span class="c">${escapar(todo)}</span>`;
    if (!etiqueta) return escapar(todo);
    const abre = todo.startsWith("</") ? "&lt;/" : "&lt;";
    const cierra = todo.endsWith("/>") ? "/&gt;" : "&gt;";
    const partes = (attrs || "").replace(/(\s+)([^\s=>]+)(="[^"]*"|='[^']*')?/g, (_, esp, n, v) => `${esp}<span class="a">${n}</span>${v ? `=<span class="v">${escapar(v.slice(1))}</span>` : ""}`);
    return `${abre}<span class="t">${etiqueta}</span>${partes}${cierra}`;
  });
}
export function resaltarCss(css) {
  return escapar(css)
    .replace(/^(\s*)(--[\w-]+)(:)([^;]*)/gm, '$1<span class="a">$2</span>$3<span class="v">$4</span>')
    .replace(/^([^\s{][^{]*)(\{)/gm, '<span class="t">$1</span>$2');
}
export function resaltarJs(js) {
  return js.replace(
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(const|let|await|async|return|function|if|else|new|import|from|export|true|false|null)\b|\b(\d[\d._]*)\b|([\w$]+)(?=\()|(<\/?)([A-Z]\w*)|([&<>])/g,
    (todo, c, texto, clave, num, fn, abre, pieza) =>
      pieza ? `${escapar(abre)}<span class="t">${pieza}</span>` : c ? `<span class="c">${escapar(c)}</span>` : texto ? `<span class="v">${escapar(texto)}</span>` : clave ? `<span class="k">${clave}</span>` : num ? `<span class="n">${num}</span>` : fn ? `<span class="t">${fn}</span>` : escapar(todo)
  );
}

/** En la página, la escena separa las piezas. En el código eso lo hace un contenedor del sistema: sin él, copiadas, quedan pegadas. */
const CAJAS = { col: '<div class="ob-pila">', fila: '<div class="ob-acciones" style="align-items: flex-end">' };
function conCaja(html, escena = "") {
  const caja = CAJAS[escena.split(" ").find((x) => CAJAS[x])];
  const raices = (html.match(/^<[a-z]/gm) || []).length; // lo que empieza al ras del margen
  return caja && raices > 1 ? `${caja}\n${html.replace(/^(?=.)/gm, "  ")}\n</div>` : html;
}

let numero = 0;
/** El JavaScript de una muestra que también trae HTML va en su <script>: así se pega de una vez y corre cuando el sistema ya cargó. */
const enModulo = (js) => `<script type="module">\n${js.replace(/^(?=.)/gm, "  ")}\n</script>`;
const ESTAMPA = /[ \t]*<estampa((?:\s+[\w-]+(?:="[^"]*")?)*)\s*(?:\/>|>([\s\S]*?)<\/estampa>)\n?/g;
const estampa = (a, dentro) =>
  `<div class="cat-estampa${a.forma ? ` cat-estampa--${a.forma}` : ""}" data-cat-estampa="${a.de || ""}"${a.toca ? ` data-toca="${a.toca}"` : ""}${a.estilo ? ` style="${a.estilo}"` : ""}>${dentro.trim()}</div>`;

function muestra(attrs, cuerpo, vista) {
  const a = atributos(attrs);
  const id = a.id || `${vista}-${ancla(a.titulo)}`;
  let guion = "";
  const vivo = cuerpo.replace(/<guion>([\s\S]*?)<\/guion>/g, (_, js) => {
    guion += `${guion ? "\n\n" : ""}${limpiar(js)}`;
    return "";
  });
  // Una estampa es la pieza abierta, quieta: se ve en la muestra pero no es parte del código
  const html = iconos(vivo.replace(ESTAMPA, ""));
  const escenaHtml = iconos(vivo.replace(ESTAMPA, (_, at, dentro) => estampa(atributos(at), dentro || "")));
  const conCodigo = a.codigo !== "no";
  const idCodigo = `codigo-${++numero}`;
  const soloGuion = a.codigo === "js";
  const escena = a.escena || "tarjeta";
  const partes = [];
  if (conCodigo && !soloGuion) partes.push(resaltarHtml(conCaja(limpiar(html), a.escena)));
  if (conCodigo && guion) partes.push(soloGuion ? resaltarJs(guion) : `${resaltarHtml('<script type="module">')}\n${resaltarJs(guion.replace(/^(?=.)/gm, "  "))}\n${resaltarHtml("</script>")}`);
  return `
<section class="cat-muestra"${a.ancha !== undefined ? " data-ancha" : a.media !== undefined ? " data-media" : ""} id="${id}" data-cat-titulo="${a.titulo}">
  <header class="cat-muestra__cabeza">
    <h3 class="cat-muestra__titulo">${a.titulo}</h3>
    ${a.texto ? `<p class="cat-muestra__texto">${pegar(a.texto)}</p>` : ""}
    ${conCodigo ? `<button type="button" class="ob-boton ob-boton--fantasma ob-boton--sm cat-muestra__ver" aria-expanded="false" aria-controls="${idCodigo}" data-cat-codigo>${iconos("{i:codigo}")}Código</button>` : ""}
  </header>
  <div class="cat-muestra__cuerpo">
    <div class="cat-muestra__escena${escena.includes("tarjeta") ? " ob-tarjeta" : ""}" data-escena="${escena}">
${escenaHtml.trim()}
    </div>
    ${conCodigo ? `<div class="ob-bloque-codigo cat-muestra__codigo" id="${idCodigo}" hidden><button type="button" class="ob-boton ob-boton--fantasma ob-boton--sm ob-bloque-codigo__copiar" data-ob-copiar>Copiar</button><pre class="ob-bloque-codigo__pre" tabindex="0"><code>${partes.join("\n\n")}</code></pre></div>` : ""}
  </div>
</section>`;
}

function expandir(texto, vista) {
  return iconos(
    texto
      .replace(/<muestra((?:\s+[\w-]+(?:="[^"]*")?)*)\s*>([\s\S]*?)<\/muestra>/g, (_, a, c) => muestra(a, c, vista))
      .replace(/<parte((?:\s+[\w-]+(?:="[^"]*")?)*)\s*\/>/g, (_, t) => {
        const a = atributos(t);
        return `<header class="cat-parte" id="${a.id || `${vista}-${ancla(a.titulo)}`}"><h2 class="cat-parte__titulo">${a.titulo}</h2>${a.texto ? `<p class="cat-parte__texto">${pegar(a.texto)}</p>` : ""}</header>`;
      })
      .replace(/<teclas>([\s\S]*?)<\/teclas>/g, (_, t) => {
        const filas = t.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()));
        return `<section class="cat-apunte"><h3 class="cat-apunte__titulo">Teclado</h3><dl class="cat-teclas">${filas
          .map(([k, que]) => `<div><dt>${k.split("+").map((x) => `<kbd class="ob-tecla ob-tecla--sm"${["Ctrl", "Alt", "Mayús"].includes(x) ? " data-ob-mod" : /^[^\p{L}\p{N}]$/u.test(x) ? " data-simbolo" : ""}>${x}</kbd>`).join("")}</dt><dd>${que}</dd></div>`)
          .join("")}</dl></section>`;
      })
      .replace(/<uso>([\s\S]*?)<\/uso>/g, (_, t) => {
        const filas = t.trim().split("\n").map((l) => l.split("|").map((x) => x.trim()));
        return `<section class="cat-apunte"><h3 class="cat-apunte__titulo">Uso</h3><ul class="cat-uso">${filas
          .map(([si, que]) => `<li data-si="${si === "Sí" ? "si" : "no"}"><b>${si}</b><span>${que}</span></li>`)
          .join("")}</ul></section>`;
      })
      .replace(/<codigo-css>([\s\S]*?)<\/codigo-css>/g, (_, c) => bloque(resaltarCss(limpiar(c))))
      .replace(/<codigo-js>([\s\S]*?)<\/codigo-js>/g, (_, js) => bloque(resaltarJs(limpiar(js))))
      .replace(/<codigo-html>([\s\S]*?)<\/codigo-html>/g, (_, h) => bloque(resaltarHtml(limpiar(h).replace(/&lt;/g, "<").replace(/&gt;/g, ">"))))
  );
}
const bloque = (contenido) =>
  `<div class="ob-bloque-codigo cat-bloque-codigo"><button type="button" class="ob-boton ob-boton--fantasma ob-boton--sm ob-bloque-codigo__copiar" data-ob-copiar>Copiar</button><pre class="ob-bloque-codigo__pre" tabindex="0"><code>${contenido}</code></pre></div>`;

/* ---------- PIEZAS.md: lo mismo, en texto ---------- */
const sinEtiquetas = (t) => t.replace(/<code[^>]*>([\s\S]*?)<\/code>/g, "`$1`").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const conIconos = (t) => t.replace(/\{i:([a-z-]+)(?::(\d+))?\}/g, (_, n, tam) => `<span data-icono="${n}"${tam ? ` data-tamano="${tam}"` : ""}></span>`);
const cerca = (lengua, codigo) => `\`\`\`${lengua}\n${codigo.trim()}\n\`\`\``;
function enTexto(cuerpo) {
  const salida = [];
  const piezas = /<muestra((?:\s+[\w-]+(?:="[^"]*")?)*)\s*>([\s\S]*?)<\/muestra>|<parte((?:\s+[\w-]+(?:="[^"]*")?)*)\s*\/>|<(teclas|uso|codigo-css|codigo-js|codigo-html)>([\s\S]*?)<\/\4>/g;
  for (const [, attrs, dentro, parte, bloque, texto] of cuerpo.matchAll(piezas)) {
    if (parte !== undefined) {
      const a = atributos(parte);
      salida.push(`### ${a.titulo}${a.texto ? `\n\n${sinEtiquetas(a.texto)}` : ""}`);
    } else if (bloque === "teclas") {
      salida.push(`Teclado: ${texto.trim().split("\n").map((l) => l.split("|").map((x) => x.trim())).map(([k, q]) => `\`${k}\` ${sinEtiquetas(q)}`).join(" · ")}.`);
    } else if (bloque === "uso") {
      salida.push(texto.trim().split("\n").map((l) => l.split("|").map((x) => x.trim())).map(([si, q]) => `- ${si}: ${sinEtiquetas(q)}`).join("\n"));
    } else if (bloque) {
      const codigo = limpiar(texto);
      salida.push(cerca(bloque.slice(7), bloque === "codigo-html" ? codigo.replace(/&lt;/g, "<").replace(/&gt;/g, ">") : codigo));
    } else {
      const a = atributos(attrs);
      if (a.codigo === "no") continue;
      const guiones = [];
      const html = dentro.replace(/<guion>([\s\S]*?)<\/guion>/g, (_, js) => (guiones.push(limpiar(js)), "")).replace(ESTAMPA, "");
      const partes = [`### ${a.titulo}${a.texto ? `\n\n${sinEtiquetas(a.texto)}` : ""}`];
      const conHtml = a.codigo !== "js" && html.trim();
      if (conHtml) partes.push(cerca("html", [conIconos(conCaja(limpiar(html), a.escena)), guiones.length ? enModulo(guiones.join("\n\n")) : ""].filter(Boolean).join("\n\n")));
      else if (guiones.length) partes.push(cerca("js", guiones.join("\n\n")));
      salida.push(partes.join("\n\n"));
    }
  }
  return salida.join("\n\n");
}

/** catalogo.css y catalogo.js: las piezas de catalogo/estilo/ y catalogo/guion/, en orden. */
async function juntar(carpeta, extension) {
  const nombres = (await readdir(en("catalogo", carpeta))).filter((n) => n.endsWith(extension)).sort();
  return (await Promise.all(nombres.map((n) => readFile(en("catalogo", carpeta, n), "utf8")))).map((t) => t.trim()).join("\n\n");
}

export async function armarCatalogo() {
  numero = 0;
  await writeFile(en("catalogo/catalogo.css"), `/*! Generado por herramientas/catalogo.mjs desde catalogo/estilo/. No editar aquí: es solo de esta página, no se copia a los proyectos. */\n${await juntar("estilo", ".css")}\n`);
  await writeFile(en("catalogo/catalogo.js"), `/*! Generado por herramientas/catalogo.mjs desde catalogo/guion/. No editar aquí: es lo que hace vivas las muestras. */\n(() => {\n"use strict";\n\n${await juntar("guion", ".js")}\n})();\n`);
  const archivos = (await readdir(en("catalogo/vistas"))).filter((n) => n.endsWith(".html")).sort();
  const vistas = [];
  for (const nombre of archivos) {
    const texto = await readFile(en("catalogo/vistas", nombre), "utf8");
    const m = texto.match(/^<!--(\{[\s\S]*?\})-->/);
    if (!m) throw new Error(`${nombre}: faltan sus datos en la primera línea`);
    const datos = JSON.parse(m[1]);
    vistas.push({ ...datos, cuerpo: expandir(texto.slice(m[0].length), datos.id), texto: enTexto(texto.slice(m[0].length)) });
  }
  // Las pantallas de verdad van de segundas: son la prueba de para qué sirve lo demás
  const ORDEN = ["Empezar", "Pantallas"];
  const puesto = (g) => (ORDEN.includes(g) ? ORDEN.indexOf(g) : ORDEN.length);
  const grupos = [...new Set(vistas.map((v) => v.grupo))].sort((a, b) => puesto(a) - puesto(b));
  const nav = grupos
    .map(
      (g) => `          <div class="ob-lateral__grupo">
            <span class="ob-lateral__separador" aria-hidden="true"></span>
            ${g ? `<div class="ob-lateral__grupo-titulo">${g}</div>` : ""}
${vistas
  .filter((v) => v.grupo === g)
  .map(
    (v) => `            <a class="ob-lateral__enlace" href="#${v.id}" data-ob-pista="${v.titulo}" data-pista-solo="plegada" data-pista-lado="right" data-claves="${v.claves || ""}"><span class="ob-lateral__icono" data-icono="${v.icono}" data-tamano="16"></span><span class="ob-lateral__texto">${v.titulo}</span></a>`
  )
  .join("\n")}
          </div>`
    )
    .join("\n");
  const cuerpo = vistas
    .map(
      (v, i) => `
            <!-- ${"=".repeat(30)} ${v.titulo} -->
            <div class="${v.libre ? "cat-libre" : "ob-pagina cat-pagina"}" data-vista="${v.id}" data-titulo="${v.titulo}" hidden>${i ? "<template>" : ""}
${v.libre ? "" : `<header class="ob-pagina__encabezado"><div class="ob-pagina__titulos"><h1 class="ob-pagina__titulo cat-pagina__titulo">${v.titulo}</h1><p class="ob-pagina__contexto cat-pagina__contexto">${pegar(v.contexto)}</p></div></header>`}
${v.cuerpo.trim()}
            ${i ? "</template>" : ""}</div>`
    )
    .join("\n");
  // La paleta de comandos encuentra cada muestra por su nombre
  const indice = vistas.flatMap((v) => [...v.cuerpo.matchAll(/<section class="cat-muestra"[^>]* id="([^"]+)" data-cat-titulo="([^"]+)"/g)].map((m) => [`${v.id}/${m[1]}`, m[2], v.titulo]));
  // Y también cada token: [nombre, si es un color]
  const { comunes, letra, oscuro } = JSON.parse(await readFile(en("tokens/tokens.json"), "utf8"));
  const tokens = Object.entries({ ...oscuro, ...comunes, ...letra }).filter(([n]) => !n.startsWith("$")).map(([n, v]) => [`--${n}`, v.$type === "color" ? 1 : 0]);
  const plantilla = await readFile(en("catalogo/plantilla.html"), "utf8");
  const pagina = iconos(plantilla)
    .replace("<!--NAV-->", () => nav.trim())
    .replace("<!--VISTAS-->", () => cuerpo.trim())
    .replace("/*INDICE*/", () => JSON.stringify(indice))
    .replace("/*TOKENS*/", () => JSON.stringify(tokens));
  await writeFile(en("index.html"), pagina);
  const conTexto = vistas.filter((v) => v.texto && v.contexto); // la portada no es una pieza
  const piezas = `<!-- Generado por herramientas/empaquetar.mjs desde catalogo/vistas/. No editar aquí. -->
# Piezas de Obsidiana

El código de cada muestra del catálogo, listo para copiar. Es largo: busca la pieza por su título (\`## Tablas\`, \`### Buscar y filtrar\`) y lee solo esa parte. La barra lateral, la barra de lote y el armazón de una pantalla están en \`plantillas/herramienta.html\`. Cómo se ven, en \`index.html\`.

${conTexto.map((v) => `- ${v.titulo}: ${[...v.texto.matchAll(/^### (.+)$/gm)].map((m) => m[1]).join(", ") || "código"}`).join("\n")}

${conTexto.map((v) => `## ${v.titulo}\n\n${v.contexto}.\n\n${v.texto}`).join("\n\n")}
`;
  await writeFile(en("PIEZAS.md"), piezas);
  console.log(`index.html  ${vistas.length} vistas, ${indice.length} muestras, ${(Buffer.byteLength(pagina) / 1024).toFixed(0)} KB`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await armarCatalogo();
