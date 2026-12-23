#!/usr/bin/env node
/*
 * Obsidiana · para un agente
 *
 *   node herramientas/agente.mjs ../mi-herramienta     pone AGENTE.md en su CLAUDE.md, con la ruta de esta carpeta
 *
 * Sin dependencias: solo Node. Si ya estaba, lo cambia por el de ahora. Lo demás del archivo no se toca.
 */
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const destino = join(resolve(process.argv[2] || "."), "CLAUDE.md");
const [abre, cierra] = ["<!-- obsidiana -->", "<!-- /obsidiana -->"];
const agente = await readFile(join(RAIZ, "AGENTE.md"), "utf8");
const texto = agente.slice(agente.indexOf("\n---\n") + 5).trim().replaceAll("<ruta>/DESIGN-SYSTEM", RAIZ.split(sep).join("/"));
const bloque = `${abre}\n${texto}\n${cierra}`;
const antes = await readFile(destino, "utf8").catch(() => "");
const [i, j] = [antes.indexOf(abre), antes.indexOf(cierra)];
await writeFile(destino, i >= 0 && j > i ? antes.slice(0, i) + bloque + antes.slice(j + cierra.length) : `${antes.trimEnd()}${antes.trim() ? "\n\n" : ""}${bloque}\n`);
console.log(`Listo: ${destino}`);
