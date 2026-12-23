# Guía de Obsidiana 2

El criterio: qué es el estilo, por qué y cómo se arma una pantalla. Los valores exactos están en `tokens/tokens.css`, el código de cada pieza en `PIEZAS.md`, y todo se ve en `index.html`.

## Las tres ideas

### 1. Una sola luz

Hay una luz, arriba y un poco a la izquierda, y toda la interfaz la obedece.

| Qué es | Cómo se ve | Tokens |
|---|---|---|
| Sobresale: botones, tarjetas, menús | El canto de arriba brilla | `--canto`, `--canto-tecla`, `--canto-flotante` |
| Se hunde: campos, carriles, tira | El labio de abajo brilla | `--canto-hundido`, `--sombra-hundido` |
| Una bandeja o un escenario grande | El mismo labio, más callado | `--canto-bandeja` |
| Está cerca del cursor | El canto que mira a la luz se enciende; en lo hundido, la pared de enfrente | `--luz-canto`, `--luz-radio` |

El relieve informa: lo que sobresale se pulsa, lo que se hunde se llena. Una pieza nueva elige uno de los dos y usa sus tokens; nunca un borde gris parejo. Al pulsar una tecla, la luz pasa a su labio de abajo: se hundió.

La luz del cursor es una lámpara que viaja con él y dibuja encima los cantos de lo que tiene cerca. Las piezas no se tocan, así que cuesta lo mismo con diez tarjetas que con doscientas. No hay que hacer nada para que una pieza la reciba.

Tres planos en toda pantalla: el **marco** (`--marco`), con la barra lateral y la superior; la **hoja** (`--lienzo`), una losa suelta donde se trabaja; y las **tarjetas** (`--sup-1`) sobre ella. Encima solo flota lo que se abre: menús (`--sup-3`) y ventanas (`--sup-ventana`).

El tema claro no es el oscuro al revés. Es acero claro con tarjetas blancas, frío, nunca crema, y ahí manda la sombra.

### 2. El cursor

El guion bajo del logo es la única señal del sistema. Marca:

- dónde estás: la sección abierta, la página actual, el día de hoy;
- qué está vivo: algo en curso, un proceso, el asistente escribiendo.

Solo parpadea lo que está pasando en ese momento (`data-vivo`). En reposo está quieto.

### 3. Todo nace de algo

Nada aparece de la nada. La ventana crece desde el botón y vuelve a él. El menú sale del punto donde se hizo clic. Un trabajo largo se desprende del botón y viaja abajo, donde sigue mientras se hace otra cosa. Al aplicar algo a muchas filas, el cambio sale de la fila tocada y recorre las demás.

Lo mismo visto de otra forma no se cambia por otra cosa: se convierte. La ficha del tablero se vuelve su barra del cronograma, la barra de una gráfica se vuelve el filtro que abre, la ventana de «Nuevo pedido» se vuelve la fila creada.

De ahí sale también **reflejo y materia**: lo que propone el asistente se ve hundido, como un reflejo, y solo sube al aprobarlo. Nada propuesto parece confirmado.

## Lo que nunca se hace

- Letras serif, cursivas o mayúsculas de adorno.
- Emojis, brillos de color, vidrio. El único desenfoque es el de lo que queda detrás de una ventana.
- Rebotes y movimiento en bucle. Se mueve lo que está en curso o cargando.
- Lemas, saludos y texto de relleno. Esto es para trabajar.
- Un color, una medida o un tiempo escritos a mano.
- Tarjetas dentro de tarjetas, y una caja por cada dato.

`node herramientas/revisar.mjs <carpeta>` encuentra la mayoría. Una excepción se deja escrita con su motivo: `/* obsidiana-permitir: motivo */`.

## Color

**Una marca es un color.** `--marca` da el tono; cada tema trae sus luminosidades fijas (`--lum-*`) y de ahí salen el acento, los botones, la luz, el foco y la selección. Como la luminosidad no cambia, el texto se lee con cualquier marca: `tokens/generar.mjs` lo mide en 360 tonos, seis intensidades y los dos temas, y falla si alguno baja de 4,5 a 1.

```css
[data-marca="cliente"] {
  --marca: #4884ba;
  /* opcional: el tinte del negro y de los grises */
  --neutro-h: 264;
  --neutro-c: 0.014;
}
```

`data-marca` y `data-theme` funcionan en `<html>` o en cualquier contenedor. Basta uno: los tonos del acento se calculan en el elemento que lleva `data-marca` o `data-theme`. Un `--marca` suelto en otra parte no cambia el botón. `Obsidiana.tema.barrer(() => …)` cambia la marca de toda la página detrás de la misma luz que cambia el tema. Cada logo vive en `marcas/<cliente>/` y se usa tal como lo entregó el cliente, en su versión para fondo oscuro o claro.

Una marca casi gris (croma menor de 0,02) da un acento gris. Si el cliente es gris pero quiere que se note algo de color, sube un poco la intensidad: `#858e9b`.

| Para | Token |
|---|---|
| Texto principal, secundario, tenue | `--texto-1`, `--texto-2`, `--texto-3` |
| Adornos que no se leen | `--texto-4` |
| Enlace o texto con acento | `--acento-texto` |
| Relleno con texto blanco encima | `--acento-relleno` |
| Divisor, borde de flotante | `--linea`, `--linea-fuerte` |
| Pasar el cursor | `--lavado`, `--lavado-2` |

**Estados.** Son tres minerales con la misma luz, `--ambar` (pendiente), `--verde` (hecho) y `--rojo` (vencido o peligroso); lo que va andando lleva el color de la marca (`--acento`) y lo anulado, `--gris-estado`. Cada uno trae `-texto`, `--fondo-*` y `--contorno-*`. `--vivo`, turquesa, no es de ningún estado: es un tono más para insignias, avisos y avances. El estado se distingue por su forma antes que por su color:

| Estado | Forma |
|---|---|
| `pendiente` | Anillo |
| `en-proceso` | Medio círculo |
| `en-curso` | El cursor |
| `completado` | Círculo con visto |
| `vencido` | Rombo |
| `anulado` | Anillo tachado |

En una tabla el estado va sin caja: cincuenta cajas de color son ruido.

## Letra

**Asap Sharp**, una sola familia variable. El ancho hace el trabajo de una segunda letra: el texto va al 100 %, los títulos al 88 %, y las cifras y la portada al 82 %. **JetBrains Mono** solo para códigos y referencias.

- Las clases `ob-t-*` traen cada papel completo. No se combinan tamaño y peso a mano.
- Todos los pesos miden lo mismo: pasar una palabra de 430 a 640 no corre lo de al lado. Lo elegido se marca con peso, sin reservarle sitio.
- Las cifras de una columna van alineadas a la derecha, con la unidad en el título. Las grandes llevan la unidad pequeña al lado.
- Un número en columna lleva `font-feature-settings: var(--rasgos-cifras)`; uno suelto, `ob-t-cifra`; uno dentro de un código, `ob-codigo`.
- Los negativos usan «−», no un guion. Un dato que falta es «—».
- Los números van en `es-CO`: punto para los miles, coma para los decimales.

## Medidas

- Espacio de 4 en 4: `--esp-1` (4) a `--esp-20` (80).
- Esquinas que encajan: el radio de adentro es el de afuera menos el espacio que las separa (12 − 4 = 8). Controles 7, dentro de tarjeta 8, tarjetas 12, hoja y ventanas 16.
- Controles de 34 px, 28 los pequeños y 40 los grandes. Filas de 46.
- Tres densidades con `data-densidad`: compacta para trabajar todo el día, normal, y amplia para mostrar en una reunión.
- En pantallas táctiles crece solo: controles de 40 y filas de 50.

## Movimiento

Todo lo que se mueve lo hace de una de estas siete formas. La página **Movimiento** las encadena en una sola escena.

| Forma | Qué dice | Con qué |
|---|---|---|
| Nacer | De dónde salió: la ventana crece desde su botón o su fila | `data-ob-abrir`, `Obsidiana.movimiento.nacer(pieza, origen)` |
| Por el guion | Que cambió de estado: se aplasta hasta ser el `_` y de ahí sale el otro | `Obsidiana.estado(el, estado, texto)` |
| En onda | Que lo mismo le pasó a varios, uno tras otro | `Obsidiana.tabla.onda(marco, filas, alPasar)` |
| Rodar | Cuánto cambió una cifra | `Obsidiana.cifra(el, valor)` |
| Deslizarse | A dónde se fue lo elegido, o en qué orden quedó | Los segmentados y pestañas solos; `Obsidiana.movimiento.deslizar(elementos, cambio)` |
| Mudarse | Que es lo mismo, visto de otra manera: cada pieza se pliega hasta ser un guion, corre y se abre en su forma nueva | `Obsidiana.movimiento.mudar(desde, hacia, cambio)` |
| Desprenderse | Que un botón puso algo a trabajar | `Obsidiana.proceso({ desde: boton })` |

| Para | Tiempo | Curva |
|---|---|---|
| Pasar el cursor, pulsar | `--t-hover`, `--t-pulsar` | `--curva-suave` |
| Menú | `--t-menu` | `--curva` |
| Deslizar una marca hasta lo elegido | `--t-resorte` | `--curva-resorte` |
| Ventana, cambio de forma | `--t-ventana`, `--t-morfo` | `--curva-morfo` |
| Salir, siempre más rápido que entrar | `--t-salida` | `--curva-suave` |

- Lo que se usa cien veces al día no se anima: paleta, filas, teclado.
- Se animan `transform`, `opacity` y `clip-path`. Solo la marca que se desliza y lo que se despliega cambian de tamaño. Nunca `all`.
- Todo se puede interrumpir: si alguien cierra a mitad de camino, la pieza se devuelve desde donde se ve. Por eso lo que entra y sale son transiciones, no fotogramas.
- Una demostración corre una vez, cuando se ve casi entera, y si deja de verse se va directo al final.
- Una maqueta inclinada va sin perspectiva, con `matrix()` y `translate()` planos: quieta se pinta con la página, nítida a cualquier escala y sin gastar capas. `will-change`, solo mientras se mueve.
- En un SVG que cambia en cada cuadro, `points` en vez de `d` y `<marker>` para la punta: no recalculan el estilo. Y lo que se mueve no lleva hijos con `border-radius: inherit`, que sí.
- Al desplazar la página debajo del cursor también llega un `pointermove`, pero de 0 px (`movementX` y `movementY`). No es una mano.
- Con movimiento reducido, del sistema o con `data-movimiento="reducido"`, quedan los fundidos cortos y desaparece todo desplazamiento. `data-movimiento="pleno"` le gana a la preferencia del equipo: sirve para un botón «Ver las animaciones», porque Windows las apaga todas con un solo interruptor.

## Que fluya en cualquier equipo

Un portátil de oficina con Windows tiene que sentirse igual que un Mac. Las reglas que lo hacen posible:

- Lo que se mueve solo cambia `transform` y `opacity`. Nada de sombras, desenfoques, máscaras ni variables heredadas en cada cuadro.
- **Lo que se desplaza va macizo.** Una caja con `overflow` lleva `background-color: var(--ob-superficie)`, el color donde está apoyada. En una pantalla de densidad normal, Chrome y Edge en Windows repintan toda la caja en cada cuadro si algo se ve a través. En un Mac no se nota, y por eso se olvida. Por lo mismo no se usa `scrollbar-gutter`: para que el ancho no brinque, `overflow-y: scroll`.
- Una animación de entrada va con `backwards`. Con `both` se queda puesta y deja una capa de más para siempre.
- En reposo no corre nada. Los únicos bucles son el cursor y la carga.
- Los suavizados se calculan con el tiempo, no por cuadro: una pantalla de 144 Hz no puede ir más rápido.
- Lo que queda detrás de una ventana se desenfoca a sí mismo (`filter`), y nunca con `backdrop-filter` en el velo: lo de atrás está quieto y se calcula una vez; el velo volvía a desenfocar la pantalla con cada letra que se escribe.
- **Todo cae en píxeles enteros.** En Windows lo normal es 125 o 150 %, y media fila de píxeles apaga un canto de luz. Lo que se centra va con márgenes y no con `translate: -50%`. Las divisiones se dibujan con borde y no con un fondo de 1 px. Lo que se coloca por código se redondea con `Obsidiana.utilidades.pixel(v)`.
- Abrir una ventana es lo único caro. El guion mide las primeras que se abren y, si el equipo no alcanza, le quita el desenfoque y lo pone más denso (`data-efectos="ligeros"`). Las animaciones quedan todas. `Obsidiana.efectos.fijar("plenos" | "ligeros" | "auto")` lo decide a mano.

La página **Fluidez** del catálogo mide el computador donde se abre: nueve escenas en unos 15 segundos, y un informe para copiar. Un cambio que toque animaciones se mide antes y después, seguido, porque un equipo ocupado también pierde cuadros:

```bash
NAVEGADOR=/ruta/a/chrome node herramientas/fluidez.mjs --json > antes.json
NAVEGADOR=/ruta/a/chrome node herramientas/fluidez.mjs --contra antes.json
```

Corre con el procesador a la cuarta parte, que se parece a un portátil sencillo; `--freno 1` lo suelta. `Obsidiana.movimiento.medir(() => …)` mide un gesto suelto.

## Una pantalla

Siempre en el mismo orden:

```
Título                                              [acciones]
contexto: cuántos, de cuándo
[tira de cifras: filtra al tocarla]
[búsqueda] [filtros] [fichas]            [conteo] [densidad]
[tabla, tablero o cronograma]
```

- Una acción principal por pantalla, a la derecha.
- Una pantalla de tabla llena la ventana: `<div class="ob-pagina ob-pagina--llena">` con la tabla de última en su `ob-pila`. Se desplaza la tabla y no la hoja, con la cabecera y los totales siempre a la vista. En un portátil el título, la tira y las filas se compactan solos, y a media pantalla la búsqueda baja un renglón.
- La tira solo aparece si sus cifras filtran o cambian una decisión. En un panel manda una cifra, no cuatro iguales.
- Lo que se elige trae su barra de acciones abajo. No hay botones repetidos en cada fila.
- Un objeto completo se abre en una ventana de 920 px con secciones a la izquierda. Una tarea corta, en un diálogo de 480. Consultar algo de al lado, en un cajón.
- Antes de algo sin vuelta atrás se pregunta, diciendo qué pasa y a quién afecta. El foco nunca cae en el botón rojo. Lo que sí tiene vuelta atrás se hace de una vez y ofrece «Deshacer».

**Cada estado existe.** Cargando: esqueletos con la forma de lo que viene. Vacío: un dibujo, una línea y una acción. Sin resultados: qué quitar. Error: qué pasó y cómo seguir. Sin permiso: a quién pedirlo.

## Elegir la pieza

| Si hay que… | Usa |
|---|---|
| Elegir entre 2 a 4 opciones a la vista | Segmentado |
| Elegir entre más de 4 | Selector; con más de 8, `data-ob-selector="buscar"` |
| Elegir varias de una lista | Selector con `multiple` |
| Encender algo que aplica al instante | Interruptor |
| Marcar algo que se guarda con el formulario | Casilla |
| Explicar un icono | Pista |
| Contar que algo terminó | Aviso |
| Seguir un trabajo de más de un segundo | Proceso |
| Mostrar un problema de esta pantalla | Aviso en línea |
| Comparar cantidades | Barras; con nombres largos, horizontales |
| Ver un cambio en el tiempo | Líneas |
| Ver avance contra una meta | Barra de meta |
| Ver cuándo se junta el trabajo | Mapa de calor |

**Cifras.** En un grupo manda una: `data-principal` la pone a 56 px con su línea al lado, y las demás van a 28 sobre la misma base. `data-recordar="clave"` la hace rodar desde la última que la persona vio y suma «−3 desde ayer»; `data-bueno="sube|baja"` dice hacia dónde es buena noticia. Lleva los decimales que trae escritos; `data-decimales="2"` los fija.

**Gráficas.** Una sola serie usa el color de la marca. Con varias, seis colores en orden fijo que no cambian al filtrar, y un estado lleva siempre el suyo. Lleno es lo que ya pasó; hueco, lo que falta. Leyenda desde dos series, nunca dos ejes, y toda gráfica tiene su tabla: `<button data-ob-ver-tabla="id">` acuesta cada barra en su fila.

| En la gráfica | Qué hace |
|---|---|
| `data-serie`, `data-series`, o `serie` en los datos | Del 1 al 6; `neutra`, que es gris; o un estado: `completado`, `en-curso`, `en-proceso`, `pendiente`, `vencido`, `anulado` |
| `previstos` en cada serie, o `data-previstos` | Cuánto de cada valor falta por pasar; su nombre, en `data-previsto-nombre` |
| `data-hoy="7"`, `data-resaltar="3"` o `"4-8"` | Pone el guion en una categoría; enciende una o un tramo y apaga el resto |
| `data-prefijo="USD"`, `data-unidad="u"` | Acompañan a cada valor en la pista, en la tabla y en el centro del anillo |
| `data-eje="Semana"`, `data-margen="34"` | Nombra el eje en la pista y en la tabla; fija el margen para que dos gráficas compartan vertical |
| `data-leyenda="id"`, `data-sin-datos="…"` | Lleva la leyenda a otro sitio; dice algo cuando no hay nada |
| `min`, `max` en los datos de barras o líneas | Fijan la escala, para comparar una gráfica con otra |
| `data-ob-lleva="vista"`, `data-lleva-texto` | Tocar un dato abre esa vista |

Tocar un dato, con clic o con las flechas y Enter, emite `ob:dato` con `{ i, etiqueta, serie, valor, elemento }`.

**Tablas.** Ningún dato se recorta: la columna se ensancha o la tabla se desliza con la primera columna fija. Se edita en la propia celda. Los totales van en un `<tfoot>`, cada uno debajo de su columna, y siguen a lo elegido. En una pantalla de tabla la búsqueda y «Filtros» suben junto a las acciones: así caben más filas.

**Asistente.** Dice qué va a hacer y sobre qué antes de hacerlo. Lo propuesto es un botón hundido al lado del valor de hoy: tocarlo lo deja por fuera y la cuenta de «Aprobar» rueda. «Rechazar» y «Aprobar» van a la vista, el foco nunca cae en «Aprobar» y lo respondido queda en una línea con «Deshacer». Cada afirmación cita su prueba, y la cita es un nombre o un dato, no una frase. Mientras trabaja, «Enviar» dice «Detener».

## Comportamiento

El HTML declara y el guion hace. Lo que se agrega después al documento arranca solo.

```html
<button data-ob-abrir="detalle">Abrir</button>
<div class="ob-ventana" id="detalle" hidden>…</div>
```

| Desde JavaScript | Hace |
|---|---|
| `Obsidiana.aviso({ titulo, tono, accion: { texto, hacer } })` | Avisa abajo a la derecha. Si la acción dice «Deshacer», Ctrl Z también la hace. `listo`, `error` y la campana la reciben igual |
| `Obsidiana.aviso.promesa(promesa, { cargando, exito, error })` | El aviso sigue a la promesa |
| `Obsidiana.proceso({ titulo, desde, pasos })` | Devuelve `avanzar`, `valor`, `listo`, `error` y `cerrar` |
| `await Obsidiana.confirmar({ titulo, descripcion, textoConfirmar, peligro })` | Pregunta y responde sí o no |
| `Obsidiana.boton.guardar(boton, promesa)` | Trabajando, listo y reposo sin cambiar de tamaño |
| `if (!Obsidiana.campo.revisar(forma)) return;` | Antes de enviar: enseña lo que falta y lleva el foco al primero |
| `Obsidiana.campo.error(campo, "Ese número ya existe")` | Un error que solo sabe tu código. Sin texto, se quita |
| `Obsidiana.modal.abrir(id)`, `.cerrar(id)` | Ventana, diálogo o cajón |
| `Obsidiana.modal.cerrar(id, { hacia: fila })` | La ventana se convierte en lo que creó |
| `Obsidiana.bandeja.dejar({ titulo, accion: { texto, hacer } })` | Guarda algo en la campana |
| `Obsidiana.estado(el, "completado", "Completado")` | El estado cambia pasando por el guion |
| `Obsidiana.paleta.registrar({ titulo, elementos })` | Suma resultados a Ctrl K |
| `Obsidiana.tabla.filtrar(marco, pasa, { quieta })`, `.poner(marco, filas)` | Deja ver las que pasan, o cambia las filas. Las que siguen viajan a su sitio. `quieta`, mientras se escribe |
| `Obsidiana.tabla.recibir(marco, fila, { desde })` | Lo nuevo cae arriba; la ventana o el botón de `desde` se convierte en la fila |
| `Obsidiana.tabla.llegaron(marco, 3, alMostrar)` | Filas de otra persona: esperan en un botón para no mover lo que se lee |
| `Obsidiana.tabla.elegidas(marco)`, `.soltar(marco)`, `.onda(marco, filas, alPasar)`, `.actualizar(marco)` | Leer lo elegido, soltarlo, aplicar en onda, avisar que cambiaste filas o cifras |
| `Obsidiana.filtros.poner(filtros, "cliente", "Altamira", { desde: celda })`, `.limpiar(filtros)` | El dato tocado viaja y se vuelve la ficha. Con `menos: true`, todos menos ese |
| `Obsidiana.graficas.barras(el, datos)`; también `lineas`, `anillo`, `calor`, `meta`, `sparkline` | Dibuja, o lleva los datos nuevos a su sitio |
| `Obsidiana.cronograma(el, { desde, hasta, hoy, festivos, nombreLimite, filas })` | Dibuja el cronograma; al repintar se queda donde la persona lo dejó |
| `Obsidiana.cronograma.fechar(el, i, { desde, hasta })` | Corre una barra sin volver a dibujar |
| `Obsidiana.cronograma.recibir(el, datos, { id, desde })` | Una fila nueva nace de `desde` y las demás le abren campo |
| `Obsidiana.tablero.mover(tablero, id, columna, puesto)` | Lleva una ficha por código. Con `{ callado: true }` no avisa con `ob:mover` |
| `Obsidiana.tablero.recibir(tablero, ficha, { columna, puesto, desde })` | Una ficha nueva nace de `desde` y cae en su columna |
| `await Obsidiana.asistente.escribir(turno, texto, { senal })` | Escribe a la vista un texto, una lista de trozos o lo que va llegando de un modelo. Un trozo es texto o `{ texto, cita: "#fila" }`. Da `false` si lo detuvieron |
| `Obsidiana.asistente.trabajar(turno, ["Leer", "Comparar"])` | Los pasos, uno a la vez: `avanzar("24 meses")` y `listo()`, que los pliega en «Hizo 2 pasos en 3 s» |
| `Obsidiana.asistente.mientras(conversacion, async (senal) => …)`, `.detener(conversacion)` | El botón dice «Detener» hasta que termine. `senal` sirve tal cual en `fetch` |
| `Obsidiana.asistente.proponer(valores, { retraso })` | La entrada de lo propuesto: se tacha lo de hoy y lo nuevo se hunde a su lado |
| `Obsidiana.graficas.senalar(grafica, i)` | Marca un punto como si el cursor estuviera encima. Con `null`, lo suelta |
| `Obsidiana.graficas.tabla(grafica)` | La acuesta en su tabla o la levanta. Las dos veces avisa con `ob:tabla` y `{ abierta }` |
| `Obsidiana.cifra(el, valor)` | La cifra rueda hasta el valor nuevo. Con `{ quieta: true }` no rueda al estrenarse |
| `Obsidiana.movimiento.nacer(pieza, origen)`, `.volver(pieza, destino)` | Una pieza tuya sale de otra, y se recoge en ella |
| `Obsidiana.movimiento.deslizar(elementos, cambio)` | Lo que `cambio` mueve de sitio se desliza hasta él |
| `await Obsidiana.movimiento.mudar(desde, hacia, cambio)` | Lo que tiene el mismo `data-id` en las dos vistas se convierte en lo otro |
| `Obsidiana.movimiento.llegar(pieza, boton)` | Una pieza recién puesta sale del botón que la creó |
| `Obsidiana.movimiento.viajar(de, a, { cara })` | Una cara lisa va de un rectángulo a otro |
| `Obsidiana.paleta.buscar(titulo, termino)` | La búsqueda que perdona letras, para una lista propia: `{ puntos, html }` o `null` |
| `Obsidiana.tema.fijar("claro")` | Cambia y recuerda el tema |
| `Obsidiana.registrar(selector, fn)` | Arranca tus propias piezas igual que las del sistema |

Todo lo que pasa se escucha en el documento:

```js
document.addEventListener("ob:editar", (e) => {
  const { id, columna, valor, numero, esperar } = e.detail; // en una celda de número: «9.100» y 9100
  esperar(guardar(id, columna, numero ?? valor)); // una promesa: la celda cuenta el resto
});
```

La celda dice si está subiendo, si quedó guardada o si falló, con «Reintentar». Sin red, el valor se queda y sube al volver; `ob:por-subir` dice cuántos faltan. Cambia tus datos cuando la promesa se cumpla, no antes.

`ob:cambio`, `ob:editar`, `ob:por-subir`, `ob:eleccion`, `ob:orden`, `ob:filtros`, `ob:pagina`, `ob:mover`, `ob:menu`, `ob:dato`, `ob:abrir`, `ob:permiso`, `ob:propuesta`, `ob:cita`, `ob:enviar`, `ob:tema`, `ob:vista`. De una sola pieza: `ob:seleccion` (menú), `ob:elegir` (árbol), `ob:archivos` (con los archivos en `detail.archivos`), `ob:completo` (código de verificación) y `ob:cerrar` (ventana).

**En una tabla**

- `data-editable="numero|texto|lista|estado"` en una celda la vuelve editable; `data-opciones` da la lista. En una de número se puede escribir `1200+300`; en un campo, con `data-ob-cuentas`.
- `data-suma="USD"` en un `<th>` y `<td data-total>` en el `<tfoot>` ponen la suma de lo que se ve o de lo elegido. `data-no-suma` deja una fila por fuera de la cuenta. Con páginas, el total de todas va en `data-suma-total`. Si hay casillas, la primera celda del `<tfoot>` también lleva `data-elegir`.
- La barra de lote se completa sola: cuenta, «Elegir los N que coinciden» y el botón de soltar. Ctrl C copia las filas elegidas como tabla para Excel.
- `<div role="group" data-ob-filtrar="filtros"></div>` en el menú contextual se llena solo: «Solo Altamira» y «Todos menos Altamira». El `data-id` de la columna tiene que ser el `data-categoria` del filtro.
- Las fichas de filtro pueden ir en un renglón del encabezado: `<tr class="ob-tabla__filtros" hidden>`.
- Con más de 200 filas solo están en el documento las que se ven: pide filas del mismo alto y cámbialas con `filtrar`, `poner` y `recibir`. El Ctrl F del navegador solo encuentra las que están puestas.
- `--aire-celda` (12 px) baja lo que separa las columnas cuando son muchas.

**En un tablero, un cronograma o un árbol**

- En `mudar`, `cambio` esconde una vista y muestra la otra en el mismo momento, sin esperar nada. `data-con="id"` en un nombre hace que entre con su pieza, y `--ob-viaje` dice de qué color viaja.
- `data-apagada` en una ficha, o en el nombre y la fila de un cronograma, la deja tenue en su sitio: filtra sin mover nada.
- `data-tope="3"` en una columna pone un guion por puesto y avisa en ámbar si sobra una ficha. No impide soltarla.
- `--ob-avance` (0 a 1) y `--ob-tono` en una ficha pintan en su borde de abajo lo que va hecho.
- Para sumar acciones al menú de una ficha: `tablero.addEventListener("ob:menu", (e) => e.detail.acciones.push({ texto, icono, atajo, hacer }))`. El `icono` es un nombre del juego o un SVG.
- Una ficha nueva, o el nombre de una fila, se escribe en su sitio con un `<input type="text">` adentro.
- En el cronograma, `tono` es una serie (1 a 6, `"neutra"`) o un estado (`"completado"`, `"en-curso"`, `"vencido"`…). `limite` es la fecha que no se puede pasar y `nombreLimite`, cómo se llama ahí.
- `ob-arbol--bandeja` hunde el árbol. `ob-division--cajas` es para dos paneles que ya son cajas: sin hilo entre ellos. Si cambias `aria-selected` por código, llama a `Obsidiana.arbol.actualizar(arbol)`.

**En un asistente**

- `<button class="ob-propuesta" data-id="plazo"><s>45 días</s><ins>60 días</ins></button>` se puede sacar del lote. En un `<span>` va con los demás.
- `data-ob-propuestas="#tabla"` en `.ob-permiso`, cuando los valores están en otra parte. Al responder, la petición se pliega en su última línea.
- Al volver a abrir una conversación guardada, `data-respondida="aprobado"` (o `"rechazado"`), `data-cuando="ayer, 16:05"` y `data-fuera="cupo"` en `.ob-permiso` la dejan como quedó.
- `ob:permiso` lleva `{ aprobado, aprobadas, fuera, devolver }` con los `data-id`. Al deshacer, `aprobado` es `null`. `ob:propuesta` avisa cada vez que se saca o se incluye un dato.
- `<a class="ob-cita" href="#fila-nordika" data-ob-cita>Nordika</a>` y su prueba se encienden juntas. En lo que no es un enlace, `data-ob-cita="#pagos"`. Emite `ob:cita` con `{ destino, encendida }`.
- `ob:enviar` lleva `{ texto, mientras }`: lo que corra dentro de `mientras` se puede detener.
- `data-ob-hilo` sigue lo último que llega y no mueve a quien subió a leer. Deja en su padre `--ob-barra`, el ancho de su barra, para alinear lo que va debajo.

**En todo lo demás**

- `data-lleno` en un tablero o en una conversación los estira hasta el pie de la pantalla. Con `data-ob-hilo`, la conversación sigue lo último que llega.
- `data-ob-secciones` en una barra de secciones mueve el guion mientras se lee la página.
- `preventDefault()` en `ob:mover` devuelve la ficha a su sitio; en `ob:enviar`, deja el texto sin borrar.
- `data-ob-atajo="N"` en un botón: la tecla lo pulsa y sale sola en su pista, en el menú y en la paleta. Al dejar Ctrl pulsado, cada control enseña la suya; con «?» sale la lista. En un campo, `data-ob-atajo="/"` lleva el foco. Con Ctrl quedan pocas libres: casi todas son del navegador.
- `data-ob-bandeja` en un botón lo vuelve la campana: el proceso que termina y el aviso con algo por hacer vuelan hasta ella y quedan con su acción. Ctrl Z deshace lo último que ofreció «Deshacer», aunque su aviso ya no esté.
- Ctrl P da un documento: sin barras ni botones, en claro y con el encabezado de la tabla en cada hoja. `ob:imprimir` avisa antes, para poner todas las filas; `ob:impreso`, después.
- Atrás, el botón del ratón o Alt ←, cierra primero la ventana que esté abierta. La página no cambia por debajo.
- `data-ob-vistas="Mi herramienta"` pone el título de la pestaña del navegador: «Pedidos · Mi herramienta».
- En un selector, `data-meta` en una opción es el dato de la derecha y `data-marcador-busqueda`, el texto de la búsqueda.
- El error sale al dejar el campo y se va en cuanto se corrige; nunca mientras la persona escribe. La regla la pone el HTML (`required`, `type`, `min`, `pattern`), `data-error` dice cómo arreglarlo y el `<form>` lleva `novalidate`. Las fechas y las cuentas ya traen el suyo. Un botón apagado dice al lado qué falta.
- Para una lámina quieta, `<span class="ob-selector__disparador">Altamira</span>` se ve como un campo.
- `data-ob-sin-luz` deja un contenedor fuera de la luz que sigue al cursor; `data-ob-tapa` en una pieza dice que está encima de las otras y les quita la luz.
- `window.Obsidiana = { config: { paleta: false, hoy: "2026-12-22" } }`, en un `<script>` antes del de `dist/`: lo primero libera Ctrl K; con lo segundo, los calendarios y cronogramas marcan ese día y no el del equipo.

## Accesibilidad

- Todo se hace también con el teclado, y el foco siempre se ve.
- Al cerrar algo, el foco vuelve a donde estaba.
- Contraste de 4,5 a 1 en texto y de 3 a 1 en casillas, interruptores y gráficas.
- El estado se dice con forma y palabra, no solo con color.
- Los cambios importantes se anuncian por voz.

## Antes de dar una pantalla por terminada

1. Verla en oscuro y en claro, a 1440 de ancho, en un portátil con Windows (1366 × 650, con la barra de desplazamiento a la vista) y en un celular.
2. Recorrerla sin ratón, y luego pasar el cursor por encima de todo: una foto quieta no enseña eso.
3. Probarla vacía, cargando, con error y con miles de filas.
4. Cambiar de idea a mitad de cada animación: abrir y cerrar rápido, ordenar dos veces seguidas. Nada salta.
5. Imprimirla: tienen que salir todas las filas, el encabezado en cada hoja y lo que está filtrado.
6. Taparle el logo: tiene que seguir siendo reconocible.
7. `node herramientas/revisar.mjs <carpeta>` sin avisos.

## Si agregas una página al catálogo

- Cada página abre demostrando lo que dice su primera línea, y eso se ve sin desplazar a 1366 × 650.
- `<muestra ancha>` ocupa todo el ancho y `media`, media página. La pieza llena su caja: si queda sola en un hueco, le falta contexto.
- La escena la arma el guion desde el mismo HTML que se copia. Lo que solo existe para el catálogo lleva `cat-` y no sale en el código.
- Lo que corre solo al entrar corre una vez, cuando ya se ve, y se detiene si alguien toca la pieza. Con movimiento reducido, sale terminado.
- Lo que queda abajo se arma al acercarse, y `content-visibility: auto` con su alto en `contain-intrinsic-height` evita dibujarlo de lejos.
- Los guiones de `catalogo/guion/` comparten una sola función: dos piezas con el mismo nombre se pisan sin avisar.
