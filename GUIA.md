# Guía de Obsidiana

Qué es el estilo, de qué está hecho y cómo se arma una pantalla. Los valores de esta guía son los de `tokens/tokens.css`; el catálogo `index.html` los muestra en vivo.

## Idea central

**La luz es el material.** En los dos temas la interfaz se construye por capas y la luz se usa con avaricia: una línea, un punto, un borde. Lo que brilla es lo que importa (algo en curso, la acción principal, un dato que cambió). Todo lo demás retrocede.

**Tres planos.** Toda pantalla tiene la misma profundidad, en oscuro y en claro:

1. **Marco** (`--marco`): la barra lateral y la barra superior. Es el plano más bajo.
2. **Hoja de trabajo** (`--lienzo`): el contenido. Se apoya sobre el marco con la esquina superior izquierda redondeada (`--r-hoja`), un borde fino (`--hoja-linea`) y la luz ambiental.
3. **Tarjetas** (`--sup-1`): se despegan de la hoja con borde de un píxel y sombra en capas (`--sombra-tarjeta`). Los flotantes (`--sup-3`) van por encima con `--sombra-flotante` y las ventanas con `--sombra-ventana`.

Seis rasgos sostienen el estilo:

1. **Profundidad real.** Los tres planos de arriba, más el relieve de los controles: los botones sobresalen (`--sombra-control`, `--boton-brillo` en los rellenos) y los campos se hunden (`--sombra-campo`).
2. **Tipografía con aire.** El interletraje se ajusta por tamaño y las cifras grandes se componen con cuidado: peso medio, unidades pequeñas y atenuadas, alineación por línea base.
3. **Bordes vivos.** El elemento con foco, seleccionado o activo recibe un filo de luz en degradado (acento a transparente), nunca un borde plano de color. En tarjetas interactivas, una luz sigue al cursor por el canto.
4. **Movimiento con intención.** Cada animación responde a una acción y muestra qué cambió.
5. **Ningún dato cortado.** Las tablas no recortan columnas: desplazamiento horizontal con primera columna fija y sombra de borde.
6. **Estados completos.** Cada control tiene reposo, hover, foco, activo, deshabilitado y cargando, en ambos temas.

El tema claro no es el oscuro invertido: tiene sus propios planos (marco gris acero, hoja casi blanca, tarjetas blancas), sus sombras y sus colores de estado. La pantalla no puede verse plana en ninguno de los dos.

## Prohibiciones

Una sola infracción invalida la pantalla.

- Tipografías serif, cursivas o itálicas, títulos de estilo editorial, fuentes de fantasía. `font-style: normal` en todo.
- Emojis, clip-art, ilustraciones de caricatura, degradados llamativos (el único degradado de color permitido es la llama del acento, ver más abajo), neón en exceso, sombras pesadas, bordes gruesos de color, glassmorphism gratuito, manchas decorativas.
- Motivos decorativos figurativos. Los objetos del dominio se dibujan solo como geometría abstracta mínima.
- Maquetación de marketing: secciones «hero», lemas, textos de relleno, saludos.
- Títulos en mayúsculas con interletraje ancho como decoración.
- Rebotes y sobreimpulsos; animaciones decorativas en bucle. Las únicas excepciones son el pulso mínimo de algo en curso, los esqueletos y el indicador de carga.

## Tokens

Todos como variables CSS en `tokens/tokens.css`. `tokens/tailwind.css` los expone a Tailwind v4 y `tokens/tokens.json` los da en formato Design Tokens. Ningún color, radio, sombra o duración escrito a mano en un componente.

### Tema oscuro (nativo, por defecto)

| Token | Valor | Uso |
|---|---|---|
| `--marco` | `#040507` | Marco: barra lateral y barra superior |
| `--lienzo` | `#07080c` | Hoja de trabajo (fondo del contenido) |
| `--lienzo-luz` | `radial-gradient( 1180px 500px at 50% -150px, rgba(86, 148, 255, 0.13), rgba(76, 141, 255, 0.035) 46%, transparent 72% )` | Luz ambiental superior de la hoja, fija |
| `--sup-1` | `#0c0e13` | Tarjetas y paneles |
| `--sup-2` | `#11141b` | Elementos dentro de una tarjeta |
| `--sup-3` | `#171b24` | Menús, ventanas, elementos flotantes |
| `--campo` | `#090b0f` | Fondo de campos de formulario |
| `--tabla-cabecera` | `#0f1117` | Cabecera de tabla |
| `--linea` | `rgba(255, 255, 255, 0.065)` | Bordes y divisores |
| `--linea-fuerte` | `rgba(255, 255, 255, 0.12)` | Bordes de campos y de flotantes |
| `--hoja-linea` | `rgba(255, 255, 255, 0.075)` | Borde de la hoja contra el marco |
| `--realce` | `rgba(255, 255, 255, 0.06)` | Realce interior del canto superior |
| `--texto-1` | `#f0f2f6` | Texto principal |
| `--texto-2` | `#a6aebd` | Texto secundario |
| `--texto-3` | `#7f8799` | Texto terciario, etiquetas de columna (AA medido) |
| `--texto-4` | `#4d5463` | Separadores y adornos; nunca texto que haya que leer |
| `--acento` | `#4c8dff` | Acción principal, selección, enlaces |
| `--acento-relleno` | `#2f6be6` | Fondo del botón principal (texto blanco AA) |
| `--acento-texto` | `#6aa1ff` | Enlaces y texto de acento |
| `--acento-suave` | `rgba(76, 141, 255, 0.16)` | Anillo de foco de campos, fondos de selección |
| `--tira-activa` | `rgba(76, 141, 255, 0.09)` | Cifra seleccionada en la tira |
| `--vivo` | `#35d6c0` | Solo «en curso» |
| `--ambar` | `#f2b34b` | Pendiente, por vencer |
| `--rojo` | `#ff6b6b` | Vencido, error, destructivo |
| `--verde` | `#4ade80` | Entregado, aprobado, correcto |
| `--gris-estado` | `#7b8494` | Anulado, sin dato |
| `--lateral` | `#040507` | Barra lateral |
| `--lateral-activo` | `rgba(76, 141, 255, 0.1)` | Elemento activo de la barra lateral |

### Tema claro

Tres planos fríos: marco gris acero, hoja de trabajo casi blanca y tarjetas blancas. La barra lateral es **clara** y comparte plano con la barra superior; el elemento activo es una ficha blanca con sombra (`--sombra-lateral-activo`).

| Token | Valor | Uso |
|---|---|---|
| `--marco` | `#e9ebf0` | Marco: barra lateral y barra superior |
| `--lienzo` | `#f5f6f9` | Hoja de trabajo (fondo del contenido) |
| `--lienzo-luz` | `radial-gradient( 1180px 440px at 50% -150px, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.4) 46%, transparent 72% )` | Luz ambiental superior de la hoja, fija |
| `--sup-1` | `#ffffff` | Tarjetas y paneles |
| `--sup-2` | `#f6f7f9` | Elementos dentro de una tarjeta |
| `--sup-3` | `#ffffff` | Menús, ventanas, elementos flotantes |
| `--campo` | `#ffffff` | Fondo de campos de formulario |
| `--tabla-cabecera` | `#f8f9fb` | Cabecera de tabla |
| `--linea` | `rgba(15, 23, 40, 0.09)` | Bordes y divisores |
| `--linea-fuerte` | `rgba(15, 23, 40, 0.17)` | Bordes de campos y de flotantes |
| `--hoja-linea` | `rgba(15, 23, 40, 0.1)` | Borde de la hoja contra el marco |
| `--realce` | `rgba(255, 255, 255, 0.9)` | Realce interior del canto superior |
| `--texto-1` | `#0c0f16` | Texto principal |
| `--texto-2` | `#414858` | Texto secundario |
| `--texto-3` | `#5d6474` | Texto terciario, etiquetas de columna (AA medido) |
| `--texto-4` | `#9aa1ad` | Separadores y adornos; nunca texto que haya que leer |
| `--acento` | `#2563eb` | Acción principal, selección, enlaces |
| `--acento-relleno` | `#2460e8` | Fondo del botón principal (texto blanco AA) |
| `--acento-texto` | `#1b4fd0` | Enlaces y texto de acento |
| `--acento-suave` | `rgba(37, 99, 235, 0.14)` | Anillo de foco de campos, fondos de selección |
| `--tira-activa` | `#f1f5fe` | Cifra seleccionada en la tira |
| `--vivo` | `#0d9488` | Solo «en curso» |
| `--ambar` | `#c27a12` | Pendiente, por vencer |
| `--rojo` | `#d92d2d` | Vencido, error, destructivo |
| `--verde` | `#16924f` | Entregado, aprobado, correcto |
| `--gris-estado` | `#6b7384` | Anulado, sin dato |
| `--lateral` | `#e9ebf0` | Barra lateral |
| `--lateral-activo` | `#ffffff` | Elemento activo de la barra lateral |

La barra lateral lee siempre de los tokens `--lateral-*` (texto `--lateral-texto-1` / `-2` / `-3`, línea, lavado, activo, acento, contador, foco), de modo que su tono se ajusta sin tocar componentes. En el tema oscuro esos tokens apuntan a los valores generales.

**Barra lateral oscura en tema claro (opcional).** Con `data-lateral="oscura"` en `<html>` la barra vuelve a ser oscura (fondo `#0d1017`, texto `#eef0f4` / `#a0a8b7` / `#808898`), como en IBC CORE 2.0. La barra superior y la hoja no cambian.

Los colores de estado tienen tres piezas: el color pleno (`--verde`) para glifos, el texto con contraste AA (`--verde-texto`) y, derivados, el fondo teñido (`--fondo-verde`, al `--tinte-estado`) y el contorno (`--contorno-verde`, al `--tinte-borde-estado`). Las gráficas usan su propia paleta (`--grafica-1` … `--grafica-5`, `--grafica-barra`, `--grafica-barra-tenue`, `--grafica-rejilla`).

**Fuente única.** Los valores se editan solo en `tokens/tokens.css` (y el puente de Tailwind en `tokens/tailwind.css`). `node tokens/generar.mjs` regenera `tokens/tokens.json` y `react/src/estilos/tokens.css`; esos dos no se editan a mano.

### Superficies

Receta de una tarjeta: fondo `--sup-1` con `--sup-degradado` encima (en oscuro, un brillo que cae desde arriba; en claro, ninguno); borde `1px solid var(--linea)`; `box-shadow: var(--sombra-tarjeta)` (en oscuro, realce interior más sombra corta; en claro, tres capas suaves de sombra fría); radio 14.

Flotantes (menús, popovers, paleta): `--sup-3`, borde `--linea-fuerte` y `--sombra-flotante`. Ventanas, diálogos y cajón: lo mismo con `--sombra-ventana`, más profunda. Un único desenfoque de fondo (6 px) detrás de las ventanas modales; en ningún otro sitio.

Controles: los botones sobresalen (`--sombra-control`; los rellenos llevan `--boton-brillo` y `--sombra-boton-acento`) y los campos se hunden (`--sombra-campo`). Los controles segmentados, las pestañas en píldora y el conmutador de tema comparten carril (`--carril`) e indicador (`--carril-indicador`, `--sombra-carril-indicador`).

Filo de luz (foco de tarjeta, fila seleccionada, elemento activo): pseudo-elemento con `linear-gradient(135deg, var(--acento), transparent 60%)` recortado al borde con `mask-composite`, grosor 1 px. En tarjetas interactivas, además, un degradado radial de `--luz-cursor` sigue al cursor por el canto (solo con ratón y sin movimiento reducido).

Grano: `--grano` es un ruido fino de alfa muy baja que va como fondo de la hoja en el tema oscuro, para que la luz ambiental no haga bandas. En claro no hay grano.

### Tipografía

- **Inter variable** (Fontsource) para todo el texto, con `font-feature-settings: "cv11", "ss03", "tnum"` en cifras y tablas, y eje óptico activado.
- **Geist Mono** para identificadores y códigos.
- Sin mayúsculas decorativas. Solo oraciones con mayúscula inicial.

| Rol | Tamaño / interlínea | Peso | Interletraje |
|---|---|---|---|
| Título de página | 24 / 32 | 640 | -0.024em |
| Título de ventana | 17 / 24 | 620 | -0.014em |
| Título de tarjeta | 14 / 20 | 600 | -0.008em |
| Cifra principal | 36 / 40 | 560 | -0.034em |
| Cifra secundaria | 20 / 26 | 600 | -0.022em |
| Texto | 13 / 20 | 400 | 0 |
| Texto destacado | 13 / 20 | 500 | 0 |
| Etiqueta | 12 / 16 | 500 | 0.002em |
| Etiqueta de columna | 11.5 / 16 | 500 | 0.01em, color `--texto-3` |
| Código | 12.5 / 18 (mono) | 450 | 0 |

Los valores exactos viven en los tokens `--txt-*`; el catálogo los muestra en vivo.

Las unidades y monedas junto a una cifra grande ("USD", "t") van a 13 px en `--texto-3`, alineadas a la línea base de la cifra, nunca del mismo tamaño que ella.

### Forma, espacio y densidad

- Radios: 8 (controles), 12 (elementos dentro de tarjeta), 14 (tarjetas), 18 (ventanas).
- Retícula de 4 px. Separaciones habituales: 4, 8, 12, 16, 24, 32.
- Altura de controles: 32 px (compacto 28). Fila de tabla: 44 px. Encabezado de tabla: 36 px.
- Herramienta densa: sin márgenes de marketing. Ancho de trabajo de 1280 a 1920 px, mínimo 1180.

### Movimiento

En React, con Motion (`motion/react`) y las constantes de `obsidiana/lib/movimiento.ts`; en HTML, con `css/movimiento.css` y `js/obsidiana.js`. Las dos versiones usan los mismos tokens.

Principios:

1. Cada animación responde a una acción y dice qué cambió.
2. Lo que se usa cientos de veces al día (paleta, hover de filas) responde al instante.
3. Las entradas frenan (`--curva`); las salidas son más rápidas (`--t-salida`, 120 ms) y más pequeñas.
4. Nada rebota ni se pasa de su sitio. Únicos bucles: el pulso de algo en curso, los esqueletos y el indicador de carga.
5. Solo `transform`, `opacity`, trazos SVG y, en piezas pequeñas, un desenfoque de hasta 4 px. Nunca propiedades de maquetación ni `transition: all`.
6. Toda la interfaz queda por debajo de 300 ms.

| Uso | Especificación |
|---|---|
| Cambio de vista | La saliente se funde en 70 ms; la entrante sube 8 px con fundido en 150 ms (`--t-vista` 220 ms en total) |
| Indicadores que se deslizan (navegación, pestañas, segmentado, tira) | `--curva-resorte`, 320 ms, sin rebote |
| Ventana y diálogo | Escala 0.98 a 1 con fundido, 260 ms; salen a 0.99 en 120 ms; el fondo se oscurece y desenfoca 6 px |
| Menús y popovers | Escala 0.97 a 1 desde su disparador, 160 ms; salen en 120 ms |
| Entrada de listas | Escalonado de 24 ms por elemento, máximo 8, solo la primera vez |
| Cifras | Rodillo de dígitos, 600 ms al entrar y al cambiar |
| Trazos y rutas | De 0 a 1 en 700–900 ms con una luz que viaja una vez |
| Hover | 120 ms |
| Pulsar | Escala 0.97, 100 ms |
| Foco | El anillo se posa en 160 ms (`--t-foco`) |
| Guardar | El botón pasa de reposo a progreso a confirmado sin cambiar de tamaño |
| Cambio de tema | Fundido cruzado de 260 ms |

Movimiento reducido (`prefers-reduced-motion` o `data-movimiento="reducido"` en `<html>`; en React, `MotionConfig reducedMotion="user"`): se conservan fundidos breves y se quitan desplazamientos, escalas, desenfoques, rodillos y bucles.

## Acento de dos tonos y marcas de cliente

**La llama.** El acento tiene dos tonos: el principal (`--acento`, azul) y un segundo tono de luz (`--acento-2`, cian). Juntos forman un degradado corto que se usa solo donde algo está activo o es la acción principal: el botón primario (`--boton-primario-fondo`), la barra del elemento activo y de la fila seleccionada (`--filo-llama`), el subrayado de la pestaña activa (`--filo-llama-h`) y el filo de luz (`--filo-luz`). `--acento-2` es solo luz: nunca lleva texto encima ni se usa como color de texto.

**Tinta azul marino.** En el tema claro, líneas, lavados y sombras se tiñen de azul marino (`rgba(8, 27, 71, …)`) en lugar de gris neutro, y el texto principal es `#0b1330`. Es lo que evita el aspecto genérico de gris sobre blanco.

**Una marca por cliente.** El sistema es el mismo para todos los clientes; lo que cambia es la marca: el acento, su segundo tono y la luz ambiental (unas veinte variables). Se activa con `data-marca="nombre"` en `<html>`. Sin ese atributo se ve la marca neutra de Obsidiana (azul y cian).

- Las marcas viven en `tokens/tokens.css`, sección «Marcas (clientes)». Hoy existe `promigas` (azul marino `#00205C`, azul `#0b4cc2`, cian `#00B2E3` y una luz verde que recoge su logo).
- Para un cliente nuevo: copia los dos bloques de una marca (tema oscuro y tema claro), cambia el nombre y los valores, y ejecuta `node tokens/generar.mjs`.
- Reglas de una marca: texto blanco sobre `--acento-relleno` y `--acento-relleno-2` con contraste de 4.5 o más; `--acento-texto` con 4.5 o más sobre tarjeta; el bloque del tema claro redefine todo lo que define el del oscuro. Superficies, texto, colores de estado, medidas y movimiento no se tocan.
- Los logos van en `marcas/<cliente>/`. El de Promigas está en SVG en cinco piezas: `promigas-logo` (apilado), `promigas-horizontal` (para barras y cabeceras), `promigas-simbolo` (solo las ondas), `promigas-letras`, y las variantes `-fondo-oscuro` con las letras claras. Las letras son vectoriales; las ondas conservan su sombreado original con contorno vectorial (nítidas hasta unos 1000 px de ancho).

## Armazón

- **Marco y hoja.** La barra lateral y la barra superior forman el marco (`--marco`); el contenido es la hoja (`--lienzo`), con la esquina superior izquierda redondeada y un borde fino. No hay línea entre la barra lateral y la barra superior.
- **Barra lateral** de 232 px, plegable a 64 px con solo iconos y pistas. No es un plano liso: lleva una luz que cae desde la esquina de la marca y se apaga hacia abajo (`--lateral-luz`), y el estado del pie va en una ficha propia (`--lateral-tarjeta`, `--sombra-lateral-tarjeta`). Arriba, la marca. Grupos con etiqueta pequeña. El elemento activo lleva `--lateral-activo` (acento atenuado en oscuro, ficha blanca con sombra en claro), texto principal y una barra luminosa de 2 px a la izquierda; el indicador se desliza entre elementos. Los contadores son píldoras discretas a la derecha y siguen visibles como cifra pequeña con la barra plegada. El pie es para el estado y las acciones del sistema.
- **Barra superior** de 56 px: miga de pan a la izquierda, buscador que abre la paleta de comandos con el atajo Ctrl K visible, acciones globales y conmutador de tema.
- **Paleta de comandos** grande y centrada, con resultados agrupados, navegación por teclado y búsqueda sobre los datos en memoria. Sin término muestra navegación y acciones; con término, los datos van primero.

## Componentes clave

- **Tabla de datos.** Encabezado fijo con fondo propio (`--tabla-cabecera`); etiquetas de columna en `--texto-3`; cifras a la derecha con numerales tabulares; hover de lavado tenue; fila seleccionada con filo de luz a la izquierda; primera columna fija con sombra de borde al desplazar; celdas vacías como «—» en `--texto-3`; pie con paginación y conteo. La flecha de orden aparece solo con orden activo, cursor o foco.
- **Píldora de estado.** Glifo más etiqueta; cada estado tiene una forma distinta (anillo, medio círculo, rombo, círculo lleno, guion), de modo que se distingue sin depender del color.
- **Cifra.** Etiqueta, valor con unidad, línea de contexto y, si aporta, una micrográfica. La moneda va delante y la unidad detrás, pequeñas y atenuadas. Las cifras de dinero se escriben completas con separadores.
- **Ventana de detalle.** Centrada, 920 px, con carril de pestañas a la izquierda, resumen fijo y contenido a la derecha; pie con «Cancelar» y la acción principal; nace de la fila que se pulsó.
- **Filtros.** Botón con contador, popover de dos niveles (categoría y lista con búsqueda y «Seleccionar todo») y fichas de filtros activos con cierre.
- **Estados vacíos.** Una ilustración mínima animada una vez, una línea de texto y una acción.
- **Esqueletos.** Con la forma del contenido real y un brillo que recorre; nunca más anchos que su celda.
- **Avisos.** Abajo a la derecha, con icono de estado y, en operaciones largas, progreso.

## Patrón de pantalla

Todas las pantallas de trabajo siguen el mismo orden vertical, para que se lean como un solo producto:

```
Título                                         [acciones]
línea de contexto (conteo, alcance)
[pestañas]                                     solo si la sección tiene varias vistas
[tira de cifras]
[barra de herramientas única]
[tabla o lista]
```

- **Márgenes.** 32 px a los lados: el título de cada pantalla cae en la misma vertical.
- **Tira de cifras.** Una sola superficie con 4 a 6 cifras en fila separadas por divisores interiores. Si filtra, cada cifra es un botón con `aria-pressed` y un indicador (`--tira-activa` con contorno de acento) que se desliza a la activa. La cifra grande de 36 px queda para el panel.
- **Barra de herramientas única.** Una fila de 32 px: búsqueda (288 a 320 px), botón «Filtros» con contador, fichas activas, un solo «Limpiar» y, a la derecha, periodo, columnas y conteos. Exportar va en la cabecera.
- **Acciones de la cabecera.** Secundarias a la izquierda, exportar como botón secundario o menú, y como mucho una acción primaria a la derecha.
- **Estados.** Cargando: esqueletos. Vacío: estado vacío compacto dentro de la tarjeta de la tabla, con una acción («Limpiar filtros» si hay filtros). Error: estado vacío con texto que dice qué pasó y qué hacer.

## Iconos

Juego propio en `iconos/`: retícula de 24 px, trazo de 1.5 px, extremos y uniones redondeados, relleno al 12 % en formas cerradas, `currentColor`. La mayoría tiene una microanimación con sentido al pasar el cursor por el control que los contiene. Reglas de dibujo y regeneración en `iconos/LEEME.md`.

## Revisión visual

Nadie da por terminada una pantalla sin verla en captura, en ambos temas. Se revisa: alineación a la retícula, ritmo de espacios, jerarquía tipográfica, alineación de cifras, radios y grosores coherentes, uso contenido del acento, contraste, y que no haya nada recortado ni desbordado.
