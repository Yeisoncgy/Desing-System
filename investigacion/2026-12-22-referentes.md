<!-- Investigación previa a la versión 2.0 -->
> **Qué se tomó.** La luz única con dirección, menos cajas, el color desde la marca, una cifra que manda, «reflejo y materia» para lo que propone el asistente, la portada como instrumento, la onda en lote, el «_» con trabajo, el movimiento con presupuesto, los radios concéntricos y la versión para agentes.
>
> **Qué no.** El canto tallado con `corner-shape: bevel` (recuerda a videojuego y Firefox no lo dibuja), Archivo (se eligió Asap Sharp, de la misma casa, por su eje de ancho) y la hoja hueso en el tema claro (se quedó fría).

# Obsidiana a otro nivel: referentes y 12 decisiones

**Conclusión.** Obsidiana se lee como plantilla porque junta cinco señales muy vistas: casi negro con un acento, Inter, tarjetas con borde de 1 px, tira de cifras y barra lateral. No le faltan efectos. Le falta una física propia: una sola luz con dirección, un canto tallado y menos cajas.

*22-dic-2026. «(sin comprobar)» = no pude abrir la fuente. «Cálculo propio» = lo medí yo.*

## 1. Qué hacen los mejores

| Quién | Decisión concreta | Qué tomar |
|---|---|---|
| **Linear** | De 98 variables por tema a 3: base, acento y contraste, [en LCH](https://linear.app/now/how-we-redesigned-the-linear-ui). En marzo de 2026 [atenuó la barra lateral, quitó separadores y achicó iconos](https://linear.app/now/behind-the-latest-design-refresh) | El contraste como perilla del tema |
| **Vercel** | 10 pasos con papel fijo: [3 de fondo, 3 de borde, 2 sólidos, 2 de texto](https://vercel.com/geist/colors.md). Radios [6/12/16](https://vercel.com/geist/materials). [Rechaza brillos, vidrio y una tarjeta por sección](https://vercel.com/design.md) | Cada estado sube un paso |
| **Superhuman** | En Docs [dejó Inter por letra propia, puso el documento por encima de los paneles y quitó el color de marca de lo seleccionado, por ruidoso](https://blog.superhuman.com/docs-new-visual-identity). En oscuro, [5 grises, lo cercano más claro](https://blog.superhuman.com/how-to-design-delightful-dark-themes/) | La hoja manda, el marco se aparta |
| **Shopify** | Admin nuevo desde septiembre: [menos contenedores, actuar sobre el propio objeto, asistente flotante que pasa a panel](https://www.shopify.com/blog/admin-new-look) | Quitar capas |
| **Apple** | [Radio interior = exterior − margen](https://developer.apple.com/videos/play/wwdc2025/356). Vidrio [en controles, no en el contenido](https://developer.apple.com/design/human-interface-guidelines/materials.md). iOS 27 separa con [borde oscuro y brillo especular](https://www.macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27/) | Canto = línea oscura + línea de luz |
| **Carbon** | Filas de [24/32/40/48/64 px](https://carbondesignsystem.com/components/data-table/usage/). Una luz [reservada a lo hecho por IA](https://carbondesignsystem.com/guidelines/carbon-for-ai/) | Que la luz signifique algo |
| **Attio** | Ficha con [nombre, datos y acciones arriba a la izquierda, secciones redimensionables y eventos automáticos plegados](https://attio.com/changelog/2026/record-page-redesign) | La ficha de registro |
| **Mercury** | La gráfica [obedece los filtros de la tabla](https://mercury.com/blog/updated-transactions-page) | Cifras vivas |
| **Ramp** | [Aprobar, rechazar o revisar, en vez de porcentajes de confianza, y siempre con el porqué](https://engineering.ramp.com/post/how-to-build-agents-users-can-trust) | IA en finanzas |
| **Figma** | [Probó paneles flotantes y volvió a los fijos: apretaban el lienzo y frenaban a la gente](https://www.figma.com/blog/our-approach-to-designing-ui3/) | No flotar el marco |
| **Raycast** | [Sin cursor de mano ni realce en casi todo](https://www.raycast.com/blog/a-technical-deep-dive-into-the-new-raycast.md) | Sobriedad nativa |
| **Notion** | [Barra lateral en cuatro pestañas, con secciones que cada quien apaga](https://www.notion.com/releases/2026-03-26) | La navegación también se limpia |
| **Dia** | [Presupuesto de novedad](https://browsercompany.substack.com/p/the-strategy-behind-dias-design): todo conocido salvo el chat | Arriesgar en 3 sitios, no en 30 |
| **Material 3 Expressive** | [46 estudios: lo clave se ve hasta 4 veces más rápido, pero quitar etiquetas empeoró el uso](https://design.google/library/expressive-material-design-google-research) | Énfasis solo en la acción principal |
| **shadcn / Base UI** | Admitió que [sus apps se parecían](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create). [Base UI es la base por defecto](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default) desde julio | Base del kit React |

De Stripe solo hallé [su método de color](https://stripe.com/blog/accessible-color-systems): cinco niveles de distancia bastan para texto pequeño.

## 2. Genérico frente a autor

Un análisis de [1.590 páginas](https://adriankrebs.ch/blog/design-slop) halló cuatro o más tics en el 22 %. Los que hoy tocan a Obsidiana:

- Inter para todo, oscuro permanente con texto gris y fila de cifras (mismo análisis).
- Casi negro con un solo acento, el mismo radio en todo y monoespaciada en etiquetas pequeñas ([guía de Anthropic](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md)).
- Borde fino con sombra ancha, punto que late y **cursor que parpadea** ([Impeccable](https://impeccable.style/slop)). Ojo con el «_».

Vetar no basta: al prohibir una moda [se cae en la siguiente](https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html). Hacen falta anclas propias.

Se siente de autor cuando, mirando la pantalla (criterio propio, salvo enlace):

- Toda sombra sale de la misma luz, [arriba y algo a la izquierda, siempre con la misma proporción](https://www.joshwcomeau.com/css/designing-shadows).
- Los radios anidados son concéntricos, las sombras tienen dos capas y los bordes llevan el tono del fondo ([pautas de Vercel](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/README.md)).
- Si quitas un color, pierdes información.
- Existen los estados feos: parcial, sin permiso, vencido, 4.000 filas.
- Se reconoce tapando el logo.

## 3. El sitio del sistema

Primero valen la pena el 1, el 3 y el 4.

1. **Tema en vivo con pocas entradas.** Radix pide [acento, gris y fondo](https://www.radix-ui.com/colors/custom) y lo enseña en componentes. Realtime Colors añade [contraste por color, plantilla de panel, exportación y enlace para compartir](https://www.realtimecolors.com/docs/how-it-works).
2. **Color por contraste objetivo.** Leonardo [parte de la razón pedida y compara daltonismos](https://leonardocolor.io/).
3. **Explorador de tokens por función:** [muestra, variable, valor y copiar](https://primer.style/product/primitives/color/), como Primer. Exportar en [el formato estándar 2025.10](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/), que Figma y Penpot ya adoptan o están adoptando.
4. **Ficha por componente:** prueba con controles, anatomía, matriz de estados, sí/no, teclado y contraste medido (criterio propio).
5. **Evidencia y madurez.** GOV.UK [enlaza la investigación y marca lo experimental](https://designsystems.surf/articles/11-best-design-system-examples-in-2026).
6. **Versión para agentes.** Vercel y [React Aria](https://react-aria.adobe.com/Button.md) ofrecen páginas en .md; existe el formato [DESIGN.md](https://raw.githubusercontent.com/google-labs-code/design.md/main/docs/spec.md), aún en alfa.

tweakcn y Material Theme Builder: sin comprobar.

## 4. Componentes que faltan, por valor

Los «mediocre» son criterio propio.

1. **Edición en celda.** El lápiz asoma al pasar; [Enter o F2 entra, Escape sale](https://www.w3.org/WAI/ARIA/apg/patterns/grid/). Si editas una columna ordenada la fila no salta: [la columna pierde el orden y queda marca de éxito](https://cloudscape.design/patterns/resource-management/edit/inline-edit/). Mediocre: abrir un modal.
2. **Acciones en lote.** Barra [del mismo alto que la fila](https://carbondesignsystem.com/components/data-table/usage/), para que la tabla no brinque. Separa [«esta página» de «todo lo que coincide», dice cuántas fallaron y por qué, y permite deshacer](https://saasui.design/blog/saas-bulk-actions-ux-patterns). Mediocre: elegir solo lo visible y no avisarlo.
3. **Filtros componibles y vistas guardadas.** [Los operadores solo salen con dos filtros o más](https://cloudscape.design/patterns/general/filter-patterns/). La vista alterada [avisa que está sin guardar y compara antes y después](https://cloudscape.design/patterns/general/filter-patterns/saved-filter-sets/). Mediocre: un embudo que esconde lo aplicado.
4. **Vista dividida.** [Al lado con 5 columnas o menos, abajo con más; si la cierras, sigue cerrada](https://cloudscape.design/patterns/resource-management/view/split-view/). Divisor [con flechas, y Enter para plegar](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/). Mediocre: un panel que tapa la tabla.
5. **Asistente con pasos y aprobación.** [Progreso «2 de 5», plegado al terminar](https://cloudscape.design/gen-ai/patterns/progressive-steps/). [El permiso queda en la conversación con su alcance, el botón riesgoso nunca sale enfocado y, si vence, no se ejecuta nada](https://cloudscape.design/gen-ai/patterns/user-authorized-actions/). Mediocre: actuar y luego avisar.
6. **Comparar versiones.** [Un registro por guardado, «antes → después» en línea con solo lo cambiado resaltado, origen del cambio y restaurar por campo](https://appmaster.io/blog/field-level-change-history-admin-panel). Mediocre: «se editó», sin decir qué.
7. **Rango de fechas.** [Relativo y absoluto en el mismo panel, fechas que se pueden escribir y atajos según el uso real](https://cloudscape.design/components/date-range-picker/index.html.md). En finanzas, añade periodo de comparación.
8. **Kanban.** [Original al 40 %, línea de 2 px, destello de 700 ms al soltar y menú para mover sin arrastrar](https://atlassian.design/components/pragmatic-drag-and-drop/design-guidelines).
9. **Línea de tiempo.** Lo automático, plegado, como Attio.
10. **Árbol.** [Derecha abre, izquierda cierra o sube al padre, y teclear salta al nombre](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/).

Extra para cartera (idea propia): la obsidiana forma una corteza que [engrosa con la raíz del tiempo](https://en.wikipedia.org/wiki/Obsidian_hydration_dating). Una columna «antigüedad» con esa línea neutra lee 30/60/90 días sin semáforo.

## 5. Color y accesibilidad

- **OKLCH, 12 pasos con papel fijo** ([Radix](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)): 1-2 fondos, 3-5 componente, 6-8 bordes, 9-10 sólidos, 11-12 texto (Lc 60 y Lc 90).
- **Cumple WCAG 2 AA y afina con APCA.** WCAG 3 [sigue sin algoritmo y APCA salió del borrador en 2023](https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html). Pero, según el autor de APCA, WCAG 2 [exagera el contraste de los oscuros](https://www.github.com/Myndex/SAPC-APCA/blob/master/documentation/WhyAPCA.md). Metas: Lc 75 en texto corrido, 60 en contenido, 45 en titulares.
- **El azul de marca engaña en oscuro.** #4884BA sobre #05060B da 5,1:1 y pasa WCAG, pero solo Lc 35: no sirve para texto pequeño. Para enlaces, #7FB7EB en oscuro (9,5:1, Lc 61) y #316DA1 sobre #F2F2F0 en claro (4,9:1, Lc 69). Cálculo propio.
- **El tema claro no es el hermano menor.** Con vista normal [suele rendir mejor, y más con letra pequeña](https://www.nngroup.com/articles/dark-mode/). Sigue la preferencia del sistema.
- **Elevación en oscuro:** [superficie más clara al subir](https://atlassian.design/foundations/elevation); la sombra solo refuerza.
- **Estados:** [tres de cuatro pistas: símbolo, forma, color y texto; más de cinco o seis indicadores saturan](https://carbondesignsystem.com/patterns/status-indicator-pattern/).
- **Gráficas:** [secuencia en orden estricto; en oscuro, lo más claro es lo mayor](https://carbondesignsystem.com/data-visualization/color-palettes/). Exige [distancia mínima bajo daltonismo y en luminosidad](https://arxiv.org/abs/2107.02270).
- `contrast-color()` [ya está en los tres motores](https://smashingmagazine.com/2026/05/building-self-correcting-color-systems-contrast-color), pero solo da blanco o negro.

## 6. Movimiento

- **Primero, la respuesta.** Superhuman apunta a [menos de 50 ms](https://blog.superhuman.com/superhuman-is-built-for-speed/).
- **Manda la frecuencia.** [Más de 100 usos al día: nada. Pulsar 100-160 ms, menús 150-250, paneles 200-500, el resto bajo 300](https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md). macOS [no anima la entrada del menú contextual](https://rauno.me/craft/interaction-design).
- **Escala fija.** Carbon: [70/110/150/240/400/700 ms](https://carbondesignsystem.com/elements/motion/overview/).
- **Resortes.** Material separa [posición (0,9) de color y opacidad (1, sin rebote)](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md). Con `linear()`, [un resorte interrumpido gira en seco](https://joshwcomeau.com/animation/linear-timing-function): úsalo solo en lo que no se interrumpe.
- **Ya en los tres motores:** [`@starting-style`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@starting-style), [`sibling-index()`](https://web.dev/blog/web-platform-08-2026), [animación por scroll](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline) y, desde el 8 de diciembre, [transiciones entre páginas](https://developer.mozilla.org/en-US/Firefox/Releases/162).
- **Evitar:** `transition: all`, `ease-in`, rebote, entradas en cada sección, puntos que laten, animar alto o ancho.

## 7. Doce recomendaciones, por impacto visual

1. **Una sola luz, con dirección** *(idea propia)*. **Cambiar:** fijar la fuente arriba a la izquierda, como token. Todo plano elevado lleva un canto de 1 px desigual: claro en los lados que miran a la luz, casi nulo en los opuestos, y una línea oscura por fuera. En el tema claro el peso se invierte: hoja hueso, lo elevado en blanco y manda la sombra del lado opuesto. Es luminancia de un mismo tono, no degradado de color. **Por qué:** el borde gris parejo es lo que más huele a plantilla. **Referente:** Linear [calcula el brillo desde una fuente que se mueve](https://linear.app/blog/linear-liquid-glass); `background-clip: border-area` [ya va en los tres motores](https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/properties/background-clip.json). **Riesgo:** en pantallas 1x puede parecer defecto; prever borde sólido en alto contraste.
2. **Quitar cajas.** **Cambiar:** de tarjetas a una hoja continua, dividida por espacio y cambio de plano; borde solo en lo que se mueve, se elige o flota. **Por qué:** las tarjetas idénticas son un tic conocido. **Referente:** Shopify y [Atlassian, que reserva lo elevado sobre todo a lo movible](https://atlassian.design/foundations/elevation). **Riesgo:** sin cajas se nota todo error de alineación.
3. **Canto tallado** *(idea propia)*. **Cambiar:** un corte recto de 6-8 px en una sola esquina y solo en lo que manda: botón principal, pestaña actual, registro abierto. **Por qué:** la obsidiana [rompe sin plano de clivaje](https://en.wikipedia.org/wiki/Conchoidal_fracture) y deja filo; se reconoce sin logo. **Referente:** `corner-shape: bevel`, donde [borde y sombra siguen el corte](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/corner-shape); Chrome 139 y [Safari 27.3, del 14 de diciembre](https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes.md). Firefox [aún en versión preliminar](https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/properties/corner-shape.json): verá radio normal. **Riesgo:** estética de videojuego; una esquina, y dos o tres piezas por pantalla como mucho.
4. **Voz tipográfica.** **Cambiar:** Inter por Archivo: [peso y anchura variables, cifras tabulares y cero con raya](https://beautifulwebtype.com/archivo), [licencia libre](https://github.com/Omnibus-Type/Archivo). En modo compacto, estrechar al 90 % en vez de achicar. Mono solo para códigos y horas. **Por qué:** Inter es la señal más citada. **Referente:** MDN [cita la letra algo más estrecha para pantallas densas](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Fonts/Variable_fonts). **Riesgo:** evitar Mona Sans por ahora: hay un fallo abierto, [sus cifras tabulares no miden igual desde la 2.0.8](https://github.com/github/mona-sans/issues/136). Plan B: [Instrument Sans](https://github.com/Instrument/instrument-sans).
5. **Color desde la marca.** **Cambiar:** neutros con un toque del azul de #05060B y #4884BA como único acento. **Por qué:** sustituye el azul de botón de todos. **Referente:** los 12 pasos de Radix. **Riesgo:** #F2F2F0 sobre #4884BA da 3,5:1 y no pasa; para botones, #346FA3 llega a 4,7:1 (cálculo propio).
6. **La tira de cifras se vuelve cabecera viva.** **Cambiar:** totales dentro de la tabla, que cambian con el filtro; una cifra dominante, no cuatro iguales. **Por qué:** la fila de cifras es tic conocido y gasta la mejor zona. **Referente:** Mercury. **Riesgo:** gerencia puede echar de menos el resumen; dejarlo como vista guardada.
7. **Reflejo y materia** *(idea propia)*. **Cambiar:** todo valor propuesto por la IA o sin guardar aparece como reflejo bajo el vigente: atenuado y con la luz por abajo. Al aprobar sube, toma plano y la luz pasa arriba. **Por qué:** en finanzas, lo no confirmado no puede parecer confirmado. **Referente:** los [espejos de obsidiana](https://en.wikipedia.org/wiki/Obsidian) y Carbon, que marca la IA y deja volver a su versión. **Riesgo:** dos valores por celda cargan; solo en modo revisión.
8. **La portada es un instrumento.** **Cambiar:** abrir el sitio con una pantalla real de trabajo y tres perillas (luz, contraste, densidad) que mueven toda la documentación. **Por qué:** demuestra el concepto sin explicarlo. **Referente:** Radix y las tres variables de Linear. **Riesgo:** tiempo; empezar solo con esas tres.
9. **Onda de percusión** *(idea propia)*. **Cambiar:** al aplicar algo a muchas filas, un destello sale de la fila tocada hacia fuera: 12 ms por fila, tope de 12 filas, menos de 300 ms en total. **Por qué:** enseña el alcance real de la acción. **Referente:** las [ondas del golpe en la fractura](https://en.wikipedia.org/wiki/Conchoidal_fracture) y `sibling-index()`. **Riesgo:** si se usa en todo, cansa; solo en lote, deshacer y aprobar.
10. **El «_» trabaja.** **Cambiar:** es punto de inserción en la paleta de comandos, marca de dato vacío y avance del asistente. **Por qué:** convierte la marca en función. **Referente:** el presupuesto de novedad de Dia. **Riesgo:** si parpadea en reposo, es tic de IA.
11. **Movimiento con presupuesto.** **Cambiar:** cinco tiempos: 0 con teclado, 120 pulsar, 180 menús, 240 paneles, 320 cambio de página; sin rebote. **Por qué:** calma y rapidez a la vez. **Referente:** Emil Kowalski y Carbon. **Riesgo:** no bloquear nunca la entrada; con movimiento reducido, solo opacidad.
12. **Óptica y densidad.** **Cambiar:** filas de 24/32/40, iconos [de 16](https://attio.com/changelog/2026/changelog-august-25-2026), radios concéntricos, zona de clic de 24 y [`text-box-trim`](https://web.dev/blog/web-platform-08-2026) para centrar texto en botones. **Por qué:** es lo que separa «bien hecho» de «cuidado». **Referente:** Carbon, Attio, Vercel. **Riesgo:** compacto por defecto cansa; recordar la elección de cada persona.

**Si solo se hacen cuatro: 1, 2, 3 y 5.** Cambian el sistema entero sin tocar la lógica.
