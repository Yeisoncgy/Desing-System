# Obsidiana en React

Las mismas piezas del catálogo, en TypeScript. La apariencia es la del sistema (las clases `ob-*`), así que una pantalla en HTML y otra en React se ven iguales. Radix pone el teclado y el foco de los menús y las ventanas; el motor de Obsidiana, la luz, las gráficas, el tablero, el cronograma y los procesos.

React 19, Tailwind 4 y Radix. Nada se pide por la red: letras, iconos y logos van en la carpeta.

## Verlo

```
npm install
npm run dev      # http://127.0.0.1:5391
npm run build    # revisa los tipos y compila
```

La herramienta de muestra trae cuatro pantallas de trabajo (Panel, Pedidos, Despachos y Asistente) y **Piezas**: lo que hay en el kit, por familias, con cada pieza haciendo algo de verdad. El botón «Código» de cada muestra da un archivo completo, con sus `import`, listo para pegar. Todo está en `src/demo`.

## Llevarlo a tu herramienta

1. Copia `src/obsidiana` y `src/estilos`, juntas, a tu `src`.
2. Instala lo mismo que hay en `package.json` y pon los dos plugins en `vite.config.ts`: `react()` y `tailwindcss()`. Lleva también la línea `sideEffects`: con ella, las piezas que no usas se quedan por fuera de lo que baja quien abre tu herramienta.
3. Copia el guion de `index.html` que pone el tema antes de pintar.
4. Entra por aquí:

```tsx
import './estilos/base.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ProveedorMovimiento } from './obsidiana';
import { App } from './App';

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <ProveedorMovimiento>
      <App />
    </ProveedorMovimiento>
  </StrictMode>,
);
```

5. Y tu aplicación es un armazón con tus páginas adentro:

```tsx
<Armazon
  marca={{ nombre: 'Mi herramienta', completa: <MiLogo />, simbolo: <MiSimbolo /> }}
  navegacion={[
    { nombre: 'Operación', destinos: [
      { ruta: '/', nombre: 'Panel', icono: IconoPanel },
      { ruta: '/pedidos', nombre: 'Pedidos', icono: IconoInventario, claves: 'ventas órdenes' },
    ] },
  ]}
  rutaActual={ruta}
  navegar={(r) => router.navigate(r)}
  hrefDe={(r) => r}
>
  <PantallaActual />
</Armazon>
```

Trae la barra lateral, la miga, el cambio de tema, la búsqueda con Ctrl K y los avisos, y pone el título de la pestaña: «Pedidos · Mi herramienta». Lo demás es opcional: `contadores`, `persona` (quién la está usando), `estadoPie`, `accionesPie`, `accionesSuperior` (ahí va `<Campana />`), `textoBuscador`, `comandos` y `fuentesPaleta`. El ejemplo completo está en `src/demo/App.tsx`.

## Poner tu marca

Cambia un color y tu logo.

```css
/* en tu hoja de estilos, después de base.css */
:root {
  --marca: #4884ba;
}
```

De ahí salen el botón principal, el foco, la selección, el cursor y las gráficas, con contraste medido en los dos temas. Pruébalo antes en el Taller de marca del catálogo.

## Qué hay

Cada archivo empieza con un ejemplo que se puede copiar. Todo se importa desde `./obsidiana`.

| Para | Piezas |
| --- | --- |
| Actuar | `Boton`, `BotonIcono`, `BotonCopiar`, `GrupoBotones`, `Tecla`, `useAccion`, `useAtajo` |
| Escribir | `Campo`, `Formulario`, `Entrada`, `AreaTexto`, `EntradaNumero`, `Numero`, `CampoFecha`, `CampoPeriodo`, `Calendario`, `Etiquetas`, `Pin`, `Deslizador`, `ZonaArchivo` |
| Elegir | `Selector`, `Combobox`, `ComboboxVarios`, `Segmentado`, `GrupoRadio`, `Casilla`, `Interruptor` |
| Abrir algo encima | `Menu`, `MenuContextual`, `Emergente`, `Pista`, `TarjetaEmergente`, `Dialogo`, `DialogoAlerta`, `Cajon`, `Ventana` |
| Avisar | `aviso`, `proceso`, `Campana`, `dejarEnCampana`, `Banner`, `Registro`, `Progreso`, `Anillo`, `Esqueleto`, `Indicador` |
| Ubicarse | `Miga`, `Secciones`, `Pestanas`, `Pasos`, `Paginacion`, `Acordeon`, `LineaTiempo` |
| Armar la página | `Pagina`, `EncabezadoPagina`, `Pila`, `Rejilla`, `Tarjeta`, `Lista`, `Descripcion`, `EstadoVacio` |
| Contar | `Cifra`, `GrupoCifras`, `Delta`, `TiraCifras`, `NumeroVivo`, `Grafica`, `VerTabla`, `Leyenda` |
| Trabajar con datos | `TablaDatos`, `BarraFiltros`, `BotonFiltros`, `FichasFiltros`, `Lote`, `Tablero`, `Cronograma`, `Arbol`, `Division` |
| Marcar | `Estado`, `Insignia`, `Contador`, `Ficha`, `Avatar` |
| Mover | `nacer`, `volver`, `deslizar`, `TransicionVista`, `motor.movimiento` |
| Trabajar con una IA | `Hilo`, `Turno`, `Trabajo`, `Cita`, `Fuente`, `Permiso`, `Propuesta`, `Redactor` |

Los iconos se llaman `Icono` más su nombre: `<IconoCamion tamano={16} />`. Sin `titulo` son adorno y el lector de pantalla los salta.

## Lo que ya viene resuelto

**Teclas.** `atajo="N"` en un `Boton`, un `BotonIcono` o una `Entrada`. La tecla lo pulsa, o lleva el foco al campo, y sale sola en la pista, en Ctrl K, en la lista de `?` y encima del control al dejar Ctrl pulsado. Van letras sueltas: con Ctrl solo K, B, Z, C y Enter, porque las demás son del navegador. `useAtajo` es para lo que no tiene botón a la vista.

**Lo que se crea.** Una ventana que crea algo no vuelve a su botón: se convierte en eso, y las demás filas le abren campo. Se agrega y se cierra en el mismo paso.

```tsx
const lista = useRef<HTMLUListElement>(null);
const publicar = () => deslizar(lista.current?.children, () => {
  setNotas([nota, ...notas]);
  setAbierto(false);
});

<Dialogo open={abierto} onOpenChange={setAbierto}>
  <DialogoContenido cerrarHacia={() => lista.current?.firstElementChild}>…</DialogoContenido>
</Dialogo>
```

`Ventana` también recibe `cerrarHacia`. En una tabla son dos líneas: `tabla.current?.recibir(() => …)` y `cerrarHacia={() => tabla.current?.recibida()}`.

**Un botón que trabaja.** `useAccion` lleva el estado: trabajando, listo, reposo. El foco no se pierde mientras está apagado, y lo que falla llega a `alFallar`.

**Los errores de un campo.** La regla la pone el HTML del control (`required`, `type`, `min`, `pattern`) y `siFalla` dice cómo arreglarlo. Sale al dejar el campo, nunca mientras se escribe, y se va en cuanto se corrige. `<Formulario>` no llama a tu `onSubmit` mientras algo falte: lo enseña y lleva el foco al primero. Las fechas y los números traen su propio motivo, las listas se piden con `requerido`, y en `error` va lo que solo sabe tu código.

```tsx
<Formulario id="entrega" onSubmit={guardar}>
  <Campo etiqueta="Correo" siFalla="Falta la terminación, por ejemplo .com">
    <Entrada type="email" required pattern=".+@.+\..{2,}" />
  </Campo>
  <Campo etiqueta="Cliente" siFalla="Elige para quién es">
    <Combobox requerido valor={cliente} onCambio={setCliente} opciones={CLIENTES} />
  </Campo>
</Formulario>
<Boton type="submit" form="entrega">Guardar</Boton>   {/* puede ir afuera, en el pie de un diálogo */}
```

**Cuentas.** `<EntradaNumero cuentas>` entiende «12.480 + 19 %» o «3 x 655»: el resultado asoma mientras se escribe y queda puesto con Enter o al salir.

**La campana.** Con `<Campana />` arriba, el proceso que termina y el aviso que dejó algo por hacer se guardan ahí. Lo que llega por otro lado se deja a mano: `dejarEnCampana({ titulo, detalle, accion: { texto, hacer } })`.

**Ctrl K.** Los botones de la cabecera de cada página y los de lo que se eligió en una tabla entran solos. Para que una lista tuya busque igual, sin fijarse en tildes ni en letras que falten, están `coincidencia` y `<Resaltado>`.

**Cambiar de vista.** Un tablero y un cronograma con los mismos `id` se convierten uno en otro: `motor.movimiento.mudar(tablero, cronograma, () => flushSync(() => setVista('cronograma')))`.

**Una conversación.** `escribir` recibe lo que va llegando de tu modelo y lo escribe a la vista, palabra por palabra. Mientras tanto el `Redactor` de al lado dice «Detener»: al pulsarlo, o al salir de la pantalla, `senal` corta también lo que se estaba pidiendo. No hay que avisarle a nadie.

```tsx
<Turno de="asistente" escribir={(senal) => pedir(pregunta, senal)} />
<Redactor etiqueta="Escribirle al asistente" onEnviar={preguntar} />

// Cada trozo es texto, o una cita que se enciende junto con su prueba
async function* pedir(pregunta: string, signal: AbortSignal) {
  const r = await fetch('/asistente', { method: 'POST', body: pregunta, signal });
  yield* trozosDe(r); // 'Sube ', { texto: 'Altamira', cita: '#clientes-altamira' }, '.'
}
```

Si el texto ya lo llevas tú en el estado (con una librería que lo va sumando), va en `children` con `vivo`, y el `Redactor` recibe `ocupado` y `onDetener`.

**Pedir permiso.** `<Permiso>` lleva los valores adentro, en `cambios`, o señala dónde están: `propuestasEn="clientes"` es el `id` de una `<TablaDatos>` con una `<Propuesta id="altamira.plazo">` en cada celda. Cada una se puede dejar por fuera, y `onResponder` recibe `{ aprobado, aprobadas, fuera }` con sus `id`. Al volver a abrir una conversación guardada, `respondido={{ aprobado, cuando, fuera }}` la deja como quedó. Ese mismo `id` de la tabla deja citar sus filas: `<Cita href="#clientes-altamira">Altamira</Cita>`.

**Con movimiento o sin él.** Manda lo que diga el equipo, hasta que la persona elija aquí: `useMovimientoReducido` dice cómo está y `fijarMovimientoReducido` lo cambia y lo recuerda. Muchos Windows de oficina traen las animaciones apagadas; con ese botón se encienden solo en tu herramienta.

**Una pantalla que llena la ventana.** `<Pagina llena>` con la tabla de última en una `<Pila>`: se desplaza la tabla y no la hoja, y en un portátil el título y la tira se compactan.

**Filtrar una tabla.** La tabla recibe las filas ya filtradas. `crearBuscador` arma una búsqueda sin tildes que no se siente ni con diez mil filas, y `useFiltradas` deja a la vista lo que acabas de cambiar aunque ya no pase el filtro: completar un vencido no lo desaparece. Con `filtros={…}`, los mismos de `<BotonFiltros>`, el clic derecho sobre un dato ofrece «Solo Altamira».

```tsx
const buscar = crearBuscador((p: Pedido) => [p.id, p.cliente, p.ciudad]);   // fuera del componente

const cumple = useMemo(() => {
  const dice = buscar(texto);
  return (p: Pedido) => dice(p) && (estado === 'todos' || p.estado === estado);
}, [texto, estado]);
const [visibles, dejarVer] = useFiltradas(pedidos, idDe, cumple);
```

**Guardar en la celda.** `onEditar` devuelve la promesa de guardar y la celda cuenta el resto: sube, queda o falla, con «Reintentar». Sin red lo escrito se queda y sube al volver; `usePorSubir()` dice cuántos faltan.

**El día de hoy.** Los calendarios usan el del equipo. Si tu herramienta vive en otro (una muestra, un cierre), dilo una vez al arrancar: `motor.config.hoy = '2026-12-22'`.

## Cómo se escribe

- **La apariencia no se toca con clases sueltas.** Tailwind sirve para acomodar (`flex`, `gap-4`, `w-62`). Si hace falta un color o una sombra, son los del sistema: `bg-sup-1`, `text-texto-2`, `rounded-tarjeta`. Su paleta de fábrica no existe aquí.
- **Lo que mueve cosas puede decir que no.** En `onMover`, `onEditar`, `onCambio` del cronograma y `onResponder`, devolver `false`, o una promesa que dé `false`, deja todo como estaba.
- **Lo que se abre nace de donde lo llamaron.** Los disparadores ya lo hacen. Si abres por código, pasa `origen`: `<Ventana origen={fila}>`. Una pieza tuya también puede: `nacer(pieza, boton)` y `volver(pieza, boton)`.
- **Si el motor ya lo hace, no lo programes otra vez.** `motor` es el mismo guion del catálogo, sin lo que aquí hace cada componente. Lo que presta y sus tipos están en `src/obsidiana/motor/index.ts`.
- **Una acción principal por pantalla**, y el botón dice lo que va a pasar: «Anular pedido», no «Aceptar».

Al terminar, `node ../herramientas/revisar.mjs src` señala con archivo y línea lo que se salió del sistema.

## De dónde salen los estilos

`src/estilos/tokens.css`, `obsidiana.css`, `fuentes.css`, los iconos y `src/obsidiana/motor/obsidiana.js` son copias que escribe `node herramientas/empaquetar.mjs` desde la raíz. No se editan aquí: se cambia el original y se vuelve a empaquetar.
