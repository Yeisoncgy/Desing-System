#!/usr/bin/env node
/*
 * Obsidiana · fluidez
 *
 * Corre la página Fluidez del catálogo sin abrir ninguna ventana y con el procesador frenado, para saber
 * si un cambio lo dejó mejor o peor antes de enseñárselo a nadie.
 *
 *   NAVEGADOR=/ruta/al/navegador node herramientas/fluidez.mjs               con el procesador a la cuarta parte
 *   … node herramientas/fluidez.mjs --freno 1                                sin frenarlo (6 es más lento que 4)
 *   … node herramientas/fluidez.mjs --json > antes.json                      el resultado completo
 *   … node herramientas/fluidez.mjs --contra antes.json                      al lado de una medida de antes
 *
 * Mide lo mismo que el botón de la página: cuadros que tocaban menos cuadros que salieron, por escena.
 * Un computador ocupado con otra cosa también pierde cuadros: compara medidas hechas seguidas.
 *
 * Sin dependencias: solo Node (22 o más nuevo) y un navegador de la familia de Chromium.
 */
import { spawn } from "node:child_process";
import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opcion = (nombre) => (args.includes(nombre) ? args[args.indexOf(nombre) + 1] : null);
const freno = Number(opcion("--freno") ?? 4);
const navegador = process.env.NAVEGADOR;
const espera = (ms) => new Promise((listo) => setTimeout(listo, ms));
const salir = (texto) => {
  console.error(texto);
  process.exit(1);
};

/* ---------- Lo que hace falta ---------- */
if (typeof WebSocket === "undefined") salir(`Hace falta Node 22 o más nuevo; este es ${process.version}.`);
if (!(freno >= 1)) salir("--freno lleva un número desde 1 (sin frenar). Por ejemplo: --freno 4");
if (!navegador)
  salir(`Falta decir con qué navegador medir. Sirve cualquiera de la familia de Chromium:

  NAVEGADOR=/ruta/a/chrome-headless-shell node herramientas/fluidez.mjs
  $env:NAVEGADOR="C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"; node herramientas/fluidez.mjs   (PowerShell)

El mejor es chrome-headless-shell, que no tiene ventana. Con el Chrome de todos los días en un Mac, el
tuyo no abre mientras se mide.`);
await access(navegador).catch(() => salir(`No existe ${navegador}. Revisa la ruta que va en NAVEGADOR.`));
const antes = opcion("--contra") && JSON.parse(await readFile(opcion("--contra"), "utf8").catch(() => salir(`No se pudo leer ${opcion("--contra")}. Se hace con --json > antes.json`)));

/* ---------- El navegador, sin ventana y con su propia carpeta ---------- */
const perfil = await mkdtemp(join(tmpdir(), "obsidiana-fluidez-"));
const grafica = { darwin: "metal", win32: "d3d11" }[process.platform];
const proceso = spawn(navegador, ["--headless", ...(grafica ? [`--use-angle=${grafica}`] : []), "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${perfil}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const cerrar = async () => {
  proceso.kill();
  await espera(300);
  await rm(perfil, { recursive: true, force: true }).catch(() => {});
};

try {
  const direccion = await new Promise((listo, falla) => {
    let texto = "";
    proceso.stderr.on("data", (d) => {
      texto += d;
      const m = texto.match(/ws:\/\/\S+/);
      if (m) listo(m[0]);
    });
    proceso.on("error", falla);
    proceso.on("exit", () => falla(new Error(`El navegador se cerró antes de empezar.\n${texto}`)));
    setTimeout(() => falla(new Error("El navegador no respondió en 20 segundos.")), 20000).unref();
  });
  const pestanas = await (await fetch(`http://127.0.0.1:${new URL(direccion).port}/json/list`)).json();
  const linea = new WebSocket(pestanas.find((p) => p.type === "page").webSocketDebuggerUrl);
  await new Promise((listo) => (linea.onopen = listo));
  let numero = 0;
  const pendientes = new Map();
  linea.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    if (!pendientes.has(id)) return;
    const { listo, falla } = pendientes.get(id);
    pendientes.delete(id);
    error ? falla(new Error(error.message)) : listo(result);
  };
  const pedir = (method, params = {}) =>
    new Promise((listo, falla) => {
      pendientes.set(++numero, { listo, falla });
      linea.send(JSON.stringify({ id: numero, method, params }));
    });

  /* ---------- Medir ---------- */
  await pedir("Emulation.setDeviceMetricsOverride", { width: 1366, height: 650, deviceScaleFactor: 1, mobile: false });
  await pedir("Page.navigate", { url: pathToFileURL(join(RAIZ, "index.html")).href });
  await espera(2500);
  await pedir("Emulation.setCPUThrottlingRate", { rate: freno });
  const { result, exceptionDetails } = await pedir("Runtime.evaluate", { expression: "window.__fluidez()", awaitPromise: true, returnByValue: true });
  if (exceptionDetails) throw new Error(`La página falló: ${exceptionDetails.exception?.description || exceptionDetails.text}`);
  const r = result.value;
  if (!r) throw new Error("La medida se cortó antes de terminar. Prueba otra vez.");

  /* ---------- Contarlo ---------- */
  if (args.includes("--json")) console.log(JSON.stringify({ freno, ...r }, null, 1));
  else {
    console.log(`${r.informe}\nFreno      procesador ${freno === 1 ? "sin frenar" : `a 1/${freno}`}`);
    if (antes) {
      if (antes.freno !== freno) console.log(`\nOjo: antes se midió con --freno ${antes.freno}, y ahora con ${freno}.`);
      const parte = (x) => `${((x.perdidos / x.cuadros) * 100).toFixed(1).replace(".", ",").padStart(5)} %`;
      console.log("\n             antes     ahora");
      for (const e of [...r.escenas, { ...r, nombre: "Todo" }]) {
        const v = e.id ? antes.escenas.find((x) => x.id === e.id) : antes;
        console.log(`${e.nombre.padEnd(10)} ${v ? parte(v) : "      —"}   ${parte(e)}`);
      }
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await cerrar();
}
process.exit();
