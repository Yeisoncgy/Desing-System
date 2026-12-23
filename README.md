# Obsidiana 2

![Portada de Obsidiana: una pantalla de pedidos separada en sus capas](catalogo/portada.webp)

Sistema de diseño para herramientas de trabajo: tablas, tableros, cronogramas, gráficas, formularios y un asistente con permisos. Oscuro de nacimiento, con un tema claro igual de cuidado. Hoy lleva la marca de Subproceso; se cambia con un color.

HTML, CSS y JavaScript sin dependencias, que abren hasta con doble clic, y el mismo sistema en React.

## Verlo

Abre `index.html` con doble clic. Cada muestra está viva y trae su código. El **Taller de marca** convierte el color de un logo en el sistema entero, en los dos temas a la vez.

## Las tres ideas

1. **Una sola luz.** Viene de arriba. Lo que sobresale brilla en el canto de arriba; lo que se hunde, en el labio de abajo. Se sabe qué se pulsa y qué se llena sin leerlo.
2. **El cursor.** El guion bajo de `Subproceso_` marca dónde estás y qué está vivo. Solo parpadea lo que está pasando.
3. **Todo nace de algo.** La ventana sale del botón que la abrió y vuelve a él. Un trabajo largo se desprende del botón y sigue abajo.

## Usarlo

**Sin compilar.** Copia `dist/` a tu proyecto y enlaza dos archivos. `plantillas/herramienta.html` ya trae la barra lateral, la búsqueda, los temas, una lista y un formulario: cópiala junto a `dist/`, cambia adentro «../dist/» por «dist/» y pon lo tuyo.

```html
<meta charset="utf-8">
<meta name="color-scheme" content="light dark">
<link rel="stylesheet" href="dist/obsidiana.css">
<script src="dist/obsidiana.js" defer></script>
```

**En React.** `react/` trae las mismas piezas en TypeScript con Tailwind 4 y Radix. Empieza por `react/LEEME.md`.

**La marca.** Una línea, y `data-marca="cliente"` en el `<html>`:

```css
[data-marca="cliente"] { --marca: #4884ba; }
```

El acento, los botones, la luz, el foco y la selección salen de ahí en los dos temas, con el contraste asegurado para cualquier color.

**Con un agente.** `node herramientas/agente.mjs ../mi-herramienta` pone `AGENTE.md` en el `CLAUDE.md` de la herramienta. Encuentra el código de cada pieza en `PIEZAS.md` y comprueba su trabajo con `node herramientas/revisar.mjs <carpeta>`.

## Qué hay en cada carpeta

| Carpeta | Qué es |
|---|---|
| `dist/` | Lo que se copia a otro proyecto: una hoja, un guion y las letras |
| `plantillas/` | Una herramienta entera para empezar |
| `tokens/` | `tokens.css` es la única fuente de color, medida y movimiento. `tokens.json` sale de ahí (formato Design Tokens 2025.10) |
| `css/` | Una hoja por pieza |
| `js/fuente/` | El comportamiento, por partes |
| `iconos/`, `ilustraciones/` | 157 iconos (138 animados), 7 glifos de estado y 12 dibujos |
| `fuentes/` | Asap Sharp y JetBrains Mono, con su licencia libre |
| `marcas/subproceso/` | El logo oficial. No se redibuja ni se recolorea |
| `react/` | El kit de React |
| `catalogo/` | Las vistas de `index.html` |
| `herramientas/` | `empaquetar.mjs` arma lo generado; `revisar.mjs` busca lo que se sale del sistema; `agente.mjs` se lo explica a un agente; `fluidez.mjs` mide cuadros |
| `investigacion/` | Los referentes y el soporte de navegadores en que se apoya |

## Cambiar algo del sistema

1. Edita en `tokens/`, `css/`, `js/fuente/`, `iconos/fuente/` o `catalogo/vistas/`.
2. Corre `node herramientas/revisar.mjs`. Arma todo de nuevo (`dist/`, `index.html`, `PIEZAS.md`, `tokens.json` y las copias de React), mide el contraste en 360 tonos y avisa de lo que se salió.
3. Míralo en los dos temas y en un celular.

`node herramientas/empaquetar.mjs --mirar` lo rearma solo mientras trabajas. Los iconos tienen su paso propio: `iconos/LEEME.md`.

## Dónde funciona

Chrome y Edge 125, Safari 18 y Firefox 128, o más nuevos. Sin conexión y desde `file://`.

El criterio de diseño está en `GUIA.md`.
