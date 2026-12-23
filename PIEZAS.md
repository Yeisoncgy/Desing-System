<!-- Generado por herramientas/empaquetar.mjs desde catalogo/vistas/. No editar aquí. -->
# Piezas de Obsidiana

El código de cada muestra del catálogo, listo para copiar. Es largo: busca la pieza por su título (`## Tablas`, `### Buscar y filtrar`) y lee solo esa parte. La barra lateral, la barra de lote y el armazón de una pantalla están en `plantillas/herramienta.html`. Cómo se ven, en `index.html`.

- Instalar: Empieza por la plantilla, En una página, Con comportamiento, En React, Revisar lo hecho, Con un agente, Dónde funciona
- Color: Los planos, El texto, El acento, Los estados, Las gráficas
- Letra: La escala, Los números
- Medidas: Esquinas, Espacio y orden, Altura, Densidad
- Iconos: Dibujos, Cómo se escriben
- Movimiento: Cómo se hace cada una, Nacer, Pasar por el guion, Pasar en onda, Mudarse, Rodar, Deslizarse, Desprenderse, Y lo que cambia de sitio, Curvas y tiempos
- Fluidez: Mide lo tuyo
- Botones: Variantes y estados, Tamaños, Con icono y en grupo, Mientras trabaja, Apagado, Con su tecla
- Campos: Formulario, Estados, Búsqueda y acción, Número, Código de verificación, Etiquetas, Archivo, Compactos
- Elegir: Según cuántas son, Varias a la vez, Con iconos, Casillas y radios, Opciones con explicación, Interruptor, Deslizador
- Fechas: Una fecha y un periodo, Escribirla, A la vista
- Menús y flotantes: Menú, Elegir varias sin que se cierre, Popover, Pista, Tarjeta emergente
- Ventanas: Ventana de detalle, Diálogo, Antes de algo sin vuelta atrás, Lo que se crea, Panel lateral
- Avisos y procesos: La campana, Proceso, Avisos, Aviso en línea, Avance, Mientras carga
- Navegación: Paleta de comandos, Secciones, Pasos, Pestañas, Acordeón, Pasos en columna, Línea de tiempo, Miga, Paginación
- Estados: Los seis estados, Cuando cambia, En una lista, Insignias y contadores, Fichas, Personas y empresas, Teclas, Todavía no hay nada, Código
- Tarjetas y listas: Que se abre, Que se elige, Por partes, Tarjeta, Ficha en filas, Lista, Documentos, Ficha técnica, Separador
- Tablas: Lo mínimo, Buscar y filtrar, Totales que siguen a lo elegido, Cuentas donde va un número, La celda dice en qué va, Lo nuevo cae en su sitio, Un dato se vuelve filtro, Vistas guardadas, Miles de filas
- Cifras: La que manda, Tira que filtra, La que recuerda, La que cambia, Secundaria
- Gráficas: La gráfica y su tabla, Barras, Líneas, Horizontales, Cuánto falta, Calor, Anillo, Con mucho, con poco y con nada
- Tablero: Despachos de la semana, Con tope, Vacía, Del tablero al cronograma
- Cronograma: Montaje de Altamira
- Árbol y divisor: Centros de costo
- Asistente: Pedir permiso, dato por dato, Conversación, Lo que va haciendo

## Instalar

Dos enlaces y funciona sin conexión. Cada código va con lo que sale al lado.

### Empieza por la plantilla

Una página entera para copiar: barra lateral, búsqueda, los dos temas, una lista y un formulario.

### En una página

Copia la carpeta `dist` a tu proyecto y enlaza dos archivos.

```html
<!doctype html>
<html lang="es" data-theme="oscuro">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <link rel="stylesheet" href="dist/obsidiana.css">
    <script src="dist/obsidiana.js" defer></script>
  </head>
  <body>
    <button class="ob-boton ob-boton--primario" id="guardar">Guardar</button>

    <!-- Lo tuyo va en un module: corre cuando Obsidiana ya cargó -->
    <script type="module">
      const boton = document.getElementById("guardar");
      // En su lugar va tu petición
      const enviar = () => new Promise((listo) => setTimeout(listo, 900));
      boton.addEventListener("click", () => Obsidiana.boton.guardar(boton, enviar));
    </script>
  </body>
</html>
```

### Con comportamiento

Lo que se mueve se declara en el HTML con `data-ob-*`. Lo que llega después, por una petición o una plantilla, arranca solo. Lo tuyo va en un `<script type=&quot;module&quot;>`: así corre cuando el sistema ya cargó.

```js
// Un aviso
Obsidiana.aviso({ titulo: "Pedido guardado", tono: "exito" });
```

```js
// Un proceso que se desprende del botón y trabaja abajo
const p = Obsidiana.proceso({
  titulo: "Exportando 48 pedidos",
  desde: boton,
  pasos: ["Reunir los datos", "Armar el archivo"]
});
p.avanzar();
p.listo("Pedidos.xlsx", { texto: "Abrir", hacer: abrir });
```

```js
// Preguntar antes de algo que no tiene vuelta atrás
const si = await Obsidiana.confirmar({
  titulo: "¿Eliminar el pedido?",
  textoConfirmar: "Eliminar pedido",
  peligro: true
});
if (si) eliminar();
```

```js
// Una celda que se edita: <td data-editable="numero">
document.addEventListener("ob:editar", (e) => {
  const { id, columna, numero, esperar } = e.detail; // valor es lo que se lee, «9.100»
  esperar(guardar(id, columna, numero)); // la celda dice si sube, si quedó o si falló
});
```

### En React

En la carpeta `react/` están las mismas piezas en TypeScript, con Tailwind 4, y una herramienta de muestra. Copia `src/obsidiana` y `src/estilos` a tu proyecto.

```js
import { Boton, EncabezadoPagina, Pagina,
  TablaDatos, useAccion } from "./obsidiana";

const COLUMNAS = [
  { id: "cliente", encabezado: "Cliente", valor: (p) => p.cliente },
  { id: "valor", encabezado: "Valor USD", valor: (p) => p.valor,
    tipo: "numero", editable: "numero" }
];

export function Pedidos({ filas, cambiar, enviar }) {
  const [estado, guardar] = useAccion(() => enviar(filas));
  return (
    <Pagina>
      <EncabezadoPagina titulo="Pedidos" contexto="Diciembre de 2026" acciones={
        <Boton variante="primario" estado={estado} onClick={guardar}>Guardar</Boton>
      } />
      <TablaDatos etiqueta="Pedidos" filas={filas} columnas={COLUMNAS}
        idFila={(p) => p.id} onEditar={cambiar} />
    </Pagina>
  );
}
```

### Revisar lo hecho

Busca en la carpeta de tu herramienta lo que se sale del sistema y dice el archivo, la línea y qué usar en su lugar.

### Con un agente

Pone `AGENTE.md` en las instrucciones de tu proyecto. Encuentra el código de cada pieza en `PIEZAS.md` y revisa su propio trabajo.

### Dónde funciona

Las letras, los iconos y el guion van en la carpeta: abre sin conexión y hasta con doble clic.

## Color

Cinco planos, cuatro textos, un acento y cinco estados. Toca un color para copiar su token.

### Los planos

La misma pantalla, cortada en escalera. De noche cada plano sube un escalón de luz; de día los separa la sombra.

### El texto

Uno para leer y tres grises con el frío de la piedra. El número es su contraste sobre una tarjeta: hacen falta 4,5.

### El acento

Todos salen de un color, el del logo. La luminosidad de cada uno es fija: por eso se lee con cualquier marca.

### Los estados

Ámbar, malaquita y cinabrio llevan la misma luz; lo que va andando lleva el color de la marca. Cada uno trae su texto, su fondo y su contorno, y siempre va con su forma y su palabra.

### Las gráficas

Seis minerales en orden fijo. Los vecinos se distinguen también con daltonismo: enciéndelo y míralos.

- Sí: Leer siempre un token: `color: var(--texto-2)`
- Sí: El acento para lo que se puede pulsar o está elegido
- No: Un color escrito a mano, ni siquiera un gris
- No: Un estado que solo se entienda por el color

## Letra

Asap Sharp, una sola familia que se estrecha. Escribe encima y arrastra el final de la frase.

### La escala

Cada papel tiene su tamaño, su peso y su ancho. El peso no cambia el largo: marcar una palabra no corre las demás.

### Los números

El mismo dígito se escribe distinto según dónde caiga.

- Sí: Estrechar (`font-stretch: var(--ancho-titulo)`) los títulos y las cifras grandes
- Sí: JetBrains Mono para referencias y códigos: PE-26014, NIT, IP
- No: Cursivas, serif ni palabras en mayúsculas para decorar
- No: Tamaños sueltos fuera de la escala

## Medidas

Esquinas que encajan y espacio de 4 en 4. Toca una fila para copiar su token.

### Esquinas

El radio de adentro es el de afuera menos el espacio que los separa. Así todas las curvas tienen el mismo centro.

### Espacio y orden

Una pantalla se lee siempre en el mismo orden, y lo que separa una cosa de otra sale de la misma escala.

### Altura

Cinco alturas bajo la misma luz. Cuanto más arriba está una pieza, más ancha y más suave es su sombra.

### Densidad

La misma pantalla para trabajar ocho horas o para mostrarla en una reunión. Se cambia con un atributo y todo se ajusta a la vez.

```html
<main data-densidad="compacta">…</main>
```

- Sí: Separar con espacio o con una línea. La tarjeta, para lo que se mueve o se elige
- Sí: Una raya «—» donde no hay dato
- No: Tarjetas dentro de tarjetas
- No: Medidas a ojo: si no está en la escala, no va

## Iconos

Un trazo de 1,5 sobre una retícula de 24. Toca uno para copiarlo.

### Dibujos

Para las pantallas vacías. Se trazan una vez, y lo que falta va con el cursor de la marca.

### Cómo se escriben

```html
<span data-icono="camion"></span>
<span data-icono="camion" data-tamano="20"></span>
<span class="ob-vacio__dibujo" data-ilustracion="sin-resultados"></span>
```

- Sí: Del color del texto que acompañan
- Sí: `aria-label` en el botón cuando el icono va solo
- No: Emojis en lugar de iconos
- No: Iconos de otro juego al lado de estos

## Movimiento

Siete formas de moverse. Cada una dice de dónde salió algo o a dónde se fue.

### Cómo se hace cada una

Tócalas: son las de verdad. El código de cada una se copia tal cual y funciona.

### Nacer

La ventana sale de lo que la abrió. En un botón basta con decir cuál abre. `data-ob-abrir`

```html
<div class="ob-lista ob-lista--tarjetas" style="width: 100%">
  <button type="button" class="ob-lista__elemento" data-ob-abrir="ejemplo-pedido">
    <span class="ob-lista__cuerpo"><span class="ob-lista__titulo">Tessera Diseño</span><span class="ob-lista__subtitulo">PE-26035 · 26 dic</span></span>
    <span class="ob-lista__fin">USD 2.879</span>
  </button>
</div>

<div class="ob-dialogo" id="ejemplo-pedido" hidden>
  <div class="ob-dialogo__encabezado">
    <h2 class="ob-dialogo__titulo">Tessera Diseño</h2>
    <p class="ob-dialogo__descripcion">Ciérralo y mira a dónde vuelve.</p>
  </div>
  <div class="ob-dialogo__pie">
    <div class="ob-dialogo__pie-acciones">
      <button type="button" class="ob-boton ob-boton--primario" data-ob-cerrar>Cerrar</button>
    </div>
  </div>
</div>
```

### Pasar por el guion

La palabra cambia justo cuando la forma es una raya. `Obsidiana.estado(cuál, estado, palabra)`

```html
<span class="ob-estado" data-estado="pendiente" id="ejemplo-estado"><span class="ob-glifo"></span>Pendiente</span>
<button type="button" class="ob-boton ob-boton--secundario" id="ejemplo-cambiar">Cambiar</button>

<script type="module">
  const estado = document.getElementById("ejemplo-estado");
  document.getElementById("ejemplo-cambiar").addEventListener("click", () => {
    if (estado.dataset.estado === "pendiente") Obsidiana.estado(estado, "completado", "Aprobado");
    else Obsidiana.estado(estado, "pendiente", "Pendiente");
  });
</script>
```

### Pasar en onda

Lo que le haces a cada fila pasa cuando la luz la alcanza, no antes. `Obsidiana.tabla.onda(tabla, filas, alPasar)`

```html
<div class="ob-tabla-marco" data-ob-tabla id="ejemplo-lista" style="width: 100%">
  <div class="ob-tabla-desplazable">
    <table class="ob-tabla">
      <thead><tr><th>Cliente</th><th>Estado</th></tr></thead>
      <tbody>
        <tr data-fila><td>Nordika</td><td><span class="ob-estado" data-estado="pendiente"><span class="ob-glifo"></span>Pendiente</span></td></tr>
        <tr data-fila><td>Brisa Textil</td><td><span class="ob-estado" data-estado="pendiente"><span class="ob-glifo"></span>Pendiente</span></td></tr>
        <tr data-fila><td>Altamira</td><td><span class="ob-estado" data-estado="pendiente"><span class="ob-glifo"></span>Pendiente</span></td></tr>
      </tbody>
    </table>
  </div>
</div>
<button type="button" class="ob-boton ob-boton--secundario" id="ejemplo-aprobar">Cambiar los 3</button>

<script type="module">
  const filas = [...document.querySelectorAll("#ejemplo-lista [data-fila]")];
  let aprobados = false;
  document.getElementById("ejemplo-aprobar").addEventListener("click", () => {
    aprobados = !aprobados;
    Obsidiana.tabla.onda("ejemplo-lista", filas, (fila) => {
      const estado = fila.querySelector(".ob-estado");
      if (aprobados) Obsidiana.estado(estado, "completado", "Aprobado");
      else Obsidiana.estado(estado, "pendiente", "Pendiente");
    });
  });
</script>
```

### Mudarse

Viaja todo lo que tenga el mismo data-id en las dos vistas. `Obsidiana.movimiento.mudar(una, otra, cambio)`

```html
<div style="width: 100%; height: 152px">
  <ul class="ob-lista ob-lista--tarjetas" id="ejemplo-en-lista">
    <li class="ob-lista__elemento" data-id="nordika" style="--ob-viaje: var(--ficha)">Nordika</li>
    <li class="ob-lista__elemento" data-id="textil" style="--ob-viaje: var(--ficha)">Brisa Textil</li>
    <li class="ob-lista__elemento" data-id="altamira" style="--ob-viaje: var(--ficha)">Altamira</li>
  </ul>
  <div class="ob-rejilla" id="ejemplo-en-fichas" style="--columnas: 3; --columna-min: 90px" hidden>
    <div class="ob-ficha-kanban" data-id="nordika"><p class="ob-ficha-kanban__titulo">Nordika</p></div>
    <div class="ob-ficha-kanban" data-id="textil"><p class="ob-ficha-kanban__titulo">Brisa Textil</p></div>
    <div class="ob-ficha-kanban" data-id="altamira"><p class="ob-ficha-kanban__titulo">Altamira</p></div>
  </div>
</div>
<button type="button" class="ob-boton ob-boton--secundario" id="ejemplo-mudar">Ver de otra forma</button>

<script type="module">
  let [vista, otra] = ["ejemplo-en-lista", "ejemplo-en-fichas"].map((id) => document.getElementById(id));
  document.getElementById("ejemplo-mudar").addEventListener("click", () => {
    const [sale, entra] = [vista, otra];
    Obsidiana.movimiento.mudar(sale, entra, () => {
      sale.hidden = true;
      entra.hidden = false;
    });
    [vista, otra] = [entra, sale];
  });
</script>
```

### Rodar

Rueda sola al aparecer, una vez, y después con cada valor nuevo. `Obsidiana.cifra(cuál, valor)`

```html
<span class="ob-t-cifra" data-ob-cifra="315099" id="ejemplo-total">315.099</span>
<button type="button" class="ob-boton ob-boton--secundario" id="ejemplo-sumar">Sumar 48.949</button>

<script type="module">
  let total = 315099;
  document.getElementById("ejemplo-sumar").addEventListener("click", () => {
    total += 48949;
    Obsidiana.cifra("ejemplo-total", total);
  });
</script>
```

### Deslizarse

No hay que llamar a nada: basta el atributo. Lo mismo hacen las pestañas y la tira de cifras. `data-ob-segmentado`

```html
<div class="ob-segmentado" role="radiogroup" aria-label="Vista" data-ob-segmentado>
  <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="true">Lista</button>
  <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="false">Tablero</button>
  <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="false">Cronograma</button>
</div>
```

### Desprenderse

Sale del botón que le digas. Lo que devuelve sirve para avanzar, terminar o decir que falló. `Obsidiana.proceso({ titulo, desde })`

```html
<button type="button" class="ob-boton ob-boton--primario" id="ejemplo-exportar">Exportar los 5</button>

<script type="module">
  const espera = (ms) => new Promise((listo) => setTimeout(listo, ms)); // en su lugar va tu trabajo
  document.getElementById("ejemplo-exportar").addEventListener("click", async (e) => {
    const proceso = Obsidiana.proceso({
      titulo: "Exportando 5 pedidos",
      desde: e.currentTarget,
      pasos: ["Reunir los datos", "Armar el archivo"]
    });
    await espera(1200);
    proceso.avanzar("5 filas");
    await espera(900);
    proceso.listo("Pedidos.xlsx está listo");
  });
</script>
```

### Y lo que cambia de sitio

Haz el cambio adentro: cada pieza va de su sitio viejo al nuevo. `Obsidiana.movimiento.deslizar(piezas, cambio)`

```html
<div class="ob-acciones" id="ejemplo-turnos">
  <span class="ob-ficha">Nordika</span>
  <span class="ob-ficha">Tessera Diseño</span>
  <span class="ob-ficha">Altamira</span>
</div>
<button type="button" class="ob-boton ob-boton--secundario" id="ejemplo-voltear">Al revés</button>

<script type="module">
  const turnos = document.getElementById("ejemplo-turnos");
  document.getElementById("ejemplo-voltear").addEventListener("click", () => {
    Obsidiana.movimiento.deslizar(turnos.children, () => turnos.append(...[...turnos.children].reverse()));
  });
</script>
```

### Curvas y tiempos

Dos curvas hacen casi todo: una para entrar y un resorte sin rebote para lo que viaja.

- Sí: Animar para decir de dónde vino algo o a dónde se fue
- Sí: Que salir dure menos que entrar
- No: Rebotes, giros o bucles para decorar; solo se repite lo que está trabajando
- No: Animar lo que se usa cien veces al día: la paleta de comandos aparece al instante

## Fluidez

Mide cuántos cuadros pierde este computador. Nueve escenas, unos 15 segundos.

### Mide lo tuyo

La misma cuenta sirve para una pantalla propia: dale lo que hay que hacer y dice cuántos cuadros se perdieron.

```js
const { perdidos, cuadros, peor } = await Obsidiana.movimiento.medir(async () => {
  Obsidiana.modal.abrir("mi-ventana");
  await new Promise((listo) => setTimeout(listo, 500));
  Obsidiana.modal.cerrar("mi-ventana");
});
console.log(`Perdió ${perdidos} de ${cuadros} cuadros. El peor, ${peor} ms`);
```

## Botones

Una tecla: sobresale, y al pulsarla se hunde un píxel. Una sola principal por pantalla.

### Variantes y estados

La principal es de acero, del color de la marca. La primera columna está viva: púlsala y la tabla dice en qué estado va.

```html
<button type="button" class="ob-boton ob-boton--primario" data-texto-cargando="Guardando" data-texto-listo="Guardado">Guardar</button>
<button type="button" class="ob-boton ob-boton--secundario" data-texto-cargando="Duplicando" data-texto-listo="Duplicado">Duplicar</button>
<button type="button" class="ob-boton ob-boton--fantasma" data-texto-cargando="Cancelando" data-texto-listo="Cancelado">Cancelar</button>
<button type="button" class="ob-boton ob-boton--destructivo-suave" data-texto-cargando="Anulando" data-texto-listo="Anulado">Anular</button>
<button type="button" class="ob-boton ob-boton--destructivo" data-texto-cargando="Eliminando" data-texto-listo="Eliminado">Eliminar</button>
```

### Tamaños

La altura depende del lugar. En pantallas táctiles crecen solos.

```html
<button type="button" class="ob-boton ob-boton--primario ob-boton--sm">Aplicar</button>
<button type="button" class="ob-boton ob-boton--primario">Guardar</button>
<button type="button" class="ob-boton ob-boton--primario ob-boton--lg">Entrar</button>
```

### Con icono y en grupo

El icono dice qué es y el texto dice qué pasa. Solo icono, únicamente donde ya se conoce.

```html
<button type="button" class="ob-boton ob-boton--secundario"><span data-icono="importar"></span>Importar</button>
<div class="ob-acciones">
  <button type="button" class="ob-boton ob-boton--icono" aria-label="Copiar la referencia" data-ob-pista="Copiar la referencia" data-ob-atajo="C" data-ob-copiar data-texto="PE-26014"><span data-icono="copiar"></span></button>
  <button type="button" class="ob-boton ob-boton--icono ob-boton--borde" aria-label="Actualizar" data-ob-pista="Actualizar" data-ob-atajo="R"><span data-icono="actualizar"></span></button>
</div>
<div class="ob-grupo-botones" role="group" aria-label="Día">
  <button type="button" class="ob-boton ob-boton--icono ob-boton--borde" aria-label="Día anterior"><span data-icono="chevron-izquierda" data-tamano="14"></span></button>
  <button type="button" class="ob-boton ob-boton--secundario" style="min-width: 74px">Hoy</button>
  <button type="button" class="ob-boton ob-boton--icono ob-boton--borde" aria-label="Día siguiente"><span data-icono="chevron-derecha" data-tamano="14"></span></button>
</div>
```

### Mientras trabaja

El cursor parpadea dentro del botón y el ancho no cambia. Al terminar dice que ya quedó.

```html
<button type="button" class="ob-boton ob-boton--primario" data-texto-cargando="Guardando" data-texto-listo="Guardado" id="bt-guardar">Guardar cambios</button>
<button type="button" class="ob-boton ob-boton--secundario" data-texto-cargando="Enviando" data-texto-listo="Enviado">Enviar sin red</button>
<button type="button" class="ob-boton ob-boton--icono ob-boton--borde" aria-label="Subir los documentos" data-ob-pista="Subir los documentos"><span data-icono="subir"></span></button>

<script type="module">
  const guardarPedido = () => new Promise((listo) => setTimeout(listo, 1200)); // en su lugar va tu petición
  const boton = document.getElementById("bt-guardar");
  boton.addEventListener("click", async () => {
    try {
      await Obsidiana.boton.guardar(boton, guardarPedido); // trabajando, listo y de vuelta al reposo
    } catch {
      Obsidiana.aviso({ titulo: "No se guardó el pedido", tono: "error" });
    }
  });
</script>
```

### Apagado

Siempre dice qué falta. Tocar la explicación lleva al campo.

```html
<div class="ob-acciones" style="align-items: flex-end">
  <div class="ob-campo" style="width: 128px"><label class="ob-etiqueta" for="bt-unidades">Unidades</label><input class="ob-entrada ob-entrada--cifras" id="bt-unidades" inputmode="numeric" autocomplete="off" placeholder="0"></div>
  <button type="button" class="ob-boton ob-boton--primario" id="bt-crear" data-texto-cargando="Creando" data-texto-listo="Creado" disabled aria-describedby="bt-falta">Crear pedido</button>
  <label class="ob-texto-3" id="bt-falta" for="bt-unidades">Faltan las unidades</label>
</div>

<script type="module">
  const [unidades, crear, falta] = ["bt-unidades", "bt-crear", "bt-falta"].map((id) => document.getElementById(id));
  unidades.addEventListener("input", () => {
    crear.disabled = !Number(unidades.value);
    falta.hidden = !crear.disabled;
  });
</script>
```

### Con su tecla

Se declara una vez y responde sola. Sale en la pista, en Ctrl K y en la lista de «?». Con Ctrl, solo las que el navegador no usa.

```html
<header class="ob-pagina__encabezado">
  <div class="ob-pagina__titulos"><h2 class="ob-pagina__titulo">Pedidos</h2><p class="ob-pagina__contexto">48 en diciembre</p></div>
  <div class="ob-pagina__acciones">
    <div class="ob-entrada-caja" style="width: 200px"><span class="ob-entrada-caja__icono"><span data-icono="buscar"></span></span><input class="ob-entrada" type="search" placeholder="Buscar pedido" aria-label="Buscar pedido" data-ob-atajo="/"></div>
    <button type="button" class="ob-boton ob-boton--secundario" data-ob-pista="Exportar" data-ob-atajo="E">Exportar</button>
    <button type="button" class="ob-boton ob-boton--primario" data-ob-pista="Nuevo pedido" data-ob-atajo="N">Nuevo pedido</button>
  </div>
</header>
```

- Sí: Un verbo y su objeto: «Guardar pedido», «Anular factura»
- Sí: El principal a la derecha del grupo, donde termina la lectura
- No: Dos principales en la misma pantalla
- No: «Aceptar» o «Sí»: el botón repite lo que va a pasar

Teclado: `Enter` pulsa · `Espacio` pulsa · `Tab` pasa al siguiente · `?` todas las teclas de la pantalla.

## Campos

Un hueco en la superficie: ahí se escribe. Al enfocarlo, el borde entero toma el acento.

### Formulario

Etiqueta arriba, ayuda abajo. El error dice qué pasó y cómo arreglarlo. Sale al dejar el campo y se va en cuanto se corrige.

```html
<form class="ob-tarjeta" novalidate>
  <header class="ob-tarjeta__encabezado"><h2 class="ob-tarjeta__titulo">Entrega del PE-26014</h2><span class="ob-tarjeta__meta">Altamira, 23 dic 2026</span></header>
  <div class="ob-tarjeta__cuerpo ob-formulario" style="--columnas: 2">
    <div class="ob-campo"><label class="ob-etiqueta" for="fc-responsable">Responsable</label><input class="ob-entrada" id="fc-responsable" value="Ana Navarro" autocomplete="off"></div>
    <div class="ob-campo"><div class="ob-campo__cabeza"><label class="ob-etiqueta" for="fc-ref">Referencia del cliente</label><span class="ob-campo__marca">Opcional</span></div><input class="ob-entrada ob-entrada--codigo" id="fc-ref" placeholder="OC-0000" autocomplete="off"></div>
    <div class="ob-campo"><label class="ob-etiqueta" for="fc-valor">Valor</label><div class="ob-entrada-caja"><span class="ob-entrada-caja__prefijo">USD</span><input class="ob-entrada ob-entrada--cifras" id="fc-valor" inputmode="decimal" value="12.480" autocomplete="off"></div><p class="ob-campo__ayuda">Sin impuestos</p></div>
    <div class="ob-campo"><label class="ob-etiqueta" for="fc-correo">Correo de contacto</label><input class="ob-entrada" id="fc-correo" type="email" required pattern=".+@.+\..{2,}" value="compras@altamira" autocomplete="off" data-error="Falta la terminación, por ejemplo .com" aria-describedby="fc-correo-nota"><p class="ob-campo__ayuda" id="fc-correo-nota">Ahí llegan los avisos de la entrega</p></div>
    <div class="ob-campo ob-formulario__ancho"><label class="ob-etiqueta" for="fc-nota">Nota para bodega</label><textarea class="ob-area" id="fc-nota" rows="2">Entregar por la portería de la calle 80.</textarea></div>
  </div>
  <footer class="ob-tarjeta__pie"><span>Sin guardar</span><div class="ob-acciones"><button type="reset" class="ob-boton ob-boton--fantasma ob-boton--sm">Cancelar</button><button type="submit" class="ob-boton ob-boton--primario ob-boton--sm" data-texto-cargando="Guardando" data-texto-listo="Guardada">Guardar entrega</button></div></footer>
</form>

<script type="module">
  const forma = document.querySelector("form");
  const guardar = (datos) => new Promise((listo) => setTimeout(listo, 900)); // aquí va tu petición
  forma.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!Obsidiana.campo.revisar(forma)) return; // enseña lo que falta y lleva el foco al primero
    Obsidiana.boton.guardar(e.submitter, guardar(new FormData(forma)));
  });
</script>
```

### Estados

El hueco dice que ahí se escribe. Un valor calculado va plano: se lee y se copia, no se cambia.

```html
<div class="ob-formulario" style="--columnas: 3">
  <div class="ob-campo"><label class="ob-etiqueta" for="ce-vacio">Vacío</label><input class="ob-entrada" id="ce-vacio" placeholder="Quién recibe" autocomplete="off"><p class="ob-campo__ayuda">Dice qué va, no cómo se llama</p></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="ce-foco">Con el foco</label><input class="ob-entrada" id="ce-foco" value="Laura Mén" autocomplete="off"><p class="ob-campo__ayuda">El borde entero toma el acento</p></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="ce-lleno">Lleno</label><input class="ob-entrada" id="ce-lleno" value="Laura Méndez" autocomplete="off"><p class="ob-campo__ayuda">Como sale en su documento</p></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="ce-error">Con error</label><input class="ob-entrada" id="ce-error" value="31/02/2027" autocomplete="off" aria-invalid="true" aria-describedby="ce-error-nota"><p class="ob-campo__error" id="ce-error-nota">Febrero llega hasta el 28</p></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="ce-calculado">Calculado</label><input class="ob-entrada ob-entrada--cifras" id="ce-calculado" value="14.851,20" readonly><p class="ob-campo__ayuda">12.480 más 19 % de IVA</p></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="ce-apagado">Apagado</label><input class="ob-entrada" id="ce-apagado" value="Sin descuento" disabled><p class="ob-campo__ayuda">Solo con permiso de ventas</p></div>
</div>
```

### Búsqueda y acción

La búsqueda dice cuántos quedan. Con la tecla / se llega a ella desde cualquier parte.

```html
<div class="ob-pila">
  <div class="ob-campo"><label class="ob-etiqueta" for="cb-buscar">Buscar pedido</label><div class="ob-entrada-caja"><span class="ob-entrada-caja__icono"><span data-icono="buscar"></span></span><input class="ob-entrada" type="search" id="cb-buscar" placeholder="Cliente, ciudad o referencia" autocomplete="off" data-ob-atajo="/"><span class="ob-entrada-caja__sufijo" role="status">48</span></div></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="cb-enlace">Enlace del pedido</label><div class="ob-entrada-caja"><input class="ob-entrada ob-entrada--codigo" id="cb-enlace" value="obsidiana.local/p/PE-26014" readonly><span class="ob-entrada-caja__accion"><button type="button" class="ob-boton ob-boton--icono ob-boton--sm" aria-label="Copiar enlace" data-ob-copiar data-texto="obsidiana.local/p/PE-26014"><span data-icono="copiar"></span></button></span></div></div>
</div>
```

### Número

Se escribe, se usa con las flechas o se deja pulsado. Con Mayús va de diez en diez.

```html
<div class="ob-acciones" style="align-items: flex-end">
  <div class="ob-campo"><label class="ob-etiqueta" for="cn-cajas">Cajas de 36</label><div class="ob-numero" data-ob-numero><input class="ob-entrada" type="number" id="cn-cajas" value="12" min="0" max="240"></div></div>
  <div class="ob-cifra__valor" style="margin-left: auto"><span class="ob-cifra__numero" id="cn-unidades" data-ob-cifra="432">432</span><span class="ob-cifra__unidad">unidades</span></div>
</div>

<script type="module">
  const cajas = document.getElementById("cn-cajas");
  cajas.addEventListener("input", () => Obsidiana.cifra("cn-unidades", cajas.value * 36));
</script>
```

### Código de verificación

Se pegan los seis de una vez. El cursor dice en cuál casilla vas.

```html
<div class="ob-campo"><label class="ob-etiqueta" for="cp-codigo">Lo enviamos a compras@altamira.example</label><div class="ob-codigo-pin" data-ob-pin="6"><input name="codigo" id="cp-codigo" autocomplete="one-time-code" aria-describedby="cp-nota"></div><p class="ob-campo__ayuda" id="cp-nota">Vence en 10 minutos</p></div>

<script type="module">
  const pin = document.querySelector("[data-ob-pin]");
  const verificar = async (codigo) => codigo === "482016"; // en su lugar contesta tu servidor
  pin.addEventListener("ob:completo", async (e) => {
    const bien = await verificar(e.detail.valor);
    Obsidiana.pin.estado(pin, bien ? "listo" : "error");
  });
</script>
```

### Etiquetas

Coma o Enter agregan. Si ya está puesta, se enciende la que hay en vez de repetirla.

```html
<div class="ob-campo"><label class="ob-etiqueta" for="ct-etiquetas">Etiquetas del pedido</label>
  <div class="ob-etiquetas" data-ob-etiquetas data-sugerencias="urgente,exportación,sin factura,frágil,refrigerado">
    <span class="ob-ficha">urgente<button type="button" class="ob-ficha__cerrar" aria-label="Quitar urgente"><span data-icono="cerrar" data-tamano="12"></span></button></span>
    <span class="ob-ficha">exportación<button type="button" class="ob-ficha__cerrar" aria-label="Quitar exportación"><span data-icono="cerrar" data-tamano="12"></span></button></span>
    <input class="ob-etiquetas__entrada" id="ct-etiquetas" placeholder="Agregar">
  </div>
  <p class="ob-campo__ayuda">Pegar una lista con comas las agrega todas</p>
</div>
```

### Archivo

Suelta un archivo encima: el hueco se ilumina y la pieza del centro sube a recibirlo.

```html
<div class="ob-pila">
  <label class="ob-archivo" data-ob-archivo data-tope="20">
    <input type="file" class="ob-solo-lector" accept=".xlsx,.csv" multiple>
    <span class="ob-archivo__icono"><span data-icono="subir" data-tamano="20"></span></span>
    <span class="ob-archivo__titulo">Arrastra el archivo aquí o <span class="ob-archivo__enlace">elígelo</span></span>
    <span class="ob-archivo__ayuda">Excel o CSV, hasta 20 MB</span>
  </label>
  <ul class="ob-archivo__lista"></ul>
</div>
```

### Compactos

Para una barra de herramientas o para escribir dentro de una fila.

```html
<div class="ob-pila">
  <div class="ob-acciones">
    <input class="ob-entrada ob-entrada--sm" style="width: 168px" value="Factura de diciembre" aria-label="Concepto">
    <div class="ob-selector-caja ob-selector-caja--sm" style="width: 110px"><select class="ob-selector" data-ob-selector aria-label="Moneda"><option value="USD" selected>Dólar</option><option value="COP">Peso</option><option value="EUR">Euro</option></select></div>
    <button type="button" class="ob-boton ob-boton--secundario ob-boton--sm" style="margin-left: auto">Agregar fila</button>
  </div>
  <div class="ob-lista ob-lista--lineas">
    <label class="ob-lista__elemento"><span class="ob-lista__cuerpo">Altamira, paneles acústicos</span><input class="ob-entrada ob-entrada--sm ob-entrada--cifras" style="width: 96px" inputmode="decimal" value="12.480"></label>
    <label class="ob-lista__elemento"><span class="ob-lista__cuerpo">Nordika, luminarias LED</span><input class="ob-entrada ob-entrada--sm ob-entrada--cifras" style="width: 96px" inputmode="decimal" value="8.315"></label>
    <div class="ob-lista__elemento"><span class="ob-lista__cuerpo ob-lista__titulo">Total</span><output class="ob-lista__titulo" style="padding-right: calc(var(--esp-2-5) + 1px)">USD 20.795</output></div>
  </div>
</div>
```

- Sí: Guardar lo escrito aunque haya un error
- Sí: Marcar lo opcional, no lo obligatorio
- No: El texto de ejemplo en lugar de la etiqueta: al escribir desaparece
- No: Avisar del error mientras la persona todavía escribe

Teclado: `↑` sube uno en un campo de número · `Mayús+↑` sube diez · `Retroceso` quita la última etiqueta si el campo está vacío · `/` lleva el foco a la búsqueda.

## Elegir

Desde dos opciones hasta doscientas. La pieza depende de cuántas son y de si se ven todas.

### Según cuántas son

La misma pregunta cambia de pieza cuando las opciones ya no caben a la vista.

```html
<!-- De dos a cuatro: todas a la vista -->
<div class="ob-segmentado" role="radiogroup" aria-label="Cliente" data-ob-segmentado>
  <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="true">Altamira</button>
  <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="false">Nordika</button>
  <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="false">Brisa Textil</button>
</div>
<!-- De cinco a ocho: en una lista -->
<div class="ob-selector-caja">
  <select class="ob-selector" data-ob-selector aria-label="Cliente">
    <option>Altamira</option><option>Nordika</option><option>Brisa Textil</option><option>Corvel Industrial</option><option>Lumen Andino</option><option disabled>Ferrovía Sur</option>
  </select>
</div>
<!-- Nueve o más: con búsqueda, que perdona tildes. data-meta es el dato de la derecha -->
<div class="ob-selector-caja">
  <select class="ob-selector" data-ob-selector="buscar" data-marcador-busqueda="Buscar entre 10 clientes" aria-label="Cliente">
    <option data-meta="5">Altamira</option><option data-meta="8">Nordika</option><option data-meta="7">Brisa Textil</option><option data-meta="2">Corvel Industrial</option><option data-meta="6">Lumen Andino</option><option data-meta="5">Ferrovía Sur</option><option data-meta="5">Tessera Diseño</option><option data-meta="3">Quanta Labs</option><option data-meta="5">Monteverde Café</option><option data-meta="2">Arco Norte</option>
  </select>
</div>
```

### Varias a la vez

El campo dice cuáles van y cuántas son. La lista no se cierra hasta terminar.

```html
<div class="ob-campo"><label class="ob-etiqueta" for="ev-responsables">Responsables</label>
  <div class="ob-selector-caja"><select class="ob-selector" id="ev-responsables" multiple data-ob-selector data-marcador="Cualquiera"><option selected>Ana Navarro</option><option>Bruno Salas</option><option selected>Carla Ríos</option><option>Diego Mora</option></select></div>
</div>
```

### Con iconos

Solo para lo que ya se conoce, con su pista. Las mismas tres cosas cambian de vista.

```html
<div class="ob-segmentado" role="radiogroup" aria-label="Vista" data-ob-segmentado>
  <button type="button" class="ob-segmentado__opcion ob-segmentado__opcion--icono" role="radio" aria-checked="true" data-valor="tabla" aria-label="Tabla" data-ob-pista="Tabla"><span data-icono="tabla"></span></button>
  <button type="button" class="ob-segmentado__opcion ob-segmentado__opcion--icono" role="radio" aria-checked="false" data-valor="tablero" aria-label="Tablero" data-ob-pista="Tablero"><span data-icono="kanban"></span></button>
</div>
```

### Casillas y radios

Casillas para varias, radios para una sola. La de arriba dice si van todas, ninguna o algunas.

```html
<div class="ob-rejilla" style="--columnas: 2; --columna-min: 180px; flex: 1">
  <fieldset class="ob-grupo-controles">
    <legend>Avisar cuando</legend>
    <label class="ob-control"><span class="ob-casilla"><input type="checkbox" id="ec-todo" data-indeterminada></span>Pase cualquier cosa</label>
    <div class="ob-grupo-controles" style="padding-left: 27px">
      <label class="ob-control"><span class="ob-casilla"><input type="checkbox" name="aviso" checked></span>Salga de la bodega</label>
      <label class="ob-control"><span class="ob-casilla"><input type="checkbox" name="aviso"></span>Llegue al cliente</label>
      <label class="ob-control"><span class="ob-casilla"><input type="checkbox" name="aviso"></span>Cambie un documento</label>
    </div>
  </fieldset>
  <fieldset class="ob-grupo-controles">
    <legend>Prioridad</legend>
    <label class="ob-control"><span class="ob-radio"><input type="radio" name="prioridad"></span>Baja</label>
    <label class="ob-control"><span class="ob-radio"><input type="radio" name="prioridad" checked></span>Normal</label>
    <label class="ob-control"><span class="ob-radio"><input type="radio" name="prioridad"></span>Alta</label>
    <label class="ob-control"><span class="ob-radio"><input type="radio" name="prioridad" disabled></span>Urgente (sin permiso)</label>
  </fieldset>
</div>

<script type="module">
  const todo = document.getElementById("ec-todo");
  const avisos = [...document.querySelectorAll('[name="aviso"]')];
  todo.addEventListener("change", () => avisos.forEach((a) => (a.checked = todo.checked)));
  avisos.forEach((a) => a.addEventListener("change", () => {
    const n = avisos.filter((x) => x.checked).length;
    todo.checked = n === avisos.length;
    todo.indeterminate = 0 < n && n < avisos.length;
  }));
</script>
```

### Opciones con explicación

Cuando la diferencia entre una y otra no cabe en una palabra.

```html
<div class="ob-rejilla" role="radiogroup" aria-label="Envío" style="--columnas: 1; gap: 10px">
  <label class="ob-eleccion"><span class="ob-radio"><input type="radio" name="envio" checked></span><span class="ob-eleccion__cuerpo"><span class="ob-eleccion__titulo">Todo junto</span><span class="ob-eleccion__texto">Un solo despacho, el 23 de diciembre.</span></span><span class="ob-eleccion__meta">USD 340</span></label>
  <label class="ob-eleccion"><span class="ob-radio"><input type="radio" name="envio"></span><span class="ob-eleccion__cuerpo"><span class="ob-eleccion__titulo">Por partes</span><span class="ob-eleccion__texto">Cada martes sale lo que haya. Son dos fletes más.</span></span><span class="ob-eleccion__meta">USD 890</span></label>
</div>
```

### Interruptor

Para lo que se aplica en el momento, sin botón de guardar.

```html
<div class="ob-lista ob-lista--lineas">
  <label class="ob-lista__elemento"><span class="ob-lista__cuerpo"><span class="ob-lista__titulo">Recibir pedidos</span><span class="ob-lista__subtitulo">Entran apenas llegan</span></span><span class="ob-interruptor"><input type="checkbox" role="switch" checked></span></label>
  <label class="ob-lista__elemento"><span class="ob-lista__cuerpo"><span class="ob-lista__titulo">Modo inventario</span><span class="ob-lista__subtitulo">Las existencias se pueden mover</span></span><span class="ob-interruptor"><input type="checkbox" role="switch"></span></label>
</div>
```

### Deslizador

Para tantear. Si importa el número exacto, un campo de número.

```html
<div class="ob-campo">
  <label class="ob-etiqueta" for="ed-anticipo">Anticipo de USD 12.480</label>
  <div class="ob-deslizador-caja"><input type="range" class="ob-deslizador" id="ed-anticipo" min="0" max="100" step="5" value="60" data-ob-deslizador data-salida="#ed-salida" data-sufijo=" %"><output class="ob-deslizador-caja__salida" id="ed-salida">60 %</output></div>
  <p class="ob-campo__ayuda">USD 7.488 ahora y USD 4.992 al entregar</p>
</div>

<script type="module">
  const anticipo = document.getElementById("ed-anticipo");
  const reparto = anticipo.closest(".ob-campo").querySelector(".ob-campo__ayuda");
  const usd = (n) => `USD ${Obsidiana.utilidades.formatear(n, 0)}`;
  anticipo.addEventListener("input", () => {
    const ahora = (12480 * anticipo.value) / 100;
    reparto.textContent = `${usd(ahora)} ahora y ${usd(12480 - ahora)} al entregar`;
  });
</script>
```

- Sí: Hasta cuatro opciones a la vista. Más, en un selector
- Sí: Casilla para lo que se guarda, interruptor para lo que cambia ya
- No: Un selector de dos opciones
- No: Un interruptor dentro de un formulario con botón de guardar

Teclado: `↑` opción anterior · `↓` opción siguiente · `Espacio` marca o desmarca · `Escape` cierra la lista sin cambiar.

## Fechas

Se escriben o se eligen. Lunes primero, y hoy siempre lleva el cursor debajo.

### Una fecha y un periodo

El campo dice lo que marca su calendario. El periodo se pinta hasta donde llega el cursor.

```html
<div class="ob-campo" style="width: 200px"><label class="ob-etiqueta" for="fe-entrega">Entrega</label><div class="ob-fecha" data-ob-fecha data-valor="2026-12-23"><input class="ob-entrada" id="fe-entrega" placeholder="dd/mm/aaaa"></div></div>
<div class="ob-campo" style="width: 280px"><label class="ob-etiqueta" for="fe-periodo">Periodo</label><div class="ob-fecha" data-ob-fecha="rango" data-desde="2026-12-07" data-hasta="2026-12-18"><input class="ob-entrada" id="fe-periodo" readonly></div></div>

<script type="module">
  const [entrega, periodo] = ["fe-entrega", "fe-periodo"].map((id) => document.getElementById(id).closest("[data-ob-fecha]"));
  entrega.addEventListener("ob:cambio", (e) => console.log(e.detail.valor)); // "2026-12-23"
  periodo.addEventListener("ob:cambio", (e) => console.log(e.detail.desde, e.detail.hasta));
</script>
```

### Escribirla

El campo entiende el día como se dice. Toca una frase y mira cómo queda.

```html
<div class="ob-campo"><label class="ob-etiqueta" for="fe-escribir">Entrega</label><div class="ob-fecha" data-ob-fecha data-valor="2027-01-15"><input class="ob-entrada" id="fe-escribir" placeholder="dd/mm/aaaa"></div></div>
```

### A la vista

Cuando la fecha es lo principal de la pantalla. El mismo calendario, sin campo.

```html
<div class="ob-fecha" data-ob-fecha="rango" data-en-linea data-desde="2026-12-07" data-hasta="2026-12-18" aria-label="Periodo del informe"></div>
```

- Sí: La fecha completa en tablas: 23 dic 2026
- Sí: «Hace 3 días» solo donde la fecha exacta está al pasar el cursor
- No: Fechas con el mes en número en un texto: 03/04 no se sabe cuál es

Teclado: `←` día anterior · `→` día siguiente · `RePág` mes anterior · `AvPág` mes siguiente · `Inicio` lunes de esa semana · `Enter` elige.

## Menús y flotantes

Nacen del punto que los llamó y vuelven ahí. Nunca se salen de la pantalla.

### Menú

Cuelga de su botón, el submenú de su renglón y el de clic derecho, de donde está el cursor. Con la tecla E se abre «Exportar».

```html
<button type="button" class="ob-boton ob-boton--secundario" data-ob-menu="menu-exportar" data-ob-atajo="E"><span data-icono="exportar"></span>Exportar<span class="ob-boton__chevron" data-icono="chevron-abajo" data-tamano="14"></span></button>
<div class="ob-menu" id="menu-exportar" hidden>
  <div class="ob-menu__etiqueta">48 pedidos</div>
  <button type="button" class="ob-menu__elemento" role="menuitem"><span data-icono="tabla"></span><span class="ob-menu__texto">Excel</span><span class="ob-menu__meta">32 KB</span></button>
  <button type="button" class="ob-menu__elemento" role="menuitem"><span data-icono="documento"></span><span class="ob-menu__texto">PDF para imprimir</span></button>
  <button type="button" class="ob-menu__elemento" role="menuitem" data-ob-submenu="menu-enviar"><span data-icono="correo"></span><span class="ob-menu__texto">Enviar a</span></button>
  <div class="ob-menu__separador" role="separator"></div>
  <button type="button" class="ob-menu__elemento ob-menu__elemento--peligro" role="menuitem"><span data-icono="eliminar"></span><span class="ob-menu__texto">Borrar las anteriores</span></button>
</div>
<div class="ob-menu" id="menu-enviar" hidden>
  <button type="button" class="ob-menu__elemento" role="menuitem"><span class="ob-menu__texto">Ana Navarro</span></button>
  <button type="button" class="ob-menu__elemento" role="menuitem"><span class="ob-menu__texto">Bruno Salas</span></button>
  <button type="button" class="ob-menu__elemento" role="menuitem"><span class="ob-menu__texto">Todo el equipo</span></button>
</div>

<div data-ob-menu-contextual="menu-fila"><!-- tu tabla: el menú sabe sobre cuál fila se abrió --></div>
<div class="ob-menu" id="menu-fila" hidden>
  <button type="button" class="ob-menu__elemento" role="menuitem" data-valor="abrir"><span data-icono="ver"></span><span class="ob-menu__texto">Abrir</span><span class="ob-menu__meta">Enter</span></button>
  <button type="button" class="ob-menu__elemento" role="menuitem" data-valor="copiar"><span data-icono="copiar"></span><span class="ob-menu__texto">Copiar referencia</span><span class="ob-menu__meta" data-ob-mod>Ctrl C</span></button>
  <div class="ob-menu__separador" role="separator"></div>
  <button type="button" class="ob-menu__elemento ob-menu__elemento--peligro" role="menuitem" data-valor="anular"><span data-icono="eliminar"></span><span class="ob-menu__texto">Anular pedido</span></button>
</div>

<script type="module">
  document.getElementById("menu-fila").addEventListener("ob:seleccion", (e) => {
    const fila = e.detail.contexto.objetivo;                  // donde se hizo clic derecho
    if (e.detail.valor === "copiar") Obsidiana.copiar(fila.dataset.id);
  });
</script>
```

### Elegir varias sin que se cierre

Las casillas dejan el menú abierto y la tabla cambia detrás. Un radio también, con data-mantener.

```html
<button type="button" class="ob-boton ob-boton--secundario" data-ob-menu="menu-columnas"><span data-icono="columnas"></span>Columnas<span class="ob-boton__chevron" data-icono="chevron-abajo" data-tamano="14"></span></button>
<div class="ob-menu" id="menu-columnas" hidden>
  <button type="button" class="ob-menu__elemento" role="menuitemcheckbox" aria-checked="true"><span class="ob-menu__texto">Entrega</span></button>
  <button type="button" class="ob-menu__elemento" role="menuitemcheckbox" aria-checked="true"><span class="ob-menu__texto">Responsable</span></button>
  <button type="button" class="ob-menu__elemento" role="menuitemcheckbox" aria-checked="false"><span class="ob-menu__texto">Ciudad</span></button>
  <div class="ob-menu__separador" role="separator"></div>
  <div role="group" aria-label="Alto de las filas">
    <div class="ob-menu__etiqueta">Alto de las filas</div>
    <button type="button" class="ob-menu__elemento" role="menuitemradio" aria-checked="true" data-mantener><span class="ob-menu__texto">Normal</span></button>
    <button type="button" class="ob-menu__elemento" role="menuitemradio" aria-checked="false" data-mantener><span class="ob-menu__texto">Compacta</span></button>
  </div>
</div>

<script type="module">
  document.getElementById("menu-columnas").addEventListener("ob:seleccion", (e) => {
    const { valor, marcado } = e.detail; // «Ciudad», true
    console.log(valor, marcado); // aquí se muestra o se esconde tu columna
  });
</script>
```

### Popover

Para una tarea corta sin salir de la pantalla. El foco entra, y al cerrar vuelve al botón.

```html
<button type="button" class="ob-boton ob-boton--secundario" data-ob-popover="pop-compartir"><span data-icono="compartir"></span>Compartir</button>
<div class="ob-popover" id="pop-compartir" aria-labelledby="pop-titulo" data-alinear="end" style="width: 320px" hidden>
  <p class="ob-popover__titulo" id="pop-titulo">Compartir el pedido</p>
  <p class="ob-popover__texto">Quien tenga el enlace podrá verlo, pero no editarlo.</p>
  <div class="ob-entrada-caja" style="margin-top: 12px"><input class="ob-entrada ob-entrada--codigo" value="obsidiana.local/p/PE-26014" readonly aria-label="Enlace"><span class="ob-entrada-caja__accion"><button type="button" class="ob-boton ob-boton--icono ob-boton--sm" aria-label="Copiar enlace" data-ob-copiar data-texto="obsidiana.local/p/PE-26014"><span data-icono="copiar"></span></button></span></div>
  <div class="ob-popover__pie"><button type="button" class="ob-boton ob-boton--fantasma ob-boton--sm" data-ob-cerrar>Cerrar</button></div>
</div>
```

### Pista

Dice lo que el icono no dice, con su tecla. Sale a los 450 ms y, al recorrer la fila, las siguientes al instante.

```html
<div class="ob-acciones">
  <button type="button" class="ob-boton ob-boton--icono ob-boton--borde" aria-label="Actualizar" data-ob-pista="Actualizar" data-ob-atajo="U"><span data-icono="actualizar"></span></button>
  <button type="button" class="ob-boton ob-boton--icono ob-boton--borde" aria-label="Comentarios" data-ob-pista="Comentarios" data-pista-secundario="3 sin leer"><span data-icono="comentario"></span></button>
  <button type="button" class="ob-boton ob-boton--icono ob-boton--borde" aria-label="Copiar enlace" data-ob-pista="Copiar enlace" data-ob-atajo="C" data-ob-copiar data-texto="obsidiana.local/p/PE-26014"><span data-icono="enlace"></span></button>
</div>
```

### Tarjeta emergente

Lo justo para no tener que abrir el cliente. Sale al detenerse sobre el nombre o al llegar con Tab.

```html
<p>El pedido de <a class="ob-enlace" href="#pantalla-pedidos" data-ob-emergente="ficha-altamira">Altamira</a> sale mañana a las 6.</p>
<div class="ob-tarjeta-emergente" id="ficha-altamira" hidden>
  <div class="ob-tarjeta-emergente__cabeza"><span class="ob-avatar ob-avatar--lg ob-avatar--empresa" data-tono="1">AL</span><div><p class="ob-tarjeta-emergente__titulo">Altamira</p><p class="ob-tarjeta-emergente__texto">Bogotá, cliente desde 2019</p></div></div>
  <dl class="ob-tarjeta-emergente__datos"><div><dt>Pedidos</dt><dd>16</dd></div><div><dt>Abiertos</dt><dd>2</dd></div><div><dt>Por cobrar</dt><dd>USD 44.815</dd></div></dl>
</div>
```

- Sí: Decir en la pista lo que el icono no dice, con su tecla
- Sí: Lo peligroso al final del menú y separado
- No: Información indispensable dentro de una pista: con el dedo no existe
- No: Un menú de una sola opción

Teclado: `↓` abre el menú y recorre. La inicial salta a su opción · `→` entra al submenú · `←` sale del submenú · `Escape` cierra y devuelve el foco · `Mayús+F10` menú de clic derecho.

## Ventanas

Crecen desde lo que las abrió y al cerrar vuelven ahí. Un solo velo, un solo desenfoque.

### Ventana de detalle

Un objeto completo sin perder la lista de atrás. Sale de su fila y al cerrar vuelve a ella: tócala.

```html
<button type="button" class="ob-boton ob-boton--secundario" data-ob-abrir="ventana-ejemplo">Abrir el pedido PE-26014</button>
<div class="ob-ventana" id="ventana-ejemplo" hidden>
  <div class="ob-ventana__encabezado">
    <div class="ob-ventana__titulos">
      <div class="ob-ventana__antetitulo"><span class="ob-codigo">PE-26014</span><span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>En curso</span></div>
      <h2 class="ob-ventana__titulo">Altamira, paneles acústicos</h2>
    </div>
    <div class="ob-ventana__acciones">
      <button type="button" class="ob-boton ob-boton--icono" aria-label="Más opciones"><span data-icono="mas-opciones"></span></button>
      <button type="button" class="ob-boton ob-boton--icono" aria-label="Cerrar" data-ob-cerrar><span data-icono="cerrar"></span></button>
    </div>
  </div>
  <div class="ob-ventana__cuerpo">
    <div class="ob-ventana__carril">
      <div class="ob-ventana__pestanas" role="tablist" aria-label="Secciones" data-ob-pestanas>
        <button type="button" class="ob-ventana__pestana" role="tab" aria-selected="true" aria-controls="ve-general"><span data-icono="documento"></span>General</button>
        <button type="button" class="ob-ventana__pestana" role="tab" aria-selected="false" aria-controls="ve-entrega"><span data-icono="camion"></span>Entrega</button>
        <button type="button" class="ob-ventana__pestana" role="tab" aria-selected="false" aria-controls="ve-adjuntos"><span data-icono="adjunto"></span>Adjuntos<span class="ob-ventana__cuenta">3/7</span></button>
      </div>
      <dl class="ob-ventana__resumen"><div><dt>Cantidad</dt><dd>412 unidades</dd></div><div><dt>Valor</dt><dd>USD 12.480</dd></div><div><dt>Entrega</dt><dd>23 dic 2026</dd></div></dl>
    </div>
    <div class="ob-ventana__contenido">
      <div class="ob-ventana__panel" id="ve-general">
        <div class="ob-formulario" style="--columnas: 2">
          <div class="ob-campo ob-formulario__ancho"><label class="ob-etiqueta" for="ve-cliente">Cliente</label><input class="ob-entrada" id="ve-cliente" value="Altamira"></div>
          <div class="ob-campo"><label class="ob-etiqueta" for="ve-producto">Producto</label><input class="ob-entrada" id="ve-producto" value="Paneles acústicos"></div>
          <div class="ob-campo"><label class="ob-etiqueta" for="ve-cantidad">Cantidad</label><div class="ob-entrada-caja"><input class="ob-entrada ob-entrada--cifras" id="ve-cantidad" value="412"><span class="ob-entrada-caja__sufijo">u</span></div></div>
          <div class="ob-campo"><label class="ob-etiqueta" for="ve-orden">Orden de compra</label><input class="ob-entrada ob-entrada--codigo" id="ve-orden" value="OC-7731"></div>
          <div class="ob-campo"><label class="ob-etiqueta" for="ve-responsable">Responsable</label><input class="ob-entrada" id="ve-responsable" value="Ana Navarro"></div>
          <div class="ob-campo ob-formulario__ancho"><label class="ob-etiqueta" for="ve-nota">Nota para bodega</label><textarea class="ob-area" id="ve-nota" rows="3">Entregar por la portería de la calle 80, en la mañana.</textarea></div>
        </div>
      </div>
      <div class="ob-ventana__panel" id="ve-entrega" hidden>
        <ol class="ob-linea-tiempo">
          <li class="ob-hito" data-tono="verde"><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">Pedido confirmado</p><p class="ob-hito__meta">2 nov 2026 · 9:14</p></div></li>
          <li class="ob-hito" data-tono="vivo" data-vivo><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">En fabricación</p><p class="ob-hito__meta">Desde el 6 nov</p></div></li>
          <li class="ob-hito" data-previsto><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">Entrega prevista</p><p class="ob-hito__meta">23 dic 2026</p></div></li>
        </ol>
      </div>
      <div class="ob-ventana__panel" id="ve-adjuntos" hidden><p class="ob-texto-2">Han llegado 3 de los 7 documentos.</p></div>
    </div>
  </div>
  <div class="ob-ventana__pie">
    <span class="ob-ventana__nota"><kbd class="ob-tecla ob-tecla--sm">Esc</kbd>cierra</span>
    <div class="ob-ventana__pie-acciones"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar>Cancelar</button><button type="button" class="ob-boton ob-boton--primario" data-ob-cerrar>Guardar cambios</button></div>
  </div>
</div>
```

### Diálogo

Una sola tarea corta, de 480 px. Al publicar, la nota cae en la lista.

```html
<button type="button" class="ob-boton ob-boton--secundario" data-ob-abrir="dialogo-nota"><span data-icono="comentario"></span>Nueva nota</button>
<div class="ob-dialogo" id="dialogo-nota" hidden>
  <div class="ob-dialogo__encabezado"><h2 class="ob-dialogo__titulo">Nueva nota</h2><p class="ob-dialogo__descripcion">La verán todas las personas del pedido.</p></div>
  <div class="ob-dialogo__cuerpo"><div class="ob-campo"><label class="ob-etiqueta" for="dn-texto">Nota</label><textarea class="ob-area" id="dn-texto" rows="3"></textarea></div></div>
  <div class="ob-dialogo__pie"><div class="ob-dialogo__pie-acciones"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar>Cancelar</button><button type="button" class="ob-boton ob-boton--primario" data-ob-cerrar>Publicar nota</button></div></div>
  <button type="button" class="ob-boton ob-boton--icono ob-boton--sm ob-dialogo__cerrar" aria-label="Cerrar" data-ob-cerrar><span data-icono="cerrar"></span></button>
</div>
```

### Antes de algo sin vuelta atrás

Dice qué va a pasar y a quién afecta. No se cierra tocando afuera.

```html
<button type="button" class="ob-boton ob-boton--destructivo-suave" id="vc-eliminar">Eliminar pedido</button>

<script type="module">
  const boton = document.getElementById("vc-eliminar");
  boton.addEventListener("click", async () => {
    const si = await Obsidiana.confirmar({
      titulo: "¿Eliminar el pedido PE-26014?",
      descripcion: "Se borra con sus 3 documentos y Altamira deja de verlo. No se puede recuperar.",
      textoConfirmar: "Eliminar pedido",
      textoCancelar: "Dejarlo como está",
      peligro: true,
      desde: boton
    });
    if (si) Obsidiana.aviso({ titulo: "Pedido PE-26014 eliminado" });
  });
</script>
```

### Lo que se crea

Al guardar, la ventana no se cierra: se vuelve la fila nueva y las demás le abren campo. Pruébalo con «Nuevo pedido».

```html
<button type="button" class="ob-boton ob-boton--primario" data-ob-abrir="dialogo-crear"><span data-icono="nuevo"></span>Nuevo pedido</button>
<div class="ob-dialogo" id="dialogo-crear" hidden>
  <div class="ob-dialogo__encabezado"><h2 class="ob-dialogo__titulo">Nuevo pedido</h2><p class="ob-dialogo__descripcion">Lo demás se llena después, en la misma fila.</p></div>
  <div class="ob-dialogo__cuerpo"><div class="ob-formulario" style="--columnas: 2">
    <div class="ob-campo ob-formulario__ancho"><label class="ob-etiqueta" for="dc-cliente">Cliente</label><div class="ob-selector-caja"><select class="ob-selector" id="dc-cliente" data-ob-selector><option>Altamira</option><option>Brisa Textil</option><option>Corvel Industrial</option><option selected>Nordika</option><option>Tessera Diseño</option></select></div></div>
    <div class="ob-campo"><label class="ob-etiqueta" for="dc-cantidad">Cantidad</label><div class="ob-numero" data-ob-numero><input class="ob-entrada" id="dc-cantidad" type="number" value="120" min="1" step="10" required data-error="Pon al menos una"></div></div>
    <div class="ob-campo"><label class="ob-etiqueta" for="dc-entrega">Entrega</label><div class="ob-fecha" data-ob-fecha data-valor="2027-01-15"><input class="ob-entrada" id="dc-entrega" placeholder="dd/mm/aaaa" required data-error="Ponle una fecha de entrega"></div></div>
  </div></div>
  <div class="ob-dialogo__pie"><div class="ob-dialogo__pie-acciones"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar>Cancelar</button><button type="button" class="ob-boton ob-boton--primario" id="crear">Crear pedido</button></div></div>
</div>

<script type="module">
  /** La tuya: pone el pedido en su sitio de la lista y devuelve la fila. */
  const agregarFila = (cliente) => {
    const fila = Object.assign(document.createElement("div"), { className: "ob-lista__elemento", textContent: cliente });
    document.querySelector('[data-ob-abrir="dialogo-crear"]').after(fila);
    return fila;
  };
  document.getElementById("crear").addEventListener("click", () => {
    const fila = agregarFila(document.getElementById("dc-cliente").value);
    Obsidiana.modal.cerrar("dialogo-crear", { hacia: fila }); // la ventana se convierte en ella
  });
</script>
```

### Panel lateral

Para consultar algo de al lado sin soltar lo que se está haciendo. Entra por el borde y sale por el mismo sitio.

```html
<button type="button" class="ob-boton ob-boton--secundario" data-ob-abrir="cajon-actividad"><span data-icono="historial"></span>Actividad</button>
<div class="ob-cajon" id="cajon-actividad" hidden>
  <div class="ob-cajon__encabezado"><div class="ob-cajon__titulos"><h2 class="ob-cajon__titulo">Actividad</h2><p class="ob-cajon__descripcion">Últimos cambios del pedido PE-26014</p></div><button type="button" class="ob-boton ob-boton--icono" aria-label="Cerrar" data-ob-cerrar><span data-icono="cerrar"></span></button></div>
  <div class="ob-cajon__cuerpo">
    <ol class="ob-linea-tiempo">
      <li class="ob-hito" data-tono="acento"><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">Ana Navarro aprobó el presupuesto</p><p class="ob-hito__meta">Hoy · 10:42</p></div></li>
      <li class="ob-hito" data-tono="verde"><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">Llegó la entrega parcial</p><p class="ob-hito__meta">Ayer · 16:05</p><p class="ob-hito__texto">120 de 412 unidades.</p></div></li>
      <li class="ob-hito ob-hito--plegado"><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__meta">4 cambios automáticos</p></div></li>
      <li class="ob-hito"><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">Pedido creado</p><p class="ob-hito__meta">2 nov 2026</p></div></li>
    </ol>
  </div>
  <div class="ob-cajon__pie"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar>Cerrar</button></div>
</div>
```

- Sí: El botón que confirma repite la acción: «Eliminar pedido»
- Sí: Guardar lo escrito si se cierra sin querer
- No: Una ventana encima de otra
- No: Preguntar «¿Está seguro?» por algo que se puede deshacer: hazlo y ofrece «Deshacer»

Teclado: `Escape` cierra y vuelve a donde estabas · `Tab` recorre lo de adentro, sin salirse · `Enter` en una alerta, «Dejarlo como está»: nunca el botón rojo.

## Avisos y procesos

Lo que ya pasó, un aviso. Lo que está pasando, un proceso. Lo que falta atender, en la página.

### La campana

Guarda lo que terminó mientras mirabas otra cosa, con su acción viva. Ctrl Z deshace lo último.

```html
<button type="button" class="ob-boton ob-boton--icono" data-ob-bandeja aria-label="Pendientes"><span data-icono="campana"></span></button>

<script type="module">
  // Con una campana en la página, el proceso o el aviso que dejó algo por hacer se recoge solo en ella.
  // También se le puede dejar algo:
  Obsidiana.bandeja.dejar({
    titulo: "Pedidos.xlsx está listo",
    detalle: "48 filas",
    accion: { texto: "Abrir", hacer: () => Obsidiana.aviso({ titulo: "Aquí se abre el archivo" }) }
  });
</script>
```

### Proceso

La cápsula se desprende del botón y viaja abajo: se sigue trabajando. Tócala para recoger los pasos o volver a verlos.

```js
const p = Obsidiana.proceso({
  titulo: "Exportando 48 pedidos",
  desde: boton,
  pasos: ["Reunir los datos", "Armar el archivo", "Guardar"]
});
p.avanzar("48 filas");               // pasa al siguiente paso
p.valor(0.6, "29 de 48");            // el avance del paso actual
p.listo("Pedidos.xlsx", { texto: "Abrir", hacer: abrir });
p.error("No hay conexión", { texto: "Reintentar", hacer: otraVez });
```

### Avisos

Salen abajo a la derecha, uno delante de otro. Pasa el cursor y la pila se abre: mientras tanto, el tiempo se detiene.

```js
Obsidiana.aviso({ titulo: "Pedido anulado", accion: { texto: "Deshacer", hacer: reactivar } });
Obsidiana.aviso({ titulo: "No se guardó", descripcion: "Se cortó la conexión", tono: "error" });
```

### Aviso en línea

Se queda en la página hasta que se resuelva. Al resolverlo, dice cómo quedó.

```html
<div class="ob-pila">
  <div class="ob-banner" data-tono="ambar" role="status"><span class="ob-banner__icono"><span data-icono="alerta"></span></span><div class="ob-banner__cuerpo"><p class="ob-banner__titulo">3 pedidos sin fecha de entrega</p><p class="ob-banner__texto">Sin fecha no salen en el cronograma.</p></div><div class="ob-banner__acciones"><button type="button" class="ob-boton ob-boton--secundario ob-boton--sm">Ponerles fecha</button></div></div>
  <div class="ob-banner" role="status"><span class="ob-banner__icono"><span data-icono="info"></span></span><div class="ob-banner__cuerpo"><p class="ob-banner__texto">Los precios se actualizan esta noche a las 11.</p></div></div>
</div>
```

### Avance

Con número cuando se sabe cuánto falta. Si no se sabe, sin número.

```html
<div class="ob-pila">
  <div class="ob-progreso-caja"><div class="ob-progreso-caja__cabeza"><span>Importando pedidos</span><span>64 %</span></div><div class="ob-progreso" role="progressbar" aria-label="Importando pedidos" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" style="--valor: 0.64" data-vivo><span class="ob-progreso__barra"></span></div></div>
  <div class="ob-progreso-caja"><div class="ob-progreso-caja__cabeza"><span>Leyendo el archivo</span></div><div class="ob-progreso ob-progreso--fina" data-estado="indeterminado" role="progressbar" aria-label="Leyendo el archivo"><span class="ob-progreso__barra"></span></div></div>
  <div class="ob-acciones">
    <span class="ob-anillo-caja"><svg class="ob-anillo ob-anillo--lg" viewBox="0 0 36 36" style="--valor: 0.72" role="img" aria-label="72 %"><circle class="ob-anillo__carril" cx="18" cy="18" r="15" pathLength="100"/><circle class="ob-anillo__arco" cx="18" cy="18" r="15" pathLength="100"/></svg><span class="ob-anillo-caja__valor">72 %</span></span>
    <span class="ob-texto-2">Cupo usado</span>
    <svg class="ob-anillo ob-anillo--sm" viewBox="0 0 36 36" style="--valor: 0.4" role="img" aria-label="40 %"><circle class="ob-anillo__carril" cx="18" cy="18" r="15" pathLength="100"/><circle class="ob-anillo__arco" cx="18" cy="18" r="15" pathLength="100"/></svg>
    <span class="ob-texto-2">2 de 5 documentos</span>
  </div>
</div>
```

### Mientras carga

Con la forma de lo que viene, para que nada salte cuando llegue.

```html
<div class="ob-esqueletos" aria-busy="true" aria-label="Cargando">
  <span class="ob-esqueleto ob-esqueleto--titulo" style="width: 40%"></span>
  <span class="ob-esqueleto ob-esqueleto--cifra" style="width: 132px"></span>
  <span class="ob-esqueleto" style="width: 92%"></span>
  <span class="ob-esqueleto" style="width: 64%"></span>
</div>
<!-- y lo que llega ocupa lo mismo -->
<div>
  <p class="ob-t-etiqueta ob-texto-3">Por cobrar</p>
  <p class="ob-t-cifra-2">USD 130.065</p>
  <p class="ob-texto-2">De 6 clientes.<br>El que más debe es Altamira.</p>
</div>
<span class="ob-acciones ob-texto-2"><span class="ob-indicador" role="status" aria-label="Cargando"></span>Consultando existencias</span>
```

- Sí: Decir qué falló y qué hacer: «Se cortó la conexión. Reintentar»
- Sí: «Deshacer» en lugar de preguntar antes
- No: Un aviso que desaparece con algo que hay que hacer: va en línea
- No: «Operación exitosa»: di qué quedó hecho

Teclado: `Ctrl+Z` deshace lo último, aunque su aviso ya no esté · `F6` lleva el foco a los avisos · `Escape` recoge el proceso abierto.

## Navegación

El guion bajo dice siempre dónde estás: en el menú, en las pestañas y en los pasos.

### Paleta de comandos

Ir a cualquier parte y hacer casi todo sin soltar el teclado. Encuentra aunque falten letras: escribe tú en ella.

```html
<button type="button" class="ob-buscador" data-ob-paleta-abrir><span data-icono="buscar"></span><span class="ob-buscador__texto">Buscar o ir a…</span><span class="ob-buscador__atajo"><kbd class="ob-tecla ob-tecla--sm" data-ob-mod>Ctrl</kbd><kbd class="ob-tecla ob-tecla--sm">K</kbd></span></button>

<script type="module">
  const pedidos = [{ id: "PE-26014", cliente: "Altamira" }, { id: "PE-26015", cliente: "Nordika" }]; // los tuyos
  Obsidiana.paleta.registrar({
    titulo: "Pedidos",
    elementos: pedidos.map((p) => ({ titulo: `Pedido ${p.id} de ${p.cliente}`, icono: "documento", alElegir: () => Obsidiana.aviso({ titulo: `Aquí se abre ${p.id}` }) }))
  });
</script>
```

### Secciones

Las de una página larga, fijas arriba. El guion avanza a medida que se lee: desplaza la caja o toca una.

```html
<div class="ob-tarjeta" tabindex="0" role="region" aria-label="Ajustes de la empresa" style="height: 300px; overflow: hidden auto; background-color: var(--sup-1)">
  <nav class="ob-subnav" aria-label="Secciones" data-ob-secciones>
    <a class="ob-subnav__enlace" href="#sc-empresa">Empresa</a>
    <a class="ob-subnav__enlace" href="#sc-facturas">Facturas</a>
    <a class="ob-subnav__enlace" href="#sc-avisos">Avisos</a>
    <a class="ob-subnav__enlace" href="#sc-equipo">Equipo</a>
  </nav>
  <section class="ob-tarjeta__cuerpo" id="sc-empresa"><h4 class="ob-t-titulo-tarjeta">Empresa</h4>
    <dl class="ob-descripcion ob-descripcion--filas"><div class="ob-descripcion__par"><dt>Nombre</dt><dd>Subproceso</dd></div><div class="ob-descripcion__par"><dt>Ciudad</dt><dd>Bogotá</dd></div><div class="ob-descripcion__par"><dt>Moneda</dt><dd>Dólar</dd></div></dl></section>
  <section class="ob-tarjeta__cuerpo" id="sc-facturas"><h4 class="ob-t-titulo-tarjeta">Facturas</h4>
    <dl class="ob-descripcion ob-descripcion--filas"><div class="ob-descripcion__par"><dt>Numeración</dt><dd data-codigo>FV-2232</dd></div><div class="ob-descripcion__par"><dt>Plazo</dt><dd>30 días</dd></div><div class="ob-descripcion__par"><dt>Copia a</dt><dd>Finanzas</dd></div></dl></section>
  <section class="ob-tarjeta__cuerpo" id="sc-avisos"><h4 class="ob-t-titulo-tarjeta">Avisos</h4>
    <dl class="ob-descripcion ob-descripcion--filas"><div class="ob-descripcion__par"><dt>Pedido nuevo</dt><dd>Al momento</dd></div><div class="ob-descripcion__par"><dt>Pago recibido</dt><dd>Al momento</dd></div><div class="ob-descripcion__par"><dt>Resumen</dt><dd>Lunes a las 7</dd></div></dl></section>
  <section class="ob-tarjeta__cuerpo" id="sc-equipo" style="min-height: 200px"><h4 class="ob-t-titulo-tarjeta">Equipo</h4>
    <dl class="ob-descripcion ob-descripcion--filas"><div class="ob-descripcion__par"><dt>Personas</dt><dd data-cifras>14</dd></div><div class="ob-descripcion__par"><dt>Administran</dt><dd>Ana Navarro y Bruno Salas</dd></div></dl></section>
</div>
```

### Pasos

Para algo que se hace una vez y en orden. El guion marca el paso donde estás y el surco se llena al terminarlo.

```html
<ol class="ob-pasos" id="importar" aria-label="Importar pedidos">
  <li class="ob-paso" data-estado="completado"><span class="ob-paso__marca"></span><span class="ob-paso__texto"><span class="ob-paso__titulo">Archivo</span><span class="ob-paso__descripcion">pedidos.xlsx</span></span></li>
  <li class="ob-paso" data-estado="actual" aria-current="step"><span class="ob-paso__marca"></span><span class="ob-paso__texto"><span class="ob-paso__titulo">Columnas</span><span class="ob-paso__descripcion">12 de 14</span></span></li>
  <li class="ob-paso" data-estado="pendiente"><span class="ob-paso__marca"></span><span class="ob-paso__texto"><span class="ob-paso__titulo">Confirmar</span><span class="ob-paso__descripcion">Revisión final</span></span></li>
</ol>

<script type="module">
  function irAlPaso(n) {
    document.querySelectorAll("#importar .ob-paso").forEach((paso, i) => {
      paso.dataset.estado = i < n ? "completado" : i === n ? "actual" : "pendiente";
      paso.ariaCurrent = i === n ? "step" : null;
    });
  }
</script>
```

### Pestañas

El guion se estira de una a otra. Si no caben, la fila se desliza.

```html
<div class="ob-pila">
  <div>
  <div class="ob-pestanas" role="tablist" aria-label="Detalle del cliente" data-ob-pestanas>
    <button type="button" class="ob-pestana" role="tab" aria-selected="true" aria-controls="pt-resumen">Resumen</button>
    <button type="button" class="ob-pestana" role="tab" aria-selected="false" aria-controls="pt-abiertos">Abiertos<span class="ob-pestana__cuenta">2</span></button>
    <button type="button" class="ob-pestana" role="tab" aria-selected="false" aria-controls="pt-contactos">Contactos</button>
    <button type="button" class="ob-pestana" role="tab" aria-selected="false" aria-controls="pt-notas" disabled>Notas</button>
  </div>
  <div class="ob-panel-pestana" id="pt-resumen">
    <dl class="ob-descripcion" style="--columnas: 2"><div class="ob-descripcion__par"><dt>Pedidos desde octubre</dt><dd data-cifras>16</dd></div><div class="ob-descripcion__par"><dt>A tiempo</dt><dd data-cifras>100 %</dd></div><div class="ob-descripcion__par"><dt>Valor</dt><dd data-cifras>USD 307.906</dd></div><div class="ob-descripcion__par"><dt>Por cobrar</dt><dd data-cifras>USD 44.815</dd></div></dl>
  </div>
  <div class="ob-panel-pestana" id="pt-abiertos" hidden>
    <dl class="ob-descripcion" style="--columnas: 1"><div class="ob-descripcion__par"><dt>PE-26014 · 23 dic 2026</dt><dd>Paneles acústicos</dd></div><div class="ob-descripcion__par"><dt>PE-26040 · 30 dic 2026</dt><dd>Alfombra modular</dd></div></dl>
  </div>
  <div class="ob-panel-pestana" id="pt-contactos" hidden>
    <dl class="ob-descripcion" style="--columnas: 2"><div class="ob-descripcion__par"><dt>Compras</dt><dd>Laura Méndez</dd></div><div class="ob-descripcion__par"><dt>Finanzas</dt><dd>Iván Reyes</dd></div></dl>
  </div>
  <div class="ob-panel-pestana" id="pt-notas" hidden></div>
  </div>
</div>
```

### Acordeón

Lo que solo algunos necesitan leer. Con «uno», abrir otro cierra el anterior.

```html
<div class="ob-acordeon" data-ob-acordeon="uno">
  <div class="ob-acordeon__elemento"><h4><button type="button" class="ob-acordeon__disparador" aria-expanded="true" aria-controls="ac-pago">Condiciones de pago</button></h4><div class="ob-acordeon__panel" id="ac-pago" role="region"><div class="ob-acordeon__contenido"><p>30 % al confirmar y el saldo a 60 días de la entrega.</p></div></div></div>
  <div class="ob-acordeon__elemento"><h4><button type="button" class="ob-acordeon__disparador" aria-expanded="false" aria-controls="ac-plazos">Plazos</button></h4><div class="ob-acordeon__panel" id="ac-plazos" role="region"><div class="ob-acordeon__contenido"><p>De 4 a 6 semanas, según la cantidad.</p></div></div></div>
  <div class="ob-acordeon__elemento"><h4><button type="button" class="ob-acordeon__disparador" aria-expanded="false" aria-controls="ac-garantia">Garantía</button></h4><div class="ob-acordeon__panel" id="ac-garantia" role="region"><div class="ob-acordeon__contenido"><p>Dos años por defectos de fabricación.</p></div></div></div>
</div>
```

### Pasos en columna

Al lado de un formulario largo, o cuando cada paso lleva su explicación.

```html
<ol class="ob-pasos ob-pasos--vertical" aria-label="Abrir una bodega">
  <li class="ob-paso" data-estado="completado"><span class="ob-paso__marca"></span><span class="ob-paso__texto"><span class="ob-paso__titulo">Dirección</span><span class="ob-paso__descripcion">Zona franca, bodega 14</span></span></li>
  <li class="ob-paso" data-estado="completado"><span class="ob-paso__marca"></span><span class="ob-paso__texto"><span class="ob-paso__titulo">Horario</span><span class="ob-paso__descripcion">Lunes a sábado, de 6 a 18</span></span></li>
  <li class="ob-paso" data-estado="actual" aria-current="step"><span class="ob-paso__marca"></span><span class="ob-paso__texto"><span class="ob-paso__titulo">Quién la maneja</span><span class="ob-paso__descripcion">Al menos dos personas</span></span></li>
  <li class="ob-paso" data-estado="pendiente"><span class="ob-paso__marca"></span><span class="ob-paso__texto"><span class="ob-paso__titulo">Existencias</span><span class="ob-paso__descripcion">Se cuentan una vez, al abrir</span></span></li>
</ol>
```

### Línea de tiempo

Lo que hizo el sistema solo se pliega en una línea. Lo que hizo una persona se cuenta.

```html
<ol class="ob-linea-tiempo">
  <li class="ob-hito"><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">Ana Navarro creó el pedido</p><p class="ob-hito__meta">2 nov 2026, 8:12</p></div></li>
  <li class="ob-hito ob-hito--plegado"><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__meta">6 cambios automáticos</p></div></li>
  <li class="ob-hito" data-tono="verde"><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">Llegaron 120 de 412 unidades</p><p class="ob-hito__meta">21 dic 2026, 16:05</p></div></li>
  <li class="ob-hito" data-tono="vivo" data-vivo><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">El resto va en camino a Bogotá</p><p class="ob-hito__meta">Llega mañana temprano</p></div></li>
  <li class="ob-hito" data-previsto><span class="ob-hito__punto"></span><div class="ob-hito__cuerpo"><p class="ob-hito__titulo">Entrega y firma</p><p class="ob-hito__meta">23 dic 2026</p></div></li>
</ol>
```

### Miga

De dónde se viene. Lo de la izquierda siempre lleva a una página.

```html
<nav class="ob-miga" aria-label="Ubicación"><ol>
  <li><a class="ob-miga__enlace" href="#pantalla-panel">Ventas</a></li>
  <li class="ob-miga__sep" aria-hidden="true"><span data-icono="chevron-derecha" data-tamano="14"></span></li>
  <li><a class="ob-miga__enlace" href="#pantalla-pedidos">Pedidos</a></li>
  <li class="ob-miga__sep" aria-hidden="true"><span data-icono="chevron-derecha" data-tamano="14"></span></li>
  <li><span class="ob-miga__actual" aria-current="page">PE-26014</span></li>
</ol></nav>
```

### Paginación

Con cuántos hay en total. El cursor marca la página.

```html
<div class="ob-tabla__pie">
  <span class="ob-tabla__conteo"></span>
  <div class="ob-tabla__pie-derecha"><nav class="ob-paginacion" id="paginas" aria-label="Páginas"></nav></div>
</div>

<script type="module">
  const conteo = document.querySelector(".ob-tabla__conteo");
  const mostrar = (p) => (conteo.innerHTML = `<b>${p * 12 + 1}–${p * 12 + 12}</b> de 144 pedidos`);
  Obsidiana.paginacion("#paginas", { pagina: 3, total: 12, alCambiar: mostrar }); // se cuentan desde 0: esta es la 4
  mostrar(3);
</script>
```

- Sí: De dos a seis pestañas, con nombres de una o dos palabras
- Sí: Guardar la dirección: al recargar se vuelve al mismo sitio
- No: Pestañas para pasos que van en orden
- No: Esconder en un acordeón lo que casi todos necesitan leer

Teclado: `Ctrl+K` abre la paleta desde cualquier sitio · `Ctrl+B` pliega la barra lateral · `←` pestaña anterior · `→` pestaña siguiente.

## Estados

Cada estado tiene su forma, su color y su palabra. En blanco y negro también se entiende.

### Los seis estados

La forma lo dice primero y el color lo confirma. Quita el color: los seis se siguen distinguiendo.

```html
<span class="ob-estado" data-estado="pendiente"><span class="ob-glifo"></span>Pendiente</span>
<span class="ob-estado" data-estado="en-proceso"><span class="ob-glifo"></span>En proceso</span>
<span class="ob-estado" data-estado="en-curso" data-vivo><span class="ob-glifo"></span>En curso</span>
<span class="ob-estado" data-estado="completado"><span class="ob-glifo"></span>Completado</span>
<span class="ob-estado" data-estado="vencido"><span class="ob-glifo"></span>Vencido</span>
<span class="ob-estado" data-estado="anulado"><span class="ob-glifo"></span>Anulado</span>
```

### Cuando cambia

La forma vieja se aplasta hasta ser el guion y de ese guion se levanta la nueva.

```html
<span class="ob-estado" data-estado="en-curso" id="es-pedido"><span class="ob-glifo"></span>En curso</span>

<script type="module">
  // Cambian juntas la forma, el color y la palabra
  Obsidiana.estado("es-pedido", "completado", "Completado");
</script>
```

### En una lista

Sin caja. En una tabla de cincuenta filas, cincuenta cajas de color son ruido.

```html
<div class="ob-lista ob-lista--lineas">
  <div class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Altamira</p></div><div class="ob-lista__fin"><span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>En curso</span></div></div>
  <div class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Nordika</p></div><div class="ob-lista__fin"><span class="ob-estado" data-estado="pendiente"><span class="ob-glifo"></span>Pendiente</span></div></div>
  <div class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Brisa Textil</p></div><div class="ob-lista__fin"><span class="ob-estado" data-estado="completado"><span class="ob-glifo"></span>Completado</span></div></div>
  <div class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Lumen Andino</p></div><div class="ob-lista__fin"><span class="ob-estado" data-estado="en-proceso"><span class="ob-glifo"></span>En proceso</span></div></div>
</div>
```

### Insignias y contadores

Un dato corto al lado de un nombre. Hay ocho tonos y casi siempre basta el gris.

```html
<span class="ob-insignia">Borrador</span>
<span class="ob-insignia" data-tono="acento">Nuevo</span>
<span class="ob-insignia" data-tono="ambar">Vence hoy</span>
<span class="ob-insignia" data-tono="borde">v2.0</span>
<span class="ob-contador">3</span>
<span class="ob-contador ob-contador--suave">128</span>
```

### Fichas

Lo que está filtrando la pantalla. Se quitan una por una, y la cuenta cambia con ellas.

```html
<div class="ob-acciones">
  <span class="ob-ficha"><span class="ob-ficha__categoria">Cliente</span><span class="ob-ficha__valor">Altamira</span><button type="button" class="ob-ficha__cerrar" aria-label="Quitar filtro Cliente"><span data-icono="cerrar" data-tamano="12"></span></button></span>
  <span class="ob-ficha"><span class="ob-ficha__categoria">Estado</span><span class="ob-ficha__valor">En curso y 2 más</span><button type="button" class="ob-ficha__cerrar" aria-label="Quitar filtro Estado"><span data-icono="cerrar" data-tamano="12"></span></button></span>
</div>

<script type="module">
  document.querySelectorAll(".ob-ficha__cerrar").forEach((x) =>
    x.addEventListener("click", () => {
      const [ficha, caja] = [x.closest(".ob-ficha"), x.closest(".ob-acciones")];
      Obsidiana.movimiento.deslizar([...caja.children].filter((f) => f !== ficha), () => ficha.remove());
    })
  );
</script>
```

### Personas y empresas

Las personas en círculo, las empresas en cuadro. Tres tamaños: 40, 28 y 24.

```html
<div class="ob-lista">
  <div class="ob-lista__elemento"><span class="ob-avatar-caja"><span class="ob-avatar ob-avatar--lg">AN</span><span class="ob-avatar__estado" role="img" aria-label="Conectada"></span></span><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Ana Navarro</p><p class="ob-lista__subtitulo">Lleva 14 pedidos</p></div></div>
  <div class="ob-lista__elemento"><span class="ob-avatar ob-avatar--lg ob-avatar--empresa" data-tono="1">AL</span><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Altamira</p><p class="ob-lista__subtitulo">5 pedidos en diciembre</p></div><div class="ob-lista__fin"><span class="ob-avatares" role="img" aria-label="La siguen Bruno, Carla y 2 más"><span class="ob-avatar" data-tono="2">BS</span><span class="ob-avatar" data-tono="3">CR</span><span class="ob-avatar" data-tono="5">+2</span></span></div></div>
  <div class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Responsable</p></div><div class="ob-lista__fin"><span class="ob-avatar ob-avatar--sm" data-tono="2" aria-hidden="true">BS</span>Bruno Salas</div></div>
</div>
```

### Teclas

Estas cuatro funcionan en todo el catálogo. En un Mac, Ctrl se lee ⌘.

```html
<div class="ob-lista">
  <div class="ob-lista__elemento"><div class="ob-lista__cuerpo">Buscar o ir a</div><span class="ob-teclas"><kbd class="ob-tecla" data-ob-mod>Ctrl</kbd><kbd class="ob-tecla">K</kbd></span></div>
  <div class="ob-lista__elemento"><div class="ob-lista__cuerpo">Plegar la barra lateral</div><span class="ob-teclas"><kbd class="ob-tecla" data-ob-mod>Ctrl</kbd><kbd class="ob-tecla">B</kbd></span></div>
  <div class="ob-lista__elemento"><div class="ob-lista__cuerpo">Todas las teclas</div><kbd class="ob-tecla">?</kbd></div>
  <div class="ob-lista__elemento"><div class="ob-lista__cuerpo">Cerrar lo que está encima</div><kbd class="ob-tecla">Esc</kbd></div>
</div>
```

### Todavía no hay nada

El dibujo se traza una vez y el título termina en el cursor: aquí empieza lo que viene.

```html
<div class="ob-vacio ob-vacio--compacto">
  <span class="ob-vacio__dibujo" data-ilustracion="sin-datos"></span>
  <div class="ob-vacio__textos"><p class="ob-vacio__titulo">Aún no hay pedidos</p><p class="ob-vacio__descripcion">Importa un archivo o crea el primero.</p></div>
  <div class="ob-vacio__accion"><button type="button" class="ob-boton ob-boton--primario" data-texto-cargando="Importando" data-texto-listo="Importado"><span data-icono="importar"></span>Importar archivo</button></div>
</div>
```

### Código

En línea, o en un bloque que se pliega y se copia.

```html
<p>La referencia viaja en <code class="ob-codigo-linea">pedido.referencia</code> y nunca cambia.</p>
  <details class="ob-bloque-codigo" open>
    <summary class="ob-bloque-codigo__cabeza"><span class="ob-bloque-codigo__chevron" data-icono="chevron-derecha" data-tamano="14"></span>Respuesta<button type="button" class="ob-boton ob-boton--fantasma ob-boton--sm ob-bloque-codigo__copiar" data-ob-copiar>Copiar</button></summary>
    <pre class="ob-bloque-codigo__pre" tabindex="0"><code>{
  "referencia": "PE-26014",
  "cliente": "Altamira",
  "estado": "en-curso",
  "unidades": 412,
  "valor": 12480,
  "moneda": "USD",
  "entrega": "2026-12-23"
}</code></pre>
  </details>
```

- Sí: La misma palabra para el mismo estado en toda la herramienta
- Sí: Que parpadee solo lo que está pasando ahora mismo
- No: Un estado que dependa del color para entenderse
- No: Más de seis estados distintos en una pantalla

## Tarjetas y listas

Una tarjeta es un objeto: se abre, se elige o se lee sola. Lo demás se separa con espacio.

### Que se abre

Toda la tarjeta es el botón. Sube al acercarse, se asienta al pulsar y se convierte en su ventana.

```html
<div class="ob-rejilla" style="--columnas: 3; --columna-min: 240px">
  <button type="button" class="ob-tarjeta ob-tarjeta--interactiva" data-ob-abrir="informe-pedidos"><span class="ob-tarjeta__cuerpo"><span class="ob-cifra">
    <span class="ob-cifra__etiqueta">Pedidos de diciembre</span>
    <span class="ob-cifra__fila"><span class="ob-cifra__valor"><span class="ob-cifra__numero" data-ob-cifra="48">48</span></span><span class="ob-cifra__grafica"><span class="ob-sparkline" data-ob-grafica="sparkline" data-valores="11,12,7,10,12,9,7" data-etiquetas="S47,S48,S49,S50,S51,S52,S53" data-unidad="pedidos"></span></span></span>
    <span class="ob-cifra__contexto">18 siguen abiertos</span>
  </span></span></button>
  <button type="button" class="ob-tarjeta ob-tarjeta--interactiva" data-ob-abrir="informe-tiempo"><span class="ob-tarjeta__cuerpo"><span class="ob-cifra">
    <span class="ob-cifra__etiqueta">Entregas a tiempo</span>
    <span class="ob-cifra__fila"><span class="ob-cifra__valor"><span class="ob-cifra__numero" data-ob-cifra="90">90</span><span class="ob-cifra__unidad">%</span></span><span class="ob-cifra__grafica"><span class="ob-sparkline" data-ob-grafica="sparkline" data-valores="100,92,94,95,92,90,90" data-etiquetas="8 dic,10 dic,12 dic,15 dic,17 dic,19 dic,22 dic" data-unidad="%"></span></span></span>
    <span class="ob-cifra__contexto">27 llegaron y 3 se vencieron</span>
  </span></span></button>
  <button type="button" class="ob-tarjeta ob-tarjeta--interactiva" data-ob-abrir="informe-cobrar"><span class="ob-tarjeta__cuerpo"><span class="ob-cifra">
    <span class="ob-cifra__etiqueta">Por cobrar</span>
    <span class="ob-cifra__fila"><span class="ob-cifra__valor"><span class="ob-cifra__prefijo">USD</span><span class="ob-cifra__numero" data-ob-cifra="130065">130.065</span></span><span class="ob-cifra__grafica"><span class="ob-sparkline" data-ob-grafica="sparkline" data-valores="0,0,53,73,108,124,130" data-etiquetas="8 dic,10 dic,12 dic,15 dic,17 dic,19 dic,22 dic" data-prefijo="USD" data-unidad="mil"></span></span></span>
    <span class="ob-cifra__contexto">6 clientes, un tercio es de Altamira</span>
  </span></span></button>
</div>
<!-- La ventana de la primera. Las otras dos, igual: el id es el de data-ob-abrir -->
<div class="ob-dialogo" id="informe-pedidos" hidden>
  <div class="ob-dialogo__encabezado"><h2 class="ob-dialogo__titulo">Pedidos por semana</h2><p class="ob-dialogo__descripcion">48 en diciembre. 18 siguen abiertos.</p></div>
  <div class="ob-dialogo__cuerpo"><div class="ob-grafica" data-ob-grafica="barras" data-valores="12,12,11,12,7,10,12,9,7" data-etiquetas="S45,S46,S47,S48,S49,S50,S51,S52,S53" data-unidad="pedidos" data-resaltar="7" style="height: 200px" role="img" aria-label="Pedidos por semana; esta tiene 9"></div></div>
  <div class="ob-dialogo__pie"><div class="ob-dialogo__pie-acciones"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar data-ob-foco-inicial>Cerrar</button></div></div>
</div>
```

### Que se elige

Por dentro es un radio: funciona con el teclado y viaja en el formulario. La elegida enciende su filo.

```html
<div class="ob-rejilla" role="radiogroup" aria-label="Forma de pago" style="--columnas: 3; --columna-min: 172px">
  <label class="ob-tarjeta ob-tarjeta--interactiva"><input type="radio" class="ob-solo-lector" name="tj-pago" value="contado"><span class="ob-tarjeta__cuerpo"><span class="ob-cifra ob-cifra--secundaria">
    <span class="ob-cifra__etiqueta">De contado</span>
    <span class="ob-cifra__fila"><span class="ob-cifra__valor"><span class="ob-cifra__prefijo">USD</span><span class="ob-cifra__numero">12.106</span></span></span>
    <span class="ob-cifra__contexto">3 % menos, hoy mismo</span>
  </span></span></label>
  <label class="ob-tarjeta ob-tarjeta--interactiva"><input type="radio" class="ob-solo-lector" name="tj-pago" value="30" checked><span class="ob-tarjeta__cuerpo"><span class="ob-cifra ob-cifra--secundaria">
    <span class="ob-cifra__etiqueta">A 30 días</span>
    <span class="ob-cifra__fila"><span class="ob-cifra__valor"><span class="ob-cifra__prefijo">USD</span><span class="ob-cifra__numero">12.480</span></span></span>
    <span class="ob-cifra__contexto">Vence el 21 de enero</span>
  </span></span></label>
  <label class="ob-tarjeta ob-tarjeta--interactiva"><input type="radio" class="ob-solo-lector" name="tj-pago" value="dos"><span class="ob-tarjeta__cuerpo"><span class="ob-cifra ob-cifra--secundaria">
    <span class="ob-cifra__etiqueta">En dos pagos</span>
    <span class="ob-cifra__fila"><span class="ob-cifra__valor"><span class="ob-cifra__prefijo">USD</span><span class="ob-cifra__numero">6.240</span></span></span>
    <span class="ob-cifra__contexto">Hoy y al entregar</span>
  </span></span></label>
</div>
```

### Por partes

Adentro se divide con una línea, no con otra tarjeta. Si no caben al lado, bajan.

```html
<section class="ob-tarjeta">
  <header class="ob-tarjeta__encabezado"><h2 class="ob-tarjeta__titulo">Despacho DS-1182</h2><span class="ob-tarjeta__meta">Sale a las 4:30</span></header>
  <div class="ob-tarjeta__partes">
    <div>
      <div class="ob-progreso-caja"><div class="ob-progreso-caja__cabeza"><span>Camión TKR 482</span><span>82 %</span></div><div class="ob-progreso" role="progressbar" aria-label="Camión TKR 482" aria-valuenow="82" aria-valuemin="0" aria-valuemax="100" style="--valor: 0.82"><span class="ob-progreso__barra"></span></div></div>
      <p class="ob-tarjeta__subtitulo" style="margin-top: var(--esp-3)">8,2 de 10 m³, 3 paradas</p>
    </div>
    <div>
      <div class="ob-progreso-caja"><div class="ob-progreso-caja__cabeza"><span>Camión WNX 107</span><span>45 %</span></div><div class="ob-progreso" role="progressbar" aria-label="Camión WNX 107" aria-valuenow="45" aria-valuemin="0" aria-valuemax="100" style="--valor: 0.45"><span class="ob-progreso__barra"></span></div></div>
      <p class="ob-tarjeta__subtitulo" style="margin-top: var(--esp-3)">4,5 de 10 m³, 1 parada</p>
    </div>
  </div>
</section>
```

### Tarjeta

Encabezado, cuerpo y pie. Cada parte es opcional.

```html
<section class="ob-tarjeta">
  <header class="ob-tarjeta__encabezado">
    <span class="ob-tarjeta__icono"><span data-icono="camion"></span></span>
    <h2 class="ob-tarjeta__titulo">En curso</h2>
    <span class="ob-tarjeta__meta">3 de 6</span>
    <div class="ob-tarjeta__acciones"><button type="button" class="ob-boton ob-boton--fantasma ob-boton--icono ob-boton--sm" aria-label="Más opciones"><span data-icono="mas-opciones"></span></button></div>
  </header>
  <div class="ob-tarjeta__cuerpo">
    <div class="ob-lista ob-lista--lineas">
      <div class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Lumen Andino</p><p class="ob-lista__subtitulo">Bogotá · 1.793 u</p></div><div class="ob-lista__fin"><span class="ob-estado" data-estado="en-curso" data-vivo><span class="ob-glifo"></span>Sale hoy</span></div></div>
      <div class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Ferrovía Sur</p><p class="ob-lista__subtitulo">Ciudad de Panamá · 1.000 u</p></div><div class="ob-lista__fin"><span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>Sale hoy</span></div></div>
      <div class="ob-lista__elemento"><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Altamira</p><p class="ob-lista__subtitulo">Bogotá · 412 u</p></div><div class="ob-lista__fin"><span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>Mañana</span></div></div>
    </div>
  </div>
  <footer class="ob-tarjeta__pie">6.635 unidades<button type="button" class="ob-boton ob-boton--fantasma ob-boton--sm" style="margin-left: auto">Ver los 6</button></footer>
</section>
```

### Ficha en filas

Para una columna angosta, o cuando los datos son muchos.

```html
<dl class="ob-descripcion ob-descripcion--filas">
  <div class="ob-descripcion__par"><dt>Material</dt><dd>Fieltro reciclado, 24 mm</dd></div>
  <div class="ob-descripcion__par"><dt>Medida</dt><dd data-cifras>60 × 120 cm</dd></div>
  <div class="ob-descripcion__par"><dt>Peso</dt><dd data-cifras>1,8 kg</dd></div>
  <div class="ob-descripcion__par"><dt>Por caja</dt><dd data-cifras>36 unidades</dd></div>
  <div class="ob-descripcion__par"><dt>Código</dt><dd data-codigo>AC-2460-GR</dd></div>
</dl>
```

### Lista

Cuando cada cosa se dice con un nombre y un dato. Con más datos, una tabla.

```html
<div class="ob-lista">
  <button type="button" class="ob-lista__elemento"><span class="ob-lista__icono"><span data-icono="documento"></span></span><span class="ob-lista__cuerpo"><span class="ob-lista__titulo">PE-26014 · Altamira</span><span class="ob-lista__subtitulo">412 u, entrega 23 dic</span></span><span class="ob-lista__fin"><span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>En curso</span></span></button>
  <button type="button" class="ob-lista__elemento" aria-current="true"><span class="ob-lista__icono"><span data-icono="documento"></span></span><span class="ob-lista__cuerpo"><span class="ob-lista__titulo">PE-26015 · Nordika</span><span class="ob-lista__subtitulo">260 u, entrega 29 dic</span></span><span class="ob-lista__fin"><span class="ob-estado" data-estado="pendiente"><span class="ob-glifo"></span>Pendiente</span></span></button>
  <button type="button" class="ob-lista__elemento"><span class="ob-lista__icono"><span data-icono="documento"></span></span><span class="ob-lista__cuerpo"><span class="ob-lista__titulo">PE-26016 · Brisa Textil</span><span class="ob-lista__subtitulo">940 u, entregado el 11 dic</span></span><span class="ob-lista__fin"><span class="ob-estado" data-estado="completado"><span class="ob-glifo"></span>Completado</span></span></button>
</div>
```

### Documentos

Cada fila es una pieza suelta, con lo que se puede hacer a la derecha.

```html
<ul class="ob-lista ob-lista--tarjetas">
  <li class="ob-lista__elemento"><span class="ob-lista__icono"><span data-icono="archivo-pdf"></span></span><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Factura FV-2231.pdf</p></div><div class="ob-lista__fin"><span class="ob-texto-3">240 KB</span><button type="button" class="ob-boton ob-boton--fantasma ob-boton--icono ob-boton--sm" aria-label="Descargar Factura FV-2231.pdf"><span data-icono="descargar"></span></button></div></li>
  <li class="ob-lista__elemento"><span class="ob-lista__icono"><span data-icono="archivo-excel"></span></span><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Lista de empaque.xlsx</p></div><div class="ob-lista__fin"><span class="ob-texto-3">38 KB</span><button type="button" class="ob-boton ob-boton--fantasma ob-boton--icono ob-boton--sm" aria-label="Descargar Lista de empaque.xlsx"><span data-icono="descargar"></span></button></div></li>
  <li class="ob-lista__elemento"><span class="ob-lista__icono"><span data-icono="firma"></span></span><div class="ob-lista__cuerpo"><p class="ob-lista__titulo">Recibido y firmado.pdf</p></div><div class="ob-lista__fin"><span class="ob-estado" data-estado="pendiente"><span class="ob-glifo"></span>Falta</span><button type="button" class="ob-boton ob-boton--fantasma ob-boton--icono ob-boton--sm" aria-label="Subir Recibido y firmado.pdf"><span data-icono="subir"></span></button></div></li>
</ul>
```

### Ficha técnica

El nombre del dato en gris y el dato en firme. Lo que no se sabe es una raya.

```html
<dl class="ob-descripcion" style="--columnas: 2">
  <div class="ob-descripcion__par"><dt>Cliente</dt><dd>Altamira</dd></div>
  <div class="ob-descripcion__par"><dt>Referencia</dt><dd data-codigo>PE-26014</dd></div>
  <div class="ob-descripcion__par"><dt>Producto</dt><dd>Paneles acústicos</dd></div>
  <div class="ob-descripcion__par"><dt>Valor</dt><dd data-cifras>USD 12.480</dd></div>
  <div class="ob-descripcion__par"><dt>Entrega</dt><dd data-cifras>23 dic 2026</dd></div>
  <div class="ob-descripcion__par"><dt>Quién lo recibió</dt><dd class="ob-vacio-valor">—</dd></div>
</dl>
```

### Separador

Casi nunca hace falta. Con una palabra, para dar otra salida.

```html
<div class="ob-pila" style="width: min(260px, 100%)">
  <button type="button" class="ob-boton ob-boton--secundario ob-boton--bloque"><span data-icono="importar"></span>Importar un archivo</button>
  <div class="ob-separador-texto">o</div>
  <button type="button" class="ob-boton ob-boton--fantasma ob-boton--bloque">Escribirlo a mano</button>
</div>
```

- Sí: Tarjetas del mismo alto cuando van en fila
- Sí: Una sola acción en el pie. Las demás, en el menú
- No: Una tarjeta por sección: el espacio ya las separa
- No: Una tarjeta entera que se abre y además tiene botones adentro

## Tablas

Se ordena, se filtra, se elige y se edita ahí mismo. Todo también con el teclado.

### Lo mínimo

Una tabla normal de HTML. El JavaScript le pone el orden, el teclado y las casillas.

```html
<div class="ob-tabla-marco" data-ob-tabla data-seleccionable id="bodegas">
  <div class="ob-tabla-desplazable">
    <table class="ob-tabla" aria-label="Bodegas">
      <thead><tr>
        <th data-elegir scope="col"></th>
        <th scope="col"><button type="button" class="ob-tabla__orden">Bodega</button></th>
        <th scope="col"><button type="button" class="ob-tabla__orden">Ciudad</button></th>
        <th data-id="cupo" data-alineacion="derecha" scope="col"><button type="button" class="ob-tabla__orden">Cupo</button></th>
        <th data-id="encargado" scope="col">Encargado</th>
      </tr></thead>
      <tbody>
        <tr data-fila data-id="norte"><td data-elegir></td><td>Bodega norte</td><td data-tono="secundario">Bogotá</td><td data-alineacion="derecha" data-editable="numero">4.200</td><td data-editable="lista" data-opciones="Ana Navarro,Bruno Salas,Carla Ríos">Ana Navarro</td></tr>
        <tr data-fila data-id="puerto"><td data-elegir></td><td>Patio del puerto</td><td data-tono="secundario">Cartagena</td><td data-alineacion="derecha" data-editable="numero">11.500</td><td data-editable="lista" data-opciones="Ana Navarro,Bruno Salas,Carla Ríos">Bruno Salas</td></tr>
        <tr data-fila data-id="sur"><td data-elegir></td><td>Centro sur</td><td data-tono="secundario">Cali</td><td data-alineacion="derecha" data-editable="numero">2.750</td><td data-editable="lista" data-opciones="Ana Navarro,Bruno Salas,Carla Ríos"></td></tr>
      </tbody>
    </table>
  </div>
</div>
```

### Buscar y filtrar

La barra entera: la búsqueda, los filtros con sus fichas y el conteo. Tocar un cliente o una ciudad también filtra.

```html
<div class="ob-pila">
  <div class="ob-barra-herramientas" role="toolbar" aria-label="Filtrar entregas">
    <div class="ob-entrada-caja ob-barra-herramientas__busqueda"><span class="ob-entrada-caja__icono"><span data-icono="buscar"></span></span><input class="ob-entrada" type="search" id="buscar-salidas" placeholder="Pedido, cliente o ciudad" aria-label="Buscar entregas"></div>
    <button type="button" class="ob-boton ob-boton--secundario" id="boton-filtros-salidas" data-ob-popover="filtros-salidas"><span data-icono="filtro"></span>Filtros<span class="ob-boton__contador" hidden>0</span></button>
    <div class="ob-fichas" id="fichas-salidas"></div>
    <div class="ob-barra-herramientas__derecha"><span class="ob-barra-herramientas__texto" id="cuantas-salidas" aria-live="polite">5 entregas</span></div>
  </div>
  <div class="ob-popover ob-popover--sin-relleno ob-filtros" id="filtros-salidas" aria-label="Filtros" data-ob-filtros data-fichas="#fichas-salidas" data-contador="#boton-filtros-salidas .ob-boton__contador" hidden>
    <div class="ob-filtros__cuerpo">
      <div class="ob-filtros__categorias">
        <button type="button" class="ob-filtros__categoria" data-categoria="cliente" aria-selected="true"><span data-icono="clientes"></span><span class="ob-filtros__categoria-texto">Cliente</span></button>
        <button type="button" class="ob-filtros__categoria" data-categoria="ciudad"><span data-icono="ubicacion"></span><span class="ob-filtros__categoria-texto">Ciudad</span></button>
      </div>
      <div class="ob-filtros__panel" data-categoria="cliente">
        <label class="ob-filtros__opcion"><span class="ob-casilla"><input type="checkbox" value="Altamira"></span><span class="ob-filtros__opcion-texto">Altamira</span></label>
        <label class="ob-filtros__opcion"><span class="ob-casilla"><input type="checkbox" value="Lumen Andino"></span><span class="ob-filtros__opcion-texto">Lumen Andino</span></label>
        <label class="ob-filtros__opcion"><span class="ob-casilla"><input type="checkbox" value="Nordika"></span><span class="ob-filtros__opcion-texto">Nordika</span></label>
      </div>
      <div class="ob-filtros__panel" data-categoria="ciudad">
        <label class="ob-filtros__opcion"><span class="ob-casilla"><input type="checkbox" value="Bogotá"></span><span class="ob-filtros__opcion-texto">Bogotá</span></label>
        <label class="ob-filtros__opcion"><span class="ob-casilla"><input type="checkbox" value="Lima"></span><span class="ob-filtros__opcion-texto">Lima</span></label>
        <label class="ob-filtros__opcion"><span class="ob-casilla"><input type="checkbox" value="Medellín"></span><span class="ob-filtros__opcion-texto">Medellín</span></label>
      </div>
    </div>
    <div class="ob-filtros__pie"><span class="ob-filtros__resumen">Sin filtros activos</span><button type="button" class="ob-boton ob-boton--fantasma ob-boton--sm" data-ob-filtros-limpiar>Limpiar</button><button type="button" class="ob-boton ob-boton--primario ob-boton--sm" data-ob-cerrar>Listo</button></div>
  </div>
  <div class="ob-tabla-marco" data-ob-tabla id="salidas">
    <div class="ob-tabla-desplazable">
      <table class="ob-tabla" aria-label="Entregas de esta semana">
        <thead><tr><th scope="col">Pedido</th><th scope="col" data-id="cliente">Cliente</th><th scope="col" data-id="ciudad">Ciudad</th><th scope="col">Entrega</th></tr></thead>
        <tbody>
          <tr data-fila data-id="PE-26014"><td data-codigo>PE-26014</td><td>Altamira</td><td>Bogotá</td><td data-tono="secundario">23 dic</td></tr>
          <tr data-fila data-id="PE-26024"><td data-codigo>PE-26024</td><td>Lumen Andino</td><td>Medellín</td><td data-tono="secundario">24 dic</td></tr>
          <tr data-fila data-id="PE-26029"><td data-codigo>PE-26029</td><td>Lumen Andino</td><td>Bogotá</td><td data-tono="secundario">22 dic</td></tr>
          <tr data-fila data-id="PE-26041"><td data-codigo>PE-26041</td><td>Nordika</td><td>Lima</td><td data-tono="secundario">19 dic</td></tr>
          <tr data-fila data-id="PE-26015"><td data-codigo>PE-26015</td><td>Nordika</td><td>Medellín</td><td data-tono="secundario">29 dic</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<script type="module">
  const { normalizar } = Obsidiana.utilidades;
  const [buscar, tabla, filtros, cuantas] = ["buscar-salidas", "salidas", "filtros-salidas", "cuantas-salidas"].map((id) => document.getElementById(id));
  let elegido = {}; // { cliente: ["Altamira"], ciudad: [...] }

  const filtrar = (quieta) => {
    const texto = normalizar(buscar.value);
    const pasa = ({ cells, textContent }) =>
      normalizar(textContent).includes(texto) &&
      (!elegido.cliente || elegido.cliente.includes(cells[1].textContent)) &&
      (!elegido.ciudad || elegido.ciudad.includes(cells[2].textContent));
    Obsidiana.tabla.filtrar(tabla, pasa, { quieta });
    const n = [...tabla.querySelectorAll("tr[data-fila]")].filter((f) => !f.hidden).length;
    cuantas.textContent = `${n} ${n === 1 ? "entrega" : "entregas"}`;
  };
  buscar.addEventListener("input", () => filtrar(true)); // mientras se escribe, las filas no se mueven
  filtros.addEventListener("ob:filtros", (e) => {
    elegido = e.detail.seleccion;
    filtrar();
  });
  // Tocar un dato lo vuelve filtro: el data-id de su columna es el data-categoria del filtro
  tabla.addEventListener("click", (e) => {
    const celda = e.target.closest("td");
    const columna = tabla.querySelectorAll("th")[celda?.cellIndex]?.dataset.id;
    if (columna) Obsidiana.filtros.poner(filtros, columna, celda.textContent, { desde: celda });
  });
</script>
```

### Totales que siguen a lo elegido

El total cae debajo de su columna. Elige filas y suma solo esas. Ctrl C las copia como las espera Excel.

```html
<div class="ob-tabla-marco" data-ob-tabla>
  <div class="ob-tabla-desplazable">
    <table class="ob-tabla" aria-label="Pedidos por facturar">
      <colgroup><col style="width: 46px"><col style="width: 88px"><col><col style="width: 88px"><col style="width: 104px"></colgroup>
      <thead><tr>
        <th data-elegir scope="col"></th><th scope="col">Pedido</th><th scope="col">Cliente</th>
        <th data-suma="u" data-alineacion="derecha" scope="col">Cantidad</th>
        <th data-suma="USD" data-alineacion="derecha" scope="col">Valor USD</th>
      </tr></thead>
      <tbody>
        <tr data-fila data-id="PE-26014"><td data-elegir></td><td data-codigo>PE-26014</td><td>Altamira</td><td data-alineacion="derecha">412</td><td data-alineacion="derecha">12.480</td></tr>
        <tr data-fila data-id="PE-26015"><td data-elegir></td><td data-codigo>PE-26015</td><td>Nordika</td><td data-alineacion="derecha">260</td><td data-alineacion="derecha">8.315</td></tr>
        <tr data-fila data-id="PE-26016"><td data-elegir></td><td data-codigo>PE-26016</td><td>Brisa Textil</td><td data-alineacion="derecha">940</td><td data-alineacion="derecha">31.900</td></tr>
        <tr data-fila data-id="PE-26018"><td data-elegir></td><td data-codigo>PE-26018</td><td>Ferrovía Sur</td><td data-alineacion="derecha">655</td><td data-alineacion="derecha">19.750</td></tr>
      </tbody>
      <tfoot><tr><td data-elegir></td><td colspan="2"><b data-ob-cuantas>4</b> pedidos</td><td data-total data-alineacion="derecha">2.267</td><td data-total data-alineacion="derecha">72.445</td></tr></tfoot>
    </table>
  </div>
</div>
```

### Cuentas donde va un número

En una celda de número o en un campo con data-ob-cuentas. El resultado asoma mientras se escribe y Enter lo deja puesto.

```html
<div class="ob-formulario" style="--columnas: 2">
  <div class="ob-campo"><label class="ob-etiqueta" for="t-cuenta-1">Valor con IVA</label><input class="ob-entrada" id="t-cuenta-1" value="12.480 + 19 %" data-ob-cuentas></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="t-cuenta-2">Con 5 % de descuento</label><input class="ob-entrada" id="t-cuenta-2" value="8.315 - 5 %" data-ob-cuentas></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="t-cuenta-3">Tres envíos iguales</label><input class="ob-entrada" id="t-cuenta-3" value="3 x 655" data-ob-cuentas></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="t-cuenta-4">Cajas de 24</label><input class="ob-entrada" id="t-cuenta-4" value="(412 + 260) / 24" data-ob-cuentas></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="t-cuenta-5">Falta por cobrar</label><input class="ob-entrada" id="t-cuenta-5" value="9.400 - 3.150" data-ob-cuentas></div>
  <div class="ob-campo"><label class="ob-etiqueta" for="t-cuenta-6">Comisión</label><input class="ob-entrada" id="t-cuenta-6" value="48.805 x 3 %" data-ob-cuentas></div>
</div>

<script type="module">
  const campo = document.getElementById("t-cuenta-1");
  campo.addEventListener("ob:cambio", (e) => console.log(e.detail.valor)); // el número, ya calculado

  // La misma cuenta, desde el código: 14851.2
  Obsidiana.utilidades.calcular("12.480 + 19 %");
</script>
```

### La celda dice en qué va

Cambia un cupo y mira el guion: parpadea mientras sube, se estira al quedar guardado y se parte si falló. Prueba con otra red.

```js
cupos.addEventListener("ob:editar", (e) => {
  const { id, columna, numero, esperar } = e.detail; // valor es lo que se lee, «9.100»; numero, 9100
  esperar(guardar(id, columna, numero)); // una promesa: la celda cuenta el resto
});

// Si falla vuelve el valor de antes, con un aviso para reintentar.
// Sin red el valor se queda y sube solo al volver:
document.addEventListener("ob:por-subir", (e) => {
  contexto.textContent = e.detail.cuantos ? `${e.detail.cuantos} por subir` : "";
});
```

### Lo nuevo cae en su sitio

Lo que creas se convierte en su fila. Lo que crea otra persona espera arriba, para no mover lo que estás leyendo.

```js
// La ventana, el botón o la ficha que se convierte en la fila
Obsidiana.tabla.recibir("recientes", fila, { desde: "ventana-nuevo" });

// De otra persona: un botón bajo el encabezado, «3 nuevos»
Obsidiana.tabla.llegaron("recientes", 3, () => filas);
```

### Un dato se vuelve filtro

Toca un cliente o una ciudad: el dato viaja hasta volverse la ficha y las demás filas cierran el hueco.

```js
// data-id del encabezado = data-categoria del filtro
entregas.addEventListener("click", (e) => {
  const celda = e.target.closest("td");
  const columna = entregas.querySelectorAll("th")[celda?.cellIndex]?.dataset.id;
  if (columna) Obsidiana.filtros.poner("filtros", columna, celda.textContent, { desde: celda });
});
document.addEventListener("ob:filtros", (e) => {
  const { cliente, ciudad } = e.detail.seleccion;
  Obsidiana.tabla.filtrar("entregas", ({ cells }) =>
    (!cliente || cliente.includes(cells[1].textContent)) && (!ciudad || ciudad.includes(cells[2].textContent)));
});

// En un menú de clic derecho sale solo, con «Solo Altamira» y «Todos menos Altamira»:
// <div role="group" data-ob-filtrar="filtros"></div>
```

### Vistas guardadas

Los filtros, el orden y las columnas con un nombre. El guion avisa que hay cambios sin guardar.

```html
<button type="button" class="ob-boton ob-boton--secundario" data-ob-menu="t-vistas"><span class="ob-vista-guardada" data-cambiada>Salen esta semana</span><span class="ob-boton__chevron" data-icono="chevron-abajo" data-tamano="14"></span></button>
<div class="ob-menu" id="t-vistas" hidden>
  <div class="ob-menu__etiqueta">Vistas</div>
  <button type="button" class="ob-menu__elemento" role="menuitemradio" aria-checked="true"><span class="ob-menu__cuerpo"><span>Salen esta semana</span><span class="ob-menu__descripcion">En curso, por fecha de entrega</span></span></button>
  <button type="button" class="ob-menu__elemento" role="menuitemradio" aria-checked="false"><span class="ob-menu__cuerpo"><span>Sin responsable</span><span class="ob-menu__descripcion">Pendientes, los más viejos primero</span></span></button>
  <div class="ob-menu__separador" role="separator"></div>
  <button type="button" class="ob-menu__elemento" role="menuitem"><span data-icono="guardar"></span><span class="ob-menu__texto">Guardar los cambios</span></button>
  <button type="button" class="ob-menu__elemento" role="menuitem"><span data-icono="nuevo"></span><span class="ob-menu__texto">Guardar como otra vista</span></button>
  <button type="button" class="ob-menu__elemento" role="menuitem"><span data-icono="deshacer"></span><span class="ob-menu__texto">Volver a como estaba</span></button>
</div>
```

### Miles de filas

Con más de 200, en el documento solo están las que se ven. Ordenar o buscar entre diez mil se siente igual que entre cuarenta.

```js
Obsidiana.tabla.poner("miles", filas); // elementos <tr>, en el orden en que van

// Mientras se escribe, sin deslizar
buscar.addEventListener("input", () => {
  const texto = Obsidiana.utilidades.normalizar(buscar.value);
  Obsidiana.tabla.filtrar("miles", (fila) => Obsidiana.utilidades.normalizar(fila.textContent).includes(texto), { quieta: true });
});
```

- Sí: Números a la derecha, texto a la izquierda, y la unidad en el título de la columna
- Sí: La primera columna fija cuando la tabla se desliza
- Sí: Cambiar tus datos cuando la promesa se cumpla, no antes
- No: Recortar un dato: la columna se ensancha o la tabla se desliza
- No: Botones de editar y borrar repetidos en cada fila
- No: Decir «guardado» antes de que el servidor conteste

Teclado: `↑` fila anterior; con Mayús, la va eligiendo · `↓` fila siguiente · `Espacio` elige la fila · `Ctrl+A` elige todas · `Ctrl+C` copia lo elegido, para Excel · `Enter` abre la fila, o edita la celda · `F2` edita la celda · `Supr` borra lo que dice la celda · `Ctrl+Z` deshace lo último · `Escape` suelta la selección o deja la celda como estaba.

## Cifras

Una manda y las demás acompañan. La unidad va pequeña y lo que cambió va en palabras.

### La que manda

Una pantalla responde una pregunta. Esa cifra ocupa el doble y su línea, lo que sobra. Las demás se apoyan en la misma base.

```html
<section class="ob-grupo-cifras" aria-label="Resumen de diciembre">
  <div class="ob-cifra" data-principal>
    <div class="ob-cifra__etiqueta">Entregado en diciembre</div>
    <div class="ob-cifra__fila">
      <div class="ob-cifra__valor"><span class="ob-cifra__numero" data-ob-cifra="13009">13.009</span><span class="ob-cifra__unidad">unidades</span></div>
      <div class="ob-cifra__grafica"><span class="ob-sparkline" data-ob-grafica="sparkline" data-nombre="Diciembre" data-valores="1384,3643,4726,5254,7155,9183,9302,10605,12332,12685,13009" data-comparacion-nombre="Noviembre" data-comparacion="402,3833,7569,8658,11653,14744,16989,17801,19944,22747,24696,27185,29493,30574,30574" data-etiquetas="2,4,6,8,10,12,14,16,18,20,22,24,26,28,30" data-eje="Día" data-unidad="unidades" aria-label="Lo entregado día a día, contra noviembre"></span></div>
    </div>
    <div class="ob-cifra__contexto"><span class="ob-delta" data-tono="rojo">−11.687</span>frente al 22 de noviembre</div>
  </div>
  <div class="ob-cifra">
    <div class="ob-cifra__etiqueta">Pedidos abiertos</div>
    <div class="ob-cifra__fila"><div class="ob-cifra__valor"><span class="ob-cifra__numero" data-ob-cifra="18">18</span></div></div>
    <div class="ob-cifra__contexto"><span class="ob-delta" data-tono="rojo">3</span>vencidos</div>
  </div>
  <div class="ob-cifra">
    <div class="ob-cifra__etiqueta">Por cobrar</div>
    <div class="ob-cifra__fila"><div class="ob-cifra__valor"><span class="ob-cifra__prefijo">USD</span><span class="ob-cifra__numero" data-ob-cifra="130065">130.065</span></div></div>
    <div class="ob-cifra__contexto">6 clientes</div>
  </div>
</section>
```

### Tira que filtra

Una bandeja hundida. La elegida sube y la tabla se queda con lo suyo: las filas que siguen se corren a su puesto.

```html
<div class="ob-pila">
  <div class="ob-tira" id="estados" role="group" aria-label="Filtrar por estado" data-ob-tira style="--columnas: 5">
    <button type="button" class="ob-tira__elemento" aria-pressed="true" data-valor="todos"><span class="ob-tira__etiqueta">Todos</span><span class="ob-tira__valor"><span class="ob-tira__numero" data-ob-cifra="5">5</span><span class="ob-tira__secundario">USD 76.705</span></span></button>
    <button type="button" class="ob-tira__elemento" aria-pressed="false" data-valor="pendiente"><span class="ob-tira__etiqueta"><span class="ob-glifo" data-forma="anillo" style="--ob-glifo: var(--ambar)"></span>Pendientes</span><span class="ob-tira__valor"><span class="ob-tira__numero" data-ob-cifra="1">1</span><span class="ob-tira__secundario">USD 8.315</span></span></button>
    <button type="button" class="ob-tira__elemento" aria-pressed="false" data-valor="en-proceso"><span class="ob-tira__etiqueta"><span class="ob-glifo" data-forma="medio" style="--ob-glifo: var(--acento)"></span>En proceso</span><span class="ob-tira__valor"><span class="ob-tira__numero" data-ob-cifra="1">1</span><span class="ob-tira__secundario">USD 4.260</span></span></button>
    <button type="button" class="ob-tira__elemento" aria-pressed="false" data-valor="en-curso"><span class="ob-tira__etiqueta"><span class="ob-glifo" data-forma="cursor" style="--ob-glifo: var(--cursor)"></span>En curso</span><span class="ob-tira__valor"><span class="ob-tira__numero" data-ob-cifra="1">1</span><span class="ob-tira__secundario">USD 12.480</span></span></button>
    <button type="button" class="ob-tira__elemento" aria-pressed="false" data-valor="completado"><span class="ob-tira__etiqueta"><span class="ob-glifo" data-forma="lleno" style="--ob-glifo: var(--verde)"></span>Completados</span><span class="ob-tira__valor"><span class="ob-tira__numero" data-ob-cifra="2">2</span><span class="ob-tira__secundario">USD 51.650</span></span></button>
  </div>
  <div class="ob-tabla-marco" id="pedidos" data-ob-tabla style="min-height: 270px">
    <div class="ob-tabla-desplazable">
      <table class="ob-tabla" aria-label="Pedidos">
        <colgroup><col style="width: 120px"><col style="width: 190px"><col style="width: 150px"><col style="width: 120px"><col style="width: 130px"><col style="width: 130px"></colgroup>
        <thead><tr><th scope="col">Pedido</th><th scope="col">Cliente</th><th scope="col">Estado</th><th scope="col" data-alineacion="derecha">Cantidad</th><th scope="col" data-alineacion="derecha">Valor USD</th><th scope="col">Entrega</th></tr></thead>
        <tbody>
          <tr data-fila data-estado="en-curso"><td data-codigo>PE-26014</td><td>Altamira</td><td><span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>En curso</span></td><td data-alineacion="derecha">412</td><td data-alineacion="derecha">12.480</td><td data-tono="secundario">23 dic 2026</td></tr>
          <tr data-fila data-estado="pendiente"><td data-codigo>PE-26015</td><td>Nordika</td><td><span class="ob-estado" data-estado="pendiente"><span class="ob-glifo"></span>Pendiente</span></td><td data-alineacion="derecha">260</td><td data-alineacion="derecha">8.315</td><td data-tono="secundario">29 dic 2026</td></tr>
          <tr data-fila data-estado="completado"><td data-codigo>PE-26016</td><td>Brisa Textil</td><td><span class="ob-estado" data-estado="completado"><span class="ob-glifo"></span>Completado</span></td><td data-alineacion="derecha">940</td><td data-alineacion="derecha">31.900</td><td data-tono="secundario">11 dic 2026</td></tr>
          <tr data-fila data-estado="en-proceso"><td data-codigo>PE-26017</td><td>Lumen Andino</td><td><span class="ob-estado" data-estado="en-proceso"><span class="ob-glifo"></span>En proceso</span></td><td data-alineacion="derecha">180</td><td data-alineacion="derecha">4.260</td><td data-tono="secundario">28 dic 2026</td></tr>
          <tr data-fila data-estado="completado"><td data-codigo>PE-26018</td><td>Ferrovía Sur</td><td><span class="ob-estado" data-estado="completado"><span class="ob-glifo"></span>Completado</span></td><td data-alineacion="derecha">655</td><td data-alineacion="derecha">19.750</td><td data-tono="secundario">16 dic 2026</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<script type="module">
  const cuerpo = document.querySelector("#pedidos tbody");
  const filas = [...cuerpo.rows];
  document.querySelector("#estados").addEventListener("ob:cambio", ({ detail: { valor } }) => {
    const quedan = filas.filter((f) => valor === "todos" || f.dataset.estado === valor);
    filas.forEach((f) => f.classList.toggle("ob-aparecer", !f.isConnected)); // las que vuelven entran suave
    Obsidiana.movimiento.deslizar(cuerpo.rows, () => cuerpo.replaceChildren(...quedan));
  });
</script>
```

### La que recuerda

Con `data-recordar` rueda desde la última que viste y dice cuánto cambió. `data-bueno` dice hacia dónde es buena noticia.

```html
<div class="ob-cifra">
  <div class="ob-cifra__etiqueta">Pedidos abiertos</div>
  <div class="ob-cifra__fila"><div class="ob-cifra__valor"><span class="ob-cifra__numero" id="abiertos" data-ob-cifra="18" data-recordar="abiertos" data-bueno="baja">18</span></div></div>
  <div class="ob-cifra__contexto">3 vencidos</div>
</div>
```

### La que cambia

Baja si bajó y sube si subió. Si llega otro número a mitad de camino, sigue desde el que se está viendo.

```html
<div class="ob-cifra">
  <div class="ob-cifra__etiqueta">Por cobrar</div>
  <div class="ob-cifra__fila"><div class="ob-cifra__valor"><span class="ob-cifra__prefijo">USD</span><span class="ob-cifra__numero" id="por-cobrar" data-ob-cifra="130065">130.065</span></div></div>
  <div class="ob-cifra__contexto" id="por-cobrar-contexto">6 clientes</div>
</div>

<script type="module">
  Obsidiana.cifra("#por-cobrar", 85250);
</script>
```

### Secundaria

En una tarjeta o al lado de una gráfica. La línea dice de dónde viene.

```html
<div class="ob-rejilla" style="--columnas: 3; --columna-min: 200px">
  <section class="ob-tarjeta"><div class="ob-tarjeta__cuerpo"><div class="ob-cifra ob-cifra--secundaria">
    <div class="ob-cifra__etiqueta">Valor medio por pedido</div>
    <div class="ob-cifra__fila"><div class="ob-cifra__valor"><span class="ob-cifra__prefijo">USD</span><span class="ob-cifra__numero" data-ob-cifra="19999">19.999</span></div><div class="ob-cifra__grafica"><span class="ob-sparkline" data-ob-grafica="sparkline" data-valores="21240,22980,22310,24150,23620,24890,23528,19999" data-etiquetas="may,jun,jul,ago,sep,oct,nov,dic" data-eje="Mes" data-prefijo="USD" aria-label="Valor medio por mes"></span></div></div>
    <div class="ob-cifra__contexto"><span class="ob-delta" data-tono="rojo">−15 %</span>frente a noviembre</div>
  </div></div></section>
  <section class="ob-tarjeta"><div class="ob-tarjeta__cuerpo"><div class="ob-cifra ob-cifra--secundaria">
    <div class="ob-cifra__etiqueta">Unidades por pedido</div>
    <div class="ob-cifra__fila"><div class="ob-cifra__valor"><span class="ob-cifra__numero" data-ob-cifra="539">539</span></div><div class="ob-cifra__grafica"><span class="ob-sparkline" data-ob-grafica="sparkline" data-valores="588,612,604,655,640,672,651,539" data-etiquetas="may,jun,jul,ago,sep,oct,nov,dic" data-eje="Mes" data-unidad="u" aria-label="Unidades por pedido, por mes"></span></div></div>
    <div class="ob-cifra__contexto"><span class="ob-delta" data-tono="rojo">−112</span>frente a noviembre</div>
  </div></div></section>
  <section class="ob-tarjeta"><div class="ob-tarjeta__cuerpo"><div class="ob-cifra ob-cifra--secundaria">
    <div class="ob-cifra__etiqueta">Vencidos</div>
    <div class="ob-cifra__fila"><div class="ob-cifra__valor"><span class="ob-cifra__numero" data-ob-cifra="3">3</span><span class="ob-cifra__unidad">pedidos</span></div><div class="ob-cifra__grafica"><span class="ob-sparkline" data-ob-grafica="sparkline" data-tono="rojo" data-valores="0,0,0,0,0,1,3,3" data-etiquetas="S45,S46,S47,S48,S49,S50,S51,S52" data-eje="Semana" aria-label="Pedidos vencidos al cerrar cada semana"></span></div></div>
    <div class="ob-cifra__contexto"><span class="ob-delta" data-tono="rojo">+3</span>frente a noviembre</div>
  </div></div></section>
</div>
```

- Sí: Decir contra qué se compara: «frente al 22 de noviembre»
- Sí: Rojo o verde según si es bueno o malo, no según si sube o baja
- Sí: Recordar la última vista en lo que se mira todos los días
- No: Seis cifras del mismo tamaño: si todas gritan, ninguna dice nada
- No: Decimales que nadie usa

## Gráficas

SVG propio, sin librería. Se recorren con el cursor o con las flechas y todas tienen su tabla.

### La gráfica y su tabla

Lleno es lo que ya salió; hueco, lo que falta. El guion marca la semana de hoy. Con el botón, cada columna se acuesta en su fila.

```html
<section class="ob-tarjeta" aria-labelledby="g-semanas-titulo">
  <header class="ob-tarjeta__encabezado">
    <h3 class="ob-tarjeta__titulo" id="g-semanas-titulo">Entregas por semana</h3>
    <div class="ob-leyenda" id="g-semanas-leyenda"></div>
    <div class="ob-tarjeta__acciones"><button type="button" class="ob-boton ob-boton--secundario ob-boton--sm" data-ob-ver-tabla="g-semanas"><span data-icono="tabla"></span>Ver como tabla</button></div>
  </header>
  <div class="ob-tarjeta__cuerpo">
    <div class="ob-grafica" id="g-semanas" data-ob-grafica="barras" data-apiladas data-eje="Semana" data-unidad="pedidos" data-hoy="7" data-previsto-nombre="Por entregar" data-leyenda="g-semanas-leyenda" data-datos='{"etiquetas":["S45","S46","S47","S48","S49","S50","S51","S52","S53"],"series":[{"nombre":"Terrestre","valores":[3,5,3,4,2,5,5,6,2],"previstos":[0,0,0,0,0,1,1,5,2]},{"nombre":"Marítimo","serie":"neutra","valores":[6,2,6,4,3,4,5,2,3],"previstos":[0,0,0,0,0,0,0,2,3]},{"nombre":"Aéreo","valores":[3,5,2,4,2,1,2,1,2],"previstos":[0,0,0,0,0,0,1,1,2]}]}' style="height: 244px" role="img" aria-label="Entregas por semana y por medio de transporte; esta semana faltan 8 de 9"></div>
  </div>
</section>
```

### Barras

Una serie, un color. Lo que se señala va lleno y el resto se apaga. Al cambiar los datos, cada barra se estira hasta el suyo.

```html
<div class="ob-pila">
  <div class="ob-segmentado ob-segmentado--sm" id="medida" role="radiogroup" aria-label="Medida" data-ob-segmentado style="align-self: flex-start">
    <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="true" data-valor="pedidos">Pedidos</button>
    <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="false" data-valor="unidades">Unidades</button>
    <button type="button" class="ob-segmentado__opcion" role="radio" aria-checked="false" data-valor="valor">Valor</button>
  </div>
  <div class="ob-grafica" id="por-semana" data-ob-grafica="barras" data-eje="Semana" data-nombre="Pedidos" data-valores="12,12,11,11,12,12,11,12,7,10,12" data-etiquetas="S41,S42,S43,S44,S45,S46,S47,S48,S49,S50,S51" data-referencia="11" data-referencia-nombre="Promedio" data-resaltar="10" style="height: 238px" role="img" aria-label="Pedidos por semana; la última tuvo 12 y el promedio es 11"></div>
</div>

<script type="module">
  const medidas = {
    pedidos: { nombre: "Pedidos", valores: [12, 12, 11, 11, 12, 12, 11, 12, 7, 10, 12], referencia: 11 },
    unidades: { nombre: "Unidades", valores: [5400, 8000, 5583, 5333, 8658, 8331, 7707, 5878, 4726, 4775, 4649], referencia: 6276 },
    valor: { nombre: "Valor", prefijo: "USD", valores: [200367, 308661, 154854, 168642, 329852, 309276, 251682, 218054, 190149, 178291, 161064], referencia: 224627 }
  };
  document.querySelector("#medida").addEventListener("ob:cambio", (e) => Obsidiana.graficas.barras("#por-semana", medidas[e.detail.valor]));
</script>
```

### Líneas

Este mes con cuerpo y el pasado solo de fondo. El punto es el día de hoy.

```html
<div class="ob-grafica" data-ob-grafica="lineas" data-eje="Día" data-nombre="Diciembre" data-valores="499,1384,2322,3643,4726,4726,4852,5254,5940,7155,8640,9183,9183,9302,9878,10605,11029,12332,12685,12685,13009,13009" data-comparacion-nombre="Noviembre" data-comparacion="0,402,1378,3833,6569,7569,8658,8658,9826,11653,13445,14744,15940,16989,16989,17801,18579,19944,21307,22747,24696,24696,25671,27185,28123,29493,29958,30574,30574,30574" data-etiquetas="1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30" data-unidad="unidades" style="height: 236px" role="img" aria-label="Unidades entregadas día a día: 13.009 en diciembre, contra 24.696 a la misma altura de noviembre"></div>
```

### Horizontales

Cuando los nombres son largos, de mayor a menor. Toca un cliente y su barra se vuelve el filtro.

```html
<div class="ob-pila">
  <div class="ob-fichas" id="filtro-cliente" style="min-height: var(--alto-ficha)"></div>
  <div class="ob-grafica" id="por-cliente" data-ob-grafica="barras" data-horizontal data-prefijo="USD" data-valores="172328,163041,121248,108153,100596,97394" data-etiquetas="Nordika,Lumen Andino,Monteverde Café,Altamira,Tessera Diseño,Brisa Textil" style="height: 224px" role="img" aria-label="Valor de los pedidos de diciembre por cliente; Nordika va primero con USD 172.328"></div>
</div>

<script type="module">
  const clientes = document.querySelector("#por-cliente");
  const filtro = document.querySelector("#filtro-cliente");
  clientes.addEventListener("ob:dato", ({ detail: { i, etiqueta, elemento } }) => {
    filtro.innerHTML = `<span class="ob-ficha"><span class="ob-ficha__categoria">Cliente</span><span class="ob-ficha__valor">${etiqueta}</span></span>`;
    Obsidiana.movimiento.nacer(filtro.firstElementChild, elemento); // la barra se vuelve la ficha
    Obsidiana.graficas.barras(clientes, { resaltar: i });
  });
</script>
```

### Cuánto falta

Una sola escala y una sola raya: lo que pasa la meta, se ve cuánto la pasa.

```html
<div class="ob-grafica" data-ob-grafica="meta" data-datos='{"unidad":"pedidos","eje":"Ciudad","valorNombre":"Van","previstoNombre":"Por entregar","elementos":[{"nombre":"Lima","valor":6,"meta":8,"previsto":2},{"nombre":"Quito","valor":5,"meta":8,"previsto":3},{"nombre":"Bogotá","valor":8,"meta":6,"previsto":4},{"nombre":"Ciudad de Panamá","valor":5,"meta":6,"previsto":2},{"nombre":"Medellín","valor":5,"meta":6,"previsto":3},{"nombre":"Cali","valor":7,"meta":6,"previsto":2},{"nombre":"Santiago","valor":7,"meta":5,"previsto":1},{"nombre":"Guadalajara","valor":2,"meta":4,"previsto":1}]}' role="img" aria-label="Pedidos de diciembre por ciudad frente a los de un mes normal; Bogotá, Cali y Santiago ya pasaron la meta"></div>
```

### Calor

Dónde se junta el trabajo. Un solo tono, de casi nada a lleno.

```html
<div class="ob-grafica" data-ob-grafica="calor" data-datos='{"nombre":"Unidades","unidad":"u","eje":"Semana","hoy":[1,7],"filas":["Lun","Mar","Mié","Jue","Vie","Sáb"],"columnas":["S45","S46","S47","S48","S49","S50","S51","S52","S53"],"valores":[[402,1168,812,975,0,126,119,324,314],[976,1827,778,1514,499,402,576,2793,1959],[2455,1792,1365,938,885,686,727,3132,550],[2736,1299,1363,1370,938,1533,781,710,161],[1000,1196,1440,465,1321,1485,1303,0,0],[1089,1049,1949,616,1083,543,1143,145,0]]}' role="img" aria-label="Unidades por entregar cada día; el miércoles de esta semana es el más cargado"></div>
```

### Anillo

Solo para partes de un todo. Cada estado lleva la misma forma y el mismo color que en la tabla.

```html
<div class="ob-acciones" style="flex: 1">
  <div data-ob-grafica="anillo" data-valores="27,6,5,4,3,3" data-series="completado,en-curso,pendiente,en-proceso,vencido,anulado" data-etiquetas="Completados,En curso,Pendientes,En proceso,Vencidos,Anulados" data-centro="48" data-centro-etiqueta="pedidos" data-tamano="168" data-leyenda="anillo-leyenda" role="img" aria-label="48 pedidos: 27 completados, 6 en curso, 5 pendientes, 4 en proceso, 3 vencidos y 3 anulados"></div>
  <div class="ob-leyenda ob-leyenda--filas" id="anillo-leyenda" style="flex: 1 1 200px; margin-left: 16px">
    <span class="ob-leyenda__elemento"><span class="ob-estado" data-estado="completado"><span class="ob-glifo"></span>Completados</span><span class="ob-leyenda__valor">27</span><span class="ob-leyenda__parte">56 %</span></span>
    <span class="ob-leyenda__elemento"><span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>En curso</span><span class="ob-leyenda__valor">6</span><span class="ob-leyenda__parte">13 %</span></span>
    <span class="ob-leyenda__elemento"><span class="ob-estado" data-estado="pendiente"><span class="ob-glifo"></span>Pendientes</span><span class="ob-leyenda__valor">5</span><span class="ob-leyenda__parte">10 %</span></span>
    <span class="ob-leyenda__elemento"><span class="ob-estado" data-estado="en-proceso"><span class="ob-glifo"></span>En proceso</span><span class="ob-leyenda__valor">4</span><span class="ob-leyenda__parte">8 %</span></span>
    <span class="ob-leyenda__elemento"><span class="ob-estado" data-estado="vencido"><span class="ob-glifo"></span>Vencidos</span><span class="ob-leyenda__valor">3</span><span class="ob-leyenda__parte">6 %</span></span>
    <span class="ob-leyenda__elemento"><span class="ob-estado" data-estado="anulado"><span class="ob-glifo"></span>Anulados</span><span class="ob-leyenda__valor">3</span><span class="ob-leyenda__parte">6 %</span></span>
  </div>
</div>
```

### Con mucho, con poco y con nada

Los datos de verdad no vienen de a doce. Sesenta días, una sola semana, o todavía ninguna.

```html
<div class="ob-rejilla" style="--columnas: 3">
  <section class="ob-tarjeta"><div class="ob-tarjeta__cuerpo"><div class="ob-grafica" data-ob-grafica="barras" data-nombre="Unidades" data-unidad="u" data-valores="705,0,431,124,2168,992,1283,335,0,402,976,2455,2736,1000,1089,0,1168,1827,1792,1299,1196,1049,0,812,778,1365,1363,1440,1949,0,975,1514,938,1370,465,616,0,0,499,885,938,1321,1083,0,126,402,686,1215,1485,543,0,119,576,727,424,1303,353,0,324,0" data-etiquetas="24 oct,25 oct,26 oct,27 oct,28 oct,29 oct,30 oct,31 oct,1 nov,2 nov,3 nov,4 nov,5 nov,6 nov,7 nov,8 nov,9 nov,10 nov,11 nov,12 nov,13 nov,14 nov,15 nov,16 nov,17 nov,18 nov,19 nov,20 nov,21 nov,22 nov,23 nov,24 nov,25 nov,26 nov,27 nov,28 nov,29 nov,30 nov,1 dic,2 dic,3 dic,4 dic,5 dic,6 dic,7 dic,8 dic,9 dic,10 dic,11 dic,12 dic,13 dic,14 dic,15 dic,16 dic,17 dic,18 dic,19 dic,20 dic,21 dic,22 dic" style="height: 148px" role="img" aria-label="Unidades entregadas por día en los últimos sesenta"></div></div></section>
  <section class="ob-tarjeta"><div class="ob-tarjeta__cuerpo"><div class="ob-grafica" data-ob-grafica="barras" data-nombre="Pedidos" data-unidad="pedidos" data-valores="9" data-etiquetas="S52" data-dato="todos" style="height: 148px" role="img" aria-label="Una sola semana: 9 pedidos"></div></div></section>
  <section class="ob-tarjeta"><div class="ob-tarjeta__cuerpo"><div class="ob-grafica" data-ob-grafica="barras" data-nombre="Pedidos" data-valores=",,,," data-etiquetas="S1,S2,S3,S4,S5" data-sin-datos="Sin entregas en enero" style="height: 148px" role="img" aria-label="Todavía no hay entregas en enero"></div></div></section>
</div>
```

- Sí: Empezar las barras en cero
- Sí: El mismo color para la misma cosa en todas las pantallas
- Sí: Dejar hueco lo que todavía no pasa
- No: Dos ejes con dos escalas en la misma gráfica
- No: Más de seis colores: lo que sobra se junta en «Otros»

Teclado: `←` dato anterior · `→` dato siguiente · `Enter` toca el dato · `Escape` deja la gráfica.

## Tablero

Columnas hundidas y fichas que se levantan. Con el ratón, el teclado o su menú.

### Despachos de la semana

El hueco dice dónde va a caer. «Revisión» admite tres.

```html
<div class="ob-tablero" data-ob-tablero aria-label="Despachos">
  <section class="ob-columna" data-columna="por-hacer">
    <header class="ob-columna__cabeza"><h4 class="ob-columna__titulo">Por hacer</h4><span class="ob-columna__cuenta">3</span></header>
    <ul class="ob-columna__lista" data-ob-escalonar data-vacio="Nada por hacer">
      <li class="ob-ficha-kanban" data-id="D-201"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">D-201</span>Nordika</p><p class="ob-ficha-kanban__titulo">Reservar cupo del barco a Lima</p><div class="ob-ficha-kanban__pie"><span class="ob-insignia" data-tono="ambar">Vence hoy</span><span class="ob-avatar ob-avatar--sm" data-tono="2">BS</span></div></li>
      <li class="ob-ficha-kanban" data-id="D-204"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">D-204</span>Monteverde Café</p><p class="ob-ficha-kanban__titulo">Pedir certificado de origen</p><div class="ob-ficha-kanban__pie"><span>mié 23</span><span class="ob-avatar ob-avatar--sm" data-tono="3">CR</span></div></li>
      <li class="ob-ficha-kanban" data-id="D-206"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">D-206</span>Nordika</p><p class="ob-ficha-kanban__titulo">Cotizar flete a Medellín</p><div class="ob-ficha-kanban__pie"><span>sáb 26</span><span class="ob-avatar ob-avatar--sm" data-tono="2">BS</span></div></li>
    </ul>
  </section>
  <section class="ob-columna" data-columna="en-curso">
    <header class="ob-columna__cabeza"><h4 class="ob-columna__titulo">En curso</h4><span class="ob-columna__cuenta">2</span></header>
    <ul class="ob-columna__lista" data-ob-escalonar data-vacio="Suelta aquí lo que empieces">
      <li class="ob-ficha-kanban" data-id="D-198" style="--ob-avance: 0.6"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">D-198</span>Altamira</p><p class="ob-ficha-kanban__titulo">Cargar 412 paneles</p><div class="ob-ficha-kanban__pie"><span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>En bodega</span><span class="ob-insignia" data-tono="ambar">Vence hoy</span><span class="ob-avatar ob-avatar--sm">AN</span></div></li>
      <li class="ob-ficha-kanban" data-id="D-199" style="--ob-avance: 0.45"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">D-199</span>Lumen Andino</p><p class="ob-ficha-kanban__titulo">Empacar 710 estanterías</p><div class="ob-ficha-kanban__pie"><span class="ob-estado" data-estado="en-curso"><span class="ob-glifo"></span>En bodega</span><span>mié 23</span><span class="ob-avatar ob-avatar--sm" data-tono="2">BS</span></div></li>
    </ul>
  </section>
  <section class="ob-columna" data-columna="revision" data-tope="3">
    <header class="ob-columna__cabeza"><h4 class="ob-columna__titulo">Revisión</h4><span class="ob-columna__cuenta">2 de 3</span></header>
    <ul class="ob-columna__lista" data-ob-escalonar data-vacio="Todo revisado">
      <li class="ob-ficha-kanban" data-id="D-190"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">D-190</span>Monteverde Café</p><p class="ob-ficha-kanban__titulo">Aduana de Guadalajara</p><div class="ob-ficha-kanban__pie"><span>mié 23</span><span class="ob-avatar ob-avatar--sm" data-tono="4">DM</span></div></li>
      <li class="ob-ficha-kanban" data-id="D-193"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">D-193</span>Corvel Industrial</p><p class="ob-ficha-kanban__titulo">Certificado de calidad</p><div class="ob-ficha-kanban__pie"><span>mié 23</span><span class="ob-avatar ob-avatar--sm" data-tono="4">DM</span></div></li>
    </ul>
  </section>
  <section class="ob-columna" data-columna="despachado">
    <header class="ob-columna__cabeza"><h4 class="ob-columna__titulo">Despachado</h4><span class="ob-columna__cuenta">1</span></header>
    <ul class="ob-columna__lista" data-ob-escalonar data-vacio="Suelta aquí lo que ya salió">
      <li class="ob-ficha-kanban" data-id="D-187"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">D-187</span>Tessera Diseño</p><p class="ob-ficha-kanban__titulo">Alfombra a Medellín</p><div class="ob-ficha-kanban__pie"><span class="ob-estado" data-estado="completado"><span class="ob-glifo"></span>Salió hoy</span><span class="ob-avatar ob-avatar--sm" data-tono="3">CR</span></div></li>
    </ul>
  </section>
</div>

<script type="module">
  const tablero = document.querySelector("[data-ob-tablero]");
  const guardar = async () => true; // en su lugar contesta tu servidor
  tablero.addEventListener("ob:mover", async (e) => {
    const { id, a, puesto, devolver } = e.detail;
    if (!(await guardar(id, a, puesto))) devolver();
  });

  // Una ficha nueva sale del botón que la crea y cae en su columna:
  // Obsidiana.tablero.recibir(tablero, ficha, { columna: "por-hacer", desde: boton });
</script>
```

### Con tope

Un guion por puesto: ocupado, libre o de más.

```html
<div class="ob-tablero" data-ob-tablero aria-label="Columnas con tope">
  <section class="ob-columna" data-columna="taller" data-tope="4">
    <header class="ob-columna__cabeza"><h4 class="ob-columna__titulo">En taller</h4><span class="ob-columna__cuenta">2 de 4</span></header>
    <ul class="ob-columna__lista" data-vacio="Taller libre">
      <li class="ob-ficha-kanban" data-id="T-31"><p class="ob-ficha-kanban__titulo">Cortar perfiles</p></li>
      <li class="ob-ficha-kanban" data-id="T-32"><p class="ob-ficha-kanban__titulo">Lijar bordes</p></li>
    </ul>
  </section>
  <section class="ob-columna" data-columna="pintura" data-tope="2">
    <header class="ob-columna__cabeza"><h4 class="ob-columna__titulo">Pintura</h4><span class="ob-columna__cuenta">3 de 2</span></header>
    <ul class="ob-columna__lista" data-vacio="Cabina libre">
      <li class="ob-ficha-kanban" data-id="T-28"><p class="ob-ficha-kanban__titulo">Mesas de Altamira</p></li>
      <li class="ob-ficha-kanban" data-id="T-29"><p class="ob-ficha-kanban__titulo">Sillas de Tessera</p></li>
      <li class="ob-ficha-kanban" data-id="T-30"><p class="ob-ficha-kanban__titulo">Repisas de Corvel</p></li>
    </ul>
  </section>
</div>
```

### Vacía

Deja ver el puesto de la primera ficha y dice qué va ahí.

```html
<div class="ob-tablero" data-ob-tablero aria-label="Una columna vacía">
  <section class="ob-columna" data-columna="muelle">
    <header class="ob-columna__cabeza"><h4 class="ob-columna__titulo">En el muelle</h4><span class="ob-columna__cuenta">2</span></header>
    <ul class="ob-columna__lista" data-vacio="Muelle libre">
      <li class="ob-ficha-kanban" data-id="C-11"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">C-11</span>Camión a Cali</p><p class="ob-ficha-kanban__titulo">Revisar sellos</p></li>
      <li class="ob-ficha-kanban" data-id="C-12"><p class="ob-ficha-kanban__antetitulo"><span class="ob-codigo">C-12</span>Camión a Bogotá</p><p class="ob-ficha-kanban__titulo">Contar bultos</p></li>
    </ul>
  </section>
  <section class="ob-columna" data-columna="salio">
    <header class="ob-columna__cabeza"><h4 class="ob-columna__titulo">Ya salió</h4><span class="ob-columna__cuenta">0</span></header>
    <ul class="ob-columna__lista" data-vacio="Suelta aquí lo que ya salió"></ul>
  </section>
</div>
```

### Del tablero al cronograma

Lo mismo, visto de otra manera: con igual data-id, cada ficha se pliega hasta ser un guion, corre y se abre como su barra.

```js
vista.addEventListener("ob:cambio", ({ detail: { valor } }) => {
  const [sale, entra] = valor === "cronograma" ? [tablero, cronograma] : [cronograma, tablero];
  Obsidiana.movimiento.mudar(sale, entra, () => {
    sale.hidden = true;
    entra.hidden = false;
  });
});
```

- Sí: Columnas que cuentan un proceso, de izquierda a derecha
- Sí: Un tope en la columna donde se atasca el trabajo
- No: Más de cinco columnas
- No: Fichas con diez datos: con el título, la fecha y quién basta

Teclado: `→` pasa a la ficha de al lado · `Espacio` levanta la ficha, y las flechas la llevan · `Espacio` la suelta · `Escape` la devuelve a donde estaba · `Enter` la abre.

## Cronograma

Quién hace qué y cuándo. La raya de hoy siempre a la vista.

### Montaje de Altamira

La barra va con la mano y el hueco dice en qué día queda.

```js
Obsidiana.cronograma("#montaje", {
  desde: "2026-12-07", hasta: "2027-01-10", festivos: ["2026-12-25", "2027-01-01"],
  filas: [
    { id: "T-1", nombre: "Fabricar paneles", quien: "DM", desde: "2026-12-07", hasta: "2026-12-18", avance: 1, tono: "completado" },
    { id: "T-4", nombre: "Transporte", quien: "AN", desde: "2026-12-26", hasta: "2026-12-30", tono: "neutra", limite: "2026-12-29" },
    { id: "T-6", nombre: "Entrega y firma", hito: "2027-01-08" }
  ]
});
montaje.addEventListener("ob:cambio", ({ detail }) => guardar(detail.id, detail.desde, detail.hasta).catch(detail.devolver));
```

- Sí: Llenar la barra según lo que va hecho
- Sí: Poner con `limite` la fecha que no se puede pasar: si la barra la pasa, el rombo se pone rojo
- Sí: Marcar con un rombo lo que ocurre en un solo día
- No: Más de veinte filas a la vez: agrúpalas por etapa

Teclado: `←` un día antes · `→` un día después · `Mayús+→` alarga un día · `Mayús+←` acorta un día · `Enter` abre la tarea.

## Árbol y divisor

Lo que tiene hijos, y dos paneles que se reparten la pantalla.

### Centros de costo

Elige uno y mira al lado. La junta se arrastra o se pliega.

```html
<div class="ob-division ob-division--cajas" data-ob-division data-min="28" data-max="60" data-densidad="compacta" style="--ob-parte: 37%">
  <div class="ob-division__panel">
    <ul class="ob-arbol ob-arbol--bandeja" role="tree" aria-label="Centros de costo" data-ob-arbol>
      <li role="treeitem" aria-expanded="true" data-id="operacion"><div class="ob-arbol__fila"><span data-icono="carpeta"></span><span class="ob-arbol__texto">Operación</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.732"><span class="ob-progreso__barra"></span></span><span>73 %</span></span></div>
        <ul role="group">
          <li role="treeitem" data-id="norte" aria-selected="true"><div class="ob-arbol__fila"><span data-icono="inventario"></span><span class="ob-arbol__texto">Bodega norte</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.651"><span class="ob-progreso__barra"></span></span><span>65 %</span></span></div></li>
          <li role="treeitem" data-id="puerto"><div class="ob-arbol__fila"><span data-icono="contenedor"></span><span class="ob-arbol__texto">Patio del puerto</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" data-tono="ambar" style="--valor: 0.961"><span class="ob-progreso__barra"></span></span><span>96 %</span></span></div></li>
          <li role="treeitem" aria-expanded="true" data-id="transporte"><div class="ob-arbol__fila"><span data-icono="carpeta"></span><span class="ob-arbol__texto">Transporte</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.552"><span class="ob-progreso__barra"></span></span><span>55 %</span></span></div>
            <ul role="group">
              <li role="treeitem" data-id="propia"><div class="ob-arbol__fila"><span data-icono="camion"></span><span class="ob-arbol__texto">Flota propia</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.658"><span class="ob-progreso__barra"></span></span><span>66 %</span></span></div></li>
              <li role="treeitem" data-id="terceros"><div class="ob-arbol__fila"><span data-icono="barco"></span><span class="ob-arbol__texto">Terceros</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.369"><span class="ob-progreso__barra"></span></span><span>37 %</span></span></div></li>
            </ul>
          </li>
        </ul>
      </li>
      <li role="treeitem" aria-expanded="true" data-id="administracion"><div class="ob-arbol__fila"><span data-icono="carpeta"></span><span class="ob-arbol__texto">Administración</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.778"><span class="ob-progreso__barra"></span></span><span>78 %</span></span></div>
        <ul role="group">
          <li role="treeitem" data-id="nomina"><div class="ob-arbol__fila"><span data-icono="usuarios"></span><span class="ob-arbol__texto">Nómina</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.845"><span class="ob-progreso__barra"></span></span><span>85 %</span></span></div></li>
          <li role="treeitem" data-id="legal"><div class="ob-arbol__fila"><span data-icono="documento"></span><span class="ob-arbol__texto">Legal</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.256"><span class="ob-progreso__barra"></span></span><span>26 %</span></span></div></li>
        </ul>
      </li>
      <li role="treeitem" aria-expanded="false" data-id="ventas"><div class="ob-arbol__fila"><span data-icono="carpeta"></span><span class="ob-arbol__texto">Ventas</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.753"><span class="ob-progreso__barra"></span></span><span>75 %</span></span></div>
        <ul role="group">
          <li role="treeitem" data-id="comisiones"><div class="ob-arbol__fila"><span data-icono="porcentaje"></span><span class="ob-arbol__texto">Comisiones</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.887"><span class="ob-progreso__barra"></span></span><span>89 %</span></span></div></li>
          <li role="treeitem" data-id="ferias"><div class="ob-arbol__fila"><span data-icono="tienda"></span><span class="ob-arbol__texto">Ferias</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.423"><span class="ob-progreso__barra"></span></span><span>42 %</span></span></div></li>
        </ul>
      </li>
      <li role="treeitem" aria-expanded="false" data-id="compras"><div class="ob-arbol__fila"><span data-icono="carpeta"></span><span class="ob-arbol__texto">Compras</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.839"><span class="ob-progreso__barra"></span></span><span>84 %</span></span></div>
        <ul role="group">
          <li role="treeitem" data-id="empaques"><div class="ob-arbol__fila"><span data-icono="caja"></span><span class="ob-arbol__texto">Empaques</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" style="--valor: 0.723"><span class="ob-progreso__barra"></span></span><span>72 %</span></span></div></li>
          <li role="treeitem" data-id="repuestos"><div class="ob-arbol__fila"><span data-icono="llave"></span><span class="ob-arbol__texto">Repuestos</span><span class="ob-arbol__meta"><span class="ob-progreso ob-progreso--fina" data-tono="rojo" style="--valor: 1"><span class="ob-progreso__barra"></span></span><span>106 %</span></span></div></li>
        </ul>
      </li>
    </ul>
  </div>
  <div class="ob-divisor" role="separator" tabindex="0" aria-label="Ancho del árbol"></div>
  <section class="ob-division__panel ob-tarjeta">
    <header class="ob-tarjeta__encabezado">
      <div><h4 class="ob-tarjeta__titulo">Bodega norte</h4><p class="ob-tarjeta__subtitulo">Operación</p></div>
      <div class="ob-tarjeta__acciones"><span class="ob-texto-2">Ana Navarro</span><span class="ob-avatar ob-avatar--sm" data-tono="1" aria-hidden="true">AN</span></div>
    </header>
    <div class="ob-tarjeta__cuerpo ob-pila">
      <div class="ob-cifra">
        <div class="ob-cifra__valor"><span class="ob-cifra__prefijo">USD</span><span class="ob-cifra__numero" data-ob-cifra="31250">31.250</span><span class="ob-cifra__unidad">de <span data-ob-cifra="48000">48.000</span></span></div>
      </div>
      <div class="ob-progreso-caja">
        <div class="ob-progreso" role="progressbar" aria-label="Gastado del presupuesto" aria-valuemin="0" aria-valuemax="100" aria-valuenow="65" style="--valor: 0.651"><span class="ob-progreso__barra"></span></div>
        <div class="ob-progreso-caja__cabeza"><span>Quedan USD 16.750</span><span><span data-ob-cifra="65">65</span> %</span></div>
      </div>
      <div class="ob-grafica" data-ob-grafica="barras" data-valores="1856,1856,2166,2475,2166,2475,2785,2475,2785,3094,3713,3404" data-etiquetas="ene,feb,mar,abr,may,jun,jul,ago,sep,oct,nov,dic" data-prefijo="USD" style="height: 104px" role="img" aria-label="Gasto de cada mes de 2026"></div>
      <ul class="ob-lista ob-lista--lineas" aria-label="Últimos movimientos">
        <li class="ob-lista__elemento"><span class="ob-lista__cuerpo ob-lista__titulo">Arriendo de montacargas</span><span class="ob-lista__fin"><span class="ob-texto-3">21 dic</span><span>1.566</span></span></li>
        <li class="ob-lista__elemento"><span class="ob-lista__cuerpo ob-lista__titulo">Energía</span><span class="ob-lista__fin"><span class="ob-texto-3">18 dic</span><span>919</span></span></li>
        <li class="ob-lista__elemento"><span class="ob-lista__cuerpo ob-lista__titulo">Estibas</span><span class="ob-lista__fin"><span class="ob-texto-3">15 dic</span><span>443</span></span></li>
      </ul>
    </div>
  </section>
</div>

<script type="module">
  const panel = document.querySelector(".ob-division__panel.ob-tarjeta");
  const [nombre, gastado, barra, meses] = [".ob-tarjeta__titulo", "[data-ob-cifra]", "[role=progressbar]", "[data-ob-grafica]"].map((s) => panel.querySelector(s));
  const centros = { // los tuyos, por el data-id de su nodo
    norte: { gastado: 31250, presupuesto: 48000, meses: [1856, 1856, 2166, 2475, 2166, 2475, 2785, 2475, 2785, 3094, 3713, 3404] },
    puerto: { gastado: 57660, presupuesto: 60000, meses: [4100, 3900, 4300, 4600, 4800, 4700, 5000, 4900, 5100, 5300, 5460, 5500] }
  };
  document.querySelector("[data-ob-arbol]").addEventListener("ob:elegir", (e) => {
    const c = centros[e.detail.id];
    if (!c) return;
    nombre.textContent = e.detail.texto;
    // Lo mismo con otros números: no se vuelve a dibujar, viaja a su valor
    Obsidiana.cifra(gastado, c.gastado);
    Obsidiana.progreso(barra, c.gastado / c.presupuesto);
    Obsidiana.graficas.barras(meses, { valores: c.meses });
  });
</script>
```

- Sí: Abrir el primer nivel de entrada, y todos si caben en la pantalla
- Sí: Poner a la derecha de cada fila el dato que ayuda a elegir
- Sí: Recordar la medida del divisor con `data-recordar`
- No: Más de cuatro niveles: para eso está la búsqueda

Teclado: `→` abre, o baja al primer hijo · `←` cierra, o sube al padre · `Inicio` primer nodo · `Enter` elige, y en el divisor pliega · `Mayús+→` mueve el divisor de diez en diez.

## Asistente

Lo que propone una IA va hundido: todavía no es verdad. Al aprobarlo, sube.

### Pedir permiso, dato por dato

Toca un valor para dejarlo por fuera. Pasa por una palabra subrayada y se enciende su prueba. Aprobar siempre se puede deshacer.

```html
<div>
  <article class="ob-turno" data-de="asistente">
    <header class="ob-turno__quien"><span class="ob-turno__marca" aria-hidden="true"><span class="ob-cursor"></span></span><b>Asistente</b><time>10:42</time></header>
    <p class="ob-turno__texto">Altamira paga 6 días antes desde hace dos años: puede tener más <a class="ob-cita" href="#cambio-plazo" data-ob-cita>plazo</a> y más <a class="ob-cita" href="#cambio-cupo" data-ob-cita>cupo</a>. No tiene <a class="ob-cita" href="#cambio-responsable" data-ob-cita>responsable</a>, y Ana ya lleva su pedido en curso.</p>
  </article>
  <section class="ob-permiso" data-ob-permiso aria-label="Cambios propuestos">
    <header class="ob-permiso__cabeza">Cambiar las condiciones de Altamira</header>
    <p class="ob-permiso__alcance">Se aplica a los pedidos nuevos. Los que van en camino siguen igual.</p>
    <dl class="ob-cambios">
      <div class="ob-cambio" id="cambio-plazo"><dt>Plazo de pago</dt><dd><button type="button" class="ob-propuesta" data-id="plazo"><s>45 días</s><ins>60 días</ins></button></dd></div>
      <div class="ob-cambio" id="cambio-cupo"><dt>Cupo</dt><dd><button type="button" class="ob-propuesta" data-id="cupo"><s>USD 60.000</s><ins>USD 80.000</ins></button></dd></div>
      <div class="ob-cambio" id="cambio-responsable"><dt>Responsable</dt><dd><button type="button" class="ob-propuesta" data-id="responsable"><s>—</s><ins>Ana Navarro</ins></button></dd></div>
    </dl>
    <footer class="ob-permiso__pie"><span class="ob-permiso__nota">Nada ha cambiado todavía</span><button type="button" class="ob-boton ob-boton--fantasma" data-ob-rechazar>Rechazar</button><button type="button" class="ob-boton ob-boton--primario" data-ob-aprobar>Aprobar</button></footer>
  </section>
</div>

<script type="module">
  const permiso = document.querySelector("[data-ob-permiso]");
  const aplicar = (cuales) => new Promise((listo) => setTimeout(() => listo(true), 600)); // aquí va tu petición
  permiso.addEventListener("ob:permiso", async (e) => {
    const { aprobado, aprobadas, devolver } = e.detail; // aprobadas: ["plazo", "cupo"]
    if (aprobado && !(await aplicar(aprobadas))) devolver();
  });
  // Si los valores están en otra parte de la pantalla: data-ob-propuestas="#tabla" en la petición
</script>
```

### Conversación

Sin burbujas. Lo que hizo queda plegado en una línea, y de dónde sacó cada cosa, a la vista. Mientras contesta, «Enviar» dice «Detener».

```js
redactor.addEventListener("ob:enviar", (e) => {
  const { texto, mientras } = e.detail;
  mientras(async (senal) => { // el botón dice «Detener» hasta que esto termine
    const r = await fetch("/asistente", { method: "POST", body: texto, signal: senal });
    // Cada trozo es texto o una cita: "Sube " · { texto: "Altamira", cita: "#fila-altamira" }
    await Obsidiana.asistente.escribir(agregarTurno("asistente"), trozosDe(r));
  });
});
```

### Lo que va haciendo

Un paso a la vez, con lo que encontró. Se puede detener en cualquier momento y al terminar se pliega solo.

```js
const trabajo = Obsidiana.asistente.trabajar(turno, [
  "Leer los pedidos entregados",
  "Cruzarlos con los pagos",
  "Sumar lo que falta"
]);
trabajo.avanzar("27");
trabajo.avanzar("16 pagados");
trabajo.listo(); // se pliega en «Hizo 3 pasos en 3 s»
```

- Sí: Mostrar el dato de hoy junto al propuesto
- Sí: Decir de dónde salió cada afirmación. Se cita un nombre o un dato, no una frase entera
- No: Aplicar algo porque la IA está segura
- No: Destellos, degradados ni robots para decir «esto es IA»

Teclado: `Espacio` sobre un valor propuesto, lo deja por fuera o lo incluye · `Ctrl+Z` deshace lo último que se aprobó · `Enter` envía · `Mayús+Enter` baja de línea · `Esc` detiene la respuesta.
