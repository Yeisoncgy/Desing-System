/*
 * Obsidiana · color.
 *
 * Conversión sRGB ↔ OKLCH, contraste WCAG y evaluación de las fórmulas de color de los tokens
 * (`oklch(from var(--marca) 0.5 c h)`). Sin dependencias: lo usan el Taller de marca en el navegador
 * y `tokens/generar.mjs` en Node.
 */
(function (global) {
  'use strict';

  const aLineal = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const aGamma = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
  const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

  /** «#4884ba», «#48b», «rgb(72 132 186 / .5)» → [r, g, b, a] con canales de 0 a 1. */
  function leer(texto) {
    const t = String(texto).trim().toLowerCase();
    if (t === 'transparent') return [0, 0, 0, 0];
    let m = t.match(/^#([0-9a-f]{3,8})$/);
    if (m) {
      let h = m[1];
      if (h.length === 3 || h.length === 4) h = [...h].map((x) => x + x).join('');
      if (h.length !== 6 && h.length !== 8) return null;
      const n = [0, 2, 4, 6].map((i) => (h.length > i ? parseInt(h.slice(i, i + 2), 16) / 255 : 1));
      return [n[0], n[1], n[2], h.length === 8 ? n[3] : 1];
    }
    m = t.match(/^rgba?\(([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean);
      const c = (x) => (x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x) / 255);
      const a = p[3] === undefined ? 1 : p[3].endsWith('%') ? parseFloat(p[3]) / 100 : parseFloat(p[3]);
      return [c(p[0]), c(p[1]), c(p[2]), a];
    }
    m = t.match(/^oklch\(([^)]+)\)$/);
    if (m && !m[1].includes('from')) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean);
      const n = (x) => (x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x));
      const [r, g, b] = deOklch([n(p[0]), n(p[1]), parseFloat(p[2]) || 0]);
      return [r, g, b, p[3] === undefined ? 1 : n(p[3])];
    }
    m = t.match(/^oklab\(([^)]+)\)$/);
    if (m && !m[1].includes('from')) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean);
      const n = (x) => (x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x));
      const [L, A, B] = [n(p[0]), parseFloat(p[1]) || 0, parseFloat(p[2]) || 0];
      const [r, g, b] = deOklch([L, Math.hypot(A, B), (Math.atan2(B, A) * 180) / Math.PI]);
      return [r, g, b, p[3] === undefined ? 1 : n(p[3])];
    }
    m = t.match(/^color\(srgb ([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[\s/]+/).filter(Boolean).map(parseFloat);
      return [limitar(p[0], 0, 1), limitar(p[1], 0, 1), limitar(p[2], 0, 1), p[3] ?? 1];
    }
    return null;
  }

  /** [r, g, b] (0 a 1) → [L, C, H] */
  function aOklch([r, g, b]) {
    const R = aLineal(r), G = aLineal(g), B = aLineal(b);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const Q = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    const h = (Math.atan2(Q, A) * 180) / Math.PI;
    return [L, Math.hypot(A, Q), (h + 360) % 360];
  }

  function crudo([L, C, H]) {
    const a = C * Math.cos((H * Math.PI) / 180);
    const b = C * Math.sin((H * Math.PI) / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ].map(aGamma);
  }
  const cabe = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

  /** [L, C, H] → [r, g, b]. Si el color no cabe en sRGB baja el croma, nunca cambia el tono. */
  function deOklch([L, C, H]) {
    let c = C;
    if (!cabe(crudo([L, c, H]))) {
      let abajo = 0;
      let arriba = C;
      for (let i = 0; i < 18; i++) {
        c = (abajo + arriba) / 2;
        if (cabe(crudo([L, c, H]))) abajo = c;
        else arriba = c;
      }
      c = abajo;
    }
    return crudo([L, c, H]).map((v) => limitar(v, 0, 1));
  }

  const aHex = (rgb) =>
    `#${rgb
      .slice(0, 3)
      .map((v) => Math.round(limitar(v, 0, 1) * 255).toString(16).padStart(2, '0'))
      .join('')}`;

  const luminancia = ([r, g, b]) => 0.2126 * aLineal(r) + 0.7152 * aLineal(g) + 0.0722 * aLineal(b);

  /** Color con alfa puesto sobre otro opaco. */
  const sobre = (arriba, abajo) => {
    const a = arriba[3] ?? 1;
    return [0, 1, 2].map((i) => arriba[i] * a + abajo[i] * (1 - a));
  };

  /** Contraste WCAG 2.2 entre dos colores (texto o [r, g, b]). El primero puede llevar alfa. */
  function contraste(uno, otro) {
    const b = typeof otro === 'string' ? leer(otro) : otro;
    const a = sobre(typeof uno === 'string' ? leer(uno) : uno, b);
    const x = luminancia(a);
    const y = luminancia(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  /** Mezcla dos [r, g, b, a] en OKLAB como lo hace color-mix(): con el alfa por delante. */
  function mezclar(uno, otro, p1, p2) {
    const lab = ([r, g, b]) => {
      const [L, C, H] = aOklch([r, g, b]);
      return [L, C * Math.cos((H * Math.PI) / 180), C * Math.sin((H * Math.PI) / 180)];
    };
    const suma = p1 + p2;
    const [f1, f2] = [p1 / suma, p2 / suma];
    const alfa = uno[3] * f1 + otro[3] * f2;
    if (!alfa) return [0, 0, 0, 0];
    const [x, y] = [lab(uno), lab(otro)];
    const [L, a, b] = [0, 1, 2].map((i) => (x[i] * uno[3] * f1 + y[i] * otro[3] * f2) / alfa);
    const rgb = deOklch([L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360]);
    return [...rgb, alfa * Math.min(1, suma)];
  }
  function mezcla(dentro, variables, nivel) {
    const partes = [];
    let n = 0;
    let desde = 0;
    for (let i = 0; i <= dentro.length; i++) {
      if (dentro[i] === '(') n++;
      else if (dentro[i] === ')') n--;
      else if ((dentro[i] === ',' && n === 0) || i === dentro.length) {
        partes.push(dentro.slice(desde, i).trim());
        desde = i + 1;
      }
    }
    if (partes[0] !== 'in oklab' || partes.length !== 3) return null;
    const [a, b] = partes.slice(1).map((p) => {
      const [color, resto] = primero(p);
      return [evaluar(color, variables, nivel + 1), resto ? numero(resto, {}, variables) : null];
    });
    if (!a[0] || !b[0]) return null;
    const p1 = a[1] ?? (b[1] === null ? 0.5 : 1 - b[1]);
    return mezclar(a[0], b[0], p1, b[1] ?? 1 - p1);
  }

  /**
   * Evalúa una fórmula de color de los tokens: hex, rgb(), oklch(), `oklch(from X L C H / A)` y
   * `color-mix(in oklab, X, Y 14%)`, con var(), min(), max(), clamp() y calc() en los números.
   * Devuelve [r, g, b, a] o null.
   */
  function evaluar(formula, variables, nivel = 0) {
    if (nivel > 24 || formula === undefined) return null;
    let t = String(formula).trim();
    let m = t.match(/^var\(--([\w-]+)(?:,\s*(.+))?\)$/s);
    if (m) return evaluar(variables[m[1]] ?? m[2], variables, nivel + 1);
    m = t.match(/^color-mix\((.+)\)$/s);
    if (m) return mezcla(m[1], variables, nivel);
    m = t.match(/^oklch\((.+)\)$/s);
    if (!m) return leer(t);
    let dentro = m[1].trim();
    const base = { l: 0, c: 0, h: 0 };
    if (dentro.startsWith('from ')) {
      dentro = dentro.slice(5).trim();
      const [origen, resto] = primero(dentro);
      const rgb = evaluar(origen, variables, nivel + 1);
      if (!rgb) return null;
      [base.l, base.c, base.h] = aOklch(rgb);
      dentro = resto;
    }
    const partes = [];
    let resto = dentro;
    while (resto) {
      const [p, sigue] = primero(resto);
      partes.push(p);
      resto = sigue;
    }
    const barra = partes.indexOf('/');
    const canales = (barra === -1 ? partes : partes.slice(0, barra)).map((p) => numero(p, base, variables));
    const alfa = barra === -1 ? 1 : numero(partes[barra + 1], base, variables);
    return [...deOklch(canales), alfa];
  }
  function primero(texto) {
    const t = texto.trim();
    let n = 0;
    for (let i = 0; i < t.length; i++) {
      if (t[i] === '(') n++;
      else if (t[i] === ')') n--;
      else if (/\s/.test(t[i]) && n === 0) return [t.slice(0, i), t.slice(i + 1).trim()];
    }
    return [t, ''];
  }
  function numero(expr, base, variables, nivel = 0) {
    let e = String(expr).trim();
    if (nivel > 12) return NaN;
    e = e.replace(/var\(--([\w-]+)\)/g, (_, n) => `(${numero(variables[n], base, variables, nivel + 1)})`);
    e = e.replace(/(\d*\.?\d+)%/g, (_, n) => String(parseFloat(n) / 100));
    e = e.replace(/\bcalc\(/g, '(').replace(/\bclamp\(/g, 'limitar3(').replace(/\b(min|max)\(/g, 'Math.$1(');
    e = e.replace(/\b([lch])\b(?!\()/g, (_, k) => `(${base[k]})`);
    if (!/^[\d\s.+\-*/(),a-zA-Z]*$/.test(e) || /[a-zA-Z]/.test(e.replace(/Math\.(min|max)|limitar3|e-?\d+/g, ''))) return NaN;
    return Function('limitar3', `return (${e})`)((a, v, b) => limitar(v, a, b));
  }

  global.ObsidianaColor = { leer, aOklch, deOklch, aHex, luminancia, contraste, sobre, evaluar };
})(typeof globalThis !== 'undefined' ? globalThis : window);
