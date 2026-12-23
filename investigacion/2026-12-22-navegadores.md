# CSS y APIs de navegador utilizables al 22 de diciembre de 2026

## Lo que cambia decisiones

1. **Doble clic (file://):** las fuentes woff2 cargan. El sprite SVG externo, los módulos ES en archivo y las máscaras con archivo **no cargan ni en Chrome ni en Safari**. Usa scripts clásicos, sprite dentro del HTML y máscaras en `data:`.
2. **La salida animada de popover y dialog solo con CSS funciona únicamente en Chrome y Edge.** WebKit la desactivó a propósito ([commit](https://commits.webkit.org/310725@main), incluido en las [notas de Safari 27](https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes)). Al final van dos recetas que funcionan en Chrome y Safari.
3. **Hay tres trampas con los tokens de color** que fallan sin avisar (bloque 1).
4. **Safari 27.3 salió hace 8 días.** Solo desde esa versión tiene `corner-shape`, `popover="hint"`, `closedby`, `if()`, `@function` y Temporal. Todo eso va como mejora progresiva.
5. **En empresas el piso es Chrome y Edge 156**, no 159: es la versión del [canal extendido de Chrome](https://support.google.com/chrome/a/answer/16942104) y del [de Edge](https://blogs.windows.com/msedgedev/2026/06/11/faster-updates-enterprise-friendly-schedule-the-new-microsoft-edge-release-cycle/) hasta la 160, a principios de enero.

## Cómo leerlo

- **Versiones de hoy:** Chrome y Edge 159, Safari 27.3, Firefox 162. En las funciones recientes, Edge lleva el mismo número que Chrome.
- **Estado:** «Amplia» es Baseline ampliamente disponible. «Nueva» es Baseline reciente, con su fecha. «Limitada» es que falta en algún motor.
- **Números:** son los de webstatus.dev, contrastados con los datos de MDN. Entre paréntesis va la primera versión, parcial.
- **«Probado»:** lo ejecuté en file:// con Chrome 158 sin ventana y con el motor de Safari 27.3 de este Mac.
- **Lo que no abrí:** ni el Safari ni el Chrome del usuario. Firefox va solo por documentación.

## 1. Color

| Característica | Chrome | Safari | Firefox | Estado | Cómo degradar |
|---|---|---|---|---|---|
| [`oklch()`](https://webstatus.dev/features/oklab) | 111 | 15.4 | 113 | Amplia | Color hex en la línea anterior |
| [`color-mix()`](https://webstatus.dev/features/color-mix) de dos colores | 111 | 16.2 | 113 | Amplia | Color fijo antes |
| `color-mix()` de tres o más | no | 27 | 150 | Limitada | Anidar mezclas de dos |
| [Color relativo](https://webstatus.dev/features/relative-color) | 125 | 18 | 128 | Nueva (sep 2024) | Token fijo y `@supports` |
| [`light-dark()`](https://webstatus.dev/features/light-dark) | 123 | 17.5 | 120 | Amplia (nov 2026) | Bloque `prefers-color-scheme` |
| [`contrast-color()`](https://webstatus.dev/features/contrast-color) | 147 | 26 | 146 | Nueva (abr 2026) | Token de texto fijo |
| [Degradado `in oklch`](https://webstatus.dev/features/gradient-interpolation) | 111 | 16.2 | 127 | Amplia (dic 2026) | El mismo degradado antes, sin `in oklch` |
| [`@property`](https://webstatus.dev/features/registered-custom-properties) | 85 | 16.4 | 128 | Nueva (jul 2024) | El valor cambia de golpe |

**Trampas**
- **Respaldo en variables (probado):** dos líneas seguidas `--c: rojo; --c: función-no-soportada()` no degradan, y el texto queda con el color heredado. En variables, el respaldo va con `@supports`. Las dos líneas solo sirven en propiedades directas.
- **Derivados (probado):** `--hover: oklch(from var(--base) …)` definido en `:root` no se recalcula si una sección cambia `--base`. Declara los derivados en la misma regla que cambia la base.
- **`@property` con `light-dark()` (probado):** un token registrado como `<color>` queda fijo en `:root` y no cambia dentro de una zona oscura. Registra solo lo que se anima (ángulos, números).
- **`contrast-color()` (probado):** solo devuelve negro o blanco. Dio negro para `#2277d3`, `#e5484d` y `#16a34a`. Para botones de marca es mejor un token fijo.
- **[Adaptive Dark Mode de Safari 27.3](https://webkit.org/blog/18541/introducing-adaptive-dark-mode/):** si el usuario lo activa, repinta en oscuro las páginas claras que no declaran soporte. Se evita con `<meta name="color-scheme" content="light dark">` o `color-scheme: only light`. `light-dark()` también necesita `color-scheme`.
- **`color-mix()`:** si los porcentajes suman menos de 100 %, queda transparencia.

## 2. Movimiento

| Característica | Chrome | Safari | Firefox | Estado | Cómo degradar |
|---|---|---|---|---|---|
| [`linear()`](https://webstatus.dev/features/linear-easing) | 113 | 17.2 | 112 | Amplia (jun 2026) | `cubic-bezier()` antes |
| [`@starting-style`](https://webstatus.dev/features/starting-style) | 117 | 17.5 | 129 | Nueva (ago 2024) | Aparece sin animar |
| [`allow-discrete`](https://webstatus.dev/features/transition-behavior) | 117 | 17.4, no en popover ni dialog desde 27 | 129, [sin `display`](https://bugzilla.mozilla.org/show_bug.cgi?id=1882408) | Nueva, con huecos | Recetas del final |
| [View Transitions, mismo documento](https://webstatus.dev/features/view-transitions) | 111 | 18 | 144 | Nueva (oct 2025) | Llamar directo a la función que actualiza |
| [`view-transition-class`](https://webstatus.dev/features/view-transition-class) | 125 | 18.2 | 144 | Nueva (oct 2025) | Reglas por nombre |
| [View Transitions entre páginas](https://webstatus.dev/features/cross-document-view-transitions) | 126 | 18.2 | 162 | Nueva (dic 2026) | Navegación normal |
| [View Transitions por elemento](https://developer.chrome.com/docs/css-ui/view-transitions/element-scoped-view-transitions) | 147 | no | no | Limitada | La del documento, o `element.animate()` |
| [`animation-timeline`](https://webstatus.dev/features/scroll-driven-animations) | 115 | 26 | 159 | Nueva (oct 2026) | Estado final visible por defecto, y `@supports` |
| [`interpolate-size`](https://webstatus.dev/features/interpolate-size) y [`calc-size()`](https://webstatus.dev/features/calc-size) | 129 | no | no | Limitada | `grid-template-rows: 0fr` → `1fr` (probado, anima en ambos) |
| [`sibling-index()`/`sibling-count()`](https://webstatus.dev/features/sibling-count) | 138 | 26.2 | 154 | Nueva (ago 2026) | Variable `--i` en línea |
| [`animation-trigger`](https://developer.chrome.com/blog/scroll-triggered-animations) | 146 | no | no | Limitada | IntersectionObserver |

**Trampas**
- **View Transitions de documento:**
  - Solo corre una a la vez, y un nombre repetido la cancela.
  - Mientras dura, tapa los popovers y bloquea los clics. Hazla corta y sáltala con `prefers-reduced-motion`.
  - La página se actualiza aunque falle la animación: pon la lógica en `updateCallbackDone`, no en `ready`.
- **`animation`** borra `animation-timeline`. Escribe `animation-timeline` después.
- **`interpolate-size`** se hereda: ponlo en `:root`. En Safari el acordeón abre de golpe (probado).
- **`sibling-index()`** empieza en 1.

## 3. Capas y posición

| Característica | Chrome | Safari | Firefox | Estado | Cómo degradar |
|---|---|---|---|---|---|
| [Popover auto y manual](https://webstatus.dev/features/popover) | 116 (114) | 17 | 125 | Nueva (ene 2025) | No hace falta |
| [`popover="hint"`](https://webstatus.dev/features/popover-hint) | 151 | 27.3 | 153 | Nueva (dic 2026) | Se comporta como `manual`: ciérralo por JS |
| [Anchor positioning](https://webstatus.dev/features/anchor-positioning) (`position-anchor`, `anchor()`, `position-area`) | 157 (125) | 27 (26) | 162 (147) | Nueva (dic 2026) | `@supports not (position-area: bottom)`: centrar |
| `position-try-fallbacks` | 128 | 26 | 147 | Parte de la anterior | Posición fija sin volteo |
| Anchored container queries | 143 | no | no | Limitada | Menú sin flecha |
| [`<dialog>`](https://webstatus.dev/features/dialog) | 37 | 15.4 | 98 | Amplia | No hace falta |
| [`closedby`](https://webstatus.dev/features/dialog-closedby) | 134 | 27.3 | 141 | Nueva (dic 2026) | Escuchar el clic en el fondo |
| [`command`/`commandfor`](https://webstatus.dev/features/invoker-commands) | 135 | 26.2 | 144 | Nueva (dic 2025) | Un escuchador de clic pequeño |
| [`interestfor`](https://webstatus.dev/features/interest-invokers) | 149 (142) | no | no | Limitada | Ratón y foco por JS |

**Trampas**
- **Ancla implícita (probado):** el ancla que da `popovertarget` se pierde al cerrar, y el menú salta a la esquina. Usa `anchor-name` y `position-anchor`, con `anchor-scope` para repetir el nombre.
- **Popover (probado):** trae márgenes automáticos que lo despegan del botón. Pon `margin: 0; inset: auto`.
- **`position-visibility`:** `anchors-visible` pasó a llamarse `anchor-visible` (Chrome 157, Safari 27, Firefox 162). Escribe las dos líneas por los equipos en 156.
- **`closedby="any"`:** antes de Chrome 154, los toques en el fondo llegan a lo que hay detrás. En Firefox sigue pasando.

## 4. Formularios

| Característica | Chrome | Safari | Firefox | Estado | Cómo degradar |
|---|---|---|---|---|---|
| [`<select>` con `base-select`](https://webstatus.dev/features/customizable-select) | 135 | 27 | no | Limitada | Queda el select normal y funciona |
| [`field-sizing: content`](https://webstatus.dev/features/field-sizing) | 123 | 26.2 | 152 | Nueva (jun 2026) | Tamaño fijo |
| [`:user-invalid`](https://webstatus.dev/features/user-pseudos) | 119 | 16.5 | 88 | Amplia (may 2026) | Clase por JS |
| [`accent-color`](https://webstatus.dev/features/accent-color) | 93 | 26.2 (15.4 sin contraste mínimo) | 92 | Limitada | Color del sistema |
| [`<input type="date">`](https://webstatus.dev/features/input-date-time) | 20 | 14.1 | 93 | Amplia | No hace falta |

**Trampas**
- **Fecha:** se estilan las partes del campo con `::-webkit-datetime-edit` en Chrome y Safari. **El calendario emergente no se puede estilizar en ninguno.** Si debe verse propio, hay que construirlo con popover.
- **Orden día/mes/año (probado):** sale de la región del navegador, no de `lang`. Safari no muestra icono de calendario.
- **`field-sizing`:** ponle siempre ancho mínimo y máximo. Anula `rows` y `cols`.
- **`base-select`:** se declara en `select` y también en `::picker(select)`.

## 5. Forma y textura

| Característica | Chrome | Safari | Firefox | Estado | Cómo degradar |
|---|---|---|---|---|---|
| [`corner-shape`](https://webstatus.dev/features/corner-shape) | 139 | 27.3 | no | Limitada | Queda el `border-radius` normal |
| [`border-shape`](https://webstatus.dev/features/border-shape) | 147 | no | no | Limitada | `border-radius` |
| [`mask-composite`](https://webstatus.dev/features/masks) | 120 | 15.4 | 53 | Amplia (jun 2026) | Borde sólido |
| [`backdrop-filter: blur()`](https://webstatus.dev/features/backdrop-filter) | 76 | 18 (9 con prefijo) | 103 | Nueva (sep 2024) | Fondo casi opaco |
| `backdrop-filter: url()` | sí | [no](https://bugs.webkit.org/show_bug.cgi?id=245510) | (sin comprobar) | Limitada | `blur()` |
| [Filtros SVG, `filter: url(#id)`](https://webstatus.dev/features/svg-filters) | 5 | 6 | 3 | Amplia | Sin filtro |
| [`text-box`](https://webstatus.dev/features/text-box) | 133 | 18.2 | 154 | Nueva (ago 2026) | Queda el espacio de siempre |
| [`text-wrap: balance`](https://webstatus.dev/features/text-wrap-balance) | 114 | 17.5 | 121 | Amplia (nov 2026) | Salto normal |
| [`text-wrap: pretty`](https://webstatus.dev/features/text-wrap-pretty) | 117 | 26 | no | Limitada | Salto normal |
| [`font-optical-sizing`](https://webstatus.dev/features/font-optical-sizing) | 79 | 13.1 | 62 | Amplia | No hace falta |
| [`hanging-punctuation`](https://webstatus.dev/features/hanging-punctuation) | no | 26.5 | no | Limitada | Nada |

**Trampas**
- **`corner-shape` (probado):** squircle, superellipse, bevel y notch se ven igual en Chrome y Safari, con borde, sombra y recorte incluidos. Sin `border-radius` no hace nada. Es la apuesta visual con mejor relación riesgo/resultado.
- **`backdrop-filter`:** un padre con `opacity` menor que 1 corta el desenfoque. En Safari, `CSS.supports` dice que acepta `url()`, pero según el bug no lo pinta: no sirve para detectarlo.
- **`balance`:** Chrome llega a 6 líneas y Firefox a 10. Safari equilibró 14 (probado).
- **`pretty`:** Chrome retoca solo el final. Safari rehace el párrafo entero y puede sumar una línea (probado).
- **`font-optical-sizing`:** solo actúa si la fuente tiene eje `opsz`. La carpeta `fuentes` ahora trae Asap Sharp, cuyos ejes declarados son peso y ancho, así que ahí no haría nada.
- **Safari (probado):**
  - `background-clip: text` desaparece si dentro hay un hijo con `position: relative`.
  - `filter: blur()` no pinta en hijos de un SVG, pero `filter: url(#id)` sí.
- **Grano con `feTurbulence` (probado):** en Chrome se sale de las esquinas redondeadas. Recórtalo con `overflow` en el padre.

## 6. Estructura

| Característica | Chrome | Safari | Firefox | Estado | Cómo degradar |
|---|---|---|---|---|---|
| [`@layer`](https://webstatus.dev/features/cascade-layers) | 99 | 15.4 | 97 | Amplia | No hace falta |
| [`@scope`](https://webstatus.dev/features/scope) | 143 (118) | 26.4 | 146 | Nueva (mar 2026) | Prefijo de clase |
| [`:has()`](https://webstatus.dev/features/has) | 105 | 15.4 | 121 | Amplia (jun 2026) | Clase por JS |
| [Contenedor por tamaño](https://webstatus.dev/features/container-queries) | 105 | 16 | 110 | Amplia | Media query |
| [Contenedor por estilo](https://webstatus.dev/features/container-style-queries) | 111 | 18 | 151 | Nueva (may 2026) | Clase o atributo |
| [Contenedor `scroll-state`](https://webstatus.dev/features/container-scroll-state-queries) | 144 (133) | no | no | Limitada | IntersectionObserver |
| [`subgrid`](https://webstatus.dev/features/subgrid) | 117 | 16 | 71 | Amplia (mar 2026) | No hace falta |
| [Anidamiento](https://webstatus.dev/features/nesting) | 120 | 17.2 | 117 | Amplia (jun 2026) | No hace falta |
| [`if()`](https://webstatus.dev/features/if) | 137 | 27.3 | no | Limitada | Valor fijo antes |
| [`@function`](https://webstatus.dev/features/function) | 139 | 27.3 | no | Limitada | Variables normales |
| [`display: grid-lanes`](https://webstatus.dev/features/grid-lanes) (antes masonry) | no | 27.2 (26.4) | solo Nightly | Limitada | Grid normal o columnas |
| [`content-visibility`](https://webstatus.dev/features/content-visibility) | 108 | 26 | 130 | Nueva (sep 2025) | Se dibuja todo |
| [`scrollbar-color`](https://webstatus.dev/features/scrollbar-color) | 121 | 26.2, con macOS 26 | 64 | Nueva (dic 2025) | Barra del sistema |
| [`scrollbar-gutter`](https://webstatus.dev/features/scrollbar-gutter) | 94 | 18.2 | 97 | Nueva (dic 2024) | No hace falta |
| [`reading-flow`](https://webstatus.dev/features/reading-flow) | 137 | no | no | Limitada | Orden del HTML igual al visual |
| [`overlay`](https://webstatus.dev/features/overlay) | 117 | no | no ([bug de WebKit](https://bugs.webkit.org/show_bug.cgi?id=276727)) | Limitada | Recetas del final |

**Trampas**
- `scrollbar-color` anula `::-webkit-scrollbar`, también por herencia.
- `content-visibility` va con `contain-intrinsic-size: auto 500px` (o el alto real), para que el contenido no salte.
- `if()` va sin espacio antes del paréntesis y siempre con `else`.
- En `@function` gana el último `result`.
- `@scope` no detiene la herencia.

## 7. JavaScript sin dependencias

| API | Chrome | Safari | Firefox | Estado | Cómo degradar |
|---|---|---|---|---|---|
| [CSS Custom Highlight](https://webstatus.dev/features/highlight) | 105 | 17.2 | 149 | Nueva (mar 2026) | Envolver en `<mark>` |
| [ResizeObserver](https://webstatus.dev/features/resize-observer) | 64 | 13.1 | 69 | Amplia | No hace falta |
| `Intl.NumberFormat` `formatToParts` | 64 | 13 | 58 | Amplia | No hace falta |
| [Navigation API](https://webstatus.dev/features/navigation) | 102 | 26.2 | 147 | Nueva (ene 2026) | `hashchange` |
| [Temporal](https://webstatus.dev/features/temporal) | 144 | 27.3 | 139 | Nueva (dic 2026) | `Date` con `Intl` |
| [`moveBefore()`](https://webstatus.dev/features/move-before) | 133 | no | 144 | Limitada | `insertBefore()` |

**Trampas**
- **Pesos (probado):** sin fijar decimales, 1234567,5 COP sale `$ 1.234.568` en Chrome y `$ 1.234.567,50` en Safari. Define siempre mínimo y máximo de decimales.
- **Miles (probado):** `es-ES` escribe `1234` y `es-CO` escribe `1.234`. Usa `es-CO`.
- **Highlight:** Safari lo ignora en texto con `user-select: none`.

## Abrir con doble clic (file://), todo probado

| Qué | Chrome | Safari | Alternativa |
|---|---|---|---|
| **(a)** Fuente woff2 local | sí | sí | Firefox también, [desde 68.0.2](https://bugzilla.mozilla.org/show_bug.cgi?id=1565942) |
| **(a)** `<use href="sprite.svg#id">` | **no** | **no** | Sprite dentro del HTML y `<use href="#id">` |
| **(a)** `type="module"` en archivo, o con `import` de otro archivo | **no** | **no** | Scripts clásicos |
| **(b)** hash y `pushState` con `#` o `?` | sí | sí | A otra ruta da error en ambos |
| **(b)** `localStorage` | sí | sí | Se comparte entre páginas locales: usa prefijo en las claves |
| **(b)** View Transitions, mismo documento | sí | sí | No hace falta |
| View Transitions entre páginas | sí | **no** | Navegación normal |
| Navigation API, `intercept()` | sí | **no** | Hash |
| `mask: url(archivo.svg)` | **no, el elemento desaparece** | **no, el elemento desaparece** | `data:` |
| SVG como `<img>` o fondo, y `@import` de CSS | sí | sí | No hace falta |
| `fetch` de JSON y Worker en archivo | no | no | Archivo `.js` con variable global; Worker desde blob |

`iconos/sprite.svg` del proyecto cae en este caso: con `<use>` externo no se vería. Sirve la vía de `iconos/iconos.js`, que `index.html` ya carga.

## Recetas de salida

Medidas en los dos motores: menú en su sitio, también si se volteó en la esquina, y diálogo con su fondo.

**Menús y avisos**
```css
.zona{anchor-scope:--ancla}
.zona > button{anchor-name:--ancla}
.menu{position-anchor:--ancla;position-area:bottom span-right;margin:0;inset:auto;
  position-try-fallbacks:flip-block,flip-inline,flip-block flip-inline;
  opacity:0;transition:opacity .2s,display .2s allow-discrete,overlay .2s allow-discrete}
.menu:popover-open{opacity:1}
@starting-style{.menu:popover-open{opacity:0}}
```
```js
if(!CSS.supports('overlay','auto')) document.addEventListener('beforetoggle', ev => {
  const e = ev.target;
  if(ev.newState !== 'closed' || !e.matches('.menu') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const q = e.getBoundingClientRect(), f = {display:'block', position:'fixed', positionArea:'none', inset:'auto',
    left:q.left+'px', top:q.top+'px', margin:0, zIndex:9999, pointerEvents:'none'};
  e.animate([{...f, opacity:1}, {...f, opacity:0}], {duration:200});
}, true);
```

**Diálogos: animar primero y cerrar después**
```css
dialog,dialog::backdrop{transition:opacity .2s}
dialog.cerrando,dialog.cerrando::backdrop{opacity:0}
```
```js
function cerrarSuave(d){
  if(d.classList.contains('cerrando')) return;
  d.classList.add('cerrando');
  Promise.allSettled(d.getAnimations({subtree:true}).map(a => a.finished))
    .then(() => { d.classList.remove('cerrando'); d.close(); });
}
d.addEventListener('cancel', e => { if(e.target === d && e.cancelable){ e.preventDefault(); cerrarSuave(d); } });
```
Los botones propios de cerrar deben llamar a `cerrarSuave(d)`, no a `d.close()`.

## (sin comprobar)

- Doble clic real en la aplicación Safari y en Chrome 159: usé el motor de Safari y Chrome 158.
- Si `localStorage` sigue ahí después de cerrar Safari.
- En Safari, el cierre con Esc o tocando fuera. Probé cierre por código, al abrir otro menú y con `requestClose()`. Esc de teclado, solo en Chrome.
- El aspecto de `backdrop-filter` en Safari: mi visor no lo captura.
- Las recetas en Firefox. Lo esperable es que el menú cierre sin animación.

## Úsalo sin miedo

Está en Chrome y Edge 156, en Safari 26.4 o anterior y en Firefox actual.

- **Color:** `oklch()`, `color-mix()` de dos, color relativo, `light-dark()`, degradados `in oklch`, `@property` para animar.
- **Movimiento:** `linear()`, `@starting-style` para entradas, View Transitions del mismo documento con `view-transition-class`, `sibling-index()`, `animation-timeline` en lo decorativo.
- **Capas:** popover auto y manual, `<dialog>`, `command`/`commandfor`, anchor positioning con ancla explícita y respaldo centrado.
- **Formularios:** `:user-invalid`, `field-sizing` con mínimo y máximo, `<input type="date">` con su calendario nativo.
- **Forma:** `mask-composite`, `backdrop-filter: blur()`, filtros SVG internos, `text-box`, `text-wrap: balance`, `font-optical-sizing`.
- **Estructura:** `@layer`, `@scope`, `:has()`, contenedores por tamaño y estilo, `subgrid`, anidamiento, `content-visibility`, `scrollbar-color`, `scrollbar-gutter`.
- **JS:** Custom Highlight, ResizeObserver, `formatToParts` con decimales fijos.

## Solo como mejora progresiva

- **Safari solo desde 27.3:** `corner-shape` (la más recomendable), `popover="hint"`, `closedby`, `if()`, `@function`, Temporal.
- **Falta Firefox:** `base-select`, `text-wrap: pretty`.
- **Solo Chrome y Edge:** salida de popover y dialog con CSS puro, View Transitions por elemento, `interpolate-size`, `calc-size()`, `animation-trigger`, `border-shape`, `scroll-state`, anchored container queries, `interestfor`, `overlay`, `reading-flow`.
- **`backdrop-filter: url()`:** funciona en Chrome y Edge, no en Safari. Firefox, sin comprobar.
- **Falta Chrome:** `color-mix()` de tres o más, `hanging-punctuation`, `grid-lanes`.
- **Con salvedades:** `contrast-color()` (no en botones de marca), `accent-color`, `moveBefore()` (no Safari), Navigation API y View Transitions entre páginas (fallan en Safari con doble clic).
