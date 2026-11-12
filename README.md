# Obsidiana · sistema de diseño

Sistema de diseño extraído de IBC CORE 2.0. Sirve para construir otras herramientas con exactamente el mismo estilo visual: interfaz por capas (marco, hoja de trabajo y tarjetas) donde la luz se usa con avaricia, con un tema oscuro y un tema claro igual de cuidados. Nivel de referencia: Linear, Vercel, Raycast, Stripe, Ramp, Mercury.

Todo funciona sin red: fuentes, iconos y estilos son locales.

## Verlo

Abre `index.html` con doble clic. Es el catálogo vivo: tokens, tipografía, iconos, primitivas, componentes, datos, movimiento y patrones de pantalla, en tema oscuro y claro, con el HTML de cada pieza listo para copiar. La galería de iconos e ilustraciones está en `iconos/index.html`.

## Qué trae

| Carpeta | Contenido |
|---|---|
| `tokens/` | `tokens.css` (variables CSS de los dos temas: la fuente), `tailwind.css` (puente con Tailwind v4), `tokens.json` (formato Design Tokens, generado) y `generar.mjs` (regenera el JSON y la copia de React) |
| `fuentes/` | Inter Variable y Geist Mono Variable con su `fuentes.css` y licencias |
| `css/` | `obsidiana.css` (punto de entrada), `base.css`, `movimiento.css` y un archivo por componente en `componentes/` |
| `js/` | `obsidiana.js`: comportamientos en JavaScript puro, sin dependencias (`window.Obsidiana`, atributos `data-ob-*`) |
| `catalogo.js` | Datos ficticios y demos del catálogo `index.html`; no forma parte del sistema y no se copia |
| `iconos/` | 158 iconos (135 con microanimación), glifos de estado e indicadores, en SVG suelto, sprite, JavaScript y React |
| `ilustraciones/` | 12 ilustraciones de estado vacío, animadas una vez al entrar |
| `react/` | Kit React 19 + Tailwind v4 con los componentes reales de IBC CORE 2.0 y una aplicación de muestra |
| `marcas/` | Logos por cliente (hoy, Promigas en SVG). Los colores de cada cliente son una «marca» dentro de `tokens/tokens.css`, activada con `data-marca` |
| `GUIA.md` | Principios, prohibiciones, tokens, tipografía, movimiento y patrones de pantalla |
| `AGENTE.md` | Instrucciones para pegar en el `CLAUDE.md` de una herramienta nueva |

## Empezar una herramienta nueva

Hay dos caminos. Los dos dan el mismo resultado visual.

### Con React (recomendado para herramientas con datos)

```
cd react
npm install
npm run dev        # http://127.0.0.1:5391
```

Copia `react/src/estilos/` y `react/src/obsidiana/` a la herramienta nueva y sigue `react/LEEME.md`: dependencias, configuración de Vite, marca y navegación, y la tabla de componentes con un ejemplo de cada uno.

### Con HTML y CSS, sin compilación

Copia `tokens/`, `fuentes/`, `css/`, `js/`, `iconos/` e `ilustraciones/` y enlázalos:

```html
<!doctype html>
<html lang="es" data-theme="oscuro">
  <head>
    <meta charset="utf-8">
    <script>
      try { var t = localStorage.getItem("obsidiana:tema");
        document.documentElement.setAttribute("data-theme", t === "claro" ? "claro" : "oscuro");
      } catch (e) { document.documentElement.setAttribute("data-theme", "oscuro"); }
    </script>
    <link rel="stylesheet" href="css/obsidiana.css">
    <link rel="stylesheet" href="iconos/iconos.css">
    <script src="iconos/iconos.js"></script>
    <script src="ilustraciones/ilustraciones.js"></script>
    <script src="js/obsidiana.js" defer></script>
  </head>
  <body>
    <button class="ob-boton ob-boton--primario">
      <span data-icono="nuevo"></span>Nuevo pedido
    </button>
  </body>
</html>
```

El armazón completo (barra lateral, barra superior, paleta de comandos) y cada componente se copian desde el catálogo `index.html`, que muestra el HTML de cada demo.

## Reglas que no se negocian

1. Solo tokens. Ningún color, radio, sombra o duración escritos a mano en un componente.
2. Sin tipografías serif, cursivas, títulos editoriales, emojis, degradados llamativos ni glassmorphism.
3. Cada control tiene reposo, hover, foco, activo, deshabilitado y cargando, en los dos temas.
4. El movimiento responde a una acción: solo `transform`, `opacity` y trazos SVG, sin rebotes ni bucles decorativos.
5. Ninguna pantalla se da por terminada sin verla en captura, en tema claro y oscuro.

El detalle está en `GUIA.md`.

## Marca

El sistema no lleva logo propio de ninguna empresa. La demo usa el nombre «Obsidiana» con un símbolo geométrico; cada herramienta pone su marca en el hueco de la barra lateral (en React, la prop `marca` de `Armazon`).

## Mantenimiento

- Los iconos y las ilustraciones se editan en `iconos/fuente/` y se regeneran con `node iconos/fuente/generar.mjs` (ver `iconos/LEEME.md`).
- Los tokens se editan solo en `tokens/tokens.css` (y el puente en `tokens/tailwind.css`). Después, `node tokens/generar.mjs` actualiza `tokens/tokens.json` y `react/src/estilos/tokens.css`; esos dos no se editan a mano.
- Un cliente nuevo es una marca nueva: copia los dos bloques de «Marcas (clientes)» en `tokens/tokens.css`, cambia nombre y valores, regenera y pon `data-marca="cliente"` en `<html>` (detalle en `GUIA.md`).
- En tema claro la barra lateral es clara. Para la barra oscura de IBC CORE 2.0, añade `data-lateral="oscura"` a `<html>`.
