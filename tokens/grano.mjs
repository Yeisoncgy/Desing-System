#!/usr/bin/env node
/*
 * Obsidiana · el grano de la piedra
 *
 *   node tokens/grano.mjs      dibuja la textura otra vez y la escribe en --grano (tokens.css)
 *
 * Es ruido azul: puntos repartidos a distancia pareja, sin nubes ni manchas. Además de dar textura,
 * disuelve los escalones que se ven en un degradado oscuro. Va como imagen de 96 px y no como filtro
 * SVG porque un filtro se vuelve a calcular cada vez que se dibuja la hoja; una imagen se pega.
 * `--grano-lado` la encoge en pantallas densas: un grano mide siempre un punto de la pantalla.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const LADO = 96;
const ALFAS = [2, 3, 4, 5]; // de 255: el blanco apenas asoma
const RADIO = 6;
const DISPERSION = 1.9;

/* Azar con semilla: la textura sale igual cada vez */
let semilla = 20261222;
const azar = () => {
  semilla = (semilla + 0x6d2b79f5) | 0;
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Cada punto nuevo cae en el hueco más vacío; el orden en que cayó es su nivel. Los bordes casan. */
function ruidoAzul(lado) {
  const total = lado * lado;
  const orden = new Float64Array(total).fill(-1);
  const peso = Float64Array.from({ length: total }, () => azar() * 1e-3);
  const huella = [];
  for (let y = -RADIO; y <= RADIO; y++) for (let x = -RADIO; x <= RADIO; x++) huella.push([x, y, Math.exp(-(x * x + y * y) / (2 * DISPERSION * DISPERSION))]);
  for (let turno = 0; turno < total; turno++) {
    let mejor = -1;
    for (let i = 0; i < total; i++) if (orden[i] < 0 && (mejor < 0 || peso[i] < peso[mejor])) mejor = i;
    orden[mejor] = turno / total;
    const [mx, my] = [mejor % lado, Math.floor(mejor / lado)];
    for (const [x, y, p] of huella) peso[((my + y + lado) % lado) * lado + ((mx + x + lado) % lado)] += p;
  }
  return orden;
}

/* PNG de cuatro tonos: dos bits por punto */
const TABLA = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (b) => (b.reduce((c, x) => TABLA[(c ^ x) & 255] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;
function trozo(nombre, datos) {
  const cuerpo = Buffer.concat([Buffer.from(nombre), datos]);
  const caja = Buffer.alloc(cuerpo.length + 8);
  caja.writeUInt32BE(datos.length, 0);
  cuerpo.copy(caja, 4);
  caja.writeUInt32BE(crc(cuerpo), cuerpo.length + 4);
  return caja;
}
function png(niveles, lado) {
  const cabeza = Buffer.alloc(13);
  cabeza.writeUInt32BE(lado, 0);
  cabeza.writeUInt32BE(lado, 4);
  cabeza[8] = 2; // bits por punto
  cabeza[9] = 3; // con paleta
  const ancho = Math.ceil(lado / 4) + 1;
  const filas = Buffer.alloc(ancho * lado);
  niveles.forEach((n, i) => (filas[Math.floor(i / lado) * ancho + 1 + ((i % lado) >> 2)] |= n << (6 - 2 * ((i % lado) & 3))));
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    trozo("IHDR", cabeza),
    trozo("PLTE", Buffer.alloc(12, 255)),
    trozo("tRNS", Buffer.from(ALFAS)),
    trozo("IDAT", deflateSync(filas, { level: 9 })),
    trozo("IEND", Buffer.alloc(0))
  ]);
}

const niveles = Array.from(ruidoAzul(LADO), (v) => Math.min(ALFAS.length - 1, Math.floor(v * ALFAS.length)));
const imagen = `url("data:image/png;base64,${png(niveles, LADO).toString("base64")}")`;
const hoja = new URL("./tokens.css", import.meta.url);
const antes = readFileSync(hoja, "utf8");
const despues = antes.replace(/(--grano: )url\("data:[^"]*"\)/, (_, inicio) => inicio + imagen);
writeFileSync(hoja, despues);
console.log(despues === antes ? "el grano ya estaba al día" : `grano de ${LADO} px escrito (${(imagen.length / 1024).toFixed(1)} KB)`);
