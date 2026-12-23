# Para agentes: construir con Obsidiana

`node herramientas/agente.mjs ../mi-herramienta` pone lo que sigue en su `CLAUDE.md`, con la ruta de esta carpeta.

---

## Diseño: Obsidiana

La interfaz de esta herramienta se hace con el sistema de diseño Obsidiana, en `<ruta>/DESIGN-SYSTEM`.

**Antes de escribir interfaz**

1. Lee `GUIA.md`: el criterio, y qué pieza sirve para cada caso.
2. Busca la pieza en `PIEZAS.md` por su título (`grep -n "^##" PIEZAS.md`) y copia su código. Es un archivo largo: lee solo esa parte.
3. Para una herramienta nueva parte de `plantillas/herramienta.html`. En React, de `react/LEEME.md`.

**Mientras escribes**

- Usa las clases `ob-*` y los atributos `data-ob-*` tal como vienen. No inventes clases `ob-` ni vuelvas a programar lo que el sistema ya hace: menús, foco, orden de tablas, fechas, arrastrar.
- Todo color, medida, sombra y tiempo sale de una variable de `tokens/tokens.css`. En React, de las utilidades del puente: `bg-sup-1`, `text-texto-2`, `rounded-tarjeta`.
- La marca es una línea, `[data-marca="cliente"] { --marca: #… }`, y `data-marca="cliente"` en el `<html>`. No pintes nada más con el color del cliente.
- Si falta una pieza, decide si sobresale (se pulsa) o se hunde (se llena) y usa los tokens de ese relieve: `--canto-tecla` con `--sombra-tecla`, o `--canto-hundido` con `--sombra-hundido`.
- Iconos: `<span data-icono="nombre"></span>`, de `iconos/iconos.json`. Sin otras librerías ni emojis.
- Orden de pantalla: título y acciones, contexto, tira de cifras, barra de herramientas, tabla. Una sola acción principal.
- Una pantalla de tabla llena la ventana: `ob-pagina ob-pagina--llena`, con la tabla de última en su `ob-pila`. Se desplaza la tabla y no la hoja, y en un portátil se compacta sola.
- Cada pantalla resuelve vacío, cargando, sin resultados y error. Un dato que falta es «—».
- Textos en español con tildes, cortos, diciendo qué pasa. Sin saludos ni lemas.
- Incluye `<meta charset="utf-8">` y `<meta name="color-scheme" content="light dark">`: sin la segunda, Safari repinta el tema claro.
- Tu JavaScript va en `<script type="module">`: así corre cuando Obsidiana ya cargó.

**Antes de entregar**

- `node "<ruta>/DESIGN-SYSTEM/herramientas/revisar.mjs" "<carpeta de la herramienta>"` tiene que salir sin avisos. Una excepción se escribe con su motivo: `/* obsidiana-permitir: motivo */`.
- Mira capturas en tema oscuro y claro, a 1440 × 900, 1366 × 650 (un portátil con Windows) y 390 × 844. Que nada se recorte ni se desborde.
- Que fluya en Windows: solo se animan `transform` y `opacity`, y toda caja que se desplaza lleva fondo macizo (`background-color: var(--ob-superficie)`).
- Recorre la pantalla con el teclado.

**Nunca**: letras serif o cursivas, mayúsculas de adorno, degradados llamativos, vidrio, brillos de color, rebotes, bucles decorativos, tarjetas dentro de tarjetas, texto de relleno.
