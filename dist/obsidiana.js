/*
 * Obsidiana · iconos.js · v2.0.0
 * Generado por iconos/fuente/generar.mjs. No editar a mano.
 *
 * Script clásico (sin módulos): funciona con <script src> y desde file://.
 *
 *   Obsidiana.iconos                       { nombre: { categoria, etiquetas, animado } }
 *   Obsidiana.icono(nombre, opciones)      → cadena SVG. Opciones: tamano (16), titulo, clase, progreso
 *   Obsidiana.glifos                       { forma: { etiquetas } }
 *   Obsidiana.glifo(forma, opciones)       → cadena SVG de 12 px. Opciones: tamano (12), clase
 *   Obsidiana.hidratarIconos(raiz)         sustituye <span data-icono> y <span data-glifo>
 *   Obsidiana.reproducirIcono(elemento)    reproduce una vez las animaciones de los iconos internos
 *
 * Al cargar el DOM hidrata el documento y luego observa los nodos que se añadan.
 */
(function () {
  'use strict';
  var O = (window.Obsidiana = window.Obsidiana || {});
  var RAIZ = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  var D = {"panel":["Módulos",["inicio","tablero","resumen","dashboard"],0,"<rect x=\"3.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"2\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"13.5\" y=\"3.5\" width=\"7\" height=\"4.5\" rx=\"2\"/><rect x=\"13.5\" y=\"11\" width=\"7\" height=\"9.5\" rx=\"2\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"3.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"2\"/>"],"contratos":["Módulos",["contrato","acuerdo","firma","contract"],1,"<path d=\"M7 3.5h6.5l5 5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M13.5 3.5v5h5\"/><path d=\"M8.75 12.25h6.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M8.75 16.75c.75-1.1 1.4-1.35 1.75-.55.3.7.75.85 1.35.2.45-.5.85-.55 1.15-.1.25.4.6.5 1.5.45\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"embarques":["Módulos",["envío","ruta","viaje","shipment"],1,"<circle cx=\"5.75\" cy=\"18.25\" r=\"2.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"18.25\" cy=\"5.75\" r=\"2.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M7.6 16.85c2.4-1.6 2.6-5.2 5.1-6.4 1.7-.8 3.1-1.15 4.05-2.6\" stroke-dasharray=\"2.2 2.6\" style=\"animation: var(--ia-ruta, none)\"/>"],"facturas":["Módulos",["factura","cobro","comprobante","invoice"],1,"<path d=\"M7 3.5h10A1.5 1.5 0 0 1 18.5 5v15.5l-2.17-1.3-2.16 1.3-2.17-1.3-2.17 1.3-2.16-1.3-2.17 1.3V5A1.5 1.5 0 0 1 7 3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M9 8.5h6\"/><path d=\"M9 12h6\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M9 15.5h3.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"reportes":["Módulos",["informe","análisis","estadística","report"],1,"<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"3.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M8 16v-3.5\" style=\"animation: var(--ia-barra-1, none); transform-origin: 12px 16px\"/><path d=\"M12 16V8\" style=\"animation: var(--ia-barra-2, none); transform-origin: 12px 16px\"/><path d=\"M16 16v-6\" style=\"animation: var(--ia-barra-3, none); transform-origin: 12px 16px\"/>"],"sistema":["Módulos",["diseño","componentes","formas","design system"],0,"<circle cx=\"7.75\" cy=\"7.75\" r=\"4.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"13\" y=\"3.5\" width=\"7.5\" height=\"8.5\" rx=\"2\"/><rect x=\"3.5\" y=\"13\" width=\"8.5\" height=\"7.5\" rx=\"2\"/><path d=\"M16.75 13.25 20.5 20.25h-7.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/>"],"buscar":["Acciones",["lupa","encontrar","search"],1,"<g style=\"animation: var(--ia-asomar, none)\"><circle cx=\"10.75\" cy=\"10.75\" r=\"6.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m15.5 15.5 4.75 4.75\"/></g>"],"filtro":["Acciones",["filtrar","refinar","filter"],1,"<path d=\"M4 7h16\"/><path d=\"M7 12h10\" style=\"animation: var(--ia-encoger-1, none); transform-origin: 12px 12px\"/><path d=\"M10 17h4\" style=\"animation: var(--ia-encoger-2, none); transform-origin: 12px 17px\"/>"],"nuevo":["Acciones",["crear","añadir","agregar","new"],1,"<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"3.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><g style=\"animation: var(--ia-girar, none); transform-origin: 12px 12px\"><path d=\"M12 8.25v7.5M8.25 12h7.5\"/></g>"],"mas":["Acciones",["añadir","sumar","agregar","plus"],1,"<g style=\"animation: var(--ia-girar, none); transform-origin: 12px 12px\"><path d=\"M12 5v14M5 12h14\"/></g>"],"menos":["Acciones",["quitar","restar","reducir","minus"],1,"<path d=\"M5 12h14\" style=\"animation: var(--ia-encoger-1, none); transform-origin: 12px 12px\"/>"],"editar":["Acciones",["lápiz","modificar","escribir","edit"],1,"<path d=\"M15.2 4.8a2 2 0 0 1 2.83 0l1.17 1.17a2 2 0 0 1 0 2.83L9 19l-4.5 1 1-4.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m13.5 6.5 4 4\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"eliminar":["Acciones",["borrar","papelera","quitar","delete"],1,"<g style=\"animation: var(--ia-inclinar, none); transform-origin: 18px 7px\"><path d=\"M4.5 7h15\"/><path d=\"M9.5 7V5.25a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7\"/></g><path d=\"m6.5 7 .8 11.6a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9L17.5 7\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M10.25 11v5.5M13.75 11v5.5\"/>"],"copiar":["Acciones",["duplicar","portapapeles","copy"],1,"<path d=\"M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5\"/><rect x=\"8.5\" y=\"8.5\" width=\"12\" height=\"12\" rx=\"2.5\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-apilar, none)\"/>"],"guardar":["Acciones",["disco","salvar","save"],1,"<g style=\"animation: var(--ia-presionar, none)\"><path d=\"M5.5 3.5h10.67a1.5 1.5 0 0 1 1.06.44l2.83 2.83a1.5 1.5 0 0 1 .44 1.06V18.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M8 3.5v3.25a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V3.5\"/><path d=\"M7.5 20.5v-4.5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v4.5\"/></g>"],"exportar":["Acciones",["sacar","enviar fuera","excel","export"],1,"<path d=\"M17.5 13.5v4a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3h4\" fill=\"currentColor\" fill-opacity=\"0.12\"/><g style=\"animation: var(--ia-salir, none)\"><path d=\"M14 3.5h6.5V10M20.5 3.5l-9 9\"/></g>"],"importar":["Acciones",["cargar","traer","excel","import"],1,"<path d=\"M7 3.5h6.5l5 5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M13.5 3.5v5h5\"/><g style=\"animation: var(--ia-caer, none)\"><path d=\"M12 10.5v6M9.5 14l2.5 2.5 2.5-2.5\"/></g>"],"descargar":["Acciones",["bajar","guardar","download"],1,"<path d=\"M3.5 14.5v3a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-3\"/><g style=\"animation: var(--ia-caer, none)\"><path d=\"M12 3.5v11.25M7.75 10.5 12 14.75l4.25-4.25\"/></g>"],"subir":["Acciones",["cargar","adjuntar","upload"],1,"<path d=\"M3.5 14.5v3a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-3\"/><g style=\"animation: var(--ia-subir, none)\"><path d=\"M12 14.75V3.5M7.75 7.75 12 3.5l4.25 4.25\"/></g>"],"actualizar":["Acciones",["recargar","sincronizar","refrescar","refresh"],1,"<g style=\"animation: var(--ia-media-vuelta, none); transform-origin: 12px 12px\"><path d=\"M19.5 12a7.5 7.5 0 0 1-13.06 5.03\"/><path d=\"M4.5 12a7.5 7.5 0 0 1 13.06-5.03\"/><path d=\"M17.75 3.5V7h-3.5M6.25 20.5V17h3.5\"/></g>"],"deshacer":["Acciones",["volver","revertir","undo"],1,"<g style=\"animation: var(--ia-empujar-izq, none)\"><path d=\"M8.5 14 4 9.5 8.5 5\"/><path d=\"M4 9.5h10.5a5.5 5.5 0 0 1 0 11H11\"/></g>"],"rehacer":["Acciones",["repetir","avanzar","redo"],1,"<g style=\"animation: var(--ia-empujar, none)\"><path d=\"M15.5 14 20 9.5 15.5 5\"/><path d=\"M20 9.5H9.5a5.5 5.5 0 0 0 0 11H13\"/></g>"],"enviar":["Acciones",["mandar","avión de papel","send"],1,"<g style=\"animation: var(--ia-despegar, none)\"><path d=\"M20.5 3.5 14.5 20.5l-3.5-7.5-7.5-3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m20.5 3.5-9.5 9.5\"/></g>"],"imprimir":["Acciones",["impresora","papel","print"],1,"<path d=\"M7 8V4.5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1V8\"/><path d=\"M7 16.5H5.5a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2H17\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M7 13.5h10v6a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1Z\" style=\"animation: var(--ia-aterrizar, none)\"/>"],"compartir":["Acciones",["red","difundir","share"],1,"<circle cx=\"17.5\" cy=\"5.75\" r=\"2.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"6.5\" cy=\"12\" r=\"2.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"17.5\" cy=\"18.25\" r=\"2.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m8.6 10.8 6.8-3.85\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"m8.6 13.2 6.8 3.85\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"enlace":["Acciones",["vínculo","url","cadena","link"],1,"<g transform=\"rotate(-45 12 12)\"><rect x=\"3\" y=\"9\" width=\"10.5\" height=\"6\" rx=\"3\" style=\"animation: var(--ia-separar-izq, none)\"/><rect x=\"10.5\" y=\"9\" width=\"10.5\" height=\"6\" rx=\"3\" style=\"animation: var(--ia-separar-der, none)\"/></g>"],"enlace-externo":["Acciones",["abrir","nueva pestaña","external"],1,"<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"3.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><g style=\"animation: var(--ia-salir, none)\"><path d=\"m9 15 6-6M10 9h5v5\"/></g>"],"adjunto":["Acciones",["clip","adjuntar","attachment"],1,"<g transform=\"rotate(45 12 12)\"><path d=\"M16 8.5V16a4 4 0 0 1-8 0V6.5a2.75 2.75 0 0 1 5.5 0V15a1.5 1.5 0 0 1-3 0V8.5\" style=\"animation: var(--ia-inclinar-der, none); transform-origin: 12px 12px\"/></g>"],"lupa-mas":["Acciones",["acercar","zoom","ampliar"],1,"<g style=\"animation: var(--ia-asomar, none)\"><circle cx=\"10.75\" cy=\"10.75\" r=\"6.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m15.5 15.5 4.75 4.75\"/><path d=\"M8.25 10.75h5M10.75 8.25v5\"/></g>"],"lupa-menos":["Acciones",["alejar","zoom","reducir"],1,"<g style=\"animation: var(--ia-asomar, none)\"><circle cx=\"10.75\" cy=\"10.75\" r=\"6.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m15.5 15.5 4.75 4.75\"/><path d=\"M8.25 10.75h5\"/></g>"],"fijar":["Acciones",["chincheta","anclar","pin"],1,"<g style=\"animation: var(--ia-presionar, none)\"><path d=\"M9 3.5h6l-.6 5.6 3.1 3.4v2h-11v-2l3.1-3.4Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M12 14.5v6\"/></g>"],"marcador":["Acciones",["guardar","favorito","bookmark"],1,"<path d=\"M6.5 5A1.5 1.5 0 0 1 8 3.5h8A1.5 1.5 0 0 1 17.5 5v15.5L12 16.5l-5.5 4Z\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-presionar, none)\"/>"],"estrella":["Acciones",["favorito","destacar","star"],1,"<path d=\"M12 4.1 14.59 9.29 20.32 10.15 16.18 14.21 17.14 19.93 12 17.25 6.86 19.93 7.82 14.21 3.68 10.15 9.41 9.29Z\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-pulsar, none); transform-origin: 12px 12.5px\"/>"],"etiqueta":["Acciones",["tag","categoría","marca"],1,"<g style=\"animation: var(--ia-inclinar, none); transform-origin: 8px 8px\"><path d=\"M3.5 5.5v5.17a2 2 0 0 0 .59 1.41l7.83 7.83a2 2 0 0 0 2.83 0l5.17-5.17a2 2 0 0 0 0-2.83L12.09 4.09a2 2 0 0 0-1.42-.59H5.5a2 2 0 0 0-2 2Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"8\" cy=\"8\" r=\"1.5\"/></g>"],"bandera":["Acciones",["marcar","reportar","hito","flag"],1,"<path d=\"M5 4.5h12.5L15 9l2.5 4.5H5\" fill=\"currentColor\" fill-opacity=\"0.12\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-lento, none)\"/><path d=\"M5 3.5v17\"/>"],"ordenar":["Acciones",["orden","clasificar","sort"],1,"<g style=\"animation: var(--ia-empujar-arr, none)\"><path d=\"M8 19V5M4.5 8.5 8 5l3.5 3.5\"/></g><g style=\"animation: var(--ia-empujar-ab, none)\"><path d=\"M16 5v14M12.5 15.5 16 19l3.5-3.5\"/></g>"],"ver":["Acciones",["ojo","mostrar","visible","view"],1,"<g style=\"animation: var(--ia-parpadear, none); transform-origin: 12px 12px\"><path d=\"M3 12s3.25-6.25 9-6.25S21 12 21 12s-3.25 6.25-9 6.25S3 12 3 12Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"12\" cy=\"12\" r=\"2.75\"/></g>"],"ocultar":["Acciones",["ojo","esconder","invisible","hide"],1,"<path d=\"M3 12s3.25-6.25 9-6.25S21 12 21 12s-3.25 6.25-9 6.25S3 12 3 12Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m4.5 4.5 15 15\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"apagar":["Acciones",["cerrar","salir","energía","power"],1,"<path d=\"M6.72 6.49a8 8 0 1 0 10.56 0\"/><path d=\"M12 3.5v8\" style=\"animation: var(--ia-encender, none)\"/>"],"salir":["Acciones",["cerrar sesión","logout","puerta"],1,"<path d=\"M10 20.5H6.5a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3H10\"/><g style=\"animation: var(--ia-empujar, none)\"><path d=\"M9.5 12h11M17 8.5l3.5 3.5-3.5 3.5\"/></g>"],"entrar":["Acciones",["iniciar sesión","login","acceder"],1,"<path d=\"M14 3.5h3.5a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H14\"/><g style=\"animation: var(--ia-empujar, none)\"><path d=\"M3.5 12h11M11 8.5l3.5 3.5-3.5 3.5\"/></g>"],"inicio":["Navegación",["casa","portada","home"],1,"<path d=\"M4.5 9.6a1.5 1.5 0 0 1 .56-1.17l6-4.8a1.5 1.5 0 0 1 1.88 0l6 4.8a1.5 1.5 0 0 1 .56 1.17v8.9a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M9.75 20.5V16a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v4.5\" style=\"animation: var(--ia-presionar, none)\"/>"],"menu":["Navegación",["hamburguesa","opciones","menu"],1,"<path d=\"M4 6.5h16\" style=\"animation: var(--ia-encoger-1, none); transform-origin: 12px 6.5px\"/><path d=\"M4 12h16\" style=\"animation: var(--ia-encoger-2, none); transform-origin: 12px 12px\"/><path d=\"M4 17.5h16\" style=\"animation: var(--ia-encoger-3, none); transform-origin: 12px 17.5px\"/>"],"flecha":["Navegación",["siguiente","ir","derecha","arrow"],1,"<g style=\"animation: var(--ia-empujar, none)\"><path d=\"M4.5 12h15M13.5 6l6 6-6 6\"/></g>"],"flecha-derecha":["Navegación",["siguiente","avanzar","arrow right"],1,"<g style=\"animation: var(--ia-empujar, none)\"><path d=\"M4.5 12h15M13.5 6l6 6-6 6\"/></g>"],"flecha-izquierda":["Navegación",["anterior","volver","arrow left"],1,"<g style=\"animation: var(--ia-empujar-izq, none)\"><path d=\"M19.5 12h-15M10.5 6l-6 6 6 6\"/></g>"],"flecha-arriba":["Navegación",["subir","ascendente","arrow up"],1,"<g style=\"animation: var(--ia-empujar-arr, none)\"><path d=\"M12 19.5v-15M6 10.5l6-6 6 6\"/></g>"],"flecha-abajo":["Navegación",["bajar","descendente","arrow down"],1,"<g style=\"animation: var(--ia-empujar-ab, none)\"><path d=\"M12 4.5v15M6 13.5l6 6 6-6\"/></g>"],"flecha-diagonal":["Navegación",["abrir","ir a","arrow up right"],1,"<g style=\"animation: var(--ia-salir, none)\"><path d=\"m6.5 17.5 11-11M8 6.5h9.5V16\"/></g>"],"retorno":["Navegación",["intro","enter","devolver"],1,"<g style=\"animation: var(--ia-empujar-izq, none)\"><path d=\"M19 5v6a3 3 0 0 1-3 3H6\"/><path d=\"M9.5 10.5 6 14l3.5 3.5\"/></g>"],"orden":["Navegación",["ascendente","dirección de orden","sort"],1,"<g style=\"animation: var(--ia-empujar-arr, none)\"><path d=\"M12 18.5v-13M7 10.5l5-5 5 5\"/></g>"],"flechas":["Navegación",["selector","desplegable","arriba y abajo"],0,"<path d=\"M8 9.5 12 5.5l4 4\"/><path d=\"M8 14.5l4 4 4-4\"/>"],"chevron-derecha":["Navegación",["siguiente","expandir","chevron"],1,"<path d=\"M10 7.5 14.5 12 10 16.5\" style=\"animation: var(--ia-empujar, none)\"/>"],"chevron-izquierda":["Navegación",["anterior","atrás","chevron"],1,"<path d=\"M14 7.5 9.5 12 14 16.5\" style=\"animation: var(--ia-empujar-izq, none)\"/>"],"chevron-abajo":["Navegación",["desplegar","abrir","chevron"],0,"<path d=\"M7.5 10 12 14.5 16.5 10\"/>"],"chevron-arriba":["Navegación",["plegar","cerrar","chevron"],0,"<path d=\"M7.5 14 12 9.5l4.5 4.5\"/>"],"chevrones-izquierda":["Navegación",["plegar lateral","primero","chevron"],1,"<path d=\"M12.5 7.5 8 12l4.5 4.5M17.5 7.5 13 12l4.5 4.5\" style=\"animation: var(--ia-empujar-izq, none)\"/>"],"chevrones-derecha":["Navegación",["desplegar lateral","último","chevron"],1,"<path d=\"M11.5 7.5 16 12l-4.5 4.5M6.5 7.5 11 12l-4.5 4.5\" style=\"animation: var(--ia-empujar, none)\"/>"],"cerrar":["Navegación",["equis","salir","descartar","close"],1,"<g style=\"animation: var(--ia-girar, none); transform-origin: 12px 12px\"><path d=\"m6.5 6.5 11 11M17.5 6.5l-11 11\"/></g>"],"check":["Navegación",["hecho","confirmar","aceptar","check"],1,"<path d=\"M5 12.5 10 17.5 19 7\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-lento, none)\"/>"],"mas-opciones":["Navegación",["puntos","acciones","más","more"],0,"<circle cx=\"6\" cy=\"12\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"18\" cy=\"12\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>"],"mas-opciones-vertical":["Navegación",["puntos","acciones","kebab"],0,"<circle cx=\"12\" cy=\"6\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"18\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>"],"lateral":["Interfaz",["barra lateral","panel","sidebar"],0,"<rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"3\"/><path d=\"M9.5 4.5v15\"/><path d=\"M3.5 7.5a3 3 0 0 1 3-3h3v15h-3a3 3 0 0 1-3-3Z\" fill=\"currentColor\" fill-opacity=\"0.12\" stroke=\"none\"/>"],"columnas":["Interfaz",["diseño","vista","columns"],0,"<rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M9.5 4.5v15M14.5 4.5v15\"/>"],"tabla":["Interfaz",["cuadrícula","datos","filas","table"],1,"<rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M3.5 9.5h17\"/><path d=\"M3.5 14.5h17\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M9.5 9.5v10\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"cuadricula":["Interfaz",["mosaico","vista","grid"],0,"<rect x=\"3.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"2\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"13.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"2\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"3.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"2\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"13.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"2\" fill=\"currentColor\" fill-opacity=\"0.12\"/>"],"lista":["Interfaz",["viñetas","elementos","list"],1,"<circle cx=\"5\" cy=\"6.5\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"5\" cy=\"12\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"5\" cy=\"17.5\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M9 6.5h11\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M9 12h11\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/><path d=\"M9 17.5h7\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-3, none)\"/>"],"tarea":["Interfaz",["pendiente","casilla","hecho","task"],1,"<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"3.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m8 12.25 2.75 2.75L16 9.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-lento, none)\"/>"],"kanban":["Interfaz",["tablero","columnas","board"],1,"<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"3.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M8 7.5v8\" style=\"animation: var(--ia-barra-1, none); transform-origin: 12px 7.5px\"/><path d=\"M12 7.5v4.5\" style=\"animation: var(--ia-barra-2, none); transform-origin: 12px 7.5px\"/><path d=\"M16 7.5v6\" style=\"animation: var(--ia-barra-3, none); transform-origin: 12px 7.5px\"/>"],"pantalla-completa":["Interfaz",["maximizar","expandir","fullscreen"],1,"<g style=\"animation: var(--ia-expandir, none); transform-origin: 12px 12px\"><path d=\"M3.5 8.5v-3a2 2 0 0 1 2-2h3M15.5 3.5h3a2 2 0 0 1 2 2v3M20.5 15.5v3a2 2 0 0 1-2 2h-3M8.5 20.5h-3a2 2 0 0 1-2-2v-3\"/></g>"],"arrastrar":["Interfaz",["mover","asa","reordenar","drag"],0,"<circle cx=\"9\" cy=\"6\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15\" cy=\"6\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"12\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15\" cy=\"12\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"18\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15\" cy=\"18\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>"],"capas":["Interfaz",["niveles","apilar","layers"],1,"<path d=\"M12 3.5 20.5 8 12 12.5 3.5 8Z\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-aterrizar, none)\"/><path d=\"m3.5 12 8.5 4.5 8.5-4.5\"/><path d=\"m3.5 16 8.5 4.5 8.5-4.5\"/>"],"ajustes":["Interfaz",["engranaje","configuración","preferencias","settings"],1,"<g style=\"animation: var(--ia-girar, none); transform-origin: 12px 12px\"><path d=\"M10.56 5.76L10.82 3.58A8.5 8.5 0 0 1 13.18 3.58L13.44 5.76A6.4 6.4 0 0 1 15.39 6.57L17.12 5.21A8.5 8.5 0 0 1 18.79 6.88L17.43 8.61A6.4 6.4 0 0 1 18.24 10.56L20.42 10.82A8.5 8.5 0 0 1 20.42 13.18L18.24 13.44A6.4 6.4 0 0 1 17.43 15.39L18.79 17.12A8.5 8.5 0 0 1 17.12 18.79L15.39 17.43A6.4 6.4 0 0 1 13.44 18.24L13.18 20.42A8.5 8.5 0 0 1 10.82 20.42L10.56 18.24A6.4 6.4 0 0 1 8.61 17.43L6.88 18.79A8.5 8.5 0 0 1 5.21 17.12L6.57 15.39A6.4 6.4 0 0 1 5.76 13.44L3.58 13.18A8.5 8.5 0 0 1 3.58 10.82L5.76 10.56A6.4 6.4 0 0 1 6.57 8.61L5.21 6.88A8.5 8.5 0 0 1 6.88 5.21L8.61 6.57A6.4 6.4 0 0 1 10.56 5.76Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"12\" cy=\"12\" r=\"2.75\"/></g>"],"equipo":["Interfaz",["computador","monitor","este equipo","computer"],0,"<rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"11.5\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M8.5 20h7M12 16v4\"/>"],"alerta":["Estado",["advertencia","cuidado","warning"],1,"<path d=\"M10.27 4.5a2 2 0 0 1 3.46 0l7.02 12.05A2 2 0 0 1 19.02 19.5H4.98a2 2 0 0 1-1.73-2.95Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M12 9.5v4\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M12 16.5h.01\" stroke-width=\"2\"/>"],"info":["Estado",["información","detalle","nota","info"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><g style=\"animation: var(--ia-aterrizar, none)\"><path d=\"M12 11v5\"/><path d=\"M12 7.75h.01\" stroke-width=\"2\"/></g>"],"exito":["Estado",["correcto","listo","aprobado","success"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m8.25 12.25 2.5 2.5 5-5.25\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-lento, none)\"/>"],"error":["Estado",["fallo","rechazado","cancelado","error"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m9.25 9.25 5.5 5.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"m14.75 9.25-5.5 5.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"ayuda":["Estado",["pregunta","duda","soporte","help"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><g style=\"animation: var(--ia-inclinar, none); transform-origin: 12px 16.5px\"><path d=\"M9.6 9.5a2.5 2.5 0 1 1 3.45 2.3c-.6.25-1.05.8-1.05 1.45v.25\"/><path d=\"M12 16.5h.01\" stroke-width=\"2\"/></g>"],"reloj":["Estado",["hora","tiempo","pendiente","clock"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M12 7.5V12l3 2\" style=\"animation: var(--ia-reloj, none); transform-origin: 12px 12px\"/>"],"historial":["Estado",["antes","registro","cambios","history"],1,"<path d=\"M3.5 12A8.5 8.5 0 1 0 12 3.5a9.2 9.2 0 0 0-6.36 2.6L3.5 8.25\"/><path d=\"M3.5 3.75v4.5H8\"/><path d=\"M12 7.75V12l3 1.75\" style=\"animation: var(--ia-reloj-atras, none); transform-origin: 12px 12px\"/>"],"temporizador":["Estado",["cronómetro","plazo","cuenta atrás","timer"],1,"<circle cx=\"12\" cy=\"13.5\" r=\"7\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M10 3.5h4M12 3.5v3M17.25 7.75 18.5 6.5\"/><path d=\"M12 13.5V10\" style=\"animation: var(--ia-reloj, none); transform-origin: 12px 13.5px\"/>"],"calendario":["Estado",["fecha","día","agenda","calendar"],1,"<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M3.5 10h17M8 3.5v3M16 3.5v3\"/><path d=\"M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01\" stroke-width=\"2\" style=\"animation: var(--ia-destellar, none)\"/>"],"calidad":["Estado",["certificado","garantía","verificado","quality"],1,"<path d=\"M12 3.5 19 6v5.5c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m9 12 2.25 2.25L15.25 10\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"campana":["Estado",["notificaciones","aviso","bell"],1,"<g style=\"animation: var(--ia-inclinar, none); transform-origin: 12px 4.5px\"><path d=\"M6.5 10a5.5 5.5 0 0 1 11 0v3.6c0 .9.4 1.75 1.1 2.3l.4.35a.7.7 0 0 1-.45 1.25H5.45A.7.7 0 0 1 5 16.25l.4-.35a3 3 0 0 0 1.1-2.3Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M10.25 20a2 2 0 0 0 3.5 0\"/></g>"],"meta":["Estado",["objetivo","diana","target"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1.75\" fill=\"currentColor\" stroke=\"none\" style=\"animation: var(--ia-destello, none); transform-origin: 12px 12px\"/>"],"idea":["Estado",["bombilla","sugerencia","consejo","idea"],1,"<path d=\"M12 3.5a6 6 0 0 0-3.4 10.95c.55.38.9 1 .9 1.67V16h5v-.88c0-.67.35-1.29.9-1.67A6 6 0 0 0 12 3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-destellar, none)\"/><path d=\"M9.5 18.5h5M10.5 20.5h3\"/>"],"chispa":["Estado",["ia","inteligencia artificial","automático","sparkle"],1,"<path d=\"M12 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-destello, none); transform-origin: 12px 10px\"/><path d=\"M18.5 16.25v4M16.5 18.25h4\" style=\"animation: var(--ia-girar, none); transform-origin: 18.5px 18.25px\"/>"],"rayo":["Estado",["rápido","energía","automatizar","flash"],1,"<path d=\"M13 3.5 5.5 13.25h6l-1 7.25 8-9.75h-6Z\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-destellar, none)\"/>"],"documento":["Archivos",["archivo","página","texto","document"],1,"<path d=\"M7 3.5h6.5l5 5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M13.5 3.5v5h5\"/><path d=\"M8.75 12.75h6.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M8.75 16.25h4.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"carpeta":["Archivos",["directorio","agrupar","folder"],1,"<path d=\"M3.5 7a2 2 0 0 1 2-2h3.38a2 2 0 0 1 1.41.59l1.12 1.12a2 2 0 0 0 1.41.59h6.18a2 2 0 0 1 2 2v8.2a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M3.5 10.5h17\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"archivo-excel":["Archivos",["hoja de cálculo","xlsx","csv","spreadsheet"],1,"<path d=\"M7 3.5h6.5l5 5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M13.5 3.5v5h5\"/><rect x=\"8.5\" y=\"11.5\" width=\"7\" height=\"6\" rx=\"1\"/><path d=\"M8.5 14.5h7\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M12 11.5v6\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"archivo-pdf":["Archivos",["pdf","maquetado","imprimible"],1,"<path d=\"M7 3.5h6.5l5 5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M13.5 3.5v5h5\"/><rect x=\"8.5\" y=\"11\" width=\"7\" height=\"3.5\" rx=\"1\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M8.5 17.25h7\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"archivo-zip":["Archivos",["comprimido","zip","paquete","archive"],1,"<path d=\"M7 3.5h6.5l5 5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M13.5 3.5v5h5\"/><path d=\"M10 3.5v1.25M10 7v1.25M10 10.5v1.25\" style=\"animation: var(--ia-destellar, none)\"/><rect x=\"8.5\" y=\"13.5\" width=\"3\" height=\"4.5\" rx=\"1\"/>"],"imagen":["Archivos",["foto","fotografía","image"],1,"<rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"9\" cy=\"9.5\" r=\"1.75\" style=\"animation: var(--ia-aterrizar, none)\"/><path d=\"m3.5 16.5 4.44-4.44a1.5 1.5 0 0 1 2.12 0L16.5 18.5\"/><path d=\"m13.5 15.5 1.94-1.94a1.5 1.5 0 0 1 2.12 0l2.94 2.94\"/>"],"firma":["Archivos",["firmar","rúbrica","signature"],1,"<path d=\"M4 15.5c1.6-3.6 3.3-8.5 5-8.5 1.9 0 .2 8.5 2.2 8.5 1.4 0 2.3-4.2 3.6-4.2 1.2 0 1.1 3 2.3 3 .9 0 1.6-.8 2.4-1.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-lento, none)\"/><path d=\"M4 19.5h16\"/>"],"sello":["Archivos",["estampar","aprobar","timbre","stamp"],1,"<g style=\"animation: var(--ia-presionar, none)\"><path d=\"M12 3.5a2.5 2.5 0 0 0-2.5 2.5c0 1.5 1 2 1 4v2.5h3V10c0-2 1-2.5 1-4A2.5 2.5 0 0 0 12 3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"4\" y=\"12.5\" width=\"16\" height=\"4\" rx=\"1.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/></g><path d=\"M5.5 20h13\"/>"],"respaldo":["Archivos",["copia de seguridad","base de datos","backup"],1,"<ellipse cx=\"12\" cy=\"6.25\" rx=\"7.5\" ry=\"2.75\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M4.5 6.25v11.5c0 1.52 3.36 2.75 7.5 2.75s7.5-1.23 7.5-2.75V6.25\"/><path d=\"M4.5 12c0 1.52 3.36 2.75 7.5 2.75S19.5 13.52 19.5 12\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"correo":["Comunicación",["email","mensaje","sobre","mail"],1,"<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"14\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m4.5 7.5 6.37 4.96a1.85 1.85 0 0 0 2.26 0L19.5 7.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"comentario":["Comunicación",["mensaje","nota","chat","comment"],1,"<path d=\"M5.5 4.5h13a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H11l-4.2 3.15A.5.5 0 0 1 6 19.75V17h-.5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M8 9h8\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M8 12.5h5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"telefono":["Comunicación",["llamar","contacto","phone"],1,"<path d=\"M6.2 3.5h2.6a1 1 0 0 1 .95.68l1.1 3.3a1 1 0 0 1-.25 1.03L9 10.1a11.5 11.5 0 0 0 4.9 4.9l1.6-1.6a1 1 0 0 1 1.03-.25l3.3 1.1a1 1 0 0 1 .67.95v2.6a2.3 2.3 0 0 1-2.3 2.3h-.2C10.5 20.1 3.9 13.5 3.9 5.8A2.3 2.3 0 0 1 6.2 3.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-inclinar, none); transform-origin: 12px 12px\"/>"],"microfono":["Comunicación",["voz","grabar","dictado","microphone"],1,"<rect x=\"9\" y=\"3.5\" width=\"6\" height=\"10\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M6 11a6 6 0 0 0 12 0\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M12 17v3.5M9 20.5h6\"/>"],"globo":["Comunicación",["mundo","internacional","idioma","globe"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><ellipse cx=\"12\" cy=\"12\" rx=\"3.75\" ry=\"8.5\" style=\"animation: var(--ia-voltear, none); transform-origin: 12px 12px\"/><path d=\"M3.5 12h17\"/>"],"tendencia":["Datos y análisis",["subida","crecimiento","alza","trending up"],1,"<path d=\"M3.5 17 9 11.5l3.5 3.5 8-8\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M15 7h5.5v5.5\"/>"],"tendencia-baja":["Datos y análisis",["bajada","caída","descenso","trending down"],1,"<path d=\"M3.5 7 9 12.5 12.5 9l8 8\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M15 17h5.5v-5.5\"/>"],"grafica-barras":["Datos y análisis",["gráfico","columnas","bar chart"],1,"<path d=\"M3.5 3.5v15a2 2 0 0 0 2 2h15\"/><path d=\"M8.5 16.5V13\" style=\"animation: var(--ia-barra-1, none); transform-origin: 12px 16.5px\"/><path d=\"M12.5 16.5v-9\" style=\"animation: var(--ia-barra-2, none); transform-origin: 12px 16.5px\"/><path d=\"M16.5 16.5V10\" style=\"animation: var(--ia-barra-3, none); transform-origin: 12px 16.5px\"/>"],"grafica-lineas":["Datos y análisis",["gráfico","serie","evolución","line chart"],1,"<path d=\"M3.5 3.5v15a2 2 0 0 0 2 2h15\"/><path d=\"m7.5 14.5 3.5-4 3 2.5 5.5-6\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-lento, none)\"/>"],"grafica-anillo":["Datos y análisis",["gráfico","proporción","reparto","donut chart"],1,"<path d=\"M19.08 14.11A7.75 7.75 0 1 1 9.89 4.92L10.77 9.08A3.5 3.5 0 1 0 14.92 13.23Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M12.75 3.5A7.75 7.75 0 0 1 20.5 11.25L16.25 11.25A3.5 3.5 0 0 0 12.75 7.75Z\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-salir, none)\"/>"],"porcentaje":["Datos y análisis",["por ciento","tasa","descuento","percent"],0,"<path d=\"m18.5 5.5-13 13\"/><circle cx=\"7.5\" cy=\"7.5\" r=\"2.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"16.5\" cy=\"16.5\" r=\"2.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/>"],"calculadora":["Datos y análisis",["calcular","cuentas","calculator"],0,"<rect x=\"5\" y=\"3.5\" width=\"14\" height=\"17\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"8\" y=\"6.5\" width=\"8\" height=\"3\" rx=\"1\"/><path d=\"M8.75 13.25h.01M12 13.25h.01M15.25 13.25h.01M8.75 16.75h.01M12 16.75h.01M15.25 16.75h.01\" stroke-width=\"2\"/>"],"base-datos":["Datos y análisis",["datos","almacenamiento","database"],1,"<ellipse cx=\"12\" cy=\"6\" rx=\"7.5\" ry=\"2.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M4.5 6v12c0 1.38 3.36 2.5 7.5 2.5s7.5-1.12 7.5-2.5V6\"/><path d=\"M4.5 10c0 1.38 3.36 2.5 7.5 2.5s7.5-1.12 7.5-2.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M4.5 14c0 1.38 3.36 2.5 7.5 2.5s7.5-1.12 7.5-2.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"barco":["Operación",["motonave","buque","naviera","ship"],1,"<g style=\"animation: var(--ia-navegar, none)\"><path d=\"M3.5 13h17l-2.3 4.9a2 2 0 0 1-1.8 1.1H7.6a2 2 0 0 1-1.8-1.1Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M6.5 13V9h10l2 4\"/><path d=\"M9.5 9V5.5H13V9\"/></g>"],"puerto":["Operación",["grúa","muelle","terminal","port"],1,"<path d=\"M3.5 20.5h17\"/><path d=\"M6 20.5v-15l10-2V8\"/><path d=\"M6 8h13\"/><g style=\"animation: var(--ia-aterrizar, none)\"><path d=\"M16 8v3.5\"/><rect x=\"13.25\" y=\"11.5\" width=\"5.5\" height=\"4.5\" rx=\"1\" fill=\"currentColor\" fill-opacity=\"0.12\"/></g>"],"contenedor":["Operación",["carga","container","TEU"],1,"<rect x=\"3.5\" y=\"6.5\" width=\"17\" height=\"11\" rx=\"1.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M8 9.5v5M12 9.5v5M16 9.5v5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"camion":["Operación",["transporte","entrega","terrestre","truck"],1,"<g style=\"animation: var(--ia-navegar, none)\"><path d=\"M5.5 17.5H5A1.5 1.5 0 0 1 3.5 16V6.5A1.5 1.5 0 0 1 5 5h8a1.5 1.5 0 0 1 1.5 1.5v11h-5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M14.5 9h3.09a1.5 1.5 0 0 1 1.3.75l1.41 2.47a1.5 1.5 0 0 1 .2.74V16a1.5 1.5 0 0 1-1.5 1.5H19\"/><circle cx=\"7.5\" cy=\"17.5\" r=\"2\"/><circle cx=\"17\" cy=\"17.5\" r=\"2\"/></g>"],"fabrica":["Operación",["planta","producción","molino","factory"],1,"<path d=\"M3.5 20.5v-10l5.5 3.5v-3.5l5.5 3.5V4.5h5.5v16Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M7.5 17.5h2M12 17.5h2\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"caja":["Operación",["paquete","producto","bulto","package"],1,"<path d=\"M12 3.5 19.5 7.5v9L12 20.5l-7.5-4v-9Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M4.5 7.5 12 11.5l7.5-4M12 11.5v9\"/><path d=\"m8.25 5.5 7.5 4\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"inventario":["Operación",["bodega","existencias","estantería","stock"],1,"<rect x=\"3.5\" y=\"12.5\" width=\"8\" height=\"8\" rx=\"1.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"12.5\" y=\"12.5\" width=\"8\" height=\"8\" rx=\"1.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"8\" y=\"3.5\" width=\"8\" height=\"8\" rx=\"1.5\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-aterrizar, none)\"/><path d=\"M7.5 12.5v2.5M16.5 12.5v2.5M12 3.5V6\"/>"],"peso":["Operación",["toneladas","balanza","kilos","weight"],1,"<g style=\"animation: var(--ia-presionar, none)\"><path d=\"M7.4 8.5h9.2a1 1 0 0 1 .98.8l1.9 9.5a1 1 0 0 1-.98 1.2H5.5a1 1 0 0 1-.98-1.2l1.9-9.5a1 1 0 0 1 .98-.8Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"12\" cy=\"6\" r=\"2.5\"/></g>"],"edificio":["Operación",["empresa","oficina","sede","building"],0,"<path d=\"M5.5 20.5v-15a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v15\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M3.5 20.5h17\"/><path d=\"M9 7.5h.01M12 7.5h.01M15 7.5h.01M9 11h.01M12 11h.01M15 11h.01M9 14.5h.01M15 14.5h.01\" stroke-width=\"2\"/><path d=\"M10.5 20.5V17h3v3.5\"/>"],"tienda":["Operación",["comercio","local","punto de venta","store"],0,"<path d=\"M5 3.5h14l1.5 5h-17Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5\"/><path d=\"M10 20.5v-5h4v5\"/>"],"ubicacion":["Operación",["lugar","dirección","pin","location"],1,"<g style=\"animation: var(--ia-aterrizar, none)\"><path d=\"M12 20.5s6.5-5.6 6.5-10.5a6.5 6.5 0 0 0-13 0c0 4.9 6.5 10.5 6.5 10.5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/></g>"],"mapa":["Operación",["plano","territorio","map"],1,"<path d=\"M3.5 6.6a1 1 0 0 1 .6-.92L9 3.5l6 2.5 4.9-2.18a.4.4 0 0 1 .6.37V17.4a1 1 0 0 1-.6.92L15 20.5l-6-2.5-4.9 2.18a.4.4 0 0 1-.6-.37Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M9 3.5V18\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M15 6v14.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"cartera":["Finanzas",["billetera","saldo","cuentas por cobrar","wallet"],1,"<rect x=\"3.5\" y=\"6.5\" width=\"17\" height=\"13\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M16.5 6.5V5a1.5 1.5 0 0 0-1.8-1.47L5.2 5.6\"/><path d=\"M15.5 13.25h2\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"pagos":["Finanzas",["dinero","billete","abono","payment"],1,"<rect x=\"3.5\" y=\"6.5\" width=\"17\" height=\"11\" rx=\"2.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"12\" cy=\"12\" r=\"2.25\" style=\"animation: var(--ia-voltear, none); transform-origin: 12px 12px\"/><path d=\"M7 10v4M17 10v4\"/>"],"moneda":["Finanzas",["dólar","precio","divisa","coin"],1,"<g style=\"animation: var(--ia-voltear, none); transform-origin: 12px 12px\"><circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M14.5 9.25c-.4-.9-1.35-1.5-2.5-1.5-1.5 0-2.5.8-2.5 1.95 0 2.8 5 1.45 5 4.3 0 1.15-1 1.95-2.5 1.95-1.15 0-2.1-.6-2.5-1.5M12 6.5v1.25M12 16.25v1.25\"/></g>"],"tarjeta-credito":["Finanzas",["tarjeta","pago","débito","credit card"],1,"<rect x=\"3.5\" y=\"5.5\" width=\"17\" height=\"13\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M3.5 9.5h17\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M7 14.5h3\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"banco":["Finanzas",["entidad","transferencia","swift","bank"],1,"<path d=\"M3.5 8.5 12 3.5l8.5 5Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M6.5 11v6.5M10.25 11v6.5M13.75 11v6.5M17.5 11v6.5\" style=\"animation: var(--ia-barra-1, none); transform-origin: 12px 17.5px\"/><path d=\"M3.5 20.5h17\"/>"],"recibo":["Finanzas",["ticket","comprobante","soporte","receipt"],1,"<path d=\"m6 3.5 1.5 1 1.5-1 1.5 1 1.5-1 1.5 1 1.5-1 1.5 1 1.5-1v17l-1.5-1-1.5 1-1.5-1-1.5 1-1.5-1-1.5 1-1.5-1-1.5 1Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M9 8.5h3\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M9 11.5h6\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/><path d=\"M9 15.5h6\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-3, none)\"/>"],"usuario":["Personas",["persona","perfil","cuenta","user"],0,"<circle cx=\"12\" cy=\"8\" r=\"4\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M4.5 20.5a7.5 7.5 0 0 1 15 0\"/>"],"usuarios":["Personas",["personas","grupo","equipo de trabajo","users"],0,"<circle cx=\"8\" cy=\"8.5\" r=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"16\" cy=\"8.5\" r=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M3.5 19a4.5 4.5 0 0 1 9 0M11.5 19a4.5 4.5 0 0 1 9 0\"/>"],"usuario-nuevo":["Personas",["invitar","añadir persona","user plus"],1,"<circle cx=\"9.5\" cy=\"8\" r=\"3.75\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M3.5 19.5a6 6 0 0 1 12 0\"/><path d=\"M18 8.5v5M15.5 11h5\" style=\"animation: var(--ia-girar, none); transform-origin: 18px 11px\"/>"],"clientes":["Personas",["compradores","contactos","cartera de clientes","customers"],1,"<circle cx=\"9\" cy=\"8.5\" r=\"3.25\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M3.5 19.25a5.5 5.5 0 0 1 11 0\"/><path d=\"M15.5 5.6a3.25 3.25 0 0 1 0 5.8M17 14.4a5.5 5.5 0 0 1 3.5 4.85\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/>"],"candado":["Seguridad y sistemas",["bloqueado","seguro","privado","lock"],1,"<rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M8 10.5v-3a4 4 0 0 1 8 0v3\" style=\"animation: var(--ia-levantar, none)\"/><path d=\"M12 14.5v2\"/>"],"candado-abierto":["Seguridad y sistemas",["desbloqueado","abierto","unlock"],1,"<rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M8 10.5v-3a4 4 0 0 1 7.75-1.4\" style=\"animation: var(--ia-inclinar, none); transform-origin: 8px 10.5px\"/><path d=\"M12 14.5v2\"/>"],"llave":["Seguridad y sistemas",["acceso","contraseña","clave","key"],1,"<g style=\"animation: var(--ia-inclinar-der, none); transform-origin: 8.5px 15.5px\"><circle cx=\"8.5\" cy=\"15.5\" r=\"4.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M11.7 12.3 20 4M17 7l2.5 2.5M14.5 9.5l1.75 1.75\"/></g>"],"escudo":["Seguridad y sistemas",["protección","seguridad","shield"],1,"<path d=\"M12 3.5 19 6v5.5c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M12 3.5 19 6v5.5c0 4.2-2.9 7.6-7 9Z\" fill=\"currentColor\" fill-opacity=\"0.12\" stroke=\"none\" style=\"animation: var(--ia-destellar, none)\"/>"],"huella":["Seguridad y sistemas",["biometría","identidad","fingerprint"],1,"<path d=\"M6.2 17.6A8.6 8.6 0 0 1 5 13.2a7 7 0 0 1 13.2-3.3\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M9.4 19.7A11.4 11.4 0 0 1 8.5 13.3a3.5 3.5 0 0 1 7 0c0 1.1-.1 2.2-.3 3.2\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/><path d=\"M12 13.3c0 2.6.5 5 1.4 7.2\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-3, none)\"/><path d=\"M19 13.3c0 1.7-.2 3.3-.6 4.8\"/><path d=\"M7 5.4a8.6 8.6 0 0 1 10 0\"/>"],"servidor":["Seguridad y sistemas",["servidor","host","infraestructura","server"],1,"<rect x=\"3.5\" y=\"4\" width=\"17\" height=\"7\" rx=\"2\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"3.5\" y=\"13\" width=\"17\" height=\"7\" rx=\"2\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M7 7.5h.01M7 16.5h.01\" stroke-width=\"2\" style=\"animation: var(--ia-destellar, none)\"/><path d=\"M11 7.5h6M11 16.5h6\"/>"],"nube":["Seguridad y sistemas",["en línea","almacenamiento","cloud"],1,"<path d=\"M7.5 18.75A4 4 0 0 1 6 11.04a5.5 5.5 0 0 1 10.92-1.19A4.5 4.5 0 0 1 16 18.75Z\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-navegar, none)\"/>"],"nube-subir":["Seguridad y sistemas",["sincronizar","subir a la nube","cloud upload"],1,"<path d=\"M8.5 18.75h-1A4 4 0 0 1 6 11.04a5.5 5.5 0 0 1 10.92-1.19A4.5 4.5 0 0 1 16 18.75h-.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><g style=\"animation: var(--ia-subir, none)\"><path d=\"M12 20.5v-8M9 15.5l3-3 3 3\"/></g>"],"nube-bajar":["Seguridad y sistemas",["descargar de la nube","sincronizar","cloud download"],1,"<path d=\"M8.5 18.75h-1A4 4 0 0 1 6 11.04a5.5 5.5 0 0 1 10.92-1.19A4.5 4.5 0 0 1 16 18.75h-.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><g style=\"animation: var(--ia-caer, none)\"><path d=\"M12 12.5v8M9 17.5l3 3 3-3\"/></g>"],"codigo":["Seguridad y sistemas",["desarrollo","html","programar","code"],1,"<path d=\"M8 7.5 3.5 12 8 16.5\" style=\"animation: var(--ia-separar-izq, none)\"/><path d=\"M16 7.5 20.5 12 16 16.5\" style=\"animation: var(--ia-separar-der, none)\"/><path d=\"m13.5 5.5-3 13\"/>"],"terminal":["Seguridad y sistemas",["consola","comandos","línea de comandos","terminal"],1,"<rect x=\"3.5\" y=\"4.5\" width=\"17\" height=\"15\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M7.5 9.5 10 12l-2.5 2.5\" style=\"animation: var(--ia-empujar, none)\"/><path d=\"M12.5 14.5h4\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"api":["Seguridad y sistemas",["interfaz","llaves","servicio","api"],1,"<path d=\"M8.5 4.5h-1a2 2 0 0 0-2 2v3.25c0 1.1-.9 2.25-2 2.25 1.1 0 2 1.15 2 2.25v3.25a2 2 0 0 0 2 2h1\" style=\"animation: var(--ia-separar-izq, none)\"/><path d=\"M15.5 4.5h1a2 2 0 0 1 2 2v3.25c0 1.1.9 2.25 2 2.25-1.1 0-2 1.15-2 2.25v3.25a2 2 0 0 1-2 2h-1\" style=\"animation: var(--ia-separar-der, none)\"/><circle cx=\"12\" cy=\"12\" r=\"1.25\" fill=\"currentColor\" stroke=\"none\"/>"],"integracion":["Seguridad y sistemas",["conectar","enchufe","plugin","integration"],1,"<g style=\"animation: var(--ia-empujar-arr, none)\"><path d=\"M9 3.5v4M15 3.5v4\"/><path d=\"M6.5 7.5h11V11a5.5 5.5 0 0 1-11 0Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/></g><path d=\"M12 16.5v4\"/>"],"flujo":["Seguridad y sistemas",["proceso","automatización","diagrama","workflow"],1,"<rect x=\"3.5\" y=\"3.5\" width=\"6\" height=\"6\" rx=\"2\" fill=\"currentColor\" fill-opacity=\"0.12\"/><rect x=\"14.5\" y=\"14.5\" width=\"6\" height=\"6\" rx=\"2\" fill=\"currentColor\" fill-opacity=\"0.12\"/><circle cx=\"6.5\" cy=\"17.5\" r=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M9.5 6.5H15a2.5 2.5 0 0 1 2.5 2.5v5.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-1, none)\"/><path d=\"M6.5 9.5v5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ia-trazo-2, none)\"/>"],"reproducir":["Multimedia",["play","iniciar","video"],1,"<path d=\"M7 5.4v13.2a.8.8 0 0 0 1.2.68l10.7-6.6a.8.8 0 0 0 0-1.36L8.2 4.72A.8.8 0 0 0 7 5.4Z\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-empujar, none)\"/>"],"pausa":["Multimedia",["detener","pausar","pause"],1,"<rect x=\"6.5\" y=\"5\" width=\"3.5\" height=\"14\" rx=\"1\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-encoger-1, none); transform-origin: 8.25px 12px\"/><rect x=\"14\" y=\"5\" width=\"3.5\" height=\"14\" rx=\"1\" fill=\"currentColor\" fill-opacity=\"0.12\" style=\"animation: var(--ia-encoger-2, none); transform-origin: 15.75px 12px\"/>"],"video":["Multimedia",["grabación","cámara","reunión","video"],1,"<rect x=\"3.5\" y=\"6\" width=\"12\" height=\"12\" rx=\"3\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"m15.5 10 4.17-2.5a.55.55 0 0 1 .83.47v8.06a.55.55 0 0 1-.83.47L15.5 14\" style=\"animation: var(--ia-empujar, none)\"/>"],"sol":["Tema",["claro","día","tema claro","light"],1,"<circle cx=\"12\" cy=\"12\" r=\"3.75\" fill=\"currentColor\" fill-opacity=\"0.12\"/><g style=\"animation: var(--ia-rayos, none); transform-origin: 12px 12px\"><path d=\"M12 3.5v2.25M12 18.25v2.25M3.5 12h2.25M18.25 12h2.25M5.99 5.99l1.59 1.59M16.42 16.42l1.59 1.59M5.99 18.01l1.59-1.59M16.42 7.58l1.59-1.59\"/></g>"],"luna":["Tema",["oscuro","noche","tema oscuro","dark"],1,"<g style=\"animation: var(--ia-inclinar, none); transform-origin: 12px 12px\"><path d=\"M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z\" fill=\"currentColor\" fill-opacity=\"0.12\"/></g>"],"contraste":["Tema",["automático","tema del sistema","contrast"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\"/><path d=\"M12 3.5a8.5 8.5 0 0 1 0 17Z\" fill=\"currentColor\" stroke=\"none\" style=\"animation: var(--ia-voltear, none); transform-origin: 12px 12px\"/>"],"cargando":["Indicadores",["spinner","espera","procesando","loading"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" stroke-opacity=\"0.2\"/><path d=\"M12 3.5a8.5 8.5 0 0 1 8.5 8.5\" style=\"animation: var(--ind-girar, ob-girar 800ms linear infinite); transform-origin: 12px 12px\"/>"],"en-curso":["Indicadores",["pulso","en vivo","activo","live"],1,"<circle cx=\"12\" cy=\"12\" r=\"3.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"12\" r=\"3.5\" vector-effect=\"non-scaling-stroke\" style=\"animation: var(--ind-pulso, ob-pulso 2400ms cubic-bezier(0.16, 1, 0.3, 1) infinite); transform-origin: 12px 12px\"/>"],"exito-animado":["Indicadores",["hecho","completado","confirmación","success"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\" stroke=\"none\" style=\"animation: var(--ind-aparecer, ob-aparecer 400ms cubic-bezier(0.16, 1, 0.3, 1) both)\"/><circle cx=\"12\" cy=\"12\" r=\"8.5\" transform=\"rotate(-90 12 12)\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ind-trazo, ob-trazar 600ms cubic-bezier(0.16, 1, 0.3, 1) both)\"/><path d=\"m8.25 12.25 2.5 2.5 5-5.25\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ind-trazo-2, ob-trazar 420ms cubic-bezier(0.16, 1, 0.3, 1) 280ms both)\"/>"],"error-animado":["Indicadores",["fallo","rechazo","falla","error"],1,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"currentColor\" fill-opacity=\"0.12\" stroke=\"none\" style=\"animation: var(--ind-aparecer, ob-aparecer 400ms cubic-bezier(0.16, 1, 0.3, 1) both)\"/><circle cx=\"12\" cy=\"12\" r=\"8.5\" transform=\"rotate(-90 12 12)\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ind-trazo, ob-trazar 600ms cubic-bezier(0.16, 1, 0.3, 1) both)\"/><path d=\"m9.25 9.25 5.5 5.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ind-trazo-2, ob-trazar 360ms cubic-bezier(0.16, 1, 0.3, 1) 280ms both)\"/><path d=\"m14.75 9.25-5.5 5.5\" pathLength=\"1\" stroke-dasharray=\"1\" style=\"animation: var(--ind-trazo-3, ob-trazar 360ms cubic-bezier(0.16, 1, 0.3, 1) 380ms both)\"/>"],"progreso":["Indicadores",["avance","porcentaje","carga","progress"],0,"<circle cx=\"12\" cy=\"12\" r=\"8.5\" stroke-opacity=\"0.2\"/><circle cx=\"12\" cy=\"12\" r=\"8.5\" transform=\"rotate(-90 12 12)\" pathLength=\"100\" stroke-dasharray=\"100\" style=\"stroke-dashoffset: calc(100 - var(--progreso, 0)); transition: stroke-dashoffset 240ms cubic-bezier(0.16, 1, 0.3, 1)\"/>"]};
  var G = {"punto":[["neutro","informativo"],"<circle cx=\"6\" cy=\"6\" r=\"3\" fill=\"currentColor\"/>"],"anillo":[["pendiente","por iniciar"],"<circle cx=\"6\" cy=\"6\" r=\"4.7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/>"],"medio":[["en proceso","parcial"],"<circle cx=\"6\" cy=\"6\" r=\"4.7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/><path d=\"M6 3a3 3 0 0 1 0 6Z\" fill=\"currentColor\"/>"],"cursor":[["en curso","vivo"],"<path d=\"M1 7.8h10v3H1z\" fill=\"currentColor\"/>"],"lleno":[["completado","entregado"],"<path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M6 .5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm-1.87 5.17-1.06 1.06 2.29 2.29 3.71-4.33-1.14-.98-2.63 3.07Z\"/>"],"rombo":[["vencido","urgente"],"<path d=\"M6 .7 11.3 6 6 11.3.7 6Z\" fill=\"currentColor\"/>"],"guion":[["anulado","sin dato"],"<circle cx=\"6\" cy=\"6\" r=\"4.7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/><path d=\"M2.7 9.3 9.3 2.7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/>"]};

  var catalogo = {};
  Object.keys(D).forEach(function (n) {
    catalogo[n] = { categoria: D[n][0], etiquetas: D[n][1].slice(), animado: D[n][2] === 1 };
  });
  var catalogoGlifos = {};
  Object.keys(G).forEach(function (n) {
    catalogoGlifos[n] = { etiquetas: G[n][0].slice() };
  });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var avisados = {};
  function avisar(tipo, n) {
    if (avisados[tipo + n]) return;
    avisados[tipo + n] = true;
    if (window.console) console.warn('Obsidiana: ' + tipo + ' desconocido «' + n + '»');
  }

  function accesible(titulo) {
    return titulo
      ? ' role="img"><title>' + esc(titulo) + '</title>'
      : ' aria-hidden="true">';
  }

  function icono(nombre, op) {
    op = typeof op === 'number' ? { tamano: op } : op || {};
    var d = D[nombre];
    if (!d) {
      avisar('icono', nombre);
      return '';
    }
    var t = Number(op.tamano) || 16;
    var clase = 'ob-icono' + (op.clase ? ' ' + esc(op.clase) : '');
    var estilo = op.progreso != null ? ' style="--progreso:' + Number(op.progreso) + '"' : '';
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + t + '" height="' + t + '" ' +
      RAIZ + ' class="' + clase + '" data-icono="' + nombre + '" focusable="false"' + estilo +
      accesible(op.titulo) + d[3] + '</svg>'
    );
  }

  function glifo(forma, op) {
    op = op || {};
    var g = G[forma];
    if (!g) {
      avisar('glifo', forma);
      return '';
    }
    var t = Number(op.tamano) || 12;
    var clase = 'ob-glifo-dibujo' + (op.clase ? ' ' + esc(op.clase) : '');
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" width="' + t + '" height="' + t +
      '" class="' + clase + '" data-glifo="' + forma + '" focusable="false"' +
      accesible(op.titulo) + g[1] + '</svg>'
    );
  }

  var SELECTOR = '[data-icono]:not(svg), [data-glifo]:not(svg)';

  function sustituir(el) {
    var esGlifo = el.hasAttribute('data-glifo');
    var nombre = el.getAttribute(esGlifo ? 'data-glifo' : 'data-icono');
    var op = {
      tamano: el.getAttribute('data-tamano'),
      titulo: el.getAttribute('data-titulo'),
      clase: el.getAttribute('class'),
      progreso: el.getAttribute('data-progreso'),
    };
    var html = esGlifo ? glifo(nombre, op) : icono(nombre, op);
    if (!html) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    var svg = tmp.firstChild;
    if (el.id) svg.id = el.id;
    var estilo = el.getAttribute('style');
    if (estilo) svg.setAttribute('style', (svg.getAttribute('style') || '') + ';' + estilo);
    el.parentNode.replaceChild(svg, el);
  }

  function hidratarIconos(raiz) {
    raiz = raiz || document;
    if (raiz.nodeType === 1 && raiz.matches(SELECTOR)) {
      sustituir(raiz);
      return;
    }
    var lista = raiz.querySelectorAll ? raiz.querySelectorAll(SELECTOR) : [];
    for (var k = 0; k < lista.length; k++) sustituir(lista[k]);
  }

  function reproducirIcono(el) {
    if (!el) return;
    el.classList.remove('ob-icono-reproducir');
    void el.getBoundingClientRect();
    el.classList.add('ob-icono-reproducir');
    clearTimeout(el.__obReproducir);
    el.__obReproducir = setTimeout(function () {
      el.classList.remove('ob-icono-reproducir');
    }, 1000);
  }

  function observar() {
    hidratarIconos(document);
    if (!window.MutationObserver) return;
    new MutationObserver(function (cambios) {
      for (var k = 0; k < cambios.length; k++) {
        var nodos = cambios[k].addedNodes;
        for (var j = 0; j < nodos.length; j++) if (nodos[j].nodeType === 1) hidratarIconos(nodos[j]);
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  Object.assign(O, {
    versionIconos: '2.0.0',
    iconos: catalogo,
    icono: icono,
    glifos: catalogoGlifos,
    glifo: glifo,
    hidratarIconos: hidratarIconos,
    reproducirIcono: reproducirIcono,
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observar);
  else observar();
})();

/*
 * Obsidiana · ilustraciones.js · v2.0.0
 * Generado por iconos/fuente/generar.mjs. No editar a mano.
 *
 * Script clásico (sin módulos): funciona con <script src> y desde file://.
 *
 *   Obsidiana.ilustraciones                    { nombre: { titulo, uso } }
 *   Obsidiana.ilustracion(nombre, opciones)    → cadena SVG para poner en la página.
 *                                                Opciones: titulo, clase, ancho (160)
 *   Obsidiana.hidratarIlustraciones(raiz)      sustituye <span data-ilustracion="nombre">
 *   Obsidiana.reproducirIlustracion(svg)       repite la animación de entrada
 *
 * Las ilustraciones usan variables del sistema (--sup-2, --linea-fuerte, --cursor…): van en línea
 * para seguir el tema del contenedor. Su estilo está en iconos/iconos.css. La entrada se anima una sola vez al insertarse.
 */
(function () {
  'use strict';
  var O = (window.Obsidiana = window.Obsidiana || {});
  var D = {"sin-datos":["Sin datos","Una tabla o lista que aún no tiene registros.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"sin-datos\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"28\" y=\"20\" width=\"104\" height=\"80\" rx=\"12\" class=\"ob-il-a ob-il-sup\" style=\"--d:0ms\"/><path d=\"M28 40h104\" pathLength=\"1\" class=\"ob-il-t ob-il-fina\" style=\"--d:120ms\"/><path d=\"M42 30h24\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:200ms\"/><path d=\"M76 30h16\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:240ms\"/><path d=\"M104 30h14\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:420ms\"/><path style=\"--d:300ms\" d=\"M42 55h76\" class=\"ob-il-a ob-il-hueco\"/><path style=\"--d:360ms\" d=\"M42 69h76\" class=\"ob-il-a ob-il-hueco\"/><path style=\"--d:420ms\" d=\"M42 83h76\" class=\"ob-il-a ob-il-hueco\"/></svg>"],"sin-resultados":["Sin resultados","Una búsqueda o un filtro que no devuelve nada.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"sin-resultados\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"24\" y=\"20\" width=\"96\" height=\"72\" rx=\"12\" class=\"ob-il-a ob-il-sup\" style=\"--d:0ms\"/><path d=\"M38 38h44\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:150ms\"/><path d=\"M38 52h30\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:210ms\"/><path d=\"M38 66h38\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:270ms\"/><circle style=\"--d:300ms\" cx=\"106\" cy=\"72\" r=\"17\" class=\"ob-il-a ob-il-frente\"/><circle cx=\"106\" cy=\"72\" r=\"16\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:340ms\"/><path d=\"m117.5 83.5 13 13\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:560ms\"/><path d=\"M100 72h12\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:620ms\"/></svg>"],"sin-conexion":["Sin conexión","Un servicio externo o una red que no responde.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"sin-conexion\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"16\" y=\"34\" width=\"48\" height=\"48\" rx=\"12\" class=\"ob-il-a ob-il-sup\" style=\"--d:0ms\"/><rect x=\"96\" y=\"34\" width=\"48\" height=\"48\" rx=\"12\" class=\"ob-il-a ob-il-sup\" style=\"--d:80ms\"/><path d=\"M28 50h24\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:200ms\"/><path d=\"M28 60h15\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:240ms\"/><path d=\"M28 70h20\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:270ms\"/><path d=\"M108 50h24\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:260ms\"/><path d=\"M108 60h15\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:300ms\"/><path d=\"M108 70h20\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:330ms\"/><path d=\"M64 58h8\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:340ms\"/><path d=\"M96 58h-8\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:340ms\"/><path d=\"m79 50-4 16\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:520ms\"/><path d=\"m87 50-4 16\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:580ms\"/></svg>"],"error":["Error","Algo falló al cargar o guardar; se acompaña de la causa y de cómo resolverla.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"error\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"30\" y=\"18\" width=\"96\" height=\"72\" rx=\"12\" class=\"ob-il-a ob-il-sup\" style=\"--d:0ms\"/><path d=\"M44 36h40\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:150ms\"/><path d=\"M44 50h26\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:200ms\"/><path d=\"M44 68h12l4-7 6 13 4-6h14\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:260ms\"/><circle style=\"--d:320ms\" cx=\"118\" cy=\"84\" r=\"18\" class=\"ob-il-a ob-il-frente\"/><circle cx=\"118\" cy=\"84\" r=\"16\" pathLength=\"1\" class=\"ob-il-t ob-il-rojo\" style=\"--d:360ms\"/><path d=\"M118 76v9\" pathLength=\"1\" class=\"ob-il-t ob-il-rojo\" style=\"--d:560ms\"/><circle style=\"--d:640ms\" cx=\"118\" cy=\"91\" r=\"1.4\" class=\"ob-il-a ob-il-punto-rojo\"/></svg>"],"sin-permisos":["Sin permisos","Contenido que existe pero que este usuario no puede ver.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"sin-permisos\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"26\" y=\"22\" width=\"108\" height=\"72\" rx=\"12\" class=\"ob-il-a ob-il-sup\" style=\"--d:0ms\"/><path d=\"M40 40h44\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:150ms\"/><path d=\"M40 54h30\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:200ms\"/><path d=\"M40 68h36\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:250ms\"/><rect style=\"--d:300ms\" x=\"88\" y=\"54\" width=\"34\" height=\"28\" rx=\"7\" class=\"ob-il-a ob-il-frente\"/><rect x=\"90\" y=\"56\" width=\"30\" height=\"24\" rx=\"6\" class=\"ob-il-a ob-il-sup\" style=\"--d:320ms\"/><path d=\"M97 56v-6a8 8 0 0 1 16 0v6\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:420ms\"/><path d=\"M105 64v8\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:600ms\"/></svg>"],"todo-al-dia":["Todo al día","No queda nada pendiente: bandeja vacía, tareas cumplidas.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"todo-al-dia\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"34\" y=\"22\" width=\"92\" height=\"76\" rx=\"12\" class=\"ob-il-a ob-il-sup\" style=\"--d:0ms\"/><path d=\"M66 42h44\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:180ms\"/><path d=\"M66 60h32\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:240ms\"/><path d=\"M66 78h38\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:300ms\"/><path d=\"m48 42 3.5 3.5 6.5-7.5\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:360ms\"/><path d=\"m48 60 3.5 3.5 6.5-7.5\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:460ms\"/><path d=\"m48 78 3.5 3.5 6.5-7.5\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:560ms\"/></svg>"],"primera-vez":["Primera vez","Un módulo nuevo sin elementos: invita a crear el primero.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"primera-vez\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"24\" y=\"32\" width=\"32\" height=\"56\" rx=\"9\" class=\"ob-il-a ob-il-sup\" style=\"--d:0ms\"/><rect x=\"64\" y=\"32\" width=\"32\" height=\"56\" rx=\"9\" class=\"ob-il-a ob-il-sup\" style=\"--d:80ms\"/><path d=\"M32 45h16\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:200ms\"/><path d=\"M32 53h10\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:230ms\"/><path d=\"M72 45h16\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:260ms\"/><path d=\"M72 53h12\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:290ms\"/><rect style=\"--d:240ms\" x=\"104\" y=\"32\" width=\"32\" height=\"56\" rx=\"9\" class=\"ob-il-a ob-il-hueco\"/><circle style=\"--d:360ms\" cx=\"120\" cy=\"60\" r=\"11\" class=\"ob-il-a ob-il-acento-suave\"/><path d=\"M120 54v12M114 60h12\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:460ms\"/></svg>"],"archivo-por-subir":["Archivo por subir","Zona para soltar o elegir un archivo (importación de Excel, adjuntos).","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"archivo-por-subir\" aria-hidden=\"true\" focusable=\"false\"><rect style=\"--d:0ms\" x=\"22\" y=\"56\" width=\"116\" height=\"46\" rx=\"12\" class=\"ob-il-a ob-il-hueco\"/><path style=\"--d:100ms\" d=\"M68 14h18l12 12v34a6 6 0 0 1-6 6H68a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6Z\" class=\"ob-il-a ob-il-sup\"/><path d=\"M86 14v12h12\" pathLength=\"1\" class=\"ob-il-t ob-il-fina\" style=\"--d:220ms\"/><path d=\"M70 36h16\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:260ms\"/><path d=\"M70 44h11\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:300ms\"/><path d=\"M80 94V78M73 85l7-7 7 7\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:460ms\"/></svg>"],"en-construccion":["En construcción","Una sección prevista que todavía no está disponible.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"en-construccion\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"32\" y=\"22\" width=\"42\" height=\"34\" rx=\"8\" class=\"ob-il-a ob-il-sup\" style=\"--d:0ms\"/><rect x=\"80\" y=\"22\" width=\"48\" height=\"34\" rx=\"8\" class=\"ob-il-a ob-il-sup\" style=\"--d:60ms\"/><rect x=\"32\" y=\"62\" width=\"42\" height=\"36\" rx=\"8\" class=\"ob-il-a ob-il-sup\" style=\"--d:120ms\"/><path d=\"M42 34h20\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:220ms\"/><path d=\"M42 42h12\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:250ms\"/><path d=\"M90 34h26\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:280ms\"/><path d=\"M90 42h16\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:310ms\"/><path d=\"M42 75h18\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:340ms\"/><rect style=\"--d:420ms\" x=\"80\" y=\"62\" width=\"48\" height=\"36\" rx=\"8\" class=\"ob-il-a ob-il-hueco-acento\"/><path d=\"M95 80h18\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:600ms\"/></svg>"],"sin-notificaciones":["Sin notificaciones","La bandeja de avisos está vacía.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"sin-notificaciones\" aria-hidden=\"true\" focusable=\"false\"><path style=\"--d:0ms\" d=\"M62 70V54a18 18 0 0 1 36 0v16l5 7a1.5 1.5 0 0 1-1.2 2.4H58.2a1.5 1.5 0 0 1-1.2-2.4Z\" class=\"ob-il-a ob-il-sup\"/><path d=\"M80 36v-5\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:180ms\"/><path d=\"M73 83a7 7 0 0 0 14 0\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:260ms\"/><circle cx=\"101\" cy=\"38\" r=\"6\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:460ms\"/><path d=\"M44 96h72\" pathLength=\"1\" class=\"ob-il-t ob-il-fina\" style=\"--d:200ms\"/></svg>"],"sin-rutas":["Sin viajes en curso","No hay rutas activas en el mapa.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"sin-rutas\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"24\" y=\"22\" width=\"112\" height=\"76\" rx=\"12\" class=\"ob-il-a ob-il-sup\" style=\"--d:0ms\"/><path style=\"--d:200ms\" d=\"M48 74C66 72 66 54 84 50s20-4 28-6\" class=\"ob-il-a ob-il-hueco\"/><rect x=\"39\" y=\"65\" width=\"18\" height=\"18\" rx=\"5\" class=\"ob-il-a ob-il-sup\" style=\"--d:120ms\"/><rect x=\"103\" y=\"35\" width=\"18\" height=\"18\" rx=\"5\" class=\"ob-il-a ob-il-sup\" style=\"--d:160ms\"/><path d=\"M43 90h10\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:460ms\"/></svg>"],"sin-documentos":["Sin documentos","Un expediente sin archivos adjuntos.","<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 120\" width=\"160\" height=\"120\" fill=\"none\" class=\"ob-ilustracion\" data-ilustracion=\"sin-documentos\" aria-hidden=\"true\" focusable=\"false\"><path style=\"--d:0ms\" d=\"M60 18h28l16 16v48a8 8 0 0 1-8 8H60a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z\" class=\"ob-il-a ob-il-sup\"/><path d=\"M88 18v16h16\" pathLength=\"1\" class=\"ob-il-t ob-il-fina\" style=\"--d:150ms\"/><path d=\"M64 46h12\" pathLength=\"1\" class=\"ob-il-t ob-il-acento\" style=\"--d:420ms\"/><path d=\"M64 58h28\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:260ms\"/><path d=\"M64 70h18\" pathLength=\"1\" class=\"ob-il-t ob-il-linea\" style=\"--d:320ms\"/></svg>"]};

  var catalogo = {};
  Object.keys(D).forEach(function (n) {
    catalogo[n] = { titulo: D[n][0], uso: D[n][1] };
  });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function ilustracion(nombre, op) {
    op = op || {};
    var d = D[nombre];
    if (!d) {
      if (window.console) console.warn('Obsidiana: ilustración desconocida «' + nombre + '»');
      return '';
    }
    var s = d[2];
    if (op.clase) s = s.replace('class="ob-ilustracion"', 'class="ob-ilustracion ' + esc(op.clase) + '"');
    if (op.ancho) {
      var an = Number(op.ancho);
      s = s.replace('width="160" height="120"', 'width="' + an + '" height="' + Math.round((an * 3) / 4) + '"');
    }
    if (op.titulo) {
      s = s
        .replace(' aria-hidden="true"', ' role="img"')
        .replace(/^(<svg[^>]*>)/, '$1<title>' + esc(op.titulo) + '</title>');
    }
    return s;
  }

  var SELECTOR = '[data-ilustracion]:not(svg)';

  function sustituir(el) {
    var html = ilustracion(el.getAttribute('data-ilustracion'), {
      titulo: el.getAttribute('data-titulo'),
      clase: el.getAttribute('class'),
      ancho: el.getAttribute('data-ancho'),
    });
    if (!html) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    var svg = tmp.firstChild;
    if (el.id) svg.id = el.id;
    el.parentNode.replaceChild(svg, el);
  }

  function hidratarIlustraciones(raiz) {
    raiz = raiz || document;
    if (raiz.nodeType === 1 && raiz.matches(SELECTOR)) {
      sustituir(raiz);
      return;
    }
    var lista = raiz.querySelectorAll ? raiz.querySelectorAll(SELECTOR) : [];
    for (var k = 0; k < lista.length; k++) sustituir(lista[k]);
  }

  function reproducirIlustracion(svg) {
    if (!svg || !svg.parentNode) return svg;
    var copia = svg.cloneNode(true);
    svg.parentNode.replaceChild(copia, svg);
    return copia;
  }

  function observar() {
    hidratarIlustraciones(document);
    if (!window.MutationObserver) return;
    new MutationObserver(function (cambios) {
      for (var k = 0; k < cambios.length; k++) {
        var nodos = cambios[k].addedNodes;
        for (var j = 0; j < nodos.length; j++) if (nodos[j].nodeType === 1) hidratarIlustraciones(nodos[j]);
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  Object.assign(O, {
    versionIlustraciones: '2.0.0',
    ilustraciones: catalogo,
    ilustracion: ilustracion,
    hidratarIlustraciones: hidratarIlustraciones,
    reproducirIlustracion: reproducirIlustracion,
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observar);
  else observar();
})();

/*!
 * Obsidiana 2 · comportamientos (JavaScript puro, sin dependencias).
 * Armado por herramientas/empaquetar.mjs con las piezas de js/fuente/. No editar aquí.
 *
 *   <link rel="stylesheet" href="css/obsidiana.css">
 *   <script src="iconos/iconos.js" defer></script>
 *   <script src="ilustraciones/ilustraciones.js" defer></script>
 *   <script src="js/obsidiana.js" defer></script>
 *
 * Guion clásico: funciona con doble clic (file://) y por http. Expone window.Obsidiana y arranca
 * solo con los atributos data-ob-*. Lo que se agregue después al documento también arranca solo.
 *
 * Para que el tema no parpadee al cargar, esto va en <head>, antes de las hojas de estilo:
 *   <script>
 *     try { document.documentElement.dataset.theme = localStorage.getItem("obsidiana:tema") === "claro" ? "claro" : "oscuro"; }
 *     catch { document.documentElement.dataset.theme = "oscuro"; }
 *   </script>
 */
(function () {
"use strict";

/* ========================================================================================== */
/* Núcleo: ayudantes, números, preferencias, iconos, foco y avisos por voz                       */
/* ========================================================================================== */
const O = (window.Obsidiana = window.Obsidiana || {});
O.version = "2.0.0";
O.config = O.config || {};

const doc = document;
const raiz = doc.documentElement;

const $ = (sel, ctx = doc) => ctx.querySelector(sel);
const $$ = (sel, ctx = doc) => Array.from(ctx.querySelectorAll(sel));
const elemento = (x) => (typeof x === "string" ? doc.getElementById(x) || $(x) : x);
/** accion: { texto, hacer }, igual en un aviso, un proceso y la campana. alHacer y alPulsar son los nombres de antes. */
const loQueHace = (accion) => accion?.hacer || accion?.alHacer || accion?.alPulsar;
const limitar = (v, min, max) => Math.min(Math.max(v, min), max);

function crear(etiqueta, clase, html) {
  const e = doc.createElement(etiqueta);
  if (clase) e.className = clase;
  if (html != null) e.innerHTML = html;
  return e;
}

let contadorId = 0;
const uid = (prefijo = "ob") => `${prefijo}-${(++contadorId).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
function asegurarId(el, prefijo) {
  if (!el.id) el.id = uid(prefijo);
  return el.id;
}

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapar = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ESCAPES[c]);

/** Texto sin mayúsculas ni tildes, para buscar como en las listas. */
const normalizar = (t) =>
  String(t ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Lanza "ob:nombre" en un elemento. Con `cancelable`, quien escucha puede impedir la acción. */
function emitir(el, nombre, detail, cancelable = false) {
  const ev = new CustomEvent(`ob:${nombre}`, { bubbles: true, cancelable, detail });
  el.dispatchEvent(ev);
  return ev;
}

/* --- Movimiento ---------------------------------------------------------------------------- */
const consultaReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
/** Manda lo que diga la herramienta (data-movimiento="reducido" o "pleno"). Si no dice nada, el equipo. */
const reducido = () => (raiz.getAttribute("data-movimiento") || (consultaReducido.matches ? "reducido" : "pleno")) === "reducido";
const visible = (el) => !!(el && el.getClientRects && el.getClientRects().length);
const reflujo = (el) => el.offsetWidth;

/* Píxeles del monitor. En Windows lo normal es 125 o 150 %: una pieza que cae en medio píxel reparte su
   canto de luz entre dos y se ve apagada. Lo que se coloca por código se redondea con esto. */
const pixel = (v) => Math.round(v * devicePixelRatio) / devicePixelRatio;
/** Corre `fn` cuando la ventana pasa a un monitor con otra escala o cambia el zoom. */
function alCambiarEscala(fn) {
  matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener("change", () => (fn(), alCambiarEscala(fn)), { once: true });
}

/** Vuelve a reproducir la animación CSS de un elemento. */
function reanimar(el) {
  if (!el) return;
  el.style.animation = "none";
  reflujo(el);
  el.style.animation = "";
}
/* Los tiempos y las curvas se leen una vez: leer un token en medio de un cambio obliga al navegador a
   calcular el estilo de la página entera en ese instante. Se olvidan si cambia el tema, la marca o la densidad */
let leidos = {};
const leerToken = (token) => (leidos[token] ??= getComputedStyle(raiz).getPropertyValue(token).trim());
const olvidarTokens = () => (leidos = {});
/** Una duración de los tokens, en milisegundos: tiempo("--t-vista", 240). */
function tiempo(token, respaldo = 0) {
  const v = leerToken(token);
  const n = parseFloat(v);
  if (!isFinite(n)) return respaldo;
  return /ms$/.test(v) ? n : n * 1000;
}
/** Una curva de los tokens (incluidas las de linear()). */
const curva = (token) => leerToken(token) || "cubic-bezier(0.16, 1, 0.3, 1)";
function animar(el, fotogramas, opciones) {
  if (!el.animate) return null;
  try {
    return el.animate(fotogramas, opciones);
  } catch {
    try {
      return el.animate(fotogramas, { ...opciones, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    } catch {
      return null;
    }
  }
}
const cuadro = () => new Promise(requestAnimationFrame);
/** Cada cuánto dibuja este equipo en reposo, en ms: 16,7 a 60 Hz; 33 si el navegador ahorra batería. */
async function ritmo() {
  const saltos = [];
  let antes = await cuadro();
  for (let i = 0; i < 40; i++) {
    const t = await cuadro();
    saltos.push(t - antes);
    antes = t;
  }
  return saltos.sort((a, b) => a - b)[20];
}
/** Cuenta los cuadros que se pierden mientras corre `hacer`. Devuelve { cuadros, perdidos, peor, saltos }. */
async function medir(hacer, periodo) {
  const cada = periodo || (await ritmo());
  const saltos = [];
  let vivo = true;
  let antes = await cuadro();
  requestAnimationFrame(function tic(t) {
    saltos.push(t - antes);
    antes = t;
    if (vivo) requestAnimationFrame(tic);
  });
  await hacer();
  vivo = false;
  const cuadros = saltos.reduce((s, d) => s + Math.max(1, Math.round(d / cada)), 0);
  return { cuadros, perdidos: cuadros - saltos.length, peor: Math.round(Math.max(0, ...saltos)), saltos };
}
O.movimiento = {
  reducido,
  tiempo,
  /** Reordena: cada elemento va de su sitio viejo al nuevo. deslizar(elementos, () => cambiar) */
  deslizar: (elementos, cambio) => flip(elementos, cambio),
  /** Una cara lisa va de un rectángulo a otro. viajar(de, a, { cara, llega, radio, retraso, duracion }) */
  viajar: (de, a, op) => viajar(de, a, op),
  /** La misma cosa en otra vista: lo que tenga el mismo data-id se convierte en lo otro. await mudar(desde, hacia, () => cambiar) */
  mudar: (desde, hacia, cambio) => mudar(desde, hacia, cambio),
  ritmo,
  medir
};

/* --- Preferencias guardadas ------------------------------------------------------------------ */
const almacen = {
  leer(clave) {
    try {
      return localStorage.getItem(clave);
    } catch {
      return null;
    }
  },
  guardar(clave, valor) {
    try {
      localStorage.setItem(clave, valor);
    } catch {
      /* almacenamiento bloqueado: la preferencia vive solo en esta sesión */
    }
  }
};

/* --- Números ----------------------------------------------------------------------------------- */
const LOCALE = raiz.getAttribute("data-locale") || "es-CO";
const formatos = {};
/** Los decimales se fijan siempre: cada navegador usa un valor por defecto distinto. */
function formatear(valor, decimales = -1) {
  const f = (formatos[decimales] ??= new Intl.NumberFormat(
    LOCALE,
    decimales < 0
      ? { minimumFractionDigits: 0, maximumFractionDigits: 2 }
      : { minimumFractionDigits: decimales, maximumFractionDigits: decimales }
  ));
  return f.format(valor).replace(/^-/, "−");
}
/** Lee un número escrito en formato colombiano ("1.234,5") o internacional ("1234.5"). */
function leerNumero(texto) {
  let t = String(texto ?? "").replace(/[−–]/g, "-").replace(/[^\d,.\-]/g, "");
  if (t === "" || t === "-") return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if ((t.match(/\./g) || []).length > 1 || /^-?\d{1,3}\.\d{3}$/.test(t)) t = t.replace(/\./g, "");
  const n = Number(t);
  return isFinite(n) ? n : null;
}

/** Una cuenta escrita en un campo: «1200+300», «12.480 + 19 %», «3 x 40». Da null si no es una cuenta. */
function calcular(texto) {
  const t = String(texto ?? "").trim().replace(/^=/, "").replace(/[×x]/gi, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/\s/g, "");
  const piezas = t.match(/\d[\d.,]*|[-+*/()%]/g);
  if (!piezas || piezas.join("") !== t || !/[\d%)][-+*/]/.test(t)) return null;
  let i = 0;
  const atomo = () => {
    if (piezas[i] === "-") return i++, { v: -atomo().v };
    if (piezas[i] === "(") {
      i++;
      const v = suma();
      if (piezas[i++] !== ")") throw 0;
      return { v };
    }
    const v = leerNumero(piezas[i++]);
    if (v == null) throw 0;
    return piezas[i] === "%" ? (i++, { v: v / 100, pct: true }) : { v };
  };
  const producto = () => {
    let a = atomo();
    while (piezas[i] === "*" || piezas[i] === "/") a = piezas[i++] === "*" ? { v: a.v * atomo().v } : { v: a.v / atomo().v };
    return a;
  };
  const suma = () => {
    let a = producto().v;
    while (piezas[i] === "+" || piezas[i] === "-") {
      const signo = piezas[i++] === "+" ? 1 : -1;
      const b = producto();
      a += signo * (b.pct ? a * b.v : b.v); // «12.480 + 19 %» suma el 19 % de lo que va
    }
    return a;
  };
  try {
    const r = suma();
    return i === piezas.length && isFinite(r) ? Math.round(r * 1e6) / 1e6 : null;
  } catch {
    return null;
  }
}

/* --- Teclas: en un Mac, Ctrl se lee ⌘ --------------------------------------------------------- */
const esMac = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform || navigator.platform || "");
const TECLAS_MAC = { Ctrl: "⌘", Alt: "⌥", Mayús: "⇧" };
const tecla = (t) => (esMac && TECLAS_MAC[t]) || t;
// Los símbolos (⌘, ⇧, flechas) no están en la letra de código: van con la del sistema y un punto más grandes
const esSimbolo = (t) => t.length === 1 && !/[\p{L}\p{N}]/u.test(t);
const htmlTeclas = (lista) =>
  `<span class="ob-teclas">${lista
    .map(tecla)
    .map((t) => `<kbd class="ob-tecla ob-tecla--sm"${esSimbolo(t) ? " data-simbolo" : ""}>${escapar(t)}</kbd>`)
    .join("")}</span>`;
function iniciarTecla(el) {
  const teclas = el.textContent.trim().split(/\s+/).map(tecla);
  el.textContent = teclas.join(esMac ? "" : " ");
  el.toggleAttribute("data-simbolo", teclas.length === 1 && esSimbolo(teclas[0]));
}
O.tecla = tecla;

/* --- Iconos internos: mismo trazo que el juego del sistema, por si iconos.js no está ---------- */
const TRAZOS = {
  "chevron-abajo": '<path d="M7.5 10 12 14.5 16.5 10"/>',
  "chevron-arriba": '<path d="M7.5 14 12 9.5l4.5 4.5"/>',
  "chevron-izquierda": '<path d="M14 7.5 9.5 12 14 16.5"/>',
  "chevron-derecha": '<path d="M10 7.5 14.5 12 10 16.5"/>',
  check: '<path d="M5 12.5 10 17.5 19 7"/>',
  cerrar: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  menos: '<path d="M5 12h14"/>',
  mas: '<path d="M12 5.5v13M5.5 12h13"/>',
  menu: '<path d="M4 7.5h16M4 12h16M4 16.5h10"/>',
  "mas-opciones": '<g fill="currentColor" stroke="none"><circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/></g>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  flechas: '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  exito: '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12"/><path d="m8.25 12.25 2.5 2.5 5-5.25"/>',
  error: '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12"/><path d="m9.25 9.25 5.5 5.5M14.75 9.25l-5.5 5.5"/>',
  alerta: '<path d="M10.27 4.5a2 2 0 0 1 3.46 0l7.02 12.05A2 2 0 0 1 19.02 19.5H4.98a2 2 0 0 1-1.73-2.95Z" fill="currentColor" fill-opacity="0.12"/><path d="M12 9.5v4"/><path d="M12 16.5h.01" stroke-width="2"/>',
  info: '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.12"/><path d="M12 11v5"/><path d="M12 7.75h.01" stroke-width="2"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  "flecha-arriba": '<path d="M12 19V5M6.5 10.5 12 5l5.5 5.5" stroke-width="1.9"/>',
  documento: '<path d="M7 3.5h7l4.5 4.5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z"/><path d="M14 3.5V8h4.5M9 13h6M9 16.5h4"/>',
  tabla: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M3.5 10h17M9.5 10v9"/>',
  sol: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v1.8M12 19.2V21M3 12h1.8M19.2 12H21M5.6 5.6l1.3 1.3M17.1 17.1l1.3 1.3M5.6 18.4l1.3-1.3M17.1 6.9l1.3-1.3"/>',
  luna: '<path d="M19.5 14.6A7.5 7.5 0 0 1 9.4 4.5a7.5 7.5 0 1 0 10.1 10.1Z"/>',
  lateral: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>'
};
const iconoInterno = (nombre, tamano = 16) =>
  `<svg viewBox="0 0 24 24" width="${tamano}" height="${tamano}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${TRAZOS[nombre] || TRAZOS.info}</svg>`;
const iconoPublico = (nombre, op) => iconoInterno(nombre, op?.tamano);
/** SVG de un icono: el del juego del sistema si está cargado; si no, el interno. */
function icono(nombre, tamano = 16) {
  return O.iconos?.[nombre] ? O.icono(nombre, { tamano }) : iconoInterno(nombre, tamano);
}
// iconos.js sustituye esta función al cargar.
if (typeof O.icono !== "function") O.icono = iconoPublico;

/* --- Foco ------------------------------------------------------------------------------------- */
const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"], summary';
const enfocables = (ctx) => $$(ENFOCABLES, ctx).filter((el) => visible(el) && !el.closest("[inert], [hidden]") && el.tabIndex >= 0);
function enfocar(el) {
  if (el) el.focus({ preventScroll: true });
}
const conFocoVisible = (el) => {
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
};
/** Mueve el foco dentro de una lista con las flechas. Devuelve el elemento de destino o null. */
function destinoFlechas(e, lista, { vertical = true, horizontal = false, ciclo = true } = {}) {
  const i = lista.indexOf(doc.activeElement);
  const n = lista.length;
  if (!n) return null;
  const mover = (d) => (ciclo ? lista[(i + d + n) % n] : lista[limitar(i + d, 0, n - 1)]);
  if ((vertical && e.key === "ArrowDown") || (horizontal && e.key === "ArrowRight")) return mover(1);
  if ((vertical && e.key === "ArrowUp") || (horizontal && e.key === "ArrowLeft")) return i < 0 ? lista[n - 1] : mover(-1);
  if (e.key === "Home") return lista[0];
  if (e.key === "End") return lista[n - 1];
  return null;
}

/* Documento inerte detrás de una capa modal (se apilan) */
const pilaInerte = [];
function inertizarFuera(conservar) {
  const cambiados = Array.from(doc.body.children).filter(
    (h) => !conservar.includes(h) && !h.matches(".ob-avisos, .ob-pista, .ob-procesos, .ob-voz, script, style, [inert]")
  );
  cambiados.forEach((h) => h.setAttribute("inert", ""));
  pilaInerte.push(cambiados);
  luz.invalidar();
}
function restaurarInerte() {
  (pilaInerte.pop() || []).forEach((h) => h.removeAttribute("inert"));
  luz.invalidar();
}

/* --- Avisos por voz: lo que se ve cambiar también se oye con un lector de pantalla ----------- */
let voz = null;
function anunciar(texto) {
  if (!voz) {
    voz = crear("div", "ob-voz ob-solo-lector");
    voz.setAttribute("role", "status");
    voz.setAttribute("aria-live", "assertive");
    doc.body.appendChild(voz);
  }
  voz.textContent = "";
  setTimeout(() => (voz.textContent = texto), 30);
}
O.anunciar = anunciar;

/* ========================================================================================== */
/* La luz: sigue al cursor y enciende los cantos de lo que tiene cerca                           */
/* ========================================================================================== */
/*
 * Una sola lámpara para toda la pantalla: un lienzo pequeño que viaja con el cursor y dibuja encima,
 * de un píxel, el tramo de canto que le toca a cada pieza cercana. Las piezas no se tocan ni se
 * repintan, así que cuesta lo mismo con diez tarjetas que con doscientas, y lo mismo en una pantalla
 * de portátil que en una 4K.
 *
 * El relieve manda: en lo que sobresale brilla el canto que mira a la luz; en lo que se hunde, la
 * pared del otro lado. Por eso dos tarjetas vecinas se encienden por donde se miran, y un campo se
 * ilumina por dentro al acercarse.
 *
 * Cuándo trabaja: solo mientras algo se mueve cerca del cursor. Quieta no gasta nada. Al desplazar se
 * apaga, para no competir con el desplazamiento, y vuelve al terminar. Con el dedo, con movimiento
 * reducido o detrás de una ventana no existe. data-ob-sin-luz en un contenedor lo deja por fuera;
 * data-ob-tapa en una pieza dice que está encima de las otras y les tapa la luz.
 */
const luz = (() => {
  const SALIENTES =
    ".ob-material, .ob-superficie, .ob-superficie-2, .ob-tarjeta, .ob-tarjeta-interna, .ob-grupo-cifras, .ob-tabla-marco, .ob-cronograma, .ob-ficha-kanban, .ob-permiso, " +
    ".ob-boton:not(.ob-boton--fantasma, .ob-boton--icono:not(.ob-boton--borde)), .ob-tira__indicador, .ob-segmentado__indicador, .ob-lateral__indicador, .ob-lateral__nota, .ob-app__contenido";
  const HUNDIDAS = ".ob-hundido, .ob-arbol--bandeja, .ob-entrada, .ob-area, .ob-selector__disparador, .ob-buscador, .ob-segmentado, .ob-tira, .ob-etiquetas, .ob-redactor, .ob-columna, .ob-bloque-codigo";
  // Lo que flota tapa la luz de lo que tiene debajo
  const ENCIMA =
    ".ob-menu, .ob-popover, .ob-calendario-flotante, .ob-lista-flotante, .ob-tarjeta-emergente, .ob-pista, .ob-ventana, .ob-dialogo, .ob-cajon, .ob-paleta, .ob-aviso, .ob-proceso, .ob-lote, .ob-subnav, [data-arrastrada], [data-ob-tapa]";
  const PIEZAS = `${SALIENTES}, ${HUNDIDAS}, ${ENCIMA}`;
  const ALTURA = 70; // a qué altura va la lámpara: cuanto más alta, más pareja la luz
  const INERCIA = 52; // ms que tarda en acercarse: igual a 60, 120 o 144 Hz
  const fino = window.matchMedia("(hover: hover) and (pointer: fine)");

  const aLaVista = new Set();
  const fichas = new WeakMap(); // lo que no cambia de una pieza: relieve, radios, quién la recorta y quién la tapa
  const recorta = new WeakMap();
  let mapa = []; // lo que está cerca ahora: capas de abajo arriba, con sus medidas
  let vencido = true;
  let medido = 0;
  let despierta = 0; // hasta cuándo hay que volver a medir en cada cuadro (algo se está moviendo)
  let lienzo = null;
  let ctx = null;
  let escala = 1;
  let lado = 0;
  let radio = 300; // hasta dónde llega: --luz-radio
  let brillos = null;
  let firma = null; // lo último que se dibujó: si nada cambió, no se vuelve a dibujar
  let x = 0;
  let y = 0;
  let destinoX = 0;
  let destinoY = 0;
  let antes = 0;
  let cuadro = 0;
  let viva = false;
  let quieta = 0;

  const ojo = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (e.isIntersecting) aLaVista.add(e.target);
      else aLaVista.delete(e.target);
    }
    vencido = true;
    if (viva) pedir();
  });

  /* --- El lienzo ---------------------------------------------------------------------------- */
  function preparar() {
    if (!lienzo) {
      lienzo = crear("canvas", "ob-lampara");
      lienzo.setAttribute("aria-hidden", "true");
      ctx = lienzo.getContext("2d");
      doc.body.appendChild(lienzo);
    }
    const nueva = Math.min(window.devicePixelRatio || 1, 3);
    const alcance = brillos ? radio : parseFloat(getComputedStyle(raiz).getPropertyValue("--luz-radio")) || 300;
    if (nueva !== escala || alcance !== radio || !lado) {
      escala = nueva;
      radio = alcance;
      lado = Math.round(radio * 2 * escala);
      lienzo.width = lienzo.height = lado;
      lienzo.style.width = lienzo.style.height = `${lado / escala}px`;
      brillos = null;
      firma = null;
    }
    if (!brillos) {
      // Los colores salen de los tokens: se leen una vez por tema y por marca
      const estilo = getComputedStyle(lienzo);
      const c = lado / 2;
      const caida = (color, pasos) => {
        const g = ctx.createRadialGradient(c, c, 0, c, c, c);
        pasos.forEach(([donde, cuanto]) => g.addColorStop(donde, `color-mix(in srgb, ${color} ${cuanto}%, transparent)`));
        return g;
      };
      brillos = {
        canto: caida(estilo.color, [[0, 100], [0.34, 80], [0.68, 34], [1, 0]]),
        // En el tema claro no hay: una cara blanca no puede brillar más
        piel: /[/,]\s*0\)$/.test(estilo.outlineColor) ? null : caida(estilo.outlineColor, [[0, 100], [0.5, 45], [1, 0]])
      };
    }
  }

  /* --- Qué hay cerca ------------------------------------------------------------------------ */
  const recortan = (el) => {
    const lista = [];
    for (let p = el.parentElement; p && p !== doc.body; p = p.parentElement) {
      let si = recorta.get(p);
      if (si === undefined) {
        const e = getComputedStyle(p);
        si = e.overflowX !== "visible" || e.overflowY !== "visible";
        recorta.set(p, si);
      }
      if (si) lista.push(p);
    }
    return lista;
  };
  const fichaDe = (el) => {
    let f = fichas.get(el);
    if (f) return f;
    const e = getComputedStyle(el);
    const r = (v) => parseFloat(v) || 0;
    f = {
      hundida: el.matches(HUNDIDAS),
      soloTapa: el.matches(".ob-subnav, .ob-pista"),
      afuera: el.matches(".ob-app__contenido") ? 1 : 0, // el canto de la hoja va un píxel por fuera de lo que se desplaza
      radios: [r(e.borderTopLeftRadius), r(e.borderTopRightRadius), r(e.borderBottomRightRadius), r(e.borderBottomLeftRadius)],
      recortan: recortan(el),
      naci: performance.now()
    };
    fichas.set(el, f);
    return f;
  };
  function medir() {
    const cerca = new Map(); // quién la tapa → piezas
    const cajas = new Map();
    const cajaDe = (el) => {
      let c = cajas.get(el);
      if (!c) cajas.set(el, (c = el.getBoundingClientRect()));
      return c;
    };
    for (const el of aLaVista) {
      if (!el.isConnected) {
        aLaVista.delete(el);
        continue;
      }
      const c = cajaDe(el);
      if (!c.width || c.left > x + radio || c.right < x - radio || c.top > y + radio || c.bottom < y - radio) continue;
      // Ni lo que llega ni lo que se va: su caja no es lo que se ve. Ni un borde de error: dice algo y la luz lo taparía
      if (el.closest("[inert], [data-ob-sin-luz], [data-llega], [data-nace=''], [data-estado='cerrando'], [data-estado='saliendo'], [data-estado='recogiendo']") || el.getAttribute("aria-invalid") === "true") continue;
      const f = fichaDe(el);
      let [i, a, d, b] = [-1e5, -1e5, 1e5, 1e5];
      // La que va en la mano ya salió de su columna: no la recorta nadie
      for (const p of el.hasAttribute("data-arrastrada") ? [] : f.recortan) {
        const q = cajaDe(p);
        if (q.left > i) i = q.left;
        if (q.top > a) a = q.top;
        if (q.right < d) d = q.right;
        if (q.bottom < b) b = q.bottom;
      }
      if (c.right <= i || c.left >= d || c.bottom <= a || c.top >= b) continue;
      const pieza = { el, f, c, corte: c.left < i || c.top < a || c.right > d || c.bottom > b ? [i, a, d, b] : null, apagada: el.matches(":disabled, [aria-disabled='true']") };
      const encima = el.closest(ENCIMA);
      const capa = cerca.get(encima) || [];
      if (!capa.length) cerca.set(encima, capa);
      capa.push(pieza);
    }
    // Abajo la página; encima, lo que flota, en el orden en que se apila
    const altura = (e) => (e ? Number(getComputedStyle(e).zIndex) || 0 : -1);
    mapa = [...cerca].map(([encima, piezas]) => ({ encima, piezas, z: altura(encima) })).sort((p, q) => p.z - q.z);
    mapa.forEach((k) => k.piezas.sort((p, q) => (p.el.compareDocumentPosition(q.el) & 4 ? -1 : 1)));
    vencido = false;
    medido = performance.now();
  }

  /* --- Dibujar ------------------------------------------------------------------------------ */
  const TENSA = 0.5523; // con esta tensión, una curva de Bézier es un cuarto de círculo
  const redondear = (l, t, d, b, r) => {
    const k = 1 - TENSA;
    ctx.beginPath();
    ctx.moveTo(l + r[0], t);
    ctx.lineTo(d - r[1], t);
    ctx.bezierCurveTo(d - r[1] * k, t, d, t + r[1] * k, d, t + r[1]);
    ctx.lineTo(d, b - r[2]);
    ctx.bezierCurveTo(d, b - r[2] * k, d - r[2] * k, b, d - r[2], b);
    ctx.lineTo(l + r[3], b);
    ctx.bezierCurveTo(l + r[3] * k, b, l, b - r[3] * k, l, b - r[3]);
    ctx.lineTo(l, t + r[0]);
    ctx.bezierCurveTo(l, t + r[0] * k, l + r[0] * k, t, l + r[0], t);
    ctx.closePath();
  };
  // Solo se dibuja el tramo que de verdad alcanza la luz: de una tarjeta grande, casi siempre uno o dos
  const alcanza = (x0, y0, x1, y1) => {
    const c = lado / 2;
    const dx = Math.max(Math.min(x0, x1) - c, 0, c - Math.max(x0, x1));
    const dy = Math.max(Math.min(y0, y1) - c, 0, c - Math.max(y0, y1));
    return dx * dx + dy * dy < c * c;
  };
  const recto = (cuanto, x0, y0, x1, y1) => {
    if (cuanto < 0.02 || !alcanza(x0, y0, x1, y1)) return;
    ctx.globalAlpha = cuanto;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };
  /** Una esquina: sale de (x0, y0), dobla en (ex, ey) y llega a (x1, y1). */
  const esquina = (cuanto, x0, y0, ex, ey, x1, y1) => {
    if (cuanto < 0.02 || !alcanza(x0, y0, x1, y1)) return;
    ctx.globalAlpha = cuanto;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x0 + (ex - x0) * TENSA, y0 + (ey - y0) * TENSA, x1 + (ex - x1) * TENSA, y1 + (ey - y1) * TENSA, x1, y1);
    ctx.stroke();
  };
  function dibujar(ox, oy) {
    const grosor = Math.max(1, Math.floor(escala)); // un borde de 1 px, como lo pinta el navegador
    const m = grosor / 2;
    const c = lado / 2;
    const lejos = ALTURA * escala;
    const px = (v, o) => Math.round(v * escala) - o;
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, lado, lado);
    ctx.lineWidth = grosor;
    ctx.lineCap = "butt";
    ctx.strokeStyle = brillos.canto;

    const ahora = performance.now();
    const recortar = ([i, a, d, b]) => {
      ctx.beginPath();
      ctx.rect(px(i, ox), px(a, oy), px(d, ox) - px(i, ox), px(b, oy) - px(a, oy));
      ctx.clip();
    };
    for (const { encima, piezas } of mapa) {
      let cara = null; // la pieza saliente de más adentro que tiene el cursor encima recibe la luz en la cara
      for (const { el, f, c: caja, corte, apagada } of piezas) {
        const [L, T, D, B] = [px(caja.left - f.afuera, ox), px(caja.top - f.afuera, oy), px(caja.right + f.afuera, ox), px(caja.bottom + f.afuera, oy)];
        const tope = Math.min(D - L, B - T) / 2;
        const r = f.radios.map((v) => Math.min(tope, (v + f.afuera) * escala));
        if (el === encima) {
          ctx.globalCompositeOperation = "destination-out";
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#000"; // borra tanto como opaco sea: con el color de la piel casi no borraba
          redondear(L, T, D, B, r);
          ctx.fill();
          ctx.globalCompositeOperation = "source-over";
        }
        if (f.soloTapa) continue;
        if (corte) {
          ctx.save();
          recortar(corte);
        }
        // Recién llegada, se enciende poco a poco
        const fuerza = Math.min(1, (ahora - f.naci) / 220) * (apagada ? 0.4 : 1);
        const signo = f.hundida ? -1 : 1;
        // Cuánto mira a la luz cada lado: d es la distancia hacia afuera de ese lado
        const mira = (d) => (0.44 + 0.56 * (0.5 + (0.5 * signo * d) / (Math.abs(d) + lejos))) * fuerza;
        const [arriba, derecha, abajo, izquierda] = [mira(T - c), mira(c - D), mira(c - B), mira(L - c)];
        const [l, t, d, b] = [L + m, T + m, D - m, B - m];
        const [si, sd, id, ii] = r.map((v) => Math.max(0, v - m));
        recto(arriba, l + si, t, d - sd, t);
        recto(derecha, d, t + sd, d, b - id);
        recto(abajo, d - id, b, l + ii, b);
        recto(izquierda, l, b - ii, l, t + si);
        if (sd) esquina((arriba + derecha) / 2, d - sd, t, d, t, d, t + sd);
        if (id) esquina((derecha + abajo) / 2, d, b - id, d, b, d - id, b);
        if (ii) esquina((abajo + izquierda) / 2, l + ii, b, l, b, l, b - ii);
        if (si) esquina((izquierda + arriba) / 2, l, t + si, l, t, l + si, t);
        if (corte) ctx.restore();
        if (brillos.piel && !f.hundida && !apagada && L < c && D > c && T < c && B > c && !el.matches(".ob-app__contenido")) cara = { caja: [L, T, D, B, r], fuerza, corte };
      }
      if (cara) {
        ctx.save();
        if (cara.corte) recortar(cara.corte);
        ctx.globalAlpha = cara.fuerza;
        ctx.fillStyle = brillos.piel;
        redondear(...cara.caja);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* --- El ciclo: solo mientras algo se mueve ------------------------------------------------- */
  function pintar(ahora) {
    cuadro = 0;
    if (!viva) return;
    // La lámpara tiene inercia: se queda un poco atrás de la mano
    const paso = Math.min(64, ahora - (antes || ahora - 16));
    antes = ahora;
    const parte = 1 - Math.exp(-paso / INERCIA);
    x += (destinoX - x) * parte;
    y += (destinoY - y) * parte;
    const llego = Math.abs(destinoX - x) + Math.abs(destinoY - y) < 0.4;
    if (llego) [x, y] = [destinoX, destinoY];
    // Mientras una ventana cruza la pantalla la lámpara descansa: ella tapa lo de atrás y todavía no está en su sitio
    if (doc.querySelector(":is(.ob-ventana, .ob-dialogo, .ob-cajon):is([data-nace=''], [data-estado='cerrando'])")) {
      lienzo?.removeAttribute("data-encendida");
      ctx?.clearRect(0, 0, lado, lado); // de una vez: lo ya dibujado no se queda atrás mientras la pieza se va
      firma = null;
      vencido = true;
      return pedir();
    }
    const moviendose = ahora < despierta;
    if (vencido || moviendose || ahora - medido > 240) medir();
    preparar();
    // El lienzo cae siempre en un píxel entero: el canto dibujado coincide con el de la pieza
    const ox = Math.round((x - radio) * escala);
    const oy = Math.round((y - radio) * escala);
    let nueva = ox * 31 + oy;
    for (const { piezas } of mapa) for (const { c } of piezas) nueva = ((nueva * 31 + c.left * 7 + c.top * 5 + c.right * 3 + c.bottom) * 16) | 0;
    if (nueva !== firma || moviendose) {
      firma = nueva;
      dibujar(ox, oy);
      lienzo.style.transform = `translate3d(${ox / escala}px, ${oy / escala}px, 0)`;
    }
    if (!quieta) lienzo.setAttribute("data-encendida", "");
    if (!llego || moviendose) pedir();
    else antes = 0;
  }
  const pedir = () => {
    if (!cuadro && viva) cuadro = requestAnimationFrame(pintar);
  };
  /** Algo cambió de sitio, apareció o se fue: hay que mirar de nuevo durante un momento. */
  function despertar(ms = 420) {
    despierta = Math.max(despierta, performance.now() + ms);
    vencido = true;
    pedir();
  }
  function apagar() {
    viva = false;
    cancelAnimationFrame(cuadro);
    cuadro = antes = 0;
    lienzo?.removeAttribute("data-encendida");
  }
  function encender(px, py) {
    if (!viva) {
      viva = true;
      [x, y] = [px, py];
      vencido = true;
    }
    [destinoX, destinoY] = [px, py];
    pedir();
  }

  doc.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch" || !fino.matches || reducido()) return viva && apagar();
      if (e.buttons) vencido = true; // arrastrando: las piezas cambian de sitio
      encender(e.clientX, e.clientY);
    },
    { passive: true }
  );
  // Al desplazar se apaga de una vez: el desplazamiento va por otro lado y los cantos quedarían atrás
  doc.addEventListener(
    "scroll",
    () => {
      if (!viva) return;
      lienzo?.removeAttribute("data-encendida");
      clearTimeout(quieta);
      quieta = setTimeout(() => {
        quieta = 0;
        vencido = true;
        pedir();
      }, 140);
    },
    { passive: true, capture: true }
  );
  ["pointerdown", "pointerup", "keydown", "transitionrun", "animationstart"].forEach((t) => doc.addEventListener(t, () => viva && despertar(), { passive: true, capture: true }));
  window.addEventListener("resize", () => despertar());
  raiz.addEventListener("pointerleave", apagar);
  window.addEventListener("blur", apagar);

  return {
    observar(ctxDom) {
      if (ctxDom.matches?.(PIEZAS)) ojo.observe(ctxDom);
      ctxDom.querySelectorAll?.(PIEZAS).forEach((el) => ojo.observe(el));
      if (viva) despertar();
    },
    /** Cambió quién está inerte o qué tapa qué. */
    invalidar: () => viva && despertar(),
    /** Cambiaron los colores o los radios: tema, marca, densidad. */
    renovar() {
      brillos = null;
      firma = null;
      aLaVista.forEach((el) => fichas.delete(el));
      if (viva) despertar();
    },
    /** Lleva la luz a un punto por código. */
    llevar: (px, py) => !reducido() && encender(px, py),
    apagar
  };
})();
O.luz = { llevar: luz.llevar, apagar: luz.apagar, renovar: luz.renovar };

/* ========================================================================================== */
/* Indicadores: la pieza que se desliza hasta lo elegido                                        */
/* ========================================================================================== */
/*
 * El borde de delante sale primero y el de atrás lo alcanza: la pieza se estira hacia donde va y
 * recupera su tamaño al llegar. Modo "caja": toma sitio y tamaño. Modo "linea": sitio y ancho.
 */
let indicadores = [];
const observadorTam = new ResizeObserver((entradas) => {
  for (const e of entradas) if (e.target.__obIndicador) colocarIndicador(e.target.__obIndicador, false);
});

function indicador(cont, clase, activo, modo = "caja") {
  if (cont.__obIndicador) return cont.__obIndicador;
  let ind = cont.querySelector(`:scope > .${clase}`);
  if (!ind) {
    ind = crear("span", clase);
    cont.insertBefore(ind, cont.firstChild);
  }
  ind.setAttribute("aria-hidden", "true");
  const g = { cont, ind, activo, modo, r: null, anim: null };
  cont.__obIndicador = g;
  cont.setAttribute("data-ob-listo", "");
  colocarIndicador(g, false);
  observadorTam.observe(cont);
  indicadores = indicadores.filter((x) => x.cont.isConnected);
  indicadores.push(g);
  return g;
}

const frenar = (t) => 1 - Math.pow(1 - limitar(t, 0, 1), 4);
/** Fotogramas del recorrido de un eje: [inicio, largo] en cada paso. */
function recorrido(a0, a1, b0, b1, t) {
  const adelante = b0 + b1 >= a0 + a1;
  const rapido = frenar(t * 1.12);
  const lento = frenar((t - 0.14) / 0.86);
  const inicio = a0 + (b0 - a0) * (adelante ? lento : rapido);
  const fin = a0 + a1 + (b0 + b1 - a0 - a1) * (adelante ? rapido : lento);
  // Estira, pero no tanto como para tapar a los vecinos
  const tope = Math.max(a1, b1) + Math.min(36, Math.abs(b0 - a0) * 0.35);
  const largo = Math.min(fin - inicio, tope);
  return [adelante ? fin - largo : inicio, largo];
}

/** Dónde va a quedar una pieza. Si está viajando (la barra que se pliega), no cuenta por dónde va. */
function enReposo(el) {
  const r = el.getBoundingClientRect();
  if (el.__obFlip?.playState !== "running") return r;
  const [dx, dy = 0] = getComputedStyle(el).translate.split(" ").map((v) => parseFloat(v) || 0);
  return { left: r.left - dx, top: r.top - dy, width: r.width, height: r.height };
}
function colocarIndicador(g, animarlo) {
  const { cont, ind, modo } = g;
  const dest = g.activo();
  if (!dest) {
    ind.style.opacity = "0";
    g.r = null;
    return;
  }
  if (!visible(dest) || !visible(cont)) return;
  const cr = cont.getBoundingClientRect();
  const dr = enReposo(dest);
  const escala = cr.width / (cont.offsetWidth || 1) || 1;
  const r = {
    x: pixel((dr.left - cr.left) / escala - cont.clientLeft + cont.scrollLeft),
    y: pixel((dr.top - cr.top) / escala - cont.clientTop + cont.scrollTop),
    w: pixel(dr.width / escala),
    h: pixel(dr.height / escala)
  };
  const viajando = g.anim?.playState === "running";
  if (!animarlo && viajando && g.r && Math.abs(g.r.x - r.x) + Math.abs(g.r.y - r.y) + Math.abs(g.r.w - r.w) + Math.abs(g.r.h - r.h) < 1) return;
  let previo = g.r;
  if (viajando) {
    // Interrumpido a mitad de camino: sale desde donde se ve
    const v = ind.getBoundingClientRect();
    previo = { x: (v.left - cr.left) / escala - cont.clientLeft + cont.scrollLeft, y: (v.top - cr.top) / escala - cont.clientTop + cont.scrollTop, w: v.width / escala, h: v.height / escala };
    if (modo === "linea") previo.y = r.y;
    g.anim.cancel();
  }
  ind.style.opacity = "";
  ind.style.width = `${r.w}px`;
  if (modo === "caja") ind.style.height = `${r.h}px`;
  ind.style.transform = modo === "linea" ? `translateX(${r.x}px)` : `translate(${r.x}px, ${r.y}px)`;
  g.r = r;
  if (!animarlo || !previo || reducido()) return;
  if (Math.abs(previo.x - r.x) + Math.abs(previo.y - r.y) + Math.abs(previo.w - r.w) < 0.5) return;
  const cuadros = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const [x, w] = recorrido(previo.x, previo.w, r.x, r.w, t);
    const [y, h] = recorrido(previo.y, previo.h, r.y, r.h, t);
    cuadros.push(
      modo === "linea"
        ? { transform: `translateX(${x}px) scaleX(${w / (r.w || 1)})` }
        : { transform: `translate(${x}px, ${y}px)`, width: `${w}px`, height: `${h}px` }
    );
  }
  g.anim = animar(ind, cuadros, { duration: tiempo("--t-resorte", 340), easing: "linear" });
}
/** Vuelve a colocar todos los indicadores sin animar (tras cambiar de vista o de tamaño). */
function recolocar() {
  indicadores = indicadores.filter((g) => g.cont.isConnected);
  indicadores.forEach((g) => colocarIndicador(g, false));
}
O.recolocar = recolocar;
/** Para quien lleva lo elegido por su cuenta (el kit de React): `poner` la prepara y `colocar(ella, true)` la desliza. */
O.indicador = { poner: indicador, colocar: colocarIndicador };
alCambiarEscala(recolocar);

/* ========================================================================================== */
/* Colocar algo junto a su ancla: voltea y se corre en los bordes                               */
/* ========================================================================================== */
function rectDe(ancla) {
  if (ancla?.getBoundingClientRect) return ancla.getBoundingClientRect();
  const x = ancla?.x ?? 0;
  const y = ancla?.y ?? 0;
  return { left: x, right: x, top: y, bottom: y, width: 0, height: 0 };
}
const OPUESTO = { top: "bottom", bottom: "top", left: "right", right: "left" };

/**
 * Coloca un elemento position: fixed junto a su ancla (elemento o punto {x, y}).
 * op: lado, alinear (start|center|end), separacion, margen, corrimiento, anchoAncla.
 */
function posicionar(flot, ancla, op = {}) {
  let lado = op.lado || "bottom";
  const alinear = op.alinear || "start";
  const sep = op.separacion ?? 6;
  const margen = op.margen ?? 12;
  const corr = op.corrimiento || 0;
  const r = rectDe(ancla);
  const vw = raiz.clientWidth;
  const vh = window.innerHeight;
  flot.style.left = "0px";
  flot.style.top = "0px";
  flot.style.maxHeight = "";
  if (op.anchoAncla) flot.style.minWidth = `${Math.round(r.width)}px`;
  const w = flot.offsetWidth;
  let h = flot.offsetHeight;
  const vertical = lado === "top" || lado === "bottom";
  const espacio = (l) => (l === "bottom" ? vh - r.bottom : l === "top" ? r.top : l === "right" ? vw - r.right : r.left);
  const necesario = (vertical ? h : w) + sep + margen;
  if (espacio(lado) < necesario && espacio(OPUESTO[lado]) > espacio(lado)) lado = OPUESTO[lado];
  let x;
  let y;
  if (vertical) {
    // Si por poco no cabe, se arrima más al borde antes que cortarse
    const disponible = espacio(lado) - sep - (h > espacio(lado) - sep - margen && h <= espacio(lado) - sep - 4 ? 4 : margen);
    // Con el zoom del 200 % no hay sitio ni arriba ni abajo: usa el alto entero, aunque tape a quien lo abrió
    const apretado = h > disponible && disponible < 260;
    if (h > disponible) {
      flot.style.maxHeight = `${apretado ? vh - margen * 2 : Math.max(120, disponible)}px`;
      h = flot.offsetHeight;
    }
    y = lado === "bottom" ? r.bottom + sep : r.top - sep - h;
    if (apretado) y = limitar(y, margen, Math.max(margen, vh - margen - h));
    x = (alinear === "end" ? r.right - w : alinear === "center" ? r.left + r.width / 2 - w / 2 : r.left) + corr;
    // Si no cabe hacia la derecha, un panel cae con el margen de su página (el canto de la tabla), no con el de la
    // ventana; y el menú de un clic, que no tiene página, se abre al otro lado del cursor
    let tope = vw - margen;
    if (alinear === "start") {
      const pagina = ancla?.closest?.(".ob-pagina");
      if (pagina) tope = Math.min(tope, pagina.getBoundingClientRect().right - parseFloat(getComputedStyle(pagina).paddingRight));
      else if (!r.width && x + w > tope && r.right - w >= margen) x = r.right - w;
    }
    x = limitar(x, margen, Math.max(margen, tope - w));
  } else {
    x = lado === "right" ? r.right + sep : r.left - sep - w;
    x = limitar(x, margen, Math.max(margen, vw - margen - w));
    y = (alinear === "end" ? r.bottom - h : alinear === "center" ? r.top + r.height / 2 - h / 2 : r.top) + corr;
    y = limitar(y, margen, Math.max(margen, vh - margen - h));
  }
  flot.style.left = `${Math.round(x)}px`;
  flot.style.top = `${Math.round(y)}px`;
  const ox = vertical ? limitar(r.left + r.width / 2 - x, 0, w) : lado === "right" ? 0 : w;
  const oy = vertical ? (lado === "bottom" ? 0 : h) : limitar(r.top + r.height / 2 - y, 0, h);
  flot.style.setProperty("--ob-origen", `${Math.round(ox)}px ${Math.round(oy)}px`);
  flot.setAttribute("data-lado", lado);
}
O.posicionar = posicionar;

/* ========================================================================================== */
/* Capa de flotantes: menú, submenú, popover, lista, calendario, tarjeta emergente              */
/* ========================================================================================== */
const flotantes = []; // { el, ancla, op }  op.padre: el flotante que lo abrió
const flotanteAbierto = (el) => flotantes.find((f) => f.el === el) || null;

function abrirFlotante(el, ancla, op = {}) {
  if (flotanteAbierto(el)) return;
  // Viven en <body>: así position: fixed no depende de ningún antecesor.
  if (el.parentNode !== doc.body) doc.body.appendChild(el);
  el.removeAttribute("inert");
  clearTimeout(el.__obCierre);
  el.__obCierre = null;
  el.hidden = false;
  el.removeAttribute("data-estado");
  posicionar(el, ancla, op);
  reflujo(el);
  el.setAttribute("data-estado", "abierto");
  if (op.expandir !== false) ancla?.setAttribute?.("aria-expanded", "true");
  flotantes.push({ el, ancla, op });
}
function cerrarFlotante(el, devolverFoco) {
  const f = flotanteAbierto(el);
  if (!f) return;
  flotantes.filter((h) => h.op.padre === el).forEach((h) => cerrarFlotante(h.el, false));
  flotantes.splice(flotantes.indexOf(f), 1);
  if (f.op.expandir !== false) f.ancla?.setAttribute?.("aria-expanded", "false");
  f.op.alCerrar?.();
  const terminar = () => {
    if (flotanteAbierto(el)) return;
    el.hidden = true;
    el.removeAttribute("data-estado");
    el.__obCierre = null;
    if (el.__obSuelto) el.remove(); // la lista de un selector, un calendario: solo están mientras se ven
  };
  if (reducido()) terminar();
  else {
    el.setAttribute("data-estado", "cerrando");
    el.__obCierre = setTimeout(terminar, tiempo("--t-salida", 140));
  }
  if (!devolverFoco) return;
  const vuelve = f.op.volverA || (f.ancla?.focus ? f.ancla : null);
  // «Todos menos Altamira» se lleva la fila donde se abrió el menú: el foco sigue en la primera que queda
  enfocar(vuelve && f.op.zona && !vuelve.getClientRects().length ? $("[tabindex='0']", f.op.zona) : vuelve);
}
function cerrarFlotantes(excepto) {
  flotantes.slice().forEach((f) => f.el !== excepto && cerrarFlotante(f.el, false));
}
function recolocarFlotantes() {
  flotantes.slice().forEach((f) => {
    if (f.ancla?.isConnected === false) return cerrarFlotante(f.el, false);
    if (f.ancla?.getBoundingClientRect) posicionar(f.el, f.ancla, f.op);
    else cerrarFlotante(f.el, false);
  });
}
O.flotante = { abrir: abrirFlotante, cerrar: cerrarFlotante, cerrarTodos: cerrarFlotantes };

/** ¿El nodo está dentro de este flotante o de alguno que nació de él? */
const dentroDe = (el, nodo) =>
  el.contains(nodo) || flotantes.some((f) => f.el !== el && (f.op.padre === el || el.contains(f.ancla)) && dentroDe(f.el, nodo));

/* Tab al salir de un popover o de un calendario: se cierra y el foco sigue desde su botón */
doc.addEventListener("keydown", (e) => {
  const f = flotantes.at(-1);
  if (e.key !== "Tab" || !f || f.el.getAttribute("role") !== "dialog" || !f.el.contains(doc.activeElement)) return;
  const lista = enfocables(f.el);
  if (doc.activeElement === (e.shiftKey ? lista[0] : lista.at(-1)) || (e.shiftKey && doc.activeElement === f.el)) cerrarFlotante(f.el, true);
});
/* Lo último que tuvo el foco fuera de avisos y procesos: ahí vuelve cuando ellos se van */
let fueraDeAvisos = null;
doc.addEventListener("focusin", (e) => {
  if (!e.target.closest(".ob-avisos, .ob-procesos")) fueraDeAvisos = e.target;
});
const regresarFoco = () => fueraDeAvisos?.isConnected && enfocar(fueraDeAvisos);

doc.addEventListener(
  "pointerdown",
  (e) => {
    flotantes.slice().forEach((f) => {
      if (dentroDe(f.el, e.target) || f.ancla?.contains?.(e.target)) return;
      cerrarFlotante(f.el, false);
    });
  },
  true
);
/* En una oficina mucha gente hace doble clic en todo: el segundo no es querer cerrar lo que abrió el primero.
   Cuenta también lo que abre el kit de React, que no pasa por aquí */
const cuantosAbiertos = () => flotantes.length + doc.querySelectorAll('[data-radix-popper-content-wrapper], [role$="dialog"][data-state="open"]').length;
let toque = null; // el anterior: { cuando, x, y, abiertos }
let sobra = false;
doc.addEventListener(
  "pointerdown",
  (e) => {
    sobra = !!toque && e.timeStamp - toque.cuando < 450 && Math.abs(e.clientX - toque.x) + Math.abs(e.clientY - toque.y) < 8 && cuantosAbiertos() > toque.abiertos;
    // Sin preventDefault el foco pasaría al botón, y lo que se abrió se cierra al perderlo
    if (sobra) return e.preventDefault(), e.stopImmediatePropagation();
    toque = { cuando: e.timeStamp, x: e.clientX, y: e.clientY, abiertos: cuantosAbiertos() };
  },
  true
);
doc.addEventListener(
  "click",
  (e) => {
    if (!sobra) return;
    sobra = false;
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener("resize", () => {
  recolocarFlotantes();
  ocultarPista(true);
});
doc.addEventListener(
  "scroll",
  (e) => {
    // un desplazamiento dentro del propio flotante no lo mueve
    if (flotantes.length && !flotantes.some((f) => f.el.contains(e.target))) recolocarFlotantes();
    ocultarPista(true);
  },
  true
);

/* ========================================================================================== */
/* Pista (tooltip)                                                                               */
/* ========================================================================================== */
let pista = null;
let pistaAncla = null;
let pistaEspera = 0;
let pistaUltima = 0;

function elementoPista() {
  if (!pista) {
    pista = crear("div", "ob-pista");
    pista.id = uid("pista");
    pista.setAttribute("role", "tooltip");
    pista.hidden = true;
    doc.body.appendChild(pista);
    luz.observar(pista); // el vigía del documento no la mira: sin esto la lámpara la raya
  }
  return pista;
}
function contenidoPista(el) {
  let html = escapar(el.getAttribute("data-ob-pista"));
  const sec = el.getAttribute("data-pista-secundario");
  const atajo = el.getAttribute("data-pista-atajo");
  if (sec) html += `<span class="ob-pista__secundario">${escapar(sec)}</span>`;
  if (atajo) html += htmlTeclas(atajo.split(/\s+/));
  return html;
}
/** Muestra la pista junto a un ancla (elemento o punto). */
function mostrarPista(ancla, html, op = {}) {
  const p = elementoPista();
  p.innerHTML = html;
  p.hidden = false;
  p.removeAttribute("data-estado");
  p.style.transition = op.inmediata ? "none" : "";
  posicionar(p, ancla, { lado: op.lado || "top", alinear: "center", separacion: op.separacion ?? 8, margen: 8 });
  reflujo(p);
  p.setAttribute("data-estado", "abierto");
  luz.invalidar(); // tapa la luz de lo que tiene debajo, también cuando sale sin transición
  pistaUltima = Date.now();
}
function ocultarPista(inmediata) {
  clearTimeout(pistaEspera);
  pistaEspera = 0;
  if (pistaAncla) {
    const resto = (pistaAncla.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== pista?.id);
    if (resto.length) pistaAncla.setAttribute("aria-describedby", resto.join(" "));
    else pistaAncla.removeAttribute("aria-describedby");
    pistaAncla = null;
    pistaUltima = Date.now();
  }
  if (!pista || pista.hidden) return;
  const terminar = () => {
    if (pistaAncla) return;
    pista.hidden = true;
    pista.removeAttribute("data-estado");
  };
  if (inmediata || reducido()) terminar();
  else {
    pista.setAttribute("data-estado", "cerrando");
    setTimeout(terminar, 100);
  }
}
function programarPista(el) {
  if (!el.getAttribute("data-ob-pista") || el.getAttribute("aria-expanded") === "true") return;
  if (el.getAttribute("data-pista-solo") === "plegada" && el.closest(".ob-app")?.getAttribute("data-lateral") !== "plegada") return;
  clearTimeout(pistaEspera);
  const seguida = Date.now() - pistaUltima < 250 || (pista && !pista.hidden);
  const mostrar = () => {
    if (!el.isConnected) return;
    const p = elementoPista();
    pistaAncla = el;
    const desc = el.getAttribute("aria-describedby");
    if (!desc?.split(" ").includes(p.id)) el.setAttribute("aria-describedby", (desc ? `${desc} ` : "") + p.id);
    mostrarPista(el, contenidoPista(el), { lado: el.getAttribute("data-pista-lado"), inmediata: seguida });
  };
  if (seguida) mostrar();
  else pistaEspera = setTimeout(mostrar, 450);
}
const conPista = (e) => e.target.closest?.("[data-ob-pista]");
doc.addEventListener("pointerover", (e) => {
  const el = conPista(e);
  if (e.pointerType !== "touch" && el && el !== pistaAncla) programarPista(el);
});
doc.addEventListener("pointerout", (e) => {
  const el = conPista(e);
  if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
  if (el === pistaAncla || pistaEspera) ocultarPista(false);
});
doc.addEventListener("focusin", (e) => {
  const el = conPista(e);
  if (el && conFocoVisible(el)) programarPista(el);
});
doc.addEventListener("focusout", (e) => {
  const el = conPista(e);
  if (el && (el === pistaAncla || pistaEspera)) ocultarPista(false);
});
doc.addEventListener("pointerdown", () => ocultarPista(true));
O.pista = { mostrar: mostrarPista, ocultar: ocultarPista };

/* ========================================================================================== */
/* Tarjeta emergente: vista previa al detenerse sobre un enlace                                  */
/* ========================================================================================== */
function iniciarEmergente(ancla) {
  const tarjeta = elemento(ancla.getAttribute("data-ob-emergente"));
  if (!tarjeta) return;
  tarjeta.hidden = true;
  let espera = 0;
  const abrir = (demora) => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (flotanteAbierto(tarjeta) || !ancla.isConnected) return;
      cerrarFlotantes();
      abrirFlotante(tarjeta, ancla, { lado: tarjeta.getAttribute("data-lado") || "bottom", alinear: "start", separacion: 8, expandir: false });
      emitir(tarjeta, "abrir", { ancla });
    }, demora);
  };
  // El cierre espera: da tiempo a pasar del enlace a la tarjeta.
  const cerrar = () => {
    clearTimeout(espera);
    espera = setTimeout(() => cerrarFlotante(tarjeta, false), 160);
  };
  ancla.addEventListener("pointerenter", (e) => e.pointerType !== "touch" && abrir(380));
  ancla.addEventListener("pointerleave", cerrar);
  ancla.addEventListener("focus", () => conFocoVisible(ancla) && abrir(200));
  ancla.addEventListener("blur", cerrar);
  tarjeta.addEventListener("pointerenter", () => clearTimeout(espera));
  tarjeta.addEventListener("pointerleave", cerrar);
}

/* ========================================================================================== */
/* Menú desplegable, submenú y menú contextual                                                   */
/* ========================================================================================== */
const elementosMenu = (menu) => $$('[role^="menuitem"]', menu).filter((el) => !el.disabled && el.getAttribute("aria-disabled") !== "true" && visible(el));

function abrirMenu(menu, ancla, foco, op = {}) {
  if (!op.padre) cerrarFlotantes();
  abrirFlotante(menu, ancla, {
    lado: menu.getAttribute("data-lado") || "bottom",
    alinear: menu.getAttribute("data-alinear") || "start",
    ...op
  });
  const items = elementosMenu(menu);
  items.forEach((it) => (it.tabIndex = -1));
  // Con el ratón, el foco va al menú (sin marcar nada); con el teclado, al primero o al último.
  if (foco) enfocar(foco === "ultimo" ? items.at(-1) : items[0]);
  else if (foco !== false) {
    menu.tabIndex = -1;
    enfocar(menu);
  }
}
function menuRaiz(menu) {
  let f = flotanteAbierto(menu);
  while (f?.op.padre) f = flotanteAbierto(f.op.padre);
  return f;
}

function iniciarDisparadorMenu(boton) {
  const menu = elemento(boton.getAttribute("data-ob-menu"));
  if (!menu) return;
  boton.setAttribute("aria-haspopup", "menu");
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", menu.id);
  iniciarMenu(menu, boton);
  boton.addEventListener("click", (e) => {
    if (flotanteAbierto(menu)) cerrarFlotante(menu, false);
    else abrirMenu(menu, boton, e.detail === 0 ? "primero" : null);
  });
  boton.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    abrirMenu(menu, boton, e.key === "ArrowUp" ? "ultimo" : "primero");
  });
}

/* De dónde vino lo último. Con la tecla Menú de Windows o Mayús F10 el navegador manda el centro de la
   fila, como si alguien hubiera pulsado ahí con el ratón: las coordenadas no lo dicen, esto sí */
let conTeclado = false;
doc.addEventListener("keydown", () => (conTeclado = true), true);
["pointerdown", "mousedown"].forEach((t) => doc.addEventListener(t, () => (conTeclado = false), true));
const delRaton = (e) => (e.button >= 0 || e.pointerType === "touch") && !conTeclado; // el dedo sostenido también manda -1
O.delRaton = delRaton;

/** Clic derecho (o la tecla Menú, o Mayús F10) sobre una zona. El menú recuerda sobre qué se abrió. */
function iniciarMenuContextual(zona) {
  const menu = elemento(zona.getAttribute("data-ob-menu-contextual"));
  if (!menu) return;
  iniciarMenu(menu);
  zona.addEventListener("contextmenu", (e) => {
    if (e.target.closest("input, textarea")) return;
    e.preventDefault();
    const objetivo = e.target.closest("[data-id], tr, li, [data-contexto]") || zona;
    const conRaton = delRaton(e);
    const r = objetivo.getBoundingClientRect();
    menu.__obContexto = { zona, objetivo };
    if (flotanteAbierto(menu)) cerrarFlotante(menu, false);
    if (!menu.hidden) {
      // Todavía se está yendo del otro punto: se corta ahí para que nazca en este
      menu.style.transition = "none";
      menu.removeAttribute("data-estado");
      reflujo(menu);
      menu.style.transition = "";
    }
    objetivo.setAttribute("data-con-menu", "");
    abrirMenu(menu, conRaton ? { x: e.clientX, y: e.clientY } : { x: r.left + 12, y: r.bottom - 6 }, conRaton ? null : "primero", {
      separacion: 2,
      expandir: false,
      zona,
      volverA: doc.activeElement === doc.body ? null : doc.activeElement,
      alCerrar: () => objetivo.removeAttribute("data-con-menu")
    });
    emitir(menu, "abrir", menu.__obContexto);
  });
}

function iniciarMenu(menu, boton) {
  if (menu.__obMenu) return;
  menu.__obMenu = true;
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  if (boton) menu.setAttribute("aria-labelledby", asegurarId(boton, "menu-disparador"));
  $$('[role="menuitemcheckbox"], [role="menuitemradio"]', menu).forEach((it) => {
    if (!it.querySelector(".ob-menu__marca")) it.insertAdjacentHTML("beforeend", `<span class="ob-menu__marca" aria-hidden="true">${icono("check", 14)}</span>`);
    if (!it.hasAttribute("aria-checked")) it.setAttribute("aria-checked", "false");
  });

  /* Submenús. El triángulo seguro: mientras la mano va en diagonal hacia el submenú, pasar por
     encima de otros elementos no lo cierra. */
  let espera = 0;
  let ultimo = { x: 0, y: 0 };
  const subDe = (it) => elemento(it?.getAttribute("data-ob-submenu"));
  const abrirSub = (it, foco) => {
    const sub = subDe(it);
    if (!sub || flotanteAbierto(sub)) return foco && enfocar(elementosMenu(sub)[0]);
    abrirMenu(sub, it, foco ? "primero" : false, { padre: menu, lado: "right", alinear: "start", separacion: 4, corrimiento: -7 });
  };
  const subAbierto = () => flotantes.find((f) => f.op.padre === menu);
  $$("[data-ob-submenu]", menu).forEach((it) => {
    const sub = subDe(it);
    if (!sub) return;
    it.setAttribute("aria-haspopup", "menu");
    it.setAttribute("aria-expanded", "false");
    it.setAttribute("aria-controls", sub.id);
    if (!it.querySelector(".ob-menu__flecha")) it.insertAdjacentHTML("beforeend", `<span class="ob-menu__flecha" aria-hidden="true">${icono("chevron-derecha", 14)}</span>`);
    iniciarMenu(sub, it);
  });
  const vaHaciaElSub = (e, f) => {
    const r = f.el.getBoundingClientRect();
    const lado = r.left >= ultimo.x ? r.left : r.right;
    const avance = (e.clientX - ultimo.x) / (lado - ultimo.x || 1);
    if (avance <= 0) return false;
    const y = ultimo.y + (e.clientY - ultimo.y) / avance;
    return y > r.top - 24 && y < r.bottom + 24;
  };

  let busqueda = "";
  let busquedaFin = 0;
  menu.addEventListener("keydown", (e) => {
    if (e.target.closest('[role="menu"]') !== menu) return;
    const items = elementosMenu(menu);
    const f = flotanteAbierto(menu);
    // El foco vuelve al botón y de ahí sigue el Tab: al control de al lado, no al final de la página
    if (e.key === "Tab") return cerrarFlotante(menuRaiz(menu)?.el || menu, true);
    if (e.key === "ArrowRight" && doc.activeElement.hasAttribute("data-ob-submenu")) {
      e.preventDefault();
      return abrirSub(doc.activeElement, true);
    }
    if (e.key === "ArrowLeft" && f?.op.padre) {
      e.preventDefault();
      e.stopPropagation();
      return cerrarFlotante(menu, true);
    }
    let destino = destinoFlechas(e, items);
    if (!destino && e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      clearTimeout(busquedaFin);
      busqueda += normalizar(e.key);
      busquedaFin = setTimeout(() => (busqueda = ""), 500);
      const i = items.indexOf(doc.activeElement);
      destino = [...items.slice(i + 1), ...items.slice(0, i + 1)].find((it) => normalizar(it.textContent).startsWith(busqueda));
    }
    if (destino) {
      e.preventDefault();
      enfocar(destino);
    }
  });
  menu.addEventListener("click", (e) => {
    const it = e.target.closest('[role^="menuitem"]');
    if (!it || it.closest('[role="menu"]') !== menu || it.disabled || it.getAttribute("aria-disabled") === "true") return;
    if (it.hasAttribute("data-ob-submenu")) return abrirSub(it, e.detail === 0);
    const rol = it.getAttribute("role");
    let mantener = it.hasAttribute("data-mantener");
    if (rol === "menuitemcheckbox") {
      it.setAttribute("aria-checked", it.getAttribute("aria-checked") === "true" ? "false" : "true");
      mantener = true;
    } else if (rol === "menuitemradio") {
      $$('[role="menuitemradio"]', it.closest('[role="group"]') || menu).forEach((r) => r.setAttribute("aria-checked", r === it ? "true" : "false"));
    }
    const base = menuRaiz(menu)?.el || menu;
    emitir(menu, "seleccion", {
      elemento: it,
      valor: it.getAttribute("data-valor") || (it.querySelector(".ob-menu__texto") || it).textContent.trim(),
      marcado: it.getAttribute("aria-checked") === "true",
      contexto: base.__obContexto || null
    });
    if (!mantener) cerrarFlotante(base, true);
  });
  menu.addEventListener("pointermove", (e) => {
    const it = e.target.closest('[role^="menuitem"]');
    const f = subAbierto();
    if (f && it && it !== f.ancla && vaHaciaElSub(e, f)) {
      // sigue abierto; si se detiene ahí, se cierra
      clearTimeout(espera);
      espera = setTimeout(() => cerrarFlotante(f.el, false), 320);
      return;
    }
    ultimo = { x: e.clientX, y: e.clientY };
    if (!it || it.closest('[role="menu"]') !== menu || it.disabled) return;
    if (doc.activeElement !== it) enfocar(it);
    if (f && f.ancla !== it) cerrarFlotante(f.el, false);
    if (it.hasAttribute("data-ob-submenu") && !flotanteAbierto(subDe(it))) {
      clearTimeout(espera);
      espera = setTimeout(() => doc.activeElement === it && abrirSub(it, false), 90);
    }
  });
}
O.menu = {
  abrir: (menu, ancla) => abrirMenu(elemento(menu), elemento(ancla) || ancla, null),
  cerrar: (menu) => cerrarFlotante(elemento(menu), true)
};

/* ========================================================================================== */
/* Popover                                                                                       */
/* ========================================================================================== */
function abrirPopover(pop, boton) {
  cerrarFlotantes();
  abrirFlotante(pop, boton, { lado: pop.getAttribute("data-lado") || "bottom", alinear: pop.getAttribute("data-alinear") || "start" });
  enfocar(pop.querySelector("[data-ob-foco-inicial]") || pop);
  emitir(pop, "abrir", { disparador: boton });
}
function iniciarPopover(boton) {
  const pop = elemento(boton.getAttribute("data-ob-popover"));
  if (!pop) return;
  pop.hidden = true;
  if (!pop.getAttribute("role")) pop.setAttribute("role", "dialog");
  if (!pop.hasAttribute("tabindex")) pop.tabIndex = -1;
  boton.setAttribute("aria-haspopup", "dialog");
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", pop.id);
  boton.addEventListener("click", () => (flotanteAbierto(pop) ? cerrarFlotante(pop, false) : abrirPopover(pop, boton)));
  if (pop.__obPop) return;
  pop.__obPop = true;
  // Tab fuera del popover lo cierra: no es modal.
  pop.addEventListener("focusout", (e) => {
    const f = flotanteAbierto(pop);
    if (!f || !e.relatedTarget || dentroDe(pop, e.relatedTarget) || f.ancla?.contains(e.relatedTarget)) return;
    cerrarFlotante(pop, false);
  });
  pop.addEventListener("click", (e) => e.target.closest("[data-ob-cerrar]") && cerrarFlotante(pop, true));
}
O.popover = {
  abrir: (pop, ancla) => abrirPopover(elemento(pop), ancla),
  cerrar: (pop) => cerrarFlotante(elemento(pop), true)
};

/* ========================================================================================== */
/* Nacer: una forma sale de lo que la llamó y vuelve ahí                                         */
/* ========================================================================================== */
/*
 * La pieza ya está en su sitio y a su tamaño; lo que se anima es el recorte por el que se ve: al
 * empezar mide lo mismo que el origen y está encima de él, y al terminar se abre del todo. El
 * contenido no se estira ni se aplasta. Con `curvo`, el viaje lleva un arco (la cápsula de proceso).
 */
function geometria(el, origen) {
  const f = el.getBoundingClientRect();
  const o = origen.rect;
  const w = Math.min(o.width, f.width);
  const h = Math.min(o.height, f.height);
  const x = (f.width - w) / 2;
  const y = (f.height - h) / 2;
  return {
    dx: o.left + o.width / 2 - (f.left + f.width / 2),
    dy: o.top + o.height / 2 - (f.top + f.height / 2),
    recorte: `inset(${y}px ${x}px ${y}px ${x}px round ${origen.radio}px)`
  };
}
/** Sitio y forma de lo que lanzó algo: un elemento, o un punto de la pantalla. */
function origenDe(cosa) {
  if (!cosa) return null;
  if (cosa.rect) return cosa;
  if (!cosa.getBoundingClientRect) return { rect: { left: cosa.x - 20, top: cosa.y - 12, width: 40, height: 24 }, radio: 8 };
  const rect = cosa.getBoundingClientRect();
  if (!rect.width || rect.bottom < 0 || rect.top > window.innerHeight) return null;
  const cs = getComputedStyle(cosa);
  const cara = cs.getPropertyValue("--cara").trim();
  return { rect, radio: parseFloat(cs.borderTopLeftRadius) || 8, cara: /^transparent$|[,/]\s*0\)$/.test(cara) ? "" : cara };
}
const ABIERTO = "inset(-64px -64px -64px -64px round 82px)";
/** El recorte cuando la forma llega a su sitio: justo su caja, con sus esquinas. */
const justo = (el) => `inset(0px 0px 0px 0px round ${parseFloat(getComputedStyle(el).borderTopLeftRadius) || 18}px)`;
/** Lo que se ve en este instante. Suelta lo que venía corriendo, para que lo nuevo salga de ahí. */
function enElCamino(el) {
  const viaje = el.__obViaje;
  if (!viaje) return null;
  const cs = getComputedStyle(el);
  const foto = { transform: cs.transform, clipPath: cs.clipPath === "none" ? justo(el) : cs.clipPath, opacity: cs.opacity };
  viaje.forEach((a) => a?.cancel());
  el.__obViaje = null;
  return foto;
}

function nacer(el, origen, { duracion, curvo = false } = {}) {
  const antes = enElCamino(el);
  // En el kit de React llega al documento ya abierta: se esconde un instante, sin pintarse, para que lo de adentro entre
  // después de la forma, como en una que estaba escondida
  if (!antes && el.getAttribute("data-estado") === "abierta" && el.getAttribute("data-nace") !== "") {
    el.style.display = "none";
    reflujo(el);
    el.setAttribute("data-nace", "");
    el.removeAttribute("data-estado");
    el.style.display = "";
    reflujo(el);
    el.setAttribute("data-estado", "abierta");
  }
  const g = geometria(el, origen);
  const op = { duration: duracion || tiempo("--t-ventana", 380), easing: curva("--curva-morfo") };
  el.setAttribute("data-nace", "");
  const anims = curvo
    ? [
        animar(el, [{ clipPath: g.recorte }, { clipPath: justo(el), offset: 0.84 }, { clipPath: ABIERTO }], op),
        // Dos curvas distintas, una por eje: el viaje se vuelve un arco
        animar(el, [{ transform: `translateX(${g.dx}px)` }, { transform: "translateX(0)" }], { ...op, easing: "cubic-bezier(0.3, 0, 0.1, 1)", composite: "add" }),
        animar(el, [{ transform: `translateY(${g.dy}px)` }, { transform: "translateY(0)" }], { ...op, easing: "cubic-bezier(0.55, 0, 0.2, 1)", composite: "add" })
      ]
    : [animar(el, [antes || { transform: `translate(${g.dx}px, ${g.dy}px)`, clipPath: g.recorte, opacity: 1 }, { clipPath: justo(el), offset: 0.84 }, { transform: "none", clipPath: ABIERTO, opacity: 1 }], op)];
  const fin = () => {
    if (el.__obViaje !== anims) return;
    el.setAttribute("data-nace", "hecho"); // ya nació: la entrada por escala no le toca
    el.__obViaje = null;
  };
  // La cara arranca con el color de lo que se pulsó (una propiedad registrada: se mezcla sola)
  if (origen.cara && !antes) anims.push(animar(el, [{ "--cara": origen.cara }, { "--cara": getComputedStyle(el).getPropertyValue("--cara") }], { duration: op.duration * 0.55, easing: "ease-out" }));
  el.__obViaje = anims;
  return Promise.all(anims.map((a) => a?.finished)).then(fin, () => {});
}
/** `seVe`: hasta qué parte del camino va entera. */
function volver(el, origen, { duracion = tiempo("--t-vista", 240), seVe = 0.85 } = {}) {
  const desde = enElCamino(el) || { transform: "none", clipPath: justo(el), opacity: 1 };
  el.setAttribute("data-nace", "");
  const g = geometria(el, origen);
  const a = animar(
    el,
    [desde, { opacity: desde.opacity, offset: seVe }, { transform: `translate(${g.dx}px, ${g.dy}px)`, clipPath: g.recorte, opacity: 0 }],
    { duration: duracion, easing: "cubic-bezier(0.4, 0, 0.1, 1)", fill: "forwards" }
  );
  el.__obViaje = [a];
  return a ? a.finished.then(() => true, () => false) : Promise.resolve(true); // false: la reabrieron a mitad
}

/**
 * La ventana se convierte en lo que acaba de crear: primero se van las letras y después se ensancha hasta
 * ser esa fila, que aparece justo cuando le llega.
 */
const CONVERTIRSE = 460;
function convertirse(el, destino) {
  const desde = enElCamino(el) || { transform: "none", clipPath: justo(el), opacity: 1 };
  const { rect: f, cara, radio } = origenDe(destino);
  el.setAttribute("data-nace", "");
  const p = el.getBoundingClientRect();
  const sobra = Math.max(0, (p.height - f.height) / 2);
  const fondo = getComputedStyle(destino.cells?.[0] || destino).backgroundColor;
  const alli = {
    transform: `translate(${f.left + f.width / 2 - p.left - p.width / 2}px, ${f.top + f.height / 2 - p.top - p.height / 2}px) scaleX(${f.width / p.width})`,
    clipPath: `inset(${sobra}px 0px ${sobra}px 0px round ${destino.cells ? 0 : radio}px)`,
    "--cara": cara || (/^transparent$|[,/]\s*0\)$/.test(fondo) ? "var(--sup-2)" : fondo)
  };
  const op = { duration: CONVERTIRSE, easing: curva("--curva-media") };
  animar(destino, [{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], op);
  const a = animar(el, [{ ...desde, "--cara": getComputedStyle(el).getPropertyValue("--cara") }, { ...alli, opacity: 1, offset: 0.84 }, { ...alli, opacity: 0 }], { ...op, fill: "forwards" });
  el.__obViaje = [a];
  return a ? a.finished.then(() => true, () => false) : Promise.resolve(true);
}

/* Lo mismo para una pieza propia, que ya está puesta en su sitio. Con movimiento reducido no hacen nada */
O.movimiento.origen = origenDe;
/** Sale de un botón, una fila o un punto. nacer(pieza, origen, { duracion, curvo }) */
O.movimiento.nacer = (el, origen, op) => {
  const de = !reducido() && origenDe(origen);
  return de ? nacer(el, de, op) : Promise.resolve();
};
/** Se recoge en otra; al terminar ya no se ve y se puede esconder. Da false si la reabrieron a mitad de camino. */
O.movimiento.volver = (el, destino) => {
  const a = !reducido() && origenDe(destino);
  return a ? volver(el, a) : Promise.resolve(true);
};
/** Se vuelve lo que creó: la ventana se ensancha hasta ser esa fila. Da null si la fila no se ve: ahí se cierra como siempre. */
O.movimiento.convertirse = (el, destino) => (!reducido() && origenDe(destino) ? convertirse(el, destino) : null);
/** Deja la pieza quieta, como si no hubiera nacido de nada: ya puede entrar o salir por escala. */
O.movimiento.soltar = (el) => {
  enElCamino(el);
  el.removeAttribute("data-nace");
};

/* ========================================================================================== */
/* Capas modales: ventana, diálogo, alerta y cajón                                               */
/* ========================================================================================== */
const modales = []; // { el, velo, disparador, nacio }
const modalAbierto = (el) => modales.find((m) => m.el === el) || null;
const enCelular = window.matchMedia("(max-width: 640px)");
const esAlerta = (el) => el.classList.contains("ob-dialogo--alerta") || el.getAttribute("role") === "alertdialog";

function veloDe(el) {
  if (el.__obVelo) return el.__obVelo;
  const velo = crear("div", "ob-velo");
  velo.setAttribute("aria-hidden", "true");
  velo.addEventListener("click", (e) => {
    if (modales.at(-1)?.el !== el) return;
    // El segundo clic de un doble clic en el botón que la abrió cae aquí: no es querer cerrarla
    if (e.detail > 1 || performance.now() - modales.at(-1).abrio < 320) return;
    if (esAlerta(el) || el.hasAttribute("data-ob-fijo")) {
      // Una alerta exige elegir: un gesto leve de «aquí» en lugar de cerrarse
      if (!reducido()) animar(el, [{ scale: "1" }, { scale: "1.012" }, { scale: "1" }], { duration: 220, easing: "ease-out" });
      return;
    }
    cerrarModal(el);
  });
  return (el.__obVelo = velo);
}

/** Abre una capa modal. op: disparador (a quién vuelve el foco), origen (elemento o punto del que nace). */
function abrirModal(cual, op = {}) {
  const el = elemento(cual);
  if (!el || modalAbierto(el)) return;
  // El sitio de origen se mide antes de cerrar menús: el elemento pulsado puede estar en uno.
  const cajon = el.classList.contains("ob-cajon");
  const origen = cajon || enCelular.matches || reducido() ? null : origenDe(op.origen || op.disparador);
  const enMenu = op.disparador?.closest?.('[role="menu"]');
  const disparador = (enMenu && menuRaiz(enMenu)?.ancla) || op.disparador || doc.activeElement;
  cerrarFlotantes();
  ocultarPista(true);

  if (el.parentNode !== doc.body) doc.body.appendChild(el);
  clearTimeout(el.__obCierre);
  el.__obCierre = null;
  if (!el.getAttribute("role")) el.setAttribute("role", esAlerta(el) ? "alertdialog" : "dialog");
  el.setAttribute("aria-modal", "true");
  if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
  const titulo = $(".ob-ventana__titulo, .ob-dialogo__titulo, .ob-cajon__titulo", el);
  if (titulo && !el.getAttribute("aria-labelledby") && !el.getAttribute("aria-label")) el.setAttribute("aria-labelledby", asegurarId(titulo, "titulo"));
  const desc = $(".ob-dialogo__descripcion, .ob-cajon__descripcion", el);
  if (desc && !el.getAttribute("aria-describedby")) el.setAttribute("aria-describedby", asegurarId(desc, "desc"));

  const velo = veloDe(el);
  const nivel = modales.length;
  velo.style.zIndex = String(50 + nivel * 2);
  el.style.zIndex = String(51 + nivel * 2);
  if (velo.nextElementSibling !== el) doc.body.insertBefore(velo, el);
  velo.hidden = false;
  el.hidden = false;
  [el, velo].forEach((x) => x.removeAttribute("inert")); // si ya estaba en la página, la ventana de abajo la dejó inerte
  if (origen) el.setAttribute("data-nace", "");
  else {
    enElCamino(el);
    el.removeAttribute("data-nace");
  }
  reflujo(el); // el estado de partida queda puesto: lo que sigue es una transición y se puede interrumpir
  velo.setAttribute("data-estado", "abierta");
  el.setAttribute("data-estado", "abierta");
  if (origen) nacer(el, origen);

  const estaba = !enMenu && doc.activeElement !== doc.body && !el.contains(doc.activeElement) ? doc.activeElement : null;
  const entrada = { el, velo, disparador, vuelve: estaba || disparador, nacio: origen ? op.origen || op.disparador : null, abrio: performance.now() };
  modales.push(entrada);
  inertizarFuera([el, velo]);

  // Foco inicial: el indicado; en una alerta, «Cancelar» (Enter nunca confirma por descuido);
  // en una ventana de detalle, la propia ventana; en el resto, el primer control del cuerpo.
  let inicial = $("[data-ob-foco-inicial]", el);
  if (!inicial && esAlerta(el)) inicial = $(".ob-dialogo__pie [data-ob-cerrar]", el);
  if (!inicial && !el.classList.contains("ob-ventana")) {
    const cuerpo = $(".ob-dialogo__cuerpo, .ob-cajon__cuerpo", el);
    inicial = cuerpo && enfocables(cuerpo)[0];
  }
  enfocar(inicial || el);
  recolocar();
  despejarPie();
  emitir(el, "abrir", { disparador });
}

/**
 * Cierra una capa. Con data-sucia pregunta antes de perder cambios. Promesa: true si se cerró.
 * `hacia`: la pieza en la que se convierte (la fila que acaba de crear); si no, vuelve a donde nació.
 */
function cerrarModal(cual, forzar, hacia) {
  const el = elemento(cual);
  const m = modalAbierto(el);
  if (!m) return Promise.resolve(false);
  if (!forzar && el.hasAttribute("data-sucia") && el.getAttribute("data-sucia") !== "false") {
    return O.confirmar({
      titulo: el.getAttribute("data-sucia-titulo") || "¿Descartar los cambios?",
      descripcion: el.getAttribute("data-sucia-texto") || "Hay cambios sin guardar en esta ventana. Si la cierras ahora, se perderán.",
      textoConfirmar: "Descartar cambios",
      textoCancelar: "Seguir editando",
      peligro: true
    }).then((si) => {
      if (!si) return false;
      el.removeAttribute("data-sucia");
      return cerrarModal(el, true, hacia);
    });
  }
  cerrarFlotantes();
  modales.splice(modales.indexOf(m), 1);
  restaurarInerte();
  const { velo } = m;
  const terminar = () => {
    if (modalAbierto(el)) return;
    clearTimeout(el.__obCierre);
    el.__obCierre = null;
    el.hidden = true;
    velo.hidden = true;
    [el, velo].forEach((x) => x.removeAttribute("data-estado"));
    enElCamino(el);
    el.removeAttribute("data-nace");
    if (el.hasAttribute("data-ob-efimero")) {
      el.remove();
      velo.remove();
    }
  };
  if (reducido()) terminar();
  else {
    // Vuelve a donde nació, si eso sigue en pantalla (pudo moverse: se mide otra vez).
    const nueva = !enCelular.matches && elemento(hacia);
    const origen = (nueva || m.nacio) && !enCelular.matches ? origenDe(nueva || m.nacio) || origenDe(m.disparador) : null;
    if (origen) {
      el.setAttribute("data-estado", "cerrando");
      (nueva && origenDe(nueva) ? convertirse(el, nueva) : volver(el, origen)).then((llego) => llego && terminar());
    } else {
      enElCamino(el);
      el.removeAttribute("data-nace");
      reflujo(el);
      el.setAttribute("data-estado", "cerrando");
    }
    velo.setAttribute("data-estado", "cerrando");
    const hoja = el.classList.contains("ob-cajon") || enCelular.matches;
    el.__obCierre = setTimeout(terminar, nueva ? CONVERTIRSE + 20 : origen || hoja ? tiempo("--t-vista", 240) + 20 : tiempo("--t-salida", 140));
  }
  const vuelve = [m.vuelve, m.disparador].find((x) => x?.isConnected && visible(x));
  if (vuelve?.focus) enfocar(vuelve);
  despejarPie();
  emitir(el, "cerrar", {});
  return Promise.resolve(true);
}
O.modal = {
  abrir: abrirModal,
  /** cerrar("id") · cerrar("id", true) sin preguntar · cerrar("id", { hacia: fila }) se convierte en esa fila */
  cerrar: (cual, op) => (op && typeof op === "object" ? cerrarModal(cual, op.forzar ?? true, op.hacia) : cerrarModal(cual, op))
};

// solo sin React
doc.addEventListener("click", (e) => {
  const abrir = e.target.closest?.("[data-ob-abrir]");
  if (abrir && !abrir.matches("tr")) {
    const destino = doc.getElementById(abrir.getAttribute("data-ob-abrir"));
    if (!destino) return;
    e.preventDefault();
    abrirModal(destino, { disparador: abrir });
    return;
  }
  const cerrar = e.target.closest?.("[data-ob-cerrar]");
  const capa = cerrar?.closest(".ob-ventana, .ob-dialogo, .ob-cajon");
  if (capa && modalAbierto(capa)) {
    e.preventDefault();
    cerrarModal(capa);
  }
});

/** Diálogo de confirmación creado al vuelo. Devuelve una promesa con true o false. */
O.confirmar = (op = {}) =>
  new Promise((resolver) => {
    const d = crear("div", `ob-dialogo ob-dialogo--alerta${op.peligro ? " ob-dialogo--peligro" : ""}`);
    d.setAttribute("role", "alertdialog");
    d.setAttribute("data-ob-efimero", "");
    d.hidden = true;
    d.innerHTML =
      '<div class="ob-dialogo__encabezado">' +
      `<span class="ob-dialogo__icono">${icono("alerta", 18)}</span>` +
      `<div class="ob-dialogo__textos"><h2 class="ob-dialogo__titulo">${escapar(op.titulo || "¿Confirmar?")}</h2>` +
      (op.descripcion ? `<p class="ob-dialogo__descripcion">${escapar(op.descripcion)}</p>` : "") +
      '</div></div><div class="ob-dialogo__pie"><div class="ob-dialogo__pie-acciones">' +
      `<button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar>${escapar(op.textoCancelar || "Cancelar")}</button>` +
      `<button type="button" class="ob-boton ${op.peligro ? "ob-boton--destructivo" : "ob-boton--primario"}" data-ob-confirmar>${escapar(op.textoConfirmar || "Confirmar")}</button></div></div>`;
    doc.body.appendChild(d);
    let resuelto = false;
    const fin = (v) => {
      if (!resuelto) resolver(v);
      resuelto = true;
    };
    d.addEventListener("ob:cerrar", () => fin(false));
    $("[data-ob-confirmar]", d).addEventListener("click", () => {
      fin(true);
      cerrarModal(d, true);
    });
    const quien = op.desde || doc.activeElement;
    abrirModal(d, { disparador: quien, origen: quien?.matches?.("button, a, [role='menuitem'], tr") ? quien : null });
  });

/* Trampa de foco y Escape: siempre la capa de arriba primero */
doc.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (e.defaultPrevented) return;
    ocultarPista(true);
    if (paletaAbierta) cerrarPaleta();
    else if (flotantes.length) cerrarFlotante(flotantes.at(-1).el, true);
    else if (modales.length) cerrarModal(modales.at(-1).el);
    else if (!cerrarLateralMovil() && !recogerProcesos()) return;
    e.preventDefault();
    return;
  }
  if (e.key !== "Tab" || !modales.length || paletaAbierta) return;
  const arriba = modales.at(-1).el;
  const lista = enfocables(arriba);
  const activo = doc.activeElement;
  let destino = null;
  if (!lista.length) destino = arriba;
  else if (e.shiftKey && (activo === lista[0] || activo === arriba)) destino = lista.at(-1);
  else if (!e.shiftKey && activo === lista.at(-1)) destino = lista[0];
  else if (!arriba.contains(activo) && !flotantes.length) destino = lista[0];
  if (destino) {
    e.preventDefault();
    enfocar(destino);
  }
});

/* ========================================================================================== */
/* Pestañas (también el carril de la ventana de detalle)                                         */
/* ========================================================================================== */
function iniciarPestanas(lista) {
  const carril = lista.classList.contains("ob-ventana__pestanas");
  const vertical = () => (carril && !enCelular.matches) || (!carril && lista.getAttribute("aria-orientation") === "vertical");
  if (vertical()) lista.setAttribute("aria-orientation", "vertical");
  lista.setAttribute("role", "tablist");
  const tabs = () => $$('[role="tab"]', lista);
  const activa = () => $('[role="tab"][aria-selected="true"]', lista);
  if (!activa()) tabs()[0]?.setAttribute("aria-selected", "true");
  const sincronizar = () =>
    tabs().forEach((t) => {
      const elegida = t.getAttribute("aria-selected") === "true";
      if (!elegida) t.setAttribute("aria-selected", "false");
      t.tabIndex = elegida ? 0 : -1;
      const panel = doc.getElementById(t.getAttribute("aria-controls"));
      if (!panel) return;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", asegurarId(t, "pestana"));
      if (!panel.hasAttribute("tabindex")) panel.tabIndex = 0;
      panel.hidden = !elegida;
    });
  sincronizar();
  const linea = !carril && !lista.classList.contains("ob-pestanas--pildora");
  const g = indicador(lista, carril ? "ob-ventana__indicador" : "ob-pestanas__indicador", activa, linea ? "linea" : "caja");
  /** Si la fila no cabe, la elegida se lleva a la vista. */
  const aLaVista = (t) => {
    if (lista.scrollWidth <= lista.clientWidth) return;
    const x = t.offsetLeft - (lista.clientWidth - t.offsetWidth) / 2;
    lista.scrollTo({ left: x, behavior: reducido() ? "auto" : "smooth" });
  };
  const elegir = (t, foco) => {
    if (!t || t.disabled) return;
    if (foco) enfocar(t);
    if (t.getAttribute("aria-selected") === "true") return;
    const lado = tabs().indexOf(t) > tabs().indexOf(activa()) ? 1 : -1;
    const panel = doc.getElementById(t.getAttribute("aria-controls"));
    panel?.style.setProperty("--ob-dx", vertical() ? 0 : lado);
    panel?.style.setProperty("--ob-dy", vertical() ? lado : 0);
    tabs().forEach((x) => x.setAttribute("aria-selected", x === t ? "true" : "false"));
    sincronizar();
    colocarIndicador(g, true);
    aLaVista(t);
    emitir(lista, "cambio", { id: t.getAttribute("aria-controls") || t.id, pestana: t });
  };
  lista.addEventListener("click", (e) => {
    const t = e.target.closest('[role="tab"]');
    if (t && lista.contains(t)) elegir(t, false);
  });
  lista.addEventListener("keydown", (e) => {
    const v = vertical();
    const destino = destinoFlechas(e, tabs().filter((t) => !t.disabled), { vertical: v, horizontal: !v });
    if (!destino) return;
    e.preventDefault();
    elegir(destino, true);
  });
}
O.pestanas = { elegir: (pestana) => elemento(pestana)?.click() };

/* ========================================================================================== */
/* Secciones de una página larga: el guion avanza con la lectura                                 */
/* ========================================================================================== */
function iniciarSecciones(nav) {
  const pares = $$('a[href^="#"]', nav)
    .map((a) => [a, doc.getElementById(decodeURIComponent(a.hash.slice(1)))])
    .filter(([, seccion]) => seccion);
  if (!pares.length) return;
  let caja = null;
  for (let p = pares[0][1].parentElement; p && p !== doc.body && !caja; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) caja = p;
  const rueda = () => caja || doc.scrollingElement;
  const actual = () => $('a[aria-current="true"]', nav);
  const g = indicador(nav, "ob-subnav__indicador", actual, "linea");
  let elegido = null; // el que se pulsó manda hasta que la persona vuelva a desplazar
  const marcar = (a, animada) => {
    if (actual() === a) return;
    pares.forEach(([x]) => (x === a ? x.setAttribute("aria-current", "true") : x.removeAttribute("aria-current")));
    colocarIndicador(g, animada);
    if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: reducido() ? "auto" : "smooth" });
  };
  const leer = (animada = true) => {
    if (elegido) return;
    if (!visible(nav)) return actual() || marcar(pares[0][0], false); // todavía sin mostrar: empieza por la primera
    const el = rueda();
    if (el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2) return marcar(pares[pares.length - 1][0], animada);
    const techo = (caja ? caja.getBoundingClientRect().top : 0) + nav.offsetHeight + 28;
    const [a] = pares.filter(([, s]) => s.getBoundingClientRect().top <= techo).pop() || pares[0];
    marcar(a, animada);
  };
  let cuadro = 0;
  (caja || window).addEventListener("scroll", () => (cuadro ||= requestAnimationFrame(() => ((cuadro = 0), leer()))), { passive: true });
  for (const gesto of ["wheel", "touchmove", "keydown"]) (caja || window).addEventListener(gesto, (e) => nav.contains(e.target) && gesto === "keydown" || (elegido = null), { passive: true });
  nav.addEventListener("click", (e) => {
    const par = pares.find(([a]) => a === e.target.closest("a"));
    if (!par || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const [a, seccion] = par;
    elegido = a;
    marcar(a, true);
    const el = rueda();
    const alto = seccion.getBoundingClientRect().top - (caja ? caja.getBoundingClientRect().top : 0) - nav.offsetHeight;
    el.scrollTo({ top: el.scrollTop + alto, behavior: reducido() ? "auto" : "smooth" });
    if (!seccion.hasAttribute("tabindex")) seccion.tabIndex = -1;
    seccion.focus({ preventScroll: true });
  });
  leer(false);
}

/* ========================================================================================== */
/* Grupos de una sola opción con indicador: segmentado y tira de cifras                          */
/* ========================================================================================== */
function iniciarSegmentado(grupo) {
  const opciones = () => $$(".ob-segmentado__opcion", grupo);
  const radio = opciones()[0]?.getAttribute("role") === "radio";
  if (radio) grupo.setAttribute("role", "radiogroup");
  const atributo = radio ? "aria-checked" : "aria-pressed";
  const activa = () => $(`.ob-segmentado__opcion[${atributo}="true"]`, grupo);
  if (!activa()) opciones()[0]?.setAttribute(atributo, "true");
  const sincronizar = () => radio && opciones().forEach((o) => (o.tabIndex = o.getAttribute(atributo) === "true" ? 0 : -1));
  sincronizar();
  const g = indicador(grupo, "ob-segmentado__indicador", activa, "caja");
  const elegir = (o, foco) => {
    if (!o || o.disabled) return;
    if (foco) enfocar(o);
    if (o.getAttribute(atributo) === "true") return;
    opciones().forEach((x) => x.setAttribute(atributo, x === o ? "true" : "false"));
    sincronizar();
    colocarIndicador(g, true);
    emitir(grupo, "cambio", { valor: o.getAttribute("data-valor") || o.textContent.trim(), opcion: o });
  };
  grupo.addEventListener("click", (e) => {
    const o = e.target.closest(".ob-segmentado__opcion");
    if (o && grupo.contains(o)) elegir(o, false);
  });
  grupo.addEventListener("keydown", (e) => {
    if (!radio) return;
    const destino = destinoFlechas(e, opciones(), { horizontal: true });
    if (!destino) return;
    e.preventDefault();
    elegir(destino, true);
  });
  grupo.__obElegir = elegir;
}
O.segmentado = {
  elegir(cual, valor) {
    const grupo = elemento(cual);
    const o = $$(".ob-segmentado__opcion", grupo).find((x) => (x.getAttribute("data-valor") || x.textContent.trim()) === valor);
    if (o) grupo.__obElegir?.(o, false);
  }
};

function iniciarTira(tira) {
  const botones = () => $$("button.ob-tira__elemento", tira);
  if (!botones().length) return false;
  const activa = () => $('button.ob-tira__elemento[aria-pressed="true"]', tira);
  botones().forEach((b) => b.hasAttribute("aria-pressed") || b.setAttribute("aria-pressed", "false"));
  const g = indicador(tira, "ob-tira__indicador", activa, "caja");
  tira.addEventListener("click", (e) => {
    const b = e.target.closest("button.ob-tira__elemento");
    if (!b || b.getAttribute("aria-pressed") === "true") return;
    botones().forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
    colocarIndicador(g, true);
    emitir(tira, "cambio", { valor: b.getAttribute("data-valor") || "", elemento: b });
  });
}

/* ========================================================================================== */
/* Tema: la luz barre la pantalla en diagonal                                                    */
/* ========================================================================================== */
const CLAVE_TEMA = "obsidiana:tema";
const temaActual = () => (raiz.getAttribute("data-theme") === "claro" ? "claro" : "oscuro");
let barridos = 0;

function fijarTema(tema, { animar: conLuz = true, desde = null } = {}) {
  if ((tema !== "claro" && tema !== "oscuro") || tema === temaActual()) return;
  const cambiar = () => {
    raiz.setAttribute("data-theme", tema);
    almacen.guardar(CLAVE_TEMA, tema);
  };
  barrer(cambiar, { conLuz, desde });
}
/** Cambia de color la página entera detrás de una luz que la cruza en diagonal: el tema, o la marca. */
let quitarMarca = 0;
function barrer(cambiar, { conLuz = true, desde = null } = {}) {
  const aplicar = () => {
    // El color cambia de una: debajo del barrido, cien transiciones sueltas son trabajo que nadie ve. La marca se
    // quita después, ya sin prisa: quitarla enseguida obligaría a calcular la página dos veces
    raiz.setAttribute("data-ob-tema-cambia", "");
    cambiar();
    clearTimeout(quitarMarca);
    quitarMarca = setTimeout(() => raiz.removeAttribute("data-ob-tema-cambia"), 900);
  };
  if (!conLuz || reducido() || typeof doc.startViewTransition !== "function") return aplicar();
  const turno = ++barridos;
  if (!efectosLigeros()) raiz.setAttribute("data-ob-barrido", ""); // sin él, los dos temas se funden
  if (desde) desde.style.viewTransitionName = "ob-tema";
  // Mientras dura, todo clic cae en <html>: se corta el barrido y el clic llega a donde iba
  const seguir = (e) => {
    if (e.target !== raiz) return;
    paso?.skipTransition();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const debajo = doc.elementFromPoint(e.clientX, e.clientY);
      if (debajo && debajo !== raiz) debajo.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, clientX: e.clientX, clientY: e.clientY }));
    }));
  };
  raiz.addEventListener("click", seguir);
  const quitar = () => {
    raiz.removeEventListener("click", seguir);
    if (desde) desde.style.viewTransitionName = "";
    if (turno === barridos) raiz.removeAttribute("data-ob-barrido");
  };
  let paso = null;
  try {
    paso = doc.startViewTransition(aplicar);
    paso.finished.then(quitar, quitar);
    paso.ready.catch(() => {});
  } catch {
    quitar();
    aplicar();
  }
}
O.tema = {
  actual: temaActual,
  fijar: fijarTema,
  /** El mismo barrido para otro cambio de toda la página: barrer(() => ponerMarca("cliente")). */
  barrer,
  alternar: () => fijarTema(temaActual() === "claro" ? "oscuro" : "claro")
};
function iniciarConmutadorTema(caja) {
  const opciones = $$("[data-tema]", caja);
  const sincronizar = () => opciones.forEach((o) => o.setAttribute("aria-pressed", o.getAttribute("data-tema") === temaActual() ? "true" : "false"));
  sincronizar();
  const g = indicador(caja, "ob-tema__pulgar", () => $(`[data-tema="${temaActual()}"]`, caja), "caja");
  caja.addEventListener("click", (e) => {
    const o = e.target.closest("[data-tema]");
    if (!o || o.getAttribute("data-tema") === temaActual()) return;
    o.setAttribute("data-gesto", "");
    setTimeout(() => o.removeAttribute("data-gesto"), 540);
    fijarTema(o.getAttribute("data-tema"), { desde: caja });
  });
  caja.__obSincronizar = () => {
    sincronizar();
    colocarIndicador(g, true);
  };
}
new MutationObserver((cambios) => {
  olvidarTokens();
  luz.renovar(); // los colores y los radios pueden ser otros
  if (!cambios.some((c) => c.attributeName === "data-theme")) return;
  $$("[data-ob-tema]").forEach((c) => c.__obSincronizar?.());
  emitir(doc, "tema", { tema: temaActual() });
}).observe(raiz, { attributes: true, attributeFilter: ["data-theme", "data-marca", "data-densidad", "style"] });

/* ========================================================================================== */
/* Armazón: barra lateral, panel del celular y vistas por ancla (#id)                           */
/* ========================================================================================== */
const CLAVE_LATERAL = "obsidiana:lateral";
const estrecha = window.matchMedia("(max-width: 1240px)"); // un portátil de 1440 al 125 % ya necesita ese sitio
const movil = window.matchMedia("(max-width: 760px)");
const appRaiz = () => $("[data-ob-app]");
const estaPlegada = () => appRaiz()?.getAttribute("data-lateral") === "plegada";

function ponerPlegada(app, plegada) {
  if (plegada) app.setAttribute("data-lateral", "plegada");
  else app.removeAttribute("data-lateral");
  $$("[data-ob-plegar]", app).forEach((b) => b.setAttribute("aria-expanded", plegada ? "false" : "true"));
  ocultarPista(true);
  recolocar();
}
function plegarLateral(plegar) {
  const app = appRaiz();
  if (!app) return;
  if (movil.matches) return abrirLateralMovil();
  const nuevo = plegar == null ? !estaPlegada() : !!plegar;
  if (nuevo === estaPlegada()) return;
  moverLateral(app, nuevo, () => ponerPlegada(app, nuevo));
  almacen.guardar(CLAVE_LATERAL, nuevo ? "plegada" : "abierta");
  emitir(app, "lateral", { plegada: nuevo });
}
/** Lo que se ve al plegar la barra. `cambiar` es quien la pliega: aquí un atributo, en el kit de React su estado. */
function moverLateral(app, plegar, cambiar) {
  // Solo se mueve el borde izquierdo de la hoja: la losa se estira o se encoge desde su lado derecho, que está pegado
  // a la ventana, y lo de adentro corre con ese borde. La campana y el tema se quedan quietos
  const hoja = $(".ob-app__principal", app);
  const lateral = $(".ob-lateral", app);
  const duracion = tiempo("--t-ventana", 380);
  const op = { duration: duracion, easing: curva("--curva-morfo") };
  const van = new DOMMatrix(getComputedStyle(hoja, "::before").transform).a; // por dónde va, si estaba a medio camino
  const borde = hoja.getBoundingClientRect().right - hoja.offsetWidth * van;
  // Viaja la fila entera, para que el nombre vaya pegado a su icono
  flip([...$$(":scope > .ob-app__contenido, :scope > .ob-superior > :not(.ob-superior__acciones)", hoja), ...$$(".ob-lateral__enlace, .ob-lateral__accion, .ob-lateral__indicador", app)].filter(visible), cambiar, { duracion });
  if (!reducido()) {
    const r = hoja.getBoundingClientRect();
    [hoja.__obLosa, lateral.__obAsoma].forEach((a) => a?.cancel());
    hoja.__obLosa = animar(hoja, [{ transform: `scaleX(${(r.right - borde) / r.width})` }, { transform: "scaleX(1)" }], { ...op, pseudoElement: "::before" });
    // Al abrirse, el borde de la hoja va destapando la barra
    lateral.__obAsoma = plegar ? null : animar(lateral, [{ clipPath: `inset(0 ${r.left - borde}px 0 0)` }, { clipPath: "inset(0 0px 0 0)" }], op);
    if (!plegar) $$(".ob-lateral__grupo-titulo", app).filter(visible).forEach((t) => animar(t, [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: duracion }));
  }
  asomarActivo();
}
O.movimiento.lateral = moverLateral;
/* El enlace activo queda siempre a la vista. Si hay que mover la lista se lleva al centro: así se ve
   también qué tiene antes y después */
function asomarActivo() {
  const aire = 40;
  $$(".ob-lateral__nav").forEach((nav) => {
    const a = $('.ob-lateral__enlace[aria-current="page"]', nav);
    if (!a || nav.scrollHeight <= nav.clientHeight) return;
    const n = nav.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    if (!r.height) return;
    if (r.top < n.top + aire || r.bottom > n.bottom - aire) nav.scrollTop += r.top + r.height / 2 - (n.top + n.height / 2);
  });
}
O.movimiento.asomar = asomarActivo;
/* Celular: la barra entra por la izquierda como un panel y se queda con el foco */
let lateralDevuelve = null;
function abrirLateralMovil() {
  const app = appRaiz();
  if (!app || app.hasAttribute("data-lateral-abierta")) return;
  lateralDevuelve = doc.activeElement;
  app.setAttribute("data-lateral-abierta", "");
  $$(".ob-superior, .ob-app__contenido", app).forEach((x) => x.setAttribute("inert", ""));
  const lateral = $(".ob-lateral", app);
  asomarActivo();
  enfocar($('.ob-lateral__enlace[aria-current="page"]', lateral) || enfocables(lateral)[0]);
  recolocar();
}
function cerrarLateralMovil() {
  const app = appRaiz();
  if (!app?.hasAttribute("data-lateral-abierta")) return false;
  app.removeAttribute("data-lateral-abierta");
  $$(".ob-superior, .ob-app__contenido", app).forEach((x) => x.removeAttribute("inert"));
  if (lateralDevuelve?.isConnected) enfocar(lateralDevuelve);
  lateralDevuelve = null;
  return true;
}
function iniciarApp(app) {
  const segunAncho = () => {
    if (!movil.matches) cerrarLateralMovil();
    ponerPlegada(app, !movil.matches && (estrecha.matches || almacen.leer(CLAVE_LATERAL) === "plegada"));
  };
  segunAncho();
  estrecha.addEventListener("change", segunAncho);
  movil.addEventListener("change", segunAncho);
  $$(".ob-lateral__nav", app).forEach((nav) => indicador(nav, "ob-lateral__indicador", () => $('.ob-lateral__enlace[aria-current="page"]', nav)));
  $$("[data-ob-plegar]", app).forEach((b) => b.addEventListener("click", () => plegarLateral()));

  // Botón del menú en el celular
  const superior = $(".ob-superior", app);
  if (superior && $(".ob-lateral", app) && !$(".ob-superior__menu", superior)) {
    const b = crear("button", "ob-boton ob-boton--icono ob-superior__menu", icono("menu", 18));
    b.type = "button";
    b.setAttribute("aria-label", "Abrir el menú");
    b.addEventListener("click", abrirLateralMovil);
    superior.insertBefore(b, superior.firstChild);
  }
  // El velo del panel es el ::after de .ob-app: un clic que llega a la propia .ob-app es fuera
  app.addEventListener("click", (e) => {
    if (e.target === app || e.target.closest(".ob-lateral__enlace")) cerrarLateralMovil();
  });
}
/** Marca el enlace activo de la barra lateral y desliza el indicador. */
function activarEnlace(href) {
  $$(".ob-lateral a.ob-lateral__enlace").forEach((a) => {
    if (a.getAttribute("href") === href) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  $$(".ob-lateral__nav").forEach((nav) => nav.__obIndicador && colocarIndicador(nav.__obIndicador, true));
  asomarActivo();
}
O.lateral = {
  plegar: () => plegarLateral(true),
  desplegar: () => plegarLateral(false),
  alternar: () => plegarLateral(),
  plegada: estaPlegada,
  activar: activarEnlace
};

/**
 * Deja la caja a esa altura. Si lo de adentro todavía no da (una gráfica que se está dibujando, datos
 * que llegan), lo intenta otra vez cada vez que crece, durante un momento.
 */
function llevarA(caja, contenido, altura) {
  caja.scrollTop = altura;
  if (caja.scrollTop >= altura - 1) return () => {};
  const ojo = new ResizeObserver(() => {
    caja.scrollTop = altura;
    if (caja.scrollTop >= altura - 1) ojo.disconnect();
  });
  ojo.observe(contenido);
  const reloj = setTimeout(() => ojo.disconnect(), 900);
  return () => (clearTimeout(reloj), ojo.disconnect());
}
O.movimiento.llevarA = llevarA;

/*
 * Vistas: [data-ob-vistas] con hijos [data-vista="id"]; los enlaces href="#id" las abren.
 * La navegación (enlace, miga) responde al instante; la vista saliente se funde y la entrante sube.
 * Si llega otro destino durante la salida solo cambia el destino: nunca se hace cola.
 * "#vista/ancla" abre la vista y lleva a [id="ancla"] dentro de ella.
 * data-ob-vistas="Mi herramienta" pone además el título de la pestaña: «Pedidos · Mi herramienta».
 * Una vista que solo contiene un <template> se arma la primera vez que se abre: la aplicación
 * carga igual de rápido con tres pantallas que con treinta. Se adelanta cuando la mano se detiene en
 * su enlace: al pulsar ya está lista.
 */
function iniciarVistas(cont) {
  const vistas = () => $$(":scope > [data-vista]", cont);
  const estrenadas = new WeakSet();
  const alturas = new Map(); // por dónde iba cada vista: Atrás la devuelve al mismo sitio
  const desplazable = () => cont.closest(".ob-app__contenido") || cont;
  const nombre = cont.getAttribute("data-ob-vistas");
  const tituloDeCasa = doc.title;
  let pendiente = null;
  let ultimoCambio = 0;
  let atras = false;
  window.navigation?.addEventListener("navigate", (e) => (atras = e.navigationType === "traverse"));

  const irAncla = (vista, ancla) => {
    const destino = ancla && doc.getElementById(ancla);
    if (!destino || !vista.contains(destino)) return false;
    destino.scrollIntoView({ block: "start", behavior: "auto" });
    return true;
  };
  /** La primera vez se arma y se mide sin verse, para que el trabajo no caiga con la hoja vacía. */
  const armar = (destino) => {
    const molde = $(":scope > template", destino);
    if (!molde) return;
    molde.replaceWith(molde.content.cloneNode(true));
    O.hidratarIconos?.(destino);
    iniciar(destino);
  };
  const asentar = (destino, animada, primera, ancla) => {
    armar(destino);
    const yaVisible = !destino.hidden && destino.getAttribute("data-ob-vista") !== "sale";
    vistas().forEach((v) => {
      if (v === destino) {
        v.hidden = false;
        v.setAttribute("data-ob-vista", animada ? "entra" : "");
        if (animada) reanimar(v);
      } else {
        v.hidden = true;
        v.removeAttribute("data-ob-vista");
      }
    });
    if (!irAncla(destino, ancla) && !primera) llevarA(desplazable(), destino, (atras && alturas.get(destino)) || 0);
    setTimeout(recolocar, 0);
    // Las cifras ruedan la primera vez que se ve la pantalla, no en cada visita
    if ((!yaVisible || primera) && !estrenadas.has(destino)) $$("[data-ob-cifra]", destino).forEach((c) => c.__obCifra?.reproducir());
    estrenadas.add(destino);
    emitir(cont, "vista", { id: destino.getAttribute("data-vista"), vista: destino });
  };
  // Al terminar la entrada se retira la marca: la vista no conserva ninguna animación aplicada.
  cont.addEventListener("animationend", (e) => {
    if (e.target.parentNode === cont && e.target.getAttribute("data-ob-vista") === "entra") e.target.setAttribute("data-ob-vista", "");
  });
  const mostrar = (id, primera, ancla) => {
    const lista = vistas();
    const destino = lista.find((v) => v.getAttribute("data-vista") === id) || lista[0];
    if (!destino) return;
    const href = `#${destino.getAttribute("data-vista")}`;
    activarEnlace(href);
    $$('.ob-subnav:not([data-ob-secciones]) > .ob-subnav__enlace[href^="#"], [data-ob-enlace-vista]').forEach((a) => {
      if (a.getAttribute("href") === href) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    const titulo = destino.getAttribute("data-titulo");
    if (titulo) $$("[data-ob-miga-actual]").forEach((m) => (m.textContent = titulo));
    if (nombre && titulo) doc.title = destino === lista[0] ? tituloDeCasa : `${titulo} · ${nombre}`;
    if (pendiente) {
      pendiente.destino = destino;
      pendiente.ancla = ancla;
      return;
    }
    const actual = lista.find((v) => !v.hidden && v !== destino);
    if (actual) alturas.set(actual, desplazable().scrollTop);
    // Entra por el lado hacia donde se va: hacia abajo en el menú, desde abajo; hacia arriba, desde arriba
    if (actual) destino.style.setProperty("--ob-dy", lista.indexOf(destino) > lista.indexOf(actual) ? 1 : -1);
    const ahora = Date.now();
    const seguida = ahora - ultimoCambio < tiempo("--t-vista", 220);
    ultimoCambio = ahora;
    if (primera || !actual || seguida || reducido()) return asentar(destino, !primera && !!actual, primera, ancla);
    const terminar = () => {
      if (!pendiente) return;
      const p = pendiente;
      pendiente = null;
      clearTimeout(p.temporizador);
      actual.removeEventListener("animationend", alTerminar);
      asentar(p.destino, true, false, p.ancla);
    };
    const alTerminar = (e) => e.target === actual && terminar();
    pendiente = { destino, ancla };
    // Primero contesta: el menú y la miga ya dicen a dónde se va. Armar la pantalla puede tomar varios
    // cuadros en un equipo lento, y va después de que eso se vea
    requestAnimationFrame(() =>
      setTimeout(() => {
        if (!pendiente) return;
        armar(pendiente.destino);
        pendiente.temporizador = setTimeout(terminar, tiempo("--t-vista-salida", 70) + 50);
        actual.addEventListener("animationend", alTerminar);
        actual.setAttribute("data-ob-vista", "sale");
        // Lo que iba volando se va con su página, no después
        $$(".ob-viajero[data-clave], .ob-grafica__aire").forEach((v) => animar(v, [{ opacity: 1 }, { opacity: 0 }], { duration: tiempo("--t-vista-salida", 70), fill: "forwards" }));
      })
    );
  };
  let antojo = 0;
  doc.addEventListener("pointerover", (e) => {
    clearTimeout(antojo);
    const id = e.target.closest?.('a[href^="#"]')?.getAttribute("href").slice(1).split("/")[0];
    const v = id && vistas().find((x) => x.hidden && x.getAttribute("data-vista") === id && $(":scope > template", x));
    if (v) antojo = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => !pendiente && armar(v)), 90);
  });
  cont.__obMostrar = mostrar;
  const desdeHash = (primera) => {
    const [id, ancla] = decodeURIComponent((location.hash || "").slice(1)).split("/");
    mostrar(id, primera, ancla);
  };
  window.addEventListener("hashchange", () => desdeHash(false));
  desdeHash(true);
}
/* Atrás (el botón del ratón, Alt ←, el gesto del trackpad) cierra primero lo que está encima: la página no
   cambia por debajo de una ventana. Con cambios sin guardar, la ventana pregunta como siempre (solo sin React) */
window.navigation?.addEventListener("navigate", (e) => {
  if (e.navigationType !== "traverse") return;
  if ((paletaAbierta || modales.length) && e.cancelable) {
    e.preventDefault();
    if (paletaAbierta) cerrarPaleta();
    else cerrarModal(modales.at(-1).el);
  } else cerrarFlotantes();
});
O.vistas = {
  ir(id) {
    if (location.hash === `#${id}`) $("[data-ob-vistas]")?.__obMostrar?.(...id.split("/").flatMap((x, i) => (i ? [false, x] : [x])));
    else location.hash = id;
  }
};

/* ========================================================================================== */
/* Paleta de comandos (Ctrl K, ⌘ K)                                                              */
/* ========================================================================================== */
const CLAVE_RECIENTES = "obsidiana:recientes";
const MAX_POR_GRUPO = 8;
let paleta = null;
let paletaVelo = null;
let paletaAbierta = false;
let paletaDisparador = null;
let paletaGrupos = [];
let paletaActivo = 0;
let paletaVisibles = [];

const leerRecientes = () => {
  try {
    return JSON.parse(almacen.leer(CLAVE_RECIENTES) || "[]");
  } catch {
    return [];
  }
};
const claveDe = (g, el) => `${g.titulo}›${el.id || el.titulo}`;

/*
 * Búsqueda que perdona: primero el texto seguido; si no está, las letras en orden aunque haya otras
 * en medio, siempre que cada salto caiga al empezar una palabra o siga una racha. Así «pedalt»
 * encuentra «Pedidos de Altamira» y no cualquier frase larga que tenga esas letras regadas.
 * Devuelve { puntos, tramos: [[inicio, fin], …] } sobre el título, o null.
 */
function coincidencia(titulo, termino, extra = "") {
  const t = normalizar(titulo);
  if (!termino) return { puntos: 0, tramos: [] };
  const seguido = t.indexOf(termino);
  if (seguido >= 0) {
    const alInicio = seguido === 0 ? 40 : t[seguido - 1] === " " ? 20 : 0;
    return { puntos: 100 + alInicio - Math.min(20, t.length / 6), tramos: [[seguido, seguido + termino.length]] };
  }
  const letras = termino.replace(/\s/g, "");
  const tramos = [];
  let i = 0;
  let desde = 0;
  while (i < letras.length) {
    let mejor = null;
    // La racha más larga que empieza en la frontera de una palabra (o justo donde íbamos)
    for (let p = desde; p < t.length; p++) {
      if (t[p] !== letras[i] || (p > 0 && t[p - 1] !== " " && p !== desde)) continue;
      let n = 1;
      while (i + n < letras.length && t[p + n] === letras[i + n]) n++;
      if (!mejor || n > mejor[1]) mejor = [p, n];
    }
    if (!mejor) break;
    tramos.push([mejor[0], mejor[0] + mejor[1]]);
    desde = mejor[0] + mejor[1];
    i += mejor[1];
  }
  if (i === letras.length && letras.length > 1) return { puntos: 70 - tramos.length * 8, tramos };
  if (extra && normalizar(extra).includes(termino)) return { puntos: 20, tramos: [] };
  return null;
}
function resaltar(titulo, tramos) {
  // normalizar conserva la longitud en el texto latino habitual; si no, se deja sin resaltar
  if (!tramos.length || normalizar(titulo).length !== titulo.length) return escapar(titulo);
  let html = "";
  let fin = 0;
  tramos.forEach(([a, b]) => {
    html += `${escapar(titulo.slice(fin, a))}<mark>${escapar(titulo.slice(a, b))}</mark>`;
    fin = b;
  });
  return html + escapar(titulo.slice(fin));
}

function gruposPorDefecto() {
  // Primero el menú que se está viendo; un destino que sale en dos menús cuenta una vez
  const destinos = new Map();
  $$(".ob-lateral__enlace[href]")
    .sort((a, b) => visible(b) - visible(a))
    .forEach((a) => destinos.has(a.getAttribute("href")) || destinos.set(a.getAttribute("href"), a));
  const ir = [...destinos.values()].map((a) => {
    const ic = $(".ob-lateral__icono svg, svg", a);
    return {
      titulo: ($(".ob-lateral__texto", a) || a).textContent.trim(),
      iconoHtml: ic ? ic.outerHTML : "",
      claves: a.getAttribute("data-claves") || "",
      detalle: icono("flecha", 14),
      alElegir: () => a.click()
    };
  });
  const claro = temaActual() === "claro";
  const acciones = [
    { id: "tema", titulo: claro ? "Cambiar a tema oscuro" : "Cambiar a tema claro", icono: claro ? "luna" : "sol", claves: "tema apariencia modo claro oscuro", encima: true, alElegir: O.tema.alternar }
  ];
  if (appRaiz()) {
    acciones.push({
      id: "lateral",
      titulo: estaPlegada() ? "Desplegar barra lateral" : "Plegar barra lateral",
      icono: "lateral",
      claves: "barra lateral menú navegación",
      atajo: ["Ctrl", "B"],
      alElegir: O.lateral.alternar
    });
  }
  const grupos = [];
  if (ir.length) grupos.push({ titulo: "Ir a", elementos: ir, fijo: true });
  grupos.push({ titulo: "Acciones", elementos: acciones, fijo: true });
  return grupos;
}

/** Lo que se puede hacer justo aquí: con lo elegido y con los botones de la cabecera de la página. */
function gruposDeAqui() {
  const deBoton = (b) => ({
    id: `aqui-${nombreDe(b)}`,
    titulo: nombreDe(b),
    iconoHtml: $("svg", b)?.outerHTML || "",
    atajo: b.getAttribute("data-ob-atajo")?.split(/\s+/),
    alElegir: () => b.click() // el botón de verdad: así lo que nazca sale de su sitio
  });
  const principal = (x) => x.classList.contains("ob-boton--primario");
  const botones = (caja, sel) => $$(sel, caja).filter((x) => visible(x) && !x.disabled && nombreDe(x)).sort((x, y) => principal(y) - principal(x)).map(deBoton);
  const lote = $$(".ob-lote:not([hidden])").filter(visible).pop();
  const cabeza = $$(".ob-pagina__acciones").filter(visible).pop();
  return [
    lote && { titulo: `Con ${$(".ob-lote__cuenta", lote)?.textContent.trim().toLowerCase() || "lo elegido"}`, elementos: botones(lote, ".ob-boton:not([data-ob-lote-soltar])"), fijo: true },
    cabeza && { titulo: "En esta pantalla", elementos: botones(cabeza, ".ob-boton"), fijo: true }
  ].filter((g) => g?.elementos.length);
}

function construirPaleta() {
  if (paleta) return;
  paletaVelo = crear("div", "ob-velo ob-velo--paleta");
  paletaVelo.hidden = true;
  paletaVelo.setAttribute("aria-hidden", "true");
  paletaVelo.addEventListener("pointerdown", cerrarPaleta);
  paleta = crear("div", "ob-paleta");
  paleta.hidden = true;
  paleta.setAttribute("role", "dialog");
  paleta.setAttribute("aria-modal", "true");
  paleta.setAttribute("aria-label", "Paleta de comandos");
  const idLista = uid("paleta-lista");
  paleta.innerHTML =
    `<div class="ob-paleta__buscar">${icono("buscar", 18)}` +
    `<input class="ob-paleta__entrada" type="text" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${idLista}" ` +
    'aria-label="Buscar o ir a" autocomplete="off" spellcheck="false" placeholder="Buscar o ir a">' +
    '<kbd class="ob-tecla ob-tecla--sm">Esc</kbd></div>' +
    `<div class="ob-paleta__lista" role="listbox" id="${idLista}" aria-label="Resultados"></div>` +
    '<div class="ob-paleta__pie">' +
    '<span><kbd class="ob-tecla ob-tecla--sm">↑</kbd><kbd class="ob-tecla ob-tecla--sm">↓</kbd>para moverte</span>' +
    '<span><kbd class="ob-tecla ob-tecla--sm">Enter</kbd>para elegir</span>' +
    `<span>${htmlTeclas(["Ctrl", "K"])}abre y cierra</span></div>`;
  doc.body.append(paletaVelo, paleta);

  const entrada = $(".ob-paleta__entrada", paleta);
  entrada.addEventListener("input", () => {
    paletaActivo = 0;
    pintarPaleta();
  });
  entrada.addEventListener("keydown", (e) => {
    const n = paletaVisibles.length;
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n) {
      e.preventDefault();
      paletaActivo = (paletaActivo + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
      marcarActivo(true);
    } else if (e.key === "Enter") {
      e.preventDefault();
      elegirPaleta(paletaActivo);
    } else if (e.key === "Tab") e.preventDefault(); // la búsqueda es el único control con foco
  });
  const lista = $(".ob-paleta__lista", paleta);
  const indiceDe = (e) => {
    const it = e.target.closest(".ob-paleta__elemento");
    return it ? Number(it.getAttribute("data-indice")) : -1;
  };
  lista.addEventListener("pointermove", (e) => {
    const i = indiceDe(e);
    if (i < 0 || i === paletaActivo) return;
    paletaActivo = i;
    marcarActivo(false);
  });
  lista.addEventListener("click", (e) => indiceDe(e) >= 0 && elegirPaleta(indiceDe(e)));
}

function htmlElemento(el, tramos) {
  const i = paletaVisibles.length;
  paletaVisibles.push(el);
  const ic = el.iconoHtml || (el.icono ? icono(el.icono, 16) : "");
  return (
    `<div class="ob-paleta__elemento" role="option" id="ob-pal-${i}" data-indice="${i}" aria-selected="false">` +
    (ic ? `<span class="ob-paleta__icono">${ic}</span>` : "") +
    `<span class="ob-paleta__titulo${el.tenue ? " ob-texto-2" : ""}">${resaltar(el.titulo, tramos)}</span>` +
    (el.subtitulo ? `<span class="ob-paleta__subtitulo">${escapar(el.subtitulo)}</span>` : "") +
    `<span class="ob-paleta__detalle">${el.detalle || ""}</span>` +
    (el.atajo ? htmlTeclas(el.atajo) : "") +
    "</div>"
  );
}

function pintarPaleta() {
  const entrada = $(".ob-paleta__entrada", paleta);
  const lista = $(".ob-paleta__lista", paleta);
  const termino = normalizar(entrada.value);
  const propios = paletaGrupos.map((g) => (typeof g === "function" ? g(termino) : g));
  const grupos = [...gruposDeAqui(), ...propios.filter((g) => g?.primero), ...gruposPorDefecto(), ...propios.filter((g) => g && !g.primero)].filter((g) => g?.elementos);
  const recientes = leerRecientes();
  let resultado = [];

  if (!termino && recientes.length) {
    const todos = new Map();
    grupos.forEach((g) => g.elementos.forEach((el) => todos.set(claveDe(g, el), { g, el })));
    const items = recientes.map((c) => todos.get(c)).filter(Boolean).slice(0, 4);
    if (items.length) resultado.push({ g: { titulo: "Reciente" }, items: items.map((x) => ({ el: x.el, clave: claveDe(x.g, x.el), tramos: [] })), total: items.length });
  }
  const yaPuestos = new Set(resultado.flatMap((r) => r.items.map((x) => x.clave)));
  grupos.forEach((g) => {
    if (!termino && !g.fijo && !g.sinTermino) return;
    const items = g.elementos
      .map((el) => {
        const clave = claveDe(g, el);
        const c = coincidencia(el.titulo, termino, `${el.subtitulo || ""} ${el.claves || ""}`);
        return c && { el, clave, tramos: c.tramos, puntos: c.puntos + (recientes.includes(clave) ? 6 : 0) };
      })
      .filter((x) => x && !yaPuestos.has(x.clave));
    if (termino) items.sort((a, b) => b.puntos - a.puntos);
    if (items.length) resultado.push({ g, items: items.slice(0, g.max || MAX_POR_GRUPO), total: items.length, mejor: items[0].puntos });
  });
  // Con un término, el grupo que mejor coincide encabeza. Los de consulta (iconos, tokens) van de últimos
  if (termino) resultado.sort((a, b) => !!a.g.ultimo - !!b.g.ultimo || b.mejor - a.mejor);

  paletaVisibles = [];
  lista.innerHTML =
    resultado
      .map((r) => {
        const idG = uid("grupo");
        let html = `<div class="ob-paleta__grupo" role="group" aria-labelledby="${idG}"><div class="ob-paleta__grupo-titulo" id="${idG}">${escapar(r.g.titulo)}</div>`;
        html += r.items.map((x) => htmlElemento({ ...x.el, clave: x.clave }, x.tramos)).join("");
        if (r.total > r.items.length && r.g.verTodos) {
          html += htmlElemento({
            titulo: `Ver las ${formatear(r.total, 0)} coincidencias en ${r.g.titulo.toLowerCase()}`,
            icono: "buscar",
            tenue: true,
            detalle: icono("flecha", 14),
            alElegir: () => r.g.verTodos(entrada.value.trim())
          }, []);
        }
        return `${html}</div>`;
      })
      .join("") || `<div class="ob-paleta__vacio">Nada coincide con «${escapar(entrada.value.trim())}»</div>`;
  paletaActivo = limitar(paletaActivo, 0, Math.max(0, paletaVisibles.length - 1));
  marcarActivo(true);
}
function marcarActivo(desplazar) {
  const entrada = $(".ob-paleta__entrada", paleta);
  $$(".ob-paleta__elemento", paleta).forEach((it) => {
    const activo = Number(it.getAttribute("data-indice")) === paletaActivo;
    it.setAttribute("aria-selected", activo ? "true" : "false");
    if (!activo) return;
    entrada.setAttribute("aria-activedescendant", it.id);
    if (desplazar) it.scrollIntoView({ block: "nearest" });
  });
  if (!paletaVisibles.length) entrada.removeAttribute("aria-activedescendant");
}
async function elegirPaleta(i) {
  const el = paletaVisibles[i];
  if (!el) return;
  if (el.clave) almacen.guardar(CLAVE_RECIENTES, JSON.stringify([el.clave, ...leerRecientes().filter((c) => c !== el.clave)].slice(0, 12)));
  cerrarPaleta();
  // Lo elegido pasa en la página: si hay una ventana abierta se cierra antes, y si tiene cambios sin guardar pregunta
  while (modales.length && !el.encima) if (!(await cerrarModal(modales.at(-1).el))) return;
  // La acción corre después de cerrar, para que el foco vuelva antes a su sitio.
  requestAnimationFrame(() => el.alElegir?.());
}
function abrirPaleta() {
  construirPaleta();
  if (paletaAbierta) return;
  cerrarFlotantes();
  cerrarLateralMovil();
  ocultarPista(true);
  paletaDisparador = doc.activeElement;
  paletaAbierta = true;
  paletaVelo.hidden = false;
  paleta.hidden = false;
  inertizarFuera([paleta, paletaVelo]);
  [paleta, paletaVelo].forEach((x) => x.removeAttribute("inert")); // la ventana que esté abierta la dejó inerte
  const entrada = $(".ob-paleta__entrada", paleta);
  entrada.value = "";
  paletaActivo = 0;
  pintarPaleta();
  enfocar(entrada);
}
function cerrarPaleta() {
  if (!paletaAbierta) return;
  paletaAbierta = false;
  paleta.hidden = true;
  paletaVelo.hidden = true;
  restaurarInerte();
  if (paletaDisparador?.isConnected) enfocar(paletaDisparador);
}
O.paleta = {
  abrir: abrirPaleta,
  cerrar: cerrarPaleta,
  alternar: () => (paletaAbierta ? cerrarPaleta() : abrirPaleta()),
  /**
   * Añade un grupo: { titulo, elementos: [{ id, titulo, subtitulo, icono, iconoHtml, claves, atajo, alElegir }],
   * sinTermino (mostrarlo sin búsqueda), primero (antes de «Ir a»), ultimo (al final aunque coincida
   * mejor), max, verTodos(termino) } o una función (termino) => grupo.
   */
  registrar: (grupo) => paletaGrupos.push(grupo),
  limpiar: () => (paletaGrupos = []),
  /** La misma búsqueda que perdona, para una lista propia: { puntos, html } con las letras encontradas marcadas, o null. */
  buscar(titulo, termino, claves) {
    const c = coincidencia(titulo, normalizar(termino), claves);
    return c && { puntos: c.puntos, html: resaltar(titulo, c.tramos) };
  }
};

/* Atajos globales: Ctrl K (paleta) y Ctrl B (barra lateral), también desde los campos (solo sin React) */
doc.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
  const k = (e.key || "").toLowerCase();
  if (k === "k" && O.config.paleta !== false) {
    e.preventDefault();
    O.paleta.alternar();
  } else if (k === "b" && appRaiz() && !paletaAbierta && !modales.length) {
    e.preventDefault();
    plegarLateral();
  }
});
// solo sin React
doc.addEventListener("click", (e) => {
  if (!e.target.closest?.("[data-ob-paleta-abrir]")) return;
  e.preventDefault();
  abrirPaleta();
});

/* ========================================================================================== */
/* El error de un campo: sale al dejarlo y se va en cuanto se corrige                            */
/* ========================================================================================== */
/*
 * <input class="ob-entrada" type="email" required data-error="Falta la terminación, por ejemplo .com">
 *
 * La regla la pone el HTML (required, type, min, pattern) y data-error dice cómo arreglarlo. Nunca sale mientras
 * la persona escribe, y toma el sitio de la ayuda para que nada se corra. Al enviar, con novalidate en el form:
 *   if (!Obsidiana.campo.revisar(forma)) return;   // lleva el foco al primero que falle
 * Lo que solo sabe tu código: Obsidiana.campo.error(campo, "Ese número ya existe"). Sin texto, se quita.
 */
/** Escribe el motivo debajo del campo, o lo quita. `propio`: lo dice un guion y no la regla del HTML. */
function decirError(campo, texto = "", propio = true) {
  if (propio) campo.setCustomValidity(texto);
  if (texto) campo.setAttribute("aria-invalid", "true");
  else campo.removeAttribute("aria-invalid");
  const caja = campo.closest(".ob-campo");
  let nota = caja && $(".ob-campo__error", caja);
  const dicho = () => (campo.getAttribute("aria-describedby") || "").split(/\s+/).filter((x) => x && x !== nota.id);
  if (texto && caja) {
    if (!nota) {
      nota = crear("p", "ob-campo__error");
      nota.id = uid("error");
      nota.setAttribute("role", "alert");
      nota.setAttribute("data-ob-suya", ""); // la puso el guion: al corregir se va entera
      caja.append(nota);
      campo.setAttribute("aria-describedby", [...dicho(), nota.id].join(" "));
    }
    nota.hidden = false;
    nota.textContent = texto;
  } else if (nota?.hasAttribute("data-ob-suya")) {
    const queda = dicho().join(" ");
    queda ? campo.setAttribute("aria-describedby", queda) : campo.removeAttribute("aria-describedby");
    nota.remove();
  } else if (nota) nota.hidden = true;
  if (campo.matches("select")) O.selector.actualizar(campo);
}
/** `step` no es una regla: es cuánto suman los botones de un número. */
const estaMal = (c) => c.willValidate && ["valueMissing", "typeMismatch", "patternMismatch", "tooLong", "tooShort", "rangeUnderflow", "rangeOverflow", "badInput", "customError"].some((k) => c.validity[k]);
const motivoDe = (c) => (c.validity.customError ? c.validationMessage : c.getAttribute("data-error") || c.validationMessage);
O.estaMal = estaMal; // en React el motivo lo escribe el <Campo>
/** Los que se llenan. El botón que hace de selector no cuenta: responde por su <select>. */
const controlesDe = (forma) => [...forma.elements].filter((c) => c.matches("input, select, textarea"));
// solo sin React
O.campo = {
  error: (cual, texto) => decirError(elemento(cual), texto),
  /** Con un formulario: enseña lo que falta y lleva el foco al primero. Con un campo: enseña o quita el suyo. Dice si todo está bien. */
  revisar(cual) {
    const el = elemento(cual);
    const todos = el.elements ? controlesDe(el) : [el];
    const malos = todos.filter(estaMal);
    todos.forEach((c) => (malos.includes(c) ? decirError(c, motivoDe(c), false) : c.getAttribute("aria-invalid") === "true" && decirError(c, "", false)));
    const [primero] = el.elements ? malos : [];
    const tapado = primero?.closest('[role="tabpanel"][hidden]'); // está en otra pestaña: se pasa a ella
    if (tapado) $(`[aria-controls="${tapado.id}"]`)?.click();
    if (primero) enfocar((primero.matches("select") && $(".ob-selector__disparador", primero.closest(".ob-selector-caja") || primero.parentElement)) || primero);
    return !malos.length;
  }
};
// solo sin React
doc.addEventListener("focusout", (e) => {
  const c = e.target;
  if (c.hasAttribute?.("data-error") && c.value && estaMal(c)) decirError(c, motivoDe(c), false); // vacío no se regaña hasta enviar
});
/** Al corregir. Lo que dijo un guion se quita ya, y se vuelve a mirar al salir o al enviar. */
function siSeCorrige({ target: c }) {
  if (!c.setCustomValidity || c.getAttribute("aria-invalid") !== "true") return;
  c.setCustomValidity("");
  if (!estaMal(c)) decirError(c);
}
// solo sin React
doc.addEventListener("input", siSeCorrige);
// solo sin React
doc.addEventListener("change", (e) => e.target.matches?.("select") && siSeCorrige(e));
// solo sin React
doc.addEventListener("reset", (e) => controlesDe(e.target).forEach((c) => c.getAttribute("aria-invalid") && decirError(c)), true);

/* ========================================================================================== */
/* Controles nativos: casilla, radio, interruptor y deslizador                                   */
/* ========================================================================================== */
const SVG_CASILLA =
  '<svg viewBox="0 0 12 12" aria-hidden="true"><path class="ob-casilla__check" pathLength="1" d="M2.5 6.25 5 8.75l4.5-5.5"/><path class="ob-casilla__guion" d="M3 6h6"/></svg>';
const casilla = (atributos = "") => `<span class="ob-casilla"><input type="checkbox" ${atributos}>${SVG_CASILLA}</span>`;

function iniciarCasilla(inp) {
  if (inp.nextElementSibling?.tagName.toLowerCase() !== "svg") inp.insertAdjacentHTML("afterend", SVG_CASILLA);
  if (inp.hasAttribute("data-indeterminada")) inp.indeterminate = true;
}
function iniciarRadio(inp) {
  if (!inp.nextElementSibling) inp.insertAdjacentHTML("afterend", '<span class="ob-radio__punto"></span>');
}
function iniciarInterruptor(inp) {
  if (!inp.getAttribute("role")) inp.setAttribute("role", "switch");
  if (!inp.nextElementSibling) inp.insertAdjacentHTML("afterend", '<span class="ob-interruptor__pulgar"></span>');
}
function iniciarDeslizador(r) {
  const salida = r.getAttribute("data-salida") ? $(r.getAttribute("data-salida")) : null;
  const pintar = () => {
    const min = Number(r.min || 0);
    const max = Number(r.max || 100);
    r.style.setProperty("--ob-valor", `${((Number(r.value) - min) / (max - min || 1)) * 100}%`);
    const texto = (r.getAttribute("data-prefijo") || "") + formatear(Number(r.value)) + (r.getAttribute("data-sufijo") || "");
    if (salida) salida.textContent = texto;
    if (r.hasAttribute("data-sufijo") || r.hasAttribute("data-prefijo")) r.setAttribute("aria-valuetext", texto);
  };
  r.addEventListener("input", pintar);
  r.__obPintar = pintar;
  pintar();
}

/* ========================================================================================== */
/* Número con pasos: menos y más. Si se dejan pulsados, repiten cada vez más rápido.             */
/* ========================================================================================== */
/* La rueda baja la página. Sin esto, el navegador se la da al número que tenga el foco y cambia una
   cantidad ya escrita sin que nadie lo note. El campo no responde durante ese cuadro y conserva el foco */
doc.addEventListener(
  "wheel",
  (e) => {
    const a = doc.activeElement;
    if (a !== e.target || a.type !== "number" || a.readOnly) return;
    a.readOnly = true;
    requestAnimationFrame(() => (a.readOnly = false));
  },
  { passive: true, capture: true }
);
function iniciarNumero(caja) {
  const inp = $("input", caja);
  if (!inp) return;
  // stepUp() cuenta desde el mínimo: con mínimo 1 y paso 10, de 100 pasaría a 101
  const mover = (cuantos) => {
    const [min, max] = [inp.min === "" ? -Infinity : Number(inp.min), inp.max === "" ? Infinity : Number(inp.max)];
    const v = (Number(inp.value) || 0) + cuantos * (Number(inp.step) || 1);
    inp.value = Number(limitar(v, min, max).toFixed(6)); // sin el polvo de los decimales
  };
  const paso = (texto, etiqueta, signo) => {
    const b = crear("button", "ob-numero__paso", icono(texto, 14));
    b.type = "button";
    b.tabIndex = -1; // con el teclado bastan las flechas dentro del campo
    b.setAttribute("aria-label", etiqueta);
    let reloj = 0;
    const dar = () => {
      mover(signo);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      limites();
    };
    const parar = () => {
      if (!reloj) return;
      clearTimeout(reloj);
      reloj = 0;
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      emitir(caja, "cambio", { valor: inp.value === "" ? null : Number(inp.value) });
    };
    b.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      dar();
      let espera = 420;
      const repetir = () => {
        espera = Math.max(38, espera === 420 ? 120 : espera * 0.86);
        dar();
        reloj = b.disabled ? 0 : setTimeout(repetir, espera);
      };
      reloj = setTimeout(repetir, espera);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => b.addEventListener(t, parar));
    // Un clic sin puntero (lector de pantalla) también cuenta
    b.addEventListener("click", (e) => e.detail === 0 && (dar(), (reloj = 1), parar()));
    return b;
  };
  const menos = paso("menos", "Restar", -1);
  const mas = paso("mas", "Sumar", 1);
  const limites = () => {
    const v = Number(inp.value);
    // Quieto se lee como el resto de la pantalla, 1.793 y no 1793: es una copia encima, y el campo sigue siendo
    // de número. Al enfocarlo queda lo que se escribe
    const escrito = inp.value === "" ? "" : formatear(v, inp.value.split(".")[1]?.length ?? 0);
    if (escrito === inp.value) caja.removeAttribute("data-escrito");
    else caja.setAttribute("data-escrito", escrito);
    menos.disabled = inp.disabled || (inp.min !== "" && inp.value !== "" && v <= Number(inp.min));
    mas.disabled = inp.disabled || (inp.max !== "" && inp.value !== "" && v >= Number(inp.max));
  };
  inp.before(menos);
  inp.after(mas);
  inp.addEventListener("input", limites);
  // Con Mayús, las flechas van de diez en diez
  inp.addEventListener("keydown", (e) => {
    const signo = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!signo || inp.readOnly) return;
    e.preventDefault();
    mover(signo * (e.shiftKey ? 10 : 1));
    ["input", "change"].forEach((t) => inp.dispatchEvent(new Event(t, { bubbles: true })));
    emitir(caja, "cambio", { valor: inp.value === "" ? null : Number(inp.value) });
  });
  // Lo que cambie el programa no avisa con un evento, y aquí se vería una cifra vieja
  const suyo = HTMLInputElement.prototype;
  for (const n of ["value", "valueAsNumber"]) {
    const { get, set } = Object.getOwnPropertyDescriptor(suyo, n);
    Object.defineProperty(inp, n, { configurable: true, get, set(v) { set.call(inp, v); limites(); } });
  }
  for (const n of ["stepUp", "stepDown"]) inp[n] = (cuantos) => (suyo[n].call(inp, cuantos), limites());
  inp.form?.addEventListener("reset", () => setTimeout(limites));
  limites();
}

/* ========================================================================================== */
/* Código de verificación: un solo campo real, dibujado como casillas                             */
/* ========================================================================================== */
function iniciarPin(caja) {
  const inp = $("input", caja);
  if (!inp) return;
  const n = Number(caja.getAttribute("data-ob-pin")) || 6;
  const letras = caja.hasAttribute("data-letras");
  inp.maxLength = n;
  inp.type = "text";
  inp.autocomplete = "one-time-code";
  inp.inputMode = letras ? "text" : "numeric";
  inp.spellcheck = false;
  if (!inp.getAttribute("aria-label")) inp.setAttribute("aria-label", `Código de ${n} ${letras ? "caracteres" : "números"}`);
  const casillas = Array.from({ length: n }, () => {
    const c = crear("span", "ob-codigo-pin__casilla");
    c.setAttribute("aria-hidden", "true");
    caja.appendChild(c);
    return c;
  });
  const pintar = () => {
    const activa = doc.activeElement === inp ? Math.min(inp.value.length, n - 1) : -1;
    casillas.forEach((c, i) => {
      c.textContent = inp.value[i] || "";
      if (i === activa) c.setAttribute("data-activa", "");
      else c.removeAttribute("data-activa");
    });
  };
  inp.addEventListener("input", () => {
    inp.value = inp.value.replace(letras ? /[^\p{L}\d]/gu : /\D/g, "").toUpperCase().slice(0, n);
    caja.removeAttribute("data-estado");
    inp.removeAttribute("aria-invalid");
    pintar();
    if (inp.value.length === n) emitir(caja, "completo", { valor: inp.value });
  });
  // Siempre se escribe al final: el cursor no se queda en medio de las casillas
  const alFinal = () => {
    inp.setSelectionRange(inp.value.length, inp.value.length);
    pintar();
  };
  ["focus", "click", "keyup"].forEach((t) => inp.addEventListener(t, alFinal));
  inp.addEventListener("blur", pintar);
  pintar();
  caja.__obPin = {
    estado(estado) {
      if (!estado) return caja.removeAttribute("data-estado");
      caja.setAttribute("data-estado", estado);
      if (estado !== "error") return;
      inp.setAttribute("aria-invalid", "true");
      if (!reducido()) animar(caja, [0, -5, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 260, easing: "ease-out" });
    }
  };
}
O.pin = { estado: (caja, estado) => elemento(caja)?.__obPin?.estado(estado) };

/* ========================================================================================== */
/* Selector y combobox (a partir de un <select> nativo, simple o múltiple)                      */
/* ========================================================================================== */
function iniciarSelector(sel) {
  const buscar = sel.getAttribute("data-ob-selector") === "buscar";
  const varios = sel.multiple;
  let caja = sel.closest(".ob-selector-caja");
  if (!caja) {
    caja = crear("div", "ob-selector-caja");
    sel.before(caja);
    caja.appendChild(sel);
  }
  const idLista = uid("lista");
  const boton = crear("button", "ob-selector__disparador");
  boton.type = "button";
  boton.setAttribute("role", "combobox");
  boton.setAttribute("aria-haspopup", "listbox");
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", idLista);
  // La etiqueta del <select> pasa al disparador
  if (sel.id) {
    const etiqueta = $(`label[for="${sel.id}"]`);
    boton.id = `${sel.id}-disparador`;
    if (etiqueta) {
      etiqueta.setAttribute("for", boton.id);
      boton.setAttribute("aria-labelledby", asegurarId(etiqueta, "etiqueta"));
    }
  }
  ["aria-label", "aria-describedby"].forEach((a) => sel.getAttribute(a) && boton.setAttribute(a, sel.getAttribute(a)));
  boton.innerHTML =
    '<span class="ob-selector__valor"></span><span class="ob-selector__cuenta" hidden></span>' +
    `<span class="ob-selector__chevron"${buscar ? "" : " data-gira"}>${icono(buscar ? "flechas" : "chevron-abajo", 14)}</span>`;
  caja.appendChild(boton);
  caja.setAttribute("data-ob-listo", "");

  const lista = crear("div", "ob-lista-flotante");
  lista.hidden = true;
  const opcionesCaja = crear("div", "ob-lista-flotante__opciones");
  opcionesCaja.id = idLista;
  opcionesCaja.setAttribute("role", "listbox");
  if (varios) opcionesCaja.setAttribute("aria-multiselectable", "true");
  opcionesCaja.tabIndex = -1;
  let entrada = null;
  if (buscar) {
    const cabeza = crear("div", "ob-lista-flotante__buscar", icono("buscar", 14));
    entrada = crear("input");
    Object.entries({
      type: "text", role: "combobox", "aria-controls": idLista, "aria-expanded": "true", "aria-autocomplete": "list",
      autocomplete: "off", spellcheck: "false", "aria-label": "Buscar", placeholder: sel.getAttribute("data-marcador-busqueda") || "Buscar"
    }).forEach(([k, v]) => entrada.setAttribute(k, v));
    cabeza.appendChild(entrada);
    lista.appendChild(cabeza);
  }
  lista.appendChild(opcionesCaja);
  lista.__obSuelto = true;
  const focoEn = entrada || opcionesCaja;

  let activo = -1;
  let visibles = [];
  // La primera opción sin valor es el marcador: «Seleccionar», «Todos los clientes»…
  const marcador = () => (!varios && sel.options[0]?.value === "" ? sel.options[0].textContent.trim() : "") || sel.getAttribute("data-marcador") || "Seleccionar";
  const datos = () =>
    Array.from(sel.options)
      .filter((o, i) => !(o.value === "" && i === 0))
      .map((o) => ({ o, valor: o.value, texto: o.textContent.trim(), meta: o.getAttribute("data-meta"), inactiva: o.disabled }));
  const elegidas = () => datos().filter((d) => d.o.selected);

  const pintarBoton = () => {
    const el = elegidas();
    $(".ob-selector__valor", boton).textContent = el.length ? el.map((d) => d.texto).join(", ") : marcador();
    boton.toggleAttribute("data-vacio", !el.length);
    const cuenta = $(".ob-selector__cuenta", boton);
    cuenta.hidden = !varios || el.length < 2;
    cuenta.textContent = el.length;
    boton.disabled = sel.disabled;
    if (sel.getAttribute("aria-invalid")) boton.setAttribute("aria-invalid", sel.getAttribute("aria-invalid"));
    else boton.removeAttribute("aria-invalid");
  };
  const pintarLista = () => {
    const termino = entrada ? normalizar(entrada.value) : "";
    visibles = datos().filter((d) => !termino || normalizar(`${d.texto} ${d.meta || ""}`).includes(termino));
    if (!visibles.length) {
      opcionesCaja.innerHTML = `<div class="ob-lista-flotante__vacio">${escapar(sel.getAttribute("data-texto-vacio") || "Sin resultados")}</div>`;
      activo = -1;
      return;
    }
    opcionesCaja.innerHTML = visibles
      .map(
        (d, i) =>
          `<div class="ob-opcion" role="option" id="${idLista}-${i}" data-i="${i}" aria-selected="${d.o.selected}"${d.inactiva ? ' aria-disabled="true"' : ""}>` +
          `<span class="ob-opcion__texto">${escapar(d.texto)}</span>` +
          (d.meta ? `<span class="ob-opcion__meta">${escapar(d.meta)}</span>` : "") +
          `<span class="ob-opcion__marca" aria-hidden="true">${icono("check", 14)}</span></div>`
      )
      .join("");
  };
  const marcar = (i, desplazar) => {
    activo = i;
    $$(".ob-opcion", opcionesCaja).forEach((op) => {
      const es = Number(op.getAttribute("data-i")) === i;
      op.toggleAttribute("data-activo", es);
      if (!es) return;
      focoEn.setAttribute("aria-activedescendant", op.id);
      if (desplazar) op.scrollIntoView({ block: "nearest" });
    });
    if (i < 0) focoEn.removeAttribute("aria-activedescendant");
  };
  const avisar = () => {
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    emitir(sel, "cambio", { valor: varios ? elegidas().map((d) => d.valor) : sel.value });
  };
  const elegir = (i) => {
    const d = visibles[i];
    if (!d || d.inactiva) return;
    if (varios) {
      d.o.selected = !d.o.selected;
      $(`[data-i="${i}"]`, opcionesCaja).setAttribute("aria-selected", d.o.selected);
      avisar();
      return;
    }
    // En el combobox, elegir la que ya estaba la deja sin valor (si hay marcador)
    const nuevo = buscar && d.o.selected && sel.options[0]?.value === "" ? "" : d.valor;
    if (sel.value !== nuevo) {
      sel.value = nuevo;
      avisar();
    }
    pintarBoton();
    cerrarFlotante(lista, true);
  };
  const abrir = () => {
    if (sel.disabled) return;
    cerrarFlotantes();
    if (entrada) entrada.value = "";
    pintarLista();
    if (buscar) lista.style.width = `${Math.max(240, boton.offsetWidth)}px`;
    abrirFlotante(lista, boton, { alinear: "start", anchoAncla: true });
    marcar(Math.max(0, visibles.findIndex((d) => d.o.selected)), true);
    enfocar(focoEn);
  };
  boton.addEventListener("click", () => (flotanteAbierto(lista) ? cerrarFlotante(lista, false) : abrir()));
  let letras = "";
  let letrasFin = 0;
  boton.addEventListener("keydown", (e) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      abrir();
    } else if (!varios && e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      // Como en un <select>: escribir elige sin abrir
      clearTimeout(letrasFin);
      letras += normalizar(e.key);
      letrasFin = setTimeout(() => (letras = ""), 600);
      const d = datos().find((x) => !x.inactiva && normalizar(x.texto).startsWith(letras));
      if (d && !d.o.selected) {
        sel.value = d.valor;
        avisar();
      }
    }
  });
  lista.addEventListener("keydown", (e) => {
    const n = visibles.length;
    const libre = !entrada;
    let destino = null;
    if (e.key === "ArrowDown" && n) destino = (activo + 1) % n;
    else if (e.key === "ArrowUp" && n) destino = (activo - 1 + n) % n;
    else if (e.key === "Home" && n && libre) destino = 0;
    else if (e.key === "End" && n && libre) destino = n - 1;
    else if (e.key === "Enter" || (e.key === " " && libre)) {
      e.preventDefault();
      if (activo >= 0) elegir(activo);
      return;
    } else if (e.key === "Tab") return cerrarFlotante(lista, true);
    else if (libre && e.key.length === 1 && /\S/.test(e.key)) {
      clearTimeout(letrasFin);
      letras += normalizar(e.key);
      letrasFin = setTimeout(() => (letras = ""), 600);
      const i = visibles.findIndex((d) => normalizar(d.texto).startsWith(letras));
      if (i >= 0) destino = i;
    }
    if (destino == null) return;
    e.preventDefault();
    marcar(destino, true);
  });
  entrada?.addEventListener("input", () => {
    pintarLista();
    marcar(visibles.length ? 0 : -1, true);
  });
  const indiceDe = (e) => Number(e.target.closest(".ob-opcion")?.getAttribute("data-i") ?? -1);
  opcionesCaja.addEventListener("pointermove", (e) => indiceDe(e) >= 0 && indiceDe(e) !== activo && marcar(indiceDe(e), false));
  opcionesCaja.addEventListener("click", (e) => indiceDe(e) >= 0 && elegir(indiceDe(e)));
  sel.addEventListener("change", pintarBoton);
  pintarBoton();
  sel.__obActualizar = pintarBoton;
}
O.selector = { actualizar: (sel) => elemento(sel)?.__obActualizar?.() };

/**
 * Una lista para elegir, colgada de lo que sea. La usa la tabla al editar una celda.
 * opciones: [{ texto, html?, … }] · alElegir(opcion) · alSalir(tecla) corre siempre, se haya elegido o no.
 */
function elegirDeLista(ancla, { opciones, elegida, nombre, alElegir, alSalir }) {
  cerrarFlotantes();
  const lista = crear("div", "ob-lista-flotante");
  const caja = crear("div", "ob-lista-flotante__opciones");
  caja.id = uid("lista");
  caja.tabIndex = -1;
  caja.setAttribute("role", "listbox");
  caja.setAttribute("aria-label", nombre);
  caja.innerHTML = opciones
    .map(
      (o, i) =>
        `<div class="ob-opcion" role="option" id="${caja.id}-${i}" data-i="${i}" aria-selected="${o.texto === elegida}">` +
        `<span class="ob-opcion__texto">${o.html || escapar(o.texto)}</span><span class="ob-opcion__marca" aria-hidden="true">${icono("check", 14)}</span></div>`
    )
    .join("");
  lista.appendChild(caja);
  let activo = -1;
  let letras = "";
  let letrasFin = 0;
  let tecla = null;
  const marcar = (i) => {
    activo = i;
    $$(".ob-opcion", caja).forEach((op, k) => op.toggleAttribute("data-activo", k === i));
    caja.setAttribute("aria-activedescendant", `${caja.id}-${i}`);
    caja.children[i]?.scrollIntoView({ block: "nearest" });
  };
  const elegir = (i) => {
    if (!opciones[i]) return;
    alElegir(opciones[i]);
    cerrarFlotante(lista, true);
  };
  caja.addEventListener("keydown", (e) => {
    const n = opciones.length;
    let destino = { ArrowDown: (activo + 1) % n, ArrowUp: (activo - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      return elegir(activo);
    }
    if (e.key === "Tab") {
      e.preventDefault();
      tecla = e.shiftKey ? "atras" : "adelante";
      return elegir(activo);
    }
    if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      clearTimeout(letrasFin);
      letras += normalizar(e.key);
      letrasFin = setTimeout(() => (letras = ""), 600);
      const i = opciones.findIndex((o) => normalizar(o.texto).startsWith(letras));
      if (i >= 0) destino = i;
    }
    if (destino == null) return;
    e.preventDefault();
    marcar(destino);
  });
  const indiceDe = (e) => Number(e.target.closest(".ob-opcion")?.getAttribute("data-i") ?? -1);
  caja.addEventListener("pointermove", (e) => indiceDe(e) >= 0 && indiceDe(e) !== activo && marcar(indiceDe(e)));
  caja.addEventListener("click", (e) => elegir(indiceDe(e)));
  abrirFlotante(lista, ancla, {
    alinear: "start",
    anchoAncla: true,
    expandir: false,
    alCerrar() {
      setTimeout(() => lista.remove(), tiempo("--t-salida", 140) + 60);
      // Después de devolver el foco a la celda
      setTimeout(() => alSalir?.(tecla));
    }
  });
  marcar(Math.max(0, opciones.findIndex((o) => o.texto === elegida)));
  enfocar(caja);
}

/* ========================================================================================== */
/* Entrada de etiquetas                                                                          */
/* ========================================================================================== */
function iniciarEtiquetas(caja) {
  const entrada = $(".ob-etiquetas__entrada", caja);
  if (!entrada) return;
  const marcador = entrada.placeholder;
  const sugerencias = (caja.getAttribute("data-sugerencias") || "").split(",").map((s) => s.trim()).filter(Boolean);
  entrada.setAttribute("autocomplete", "off");
  const lista = crear("div", "ob-lista-flotante");
  lista.hidden = true;
  lista.id = uid("sugerencias");
  lista.setAttribute("role", "listbox");
  lista.setAttribute("aria-label", "Sugerencias");
  lista.__obSuelto = true;
  entrada.setAttribute("role", "combobox");
  entrada.setAttribute("aria-controls", lista.id);
  entrada.setAttribute("aria-expanded", "false");
  let visibles = [];
  let activo = -1;

  const fichas = () => $$(".ob-ficha", caja);
  const valorDe = (f) => f.getAttribute("data-valor") || f.firstChild.textContent.trim();
  const valores = () => fichas().map(valorDe);
  const avisar = () => {
    entrada.placeholder = fichas().length ? "" : marcador;
    emitir(caja, "cambio", { valores: valores() });
  };
  const preparar = (f) => {
    f.tabIndex = -1;
    f.setAttribute("data-valor", valorDe(f));
    $(".ob-ficha__cerrar", f)?.setAttribute("tabindex", "-1");
  };
  const quitar = (f, foco) => {
    const vecino = f.nextElementSibling?.matches(".ob-ficha") ? f.nextElementSibling : f.previousElementSibling;
    f.remove();
    anunciar(`Quitada ${valorDe(f)}`);
    avisar();
    enfocar(foco && vecino?.matches?.(".ob-ficha") ? vecino : entrada);
  };
  const agregar = (texto) => {
    const v = texto.trim().replace(/\s+/g, " ");
    if (!v) return;
    const igual = fichas().find((f) => normalizar(valorDe(f)) === normalizar(v));
    if (igual) {
      igual.setAttribute("data-repetida", "");
      setTimeout(() => igual.removeAttribute("data-repetida"), 640);
      anunciar(`${v} ya está`);
      return;
    }
    const f = crear("span", "ob-ficha");
    f.append(doc.createTextNode(v));
    f.insertAdjacentHTML("beforeend", `<button type="button" class="ob-ficha__cerrar" aria-label="Quitar ${escapar(v)}">${icono("cerrar", 12)}</button>`);
    f.setAttribute("data-estado", "entrando");
    preparar(f);
    entrada.before(f);
    avisar();
  };
  const pintar = () => {
    const t = normalizar(entrada.value);
    const puestas = valores().map(normalizar);
    visibles = sugerencias.filter((s) => !puestas.includes(normalizar(s)) && normalizar(s).includes(t)).slice(0, 8).map((s) => ({ texto: s }));
    if (t && !sugerencias.some((s) => normalizar(s) === t) && !puestas.includes(t)) visibles.push({ texto: entrada.value.trim(), crear: true });
    if (!visibles.length || (!t && doc.activeElement !== entrada)) return cerrarFlotante(lista, false);
    activo = t ? 0 : -1;
    lista.innerHTML = `<div class="ob-lista-flotante__opciones">${visibles
      .map((s, i) => `<div class="ob-opcion${s.crear ? " ob-opcion--crear" : ""}" role="option" id="${lista.id}-${i}" data-i="${i}" aria-selected="false"><span class="ob-opcion__texto">${s.crear ? `Crear «${escapar(s.texto)}»` : escapar(s.texto)}</span></div>`)
      .join("")}</div>`;
    if (flotanteAbierto(lista)) recolocarFlotantes();
    else {
      cerrarFlotantes();
      abrirFlotante(lista, caja, { anchoAncla: true, expandir: false, alCerrar: () => entrada.setAttribute("aria-expanded", "false") });
      entrada.setAttribute("aria-expanded", "true");
    }
    marcar(activo);
  };
  const marcar = (i) => {
    activo = i;
    $$(".ob-opcion", lista).forEach((o, k) => o.toggleAttribute("data-activo", k === i));
    if (i >= 0) entrada.setAttribute("aria-activedescendant", `${lista.id}-${i}`);
    else entrada.removeAttribute("aria-activedescendant");
  };
  const confirmar = (texto) => {
    entrada.value = "";
    texto.split(/[,;\n]/).forEach(agregar);
    pintar();
  };

  fichas().forEach(preparar);
  entrada.placeholder = fichas().length ? "" : marcador;
  entrada.addEventListener("input", () => (/[,;]/.test(entrada.value) ? confirmar(entrada.value) : pintar()));
  entrada.addEventListener("focus", pintar);
  entrada.addEventListener("blur", () => setTimeout(() => doc.activeElement !== entrada && cerrarFlotante(lista, false), 120));
  entrada.addEventListener("paste", (e) => {
    const t = e.clipboardData?.getData("text") || "";
    if (!/[,;\n]/.test(t)) return;
    e.preventDefault();
    confirmar(entrada.value + t);
  });
  entrada.addEventListener("keydown", (e) => {
    const n = visibles.length;
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n) {
      e.preventDefault();
      if (!flotanteAbierto(lista)) return pintar();
      marcar(e.key === "ArrowDown" ? (activo + 1) % n : (activo - 1 + n) % n);
    } else if (e.key === "Enter" || (e.key === "Tab" && entrada.value.trim())) {
      const texto = flotanteAbierto(lista) && activo >= 0 ? visibles[activo].texto : entrada.value;
      if (!texto.trim()) return;
      e.preventDefault();
      confirmar(texto);
    } else if (e.key === "Backspace" && !entrada.value && fichas().length) quitar(fichas().at(-1), false);
    else if (e.key === "ArrowLeft" && entrada.selectionStart === 0 && fichas().length) {
      e.preventDefault();
      cerrarFlotante(lista, false);
      enfocar(fichas().at(-1));
    }
  });
  caja.addEventListener("keydown", (e) => {
    const f = e.target.closest?.(".ob-ficha");
    if (!f) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      quitar(f, true);
    } else if (e.key === "ArrowLeft") enfocar(f.previousElementSibling?.matches(".ob-ficha") ? f.previousElementSibling : f);
    else if (e.key === "ArrowRight") enfocar(f.nextElementSibling);
  });
  caja.addEventListener("click", (e) => {
    const cerrar = e.target.closest(".ob-ficha__cerrar");
    if (cerrar) quitar(cerrar.closest(".ob-ficha"), false);
    else if (!e.target.closest(".ob-ficha")) enfocar(entrada);
  });
  lista.addEventListener("pointerdown", (e) => e.preventDefault());
  lista.addEventListener("click", (e) => {
    const o = e.target.closest(".ob-opcion");
    if (o) confirmar(visibles[Number(o.getAttribute("data-i"))].texto);
  });
}

/* ========================================================================================== */
/* Fechas: campo, calendario y rango                                                             */
/* ========================================================================================== */
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["lu", "ma", "mi", "ju", "vi", "sá", "do"];
const mesCorto = (m) => MESES[m - 1].slice(0, 3);
const dos = (n) => String(n).padStart(2, "0");
const diaISO = (d) => `${d.a}-${dos(d.m)}-${dos(d.d)}`;
const diaVista = (d) => `${dos(d.d)}/${dos(d.m)}/${d.a}`;
const diasMes = (a, m) => new Date(a, m, 0).getDate();
const diaValido = (d) => d && d.a >= 1900 && d.a <= 2200 && d.m >= 1 && d.m <= 12 && d.d >= 1 && d.d <= diasMes(d.a, d.m);
const deDate = (f) => ({ a: f.getFullYear(), m: f.getMonth() + 1, d: f.getDate() });
/** El día de hoy: el del equipo, o el que diga la aplicación (Obsidiana.config.hoy = "2026-12-22"). */
const hoy = () => deISO(O.config.hoy) || deDate(new Date());
const sumarDias = (d, n) => deDate(new Date(d.a, d.m - 1, d.d + n));
const diaSemana = (d) => (new Date(d.a, d.m - 1, d.d).getDay() + 6) % 7; // lunes = 0
const igualDia = (x, y) => !!x && !!y && diaISO(x) === diaISO(y);
const diasEntre = (x, y) => Math.round((Date.UTC(y.a, y.m - 1, y.d) - Date.UTC(x.a, x.m - 1, x.d)) / 864e5);
function sumarMeses(d, n) {
  const { a, m } = deDate(new Date(d.a, d.m - 1 + n, 1));
  return { a, m, d: Math.min(d.d, diasMes(a, m)) };
}
function deISO(t) {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || "");
  return r ? { a: +r[1], m: +r[2], d: +r[3] } : null;
}
/** Lee dd/mm/aaaa, d/m/aa, d/m, aaaa-mm-dd, «14 nov», «14 de noviembre de 2026», «hoy», «ayer» y «mañana». */
function leerFecha(texto) {
  const t = normalizar(texto);
  const sale = (d) => (diaValido(d) ? diaISO(d) : null);
  const relativo = { ayer: -1, hoy: 0, manana: 1 }[t];
  if (relativo != null) return diaISO(sumarDias(hoy(), relativo));
  if (deISO(t)) return sale(deISO(t));
  const anio = (a) => (a == null ? hoy().a : +a < 100 ? +a + 2000 : +a);
  let r = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2}|\d{4}))?$/.exec(t);
  if (r) return sale({ a: anio(r[3]), m: +r[2], d: +r[1] });
  r = /^(\d{1,2})(?: de)? ([a-z]{3,})\.?(?: (?:de |del )?(\d{2}|\d{4}))?$/.exec(t);
  const m = r ? MESES.findIndex((x) => x.startsWith(r[2])) + 1 : 0;
  return m ? sale({ a: anio(r[3]), m, d: +r[1] }) : null;
}
/** Por qué no sirve lo escrito, dicho para arreglarlo. `f` es la fecha que se entendió, si se entendió. */
function motivoFecha(texto, f, { min, max }) {
  if (f) return min && f < min ? `Tiene que ser desde el ${diaVista(deISO(min))}` : `Tiene que ser hasta el ${diaVista(deISO(max))}`;
  const [, d, m, a] = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?$/.exec(texto) || [];
  const tope = m >= 1 && m <= 12 && diasMes(+a || hoy().a, +m);
  if (tope && +d > tope) return `${MESES[m - 1][0].toUpperCase()}${MESES[m - 1].slice(1)} llega hasta el ${tope}`;
  return `No se entiende. Escríbela así: ${diaVista(hoy())}`;
}
/** «1 – 14 nov 2026», «28 oct – 14 nov 2026» o las dos fechas completas si cambia el año. */
function textoRango(x, y) {
  const fin = `${y.d} ${mesCorto(y.m)} ${y.a}`;
  if (igualDia(x, y)) return fin;
  if (x.a !== y.a) return `${x.d} ${mesCorto(x.m)} ${x.a} – ${fin}`;
  return x.m === y.m ? `${x.d} – ${fin}` : `${x.d} ${mesCorto(x.m)} – ${fin}`;
}
O.fecha = { leer: leerFecha, rango: (a, b) => textoRango(deISO(a), deISO(b)), motivo: (texto, limites) => motivoFecha(texto, leerFecha(texto), limites) };

/** Rejilla de un mes. `marcar(dia)` devuelve los atributos de cada día. */
function htmlCalendario(enfocado, limites, marcar, pie) {
  const inicio = sumarDias({ ...enfocado, d: 1 }, -diaSemana({ ...enfocado, d: 1 }));
  const nombre = MESES[enfocado.m - 1];
  const h = hoy();
  let dias = "";
  for (let i = 0; i < 42; i++) {
    const c = sumarDias(inicio, i);
    const iso = diaISO(c);
    const fuera = (limites.min && iso < limites.min) || (limites.max && iso > limites.max);
    dias +=
      `<button type="button" class="ob-calendario__dia" data-dia="${iso}" tabindex="${igualDia(enfocado, c) ? 0 : -1}" aria-label="${c.d} de ${MESES[c.m - 1]} de ${c.a}"` +
      `${c.m !== enfocado.m ? " data-fuera" : ""}${igualDia(h, c) ? ' data-hoy aria-current="date"' : ""}${fuera ? " disabled" : ""} ${marcar(c, iso)}>${c.d}</button>`;
  }
  return (
    '<div class="ob-calendario"><div class="ob-calendario__cabeza">' +
    `<span class="ob-calendario__mes" aria-live="polite">${nombre[0].toUpperCase()}${nombre.slice(1)} ${enfocado.a}</span><div class="ob-calendario__navegar">` +
    `<button type="button" class="ob-boton ob-boton--icono ob-boton--sm" data-mes="-1" aria-label="Mes anterior">${icono("chevron-izquierda", 16)}</button>` +
    `<button type="button" class="ob-boton ob-boton--icono ob-boton--sm" data-mes="1" aria-label="Mes siguiente">${icono("chevron-derecha", 16)}</button>` +
    `</div></div><div class="ob-calendario__rejilla">${DIAS.map((d) => `<span class="ob-calendario__dia-semana" aria-hidden="true">${d}</span>`).join("")}${dias}</div>` +
    `<div class="ob-calendario__pie">${pie}</div></div>`
  );
}
/** A qué día lleva cada tecla dentro del calendario. */
function diaPorTecla(e, d) {
  const s = diaSemana(d);
  const tabla = {
    ArrowLeft: () => sumarDias(d, -1), ArrowRight: () => sumarDias(d, 1), ArrowUp: () => sumarDias(d, -7), ArrowDown: () => sumarDias(d, 7),
    PageUp: () => sumarMeses(d, e.shiftKey ? -12 : -1), PageDown: () => sumarMeses(d, e.shiftKey ? 12 : 1), Home: () => sumarDias(d, -s), End: () => sumarDias(d, 6 - s)
  };
  return tabla[e.key]?.() || null;
}
function periodosListos() {
  const h = hoy();
  const mes = { ...h, d: 1 };
  const anterior = sumarMeses(mes, -1);
  return [
    ["Hoy", h, h],
    ["Ayer", sumarDias(h, -1), sumarDias(h, -1)],
    ["Últimos 7 días", sumarDias(h, -6), h],
    ["Últimos 30 días", sumarDias(h, -29), h],
    ["Este mes", mes, { ...h, d: diasMes(h.a, h.m) }],
    ["Mes pasado", anterior, { ...anterior, d: diasMes(anterior.a, anterior.m) }],
    ["Este año", { a: h.a, m: 1, d: 1 }, { a: h.a, m: 12, d: 31 }]
  ];
}

/** Con data-en-linea el calendario queda a la vista, sin campo ni botón. */
function iniciarFecha(caja) {
  const enLinea = caja.hasAttribute("data-en-linea");
  const entrada = $("input", caja) || (enLinea ? crear("input") : null);
  if (!entrada) return;
  const rango = caja.getAttribute("data-ob-fecha") === "rango";
  const limites = { min: caja.getAttribute("data-min"), max: caja.getAttribute("data-max") };
  entrada.setAttribute("autocomplete", "off");
  if (rango) entrada.readOnly = true;
  if (!entrada.placeholder) entrada.placeholder = rango ? "Elegir periodo" : "dd/mm/aaaa";
  const ocultos = {};
  const nombre = caja.getAttribute("data-nombre");
  (nombre ? (rango ? ["desde", "hasta"] : [""]) : []).forEach((k) => {
    const o = crear("input");
    o.type = "hidden";
    o.name = nombre + (k && `-${k}`);
    caja.appendChild((ocultos[k] = o));
  });
  const boton = crear("button", "ob-boton ob-boton--icono ob-boton--sm ob-fecha__boton", icono("calendario", 16));
  boton.type = "button";
  boton.setAttribute("aria-label", "Abrir calendario");
  if (rango) boton.tabIndex = -1;
  if (!enLinea) caja.appendChild(boton);
  const flot = crear("div", `ob-calendario-flotante${rango ? " ob-calendario-flotante--rango" : ""}`);
  flot.hidden = !enLinea;
  flot.toggleAttribute("data-estatico", enLinea);
  flot.setAttribute("role", enLinea ? "group" : "dialog");
  flot.setAttribute("aria-label", caja.getAttribute("aria-label") || (rango ? "Elegir periodo" : "Elegir fecha"));
  if (enLinea) caja.appendChild(flot);
  else flot.__obSuelto = true;

  let enfocado = null;
  let inicio = null; // rango a medio elegir
  let sobre = null;
  const elegido = () => deISO(caja.getAttribute("data-valor"));
  const desde = () => deISO(caja.getAttribute("data-desde"));
  const hasta = () => deISO(caja.getAttribute("data-hasta"));
  const poner = (atributo, iso) => (iso ? caja.setAttribute(atributo, iso) : caja.removeAttribute(atributo));

  const fijar = (iso, avisar) => {
    const antes = caja.getAttribute("data-valor");
    poner("data-valor", iso);
    if (ocultos[""]) ocultos[""].value = iso || "";
    entrada.value = iso ? diaVista(deISO(iso)) : "";
    if (entrada.getAttribute("aria-invalid")) decirError(entrada);
    if (avisar && antes !== (iso || null)) emitir(caja, "cambio", { valor: iso || null });
  };
  const fijarRango = (x, y, avisar) => {
    if (x && y && diaISO(y) < diaISO(x)) [x, y] = [y, x];
    poner("data-desde", x && diaISO(x));
    poner("data-hasta", y && diaISO(y));
    if (nombre) {
      ocultos.desde.value = x ? diaISO(x) : "";
      ocultos.hasta.value = y ? diaISO(y) : "";
    }
    entrada.value = x && y ? textoRango(x, y) : "";
    if (avisar) emitir(caja, "cambio", { desde: x && diaISO(x), hasta: y && diaISO(y) });
  };
  if (rango) fijarRango(desde(), hasta(), false);
  else fijar(caja.getAttribute("data-valor") || leerFecha(entrada.value), false);

  const atributosDia = (c, iso) => {
    if (!rango) return `aria-pressed="${igualDia(elegido(), c)}"`;
    let x = inicio || desde();
    let y = inicio ? sobre || inicio : hasta();
    if (!x || !y) return "";
    if (diaISO(y) < diaISO(x)) [x, y] = [y, x];
    const a = diaISO(x);
    const b = diaISO(y);
    return `${iso === a ? "data-inicio " : ""}${iso === b ? "data-fin " : ""}${iso > a && iso < b ? "data-en-rango" : ""}`;
  };
  const pie = () => {
    if (!rango) return `<button type="button" class="ob-calendario__hoy" data-hoy-boton>Hoy</button>${elegido() ? '<button type="button" class="ob-calendario__hoy" data-borrar>Borrar</button>' : ""}`;
    const x = inicio || desde();
    const y = inicio ? null : hasta();
    const dias = x && y ? diasEntre(x, y) + 1 : 0;
    const resumen = dias ? `${dias} ${dias === 1 ? "día" : "días"}` : inicio ? "Elige el último día" : "Elige el primer día";
    return `<span class="ob-calendario__resumen" aria-live="polite">${resumen}</span>${dias ? '<button type="button" class="ob-calendario__hoy" data-borrar>Borrar</button>' : ""}`;
  };
  const pintar = (conFoco) => {
    let html = htmlCalendario(enfocado, limites, atributosDia, pie());
    if (rango) {
      const x = desde();
      const y = hasta();
      html =
        `<div class="ob-calendario__periodos" role="group" aria-label="Periodos">${periodosListos()
          .map(([n, a, b], i) => `<button type="button" class="ob-calendario__periodo" data-periodo="${i}" aria-pressed="${!inicio && igualDia(a, x) && igualDia(b, y)}">${n}</button>`)
          .join("")}</div>` + html;
    }
    flot.innerHTML = html;
    if (conFoco) enfocar($(`[data-dia="${diaISO(enfocado)}"]`, flot));
  };
  /** Solo cambia las marcas del rango: la rejilla no se vuelve a crear mientras pasa el cursor. */
  const repintarRango = () =>
    $$(".ob-calendario__dia", flot).forEach((b) => {
      const marcas = atributosDia(deISO(b.getAttribute("data-dia")), b.getAttribute("data-dia"));
      ["data-inicio", "data-fin", "data-en-rango"].forEach((m) => b.toggleAttribute(m, marcas.includes(m)));
    });
  const abrir = () => {
    if (entrada.disabled) return;
    cerrarFlotantes();
    if (!rango) {
      const f = leerFecha(entrada.value);
      if (f) fijar(f, true);
    }
    inicio = sobre = null;
    enfocado = (rango ? hasta() : elegido()) || hoy();
    pintar(false);
    abrirFlotante(flot, caja, { alinear: "start", expandir: false, volverA: entrada, alCerrar: () => (rango ? entrada : boton).setAttribute("aria-expanded", "false") });
    (rango ? entrada : boton).setAttribute("aria-expanded", "true");
    enfocar($(`[data-dia="${diaISO(enfocado)}"]`, flot));
  };
  const alternar = () => (flotanteAbierto(flot) ? cerrarFlotante(flot, false) : abrir());
  /** Después de elegir: el flotante se recoge; el que está a la vista solo se repinta. */
  const recoger = () => (enLinea ? pintar(true) : cerrarFlotante(flot, true));
  if (enLinea) {
    enfocado = (rango ? hasta() : elegido()) || hoy();
    pintar(false);
  }

  const confirmarTexto = () => {
    const t = entrada.value.trim();
    const f = t ? leerFecha(t) : null;
    const dentro = f && !(limites.min && f < limites.min) && !(limites.max && f > limites.max);
    if (!t || dentro) fijar(f, true);
    else decirError(entrada, motivoFecha(t, f, limites));
  };
  boton.addEventListener("click", alternar);
  if (rango) entrada.addEventListener("click", alternar);
  else entrada.addEventListener("blur", () => !flotanteAbierto(flot) && confirmarTexto());
  entrada.addEventListener("keydown", (e) => {
    if (rango ? ["Enter", " ", "ArrowDown"].includes(e.key) : e.key === "ArrowDown" && e.altKey) {
      e.preventDefault();
      abrir();
    } else if (!rango && e.key === "Enter") confirmarTexto();
  });
  const elegirDia = (iso) => {
    const d = deISO(iso);
    if (!rango) {
      enfocado = d;
      fijar(iso, true);
      return recoger();
    }
    if (!inicio) {
      inicio = sobre = enfocado = d;
      return pintar(true);
    }
    const x = inicio;
    inicio = null;
    enfocado = d;
    fijarRango(x, d, true);
    pintar(true);
    // Un instante para ver el tramo pintado antes de recogerse
    if (!enLinea) setTimeout(() => !inicio && recoger(), reducido() ? 0 : 240);
  };
  flot.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-mes")) {
      // Solo cambian el nombre, los días y el pie: los botones siguen siendo los mismos y no pierden ni foco ni cara
      const lado = Number(b.getAttribute("data-mes"));
      enfocado = sumarMeses(enfocado, lado);
      const nuevo = crear("div", "", htmlCalendario(enfocado, limites, atributosDia, pie()));
      $(".ob-calendario__mes", flot).textContent = $(".ob-calendario__mes", nuevo).textContent;
      [".ob-calendario__rejilla", ".ob-calendario__pie"].forEach((parte) => $(parte, flot).replaceWith($(parte, nuevo)));
      if (!reducido()) animar($(".ob-calendario__rejilla", flot), [{ opacity: 0, translate: `${lado * 12}px 0` }, { opacity: 1, translate: "0 0" }], { duration: tiempo("--t-menu", 180), easing: curva("--curva") });
    } else if (b.hasAttribute("data-periodo")) {
      const [, x, y] = periodosListos()[Number(b.getAttribute("data-periodo"))];
      inicio = null;
      enfocado = y;
      fijarRango(x, y, true);
      recoger();
    } else if (b.hasAttribute("data-borrar")) {
      if (rango) fijarRango(null, null, true);
      else fijar(null, true);
      recoger();
    } else if (b.hasAttribute("data-hoy-boton")) elegirDia(diaISO(hoy()));
    else if (b.hasAttribute("data-dia")) elegirDia(b.getAttribute("data-dia"));
  });
  flot.addEventListener("pointerover", (e) => {
    const iso = inicio && e.target.closest("[data-dia]")?.getAttribute("data-dia");
    if (!iso || (sobre && diaISO(sobre) === iso)) return;
    sobre = deISO(iso);
    repintarRango();
  });
  flot.addEventListener("keydown", (e) => {
    if (!e.target.classList.contains("ob-calendario__dia")) return;
    const nuevo = diaPorTecla(e, enfocado);
    if (!nuevo) return;
    e.preventDefault();
    enfocado = nuevo;
    if (inicio) sobre = nuevo;
    pintar(true);
  });
  caja.__obFijar = (...valores) => {
    if (rango) fijarRango(...valores.map(deISO), true);
    else fijar(valores[0], true);
    if (!enLinea) return;
    enfocado = deISO(valores.at(-1)) || enfocado;
    pintar(false);
  };
}
O.fecha.fijar = (caja, ...valores) => elemento(caja)?.__obFijar?.(...valores);

/* ========================================================================================== */
/* Carga de archivo                                                                              */
/* ========================================================================================== */
const peso = (b) => (b < 1024 ? `${formatear(b, 0)} B` : b < 1048576 ? `${formatear(b / 1024, 0)} KB` : `${formatear(b / 1048576, 1)} MB`);

function iniciarArchivo(zona) {
  const input = $('input[type="file"]', zona);
  if (!input) return;
  let lista = zona.getAttribute("data-lista") ? $(zona.getAttribute("data-lista")) : zona.nextElementSibling;
  if (!lista?.classList.contains("ob-archivo__lista")) lista = null;
  let archivos = [];
  const guardar = (nuevos) => {
    archivos = nuevos;
    try {
      const dt = new DataTransfer();
      archivos.forEach((f) => dt.items.add(f));
      input.files = dt.files;
    } catch {
      /* el navegador no deja escribir la lista: se conserva la nuestra */
    }
    pintar();
    emitir(zona, "archivos", { archivos: archivos.slice() });
  };
  // Al soltar, el navegador no mira accept: se mira aquí. data-tope="20" es el peso máximo, en MB
  const tipos = (input.accept || "").toLowerCase().split(",").map((t) => t.trim()).filter(Boolean);
  const tope = Number(zona.getAttribute("data-tope")) || Infinity;
  const sirve = (f) => !tipos.length || tipos.some((t) => (t[0] === "." ? f.name.toLowerCase().endsWith(t) : t.endsWith("/*") ? f.type.startsWith(t.slice(0, -1)) : f.type === t));
  const porque = (f) => (!sirve(f) ? `Aquí entran ${tipos.join(" y ")}` : f.size > tope * 1048576 ? `Pesa ${peso(f.size)} y el tope es de ${tope} MB` : "");
  /** Con `multiple`, soltar más archivos los suma; uno repetido no entra dos veces. */
  const sumar = (llegan) => {
    const todos = Array.from(llegan);
    const nuevos = todos.filter((f) => !porque(f));
    const fuera = todos.filter(porque);
    if (fuera.length) O.aviso({ titulo: fuera.length === 1 ? `${fuera[0].name} no entró` : `${fuera.length} archivos no entraron`, descripcion: porque(fuera[0]), tono: "error" });
    if (!nuevos.length) return guardar(archivos);
    if (!input.multiple) return guardar(nuevos.slice(0, 1));
    const clave = (f) => `${f.name}·${f.size}`;
    const ya = new Set(archivos.map(clave));
    guardar([...archivos, ...nuevos.filter((f) => !ya.has(clave(f)))]);
  };
  const pintar = () => {
    if (!lista) return;
    lista.innerHTML = "";
    archivos.forEach((f, i) => {
      const li = crear(
        "li",
        "ob-archivo__elemento",
        `${icono("documento", 16)}<span class="ob-archivo__nombre">${escapar(f.name)}</span><span class="ob-archivo__peso">${peso(f.size)}</span>` +
          `<button type="button" class="ob-boton ob-boton--icono ob-boton--xs" aria-label="Quitar ${escapar(f.name)}">${icono("cerrar", 14)}</button>`
      );
      li.style.setProperty("--ob-i", i);
      $("button", li).addEventListener("click", () => {
        guardar(archivos.filter((g) => g !== f));
        enfocar(input);
      });
      lista.appendChild(li);
    });
  };
  let dentro = 0;
  const salir = () => {
    dentro = 0;
    zona.removeAttribute("data-estado");
  };
  zona.addEventListener("dragenter", (e) => {
    e.preventDefault();
    dentro += 1;
    zona.setAttribute("data-estado", "arrastrando");
  });
  zona.addEventListener("dragover", (e) => e.preventDefault());
  zona.addEventListener("dragleave", () => --dentro <= 0 && salir());
  zona.addEventListener("drop", (e) => {
    e.preventDefault();
    salir();
    if (e.dataTransfer?.files?.length) sumar(e.dataTransfer.files);
  });
  input.addEventListener("change", () => input.files.length && sumar(input.files));
}

/* ========================================================================================== */
/* Acordeón                                                                                      */
/* ========================================================================================== */
function iniciarAcordeon(ac) {
  const uno = ac.getAttribute("data-ob-acordeon") === "uno";
  const disparadores = () => $$(".ob-acordeon__disparador", ac);
  const poner = (d, abierto) => {
    d.setAttribute("aria-expanded", abierto ? "true" : "false");
    const panel = doc.getElementById(d.getAttribute("aria-controls"));
    if (!panel) return;
    panel.setAttribute("aria-labelledby", asegurarId(d, "acordeon"));
    panel.toggleAttribute("inert", !abierto);
  };
  disparadores().forEach((d) => {
    if (!$(".ob-acordeon__chevron", d)) d.insertAdjacentHTML("beforeend", `<span class="ob-acordeon__chevron">${icono("chevron-abajo", 16)}</span>`);
    poner(d, d.getAttribute("aria-expanded") === "true");
  });
  ac.addEventListener("click", (e) => {
    const d = e.target.closest(".ob-acordeon__disparador");
    if (!d || !ac.contains(d)) return;
    const abrir = d.getAttribute("aria-expanded") !== "true";
    if (uno && abrir) disparadores().forEach((x) => x !== d && poner(x, false));
    poner(d, abrir);
    emitir(ac, "cambio", { disparador: d, abierto: abrir });
  });
}

/* ========================================================================================== */
/* Transformar: lo que cambia de sitio o de tamaño se mueve desde donde estaba (FLIP)            */
/* ========================================================================================== */
/**
 * Mide, aplica el cambio y anima cada elemento desde su sitio anterior al nuevo. Si uno iba de camino,
 * sigue desde donde se ve. `encima`: true, el que más se mueve tapa a los demás; o una función que dice
 * la capa de cada uno.
 */
function flip(elementos, cambio, { duracion, token = "--curva-morfo", encima } = {}) {
  const lista = Array.from(elementos);
  if (reducido()) return cambio();
  const antes = lista.map((el) => el.getBoundingClientRect()); // donde se ve ahora, aunque vaya de camino
  lista.forEach((el) => el.__obFlip?.cancel()); // se suelta: lo que sigue se mide en su sitio de verdad
  cambio();
  const op = { duration: duracion || tiempo("--t-vista", 240) * 1.4, easing: curva(token) };
  const despues = lista.map((el) => (el.isConnected ? el.getBoundingClientRect() : null)); // primero se mide todo
  const pasos = lista.map((el, i) => (despues[i]?.width && antes[i].width ? [antes[i].left - despues[i].left, antes[i].top - despues[i].top] : [0, 0]));
  lista.forEach((el, i) => {
    const [dx, dy] = pasos[i];
    // La que más se mueve pasa por encima de las demás
    const z = encima === true ? Math.round(Math.abs(dy)) : encima?.(el);
    const capa = z ? { zIndex: z } : {};
    el.__obFlip = Math.abs(dx) + Math.abs(dy) >= 1 ? animar(el, [{ translate: `${dx}px ${dy}px`, ...capa }, { translate: "0 0", ...capa }], op) : null;
  });
}
/** Lo mismo para una pieza suelta que cambia de tamaño: crece o se recoge sin saltar. */
function transformar(el, cambio) {
  const llevar = mirarForma(el);
  cambio();
  llevar();
}
/** Mira cuánto mide y devuelve cómo llevarla, después del cambio, de ese tamaño al nuevo. */
function mirarForma(el) {
  if (reducido() || !visible(el)) return () => {};
  const a = el.getBoundingClientRect();
  el.__obForma?.cancel();
  return () => {
    const d = el.getBoundingClientRect();
    if (Math.abs(a.width - d.width) + Math.abs(a.height - d.height) < 2) return;
    el.__obForma = animar(
      el,
      [
        { width: `${a.width}px`, height: `${a.height}px`, maxWidth: "none", minWidth: 0 },
        { width: `${d.width}px`, height: `${d.height}px`, maxWidth: "none", minWidth: 0 }
      ],
      { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") }
    );
    el.setAttribute("data-cambia", "");
    const mia = el.__obForma;
    mia?.finished.then(() => el.__obForma === mia && el.removeAttribute("data-cambia"), () => {});
  };
}
/** Para quien no puede pasar el cambio en una función (el kit de React): se mira antes de pintar y se lleva después. */
O.movimiento.forma = mirarForma;

/** Una cara lisa del tamaño de `a`, todavía fuera de la página. `sale` y `queda`: sus esquinas al salir y al llegar. */
function hacerCara(a, { cara, llega, sale, queda }) {
  const v = crear("i", "ob-viajero");
  v.setAttribute("aria-hidden", "true");
  v.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;--ob-radio-de:${sale};--ob-radio:${queda};--ob-de:${cara};--ob-a:${llega}`;
  return v;
}
/**
 * Una cara lisa que va de un sitio a otro y cambia de forma y de color. Solo transform y opacity:
 * no lleva texto adentro, así que estirarla no deforma nada.
 */
function viajar(de, a, { cara, llega = cara, radio = 8, retraso = 0, duracion = tiempo("--t-morfo", 480) } = {}) {
  if (reducido() || !a.width || !a.height) return Promise.resolve();
  // Mide lo del más grande de los dos: se encoge, nunca se estira, y así su canto no sale borroso
  const [w, h] = [Math.max(de.width, a.width), Math.max(de.height, a.height)];
  const esquina = (r) => `${(radio * w) / Math.max(r.width, 1)}px / ${(radio * h) / Math.max(r.height, 1)}px`;
  const en = (r) => ({ transform: `translate(${r.left - a.left}px, ${r.top - a.top}px) scale(${r.width / w}, ${r.height / h})` });
  const v = hacerCara({ left: a.left, top: a.top, width: w, height: h }, { cara, llega, sale: esquina(de), queda: esquina(a) });
  doc.body.appendChild(v);
  const op = { duration: duracion, delay: retraso, fill: "both" };
  const viaje = animar(v, [en(de), en(a)], { ...op, easing: curva("--curva-morfo") });
  animar(v, [{ opacity: 0 }, { opacity: 1 }], { ...op, pseudoElement: "::after", easing: "cubic-bezier(0.4, 0, 0.6, 1)" });
  const fin = () => v.remove();
  return viaje ? viaje.finished.then(fin, fin) : Promise.resolve(fin());
}
/** Lo que hace falta saber de una pieza para que otra salga de ella o llegue a ser ella: sitio, color, esquina y fuerza. */
function comoSeVe(el, r = el.getBoundingClientRect()) {
  const cs = getComputedStyle(el);
  // De qué color viaja: --ob-viaje si lo declara, o su cara
  return { r, cara: cs.getPropertyValue("--ob-viaje").trim() || cs.getPropertyValue("--cara").trim() || cs.backgroundColor, radio: parseFloat(cs.borderTopLeftRadius) || 6, fuerza: Number(cs.opacity) };
}
/** Una curva de los tokens como función, para repartir con ella los fotogramas a mano. */
const porLaCurva = (token) => {
  const v = (curva(token).match(/-?[\d.]+/g) || [0, 1]).map(Number);
  return (t) => {
    const x = limitar(t, 0, 1) * (v.length - 1);
    const i = Math.floor(x);
    return v[i] + ((v[i + 1] ?? v[i]) - v[i]) * (x - i);
  };
};
/** Un solo reloj para todas las que viajan: cada una se queda quieta al llegar y hay un único final, no veinte. */
const relojDeViaje = (lista) => {
  const dura = tiempo("--t-morfo", 480) * 1.2;
  return { dura, total: dura + Math.max(0, ...lista.map((x) => x.retraso || 0)) };
};
const LLEGO = 0.84; // en este punto del viaje la cara ya está quieta: se desvanece y deja ver la pieza
/**
 * Piezas que ya están puestas llegan a su sitio pasando por el guion, igual que los estados: lo que había en
 * `de` se pliega hasta ser una raya, la raya corre y ahí se abre. Así, aunque se muden veinte a la vez, lo que
 * se cruza son rayas. Se pliegan todas juntas; `retraso` es lo que cada una espera para correr.
 * lista: [{ el, de, a, clave, retraso, nace }], con `de` y `a` como los da comoSeVe(). Devuelve sus animaciones.
 */
function llegar(lista) {
  const { dura, total } = relojDeViaje(lista);
  const avance = porLaCurva("--curva-morfo");
  const raya = 5;
  const caras = lista.map(({ de, a, clave }) => {
    // Las esquinas se ven a través del estirón: se escriben al revés, cada una para el momento en que se mira
    const [ex, ey] = [de.r.width / a.r.width, de.r.height / a.r.height];
    const media = (estiron, lado) => `${Math.min(Math.sqrt((de.radio / estiron) * a.radio), lado * 0.16)}px`;
    const enCamino = `${media(ex, a.r.width)} / ${media(ey, a.r.height)}`;
    const seAbre = ey < 1;
    const v = hacerCara(a.r, {
      cara: de.cara,
      llega: a.cara,
      sale: seAbre ? enCamino : `${de.radio / ex}px / ${de.radio / ey}px`,
      queda: seAbre ? `${a.radio}px` : enCamino
    });
    if (clave) v.setAttribute("data-clave", clave);
    return v;
  });
  doc.body.append(...caras); // todas de una: el navegador calcula su estilo una sola vez
  return lista.map(({ el, de: origen, a: destino, retraso = 0, nace }, k) => {
    const [de, a] = [origen.r, destino.r];
    const v = caras[k];
    v.__obFuerza = destino.fuerza;
    const en = (parte) => Math.min(1, (parte * dura + retraso) / total); // un momento de su viaje, en el reloj de todas
    const camino = Array.from({ length: 33 }, (_, i) => {
      const t = ((i / 32) * total) / dura;
      const mio = t - retraso / dura;
      const pliega = avance(t / 0.36);
      const corre = avance((mio - 0.12) / 0.6);
      const abre = avance((mio - 0.48) / 0.42);
      const w = de.width + (a.width - de.width) * corre;
      const h = raya + (de.height - raya) * (1 - pliega) + (a.height - raya) * abre;
      const x = (de.left + de.width / 2 - a.left) * (1 - corre) + (a.width / 2) * corre - w / 2;
      const y = (de.top + de.height / 2 - a.top) * (1 - corre) + (a.height / 2) * corre - h / 2;
      return { transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(w / a.width).toFixed(4)}, ${(h / a.height).toFixed(4)})` };
    });
    // El color lo pone la pieza más chica (por su porte entero, aunque se vea un trozo): la grande lo toma al plegarse
    // o lo suelta al abrirse. Lo que nace de un botón viaja con el color del botón
    const [empieza, termina] = nace || (a.porte ?? a.height) > (de.porte ?? de.height) ? [en(0.52), en(0.82)] : [0, (0.28 * dura) / total];
    const op = { duration: total, fill: "both" };
    const viaje = animar(v, camino, op);
    // Cada cara se funde sola, no el conjunto: así la tarjeta gráfica no arma una superficie aparte por pieza.
    // La primera cubre lo que había mientras empieza a plegarse, salvo que ya viniera en camino. Lo que un filtro
    // tiene apagado viaja apagado: la vista sigue a las que importan
    const [nada, sale, llega] = [0, origen.fuerza, destino.fuerza].map((opacity) => ({ opacity }));
    animar(v, [origen.entera ? sale : nada, { ...sale, offset: (0.16 * dura) / total }, { ...sale, offset: termina, easing: "step-start" }, nada], { ...op, pseudoElement: "::before" });
    animar(v, [nada, { ...nada, offset: empieza }, { ...llega, offset: termina }, { ...llega, offset: en(LLEGO) }, { ...nada, offset: en(1) }, nada], { ...op, pseudoElement: "::after" });
    const fin = () => v.remove();
    if (viaje) viaje.finished.then(fin, fin);
    else fin();
    if (a.oculto) return null; // quedó fuera de la vista: no hay nada que destapar
    // Sin último fotograma: termina en la opacidad que tenga la pieza, que puede estar apagada por un filtro
    return animar(el, [nada, { ...nada, offset: en(LLEGO), easing: "step-start" }], { duration: total });
  });
}
/** Una pieza recién puesta sale de lo que la llamó: llegar(ficha, boton). El botón suelta un guion que cae y se abre. */
O.movimiento.llegar = (cual, desde) => {
  const [el, origen] = [elemento(cual), elemento(desde)];
  if (el && visible(el) && !reducido() && origenDe(origen)) llegar([{ el, de: comoSeVe(origen), a: comoSeVe(el), nace: true }]);
};

let mudanza = null; // la que va en camino: { hacia, piezas, vieja, soltar }
/**
 * La misma cosa en otra vista. Lo que tenga el mismo data-id en `desde` y en `hacia` se convierte en lo otro,
 * y lo que lleve data-con="ese id" (su nombre en la lista) entra con ello. `cambio` esconde una vista y muestra
 * la otra; la que se va se desvanece en su sitio. Lo que quedó más abajo en su columna sale o llega por el
 * borde. Pedirlo a mitad de camino sigue desde donde iba cada pieza. Mientras dura, `hacia` lleva data-llega.
 * Devuelve una promesa.
 */
function mudar(desde, hacia, cambio) {
  if (reducido()) return Promise.resolve(cambio());
  const vanos = new Map(); // lo que deja ver cada contenedor, medido una sola vez
  const vano = (p) => {
    if (!p || p === doc.body) return [0, 0, window.innerWidth, window.innerHeight];
    if (vanos.has(p)) return vanos.get(p);
    let v = vano(p.parentElement);
    const e = getComputedStyle(p);
    if (e.overflowX !== "visible" || e.overflowY !== "visible") {
      const r = p.getBoundingClientRect();
      const tapa = (lado) => parseFloat(e[`scrollPadding${lado}`]) || 0; // lo que le cubren sus partes fijas
      v = [Math.max(v[0], r.left + tapa("Left")), Math.max(v[1], r.top + tapa("Top")), Math.min(v[2], r.right - tapa("Right")), Math.min(v[3], r.bottom - tapa("Bottom"))];
    }
    vanos.set(p, v);
    return v;
  };
  /** El trozo que se ve de una pieza. Si no se ve nada, una raya en el borde por donde quedó; por un lado, un punto. */
  const trozo = (el) => {
    const r = el.getBoundingClientRect();
    const [i, a, d, b] = vano(el.parentElement);
    const left = limitar(r.left, i, d - 2);
    const top = limitar(r.top, a, b - 2);
    const alto = Math.max(2, Math.min(r.bottom, b) - top);
    const aUnLado = r.right <= i || r.left >= d;
    return { left, top: aUnLado ? top + alto / 2 : top, width: Math.max(2, Math.min(r.right, d) - left), height: aUnLado ? 2 : alto, porte: r.height, oculto: aUnLado || r.bottom <= a || r.top >= b };
  };
  const piezas = (vista) => $$("[data-id]", vista).filter(visible).map((el) => [el.getAttribute("data-id"), el]);

  /* 1. Se mide lo que se va. Lo que iba en camino sale de donde está y del color que lleva */
  const antes = new Map(piezas(desde).map(([id, el]) => [id, comoSeVe(el, trozo(el))]));
  const enCamino = $$(".ob-viajero[data-clave]");
  enCamino.forEach((v) => {
    const cs = getComputedStyle(v);
    const parte = Math.round(getComputedStyle(v, "::after").opacity * 100);
    antes.set(v.getAttribute("data-clave"), { r: v.getBoundingClientRect(), cara: `color-mix(in oklab, ${cs.getPropertyValue("--ob-a")} ${parte}%, ${cs.getPropertyValue("--ob-de")})`, radio: 3, fuerza: v.__obFuerza, entera: true });
  });
  const r = desde.getBoundingClientRect();
  const { display, opacity } = getComputedStyle(desde);

  /* 2. Se cambia de vista y se mide lo que llega, en el orden en que se lee. La que se va sigue un instante en su
     sitio, ya sin ocupar lugar: así su texto se disuelve en vez de cortarse */
  enCamino.forEach((v) => v.remove());
  const otra = mudanza;
  otra?.piezas.forEach((a) => a?.pause());
  otra?.vieja?.cancel();
  otra?.soltar();
  otra?.hacia.removeAttribute("data-llega");
  const soltar = prestar(desde, { display, position: "absolute", width: `${r.width}px`, height: `${r.height}px`, margin: "0", translate: "none", "pointer-events": "none" });
  cambio();
  // Lo que `cambio` dejó a medio fundir se da por terminado: se mide como va a quedar
  hacia.getAnimations({ subtree: true }).forEach((x) => x instanceof CSSTransition && x.finish());
  vanos.clear();
  const llegan = piezas(hacia)
    .filter(([id]) => antes.has(id))
    .map(([clave, el]) => ({ el, clave, de: antes.get(clave), a: comoSeVe(el, trozo(el)) }))
    .filter(({ de, a }) => !(de.r.oculto && a.r.oculto)) // si no se ve ni al salir ni al llegar, no hay viaje
    .sort((x, y) => x.a.r.top - y.a.r.top || x.a.r.left - y.a.r.left);
  llegan.forEach((x, i) => (x.retraso = Math.min(i, 20) * 11));
  const q = desde.getBoundingClientRect();

  /* 3. Todo echa a andar */
  if (Math.abs(r.left - q.left) + Math.abs(r.top - q.top) > 0.5) desde.style.setProperty("translate", `${r.left - q.left}px ${r.top - q.top}px`, "important");
  const vieja = animar(desde, [{ opacity }, { opacity: 0 }], { duration: tiempo("--t-salida", 140), easing: "ease-out", fill: "forwards" });
  const seFue = () => {
    soltar();
    vieja?.cancel();
    otra?.piezas.forEach((a) => a?.cancel());
  };
  if (vieja) vieja.finished.then(seFue, seFue);
  else seFue();
  hacia.setAttribute("data-llega", "");
  const mias = [animar(hacia, [{ opacity: 0 }, {}], { duration: tiempo("--t-vista", 240), easing: "ease-out" }), ...llegar(llegan)];
  const esta = (mudanza = { hacia, piezas: mias, vieja, soltar });
  // El nombre de cada una entra cuando la suya está por llegar, con el mismo reloj
  const { dura, total } = relojDeViaje(llegan);
  const suave = curva("--curva");
  const [fuera, dentro] = [{ opacity: 0, translate: "-6px 0" }, { opacity: 1, translate: "0 0" }];
  llegan.forEach(({ a, clave, retraso }) => {
    if (a.r.oculto) return;
    const [sale, queda] = [0.48, 0.96].map((parte) => (parte * dura + retraso) / total);
    $$(`[data-con="${CSS.escape(clave)}"]`, hacia).forEach((x) =>
      mias.push(animar(x, [fuera, { ...fuera, offset: sale, easing: suave }, { ...dentro, offset: queda }, dentro], { duration: total }))
    );
  });
  return Promise.allSettled(mias.map((a) => a?.finished)).then(() => {
    if (mudanza !== esta) return; // la interrumpió otra, que ya se encarga
    mudanza = null;
    hacia.removeAttribute("data-llega");
  });
}
/* Lo que vuela va suelto en <body>: si a mitad de camino se cambia de página, se va con la que se cierra */
doc.addEventListener("ob:vista", () => $$(".ob-viajero, .ob-grafica__aire").forEach((v) => v.getAnimations({ subtree: true }).length && v.remove()));
/** Le presta a un elemento unos estilos que ganan a los de su hoja. Devuelve cómo quitárselos, una sola vez. */
function prestar(el, estilos) {
  let suyos = Object.keys(estilos).map((k) => [k, el.style.getPropertyValue(k), el.style.getPropertyPriority(k)]);
  for (const k in estilos) el.style.setProperty(k, estilos[k], "important");
  return () => {
    suyos.forEach(([k, v, p]) => (v ? el.style.setProperty(k, v, p) : el.style.removeProperty(k)));
    suyos = [];
  };
}

/**
 * Cambia un estado sin saltar: la forma vieja se aplasta hasta ser el guion y de ese guion sale la nueva.
 * `estado` es el data-estado y `texto` la palabra.
 */
function cambiarEstado(el, estado, texto) {
  const glifo = $(".ob-glifo", el);
  const palabra = Array.from(el.childNodes).find((n) => n.nodeType === 3 && n.data.trim()) || el.lastElementChild;
  const poner = () => (palabra.nodeType === 3 ? (palabra.data = texto) : (palabra.textContent = texto));
  if (!glifo || reducido() || !visible(el) || el.getAttribute("data-estado") === estado) return el.setAttribute("data-estado", estado), poner();
  const cs = getComputedStyle(glifo);
  const viejo = crear("span", "ob-glifo ob-glifo--sale");
  viejo.setAttribute("data-forma", ""); // la forma va escrita: ya no depende del estado
  viejo.style.cssText = `top:${glifo.offsetTop}px;left:${glifo.offsetLeft}px;color:${cs.color}`;
  viejo.style.setProperty("--ob-forma", cs.getPropertyValue("--ob-forma"));
  el.prepend(viejo);
  el.setAttribute("data-estado", estado);
  const raya = "translateY(28%) scaleY(0.26)"; // 12 px de alto pasan a 3, apoyados donde va el cursor; vale para cualquier tamaño
  const baja = animar(viejo, [{ transform: "none", opacity: 1 }, { transform: raya, opacity: 1, offset: 0.92 }, { transform: raya, opacity: 0 }], { duration: 130, fill: "both", easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" });
  animar(glifo, [{ transform: raya, opacity: 0 }, { transform: raya, opacity: 1, offset: 0.08 }, { transform: "none", opacity: 1 }], { duration: 260, delay: 120, fill: "backwards", easing: curva("--curva-morfo") });
  setTimeout(poner, 120); // la palabra cambia justo cuando las dos formas son una raya
  const fin = () => viejo.remove();
  baja ? baja.finished.then(fin, fin) : fin();
}
O.estado = (cual, estado, texto) => {
  const el = elemento(cual);
  // En una fila por la que va a pasar la luz, cambia cuando le llega (recorrerFilas)
  const falta = (el.closest("tr")?.__obLuz || 0) - performance.now();
  clearTimeout(el.__obEspera);
  if (falta > 1) el.__obEspera = setTimeout(() => cambiarEstado(el, estado, texto), falta);
  else cambiarEstado(el, estado, texto);
};

/* ========================================================================================== */
/* Botón con estados de acción: reposo → «Guardando_» → «Guardado»                               */
/* ========================================================================================== */
function prepararCaras(btn) {
  if ($(":scope > .ob-boton__caras", btn)) return;
  const reposo = crear("span", "ob-boton__cara ob-boton__cara--reposo");
  reposo.append(...btn.childNodes);
  const cargando = crear("span", "ob-boton__cara ob-boton__cara--cargando", '<span><span class="ob-boton__texto-cargando"></span><span class="ob-cursor" data-vivo></span></span>');
  const listo = crear(
    "span",
    "ob-boton__cara ob-boton__cara--listo",
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M5 12.5 10 17.5 19 7" pathLength="1"/></svg><span class="ob-boton__texto-listo"></span>'
  );
  [cargando, listo].forEach((c) => c.setAttribute("aria-hidden", "true"));
  const caras = crear("span", "ob-boton__caras");
  caras.append(reposo, cargando, listo);
  btn.appendChild(caras);
}
/** Cambia el estado de un botón: "reposo", "cargando" o "listo". El ancho no cambia. */
function estadoBoton(btn, estado, op = {}) {
  prepararCaras(btn);
  $(".ob-boton__texto-cargando", btn).textContent = op.textoCargando ?? btn.getAttribute("data-texto-cargando") ?? "";
  $(".ob-boton__texto-listo", btn).textContent = op.textoListo ?? btn.getAttribute("data-texto-listo") ?? (btn.classList.contains("ob-boton--icono") ? "" : "Listo");
  btn.setAttribute("data-estado", estado);
  $$(".ob-boton__cara", btn).forEach((c) => {
    if (c.classList.contains(`ob-boton__cara--${estado}`)) c.removeAttribute("aria-hidden");
    else c.setAttribute("aria-hidden", "true");
  });
  if (estado === "cargando") {
    btn.__obFoco ||= btn === doc.activeElement; // al apagarlo, el navegador le quita el foco
    btn.__obPrevio ??= btn.disabled;
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
  } else {
    btn.removeAttribute("aria-busy");
    if (btn.__obPrevio != null) btn.disabled = btn.__obPrevio;
    btn.__obPrevio = null;
    if (btn.__obFoco && doc.activeElement === doc.body) enfocar(btn);
    btn.__obFoco = false;
  }
}
O.boton = {
  estado: (btn, estado, op) => estadoBoton(elemento(btn), estado, op),
  /**
   * Secuencia completa: cargando → listo (1,6 s) → reposo. `trabajo` es una promesa o una función
   * que la devuelve. Si falla, vuelve a reposo y la promesa devuelta se rechaza.
   */
  async guardar(cual, trabajo, op = {}) {
    const btn = elemento(cual);
    estadoBoton(btn, "cargando", op);
    try {
      const v = await (typeof trabajo === "function" ? trabajo() : trabajo);
      estadoBoton(btn, "listo", op);
      setTimeout(() => estadoBoton(btn, "reposo", op), op.duracionListo || 1600);
      return v;
    } catch (error) {
      estadoBoton(btn, "reposo", op);
      throw error;
    }
  }
};

/* ========================================================================================== */
/* Copiar al portapapeles                                                                        */
/* ========================================================================================== */
O.copiar = (texto) => {
  // Al abrir el archivo con doble clic no hay portapapeles moderno: se copia desde un campo oculto
  const respaldo = () =>
    new Promise((resolver, rechazar) => {
      const t = crear("textarea");
      t.value = texto;
      t.readOnly = true;
      Object.assign(t.style, { position: "fixed", opacity: "0" });
      doc.body.appendChild(t);
      t.select();
      let ok = false;
      try {
        ok = doc.execCommand("copy");
      } catch {
        ok = false;
      }
      t.remove();
      if (ok) resolver();
      else rechazar(new Error("No se pudo copiar"));
    });
  return navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(texto).catch(respaldo) : respaldo();
};
doc.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-ob-copiar]");
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  const sel = b.getAttribute("data-ob-copiar");
  const texto = b.getAttribute("data-texto") ?? (sel ? $(sel) : $("code", b.closest(".ob-bloque-codigo") || b.parentNode))?.textContent ?? "";
  O.copiar(texto).then(
    () => {
      if (!b.classList.contains("ob-boton")) return O.aviso({ titulo: "Copiado", descripcion: texto.length < 60 ? texto : undefined, tono: "exito", duracion: 2200 });
      estadoBoton(b, "listo", { textoListo: b.getAttribute("data-texto-listo") ?? (b.classList.contains("ob-boton--icono") ? "" : "Copiado") });
      clearTimeout(b.__obCopia);
      b.__obCopia = setTimeout(() => estadoBoton(b, "reposo"), 1400);
    },
    () => O.aviso({ titulo: "No se pudo copiar", descripcion: "El navegador no dejó usar el portapapeles.", tono: "error" })
  );
});

/* ========================================================================================== */
/* Avisos: una pila con profundidad                                                              */
/* ========================================================================================== */
/*
 * El más nuevo va delante; los anteriores quedan detrás. Al pasar el cursor o entrar con el teclado
 * la pila se abre y el tiempo se detiene. Un aviso se descarta arrastrándolo hacia el lado.
 */
const ICONO_TONO = { exito: "exito", error: "error", alerta: "alerta", info: "info" };
const MAX_AVISOS = 8;
let cajaAvisos = null;

/* Ctrl Z deshace lo último que ofreció «Deshacer», aunque su aviso ya no esté */
const deshacibles = []; // { titulo, hacer }
doc.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || (e.key || "").toLowerCase() !== "z" || !deshacibles.length) return;
  if (e.target.closest?.("input, textarea, [contenteditable='true']")) return; // ahí manda el campo
  e.preventDefault();
  const ultimo = deshacibles.at(-1);
  ultimo.hacer();
  O.aviso({ titulo: `Deshecho: ${ultimo.titulo}`, tono: "info", duracion: 2600 }); // puede empezar por un código o un nombre
});

/**
 * Con una ventana abierta, los avisos y los procesos suben por encima de su pie: nunca quedan sobre «Guardar».
 * Se mide la ventana ya en su sitio (offset no cuenta el transform), aunque todavía venga creciendo desde su botón.
 */
function despejarPie() {
  const cajas = [cajaAvisos, cajaProcesos].filter((c) => c?.isConnected);
  if (!cajas.length) return;
  const capa = modales.at(-1)?.el || $$('[role$="dialog"][data-state="open"]').at(-1); // las de React las abre otro
  const pie = capa && $(":is(.ob-ventana__pie, .ob-dialogo__pie, .ob-cajon__pie)", capa);
  let arriba = 0;
  for (let e = pie; e; e = e.offsetParent) arriba += e.offsetTop;
  const estorba = pie && arriba + pie.offsetHeight > window.innerHeight - 96;
  const sube = estorba ? `${window.innerHeight - arriba + 12}px` : "0px";
  for (const c of cajas) {
    if ((c.style.getPropertyValue("--ob-sube") || "0px") === sube) continue;
    const antes = c.getBoundingClientRect().bottom;
    c.style.setProperty("--ob-sube", sube);
    const salto = c.childElementCount && !reducido() ? antes - c.getBoundingClientRect().bottom : 0;
    if (salto) animar(c, [{ translate: `0 ${salto}px` }, { translate: "0 0" }], { duration: tiempo("--t-ventana", 380), easing: curva("--curva") });
  }
}
window.addEventListener("resize", despejarPie, { passive: true });

function asegurarAvisos() {
  if (cajaAvisos?.isConnected) return cajaAvisos;
  cajaAvisos = crear("section", "ob-avisos");
  cajaAvisos.setAttribute("aria-label", "Avisos");
  const abrir = (si) => () => cajaAvisos.toggleAttribute("data-abierta", si || cajaAvisos.matches(":focus-within"));
  cajaAvisos.addEventListener("pointerover", abrir(true));
  cajaAvisos.addEventListener("pointerleave", abrir(false));
  cajaAvisos.addEventListener("focusin", abrir(true));
  cajaAvisos.addEventListener("focusout", () => setTimeout(abrir(cajaAvisos.matches(":hover")), 0));
  // En otra pestaña el tiempo también se detiene: al volver, los avisos siguen ahí
  doc.addEventListener("visibilitychange", () => cajaAvisos.toggleAttribute("data-pausa", doc.hidden));
  doc.body.appendChild(cajaAvisos);
  return cajaAvisos;
}
function colocarAvisos() {
  const vivos = $$('.ob-aviso:not([data-estado="saliendo"], [data-estado="recogiendo"])', cajaAvisos).reverse();
  // Se miden todos de una vez, y cada uno vuelve al alto que tenía: de ahí sale la transición
  const van = vivos.map((a) => getComputedStyle(a).height); // aunque vaya a medio camino
  vivos.forEach((a) => (a.style.height = "auto"));
  const altos = vivos.map((a) => a.offsetHeight);
  vivos.forEach((a, i) => (a.style.height = van[i]));
  reflujo(cajaAvisos);
  vivos.forEach((a) => (a.style.height = ""));
  let altura = 0;
  vivos.forEach((a, i) => {
    a.style.setProperty("--ob-puesto", Math.min(i, 3));
    a.style.setProperty("--ob-altura", `${altura}px`);
    a.style.setProperty("--ob-alto", `${altos[i]}px`);
    a.toggleAttribute("data-detras", i > 0);
    a.toggleAttribute("data-hundido", i > 2);
    altura += altos[i] + 8;
  });
  cajaAvisos.style.setProperty("--ob-alto-frente", `${altos[0] || 0}px`);
  cajaAvisos.style.setProperty("--ob-alto-pila", `${Math.max(0, altura - 8)}px`);
  despejarPie();
  if (!vivos.length) cajaAvisos.removeAttribute("data-abierta");
}

/* F6 lleva el foco a los avisos (o a los procesos) y, otra vez, lo devuelve a donde estaba */
let antesDeAvisos = null;
doc.addEventListener("keydown", (e) => {
  if (e.key !== "F6" || e.ctrlKey || e.metaKey || e.altKey) return;
  const zonas = $$(".ob-avisos, .ob-procesos").filter((z) => enfocables(z).length);
  if (!zonas.length) return;
  e.preventDefault();
  if (zonas.some((z) => z.contains(doc.activeElement))) return enfocar(antesDeAvisos);
  antesDeAvisos = doc.activeElement;
  enfocar(enfocables(zonas[0])[0]);
});

/**
 * Muestra un aviso abajo a la derecha. opciones: titulo, descripcion, tono (exito, error,
 * alerta, info, cargando), duracion (ms; 0 = hasta cerrarlo), progreso (0–1, operaciones largas),
 * accion { texto, hacer }, cerrable. Devuelve { elemento, actualizar(opciones), cerrar() }.
 */
O.aviso = (opciones) => {
  const op = typeof opciones === "string" ? { titulo: opciones } : { ...opciones };
  const caja = asegurarAvisos();
  const el = crear("div", "ob-aviso");
  let cerrado = false;
  const vuelta = op.accion && /^deshacer$/i.test(op.accion.texto) ? { titulo: op.titulo || "", hacer: () => actuar() } : null;
  if (vuelta && deshacibles.push(vuelta) > 30) deshacibles.shift();
  let sacarDeCampana = null;
  const actuar = () => {
    if (vuelta) deshacibles.splice(deshacibles.indexOf(vuelta), 1);
    sacarDeCampana?.(); // pudo hacerse con Ctrl Z cuando ya estaba guardado
    loQueHace(op.accion)?.();
    cerrar();
  };

  const duracion = () => {
    if (op.duracion != null) return op.duracion;
    if (op.tono === "cargando" || typeof op.progreso === "number") return 0;
    return op.tono === "error" ? 8000 : op.accion ? 7000 : 5000;
  };
  const cerrar = () => {
    if (cerrado) return;
    cerrado = true;
    const teniaFoco = el.contains(doc.activeElement);
    el.setAttribute("data-estado", "saliendo");
    if (teniaFoco) regresarFoco();
    colocarAvisos();
    setTimeout(() => el.remove(), reducido() ? 0 : tiempo("--t-salida", 140) + 20);
    op.alCerrar?.();
  };
  const pintar = () => {
    const tono = op.tono || "info";
    el.setAttribute("data-tono", tono);
    el.setAttribute("role", tono === "error" ? "alert" : "status");
    const ms = duracion();
    let pie = "";
    if (typeof op.progreso === "number") {
      pie =
        `<div class="ob-aviso__progreso" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(op.progreso * 100)}">` +
        `<div class="ob-aviso__progreso-barra" style="--ob-progreso:${limitar(op.progreso, 0, 1)}"></div></div>`;
    } else if (ms) {
      pie = `<div class="ob-aviso__progreso" data-cuenta aria-hidden="true" style="--ob-duracion:${ms}ms"><div class="ob-aviso__progreso-barra"></div></div>`;
    }
    const acciones =
      (op.accion ? `<button type="button" class="ob-boton ob-boton--secundario ob-boton--sm" data-accion>${escapar(op.accion.texto)}</button>` : "") +
      (op.cerrable || (!ms && tono !== "cargando") ? `<button type="button" class="ob-boton ob-boton--icono ob-boton--sm" data-cerrar aria-label="Cerrar aviso">${icono("cerrar", 14)}</button>` : "");
    el.innerHTML =
      `<span class="ob-aviso__icono">${tono === "cargando" ? '<span class="ob-cursor" data-vivo></span>' : icono(ICONO_TONO[tono] || "info", 16)}</span>` +
      `<div class="ob-aviso__cuerpo"><p class="ob-aviso__titulo">${escapar(op.titulo || "")}</p>` +
      (op.descripcion ? `<p class="ob-aviso__descripcion">${escapar(op.descripcion)}</p>` : "") +
      `</div>${acciones ? `<div class="ob-aviso__acciones">${acciones}</div>` : ""}${pie}`;
  };
  el.addEventListener("click", (e) => {
    if (e.target.closest("[data-accion]")) actuar();
    else if (e.target.closest("[data-cerrar]")) cerrar();
  });
  // La cuenta atrás es una animación del CSS: se detiene sola al pasar por encima.
  el.addEventListener("animationend", (e) => {
    if (e.animationName !== "ob-cuenta" || cerrado) return;
    // Lo que dejó algo por hacer no se pierde: se recoge en la campana, si la página tiene una
    sacarDeCampana = op.accion && recogerEnCampana(el, { titulo: op.titulo, detalle: op.descripcion, tono: op.tono, accion: { texto: op.accion.texto, hacer: actuar } });
    if (sacarDeCampana) {
      cerrado = true;
      op.alCerrar?.(); // ya no está en la pila: quien lo ponía al día tiene que poner otro
      return colocarAvisos();
    }
    cerrar();
  });

  // Arrastrar hacia el lado lo descarta
  let x0 = null;
  el.addEventListener("pointerdown", (e) => {
    if (e.button || e.target.closest("button, a")) return;
    x0 = e.clientX;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0;
    el.style.translate = `${dx < 0 ? dx * 0.2 : dx}px 0`;
  });
  const soltar = (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (dx > 72) {
      if (!reducido()) animar(el, [{ translate: `${dx}px 0` }, { translate: "120% 0" }], { duration: 180, easing: "ease-out", fill: "forwards" });
      return cerrar();
    }
    if (dx && !reducido()) animar(el, [{ translate: el.style.translate }, { translate: "0 0" }], { duration: 240, easing: curva("--curva") });
    el.style.translate = "";
  };
  el.addEventListener("pointerup", soltar);
  el.addEventListener("pointercancel", soltar);

  pintar();
  caja.appendChild(el);
  const vivos = $$('.ob-aviso:not([data-estado="saliendo"])', caja);
  if (vivos.length > MAX_AVISOS) vivos[0].remove();
  reflujo(el);
  el.setAttribute("data-estado", "visible");
  colocarAvisos();

  return {
    elemento: el,
    cerrar,
    actualizar(nuevas) {
      const soloProgreso = typeof op.progreso === "number" && Object.keys(nuevas).length === 1 && "progreso" in nuevas;
      Object.assign(op, nuevas);
      if (soloProgreso) {
        // Se mueve la barra sin redibujar: la transición se ve
        $(".ob-aviso__progreso-barra", el)?.style.setProperty("--ob-progreso", limitar(op.progreso, 0, 1));
        $(".ob-aviso__progreso", el)?.setAttribute("aria-valuenow", Math.round(op.progreso * 100));
        return;
      }
      if ("tono" in nuevas && nuevas.tono !== "cargando" && !("progreso" in nuevas)) delete op.progreso;
      pintar();
      if (!reducido()) Array.from(el.children).forEach((h) => animar(h, [{ opacity: 0 }, { opacity: 1 }], { duration: tiempo("--t-vista", 240), easing: curva("--curva-suave") }));
      colocarAvisos();
    }
  };
};
/** Los sube si tapan el pie de la capa abierta. Con las ventanas del sistema es solo; la usa el kit de React. */
O.aviso.despejar = despejarPie;
/** Aviso ligado a una promesa: cargando → éxito o error. */
O.aviso.promesa = async (promesa, textos = {}) => {
  const a = O.aviso({ titulo: textos.cargando || "Procesando", tono: "cargando" });
  try {
    const v = await promesa;
    a.actualizar({ titulo: typeof textos.exito === "function" ? textos.exito(v) : textos.exito || "Listo", tono: "exito", descripcion: textos.descripcionExito });
    return v;
  } catch (error) {
    a.actualizar({ titulo: textos.error || "Algo falló", tono: "error", descripcion: error?.message });
    throw error;
  }
};

/* ========================================================================================== */
/* Cápsula de proceso: lo que un botón pone a trabajar                                           */
/* ========================================================================================== */
let cajaProcesos = null;
function asegurarProcesos() {
  if (cajaProcesos?.isConnected) return cajaProcesos;
  cajaProcesos = crear("section", "ob-procesos");
  cajaProcesos.setAttribute("aria-label", "Procesos en marcha");
  doc.body.appendChild(cajaProcesos);
  despejarPie();
  return cajaProcesos;
}
function abrirProceso(el, abrir) {
  if (el.hasAttribute("data-abierto") === abrir) return;
  $("button.ob-proceso__titulo", el)?.setAttribute("aria-expanded", abrir ? "true" : "false");
  const cuerpo = $(".ob-proceso__cuerpo", el);
  transformar(el, () => {
    el.toggleAttribute("data-abierto", abrir);
    cuerpo.hidden = !abrir;
  });
  if (abrir || el.__obForma?.playState !== "running") return;
  cuerpo.hidden = false;
  el.__obForma.finished.then(() => el.hasAttribute("data-abierto") || (cuerpo.hidden = true), () => {});
}
function recogerProcesos() {
  const abiertos = $$(".ob-proceso[data-abierto]");
  abiertos.forEach((el) => abrirProceso(el, false));
  return abiertos.length > 0;
}

/**
 * Lanza un proceso: la cápsula se desprende de `desde` (el botón) y viaja abajo al centro.
 * opciones: titulo, desde, pasos: ["…" o { texto, detalle }], alCancelar.
 * Devuelve { elemento, avanzar(detalle), valor(0–1, dato), listo(titulo, accion), error(titulo, accion), cerrar() }.
 */
O.proceso = (op = {}) => {
  const caja = asegurarProcesos();
  const pasos = (op.pasos || []).map((p) => (typeof p === "string" ? { texto: p } : p));
  const el = crear("div", "ob-proceso");
  const idCuerpo = uid("proceso");
  const etiqueta = pasos.length ? "button" : "span";
  el.setAttribute("data-fase", "en-curso");
  el.innerHTML =
    '<div class="ob-proceso__cabeza">' +
    `<${etiqueta} ${pasos.length ? `type="button" aria-expanded="false" aria-controls="${idCuerpo}" ` : ""}class="ob-proceso__titulo"><span class="ob-proceso__texto"></span><span class="ob-cursor" data-vivo></span></${etiqueta}>` +
    '<span class="ob-proceso__dato"></span><span class="ob-proceso__icono" hidden></span><span class="ob-proceso__acciones"></span></div>' +
    '<span class="ob-proceso__avance" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Avance"></span>' +
    `<div class="ob-proceso__cuerpo" id="${idCuerpo}" hidden><ol class="ob-registro">${pasos
      .map((p) => `<li class="ob-registro__paso"><span class="ob-registro__marca"></span><span>${escapar(p.texto)}</span><span class="ob-registro__dato">${escapar(p.detalle || "")}</span></li>`)
      .join("")}</ol></div>`;
  const texto = $(".ob-proceso__texto", el);
  const dato = $(".ob-proceso__dato", el);
  const acciones = $(".ob-proceso__acciones", el);
  const avance = $(".ob-proceso__avance", el);
  const filas = $$(".ob-registro__paso", el);
  let actual = 0;
  let fin = 0;
  let vivo = true;
  trabajando++;
  pintarCampana();
  const acabo = () => {
    if (!vivo) return;
    vivo = false;
    trabajando--;
    pintarCampana();
  };
  texto.textContent = op.titulo || "Trabajando";

  const marcarPasos = (estadoActual) =>
    filas.forEach((f, i) => {
      if (i < actual) f.setAttribute("data-estado", "hecho");
      else if (i === actual) f.setAttribute("data-estado", estadoActual);
      else f.removeAttribute("data-estado");
    });
  const ponerValor = (v) => {
    el.style.setProperty("--ob-valor", limitar(v, 0, 1));
    avance.setAttribute("aria-valuenow", Math.round(limitar(v, 0, 1) * 100));
  };
  const boton = (texto, clase, alPulsar, nombre) => {
    const b = crear("button", `ob-boton ob-boton--sm ${clase}`, texto);
    b.type = "button";
    if (nombre) b.setAttribute("aria-label", nombre);
    b.addEventListener("click", alPulsar);
    acciones.appendChild(b);
  };
  const cerrar = () => {
    clearTimeout(fin);
    if (!el.isConnected || /cerrando|recogiendo/.test(el.getAttribute("data-estado"))) return;
    acabo();
    if (el.contains(doc.activeElement)) regresarFoco();
    el.setAttribute("data-estado", "cerrando");
    setTimeout(() => flip($$(".ob-proceso", caja).filter((x) => x !== el), () => el.remove()), reducido() ? 0 : tiempo("--t-salida", 140));
  };
  const terminar = (fase, titulo, accion) => {
    if (el.getAttribute("data-fase") !== "en-curso") return;
    const teniaFoco = acciones.contains(doc.activeElement);
    transformar(el, () => {
      el.setAttribute("data-fase", fase);
      if (titulo) texto.textContent = titulo;
      $(".ob-cursor", el)?.removeAttribute("data-vivo");
      dato.textContent = "";
      const ic = $(".ob-proceso__icono", el);
      ic.hidden = false;
      ic.innerHTML = icono(fase === "listo" ? "exito" : "error", 16);
      acciones.innerHTML = "";
      if (accion) boton(escapar(accion.texto), "", () => (loQueHace(accion)?.(), cerrar()));
      boton(icono("cerrar", 14), "ob-boton--icono", cerrar, "Cerrar");
    });
    if (teniaFoco) enfocar($("button", acciones));
    acabo();
    anunciar(texto.textContent);
    contarEnPestana(fase === "listo" ? "Listo" : "Falló");
    emitir(el, fase, {});
    if (fase !== "listo") return;
    // Se retira sola, salvo que la estén mirando o que la página esté detrás de otra pestaña
    const irse = () => {
      if (doc.hidden || el.matches(":hover, :focus-within, [data-abierto]")) return (fin = setTimeout(irse, 1600));
      // Con algo por abrir, se recoge en la campana (si la página tiene una)
      if (!accion || !recogerEnCampana(el, { titulo: texto.textContent, accion: { texto: accion.texto, hacer: loQueHace(accion) } })) cerrar();
    };
    fin = setTimeout(irse, accion ? 8000 : 4200);
  };

  if (pasos.length) $("button.ob-proceso__titulo", el).addEventListener("click", () => abrirProceso(el, !el.hasAttribute("data-abierto")));
  if (op.alCancelar) boton(icono("cerrar", 14), "ob-boton--icono", () => (op.alCancelar(), cerrar()), "Cancelar");
  marcarPasos("actual");
  ponerValor(0);
  caja.appendChild(el);
  const origen = reducido() ? null : origenDe(elemento(op.desde));
  if (origen) nacer(el, origen, { duracion: 620, curvo: true });
  else animar(el, [{ opacity: 0, translate: "0 12px" }, { opacity: 1, translate: "0 0" }], { duration: reducido() ? 1 : 260, easing: curva("--curva") });
  anunciar(`${texto.textContent}, en marcha`);

  return {
    elemento: el,
    avanzar(detalle) {
      if (detalle && filas[actual]) $(".ob-registro__dato", filas[actual]).textContent = detalle;
      actual = Math.min(actual + 1, filas.length);
      marcarPasos("actual");
      ponerValor(filas.length ? actual / filas.length : 0);
    },
    valor(v, texto) {
      ponerValor(v);
      contarEnPestana(texto ?? `${Math.round(limitar(v, 0, 1) * 100)} %`);
      if (texto != null) {
        dato.textContent = texto;
        const enPaso = filas[actual] && $(".ob-registro__dato", filas[actual]);
        if (enPaso) enPaso.textContent = texto;
      }
    },
    listo(titulo, accion) {
      actual = filas.length;
      marcarPasos("actual");
      ponerValor(1);
      terminar("listo", titulo, accion);
    },
    error(titulo, accion) {
      marcarPasos("error");
      terminar("error", titulo, accion);
    },
    cerrar
  };
};

/* ========================================================================================== */
/* Cifras: ruedan al cambiar y, al llegar, vuelven a ser texto                                    */
/* ========================================================================================== */
/*
 * Cada dígito es una cinta que va del de antes al nuevo: si la cifra sube, sube; si baja, baja. Las cintas
 * solo existen mientras rueda. Quieta es un texto corriente: se lee, se copia, cambia de tamaño y no gasta.
 *
 *   data-ob-cifra="18"               rueda una vez, al verse, y después cada vez que cambia
 *   data-decimales="1"               sin él, los que trae escritos: «4,5» pide uno
 *   data-recordar="panel.abiertos"   sale de la última que viste y dice cuánto cambió: «+3 desde ayer»
 *   data-bueno="baja"                hacia dónde es buena noticia; sin él, lo que cambió va sin color
 */
const CLAVE_CIFRA = "obsidiana:cifra:";
const DIAS_LARGOS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
/** Cuándo la viste: «desde las 9:40», «desde ayer», «desde el lunes», «desde el 3 dic». */
function desdeCuando(ms) {
  const d = deDate(new Date(ms));
  const dias = diasEntre(d, deDate(new Date())); // la hora guardada es la del equipo: se compara con el equipo, no con el «hoy» fijo
  const hora = new Date(ms).toLocaleTimeString(LOCALE, { hour: "numeric", minute: "2-digit" });
  if (dias < 1) return `desde ${/^1\D/.test(hora) ? "la" : "las"} ${hora}`;
  return dias === 1 ? "desde ayer" : dias < 7 ? `desde el ${DIAS_LARGOS[diaSemana(d)]}` : `desde el ${d.d} ${mesCorto(d.m)}`;
}
/** Lo último que viste de cada cuenta antes de abrir la página. Dura lo que ella: irse a otra pantalla no lo borra. */
const recuerdos = new Map();
const enDiez = (n) => ((n % 10) + 10) % 10;
/**
 * Entra lo que se ve al abrir. A lo que quedó más abajo se le pasa el turno y aparece ya puesto: así una
 * página larga no lo mueve todo a la vez y, al bajar, nada compite con el desplazamiento.
 */
function pasarTurno(el, yaPuesto) {
  const ojo = new ResizeObserver(([{ contentRect }]) => {
    if (!contentRect.width) return; // en una vista cerrada todavía no es su turno
    ojo.disconnect();
    setTimeout(yaPuesto, 300);
  });
  ojo.observe(el);
}

function iniciarCifra(el) {
  let hondo = (el.textContent.trim().match(/,(\d{1,2})$/) || ["", ""])[1].length;
  const ahondar = (v) => (hondo = Math.max(hondo, (String(Math.round(Math.abs(v || 0) * 100) / 100).split(".")[1] || "").length));
  const decimales = () => Number(el.getAttribute("data-decimales") ?? hondo);
  const vacia = (v) => v == null || !isFinite(v);
  const decir = (v) => (vacia(v) ? "—" : formatear(v, decimales()));
  const crece = (antes) => Math.abs(actual) > Math.abs(antes); // los dígitos no llevan signo
  let actual = null;
  let vista = false;
  let cintas = []; // mientras rueda, de derecha a izquierda: { de, a, viaje }

  const quieta = () => {
    cintas = [];
    if (vacia(actual)) el.innerHTML = '<span class="ob-cifra__vacio">—</span>';
    else el.textContent = decir(actual);
  };
  /** Por qué dígito va cada cinta, de derecha a izquierda, con decimales si está a mitad de camino. */
  const porDonde = (valor) =>
    cintas.length
      ? cintas.map(({ de, a, viaje }) => de + (a - de) * (viaje?.effect.getComputedTiming().progress ?? 1))
      : decir(valor).replace(/\D/g, "").split("").reverse().map(Number);
  const rodar = (antes, sube) => {
    const viaje = { duration: tiempo("--t-cifra", 700), easing: curva("--curva"), fill: "both" };
    const texto = decir(actual);
    const nuevas = [];
    const total = texto.replace(/\D/g, "").length;
    let puesto = total;
    const html = Array.from(texto, (ch) => {
      // Un punto que no estaba entra con el dígito que lo trae, no antes
      if (!/\d/.test(ch)) return `<span${puesto < total && antes[puesto] == null ? ' class="ob-rodillo__signo"' : ""}>${ch}</span>`;
      const d = Number(ch);
      const nace = antes[--puesto] == null; // un dígito que no estaba entra desde el vacío
      const de = nace ? d - (sube ? 1 : -1) : antes[puesto];
      const cerca = sube ? Math.ceil(de - 1e-3) : Math.floor(de + 1e-3);
      const a = sube ? cerca + enDiez(d - cerca) : cerca - enDiez(cerca - d);
      nuevas[puesto] = { de, a };
      if (de === a) return `<span>${ch}</span>`;
      const primero = Math.floor(Math.min(de, a));
      const renglones = Array.from({ length: Math.ceil(Math.max(de, a)) - primero + 1 }, (_, i) => (nace && primero + i === de ? " " : enDiez(primero + i)));
      nuevas[puesto].en = (p) => ({ transform: `translateY(${((primero - p) / renglones.length) * 100}%)` });
      return `<span class="ob-rodillo__digito"><span class="ob-rodillo__sombra">${ch}</span><span class="ob-rodillo__cinta" data-puesto="${puesto}">${renglones.join("\n")}</span></span>`;
    });
    el.innerHTML = `<span class="ob-solo-lector">${texto}</span><span class="ob-rodillo" aria-hidden="true">${html.join("")}</span>`;
    cintas = nuevas;
    // Se asientan de izquierda a derecha: primero lo que más pesa
    $$("[data-puesto]", el).forEach((cinta, i) => {
      const c = nuevas[cinta.getAttribute("data-puesto")];
      c.viaje = animar(cinta, [c.en(c.de), c.en(c.a)], { ...viaje, delay: i * 30 });
    });
    Promise.all(nuevas.map((c) => c.viaje?.finished)).then(() => cintas === nuevas && quieta(), () => {});
  };
  /** Al estrenarse da unas vueltas: las unidades, más que los miles. */
  const entrar = () => {
    const digitos = Array.from(decir(actual).replace(/\D/g, ""), Number);
    rodar(digitos.map((d, i) => d - Math.min(9, 3 + i * 2)).reverse(), true);
  };
  /** Compara con la última vez que viste esta cuenta, lo dice en el contexto y guarda la de ahora. */
  const recordar = () => {
    const clave = el.getAttribute("data-recordar");
    if (!clave || vacia(actual)) return null;
    if (!recuerdos.has(clave)) {
      let guardado = null;
      try {
        guardado = JSON.parse(almacen.leer(CLAVE_CIFRA + clave));
      } catch {
        /* lo guardado no se entiende: es como si no la hubieras visto */
      }
      recuerdos.set(clave, guardado);
    }
    almacen.guardar(CLAVE_CIFRA + clave, JSON.stringify({ v: actual, t: Date.now() }));
    const antes = recuerdos.get(clave);
    const contexto = $(".ob-cifra__contexto", el.closest(".ob-cifra") || el);
    if (contexto) $("[data-ob-cambio]", contexto)?.remove();
    if (!antes || !contexto || antes.v === actual) return antes;
    const cambio = actual - antes.v;
    const bueno = el.getAttribute("data-bueno");
    const tonoDe = bueno ? ` data-tono="${cambio > 0 === (bueno === "sube") ? "verde" : "rojo"}"` : "";
    const sigue = contexto.textContent.trim() ? "· " : "";
    contexto.insertAdjacentHTML("beforeend", `<span data-ob-cambio>${sigue}<span class="ob-delta"${tonoDe}>${cambio > 0 ? "+" : ""}${formatear(cambio, decimales())}</span> ${desdeCuando(antes.t)}</span>`);
    return antes;
  };
  const ver = (sinRodar) => {
    if (vista) return;
    vista = true;
    const antes = recordar();
    if (sinRodar || vacia(actual) || reducido() || antes?.v === actual) quieta();
    else if (antes) rodar(porDonde(antes.v), crece(antes.v));
    else entrar();
  };
  // Mientras no se ha visto ocupa su sitio; rueda al entrar en pantalla
  const esperar = () => (el.innerHTML = `<span class="ob-solo-lector">${decir(actual)}</span><span aria-hidden="true" style="visibility:hidden">${decir(actual)}</span>`);

  el.__obCifra = {
    ver: () => ver(true),
    valor: () => actual,
    reproducir: () => vista && !vacia(actual) && !reducido() && entrar(),
    fijar(valor) {
      if (valor !== actual) {
        const [antes, van] = [actual, porDonde(actual)];
        actual = valor;
        ahondar(valor);
        if (!vista) return esperar();
        if (vacia(valor) || vacia(antes) || reducido() || !visible(el)) quieta();
        else rodar(van, crece(antes));
      }
      if (vista) recordar();
    }
  };
  const dado = el.getAttribute("data-ob-cifra");
  actual = dado === "" ? leerNumero(el.textContent) : Number(dado);
  ahondar(actual);
  esperar();
  const ojo = new IntersectionObserver((e) => {
    if (!e.some((x) => x.isIntersecting)) return;
    ojo.disconnect();
    ver();
  });
  ojo.observe(el);
  // La que recuerda espera a que la mires: rodar es su manera de decir cuánto cambió
  pasarTurno(el, () => el.hasAttribute("data-recordar") || ver(true));
}
/** Cambia el valor de una cifra con rodillo: Obsidiana.cifra(el, 3412875). Con { quieta: true } no rueda al estrenarse. */
O.cifra = (cual, valor, { quieta } = {}) => {
  const el = elemento(cual);
  if (!el) return;
  if (el.__obCifra) el.__obCifra.fijar(valor);
  else {
    el.setAttribute("data-ob-cifra", valor);
    iniciar(el);
  }
  if (quieta) el.__obCifra.ver();
};
// En papel salen todas, también las que nadie alcanzó a ver
doc.addEventListener("ob:imprimir", () => $$("[data-ob-cifra]").forEach((el) => el.__obCifra?.ver()));

/* ========================================================================================== */
/* Entrada escalonada y repetición de animaciones                                                */
/* ========================================================================================== */
/*
 * .ob-escalonar (movimiento.css): solo la primera vez que la lista aparece. Al terminar el último
 * hijo se quita la clase y queda data-ob-escalonado="hecho": volver a la vista no la repite.
 */
function escalonar(el, repetir) {
  if (!repetir && el.getAttribute("data-ob-escalonado") === "hecho") return;
  const hijos = Array.from(el.children);
  if (!hijos.length) return;
  const pasos = parseInt(getComputedStyle(raiz).getPropertyValue("--escalonado-pasos"), 10) || 8;
  hijos.forEach((h, i) => h.style.setProperty("--ob-i", Math.min(i, pasos - 1)));
  el.__obEscalonar?.abort();
  const control = (el.__obEscalonar = new AbortController());
  el.removeAttribute("data-ob-escalonado");
  el.classList.remove("ob-escalonar");
  reflujo(el);
  el.classList.add("ob-escalonar");
  el.addEventListener(
    "animationend",
    (e) => {
      if (e.target !== hijos.at(-1) || e.animationName !== "ob-entrar-corto") return;
      control.abort();
      el.classList.remove("ob-escalonar");
      el.setAttribute("data-ob-escalonado", "hecho");
      hijos.forEach((h) => h.style.removeProperty("--ob-i"));
    },
    { signal: control.signal }
  );
}
O.escalonar = (cual) => elemento(cual) && escalonar(elemento(cual), true);
O.reanimar = (cual) => {
  const el = elemento(cual);
  if (el) [el, ...$$("*", el)].forEach((h) => getComputedStyle(h).animationName !== "none" && reanimar(h));
};

/* ========================================================================================== */
/* Tabla de datos                                                                                */
/* ========================================================================================== */
const VACIO = '<span class="ob-vacio-valor">—</span>';
const textoCelda = (td) => (td ? td.getAttribute("data-valor") ?? td.textContent.trim() : "");
const esVacia = (t) => t === "" || t === "—";
const COTEJO = new Intl.Collator("es", { numeric: true });
/** Cuántas filas caben en el documento. Con más, solo están puestas las que se ven. */
const TOPE_FILAS = 200;

/** El número que alguien escribió, también si es una cuenta («1200+300»). Null si no se entiende. */
function numeroEscrito(texto) {
  const cuenta = calcular(texto);
  if (cuenta != null) return cuenta;
  // Con un signo suelto o una letra entre dos cifras, leerNumero() pegaría los pedazos: 12a5 daría 125
  return /\d\s*(?:[-+*/×÷(]|[^\d\s.,][^]*\d)/.test(texto) ? null : leerNumero(texto);
}
/** Lo que dice una celda, para poder devolverlo. En un estado cuenta su id: el dibujo se arma de nuevo. */
const leerCelda = (td) => ({ valor: textoCelda(td), html: td.innerHTML, opcion: $(".ob-estado", td)?.getAttribute("data-estado") });
function escribirCelda(td, { valor, html, opcion }) {
  if (td.hasAttribute("data-valor")) td.setAttribute("data-valor", valor);
  const estado = opcion && $(".ob-estado", td);
  if (estado) cambiarEstado(estado, opcion, valor);
  else td.innerHTML = html;
}
/** «id:Texto» en un estado, «Texto» en una lista. */
const opcionesDeCelda = (td) =>
  (td.getAttribute("data-opciones") || "").split(",").map((op) => {
    const [id, texto = id] = op.split(":").map((x) => x.trim());
    return { id, texto, html: td.getAttribute("data-editable") === "estado" ? `<span class="ob-estado" data-estado="${escapar(id)}"><span class="ob-glifo"></span>${escapar(texto)}</span>` : escapar(texto) };
  });
const filaDeHtml = (html) => crear("tbody", "", html.trim()).firstElementChild;

/**
 * La luz pasa por una fila: un velo encima que solo cambia de opacidad. La fila no se repinta, así que
 * cuesta lo mismo con tres columnas que con veinte. Con `franja` ({ x, ancho, ya }) empieza siendo ese pedazo
 * y de ahí se estira; `ya` es que llega encendida.
 */
function pasarLuz(fila, retraso = 0, franja) {
  const caja = fila.closest(".ob-tabla-desplazable");
  if (!caja || reducido()) return;
  const v = crear("i", "ob-tabla__luz");
  v.setAttribute("aria-hidden", "true");
  v.style.cssText = `top:${fila.offsetTop}px;width:${fila.offsetWidth}px;height:${fila.offsetHeight}px`;
  caja.appendChild(v);
  const chica = franja && { transform: `translateX(${franja.x}px) scaleX(${franja.ancho / fila.offsetWidth})` };
  const a = animar(
    v,
    franja
      ? [{ ...chica, opacity: 0 }, { ...chica, opacity: 1, offset: franja.ya ? 0 : 0.24, easing: "cubic-bezier(0.3, 0, 0.1, 1)" }, { transform: "none", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 0 }]
      : [{ opacity: 0 }, { opacity: 1, offset: 0.22 }, { opacity: 0 }],
    { duration: 620, delay: retraso, easing: "ease-out" }
  );
  const fin = () => v.remove();
  a ? a.finished.then(fin, fin) : fin();
}

/* --- Medir las filas, moverlas y recorrerlas ---
   Aquí va lo que no depende de quién pone las filas: esta tabla las trae en el HTML y la del kit de React las pinta desde
   sus datos. `caja` es siempre .ob-tabla-desplazable. */
const tablaDe = (caja) => $("table.ob-tabla", caja);
const filasDe = (caja) => $$(":scope > tr[data-fila]:not([hidden])", tablaDe(caja).tBodies[0]);

/** Los bordes dicen que hay más columnas y tapan el pedazo de barra que queda junto al encabezado. */
function medirTabla(caja) {
  if (!caja.clientWidth) return;
  const tabla = tablaDe(caja);
  const ventana = caja.parentNode;
  // Si hay de qué desplazarse, la barra guarda su sitio. Cuenta lo que mide la tabla y no lo que asoma: una fila que
  // entra corriéndose sobresale un instante y sacaría una barra
  if (tabla.offsetHeight > caja.clientHeight) caja.toggleAttribute("data-corre", true);
  const { scrollLeft, clientWidth, scrollWidth, offsetWidth, clientHeight, offsetHeight } = caja;
  const barras = offsetWidth <= clientWidth ? null : offsetHeight > clientHeight ? "dos" : "una";
  // Si todo cabe a lo ancho, ninguna celda necesita ir pegada
  caja.toggleAttribute("data-cabe", scrollWidth - clientWidth <= 1);
  caja.toggleAttribute("data-desplazada", scrollLeft > 0);
  $(":scope > .ob-tabla__sombra-derecha", ventana).toggleAttribute("data-visible", scrollLeft + clientWidth < scrollWidth - 1);
  if (ventana.getAttribute("data-con-barra") !== barras) barras ? ventana.setAttribute("data-con-barra", barras) : ventana.removeAttribute("data-con-barra");
  // Lo que miden el encabezado y los totales, para que la barra empiece y termine en las filas
  [["--ob-cabeza", tabla.tHead], ["--ob-totales", tabla.tFoot]].forEach(([nombre, el]) => {
    const alto = `${el?.offsetHeight || 0}px`;
    if (ventana.style.getPropertyValue(nombre) !== alto) ventana.style.setProperty(nombre, alto);
  });
}

/**
 * De cuál a cuál fila se ponen cuando son muchas: las de la ventana y otro tanto antes y después. Mientras `puesto`, el
 * tramo de ahora, no esté por acabarse, sigue siendo ese: al desplazar no se rehace en cada cuadro.
 */
function tramoDe(caja, total, alto, puesto) {
  const caben = Math.ceil((caja.clientHeight || 600) / alto);
  const primera = limitar(Math.floor(caja.scrollTop / alto), 0, Math.max(0, total - caben));
  const sobra = Math.ceil(caben / 2);
  if (puesto && (primera - sobra >= puesto[0] || !puesto[0]) && (primera + caben + sobra <= puesto[1] || puesto[1] === total)) return puesto;
  return [Math.max(0, primera - caben), Math.min(total, primera + caben * 2)];
}

/**
 * Mira dónde está cada fila y devuelve cómo llevarlas, después del cambio, de donde estaban a donde quedaron. Solo se
 * miden y se animan las puestas. La que estaba lejos sale de una fila más allá, por su lado. Si iban de camino, siguen
 * desde donde se ven. Con `estreno` no había ninguna: entran todas, en cadena.
 */
function mirarFilas(caja, estreno) {
  if (reducido() || !visible(caja)) return () => {};
  const marco = caja.getBoundingClientRect();
  const seVe = (r) => r.height > 0 && r.bottom > marco.top && r.top < marco.bottom;
  const antes = new Map(estreno ? [] : filasDe(caja).map((f) => [f, f.getBoundingClientRect()]));
  caja.__obPosar?.();
  return () => {
    const pasos = filasDe(caja)
      .map((f) => [f, f.getBoundingClientRect(), antes.get(f)])
      // También la que se veía y queda justo por fuera: sale corriéndose, no desaparece
      .filter(([, r, de]) => seVe(r) || (de && seVe(de) && Math.abs(de.top - r.top) < marco.height))
      .map(([f, r, de]) => [f, de?.height ? (seVe(de) ? de.top - r.top : limitar(de.top - r.top, -r.height, r.height)) : null])
      .filter(([, dy]) => dy === null || Math.abs(dy) >= 1);
    if (!pasos.length) return;
    const cuerpo = tablaDe(caja).tBodies[0];
    // Una fila que viaja por debajo de la última no tiene que sacar una barra de desplazamiento
    if (!caja.hasAttribute("data-corre")) caja.style.overflowY = "hidden";
    cuerpo.setAttribute("data-viajando", "");
    const op = { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") };
    const lejos = Math.max(...pasos.map(([, dy]) => Math.abs(dy)));
    let entran = 0;
    // Las que no estaban entran en cadena. Si ya había otras, asoman desde el primer momento: la tabla nunca queda vacía
    const [nace, cada] = antes.size ? [0.3, 9] : [0, 22];
    const viajes = pasos.map(([f, dy]) => {
      // Con "both", posar() las suelta juntas: si cada una soltara su capa al terminar, la tabla se repintaría por cada fila
      if (dy === null) return [f, animar(f, [{ opacity: nace, translate: "0 5px" }, { opacity: 1, translate: "0 0" }], { duration: tiempo("--t-vista", 240), delay: cada * Math.min(entran++, 8), fill: "both", easing: curva("--curva") })];
      // La que más camina pasa por encima de las demás. Se escribe aparte: dentro de la animación la sacaría de la gráfica
      f.style.zIndex = Math.ceil((40 * Math.abs(dy)) / lejos);
      return [f, animar(f, [{ translate: `0 ${dy}px` }, { translate: "0 0" }], op)];
    });
    const posar = (caja.__obPosar = () => {
      caja.__obPosar = null;
      viajes.forEach(([f, a]) => {
        a?.cancel();
        f.style.zIndex = "";
      });
      cuerpo.removeAttribute("data-viajando");
      caja.style.overflowY = "";
    });
    Promise.allSettled(viajes.map(([, a]) => a?.finished)).then(() => caja.__obPosar === posar && posar());
  };
}

/** De las que se crean se encarga aterrizar(): dejan la entrada de las demás y se miden donde quedan, no 5 px más abajo. */
const asentar = (filas) => filas.forEach((f) => f.getAnimations().forEach((a) => a.cancel()));
/** De dónde sale algo que viaja: el texto de una celda, un elemento o un { rect, cara }. Se mide antes de que nada cambie. */
function salidaDe(cosa) {
  if (!cosa || cosa.rect) return cosa || null;
  const celda = cosa.matches("td") && doc.createRange();
  if (celda) celda.selectNodeContents(cosa);
  return { rect: (celda || cosa).getBoundingClientRect(), cara: celda ? "var(--acento-suave)" : comoSeVe(cosa).cara };
}

/**
 * Las filas nuevas ya están en su sitio, arriba. Lo que las creó viaja hasta la primera y se vuelve su luz: una ventana
 * se recoge en una franja de su ancho, un botón cae con el suyo. De ahí la luz se estira, entran los datos y el guion
 * pasa bajo la referencia. Si son varias, en cadena.
 */
function aterrizar(nuevas, salida, conVentana) {
  asentar(nuevas);
  const a = nuevas[0].getBoundingClientRect();
  if (reducido() || !a.width) return;
  const de = salida?.rect;
  let franja = null;
  let toca = 0;
  if (de?.width) {
    const ancho = Math.min(de.width, a.width);
    franja = { ancho, x: conVentana ? (a.width - ancho) / 2 : limitar(de.left - a.left, 0, a.width - ancho), ya: !conVentana };
    toca = conVentana ? 110 : tiempo("--t-ventana", 380);
    const sitio = { left: a.left + franja.x, top: a.top, width: ancho, height: a.height };
    if (!conVentana) viajar(de, sitio, { cara: salida.cara, llega: "linear-gradient(var(--acento-suave), var(--acento-suave)), var(--sup-1)", radio: 4, duracion: toca });
  }
  nuevas.forEach((fila, i) => {
    const cuando = toca + i * 50;
    pasarLuz(fila, cuando, i ? null : franja);
    const entra = cuando + (conVentana ? 210 : 40);
    animar(fila, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: entra, fill: "backwards", easing: "ease-out" });
    const codigo = $(":scope > td[data-codigo]", fila);
    if (codigo) setTimeout(() => subrayar(codigo), entra + 90);
  });
}
/** El guion pasa bajo una celda y se va: lo que dice acaba de quedar. */
function subrayar(td) {
  marcarCelda(td, "guardada");
  setTimeout(() => td.hasAttribute("data-guardada") && marcarCelda(td), 1140);
}

/**
 * La luz sale de una fila y recorre las demás. `alPasar(fila)` corre justo cuando le llega a cada una: el cambio se ve
 * viajar en vez de aparecer de golpe. `todas` dice en qué puesto va cada una; `desde`, de cuál sale (si no, de la última
 * que se ve).
 */
function recorrerFilas(marco, todas, cuales, alPasar, desde) {
  if (reducido()) return cuales.forEach((f) => alPasar?.(f));
  const puesto = new Map(todas.map((f, i) => [f, i]));
  const caja = marco.getBoundingClientRect();
  // Primero se mide cuáles se ven: solo a esas les pasa la luz
  const seVen = new Set(cuales.filter((f) => f.isConnected && f.getBoundingClientRect().bottom > caja.top && f.getBoundingClientRect().top < caja.bottom));
  const centro = puesto.get(desde) ?? puesto.get([...seVen].at(-1)) ?? 0;
  cuales.forEach((f) => {
    const espera = Math.min(14, Math.abs((puesto.get(f) ?? 0) - centro)) * 14;
    if (seVen.has(f)) pasarLuz(f, espera);
    f.__obLuz = performance.now() + espera + 90; // O.estado() espera a que le llegue
    setTimeout(() => alPasar?.(f), espera + 90);
  });
}

/**
 * Elegir arrastrando por las casillas: se llama con el pointerdown. Cerca de un borde la tabla corre sola. Avisa la fila
 * de la que se sale, cada una a la que se llega y dónde terminó.
 */
function arrastrarCasillas(e, caja, { alEmpezar, alPasar, alSoltar }) {
  const inicio = e.target.closest("td[data-elegir]")?.parentNode;
  if (!inicio || e.button || e.shiftKey || e.pointerType === "touch") return;
  const { tHead, tFoot, tBodies } = tablaDe(caja);
  const control = new AbortController();
  let y = e.clientY;
  let hasta = inicio;
  let salio = false;
  let cuadro = 0;
  let antes = 0;
  const campo = () => ({ arriba: tHead.getBoundingClientRect().bottom, abajo: tFoot?.getBoundingClientRect().top ?? caja.getBoundingClientRect().bottom });
  const seguir = ({ arriba, abajo }) => {
    const f = doc.elementFromPoint(e.clientX, limitar(y, arriba + 2, abajo - 2))?.closest("tr[data-fila]");
    if (!f || f === hasta || !tBodies[0].contains(f)) return;
    if (!salio) alEmpezar(inicio);
    salio = true;
    hasta = f;
    alPasar(f);
  };
  const correr = (ahora) => {
    const c = campo();
    const fuera = Math.min(0, y - c.arriba - 16) + Math.max(0, y - c.abajo + 16);
    const donde = caja.scrollTop;
    caja.scrollTop += (limitar(fuera, -70, 70) * 13 * Math.min(64, ahora - (antes || ahora - 16))) / 1000;
    antes = ahora;
    seguir(c);
    cuadro = fuera && caja.scrollTop !== donde ? requestAnimationFrame(correr) : 0;
  };
  const { signal } = control;
  doc.addEventListener(
    "pointermove",
    (ev) => {
      y = ev.clientY;
      seguir(campo());
      if (cuadro || !salio) return;
      antes = 0;
      cuadro = requestAnimationFrame(correr);
    },
    { signal }
  );
  ["pointerup", "pointercancel"].forEach((t) =>
    doc.addEventListener(
      t,
      () => {
        control.abort();
        cancelAnimationFrame(cuadro);
        if (salio) alSoltar(hasta);
      },
      { signal }
    )
  );
}

/** Lo que queda recortado se lee completo al pasar; lo que cabe no saca letrero. */
function leerRecortado(e) {
  const celda = e.target.closest("td, th");
  if (!celda) return;
  const caja = $(".ob-tabla__celda-fija, .ob-tabla__orden-texto", celda) || celda;
  if (caja.scrollWidth > caja.clientWidth + 1 && !celda.hasAttribute("data-editando")) celda.title = caja.textContent.trim();
  else celda.removeAttribute("title");
}

/** Un renglón de fichas que aparece en el encabezado: se desenrolla. Las filas bajan pegadas a su borde. */
function desenrollar(renglon) {
  if (!reducido()) animar(renglon.firstElementChild, [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") });
}

function iniciarTabla(marco) {
  const desp = $(".ob-tabla-desplazable", marco);
  const tabla = $("table.ob-tabla", marco);
  if (!desp || !tabla) return;
  const cuerpo = tabla.tBodies[0];
  const ths = $$("thead th", tabla);
  const conCasillas = ths.some((th) => th.hasAttribute("data-elegir"));
  const nombreDeColumna = (i) => ($(".ob-tabla__orden-texto", ths[i]) || ths[i])?.textContent.trim() || "Valor";
  const idDeColumna = (i) => ths[i]?.getAttribute("data-id") || nombreDeColumna(i);
  const idDe = (f) => f.getAttribute("data-id") || asegurarId(f, "fila");
  /** Cómo se llama una fila para una persona: lo primero que dice, «PE-26014» o «Altamira». */
  const nombreDeFila = (f) => Array.from(f.cells, textoCelda).find((t) => !esVacia(t)) || "";
  const casillaDe = (f) => $(":scope > td[data-elegir] input", f);
  const editablesDe = (f) => $$(":scope > td[data-editable]", f);

  let lista = []; // todas las filas, en su orden
  let vistas = []; // las que pasan el filtro
  let original = []; // como venían, para volver a ese orden
  const filas = () => vistas;
  const puestas = () => $$(":scope > tr[data-fila]:not([hidden])", cuerpo);

  /* --- La ventana y su sombra, si no vienen en el HTML --- */
  let ventana = desp.parentNode.classList.contains("ob-tabla-ventana") ? desp.parentNode : null;
  if (!ventana) {
    ventana = crear("div", "ob-tabla-ventana");
    desp.before(ventana);
    ventana.appendChild(desp);
  }
  if (!$(".ob-tabla__sombra-derecha", ventana)) {
    const sombra = crear("span", "ob-tabla__sombra-derecha");
    sombra.setAttribute("aria-hidden", "true");
    desp.before(sombra);
  }
  const medirBordes = () => medirTabla(desp);

  /* --- Qué filas están puestas ---
     Cada fila en el documento pesa al ordenar, al filtrar y al pintar. Hasta TOPE_FILAS van todas, y Ctrl F
     las encuentra. Con más, quedan las de la ventana y otro tanto antes y después; lo demás es un hueco de
     la misma altura. Diez mil filas pesan lo que cuarenta. Pide filas del mismo alto. */
  let imprimiendo = false;
  let tramoPuesto = null; // de cuál a cuál de `vistas` están puestas, cuando son muchas
  let altoPuesto = 0;
  const muchas = () => lista.length > TOPE_FILAS && !imprimiendo;
  const altoDeFila = () => puestas()[0]?.getBoundingClientRect().height || parseFloat(getComputedStyle(tabla).getPropertyValue("--alto-fila")) || 46;
  /** Un renglón vacío que guarda el sitio de lo que no está. Cada uno se vuelve a usar por su nombre. */
  const huecos = {};
  const hueco = (cual, alto) => {
    if (!huecos[cual]) {
      huecos[cual] = crear("tr", "ob-tabla__hueco", `<td colspan="${ths.length}"></td>`);
      huecos[cual].setAttribute("aria-hidden", "true");
    }
    huecos[cual].firstElementChild.style.height = alto;
    return huecos[cual];
  };
  /** Deja el cuerpo con estas filas, en este orden, tocando solo lo que cambia. */
  const colocar = (hijos) => {
    // Con totales, un último renglón toma el alto que sobre: con pocas filas el total sigue abajo, en su sitio
    if (totales.length) hijos = [...hijos, hueco("fondo", "100%")];
    const quedan = new Set(hijos);
    Array.from(cuerpo.children).forEach((f) => !quedan.has(f) && f.matches("[data-fila], .ob-tabla__hueco, .ob-tabla__nada") && f.remove());
    let previa = null;
    hijos.forEach((f) => {
      if ((previa ? previa.nextElementSibling : cuerpo.firstElementChild) !== f) previa ? previa.after(f) : cuerpo.prepend(f);
      previa = f;
    });
    hijos.forEach((f) => f.hasAttribute("data-fila") && preparar(f));
  };
  const montar = (forzar) => {
    if (!muchas()) {
      tramoPuesto = null;
      return colocar(lista);
    }
    const alto = altoDeFila();
    const puesto = !forzar && alto === altoPuesto ? tramoPuesto : null;
    const tramo = tramoDe(desp, vistas.length, alto, puesto);
    if (tramo === puesto) return;
    tramoPuesto = tramo;
    altoPuesto = alto;
    const [desde, hasta] = tramo;
    const indices = Array.from({ length: hasta - desde }, (_, k) => desde + k);
    // La fila que tiene el foco nunca se quita: ahí se está escribiendo
    const conFoco = vistas.indexOf($(":scope > tr:focus-within", cuerpo));
    if (conFoco >= 0 && conFoco < desde) indices.unshift(conFoco);
    else if (conFoco >= hasta) indices.push(conFoco);
    const hijos = [];
    let fin = 0;
    let saltos = 0;
    const saltar = (n) => n && hijos.push(hueco(saltos++, `${n * alto}px`));
    indices.forEach((k) => {
      saltar(k - fin);
      hijos.push(vistas[k]);
      vistas[k].setAttribute("aria-rowindex", k + 2);
      fin = k + 1;
    });
    saltar(vistas.length - fin);
    tabla.setAttribute("aria-rowcount", vistas.length + 1);
    colocar(hijos);
  };
  const medir = () => {
    medirBordes();
    if (muchas()) montar();
  };
  desp.addEventListener("scroll", medir, { passive: true });
  const ojo = new ResizeObserver(medir);
  [desp, tabla].forEach((el) => ojo.observe(el));

  /* --- Preparar una fila: casilla, celdas vacías, teclado y si está elegida --- */
  let conTab = null; // la única fila a la que llega Tab
  const ponerTab = (f) => {
    if (conTab && conTab !== f) conTab.tabIndex = -1;
    conTab = f;
    if (f) f.tabIndex = 0;
  };
  let ultima = null; // la última que se abrió: al volver se sabe cuál era
  const abrible = () => marco.hasAttribute("data-seleccionable") || vistas.some((f) => f.hasAttribute("data-ob-abrir"));
  let seAbren = false;
  const preparar = (f) => {
    if (f !== conTab && f.getAttribute("tabindex") !== "-1") f.tabIndex = -1;
    f.toggleAttribute("data-abrible", seAbren);
    f.toggleAttribute("data-ultima", idDe(f) === ultima);
    Array.from(f.cells).forEach((td) => {
      if (td.hasAttribute("data-elegir")) {
        if (!td.firstElementChild) td.innerHTML = casilla('tabindex="-1" aria-label="Elegir fila"');
        return;
      }
      if (td.hasAttribute("data-editable") && !td.hasAttribute("tabindex")) td.tabIndex = -1;
      if (td.textContent.trim() || td.classList.contains("ob-tabla__celda-completa")) return;
      const caja = $(":scope > .ob-tabla__celda-fija", td) || td;
      if (!caja.children.length) caja.innerHTML = VACIO;
    });
    if (elegidos.has(idDe(f))) elegidos.set(idDe(f), f); // la aplicación pudo hacerla de nuevo
    pintarFila(f);
  };
  tabla.addEventListener("pointerover", leerRecortado);

  /* --- Cambiar las filas: cada una va de su sitio al nuevo --- */
  const mover = (cambio, quieta) => {
    const llevar = quieta ? null : mirarFilas(desp);
    cambio();
    llevar?.();
  };
  /** Después de tocar `lista`: qué filas pasan, cuáles se ponen y cuánto suman. */
  let filtrada = false;
  let filaNada = null;
  const repartir = () => {
    vistas = lista.filter((f) => !f.hidden);
    seAbren = abrible();
    // Si las columnas caben se sabe sin filas: preguntarlo antes evita calcular el estilo de las celdas dos veces
    if (!cuerpo.childElementCount) medirBordes();
    montar(true);
    if (filtrada && !vistas.length) {
      filaNada ??= crear(
        "tr",
        "ob-tabla__nada",
        `<td class="ob-tabla__celda-completa" colspan="${ths.length}"><div class="ob-vacio ob-vacio--compacto">${O.vacio.dibujo("busqueda")}<div class="ob-vacio__textos"><p class="ob-vacio__titulo">Nada coincide</p><p class="ob-vacio__descripcion">Prueba con menos letras o quita algún filtro.</p></div></div></td>`
      );
      cuerpo.prepend(filaNada);
    } else filaNada?.remove();
    if (!conTab?.isConnected || conTab.hidden) ponerTab(puestas()[0] || null);
    pintarEleccion(false);
    medirBordes();
  };
  /** La aplicación cambió el cuerpo por su cuenta: lo que haya ahora es la lista. */
  const actualizar = () => {
    const hay = $$(":scope > tr[data-fila]", cuerpo);
    const conocidas = new Set(lista);
    // Con muchas filas lo puesto es solo una parte: que falten no dice nada, que aparezca una nueva sí
    if (hay.some((f) => !conocidas.has(f)) || (!tramoPuesto && hay.length !== lista.length)) {
      original = hay;
      lista = enOrden(hay);
      filtrada = false;
    } else if (!tramoPuesto) lista = hay;
    repartir();
  };
  const poner = (nuevas, quieta) =>
    mover(() => {
      lista = enOrden(nuevas);
      original = nuevas;
      filtrada = true;
      desp.scrollTop = 0;
      repartir();
    }, quieta);
  const filtrar = (pasa, quieta) => {
    const conFoco = desp.contains(doc.activeElement) && doc.activeElement.closest("tr[data-fila]");
    mover(() => {
      lista.forEach((f) => (f.hidden = !pasa(f)));
      filtrada = true;
      desp.scrollTop = 0;
      repartir();
    }, quieta);
    // Si se fue la fila que tenía el foco, sigue en la primera que queda: con el teclado no se pierde el sitio
    if (conFoco && conFoco.hidden) enfocar($("tr[data-fila][tabindex='0']", desp));
  };

  /* --- Sumar: las columnas con data-suma, de lo que se ve o de lo elegido --- */
  const sumables = ths.flatMap((th, i) => (th.hasAttribute("data-suma") ? [i] : []));
  // Una fila con data-no-suma (un pedido anulado) se ve, pero no cuenta
  const sumar = (l, i) => l.reduce((s, f) => s + (f.hasAttribute("data-no-suma") ? 0 : leerNumero(textoCelda(f.cells[i])) || 0), 0);
  const sumaDe = (i) => {
    if (elegidos.size && !todas) return sumar([...elegidos.values()], i);
    const dicha = ths[i].getAttribute("data-suma-total"); // con páginas, el total lo sabe la aplicación
    return dicha != null ? Number(dicha) : sumar(vistas, i);
  };
  const totales = $$("tfoot td[data-total]", tabla).map((td) => {
    const antes = Array.from(td.parentNode.cells).slice(0, td.cellIndex);
    const cifra = crear("span");
    if (td.hasAttribute("data-decimales")) cifra.setAttribute("data-decimales", td.getAttribute("data-decimales"));
    td.replaceChildren(cifra);
    return { cifra, fijos: td.hasAttribute("data-decimales"), i: antes.reduce((n, c) => n + c.colSpan, 0) };
  });
  marco.toggleAttribute("data-con-totales", totales.length > 0);
  /** Los decimales que traen los números de la columna, hasta dos: un total no redondea lo que suma. */
  const decimalesDe = (i) => ths[i].getAttribute("data-decimales") ?? Math.min(2, Math.max(0, ...vistas.slice(0, TOPE_FILAS).map((f) => (textoCelda(f.cells[i]).match(/,(\d+)$/) || ["", ""])[1].length)));
  const pintarSumas = () => {
    totales.forEach(({ cifra, fijos, i }) => {
      if (!fijos) cifra.setAttribute("data-decimales", decimalesDe(i));
      O.cifra(cifra, sumaDe(i));
    });
    tabla.tFoot?.toggleAttribute("data-elegidas", todas || elegidos.size > 0);
    const n = elegidos.size && !todas ? elegidos.size : vistas.length; // si la suma es de lo elegido, la cuenta también
    $$("[data-ob-cuantas]", marco).forEach((el) => (el.textContent = n === lista.length ? formatear(n, 0) : `${formatear(n, 0)} de ${formatear(lista.length, 0)}`));
  };

  /* --- Elegir varias: la elección vive por id, así sobrevive a paginar y a filtrar --- */
  const elegidos = new Map(); // id → fila, también las que ya no se ven: se suman y se copian
  let todas = false;
  let ancla = null; // de dónde sale un tramo: { fila, si, antes, hasta }
  let casillaTodas = null;
  const total = () => Number(marco.getAttribute("data-total")) || vistas.length;
  const cuantas = () => (todas ? total() : elegidos.size);
  const estaElegida = (f) => todas || elegidos.has(idDe(f));
  const pintarFila = (f) => {
    if (!conCasillas) return;
    casillaDe(f).checked = estaElegida(f);
    f.setAttribute("aria-selected", String(estaElegida(f)));
  };
  const pintarEleccion = (avisar = true) => {
    if (conCasillas) {
      puestas().forEach(pintarFila);
      const n = vistas.filter(estaElegida).length;
      casillaTodas.checked = n > 0 && n === vistas.length;
      casillaTodas.indeterminate = n > 0 && n < vistas.length;
    }
    pintarSumas();
    if (!avisar) return;
    if (cuantas()) copiable(marco, paraCopiar, true);
    emitir(marco, "eleccion", {
      ids: [...elegidos.keys()], todas, cuenta: cuantas(), total: total(),
      sumas: sumables.map((i) => ({ unidad: ths[i].getAttribute("data-suma"), valor: cuantas() ? sumaDe(i) : 0, decimales: decimalesDe(i) }))
    });
  };
  const elegir = (cuales, si) => {
    if (todas && !si) {
      // De «todas» se pasa a las que están aquí menos la que se quitó
      todas = false;
      vistas.forEach((f) => elegidos.set(idDe(f), f));
    }
    cuales.forEach((f) => (si ? elegidos.set(idDe(f), f) : elegidos.delete(idDe(f))));
    pintarEleccion();
  };
  const soltar = () => {
    elegidos.clear();
    todas = false;
    ancla = null;
    pintarEleccion();
  };
  const anclar = (fila, si) => (ancla = { fila, si, antes: new Map(elegidos), hasta: fila });
  /** Lleva el tramo desde el ancla hasta una fila. Lo que queda por fuera vuelve a como estaba. */
  const estirar = (hasta) => {
    const [i, j] = [vistas.indexOf(ancla.fila), vistas.indexOf(hasta)].sort((x, y) => x - y);
    elegidos.clear();
    ancla.antes.forEach((f, id) => elegidos.set(id, f));
    ancla.hasta = hasta;
    elegir(i < 0 ? [hasta] : vistas.slice(i, j + 1), ancla.si);
  };
  const tocar = (fila, conMayus) => {
    if (conMayus && ancla) return estirar(fila);
    const si = !estaElegida(fila);
    elegir([fila], si);
    anclar(fila, si);
  };
  if (conCasillas) {
    // Elegir varias filas es de una cuadrícula, no de una tabla que solo se lee
    tabla.setAttribute("role", "grid");
    tabla.setAttribute("aria-multiselectable", "true");
    const th = ths.find((x) => x.hasAttribute("data-elegir"));
    th.innerHTML = casilla('aria-label="Elegir todas las filas"');
    casillaTodas = $("input", th);
    casillaTodas.addEventListener("change", () => elegir(vistas, casillaTodas.checked));
  }

  /* --- Elegir arrastrando por las casillas --- */
  let arrastro = false; // el clic que cierra un arrastre no cuenta
  cuerpo.addEventListener("pointerdown", (e) =>
    arrastrarCasillas(e, desp, {
      alEmpezar(fila) {
        arrastro = true;
        anclar(fila, !estaElegida(fila));
      },
      alPasar: estirar,
      alSoltar(fila) {
        focoEnFila(fila); // Ctrl C, Escape o las flechas siguen desde ahí
        setTimeout(() => (arrastro = false));
      }
    })
  );
  // Con Mayús el navegador seleccionaría el texto del tramo
  cuerpo.addEventListener("mousedown", (e) => e.shiftKey && conCasillas && e.preventDefault());

  /* --- Moverse y abrir --- */
  /** Deja una fila a la vista, aunque no estuviera puesta. */
  const asomar = (fila) => {
    if (!fila.isConnected) {
      desp.scrollTop = vistas.indexOf(fila) * altoDeFila() - desp.clientHeight / 2;
      montar();
    }
    fila.scrollIntoView({ block: "nearest" });
  };
  const focoEnFila = (fila) => {
    asomar(fila);
    ponerTab(fila);
    enfocar(fila);
  };
  const focoEnCelda = (td) => {
    if (!td) return;
    asomar(td.parentNode);
    ponerTab(td.parentNode);
    enfocar(td);
    td.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  /** La celda que se edita después (o antes) de esta, aunque esté en otra fila. */
  const vecina = (td, paso) => {
    const aqui = editablesDe(td.parentNode);
    const otra = aqui[aqui.indexOf(td) + paso];
    const fila = otra ? null : vistas[vistas.indexOf(td.parentNode) + paso];
    return otra || (fila && editablesDe(fila).at(paso > 0 ? 0 : -1));
  };
  const abrirFila = (fila) => {
    const rect = fila.getBoundingClientRect();
    ultima = idDe(fila);
    puestas().forEach((f) => f.toggleAttribute("data-ultima", f === fila));
    if (marco.hasAttribute("data-seleccionable") && !conCasillas) {
      puestas().forEach((f) => {
        f.toggleAttribute("data-seleccionada", f === fila);
        if (f === fila) f.setAttribute("aria-selected", "true");
        else f.removeAttribute("aria-selected");
      });
    }
    emitir(marco, "abrir", { fila, id: fila.getAttribute("data-id"), origen: fila, rect });
    const destino = fila.getAttribute("data-ob-abrir");
    if (destino) abrirModal(destino, { disparador: fila });
  };
  cuerpo.addEventListener("click", (e) => {
    const fila = e.target.closest("tr[data-fila]");
    if (!fila) return;
    if (arrastro) return e.preventDefault();
    // Con Mayús o Ctrl, toda la fila hace de casilla
    if (e.target.closest("td[data-elegir]") || (conCasillas && (e.shiftKey || e.ctrlKey || e.metaKey))) {
      tocar(fila, e.shiftKey);
      ponerTab(fila);
      return enfocar(fila);
    }
    if (e.target.closest("button, a, input, label, select, textarea")) return;
    ponerTab(fila);
    if (e.target.closest("td[data-editable]")) return; // ahí se escribe
    if (seAbren) abrirFila(fila);
  });

  /* --- Guardar: la celda dice en qué va ---
     Quien escucha ob:editar llama a esperar(promesa) y el guion cuenta lo demás: parpadea mientras sube, se
     estira al quedar guardada y se parte en rojo si falló; ahí vuelve el valor de antes. Sin red, el valor
     se queda y sube solo al volver. Si nadie llama a esperar(), queda guardada de una vez. */
  const guardar = (td, antes, ahora, esVuelta) => {
    const fila = td.parentNode;
    const devolver = (firme) => {
      escribirCelda(td, firme);
      pintarSumas();
    };
    guardarCambio(td, {
      que: `${nombreDeColumna(td.cellIndex)} de ${nombreDeFila(fila)}`,
      antes,
      deshacer: !esVuelta && (() => guardar(td, ahora, antes, true)),
      subir(firme) {
        marcarCelda(td);
        escribirCelda(td, ahora);
        let promesa = null;
        emitir(marco, "editar", {
          fila, id: fila.getAttribute("data-id"), columna: idDeColumna(td.cellIndex), celda: td, antes: antes.valor, valor: ahora.valor, opcion: ahora.opcion,
          numero: td.getAttribute("data-editable") === "numero" ? leerNumero(ahora.valor) : undefined,
          esperar: (p) => (promesa = p),
          devolver: () => (devolver(firme), marcarCelda(td))
        });
        pintarSumas();
        return promesa;
      },
      marcar(va, firme) {
        if (va === "fallo") devolver(firme);
        marcarCelda(td, va, ...pistaDeCambio(va, firme));
      }
    });
  };

  /* --- Edición en la celda --- */
  const editar = (td, letra) => {
    if (td.hasAttribute("data-editando")) return;
    asomar(td.parentNode);
    const tipo = td.getAttribute("data-editable") || "texto";
    const antes = leerCelda(td);
    const nombre = nombreDeColumna(td.cellIndex);
    if (tipo === "lista" || tipo === "estado") {
      // La celda hace de selector: la lista cuelga de ella
      td.setAttribute("data-editando", "lista");
      window.getSelection()?.removeAllRanges(); // el doble clic deja la palabra marcada
      return elegirDeLista(td, {
        opciones: opcionesDeCelda(td),
        elegida: antes.valor,
        nombre,
        alElegir: (o) => o.texto !== antes.valor && guardar(td, antes, { valor: o.texto, html: o.html, opcion: o.id }),
        alSalir(hacia) {
          td.removeAttribute("data-editando");
          const destino = hacia && vecina(td, hacia === "atras" ? -1 : 1);
          if (destino) editar(destino);
        }
      });
    }
    const campo = crear("input", "ob-entrada ob-tabla__editor");
    campo.type = "text";
    if (tipo === "numero") campo.inputMode = "decimal";
    campo.value = letra ?? (esVacia(antes.valor) ? "" : antes.valor);
    campo.setAttribute("aria-label", `${nombre}, editando`);
    td.setAttribute("data-editando", "");
    td.removeAttribute("title");
    td.replaceChildren(campo);
    enfocar(campo);
    if (letra == null) campo.select();
    let hecho = false;
    const salir = (conservar) => {
      if (hecho) return true;
      let nuevo = campo.value.trim();
      if (conservar && tipo === "numero" && nuevo !== "") {
        const n = numeroEscrito(nuevo);
        if (n == null) {
          campo.setAttribute("aria-invalid", "true");
          return false;
        }
        nuevo = formatear(n);
      }
      hecho = true;
      ["data-editando", "data-resultado"].forEach((a) => td.removeAttribute(a));
      td.innerHTML = antes.html;
      if (conservar && nuevo !== (esVacia(antes.valor) ? "" : antes.valor)) guardar(td, antes, { valor: nuevo, html: nuevo === "" ? VACIO : escapar(nuevo) });
      return true;
    };
    const seguir = (destino) => {
      if (!salir(true)) return;
      if (destino) editar(destino);
      else enfocar(td);
    };
    campo.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        seguir(null);
      } else if (e.key === "Escape") {
        e.preventDefault();
        salir(false);
        enfocar(td);
      } else if (e.key === "Tab") {
        const destino = vecina(td, e.shiftKey ? -1 : 1);
        if (!destino) return;
        e.preventDefault();
        seguir(destino);
      }
    });
    campo.addEventListener("input", () => {
      campo.removeAttribute("aria-invalid");
      if (tipo === "numero") asomarCuenta(td, campo.value);
    });
    campo.addEventListener("blur", () => !hecho && (salir(true) || salir(false)));
  };
  cuerpo.addEventListener("dblclick", (e) => {
    const td = e.target.closest("td[data-editable]");
    if (td) editar(td);
  });

  /* --- Teclado --- */
  cuerpo.addEventListener("keydown", (e) => {
    const td = e.target.closest("td[data-editable]");
    const fila = e.target.closest("tr[data-fila]");
    if (!fila || (e.target !== fila && e.target !== td)) return;
    const i = vistas.indexOf(fila);
    const celdas = editablesDe(fila);
    const paso = Math.max(1, Math.floor((desp.clientHeight - tabla.tHead.offsetHeight) / (fila.offsetHeight || 46)) - 1);
    const ir = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: vistas.length - 1, PageDown: i + paso, PageUp: i - paso }[e.key];
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a" && conCasillas) {
      e.preventDefault();
      return elegir(vistas, true);
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const deTexto = td && !["lista", "estado"].includes(td.getAttribute("data-editable"));
    if (ir != null) {
      e.preventDefault();
      const destino = vistas[limitar(ir, 0, vistas.length - 1)];
      if (e.shiftKey && conCasillas) {
        if (ancla?.hasta !== fila) anclar(fila, true);
        estirar(destino);
      }
      if (td) focoEnCelda(destino.cells[td.cellIndex]);
      else focoEnFila(destino);
    } else if (td) {
      const k = celdas.indexOf(td);
      if (e.key === "Enter" || e.key === "F2") {
        e.preventDefault();
        editar(td);
      } else if (e.key === "ArrowRight") focoEnCelda(celdas[k + 1]);
      else if (e.key === "ArrowLeft") (k ? focoEnCelda(celdas[k - 1]) : focoEnFila(fila));
      else if (e.key === "Escape") {
        e.preventDefault();
        focoEnFila(fila);
      } else if (deTexto && (e.key === "Delete" || e.key === "Backspace")) {
        e.preventDefault();
        if (!esVacia(textoCelda(td))) guardar(td, leerCelda(td), { valor: "", html: VACIO });
      } else if (deTexto && e.key.length === 1 && (td.getAttribute("data-editable") !== "numero" || /[\d.,=(+-]/.test(e.key))) {
        e.preventDefault();
        editar(td, e.key);
      }
    } else if (e.key === "ArrowRight" && celdas.length) {
      e.preventDefault();
      focoEnCelda(celdas[0]);
    } else if (e.key === "F2" && celdas.length) editar(celdas[0]);
    else if (e.key === " " && conCasillas) {
      e.preventDefault();
      tocar(fila);
    } else if ((e.key === "Enter" || e.key === " ") && seAbren) {
      e.preventDefault();
      abrirFila(fila);
    } else if (e.key === "Escape" && cuantas()) {
      e.preventDefault();
      soltar();
    }
  });

  /* --- Orden por columna: ascendente → descendente → como venía --- */
  /** Con qué se compara cada fila en esa columna. Null si está vacía. Se calcula una vez, no en cada comparación. */
  const clavesDe = (filas, col) => {
    const celdas = filas.map((f) => f.cells[col]);
    const textos = celdas.map(textoCelda);
    const estado = celdas.find((td) => td.getAttribute("data-editable") === "estado");
    if (estado) {
      // Un estado no va por abecedario sino en el orden de sus opciones: de lo más urgente a lo cerrado
      const orden = opcionesDeCelda(estado).map((o) => o.texto);
      return textos.map((t) => (esVacia(t) ? null : orden.indexOf(t)));
    }
    const fechas = textos.map(leerFecha);
    const numeros = textos.map((t, i) => (/\d/.test(t) && !fechas[i] && !/\p{L}{2}/u.test(t) ? leerNumero(t) : null));
    if (textos.every((t, i) => esVacia(t) || numeros[i] !== null)) return numeros;
    return textos.map((t, i) => (esVacia(t) ? null : fechas[i] || normalizar(t)));
  };
  /** Las filas como lo dice el encabezado. Si no dice nada, o si ordena la aplicación, como venían. */
  const enOrden = (filas) => {
    const col = marco.hasAttribute("data-orden-externo") ? -1 : ths.findIndex((th) => th.hasAttribute("aria-sort"));
    if (col < 0) return filas;
    const claves = clavesDe(filas, col);
    const signo = ths[col].getAttribute("aria-sort") === "descending" ? -1 : 1;
    return filas
      .map((f, i) => i)
      .sort((a, b) => {
        const [x, y] = [claves[a], claves[b]];
        if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1; // las vacías, al final siempre
        return signo * (typeof x === "number" ? x - y : COTEJO.compare(x, y));
      })
      .map((i) => filas[i]);
  };
  const ordenar = (dir) => {
    const hay = new Set(lista);
    const nuevas = dir ? enOrden(lista) : original.filter((f) => hay.has(f));
    mover(() => {
      lista = nuevas;
      desp.scrollTop = 0;
      repartir();
    });
  };
  ths.forEach((th, col) => {
    const b = $(".ob-tabla__orden", th);
    if (!b) return;
    const texto = b.textContent.trim();
    b.type = "button";
    b.innerHTML = `<span class="ob-tabla__orden-texto">${escapar(texto)}</span><span class="ob-tabla__orden-flecha" aria-hidden="true">${iconoInterno("flecha-arriba", 12)}</span>`;
    th.setAttribute("data-titulo", texto); // para el papel, que no repite un botón en cada hoja
    b.addEventListener("click", () => {
      const nuevo = { ascending: "descending", descending: null }[th.getAttribute("aria-sort")] ?? (th.hasAttribute("aria-sort") ? null : "ascending");
      ths.forEach((o) => o.removeAttribute("aria-sort"));
      if (nuevo) th.setAttribute("aria-sort", nuevo);
      if (!marco.hasAttribute("data-orden-externo")) ordenar(nuevo);
      emitir(marco, "orden", { columna: col, id: th.getAttribute("data-id") || texto, direccion: nuevo });
    });
  });

  /* --- Columnas que cambian de ancho (data-redimensionable) --- */
  if (tabla.hasAttribute("data-redimensionable")) {
    const cols = $$("colgroup col", tabla);
    const ajustar = () => {
      tabla.style.width = `max(${cols.reduce((s, c) => s + (parseFloat(c.style.width) || 120), 0)}px, 100%)`;
      medirBordes();
    };
    // Si sobraba sitio, la tabla estaba estirada: se fijan todas como se ven o al mover una brincarían las demás
    const fijar = () => {
      const anchos = ths.map((th) => th.offsetWidth);
      cols.forEach((c, i) => (c.style.width = `${anchos[i]}px`));
    };
    ths.forEach((th, i) => {
      const col = cols[i];
      if (!col || th.hasAttribute("data-elegir")) return;
      const asa = crear("span", "ob-tabla__asa");
      asa.setAttribute("aria-hidden", "true");
      th.appendChild(asa);
      asa.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        asa.setPointerCapture(e.pointerId);
        asa.setAttribute("data-activa", "");
        const x0 = e.clientX;
        const w0 = th.offsetWidth;
        fijar();
        const estirar = (ev) => {
          col.style.width = `${Math.max(64, Math.round(w0 + ev.clientX - x0))}px`;
          ajustar();
        };
        asa.addEventListener("pointermove", estirar);
        asa.addEventListener("lostpointercapture", () => {
          asa.removeAttribute("data-activa");
          asa.removeEventListener("pointermove", estirar);
        }, { once: true });
      });
      // Doble clic: el ancho justo para lo más largo que se ve
      asa.addEventListener("dblclick", () => {
        const rango = doc.createRange();
        const ancho = (nodo) => (rango.selectNodeContents(nodo), rango.getBoundingClientRect().width);
        const maximo = Math.max(ancho($(".ob-tabla__orden-texto", th) || th) + 20, ...puestas().map((f) => ancho(f.cells[i])));
        fijar();
        col.style.width = `${limitar(Math.ceil(maximo) + 28, 64, 480)}px`;
        ajustar();
      });
    });
    ajustar();
  }

  /* --- Lo que llega: una fila nueva cae arriba y las demás le abren sitio --- */
  const recibir = (cuales, { desde } = {}) => {
    const nuevas = [].concat(cuales).map((f) => (typeof f === "string" ? filaDeHtml(f) : f));
    mover(() => {
      lista = [...nuevas, ...lista];
      original = [...nuevas, ...original];
      desp.scrollTop = 0;
      repartir();
    });
    asentar(nuevas);
    ponerTab(nuevas[0]);
    const origen = elemento(desde);
    const salida = salidaDe(origen);
    const conVentana = !!modalAbierto(origen);
    if (conVentana) cerrarModal(origen, true, nuevas[0]);
    aterrizar(nuevas, salida, conVentana);
    anunciar(nuevas.length === 1 ? `Agregada: ${Array.from(nuevas[0].cells, textoCelda).filter(Boolean).slice(0, 3).join(", ")}` : `Agregadas ${nuevas.length} filas`);
    return Array.isArray(cuales) ? nuevas : nuevas[0];
  };
  /* Si las crea otra persona no se mueve lo que se está leyendo: queda un botón bajo el encabezado */
  let esperan = null; // { boton, n, alMostrar }
  const llegaron = (n, alMostrar) => {
    if (!esperan) {
      const boton = crear("button", "ob-boton ob-boton--sm ob-tabla__llegaron", '<span class="ob-cursor"></span><span></span>');
      boton.type = "button";
      boton.addEventListener("click", () => {
        const mostrar = esperan.alMostrar;
        esperan = null;
        recibir([].concat(mostrar()), { desde: boton });
        boton.remove();
      });
      esperan = { boton, n: 0 };
      ventana.appendChild(boton);
    }
    Object.assign(esperan, { n: esperan.n + n, alMostrar });
    esperan.boton.lastElementChild.textContent = `${formatear(esperan.n, 0)} ${esperan.n === 1 ? "nuevo" : "nuevos"}`;
    anunciar(`Llegaron ${esperan.boton.textContent}`);
  };

  /** Lo que se lleva Ctrl C: lo elegido, también de otras páginas; si no hay nada elegido, la celda o la fila del foco. */
  function paraCopiar(foco) {
    const l = vistas.filter(estaElegida);
    const aqui = new Set(l.map(idDe));
    elegidos.forEach((f, id) => !aqui.has(id) && l.push(f));
    if (!l.length && foco?.matches?.("td[data-editable]")) return { suelto: foco.textContent.trim() };
    const conFoco = foco?.closest?.("tr[data-fila]");
    if (!l.length && cuerpo.contains(conFoco)) l.push(conFoco);
    return l.length ? { ...leerFilas(marco, l), cuenta: cuantas(), alCopiar: () => O.tabla.onda(marco, l) } : null;
  }
  copiable(marco, paraCopiar);

  marco.__obTabla = {
    actualizar, poner, filtrar, recibir, llegaron, filas, soltar, elegir, editar, mover,
    elegirTodas() {
      todas = true;
      pintarEleccion();
    },
    elegidas: () => ({ ids: [...elegidos.keys()], todas, cuenta: cuantas(), filas: vistas.filter(estaElegida) }),
    imprimir(si) {
      if (lista.length <= TOPE_FILAS) return;
      imprimiendo = si;
      repartir();
    }
  };
  actualizar();
}
const deTabla = (x) => elemento(x)?.__obTabla;
O.tabla = {
  /** Tras cambiar las filas por código: prepara casillas, celdas vacías y foco, y conserva lo elegido. */
  actualizar: (marco) => deTabla(marco)?.actualizar(),
  /** Deja ver las filas que pasan y las demás les abren sitio: filtrar("pedidos", (fila) => …). Con `quieta`, sin deslizar. */
  filtrar: (marco, pasa, { quieta } = {}) => deTabla(marco)?.filtrar(pasa, quieta),
  /** Cambia las filas por estas (elementos <tr>), en este orden. Las que ya estaban van de su sitio al nuevo. */
  poner: (marco, filas, { quieta } = {}) => deTabla(marco)?.poner(filas, quieta),
  /** Una fila nueva (elemento, HTML o varias) cae arriba. `desde`: la ventana, el botón o la ficha que se convierte en ella. */
  recibir: (marco, fila, op) => deTabla(marco)?.recibir(fila, op),
  /** Llegaron filas que creó otra persona: llegaron("pedidos", 3, () => filas). Entran cuando se tocan. */
  llegaron: (marco, cuantas, alMostrar) => deTabla(marco)?.llegaron(cuantas, alMostrar),
  elegidas: (marco) => deTabla(marco)?.elegidas(),
  soltar: (marco) => deTabla(marco)?.soltar(),
  editar: (marco, celda) => deTabla(marco)?.editar(celda),
  /** La luz pasa por una fila, `retraso` ms después. */
  luz: pasarLuz,
  /** La luz sale de una fila (`desde`) y recorre las demás; `alPasar(fila)` corre cuando le llega a cada una. */
  onda(marco, filas, alPasar, desde) {
    const t = deTabla(marco);
    const lista = filas || t?.elegidas().filas || [];
    if (lista.length) recorrerFilas(elemento(marco), t.filas(), lista, alPasar, desde);
  }
};

/* Con muchas filas solo están puestas las que se ven: para el papel se ponen todas */
// solo sin React
[["ob:imprimir", true], ["ob:impreso", false]].forEach(([suceso, si]) => doc.addEventListener(suceso, () => $$("[data-ob-tabla]").forEach((m) => m.__obTabla?.imprimir(si))));

/*
 * Lo que toma prestado la tabla del kit de React (componentes/TablaDatos.tsx). Allá las filas las pone React desde sus
 * datos; medirlas, moverlas, recorrerlas, guardarlas y copiarlas es lo mismo en los dos kits.
 */
O.filas = {
  medir: medirTabla,
  tramo: tramoDe,
  mirar: mirarFilas,
  desenrollar,
  recortada: leerRecortado,
  arrastrar: arrastrarCasillas,
  salida: salidaDe,
  aterrizar,
  llegarAFicha,
  recorrer: recorrerFilas,
  subrayar,
  guardar: guardarCambio,
  pista: pistaDeCambio,
  porSubir: () => porSubir.size,
  copiable
};

/* --- Guardar un cambio y decir en qué va --------------------------------------------------------------- */
const cambios = new Map(); // de cada cosa, lo último que se mandó a guardar: { firme }
const fallidas = new Map(); // { que, sigue, intentar }
const porSubir = new Map(); // intentar: se quedaron sin red
let conRed = navigator.onLine;
let avisoFallidas = null;

/**
 * Guarda un cambio y va diciendo en qué va: marcar("subiendo" | "guardada" | "fallo" | "por-subir" | null, firme). `clave`
 * es la cosa que cambia (una celda): otro cambio de la misma reemplaza al anterior. `que` es su nombre para una persona;
 * `antes`, { valor } con lo que decía, y `firme`, lo último que sí quedó guardado. `subir` devuelve la promesa; si no
 * devuelve nada, quedó de una vez. Lo que falla lo cuenta un solo aviso, con «Reintentar»; sin red, sube solo al volver.
 * `deshacer` es lo que hace Ctrl Z.
 */
function guardarCambio(clave, { que, antes, subir, marcar, deshacer }) {
  const intento = { firme: cambios.get(clave)?.firme || antes };
  const { firme } = intento;
  const olvidar = () => deshacibles.includes(vuelta) && deshacibles.splice(deshacibles.indexOf(vuelta), 1);
  const vuelta = deshacer && { titulo: que, hacer: () => (olvidar(), deshacer()) };
  if (vuelta && deshacibles.push(vuelta) > 30) deshacibles.shift();
  const sigue = (fn) => (v) => cambios.get(clave) === intento && fn(v); // otro cambio de la misma cosa lo reemplaza
  const quedo = () => {
    intento.firme = null;
    marcar("guardada", firme);
    setTimeout(sigue(() => (cambios.delete(clave), marcar(null, firme))), 1140);
    return true;
  };
  const fallo = () => {
    cambios.delete(clave);
    olvidar();
    marcar("fallo", firme);
    fallidas.set(clave, { que, sigue: firme.valor || "—", intentar });
    contarFallidas();
  };
  const intentar = () => {
    intento.firme = firme;
    cambios.set(clave, intento);
    porSubir.delete(clave);
    fallidas.delete(clave);
    const promesa = subir(firme);
    if (!promesa) return quedo();
    marcar("subiendo", firme);
    return Promise.resolve(promesa).then(
      sigue((v) => (v === false ? fallo() : quedo())),
      sigue(() => {
        if (conRed) return fallo();
        marcar("por-subir", firme);
        porSubir.set(clave, intentar);
        contarPorSubir();
      })
    );
  };
  intentar();
}
/** Lo que se lee al detenerse en una cosa que no se guardó, o que espera la red: la pista y su dato. */
function pistaDeCambio(va, firme) {
  if (va === "fallo") return ["No se guardó", `Sigue en ${firme.valor || "—"}`];
  return va === "por-subir" ? ["Por subir", "Sube al volver la red"] : [];
}

/** Cómo va una celda: "subiendo", "guardada", "fallo" o "por-subir". Sin marca, como siempre. */
function marcarCelda(td, marca, pista, secundario) {
  ["subiendo", "guardada", "fallo", "por-subir"].forEach((m) => td.toggleAttribute(`data-${m}`, m === marca));
  const poner = (a, v) => (v ? td.setAttribute(a, v) : td.removeAttribute(a));
  poner("data-ob-pista", pista);
  poner("data-pista-secundario", secundario);
  poner("aria-invalid", marca === "fallo" && "true");
}
/** Un solo aviso para todas las que fallaron, aunque sean veinte. */
function contarFallidas() {
  const n = fallidas.size;
  const [una] = fallidas.values();
  const op = {
    titulo: n === 1 ? `No se guardó: ${una.que}` : `${n} cambios no se guardaron`,
    descripcion: n === 1 ? `Sigue en ${una.sigue}.` : "Esas celdas volvieron a su valor y quedaron marcadas en rojo.",
    tono: "error",
    duracion: 0,
    accion: { texto: "Reintentar", alHacer: () => [...fallidas.values()].forEach(({ intentar }) => intentar()) }
  };
  if (avisoFallidas?.elemento.isConnected && avisoFallidas.elemento.getAttribute("data-estado") === "visible") avisoFallidas.actualizar(op);
  else avisoFallidas = O.aviso(op);
}
/** Cuántos cambios esperan la red. La aplicación lo escucha en el documento y lo dice donde quiera. */
const contarPorSubir = () => emitir(doc, "por-subir", { cuantos: porSubir.size });
window.addEventListener("offline", () => (conRed = false));
window.addEventListener("online", async () => {
  conRed = true;
  const lista = [...porSubir.values()];
  if (!lista.length) return;
  // Suben en onda, en el orden en que se escribieron
  const subidas = await Promise.all(lista.map((intentar, i) => new Promise((r) => setTimeout(() => r(intentar()), i * 60))));
  contarPorSubir();
  const n = subidas.filter(Boolean).length;
  if (n) O.aviso({ titulo: n === 1 ? "Volvió la red y subió tu cambio" : `Volvió la red y subieron tus ${n} cambios`, tono: "exito" });
});
// Cerrar la página con cambios sin subir los perdería
window.addEventListener("beforeunload", (e) => porSubir.size && e.preventDefault());

/* --- Ctrl C: lo elegido se pega en Excel ------------------------------------------------------------ */
/*
 * Van dos formas: una tabla, que leen Excel, Sheets y el correo, y texto separado por tabuladores. Los
 * números van sin puntos de miles y con x:num, para no depender de cómo los escriba el Excel que los recibe;
 * las referencias, como texto, y las fechas, en año-mes-día.
 */
let tablaElegida = null; // donde se eligió de último
/** Arma las dos formas. Cada celda es { texto } y, si es algo más, { codigo: true }, { fecha: "2026-12-22" } o { numero: 1284.5 }. */
function paraPegar(titulos, filas) {
  const formato = (f) => ` style='mso-number-format:"${f}"'`;
  const celda = ({ texto, codigo, fecha, numero }) => {
    if (esVacia(texto)) return ["", ""];
    if (codigo) return [texto, formato("\\@")];
    if (fecha) return [fecha, formato("Short Date")];
    if (numero == null) return [texto, ""];
    return [formatear(numero).replace("−", "-").replace(/\.(?=\d{3})/g, ""), ` x:num="${numero}"${formato(Number.isInteger(numero) ? "\\#\\,\\#\\#0" : "\\#\\,\\#\\#0\\.00")}`];
  };
  const datos = filas.map((f) => f.map(celda));
  return {
    html:
      `<table xmlns:x="urn:schemas-microsoft-com:office:excel"><tr>${titulos.map((t) => `<th>${escapar(t)}</th>`).join("")}</tr>` +
      `${datos.map((d) => `<tr>${d.map(([t, atributos]) => `<td${atributos}>${escapar(t)}</td>`).join("")}</tr>`).join("")}</table>`,
    texto: [titulos, ...datos.map((d) => d.map(([t]) => t))].map((l) => l.join("\t")).join("\n")
  };
}
/** Lo que dicen unas filas del documento, para armarlo. */
function leerFilas(marco, filas) {
  const ths = $$("thead th", marco);
  const cols = ths.flatMap((th, i) => (th.hasAttribute("data-elegir") ? [] : [i]));
  const celda = (td) => {
    const texto = td.textContent.trim();
    const valor = td.getAttribute("data-valor");
    return { texto, codigo: td.hasAttribute("data-codigo"), fecha: deISO(valor) ? valor : leerFecha(texto), numero: td.getAttribute("data-alineacion") === "derecha" ? leerNumero(texto) : null };
  };
  return { titulos: cols.map((i) => ($(".ob-tabla__orden-texto", ths[i]) || ths[i]).textContent.trim()), filas: filas.map((f) => cols.map((i) => celda(f.cells[i]))) };
}
/**
 * Ctrl C sobre una tabla se lleva lo que diga `dar(foco)`: { titulos, filas, cuenta, alCopiar }, o { suelto } si es el texto
 * de una sola celda. Con `ahora`, es donde se acaba de elegir: se copia de ahí aunque el foco esté en otra parte.
 */
function copiable(marco, dar, ahora) {
  marco.__obCopiar = dar;
  if (ahora) tablaElegida = marco;
}
/** Qué se copiaría ahora mismo: null si manda el texto seleccionado, un campo o una ventana abierta. */
function queCopiar() {
  const foco = doc.activeElement;
  const marco = foco?.closest?.("[data-ob-tabla]") || tablaElegida;
  if (!marco?.__obCopiar || !visible(marco) || marco.closest("[inert]") || foco?.closest?.(ESCRIBE) || !window.getSelection()?.isCollapsed) return null;
  return marco.__obCopiar(foco);
}
doc.addEventListener("beforecopy", (e) => queCopiar() && e.preventDefault()); // Safari solo copia si alguien lo pide aquí
doc.addEventListener("copy", (e) => {
  const que = e.defaultPrevented ? null : queCopiar();
  if (!que) return;
  e.preventDefault();
  const { suelto, titulos, filas, cuenta, alCopiar } = que;
  if (suelto != null) {
    e.clipboardData.setData("text/plain", suelto);
    return O.aviso({ titulo: `Copiado: ${suelto}`, tono: "exito", duracion: 2000 });
  }
  const { html, texto } = paraPegar(titulos, filas);
  e.clipboardData.setData("text/html", html);
  e.clipboardData.setData("text/plain", texto);
  alCopiar();
  O.aviso({
    titulo: filas.length === 1 ? "1 fila copiada" : `${formatear(filas.length, 0)} filas copiadas`,
    descripcion: cuenta > filas.length ? `Las otras ${formatear(cuenta - filas.length, 0)} no están en esta página. Para llevártelas todas, exporta.` : "Pégalas en Excel o en un correo.",
    tono: "exito",
    duracion: cuenta > filas.length ? 6000 : 2600
  });
});

/* --- Cuentas donde se escribe un número --------------------------------------------------------------- */
/** Lo que asoma mientras se escribe una cuenta: «= 1.500». Con la cuenta a medias, solo el «=»; si no es una, null. */
function resultadoDe(texto) {
  const n = calcular(texto);
  return n != null ? `= ${formatear(n)}` : /^\s*=|\d\s*[-+*/×÷x(]/i.test(texto) ? "=" : null;
}
/** El resultado asoma al otro lado del campo. */
function asomarCuenta(caja, texto) {
  const r = resultadoDe(texto);
  r ? caja.setAttribute("data-resultado", r) : caja.removeAttribute("data-resultado");
  caja.style.setProperty("--ob-resultado", (r || "").length); // el sitio que pide
}
/**
 * <input class="ob-entrada" data-ob-cuentas>: acepta «12.480 + 19 %» y al salir (o con Enter) queda el
 * resultado. En un campo type="number" no sirve: ahí el navegador no deja escribir los signos.
 */
function iniciarCuentas(campo) {
  let caja = campo.closest(".ob-entrada-caja");
  if (!caja) {
    caja = crear("div", "ob-entrada-caja");
    campo.before(caja);
    caja.appendChild(campo);
  }
  campo.addEventListener("input", () => {
    if (campo.getAttribute("aria-invalid")) decirError(campo);
    asomarCuenta(caja, campo.value);
  });
  const resolver = () => {
    const texto = campo.value.trim();
    const n = texto && numeroEscrito(texto);
    if (n === null) return decirError(campo, "No se entiende. Escribe un número o una cuenta: 100 x 32,5");
    caja.removeAttribute("data-resultado");
    if (!texto || texto === formatear(n)) return;
    campo.value = formatear(n);
    if (calcular(texto) != null) {
      // Lo propuesto se vuelve lo escrito: sale tenue, como el resultado que asomaba, y sube a pleno
      if (!reducido()) animar(campo, [{ color: "var(--texto-3)" }, { color: "var(--texto-1)" }], { duration: tiempo("--t-morfo", 480), easing: "ease-out" });
      anunciar(campo.value);
    }
    emitir(campo, "cambio", { valor: n });
  };
  campo.addEventListener("change", resolver); // al salir, y con Enter antes de enviar el formulario
  campo.addEventListener("keydown", (e) => e.key === "Enter" && resolver());
  asomarCuenta(caja, campo.value);
}

/* --- Barra de acciones en lote ------------------------------------------------------------------ */
function iniciarLote(barra) {
  const de = barra.getAttribute("data-ob-lote"); // sin nombre, es la de la tabla donde está
  const marco = de ? elemento(de) : barra.closest(".ob-tabla-marco");
  if (!marco) return;
  barra.hidden = true;
  if (!barra.getAttribute("role")) barra.setAttribute("role", "toolbar");
  if (!barra.getAttribute("aria-label")) barra.setAttribute("aria-label", "Acciones con lo elegido");
  // Cuántas van, cuánto suman, elegir el resto y soltar: si no están escritas, se ponen solas
  if (!$("[data-ob-lote-cuenta]", barra))
    barra.insertAdjacentHTML(
      "afterbegin",
      `<span class="ob-lote__cuenta"><b data-ob-lote-cuenta>0</b> <span data-ob-lote-palabra>elegidos</span></span>${$("[data-ob-lote-todos]", barra) ? "" : '<button type="button" class="ob-lote__todos" data-ob-lote-todos hidden></button>'}<span class="ob-lote__division" aria-hidden="true"></span>`
    );
  if (!$("[data-ob-lote-soltar]", barra))
    barra.insertAdjacentHTML("beforeend", `<button type="button" class="ob-boton ob-boton--fantasma ob-boton--icono ob-boton--sm" data-ob-lote-soltar aria-label="Soltar la selección">${icono("cerrar", 14)}</button>`);
  const cuenta = $("[data-ob-lote-cuenta]", barra);
  const palabra = $("[data-ob-lote-palabra]", barra);
  const botonTodos = $("[data-ob-lote-todos]", barra);
  let cifras = null; // una por cada columna que suma
  const pintarSumas = (sumas) => {
    // La moneda va delante del número; las demás unidades, detrás
    const delante = (u) => /^([A-Z]{3}|\p{Sc})$/u.test(u);
    const unidad = (u) => `<span class="ob-lote__unidad">${escapar(u)}</span>`;
    cifras ??= sumas.map(({ unidad: u, decimales }) => {
      const s = crear("span", "ob-lote__suma", `${delante(u) ? unidad(u) : ""}<b data-decimales="${decimales}"></b>${delante(u) ? "" : unidad(u)}`);
      (botonTodos || $(".ob-lote__division", barra)).before(s);
      return $("b", s);
    });
    cifras.forEach((el, i) => {
      el.setAttribute("data-decimales", sumas[i].decimales);
      O.cifra(el, sumas[i].valor);
    });
  };
  let reloj = 0;
  marco.addEventListener("ob:eleccion", (e) => {
    const { cuenta: n, total, todas, sumas } = e.detail;
    if (n) {
      clearTimeout(reloj);
      const enPagina = deTabla(marco).filas().length;
      const sinOferta = todas || n < enPagina || total <= enPagina;
      const pintar = () => {
        if (cuenta) cuenta.textContent = formatear(n, 0);
        if (palabra) palabra.textContent = n === 1 ? "elegido" : "elegidos";
        if (botonTodos) {
          botonTodos.hidden = sinOferta;
          botonTodos.textContent = `Elegir los ${formatear(total, 0)} que coinciden`;
        }
        pintarSumas(sumas);
      };
      if (barra.hidden || barra.getAttribute("data-estado") === "cerrando") {
        barra.hidden = false;
        barra.setAttribute("data-estado", "abierto");
        pintar();
      } else if (botonTodos && botonTodos.hidden !== sinOferta) transformar(barra, pintar); // al ofrecer las demás crece, no salta
      else pintar();
    } else if (!barra.hidden && barra.getAttribute("data-estado") !== "cerrando") {
      if (barra.contains(doc.activeElement)) enfocar($("tr[data-fila][tabindex='0']", marco));
      barra.setAttribute("data-estado", "cerrando");
      reloj = setTimeout(() => {
        barra.hidden = true;
        barra.removeAttribute("data-estado");
        cifras?.forEach((el) => O.cifra(el, 0)); // la próxima vez la suma sube desde cero
      }, reducido() ? 0 : tiempo("--t-salida", 140));
    }
  });
  barra.addEventListener("click", (e) => {
    if (e.target.closest("[data-ob-lote-soltar]")) O.tabla.soltar(marco);
    else if (e.target.closest("[data-ob-lote-todos]")) deTabla(marco).elegirTodas();
  });
}

/* ========================================================================================== */
/* Paginación                                                                                    */
/* ========================================================================================== */
function paginasVisibles(actual, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const set = new Set([0, total - 1, actual - 1, actual, actual + 1]);
  if (actual <= 2) [1, 2, 3].forEach((p) => set.add(p));
  if (actual >= total - 3) [total - 4, total - 3, total - 2].forEach((p) => set.add(p));
  const lista = [...set].filter((p) => p >= 0 && p < total).sort((a, b) => a - b);
  return lista.flatMap((p, i) => (i && p - lista[i - 1] > 1 ? ["hueco", p] : [p]));
}
/** Dibuja la paginación: Obsidiana.paginacion(nav, { pagina: 0, total: 12, alCambiar }). */
O.paginacion = (cual, op = {}) => {
  const nav = elemento(cual);
  if (!nav) return null;
  const estado = { pagina: op.pagina || 0, total: Math.max(1, op.total || 1) };
  nav.classList.add("ob-paginacion");
  if (!nav.getAttribute("aria-label")) nav.setAttribute("aria-label", "Paginación");
  const boton = (p, nombre, contenido, extra = "") => `<button type="button" class="ob-paginacion__boton" data-p="${p}" aria-label="${nombre}"${extra}>${contenido}</button>`;
  const pintar = () => {
    const p = estado.pagina;
    const teniaFoco = nav.contains(doc.activeElement);
    nav.innerHTML =
      boton(p - 1, "Página anterior", icono("chevron-izquierda", 16), p === 0 ? " disabled" : "") +
      paginasVisibles(p, estado.total)
        .map((x) => (x === "hueco" ? '<span class="ob-paginacion__hueco" aria-hidden="true">·</span>' : boton(x, `Página ${x + 1}`, x + 1, x === p ? ' aria-current="page"' : "")))
        .join("") +
      boton(p + 1, "Página siguiente", icono("chevron-derecha", 16), p >= estado.total - 1 ? " disabled" : "");
    if (teniaFoco) enfocar($('[aria-current="page"]', nav)); // los botones son otros: sin esto se perdería
  };
  if (!nav.__obPaginacion) {
    nav.addEventListener("click", (e) => {
      const b = e.target.closest("[data-p]");
      if (b && !b.disabled) nav.__obPaginacion.ir(Number(b.getAttribute("data-p")));
    });
  }
  nav.__obPaginacion = {
    ir(p) {
      const n = limitar(p, 0, estado.total - 1);
      if (n === estado.pagina) return;
      estado.pagina = n;
      pintar();
      op.alCambiar?.(n);
      emitir(nav, "pagina", { pagina: n });
    }
  };
  pintar();
  return {
    fijar(pagina, total) {
      if (total != null) estado.total = Math.max(1, total);
      estado.pagina = limitar(pagina, 0, estado.total - 1);
      pintar();
    }
  };
};

/* ========================================================================================== */
/* Filtros de dos niveles con fichas                                                             */
/* ========================================================================================== */
function iniciarFiltros(pop) {
  const cats = $$(".ob-filtros__categoria", pop);
  const paneles = $$(".ob-filtros__panel", pop);
  const umbral = Number(pop.getAttribute("data-umbral") || 6);
  const soloVisibles = pop.getAttribute("data-seleccionar-todo") === "visibles";
  const fichas = pop.getAttribute("data-fichas") ? $(pop.getAttribute("data-fichas")) : null;
  const contador = pop.getAttribute("data-contador") ? $(pop.getAttribute("data-contador")) : null;
  const resumen = $(".ob-filtros__resumen", pop);
  const limpiar = $("[data-ob-filtros-limpiar]", pop);
  const idDe = (el) => el.getAttribute("data-categoria");
  const catDe = (id) => cats.find((c) => idDe(c) === id);
  const nombreDe = (id) => (catDe(id) ? ($(".ob-filtros__categoria-texto", catDe(id)) || catDe(id)).textContent.trim() : id);
  const opcionesDe = (panel) => $$(".ob-filtros__lista .ob-filtros__opcion:not(.ob-filtros__opcion--todo)", panel);
  const inputDe = (o) => $("input", o);
  const textoDe = (o) => $(".ob-filtros__opcion-texto", o)?.textContent.trim() || inputDe(o).value;

  // Estructura: búsqueda (si hay muchas), «Seleccionar todo» y lista
  paneles.forEach((panel) => {
    let lista = $(".ob-filtros__lista", panel);
    if (!lista) {
      lista = crear("div", "ob-filtros__lista");
      lista.append(...$$(":scope > .ob-filtros__opcion", panel));
      panel.appendChild(lista);
    }
    const nombre = nombreDe(idDe(panel)).toLowerCase();
    lista.prepend(crear("label", "ob-filtros__opcion ob-filtros__opcion--todo", `${casilla("data-todo")}Seleccionar todo`), crear("div", "ob-filtros__division"));
    if (opcionesDe(panel).length >= umbral) {
      const caja = crear("div", "ob-filtros__buscar", icono("buscar", 14));
      const inp = crear("input");
      inp.type = "text";
      inp.placeholder = `Buscar en ${nombre}`;
      inp.setAttribute("aria-label", inp.placeholder);
      caja.appendChild(inp);
      lista.before(caja);
      inp.addEventListener("input", () => {
        const t = normalizar(inp.value);
        opcionesDe(panel).forEach((o) => (o.hidden = !!t && !normalizar(o.textContent).includes(t)));
        const hay = opcionesDe(panel).some((o) => !o.hidden);
        $(".ob-filtros__vacio", lista)?.remove();
        if (!hay) lista.appendChild(crear("p", "ob-filtros__vacio", "Sin resultados"));
        sincronizar();
      });
    }
    panel.setAttribute("role", "tabpanel");
  });

  const seleccion = () => {
    const s = {};
    paneles.forEach((panel) => {
      const v = opcionesDe(panel).map(inputDe).filter((i) => i?.checked).map((i) => i.value);
      if (v.length) s[idDe(panel)] = v;
    });
    return s;
  };
  const fichaDe = (id) => fichas && $(`.ob-ficha[data-categoria="${id}"]:not([data-estado="saliendo"])`, fichas);
  /** Lo elegido en pocas palabras: uno o dos nombres, «Altamira y 3 más» o «todos menos Altamira». */
  const enPalabras = (panel) => {
    const [si, no] = [true, false].map((marcada) => opcionesDe(panel).filter((o) => inputDe(o).checked === marcada).map(textoDe));
    if (si.length > 2 && no.length === 1) return `todos menos ${no[0]}`;
    return si.length <= 2 ? si.join(", ") : `${si[0]} y ${si.length - 1} más`;
  };
  // Dentro de una tabla, las fichas van en un renglón del encabezado que se desenrolla con la primera y se cierra con
  // la última. Las filas bajan pegadas a su borde
  const renglon = fichas?.closest(".ob-tabla__filtros");
  const abrirRenglon = (si) => {
    renglon.hidden = !si;
    renglon.closest(".ob-tabla-desplazable").toggleAttribute("data-filtrada", si);
  };
  if (renglon) abrirRenglon(false);
  const correr = (cambio) => {
    if (!renglon) return cambio();
    const abre = renglon.hidden;
    deTabla(renglon.closest("[data-ob-tabla]")).mover(() => (cambio(), abrirRenglon(fichas.childElementCount > 0)));
    if (abre) desenrollar(renglon);
  };
  const pintarFichas = (s) => {
    if (!fichas) return;
    paneles.forEach((panel) => {
      const id = idDe(panel);
      let f = fichaDe(id);
      if (!s[id]) {
        if (!f) return;
        const otras = Array.from(fichas.children).filter((x) => x !== f && x.getAttribute("data-estado") !== "saliendo");
        const alLado = [f.nextElementSibling, f.previousElementSibling].find((x) => otras.includes(x));
        if (f.contains(doc.activeElement)) enfocar(alLado ? $("button", alLado) : $(`[data-ob-popover="${pop.id}"]`));
        if (renglon && !otras.length) return correr(() => fichas.replaceChildren()); // la última se va con su renglón
        f.setAttribute("data-estado", "saliendo");
        setTimeout(() => flip(otras, () => f.remove()), reducido() ? 0 : tiempo("--t-salida", 140));
        return;
      }
      const nombre = nombreDe(id);
      if (!f) {
        f = crear(
          "span",
          "ob-ficha",
          `<span class="ob-ficha__categoria">${escapar(nombre)}</span><span class="ob-ficha__valor"></span>` +
            `<button type="button" class="ob-ficha__cerrar" aria-label="Quitar filtro ${escapar(nombre)}">${icono("cerrar", 12)}</button>`
        );
        f.setAttribute("data-categoria", id);
        f.setAttribute("data-estado", "entrando");
        $("button", f).addEventListener("click", () => {
          opcionesDe(panel).forEach((o) => (inputDe(o).checked = false));
          sincronizar(true);
        });
        correr(() => fichas.appendChild(f));
      }
      $(".ob-ficha__valor", f).textContent = enPalabras(panel);
      f.title = `${nombre}: ${s[id].map((v) => textoDe(opcionesDe(panel).find((o) => inputDe(o).value === v))).join(", ")}`;
    });
  };
  const alcanceDe = (panel) => (soloVisibles ? opcionesDe(panel).filter((o) => !o.hidden) : opcionesDe(panel));
  const sincronizar = (avisar) => {
    const s = seleccion();
    let total = 0;
    paneles.forEach((panel) => {
      const n = (s[idDe(panel)] || []).length;
      total += n;
      const cat = catDe(idDe(panel));
      if (cat) {
        let cont = $(".ob-contador", cat);
        if (n && !cont) cat.appendChild((cont = crear("span", "ob-contador")));
        if (cont) n ? (cont.textContent = n) : cont.remove();
      }
      const alcance = alcanceDe(panel);
      const marcadas = alcance.filter((o) => inputDe(o).checked).length;
      const todo = $("[data-todo]", panel);
      todo.checked = alcance.length > 0 && marcadas === alcance.length;
      todo.indeterminate = marcadas > 0 && marcadas < alcance.length;
    });
    if (contador) {
      contador.textContent = total;
      contador.hidden = !total;
      contador.closest(".ob-boton")?.toggleAttribute("data-filtrando", total > 0);
    }
    if (resumen) resumen.textContent = total === 0 ? "Sin filtros activos" : `${total} ${total === 1 ? "valor elegido" : "valores elegidos"}`;
    if (limpiar) limpiar.disabled = total === 0;
    pintarFichas(s);
    if (avisar) emitir(pop, "filtros", { seleccion: s, total });
  };
  pop.addEventListener("change", (e) => {
    if (e.target.hasAttribute("data-todo")) {
      const alcance = alcanceDe(e.target.closest(".ob-filtros__panel"));
      const completo = alcance.every((o) => inputDe(o).checked);
      alcance.forEach((o) => (inputDe(o).checked = !completo));
    }
    sincronizar(true);
  });
  // Las categorías son pestañas verticales
  const mostrar = (cat, foco) => {
    cats.forEach((c) => {
      c.setAttribute("aria-selected", c === cat ? "true" : "false");
      c.tabIndex = c === cat ? 0 : -1;
    });
    paneles.forEach((p) => (p.hidden = idDe(p) !== idDe(cat)));
    if (foco) enfocar(cat);
  };
  cats.forEach((c) => {
    c.setAttribute("role", "tab");
    const panel = paneles.find((p) => idDe(p) === idDe(c));
    if (panel) {
      c.setAttribute("aria-controls", asegurarId(panel, "filtro-panel"));
      panel.setAttribute("aria-labelledby", asegurarId(c, "filtro-cat"));
    }
    c.addEventListener("click", () => mostrar(c, false));
  });
  const carril = $(".ob-filtros__categorias", pop);
  if (carril) {
    carril.setAttribute("role", "tablist");
    carril.setAttribute("aria-orientation", "vertical");
    carril.addEventListener("keydown", (e) => {
      const d = destinoFlechas(e, cats);
      if (!d) return;
      e.preventDefault();
      mostrar(d, true);
    });
  }
  if (cats.length) mostrar(cats.find((c) => c.getAttribute("aria-selected") === "true") || cats[0], false);

  /** La opción de una categoría, por su valor o por lo que dice. */
  const buscarOpcion = (id, valor) => {
    const panel = paneles.find((p) => idDe(p) === id);
    const o = panel && (opcionesDe(panel).find((x) => inputDe(x).value === valor) || opcionesDe(panel).find((x) => normalizar(textoDe(x)) === normalizar(valor)));
    return o ? { panel, o, texto: textoDe(o) } : null;
  };
  pop.__obFiltros = {
    buscar: buscarOpcion,
    limpiar() {
      $$('.ob-filtros__lista input[type="checkbox"]', pop).forEach((i) => (i.checked = false));
      sincronizar(true);
    },
    poner(id, valor, { desde, menos = false } = {}) {
      const { panel, o } = buscarOpcion(id, valor) || {};
      if (!o) return false;
      const salida = salidaDe(desde);
      opcionesDe(panel).forEach((x) => (inputDe(x).checked = (x === o) !== menos));
      sincronizar(true);
      llegarAFicha(fichaDe(id), salida);
      return true;
    }
  };
  limpiar?.addEventListener("click", pop.__obFiltros.limpiar);
  sincronizar(false);
}
/** Lo que se tocó viaja hasta su ficha, que ya está en su sitio. */
function llegarAFicha(ficha, salida) {
  if (!ficha || !salida?.rect.width || reducido()) return;
  ficha.removeAttribute("data-estado"); // no aparece: es lo que llega
  viajar(salida.rect, ficha.getBoundingClientRect(), { cara: salida.cara, llega: "var(--boton-2)", radio: 6 });
  animar(ficha, [{ opacity: 0 }, { opacity: 0, offset: 0.72 }, { opacity: 1 }], { duration: tiempo("--t-morfo", 480) });
}
O.filtros = {
  limpiar: (pop) => elemento(pop)?.__obFiltros?.limpiar(),
  /**
   * Deja en una categoría solo ese valor, o todos menos ese con `menos`. Lo que se tocó (`desde`: un elemento
   * o { rect, cara }) viaja hasta volverse la ficha: poner("filtros", "cliente", "Altamira", { desde: celda }).
   */
  poner: (pop, categoria, valor, op) => !!elemento(pop)?.__obFiltros?.poner(categoria, valor, op)
};
// Un botón fuera del popover también los quita: <button data-ob-filtros-limpiar="filtros">. En React lo hace su botón
// solo sin React
doc.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-ob-filtros-limpiar]:not([data-ob-filtros-limpiar=''])");
  if (b) O.filtros.limpiar(b.getAttribute("data-ob-filtros-limpiar"));
});

/* --- Del dato al filtro --------------------------------------------------------------------------- */
/*
 * En el menú contextual de una tabla, <div role="group" data-ob-filtrar="filtros"></div> se llena con la celda
 * tocada: «Solo Altamira» y «Todos menos Altamira». La columna y la categoría se encuentran por su nombre:
 * el data-id del encabezado y el data-categoria del filtro. Si la columna no se filtra, no aparece nada.
 */
let datoTocado = null; // { pop, categoria, valor, celda }
// solo sin React
doc.addEventListener(
  "contextmenu",
  (e) => {
    const zona = e.target.closest?.("[data-ob-menu-contextual]");
    const grupo = zona && $("[data-ob-filtrar]", elemento(zona.getAttribute("data-ob-menu-contextual")));
    if (!grupo) return;
    const celda = e.target.closest("td");
    const pop = elemento(grupo.getAttribute("data-ob-filtrar"));
    const categoria = celda && $$("thead th", celda.closest("table"))[celda.cellIndex]?.getAttribute("data-id");
    const valor = celda && (esVacia(textoCelda(celda)) ? "" : textoCelda(celda));
    const encontrada = categoria && pop?.__obFiltros?.buscar(categoria, valor);
    datoTocado = encontrada ? { pop, categoria, valor, celda } : null;
    const opcion = (nombre, dibujo, menos) =>
      `<button type="button" class="ob-menu__elemento" role="menuitem"${menos ? " data-menos" : ""}>${icono(dibujo, 16)}<span class="ob-menu__texto">${escapar(nombre)}</span></button>`;
    const texto = encontrada && (valor ? encontrada.texto : encontrada.texto.toLowerCase());
    grupo.innerHTML = encontrada ? opcion(`Solo ${texto}`, "filtro") + opcion(`Todos menos ${texto}`, "ocultar", true) + '<div class="ob-menu__separador" role="separator"></div>' : "";
  },
  true
);
// solo sin React
doc.addEventListener("ob:seleccion", (e) => {
  const it = e.detail.elemento;
  if (!it?.closest?.("[data-ob-filtrar]") || !datoTocado) return;
  const { pop, categoria, valor, celda } = datoTocado;
  O.filtros.poner(pop, categoria, valor, { desde: celda, menos: it.hasAttribute("data-menos") });
});

/* ========================================================================================== */
/* Gráficas: datos y escalas                                                                     */
/* ========================================================================================== */
/*
 * Datos de una gráfica, por atributos o por código:
 *   data-valores="12,18,9" data-etiquetas="Ene,Feb,Mar"            una serie
 *   data-comparacion="10,15,11" data-comparacion-nombre="2025"      la misma medida, antes
 *   data-datos='{"etiquetas":[…],"series":[{"nombre":"Oro","valores":[…]}, …]}'   varias
 *   data-referencia="15" data-referencia-nombre="Meta" · data-prefijo · data-unidad
 *   data-eje="Semana" (qué hay en el eje: encabeza la tabla y la pista) · data-hoy="7" (el guion va ahí)
 *   barras: data-apiladas · data-horizontal · data-resaltar="3" (o "4-8", un tramo) · data-dato="todos"
 *           data-previstos="0,0,4" (o "previstos" en una serie): cuánto de cada valor falta por pasar; va hueco
 *   líneas: data-directas (el nombre al final de cada línea, sin leyenda)
 *   data-serie, data-series o "serie": del 1 al 6, o el nombre de un estado («completado», «en-curso»…)
 *   data-margen="34" deja fijo el margen izquierdo: dos gráficas una bajo otra quedan en la misma vertical
 *   data-sin-datos="Sin entregas en enero": lo que dice cuando no hay nada que dibujar
 *   data-ob-lleva="pantalla-pedidos" · data-lleva-texto="Ver sus pedidos": tocar un dato lleva a esa vista
 *
 * Tocar un dato (clic, o Enter con las flechas) emite "ob:dato" con { i, etiqueta, serie, valor, elemento }.
 * preventDefault() impide que lleve a otra parte.
 */
const nums = (t) => (t ? t.split(",").map((x) => (x.trim() === "" ? null : Number(x))) : null);
function leerDatos(el, op = {}) {
  const at = (n) => el.getAttribute(`data-${n}`);
  const numero = (n) => (at(n) ? Number(at(n)) : null);
  let d = {};
  if (at("datos")) {
    try {
      d = JSON.parse(at("datos"));
    } catch (error) {
      console.error("Obsidiana: data-datos no es JSON válido", el, error);
    }
  }
  d = { ...d, ...op };
  let series = Array.isArray(d.series) && typeof d.series[0] === "object" ? d.series.map((s, i) => ({ serie: i + 1, ...s })) : null;
  if (!series) {
    series = [{ nombre: d.nombre || at("nombre") || "", valores: d.valores || nums(at("valores")) || [], previstos: d.previstos || nums(at("previstos")) }];
    const antes = d.comparacion || nums(at("comparacion"));
    if (antes) series.push({ nombre: d.comparacionNombre || at("comparacion-nombre") || "Antes", valores: antes, serie: "neutra", comparacion: true });
  }
  const etiquetas = d.etiquetas || at("etiquetas")?.split(",").map((x) => x.trim()) || [];
  const ref = d.referencia ?? numero("referencia");
  const tramo = at("resaltar")?.split("-").map(Number);
  return {
    series,
    etiquetas,
    eje: d.eje ?? at("eje") ?? "",
    hoy: d.hoy ?? numero("hoy"),
    margen: d.margen ?? numero("margen"),
    referencia: ref == null ? null : typeof ref === "object" ? ref : { valor: ref, nombre: d.referenciaNombre || at("referencia-nombre") || "Meta" },
    previstoNombre: d.previstoNombre || at("previsto-nombre") || "Previsto",
    sinDatos: d.sinDatos || at("sin-datos") || "Sin datos",
    prefijo: d.prefijo ?? at("prefijo") ?? "",
    unidad: d.unidad ?? at("unidad") ?? "",
    apiladas: d.apiladas ?? el.hasAttribute("data-apiladas"),
    horizontal: d.horizontal ?? el.hasAttribute("data-horizontal"),
    directas: d.directas ?? el.hasAttribute("data-directas"),
    resaltar: d.resaltar ?? (tramo?.length > 1 ? tramo : numero("resaltar")),
    dato: d.dato ?? at("dato"),
    min: d.min ?? 0, // una escala fija, para comparar una gráfica con otra
    max: d.max ?? 0,
    n: Math.max(0, ...series.map((s) => s.valores.length), etiquetas.length)
  };
}
/** Un valor con su unidad; con {} por datos, el número solo. */
const textoValor = (d, v) => (v == null ? "—" : `${d.prefijo ? `${d.prefijo} ` : ""}${formatear(v)}${d.unidad ? (d.unidad === "%" ? " %" : ` ${d.unidad}`) : ""}`);
/** Cifras cortas. En un eje todas llevan la misma unidad: la que le toca a la más grande (`tope`). */
function abreviar(v, tope = v) {
  const a = Math.abs(tope);
  const [cada, sigla] = a >= 1e9 ? [1e9, " mil M"] : a >= 1e6 ? [1e6, " M"] : a >= 1e4 ? [1e3, " mil"] : [1, ""];
  if (!v || cada === 1) return formatear(v);
  return `${formatear(v / cada, Number.isInteger(v / cada) ? 0 : 1)}${sigla}`;
}
/**
 * Marcas redondas que dejen poco aire arriba: de los pasos que dan más o menos `pasos` marcas, el que menos
 * se pasa. Lo que se cuenta entero no lleva medias marcas: nadie hizo 2,5 pedidos.
 */
function escala(min, max, pasos = 4, enteros = false) {
  if (min === max) max = min + 1;
  const mag = 10 ** Math.floor(Math.log10((max - min) / pasos));
  const largo = ([paso, a, b]) => (b - a) * paso;
  const lejos = ([, a, b]) => Math.abs(b - a - pasos);
  const [paso, desde, hasta] = [1, 2, 5, 4, 2.5, 3, 10, 20]
    .map((m) => Number((m * mag).toPrecision(6)))
    .filter((x) => !enteros || Number.isInteger(x))
    .map((x) => [x, Math.floor(min / x + 1e-9), Math.ceil(max / x - 1e-9)])
    .filter(([, a, b]) => b - a <= pasos + 1)
    .reduce((x, y) => (largo(y) < largo(x) || (largo(y) === largo(x) && lejos(y) < lejos(x)) ? y : x));
  const marcas = Array.from({ length: hasta - desde + 1 }, (_, i) => Number(((desde + i) * paso).toPrecision(12)));
  return { desde: marcas[0], hasta: marcas.at(-1), marcas };
}
const n1 = (v) => Math.round(v * 10) / 10;
const anchoTexto = (t) => String(t).length * 6.1;
const lienzo = (W, H, dentro, clase = "") => `<svg${clase ? ` class="${clase}"` : ""} viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" focusable="false">${dentro}</svg>`;
const tono = (s) => (s.serie ? ` data-serie="${s.serie}"` : "");
const sumaEn = (d, i, clave = "valores") => d.series.reduce((t, s) => t + (s[clave]?.[i] || 0), 0);
/** Lo que no se señala se apaga: una categoría, o todas las de un tramo. */
const apagada = (d, i) => d.resaltar != null && (Array.isArray(d.resaltar) ? i < d.resaltar[0] || i > d.resaltar[1] : i !== d.resaltar);
/** Una sola serie va con el color de la marca; dos o más, con el suyo cada una. */
const conTonos = (d) => (d.series.filter((s) => !s.comparacion).length > 1 ? d.series : d.series.map((s) => (s.comparacion ? s : { ...s, serie: null })));
/**
 * El nombre de cada categoría dentro de la gráfica. Al cambiar los datos, la que se llama igual es la
 * misma y viaja; si los nombres se repiten, cuenta el puesto.
 */
const clavesDe = (d) => (new Set(d.etiquetas).size === d.n ? d.etiquetas : Array.from({ length: d.n }, (_, i) => i)).map((c) => String(c).replaceAll("|", "/"));
/**
 * Dónde queda cada marca, anotado mientras se dibuja: para llevarla a otro sitio no hay que medir la página.
 * `k(clave, x, y, w, h)` lo guarda y devuelve el atributo. Claves: «b» barra, «p» lo previsto, «x» rótulo,
 * «d» el valor escrito, seguidas de la categoría; «s» el nombre de una serie, «n» un nivel del eje y «r» la
 * raya de la referencia.
 */
function anotar() {
  const cajas = new Map();
  return [cajas, (clave, x, y, w = 1, h = 1) => (cajas.set(clave, { x, y, w, h }), ` data-k="${escapar(clave)}"`)];
}

/** Rejilla, eje de valores y línea de referencia, comunes a barras y líneas. */
function ejes(d, W, H, k, { der = 0 } = {}) {
  const todos = d.apiladas
    ? Array.from({ length: d.n }, (_, i) => [0, 0].map((_, lado) => d.series.reduce((s, x) => s + (lado ? Math.min(0, x.valores[i] || 0) : Math.max(0, x.valores[i] || 0)), 0))).flat()
    : d.series.flatMap((s) => s.valores.filter((v) => v != null));
  const e = escala(Math.min(d.min, ...todos), Math.max(d.max, ...todos, d.referencia?.valor ?? 0), H < 130 ? 2 : H < 220 ? 3 : 4, todos.every(Number.isInteger));
  const tope = Math.max(...e.marcas.map(Math.abs));
  const izq = d.margen ?? Math.ceil(Math.max(...e.marcas.map((v) => anchoTexto(abreviar(v, tope))))) + 14;
  const arriba = d.referencia || d.dato || typeof d.resaltar === "number" ? 20 : 8;
  const abajo = d.etiquetas.length ? 24 : 8;
  const alto = H - arriba - abajo;
  const y = (v) => arriba + alto - ((v - e.desde) / (e.hasta - e.desde)) * alto;
  const vacia = !todos.length;
  const fondo = (vacia ? [0] : e.marcas)
    .map((v) => {
      const yy = Math.round(y(v)) + 0.5;
      return (
        `<g${k(`n|${v}`, 0, yy)}><line class="${v === 0 ? "ob-grafica__base" : "ob-grafica__rejilla"}" x1="${izq}" x2="${W}" y1="${yy}" y2="${yy}"/>` +
        `${vacia ? "" : `<text class="ob-grafica__eje" x="${izq - 10}" y="${yy + 4}" text-anchor="end">${abreviar(v, tope)}</text>`}</g>`
      );
    })
    .join("");
  let frente = "";
  if (d.referencia) {
    // Su nombre va arriba, con una muestra del trazo: sobre las barras no se leería. Del lado donde no hay otro número
    const yy = Math.round(y(d.referencia.valor)) + 0.5;
    const nombre = `${d.referencia.nombre} ${textoValor(d, d.referencia.valor)}`;
    const x0 = typeof d.resaltar === "number" && d.resaltar < d.n / 2 ? Math.round(W - der - anchoTexto(nombre) - 22) : izq;
    frente =
      `<line class="ob-grafica__referencia"${k("r", izq, yy)} x1="${izq}" x2="${W - der}" y1="${yy}" y2="${yy}"/>` +
      `<line class="ob-grafica__referencia" x1="${x0}" x2="${x0 + 14}" y1="7.5" y2="7.5"/><text class="ob-grafica__referencia-texto" x="${x0 + 20}" y="11">${escapar(nombre)}</text>`;
  }
  if (vacia) frente += `<text class="ob-grafica__vacia" x="${n1(izq + (W - izq) / 2)}" y="${n1(arriba + alto / 2)}" text-anchor="middle">${escapar(d.sinDatos)}</text>`;
  return { izq, arriba, alto, y, fondo, frente };
}
/** Etiquetas de abajo: solo las que caben, contadas desde la última para que esa siempre salga. Hoy sale siempre, con el guion debajo. */
function rotulosX(d, H, k, x, separacion) {
  if (!d.etiquetas.length) return "";
  const paso = Math.max(1, Math.ceil((Math.max(...d.etiquetas.map(anchoTexto)) + 10) / separacion));
  const claves = clavesDe(d);
  return d.etiquetas
    .map((t, i) => {
      const hoy = i === d.hoy;
      if (!hoy && ((d.n - 1 - i) % paso || (d.hoy != null && Math.abs(i - d.hoy) < paso))) return "";
      const texto = `<text class="ob-grafica__eje" x="${n1(x(i))}" y="${H - 8}" text-anchor="middle">${escapar(t)}</text>`;
      return `<g${hoy ? ' class="ob-grafica__hoy"' : ""}${k(`x|${claves[i]}`, x(i), H - 12)} data-c="${escapar(claves[i])}" data-i="${i}">${texto}${hoy ? `<rect x="${Math.round(x(i)) - 5}" y="${H - 3}" width="10" height="2.5"/>` : ""}</g>`;
    })
    .join("");
}
/** Barra con la base recta y la punta redondeada (hacia arriba o, si es negativa, hacia abajo). */
function trazoBarra(x, base, punta, w, radio) {
  const s = punta <= base ? 1 : -1;
  const r = Math.min(radio, w / 2, Math.abs(base - punta));
  return `M${n1(x)} ${n1(base)}V${n1(punta + s * r)}Q${n1(x)} ${n1(punta)} ${n1(x + r)} ${n1(punta)}H${n1(x + w - r)}Q${n1(x + w)} ${n1(punta)} ${n1(x + w)} ${n1(punta + s * r)}V${n1(base)}Z`;
}
/** De puntos a trazo: donde falta un dato, la línea se corta. */
const camino = (pts) => pts.map((p, i) => (p ? `${pts[i - 1] ? "L" : "M"}${n1(p[0])} ${n1(p[1])}` : "")).join("");
/** El área debajo de la línea, un pedazo por cada tramo sin cortes. */
function areaBajo(pts, base) {
  let area = "";
  pts.forEach((p, i) => {
    if (!p) return;
    if (!pts[i - 1]) area += `M${n1(p[0])} ${n1(base)}`;
    area += `L${n1(p[0])} ${n1(p[1])}`;
    if (!pts[i + 1]) area += `L${n1(p[0])} ${n1(base)}Z`;
  });
  return area;
}

/* ========================================================================================== */
/* Gráficas: dibujo. Cada una devuelve sus capas y cómo se recorre.                              */
/* ========================================================================================== */
/* `fondo` está quieto, `plano` es lo que se corre y `frente` va por encima (la referencia) */
const DIBUJOS_GRAFICA = {
  barras(d, W, H) {
    if (d.horizontal) return barrasHorizontales(d, W, H);
    const [cajas, k] = anotar();
    const { izq, y, fondo, frente, arriba, alto } = ejes(d, W, H, k);
    const series = conTonos(d);
    const claves = clavesDe(d);
    // Con muchas barras, se dejan a la derecha los píxeles que pide el último rótulo para salir entero
    const der = Math.max(0, (anchoTexto(d.etiquetas.at(-1) ?? "") - (W - izq) / Math.max(1, d.n)) / 2);
    const banda = (W - izq - der) / Math.max(1, d.n);
    const centro = (i) => izq + banda * (i + 0.5);
    const grupo = d.apiladas ? 1 : series.length;
    const ancho = Math.max(2, Math.min(24, Math.round((banda * 0.66 - 2 * (grupo - 1)) / grupo)));
    // A píxel entero: al 100 % de Windows una barra entre dos píxeles se ve borrosa
    const x0 = (i) => Math.round(centro(i) - (ancho * grupo + 2 * (grupo - 1)) / 2);
    const cero = Math.round(y(0));
    const radio = Math.min(4, ancho / 4);
    let grupos = "";
    let datos = "";
    const puntas = [];
    for (let i = 0; i < d.n; i++) {
      let mas = 0;
      let menos = 0;
      let trazos = "";
      puntas[i] = cero;
      const vivas = series.filter((s) => s.valores[i]);
      series.forEach((s, j) => {
        const v = s.valores[i];
        const x = x0(i) + (d.apiladas ? 0 : j * (ancho + 2));
        const barra = (letra, clase, base, punta, r) => {
          // El contorno de lo previsto va por dentro: hueca o llena, la barra mide lo mismo
          const [m, s1] = letra === "p" ? [0.75, Math.sign(base - punta)] : [0, 0];
          const caja = k(`${letra}|${claves[i]}|${j}`, x, Math.min(base, punta), ancho, Math.abs(base - punta));
          trazos += `<path class="ob-grafica__barra${clase}"${tono(s)} data-i="${i}" data-s="${j}"${caja} d="${trazoBarra(x + m, base - m * s1, punta + m * s1, ancho - 2 * m, Math.max(0, r - m))}"/>`;
        };
        // Un cero es un dato: queda su raya en la base. Donde no hay dato, no hay nada
        if (v === 0 && (d.apiladas ? !vivas.length && j === 0 : true)) barra("b", " ob-grafica__barra--cero", cero, cero - 2, 0);
        if (!v) return;
        const lado = v < 0 ? -1 : 1;
        const desde = d.apiladas ? (lado < 0 ? menos : mas) : 0;
        const hasta = desde + v;
        if (lado < 0) menos = hasta;
        else mas = hasta;
        // Solo la punta de afuera va redondeada
        const ultima = !d.apiladas || vivas.filter((o) => Math.sign(o.valores[i]) === lado).at(-1) === s;
        const corte = hasta - lado * limitar(s.previstos?.[i] || 0, 0, Math.abs(v));
        const tramo = (a, b, previsto) => {
          if (a === b) return;
          const base = Math.round(y(a)) - (a ? 2 * lado : 0); // 2 px de aire entre un tramo y el siguiente
          const punta = lado > 0 ? Math.min(Math.round(y(b)), base - 1) : Math.max(Math.round(y(b)), base + 1);
          puntas[i] = Math.min(puntas[i], punta);
          barra(previsto ? "p" : "b", `${lado < 0 ? " ob-grafica__barra--negativa" : ""}${previsto ? " ob-grafica__barra--prevista" : ""}`, base, punta, b === hasta && ultima ? radio : 0);
        };
        tramo(desde, corte, false);
        tramo(corte, hasta, true);
      });
      if (trazos) grupos += `<g class="ob-grafica__grupo${apagada(d, i) ? " ob-grafica__grupo--tenue" : ""}" data-c="${escapar(claves[i])}" data-i="${i}" style="--ob-i:${i}">${trazos}</g>`;
      const conDato = d.dato === "todos" || i === d.resaltar || (d.dato === "ultimo" && i === d.n - 1);
      if (conDato && series.length === 1 && series[0].valores[i] != null)
        datos += `<text class="ob-grafica__dato"${k(`d|${claves[i]}`, centro(i), puntas[i])} data-c="${escapar(claves[i])}" data-i="${i}" x="${n1(centro(i))}" y="${n1(puntas[i] - 7)}" text-anchor="middle">${escapar(formatear(series[0].valores[i]))}</text>`;
    }
    const columna = series.length > 1 ? `<rect class="ob-grafica__columna" x="0" y="${arriba}" width="${n1(banda)}" height="${alto}" rx="4"/>` : "";
    return {
      cajas,
      izq,
      cero,
      nivel: y,
      fondo: fondo + columna,
      plano: `<g style="--ob-cero:${cero}px">${grupos}</g>${datos}${rotulosX(d, H, k, centro, banda)}`,
      frente,
      indice: (x) => Math.floor((x - izq) / banda),
      ancla: (i) => ({ x: centro(i), y: puntas[i] }),
      activar: (i, caja) => $(".ob-grafica__columna", caja)?.setAttribute("x", n1(izq + banda * i))
    };
  },

  lineas(d, W, H) {
    const [cajas, k] = anotar();
    const series = conTonos(d);
    const der = d.directas ? Math.ceil(Math.max(...series.map((s) => anchoTexto(s.nombre)))) + 18 : Math.max(8, anchoTexto(d.etiquetas.at(-1) ?? "") / 2);
    const { izq, y, fondo, frente, arriba, alto } = ejes(d, W, H, k, { der });
    // Con un solo dato no hay línea: el punto va en el medio
    const x = (i) => (d.n > 1 ? izq + ((W - izq - der) * i) / (d.n - 1) : izq + (W - izq - der) / 2);
    const linea = trazosDeLinea(series, series.map((s) => Array.from({ length: d.n }, (_, i) => (s.valores[i] == null ? null : [x(i), y(s.valores[i])]))), y(0), 5);
    let nombres = "";
    if (d.directas) {
      // Los nombres al final de la línea, separados al menos 15 px entre sí
      const lista = series.map((s, j) => ({ s, j, y: linea.puntos[j].findLast(Boolean)?.[1] ?? 0 })).sort((a, b) => a.y - b.y);
      lista.forEach((p, i) => i && (p.y = Math.max(p.y, lista[i - 1].y + 15)));
      const sobra = (lista.at(-1)?.y ?? 0) - (arriba + alto);
      if (sobra > 0) lista.forEach((p) => (p.y -= sobra));
      nombres = lista.map((p) => `<text class="ob-grafica__dato"${k(`s|${p.j}`, W - der, p.y)} x="${W - der + 14}" y="${n1(p.y + 4)}">${escapar(p.s.nombre)}</text>`).join("");
    }
    return {
      ...linea,
      cajas,
      cero: y(0),
      nivel: y,
      fondo: `${fondo}<line class="ob-grafica__guia" x1="0" x2="0" y1="${arriba}" y2="${arriba + alto}"/>`,
      plano: linea.plano + nombres + rotulosX(d, H, k, x, (W - izq - der) / Math.max(1, d.n - 1)),
      frente,
      indice: (px) => (d.n > 1 ? Math.round(((px - izq) / (W - izq - der)) * (d.n - 1)) : 0)
    };
  },

  /** La tendencia al lado de una cifra: sin ejes, y el último punto es el valor de hoy. */
  sparkline(d, W, H) {
    const series = conTonos(d);
    const todos = series.flatMap((s) => s.valores.filter((v) => v != null));
    // Con un solo día no hay tendencia
    if (d.n < 2 || todos.length < 2 || W < 36) return { plano: "", cajas: new Map(), puntos: [], trazar() {}, indice: () => -1 };
    const min = Math.min(...todos);
    const rango = Math.max(...todos) - min || 1;
    const punto = (s) => (_, i) => (s.valores[i] == null ? null : [2 + (i / (d.n - 1)) * (W - 8), H - 5 - ((s.valores[i] - min) / rango) * (H - 10)]);
    return { ...trazosDeLinea(series, series.map((s) => Array.from({ length: d.n }, punto(s))), H, 4, false), cajas: new Map(), indice: (px) => Math.round(((px - 2) / (W - 8)) * (d.n - 1)) };
  }
};
/** Las líneas, su punto final y los marcadores del recorrido. `trazar` las lleva a otros puntos sin rehacer nada. */
function trazosDeLinea(series, puntos, base, radio, conArea = true) {
  const sola = conArea && series.filter((s) => !s.comparacion).length === 1;
  const orden = series.map((s, j) => [s, j]).sort(([a], [b]) => !!b.comparacion - !!a.comparacion); // las de comparación, debajo
  const plano =
    orden
      .map(([s, j]) => {
        const c = camino(puntos[j]);
        if (s.comparacion) return `<path class="ob-grafica__linea ob-grafica__linea--comparacion"${tono(s)} data-linea="${j}" d="${c}"/>`;
        const fin = puntos[j].findLast(Boolean);
        return (
          (sola ? `<path class="ob-grafica__area" data-area="${j}" d="${areaBajo(puntos[j], base)}"/>` : "") +
          `<path class="ob-grafica__linea"${tono(s)} data-linea="${j}" pathLength="1" d="${c}"/>` +
          (fin ? `<circle class="ob-grafica__punto--final"${tono(s)} data-fin="${j}" r="${radio}" cx="${n1(fin[0])}" cy="${n1(fin[1])}"/>` : "")
        );
      })
      .join("") + series.map((s, j) => `<circle class="ob-grafica__marcador"${tono(s)} data-s="${j}" r="${radio}"/>`).join("");
  const xDe = (i) => puntos.find((p) => p[i])?.[i][0] ?? 0;
  return {
    plano,
    puntos,
    ancla: (i) => ({ x: xDe(i), y: Math.min(...puntos.map((p) => p[i]?.[1] ?? Infinity)) }),
    activar(i, caja) {
      ["x1", "x2"].forEach((a) => $(".ob-grafica__guia", caja)?.setAttribute(a, n1(xDe(i))));
      $$(".ob-grafica__marcador", caja).forEach((c) => {
        const p = puntos[c.getAttribute("data-s")][i];
        c.style.display = p ? "" : "none";
        if (p) ["cx", "cy"].forEach((a, eje) => c.setAttribute(a, n1(p[eje])));
      });
    },
    trazar(caja, pts) {
      pts.forEach((p, j) => {
        const fin = p.findLast(Boolean);
        $(`[data-linea="${j}"]`, caja)?.setAttribute("d", camino(p));
        $(`[data-area="${j}"]`, caja)?.setAttribute("d", areaBajo(p, base));
        if (fin) ["cx", "cy"].forEach((a, eje) => $(`[data-fin="${j}"]`, caja)?.setAttribute(a, n1(fin[eje])));
      });
    }
  };
}
/** Categorías con nombre largo: una fila por categoría, el nombre a la izquierda y el valor al final. */
function barrasHorizontales(d, W, H) {
  const [cajas, k] = anotar();
  const s = conTonos(d)[0];
  const claves = clavesDe(d);
  const max = Math.max(...s.valores, 1);
  const izq = Math.round(Math.min(W * 0.4, Math.max(0, ...d.etiquetas.map(anchoTexto)) * 1.12 + 18));
  const der = Math.max(0, ...s.valores.map((v) => anchoTexto(textoValor(d, v)))) * 1.1 + 12;
  const fila = H / Math.max(1, d.n);
  const alto = Math.round(Math.min(18, fila * 0.56));
  const w = (v) => Math.max(2, Math.round((v / max) * (W - izq - der)));
  const arriba = (i) => Math.round(fila * i + (fila - alto) / 2);
  const barras = s.valores
    .map((v, i) => {
      const y = arriba(i);
      const x1 = izq + w(v);
      const r = Math.min(4, alto / 2, w(v));
      const medio = y + alto / 2;
      return (
        `<text class="ob-grafica__eje ob-grafica__eje--nombre"${k(`x|${claves[i]}`, 0, medio)} data-c="${escapar(claves[i])}" data-i="${i}" x="0" y="${n1(medio + 4)}">${escapar(d.etiquetas[i] || "")}</text>` +
        `<g class="ob-grafica__grupo ob-grafica__grupo--horizontal${apagada(d, i) ? " ob-grafica__grupo--tenue" : ""}" data-c="${escapar(claves[i])}" data-i="${i}" style="--ob-i:${i}">` +
        `<path class="ob-grafica__barra ob-grafica__barra--horizontal" data-i="${i}" data-s="0"${k(`b|${claves[i]}|0`, izq, y, w(v), alto)} d="M${izq} ${y}H${n1(x1 - r)}Q${x1} ${y} ${x1} ${n1(y + r)}V${n1(y + alto - r)}Q${x1} ${y + alto} ${n1(x1 - r)} ${y + alto}H${izq}Z"/></g>` +
        `<text class="ob-grafica__dato"${k(`d|${claves[i]}`, x1, medio)} data-c="${escapar(claves[i])}" data-i="${i}" x="${x1 + 8}" y="${n1(medio + 4)}">${escapar(textoValor(d, v))}</text>`
      );
    })
    .join("");
  return { cajas, plano: `<g style="--ob-cero:${izq}px">${barras}</g>`, indice: (x, y) => Math.floor(y / fila), ancla: () => null, vertical: true };
}

const unidadDe = (d) => [d.prefijo, d.unidad].filter(Boolean).join(" ");
/**
 * Pista: primero de qué momento o categoría se habla; luego cada serie con su trazo y su valor. La unidad
 * va pegada al número si es uno solo; si son varios, una vez, encima de ellos.
 */
function htmlPista(d, cabeza, filas, pie = "") {
  const abajo = pie ? `<span class="ob-pista__pie">${escapar(pie)}${iconoInterno("flecha", 12)}</span>` : "";
  if (filas.length === 1) return `<div class="ob-pista__datos ob-pista__datos--una"><span class="ob-pista__cabeza">${escapar(cabeza)}</span><span class="ob-pista__valor">${escapar(textoValor(d, filas[0].valor))}</span>${abajo}</div>`;
  return `<div class="ob-pista__datos"><span class="ob-pista__cabeza">${escapar(cabeza)}</span><span class="ob-pista__unidad">${escapar(unidadDe(d))}</span>${filas
    .map((f) => `<span${f.suma ? "" : ' class="ob-pista__trazo"'}${f.serie ? ` data-serie="${f.serie}"` : ""}${f.hueca ? " data-hueca" : ""}></span><span class="ob-pista__nombre">${escapar(f.nombre)}</span><span class="ob-pista__valor">${textoValor({}, f.valor)}</span>`)
    .join("")}${abajo}</div>`;
}
/** Lo mismo, dicho en voz alta. */
const decirPista = (d, cabeza, filas, pie = "") => anunciar(`${cabeza}: ${filas.map((f, i) => `${f.nombre} ${i ? textoValor({}, f.valor) : textoValor(d, f.valor)}`).join(", ")}${pie ? `. Enter: ${pie}` : ""}`);
/** Tocar un dato: decide quien escucha ob:dato; si nadie lo impide, lleva a donde diga data-ob-lleva. */
function tocarDato(el, detalle) {
  const ev = emitir(el, "dato", detalle, true);
  const destino = el.getAttribute("data-ob-lleva");
  if (destino && !ev.defaultPrevented) O.vistas.ir(destino);
}
/*
 * Las gráficas oyen «pointermove» y no «pointerover»: al desplazar la página pasan por debajo del cursor, y
 * con «pointerover» se encenderían solas. Con el dedo, que no se pasea, se encienden al tocar.
 */
const pieDe = (el) => (el.hasAttribute("data-ob-lleva") ? el.getAttribute("data-lleva-texto") || "Abrir" : "");

/* ========================================================================================== */
/* Gráficas: de unos datos a otros                                                               */
/* ========================================================================================== */
/*
 * Los datos nuevos salen de los de antes, y tiene que fluir en un portátil de oficina:
 *   · la geometría se sabe al dibujar, así que no se mide nada en la página;
 *   · si el eje se corrió (otras semanas), se corre el plano entero: una sola capa, no una por barra;
 *   · lo que no cambió de sitio no se anima, y una gráfica que no está a la vista tampoco.
 */
const ojoGraficas = new IntersectionObserver((lista) =>
  lista.forEach((e) => {
    e.target.__obALaVista = e.isIntersecting;
    if (e.isIntersecting) e.target.removeAttribute("data-ob-espera");
  })
);
const seMueve = (el) => el.__obALaVista && !reducido();
const viajeDeDatos = () => ({ duration: tiempo("--t-grafica", 560), easing: curva("--curva-morfo") });
/** Mientras dura, la gráfica es una ventana: nada pasa por encima del eje ni se sale (data-mudando, en la hoja). */
function alTerminarMudanza(el, viajes, limpiar) {
  const turno = (el.__obMudanza = {});
  el.setAttribute("data-mudando", "");
  Promise.allSettled(viajes.map((v) => v?.finished)).then(() => {
    limpiar?.();
    if (el.__obMudanza === turno) el.removeAttribute("data-mudando");
  });
}
const matrizDe = (m) => new DOMMatrixReadOnly(getComputedStyle(m).transform);
/** Dónde se ve cada marca ahora mismo: donde se dibujó o, si va a mitad de camino, donde vaya. */
function dondeVan(el, cajas, corrido) {
  const van = new Map(cajas);
  $$("[data-k]", el).forEach((m) => {
    const c = cajas.get(m.getAttribute("data-k"));
    const t = matrizDe(m);
    if (c) van.set(m.getAttribute("data-k"), { x: c.x + t.e + (m.closest(".ob-grafica__plano") ? corrido : 0), y: c.y + t.f, w: c.w * t.a, h: c.h * t.d });
  });
  return van;
}
/** Lleva el dibujo de antes al nuevo. `viejo` y `nuevo` son lo que devolvió cada dibujo; `dibujar` pinta el nuevo. */
function mudarDibujo(el, viejo, dibujar) {
  const viaje = viajeDeDatos();
  const planoViejo = $(".ob-grafica__plano", el);
  const aMedias = el.hasAttribute("data-mudando");
  const llevaba = aMedias ? matrizDe(planoViejo).e : 0;
  const antes = aMedias ? dondeVan(el, viejo.cajas, llevaba) : viejo.cajas;
  const niveles = $$(".ob-grafica__fondo [data-k]", el);
  const nuevo = dibujar();
  // Si el eje quedó más adentro, la ventana se abre hasta donde estaba: de ahí vienen las barras
  $(".ob-grafica__ventana", el).style.setProperty("--ob-izq", `${Math.min(viejo.izq || 0, nuevo.izq || 0)}px`);
  const plano = $(".ob-grafica__plano", el);
  const comunes = [...nuevo.cajas].filter(([k]) => k[0] === "x" && antes.has(k));
  const corridas = comunes.map(([k, c]) => antes.get(k).x - c.x).sort((a, b) => a - b);
  const corrida = corridas[corridas.length >> 1] || 0;
  const igual = (a, b) => Math.abs(a - b) < 1;
  const viajes = [];
  // Lo que ya no está queda en un grupo aparte, con sus colores, hasta que sale
  const grupo = (marcas) => {
    const g = doc.createElementNS("http://www.w3.org/2000/svg", "g");
    g.append(...marcas);
    return g;
  };
  const siguen = new Set([...nuevo.cajas.keys()].filter((k) => k[0] === "x").map((k) => k.slice(2)));
  const salen = grupo($$("[data-c]", planoViejo).filter((m) => !siguen.has(m.getAttribute("data-c"))));
  const seFunden = (g, capa) => {
    if (!g.childNodes.length) return;
    capa.prepend(g);
    viajes.push(animar(g, [{ opacity: 1 }, { opacity: 0 }], { duration: tiempo("--t-salida", 140), fill: "forwards" }));
  };

  const aUna = !nuevo.puntos && Math.abs(corrida) > 1 && [...nuevo.cajas].every(([k, c]) => {
    const a = antes.get(k);
    return !a || (igual(a.y, c.y) && ("nr".includes(k[0]) || (igual(a.x - c.x, corrida) && igual(a.w, c.w) && igual(a.h, c.h))));
  });
  // Lo que se apaga o se enciende lo hace en el camino, no de golpe
  const apagados = new Set($$(".ob-grafica__grupo--tenue", planoViejo).map((g) => g.getAttribute("data-c")));
  $$(".ob-grafica__grupo", plano).forEach((g) => {
    const c = g.getAttribute("data-c");
    const era = apagados.has(c);
    if (antes.has(`x|${c}`) && era !== g.matches(".ob-grafica__grupo--tenue")) viajes.push(animar(g, [{ opacity: era ? 0.42 : 1, offset: 0 }], viaje));
  });
  if (aUna) {
    salen.setAttribute("transform", `translate(${llevaba - corrida} 0)`);
    plano.prepend(salen);
    viajes.push(animar(plano, [{ transform: `translateX(${corrida}px)` }, { transform: "none" }], viaje));
    return alTerminarMudanza(el, viajes, () => salen.remove());
  }
  // Cada marca por su cuenta: la que sigue se estira hasta su medida; la que llega crece desde la base
  $$("[data-k]", el).forEach((m) => {
    const clave = m.getAttribute("data-k");
    const [letra, categoria] = clave.split("|");
    const [a, c] = [antes.get(clave), nuevo.cajas.get(clave)];
    if (a && igual(a.x, c.x) && igual(a.y, c.y) && igual(a.w, c.w) && igual(a.h, c.h)) return;
    const llena = letra === "b" || letra === "p";
    let de;
    if (a) de = { transform: `translate(${a.x - c.x}px, ${a.y - c.y}px)${llena ? ` scale(${a.w / c.w}, ${a.h / c.h})` : ""}` };
    else if (letra === "n") {
      // Un nivel nuevo viene de donde estaría en el eje de antes; si ese eje era de otra medida, entra en su puesto
      const dy = viejo.nivel(Number(categoria)) - nuevo.nivel(Number(categoria));
      de = { transform: `translate(0, ${Math.abs(dy) < nuevo.cero ? dy : 0}px)`, opacity: 0 };
    } else if (!llena || !antes.has(`x|${categoria}`)) de = { transform: `translate(${corrida}px, 0)`, opacity: 0 };
    else de = { transform: nuevo.vertical ? "scale(0, 1)" : m.matches(".ob-grafica__barra--negativa") ? "scale(1, 0)" : `translate(0, ${c.h}px) scale(1, 0)` };
    viajes.push(animar(m, [{ ...de, offset: 0 }], { ...viaje, delay: Math.min(Number(m.getAttribute("data-i")) || 0, 12) * 9, fill: "backwards" }));
  });
  const viejos = grupo(niveles.filter((n) => !nuevo.cajas.has(n.getAttribute("data-k"))));
  seFunden(salen, plano);
  seFunden(viejos, $(".ob-grafica__fondo", el) || plano);
  alTerminarMudanza(el, viajes, () => [salen, viejos].forEach((g) => g.remove()));
}
/** Un reloj con la curva del sistema, para lo único que no se mueve con transform: el trazo de una línea. */
function relojDe({ duration, easing }) {
  const arrancar = (curvaDe) => {
    const reloj = new Animation(new KeyframeEffect(null, null, { duration, easing: curvaDe }));
    reloj.play();
    return reloj;
  };
  try {
    return arrancar(easing);
  } catch {
    return arrancar("ease-in-out"); // un navegador sin linear()
  }
}
/** Una línea a mitad de camino entre dos: a lo largo de cada una, aunque tengan distinta cantidad de puntos. */
function mezclarPuntos(de, a, p) {
  const viejos = de.filter(Boolean);
  const cuantos = a.filter(Boolean).length;
  if (!viejos.length) return a;
  let j = 0;
  return a.map((punto) => {
    if (!punto) return null;
    const t = (j++ / Math.max(1, cuantos - 1)) * (viejos.length - 1);
    const [v, w] = [viejos[Math.floor(t)], viejos[Math.ceil(t)]];
    return punto.map((c, eje) => (v[eje] + (w[eje] - v[eje]) * (t % 1)) * (1 - p) + c * p);
  });
}

/* ========================================================================================== */
/* Gráficas: vida (tamaño, recorrido con ratón y teclado, cambio de datos, leyenda y tabla)      */
/* ========================================================================================== */
function vidaGrafica(el, tipo) {
  const chica = tipo === "sparkline";
  let d = leerDatos(el);
  let dib = null;
  let activo = null;
  let [W, H] = [0, 0];
  let vistos = null; // líneas: por dónde van los puntos ahora mismo

  const dibujar = () => {
    if (!H) el.style.height = `${(H = chica ? 28 : 180)}px`; // sin alto propio se le da uno: así dibujarse no lo cambia
    dib = DIBUJOS_GRAFICA[tipo](d, W, H);
    vistos = dib.puntos;
    el.innerHTML =
      (dib.fondo ? lienzo(W, H, dib.fondo, "ob-grafica__fondo") : "") +
      `<div class="ob-grafica__ventana" style="--ob-izq:${dib.izq || 0}px">${lienzo(W, H, dib.plano, "ob-grafica__plano")}</div>` +
      (dib.frente ? lienzo(W, H, dib.frente, "ob-grafica__frente") : "");
    return dib;
  };
  const soltar = () => {
    if (activo == null) return;
    activo = null;
    el.removeAttribute("data-activa");
    $$("[data-i][data-activa]", el).forEach((m) => m.removeAttribute("data-activa"));
    ocultarPista(true);
  };
  const activar = (i, hablar) => {
    i = limitar(i, 0, d.n - 1);
    if (i === activo || !d.n) return;
    activo = i;
    el.setAttribute("data-activa", "");
    $$(".ob-grafica__grupo", el).forEach((m) => m.toggleAttribute("data-activa", Number(m.getAttribute("data-i")) === i));
    dib.activar?.(i, el);
    const filas = conTonos(d).map((s) => ({ serie: s.serie, nombre: s.nombre || "Valor", valor: s.valores[i] }));
    if (d.apiladas) filas.push({ suma: true, nombre: "Total", valor: sumaEn(d, i) });
    const falta = sumaEn(d, i, "previstos");
    if (falta) filas.push({ serie: "neutra", hueca: true, nombre: d.previstoNombre, valor: falta });
    const cabeza = `${d.eje ? `${d.eje} ` : ""}${d.etiquetas[i] ?? ""}`;
    const p = dib.ancla?.(i); // las horizontales ya llevan el valor escrito: no hace falta pista
    const pie = pieDe(el);
    if (p) {
      const r = el.getBoundingClientRect();
      mostrarPista({ x: r.left + p.x, y: r.top + p.y }, htmlPista(d, cabeza, filas, pie), { inmediata: true, separacion: 12 });
    }
    if (hablar) decirPista(d, cabeza, filas, pie);
  };
  /** Qué se tocó: la barra o el punto bajo el dedo; en una pila, por fuera de los tramos, la pila entera. */
  const tocar = (i, marca, y, desde) => {
    const propias = d.series.map((_, k) => k).filter((k) => !d.series[k].comparacion && d.series[k].valores[i] != null);
    if (!propias.length) return;
    let k = marca ? Number(marca.getAttribute("data-s")) : d.apiladas && propias.length > 1 ? null : propias[0];
    if (dib.puntos) {
      const lejos = (s) => Math.abs(dib.puntos[s][i][1] - (y ?? dib.puntos[propias[0]][i][1]));
      k = propias.reduce((a, b) => (lejos(b) < lejos(a) ? b : a));
      marca = $(`.ob-grafica__marcador[data-s="${k}"]`, el);
    }
    marca ||= $$(`.ob-grafica__barra[data-i="${i}"]`, el).sort((a, b) => b.getBBox().height - a.getBBox().height)[0];
    tocarDato(el, { i, etiqueta: d.etiquetas[i] ?? "", serie: k == null ? null : d.series[k].nombre, valor: k == null ? sumaEn(d, i) : d.series[k].valores[i], elemento: desde || marca || el });
  };

  // La de una cifra solo se recorre si dice de qué día es cada punto, y eso puede llegar después, por código
  let recorrida = false;
  const recorrer = () => {
    if (recorrida || (chica && !d.etiquetas.length)) return;
    recorrida = true;
    el.removeAttribute("aria-hidden");
    const cual = (e) => {
      const r = el.getBoundingClientRect();
      const i = dib?.indice(e.clientX - r.left, e.clientY - r.top);
      return i >= 0 && i < d.n ? i : null;
    };
    el.addEventListener("pointermove", (e) => {
      const i = cual(e);
      if (i == null) soltar();
      else activar(i, false);
    });
    el.addEventListener("pointerleave", soltar);
    el.addEventListener("blur", soltar);
    el.addEventListener("click", (e) => {
      const i = cual(e);
      if (i == null) return;
      activo = null; // al pulsar se esconde la pista: vuelve a salir
      activar(i, false);
      tocar(i, e.target.closest?.(".ob-grafica__barra"), e.clientY - el.getBoundingClientRect().top);
    });
    el.addEventListener("keydown", (e) => {
      const [mas, menos] = dib?.vertical ? ["ArrowDown", "ArrowUp"] : ["ArrowRight", "ArrowLeft"];
      const ir = { [mas]: (activo ?? -1) + 1, [menos]: (activo ?? d.n) - 1, Home: 0, End: d.n - 1 }[e.key];
      if (activo != null && (e.key === "Escape" || e.key === "Enter")) {
        e.preventDefault();
        return e.key === "Enter" ? tocar(activo) : soltar();
      }
      if (ir == null) return;
      e.preventDefault();
      activar(ir, true);
    });
    // Se recorre con las flechas; el resumen lo da aria-label y los valores se dicen en voz alta
    el.tabIndex = 0;
    el.setAttribute("role", "group");
    el.setAttribute("aria-roledescription", "gráfica");
  };
  if (chica && !el.hasAttribute("role")) el.setAttribute("aria-hidden", "true");
  recorrer();
  if (!chica) leyendaDe(el, d);

  const vida = {
    datos: () => d,
    tocar,
    redibujar() {
      el.setAttribute("data-ob-dibujada", "");
      [W, H] = [el.clientWidth, el.clientHeight];
      if (W) dibujar();
    },
    senalar: (i) => (i == null ? soltar() : activar(i)),
    reproducir() {
      el.removeAttribute("data-ob-dibujada");
      if (W) dibujar(); // si aún no tiene tamaño, la dibuja el observador: medir aquí obligaría a acomodar la página
    },
    /** Los datos nuevos salen de los de antes; si llegan otros a mitad de camino, siguen desde lo que se ve. */
    fijar(op) {
      const [viejo, de] = [dib, vistos];
      const habia = dib && d.series.some((s) => s.valores.some((v) => v != null));
      soltar();
      d = leerDatos(el, op);
      recorrer();
      if (!chica) leyendaDe(el, d);
      if (el.__obTabla) return el.__obTabla.refrescar();
      if (!habia) return vida.reproducir();
      if (!W) return; // escondida: se dibuja cuando se vea
      el.setAttribute("data-ob-dibujada", "");
      if (!seMueve(el)) return void dibujar();
      mudarDibujo(el, viejo, dibujar);
      if (!de?.length || de.length !== dib.puntos?.length) return;
      const { trazar, puntos } = dib;
      const reloj = relojDe(viajeDeDatos());
      const paso = () => {
        if (dib.trazar !== trazar) return; // ya hay otro dibujo
        const sigue = reloj.playState !== "finished";
        vistos = sigue ? puntos.map((p, k) => mezclarPuntos(de[k], p, reloj.effect.getComputedTiming().progress ?? 1)) : puntos;
        trazar(el, vistos);
        if (sigue) requestAnimationFrame(paso);
      };
      paso();
    },
    /** Las barras o los puntos, para llevarlos a la tabla y traerlos de vuelta (ver `tumbar`). */
    marcas(r = el.getBoundingClientRect()) {
      if (dib.puntos) {
        return dib.puntos.flatMap((pts, k) => {
          const linea = $(`[data-linea="${k}"]`, el);
          return pts.flatMap((p, i) => (p ? [{ clave: `${i}|${k}`, de: linea, x: r.left + p[0], y: r.top + p[1], angulo: 90, lejos: -3, largo: 6, grueso: 6 }] : []));
        });
      }
      return $$(".ob-grafica__barra", el).flatMap((m) => {
        const c = dib.cajas.get(m.getAttribute("data-k"));
        if (!c) return []; // ya no está en los datos: se está yendo
        const comun = { clave: `${m.getAttribute("data-i")}|${m.getAttribute("data-s")}${m.matches(".ob-grafica__barra--prevista") ? "|p" : ""}`, de: m };
        if (dib.vertical) return { ...comun, ...acostada(r.left + c.x, r.left + c.x, r.top + c.y, c.w, c.h) };
        const baja = m.matches(".ob-grafica__barra--negativa");
        return { ...comun, x: r.left + c.x + c.w / 2, y: r.top + dib.cero, angulo: baja ? 180 : 0, lejos: baja ? c.y - dib.cero : dib.cero - c.y - c.h, largo: c.h, grueso: c.w };
      });
    },
    /** Los rótulos del eje que se ven: su puesto y dónde quedan. */
    rotulos(r = el.getBoundingClientRect()) {
      const claves = clavesDe(d);
      return d.etiquetas.flatMap((texto, i) => {
        const c = dib.cajas.get(`x|${claves[i]}`);
        return c ? [{ i, texto, x: r.left + c.x, y: r.top + c.y, alInicio: dib.vertical }] : [];
      });
    }
  };
  // El tamaño lo trae el aviso: preguntarlo aquí obligaría a acomodar la página una vez por gráfica
  new ResizeObserver(([{ contentRect: r }]) => {
    const [ancho, alto] = [Math.round(r.width), Math.round(r.height)];
    if (ancho === W && alto === H) return;
    [W, H] = [ancho, alto];
    if (!W) return;
    // Crece una sola vez, al estrenarse: cambiar de tamaño o volver a la pantalla no la repite
    if (dib) el.setAttribute("data-ob-dibujada", "");
    dibujar();
  }).observe(el);
  return vida;
}
/**
 * Con dos series o más hay leyenda, salvo que los nombres vayan en la propia gráfica. Va encima; con
 * data-leyenda="id" va en ese elemento (la cabecera de la tarjeta, por ejemplo) y con "no", en ninguna parte.
 */
function leyendaDe(el, d) {
  const donde = el.getAttribute("data-leyenda");
  const aparte = donde && donde !== "no" ? elemento(donde) : null;
  const propia = el.previousElementSibling?.matches("[data-ob-leyenda-auto]") ? el.previousElementSibling : null;
  const previsto = d.series.some((s) => s.previstos?.some(Boolean));
  if ((d.series.length < 2 && !previsto) || d.directas || donde === "no") return aparte ? aparte.replaceChildren() : propia?.remove();
  const linea = el.getAttribute("data-ob-grafica") === "lineas";
  const caja = aparte || propia || crear("div", "ob-leyenda");
  const html =
    conTonos(d)
      .map((s) => `<span class="ob-leyenda__elemento"><span class="ob-leyenda__muestra${linea ? " ob-leyenda__muestra--linea" : ""}"${tono(s)}></span>${escapar(s.nombre)}</span>`)
      .join("") + (previsto ? `<span class="ob-leyenda__elemento"><span class="ob-leyenda__muestra ob-leyenda__muestra--hueca"></span>${escapar(d.previstoNombre)}</span>` : "");
  if (caja.innerHTML !== html) caja.innerHTML = html;
  if (aparte || propia) return;
  caja.setAttribute("data-ob-leyenda-auto", "");
  el.before(caja);
}

/* --- Anillo: el centro dice el total y, al pasar por un tramo, el suyo --------------------------- */
function vidaAnillo(el) {
  const at = (n) => el.getAttribute(`data-${n}`);
  let segmentos = [];
  let texto = {};
  let activo = null;
  const leer = (op = {}) => {
    const valores = op.valores || nums(at("valores")) || [];
    const etiquetas = op.etiquetas || (at("etiquetas") || "").split(",");
    const series = op.series || (at("series") || "").split(",").map((s) => s.trim());
    segmentos = op.segmentos || valores.map((v, i) => ({ valor: v, etiqueta: (etiquetas[i] || "").trim(), serie: series[i] || i + 1 }));
    texto = { prefijo: op.prefijo ?? at("prefijo") ?? "", unidad: op.unidad ?? at("unidad") ?? "" };
  };
  const tam = Number(at("tamano")) || 120;
  const grosor = Number(at("grosor")) || 12;
  const r = (tam - grosor) / 2;
  el.classList.add("ob-dona");
  el.style.minWidth = el.style.minHeight = `${tam}px`;
  el.tabIndex = 0;
  el.setAttribute("role", "group");
  el.setAttribute("aria-roledescription", "gráfica");
  const suma = () => segmentos.reduce((s, x) => s + x.valor, 0);
  const total = () => suma() || 1; // para repartir, nunca cero
  const leyenda = () => (at("leyenda") ? elemento(at("leyenda")) : null);
  const centro = (i) => {
    const s = segmentos[i];
    const [valor, etiqueta] = s
      ? [`${formatear((s.valor / total()) * 100, 0)} %`, s.etiqueta]
      : [at("centro") ?? textoValor(texto, suma()), at("centro-etiqueta") ?? "Total"];
    $(".ob-dona__valor", el).textContent = valor;
    $(".ob-dona__etiqueta", el).textContent = etiqueta;
  };
  const pintar = () => {
    const aire = segmentos.length > 1 ? (2.5 / (2 * Math.PI * r)) * 100 : 0;
    const circulo = (clase, extra) => `<circle class="${clase}" cx="${tam / 2}" cy="${tam / 2}" r="${r}" stroke-width="${grosor}" pathLength="100"${extra}/>`;
    let acum = 0;
    const arcos = segmentos.map((s, i) => {
      const parte = (s.valor / total()) * 100;
      const largo = s.valor ? Math.max(0.5, parte - aire) : 0;
      const c = circulo("ob-dona__segmento", ` data-i="${i}" data-serie="${s.serie || i + 1}" style="--ob-i:${i}" stroke-dasharray="${largo.toFixed(2)} ${(100 - largo).toFixed(2)}" stroke-dashoffset="${(-acum - aire / 2).toFixed(2)}"`);
      acum += parte;
      return c;
    });
    el.innerHTML =
      `<svg width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}" aria-hidden="true">${suma() ? arcos.join("") : circulo("ob-dona__carril", "")}</svg>` +
      '<div class="ob-dona__centro"><span class="ob-dona__valor"></span><span class="ob-dona__etiqueta"></span></div>';
    centro(null);
  };
  const activar = (i, hablar) => {
    if (i === activo) return;
    activo = i;
    const marcar = (caja, partes) => {
      caja?.toggleAttribute("data-activa", i != null);
      partes.forEach((p, k) => p.toggleAttribute("data-activa", k === i));
    };
    marcar(el, $$(".ob-dona__segmento", el));
    marcar(leyenda(), $$(".ob-leyenda__elemento", leyenda() || crear("i")));
    centro(i);
    const s = segmentos[i];
    if (hablar && s) anunciar(`${s.etiqueta}: ${textoValor(texto, s.valor)}, ${formatear((s.valor / total()) * 100, 0)} %`);
  };
  const tocar = (i) => segmentos[i] && tocarDato(el, { i, etiqueta: segmentos[i].etiqueta, serie: null, valor: segmentos[i].valor, elemento: $$(".ob-dona__segmento", el)[i] });
  const tramoDe = (e) => {
    const i = e.target.closest?.(".ob-dona__segmento")?.getAttribute("data-i");
    return i == null ? null : Number(i);
  };
  el.addEventListener("pointermove", (e) => activar(tramoDe(e)));
  el.addEventListener("pointerleave", () => activar(null));
  el.addEventListener("blur", () => activar(null));
  el.addEventListener("click", (e) => {
    activar(tramoDe(e));
    tocar(tramoDe(e));
  });
  el.addEventListener("keydown", (e) => {
    const n = segmentos.length;
    if (e.key === "Enter" && activo != null) return tocar(activo);
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d || !n) return;
    e.preventDefault();
    activar(((activo ?? (d > 0 ? -1 : n)) + d + n) % n, true);
  });
  const caja = leyenda();
  const filaDe = (e) => $$(".ob-leyenda__elemento", caja).indexOf(e.target.closest(".ob-leyenda__elemento"));
  caja?.addEventListener("pointermove", (e) => activar(filaDe(e) < 0 ? null : filaDe(e)));
  caja?.addEventListener("pointerleave", () => activar(null));
  leer();
  pintar();
  return {
    datos: () => ({ eje: "", etiquetas: segmentos.map((s) => s.etiqueta), series: [{ nombre: "Valor", valores: segmentos.map((s) => s.valor) }], ...texto, n: segmentos.length }),
    reproducir: pintar,
    fijar(op) {
      leer(op);
      pintar();
    }
  };
}

/* --- Mapa de calor: un solo tono; se recorre con las flechas ------------------------------------ */
/*
 * data-datos='{"filas":[…],"columnas":[…],"valores":[[…],…],"nombre":"…","unidad":"…","hoy":[fila, columna]}'
 * Con data-margen, sus columnas caen en la misma vertical que las barras de la gráfica de arriba.
 */
function vidaCalor(el) {
  let d = {};
  let texto = {};
  const nombreDeCelda = (i, j) => `${d.filas[i]}, ${d.columnas[j]}`;
  const valorDe = (i, j) => (d.valores[i][j] == null ? "sin dato" : textoValor(texto, d.valores[i][j]));
  const pintar = () => {
    const todos = d.valores.flat().filter((v) => v != null);
    const min = d.min ?? Math.min(0, ...todos);
    const max = d.max ?? Math.max(...todos, 1);
    const [f, c] = d.hoy || [];
    el.style.setProperty("--columnas", d.columnas.length);
    const margen = d.margen ?? el.getAttribute("data-margen");
    if (margen) el.style.setProperty("--ob-margen", `${margen}px`);
    el.innerHTML =
      `<div role="row" class="ob-calor__renglon"><span role="columnheader"></span>${d.columnas.map((x, j) => `<span class="ob-calor__columna"${j === c ? " data-hoy" : ""} role="columnheader">${escapar(x)}</span>`).join("")}</div>` +
      d.filas
        .map(
          (x, i) =>
            `<div role="row" class="ob-calor__renglon"><span class="ob-calor__fila"${i === f ? " data-hoy" : ""} role="rowheader">${escapar(x)}</span>${d.valores[i]
              .map((v, j) => {
                const peso = v == null ? 0 : (v - min) / (max - min || 1);
                return `<span class="ob-calor__celda" role="gridcell" tabindex="${i || j ? -1 : 0}" data-f="${i}" data-c="${j}" aria-label="${escapar(`${nombreDeCelda(i, j)}: ${valorDe(i, j)}`)}"${v == null ? " data-vacia" : ""}${i === f && j === c ? " data-hoy" : ""}${peso > 0.5 ? " data-fuerte" : ""} style="--ob-v:${peso.toFixed(3)}"></span>`;
              })
              .join("")}</div>`
        )
        .join("") +
      (el.getAttribute("data-escala") === "no" ? "" : `<div class="ob-calor-escala" aria-hidden="true">${formatear(min)}<span class="ob-calor-escala__barra"></span>${escapar(textoValor(texto, max))}</div>`);
  };
  const leer = (op) => {
    d = { ...(el.getAttribute("data-datos") ? JSON.parse(el.getAttribute("data-datos")) : {}), ...op };
    texto = { prefijo: d.prefijo || "", unidad: d.unidad || "" };
    return !!d.valores; // por código, los datos llegan justo después
  };
  /** Otras columnas: una cinta con lo de antes y lo de ahora se corre por detrás de los nombres de las filas. */
  const correr = (columnas) => {
    const puestos = new Set(d.columnas.length === columnas.length ? d.columnas.flatMap((c, j) => (columnas.includes(c) ? [columnas.indexOf(c) - j] : [])) : []);
    const [puesto] = puestos;
    if (puestos.size !== 1 || !puesto) return pintar();
    const [primera, segunda] = $$(".ob-calor__columna", el);
    const [ancho, alto, borde] = [el.clientWidth, el.clientHeight, primera.offsetLeft];
    const corrida = (segunda.offsetLeft - borde) * puesto;
    const copia = (x) => {
      const c = el.cloneNode(true);
      ["id", "role", "tabindex", "data-ob-grafica", "data-mudando", "aria-label"].forEach((a) => c.removeAttribute(a));
      c.style.cssText += `;position:absolute;top:0;left:${x - borde}px;width:${ancho}px;height:${alto}px`;
      return c;
    };
    const enCurso = $(".ob-grafica__cinta", el);
    const llevaba = enCurso ? matrizDe(enCurso.firstElementChild).e : 0;
    enCurso?.remove();
    const vieja = copia(-corrida);
    // Las columnas que siguen las pone la copia nueva: dibujados dos veces, sus nombres se verían gruesos
    $$(".ob-calor__renglon", vieja).forEach((r) => columnas.forEach((c, j) => d.columnas.includes(c) && (r.children[j + 1].style.visibility = "hidden")));
    const hastaAqui = $(".ob-calor-escala", el)?.offsetTop ?? alto;
    pintar();
    const cinta = crear("div", "ob-grafica__cinta");
    cinta.style.cssText = `left:${borde}px;height:${hastaAqui}px`;
    cinta.inert = true;
    const dentro = crear("div");
    dentro.append(vieja, copia(0));
    cinta.append(dentro);
    el.append(cinta);
    alTerminarMudanza(el, [animar(dentro, [{ transform: `translateX(${corrida + llevaba}px)` }, { transform: "none" }], viajeDeDatos())], () => cinta.remove());
  };
  const celdaDe = (e) => e.target.closest?.(".ob-calor__celda");
  const puestoDe = (c) => [Number(c.getAttribute("data-f")), Number(c.getAttribute("data-c"))];
  /** Al señalar una celda se encienden también su fila y su columna: se lee el cruce sin contar. */
  let encendida = null;
  const mostrar = (c) => {
    if (c === encendida) return;
    encendida = c;
    $$("[data-activa]", el).forEach((x) => x.removeAttribute("data-activa"));
    if (!c) return ocultarPista(true);
    const [i, j] = puestoDe(c);
    $$(".ob-calor__fila", el)[i].setAttribute("data-activa", "");
    $$(".ob-calor__columna", el)[j].setAttribute("data-activa", "");
    mostrarPista(c, htmlPista(texto, nombreDeCelda(i, j), [{ valor: d.valores[i][j] }], pieDe(el)), { inmediata: true });
  };
  const tocar = (c) => {
    const [i, j] = puestoDe(c);
    if (d.valores[i][j] != null) tocarDato(el, { i: j, etiqueta: d.columnas[j], serie: d.filas[i], valor: d.valores[i][j], elemento: c });
  };
  el.classList.add("ob-calor");
  el.setAttribute("role", "grid");
  el.addEventListener("pointermove", (e) => mostrar(celdaDe(e) || null));
  el.addEventListener("pointerleave", () => mostrar(null));
  el.addEventListener("focusin", (e) => conFocoVisible(e.target) && mostrar(celdaDe(e)));
  el.addEventListener("focusout", () => mostrar(null));
  el.addEventListener("click", (e) => {
    const c = celdaDe(e);
    if (!c) return;
    encendida = null; // al pulsar se esconde la pista: vuelve a salir
    mostrar(c);
    tocar(c);
  });
  el.addEventListener("keydown", (e) => {
    const c = celdaDe(e);
    if (c && e.key === "Enter") return tocar(c);
    const paso = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0], Home: [0, -99], End: [0, 99] }[e.key];
    if (!c || !paso) return;
    e.preventDefault();
    const [i, j] = puestoDe(c);
    const destino = $(`[data-f="${limitar(i + paso[0], 0, d.filas.length - 1)}"][data-c="${limitar(j + paso[1], 0, d.columnas.length - 1)}"]`, el);
    c.tabIndex = -1;
    destino.tabIndex = 0;
    enfocar(destino);
  });
  if (leer()) pintar();
  return {
    datos: () => ({ eje: d.eje || "", etiquetas: d.columnas, series: d.filas.map((f, i) => ({ nombre: f, valores: d.valores[i] })), ...texto, n: d.columnas.length }),
    reproducir: pintar,
    fijar(op) {
      const columnas = d.columnas;
      if (!leer(op)) return;
      if (el.__obTabla) return el.__obTabla.refrescar();
      if (columnas && seMueve(el)) correr(columnas);
      else pintar();
    }
  };
}

/* --- Meta: lo que va contra lo prometido ------------------------------------------------------ */
/*
 * data-datos='{"unidad":"u","elementos":[{"nombre":"Bogotá","valor":8420,"meta":8000,"previsto":600}, …]}'
 * Todas las filas comparten la escala: la meta es una sola raya y lo que la pasa, se ve cuánto la pasa.
 * `previsto` es la parte del valor que falta por pasar; va hueca, igual que en las barras.
 */
function vidaMeta(el) {
  let d = { elementos: [] };
  let texto = {};
  let activo = null;
  let puestos = new Map(); // nombre → su puesto y sus anchos, en %
  const filas = () => $$(".ob-meta__fila", el);
  const pintar = () => {
    const veces = Math.max(1, ...d.elementos.filter((x) => x.meta).map((x) => x.valor / x.meta)) * 1.04;
    const ancho = (v, meta) => (meta ? (v / meta / veces) * 100 : 0); // sin meta no hay contra qué medir
    puestos = new Map(d.elementos.map((x, i) => [x.nombre, { i, hecho: ancho(x.valor - (x.previsto || 0), x.meta), previsto: ancho(x.previsto || 0, x.meta) }]));
    const barra = (clase, w) => (w > 0 ? `<span class="ob-meta__barra${clase}" style="width:${w.toFixed(2)}%"></span>` : "");
    el.style.setProperty("--ob-raya", `${(100 / veces).toFixed(2)}%`);
    el.innerHTML =
      `<span class="ob-meta__raya" aria-hidden="true"><span class="ob-meta__titulo">${escapar(d.nombre || "Meta")}</span></span>` +
      d.elementos
        .map((x, i) => {
          const { hecho, previsto } = puestos.get(x.nombre);
          return (
            `<div class="ob-meta__fila" data-i="${i}" style="--ob-i:${i}"><span class="ob-meta__nombre">${escapar(x.nombre)}</span>` +
            `<span class="ob-meta__pista" role="meter" aria-label="${escapar(x.nombre)}" aria-valuemin="0" aria-valuemax="${x.meta}" aria-valuenow="${x.valor}" aria-valuetext="${escapar(`${textoValor(texto, x.valor)} de ${textoValor(texto, x.meta)}`)}">` +
            `${barra("", hecho)}${barra(" ob-meta__barra--prevista", previsto)}</span>` +
            `<span class="ob-meta__valor"${x.meta && x.valor >= x.meta ? " data-cumple" : ""}>${x.meta ? `${formatear((x.valor / x.meta) * 100, 0)} %` : "—"}</span></div>`
          );
        })
        .join("");
  };
  const leer = (op) => {
    d = { ...(el.getAttribute("data-datos") ? JSON.parse(el.getAttribute("data-datos")) : d), ...op };
    texto = { prefijo: d.prefijo || "", unidad: d.unidad || "" };
  };
  /** Cada fila va a su puesto nuevo y su barra se estira hasta lo que mide ahora. */
  const mudar = () => {
    const antes = puestos;
    const alto = filas()[0].offsetHeight;
    const largo = $(".ob-meta__pista", el).clientWidth / 100;
    pintar();
    const viaje = viajeDeDatos();
    const viajes = [];
    const ir = (m, transform, i) => viajes.push(animar(m, [{ transform, offset: 0 }], { ...viaje, delay: Math.min(i, 12) * 9, fill: "backwards" }));
    filas().forEach((f, i) => {
      const [a, b] = [antes.get(d.elementos[i].nombre), puestos.get(d.elementos[i].nombre)];
      if (!a) return;
      if (a.i !== i) ir(f, `translateY(${(a.i - i) * alto}px)`, i);
      const [hecha, prevista] = [$(".ob-meta__barra:not(.ob-meta__barra--prevista)", f), $(".ob-meta__barra--prevista", f)];
      if (hecha && Math.abs(a.hecho - b.hecho) > 0.2) ir(hecha, `scaleX(${a.hecho / b.hecho})`, i);
      if (prevista && Math.abs(a.hecho - b.hecho) + Math.abs(a.previsto - b.previsto) > 0.2) ir(prevista, `translateX(${(a.hecho - b.hecho) * largo}px) scaleX(${a.previsto / b.previsto})`, i);
    });
    alTerminarMudanza(el, viajes);
  };
  const activar = (i, hablar) => {
    if (i === activo) return;
    activo = i;
    el.toggleAttribute("data-activa", i != null);
    filas().forEach((f, k) => f.toggleAttribute("data-activa", k === i));
    const x = d.elementos[i];
    if (!x) return ocultarPista(true);
    const dice = [{ serie: null, nombre: d.valorNombre || "Va", valor: x.valor }, { serie: "neutra", nombre: d.nombre || "Meta", valor: x.meta }];
    if (x.previsto) dice.splice(1, 0, { serie: "neutra", hueca: true, nombre: d.previstoNombre || "Previsto", valor: x.previsto });
    mostrarPista($(".ob-meta__pista", filas()[i]), htmlPista(texto, x.nombre, dice, pieDe(el)), { inmediata: true });
    if (hablar) decirPista(texto, x.nombre, dice, pieDe(el));
  };
  const filaDe = (e) => {
    const i = e.target.closest?.(".ob-meta__fila")?.getAttribute("data-i");
    return i == null ? null : Number(i);
  };
  const tocar = (i) => tocarDato(el, { i, etiqueta: d.elementos[i].nombre, serie: null, valor: d.elementos[i].valor, elemento: $(".ob-meta__barra", filas()[i]) || filas()[i] });
  el.classList.add("ob-meta");
  el.tabIndex = 0;
  el.setAttribute("role", "group");
  el.setAttribute("aria-roledescription", "gráfica");
  el.addEventListener("pointermove", (e) => activar(filaDe(e)));
  el.addEventListener("pointerleave", () => activar(null));
  el.addEventListener("blur", () => activar(null));
  el.addEventListener("click", (e) => {
    const i = filaDe(e);
    if (i == null) return;
    activo = null; // al pulsar se esconde la pista: vuelve a salir
    activar(i);
    tocar(i);
  });
  el.addEventListener("keydown", (e) => {
    const n = d.elementos.length;
    if (activo != null && (e.key === "Escape" || e.key === "Enter")) return e.preventDefault(), e.key === "Enter" ? tocar(activo) : activar(null);
    const ir = { ArrowDown: (activo ?? -1) + 1, ArrowUp: (activo ?? n) - 1, Home: 0, End: n - 1 }[e.key];
    if (ir == null || !n) return;
    e.preventDefault();
    activar(limitar(ir, 0, n - 1), true);
  });
  leer();
  pintar();
  return {
    datos: () => ({ eje: d.eje || "", etiquetas: d.elementos.map((x) => x.nombre), series: [{ nombre: d.valorNombre || "Va", valores: d.elementos.map((x) => x.valor), previstos: d.elementos.map((x) => x.previsto || 0) }, { nombre: d.nombre || "Meta", serie: "neutra", valores: d.elementos.map((x) => x.meta) }], ...texto, n: d.elementos.length }),
    reproducir: pintar,
    marcas: () =>
      $$(".ob-meta__barra", el).map((m) => {
        const [r, i] = [m.getBoundingClientRect(), m.closest("[data-i]").getAttribute("data-i")];
        return { clave: `${i}|0${m.matches(".ob-meta__barra--prevista") ? "|p" : ""}`, de: m, ...acostada(m.parentNode.getBoundingClientRect().left, r.left, r.top, r.width, r.height) };
      }),
    rotulos: () =>
      $$(".ob-meta__nombre", el).map((m, i) => {
        const r = m.getBoundingClientRect();
        return { i, texto: m.textContent, x: r.left, y: r.top + r.height / 2, alInicio: true };
      }),
    fijar(op) {
      const habia = d.elementos.length;
      activar(null);
      leer(op);
      if (el.__obTabla) return el.__obTabla.refrescar();
      if (!habia) return pintar();
      el.setAttribute("data-ob-dibujada", "");
      if (seMueve(el)) mudar();
      else pintar();
    }
  };
}

const VIDAS = { barras: vidaGrafica, lineas: vidaGrafica, sparkline: vidaGrafica, anillo: vidaAnillo, calor: vidaCalor, meta: vidaMeta };
function iniciarGrafica(el) {
  const tipo = el.getAttribute("data-ob-grafica");
  // La clase da el color y el tamaño: si falta, se pone sola
  if (!el.matches(".ob-grafica, .ob-sparkline, .ob-dona")) el.classList.add({ sparkline: "ob-sparkline", anillo: "ob-dona" }[tipo] || "ob-grafica");
  el.setAttribute("data-ob-espera", "");
  el.__obGrafica = VIDAS[tipo]?.(el, tipo);
  ojoGraficas.observe(el);
  pasarTurno(el, () => {
    if (!el.hasAttribute("data-ob-espera")) return;
    el.setAttribute("data-ob-dibujada", "");
    el.removeAttribute("data-ob-espera");
  });
}
/** Obsidiana.graficas.barras(el, { valores, etiquetas, … }): dibuja, o lleva los datos nuevos a su sitio. */
O.graficas = Object.fromEntries(
  Object.keys(VIDAS).map((tipo) => [
    tipo,
    (cual, op = {}) => {
      const el = elemento(cual);
      if (!el) return;
      if (!el.__obGrafica) {
        el.setAttribute("data-ob-grafica", tipo);
        iniciar(el);
      }
      if (Object.keys(op).length) el.__obGrafica.fijar(op);
    }
  ])
);
O.graficas.reproducir = (cual) => elemento(cual)?.__obGrafica?.reproducir();
/** Obsidiana.graficas.tabla(el): la acuesta en su tabla o la levanta. Las dos veces avisa con «ob:tabla». */
O.graficas.tabla = (cual) => cambiarVista(elemento(cual));
/** Marca un punto como si el cursor estuviera encima; sin índice, lo suelta. */
O.graficas.senalar = (cual, i) => elemento(cual)?.__obGrafica?.senalar?.(i);

/* ========================================================================================== */
/* La gráfica se acuesta y queda en su tabla                                                     */
/* ========================================================================================== */
/*
 * Toda gráfica tiene su tabla: <button data-ob-ver-tabla="id-de-la-grafica">. Cada columna cae girando
 * sobre su base, como un dominó, y queda acostada en su fila con el número al lado; los rótulos del eje
 * pasan a la primera columna. De vuelta, se levanta: se ve que es el mismo dato. Una pila cae entera, así
 * que sus tramos quedan en el orden de las columnas. Lo que no tiene barras (el anillo, el calor) se funde.
 * La tabla ocupa justo el sitio de la gráfica y reparte el alto entre sus filas.
 *
 * Cada cambio emite "ob:tabla" con { abierta }: su botón, y quien quiera, sabe qué se está viendo.
 */
function htmlTablaDe(d, lleva) {
  const unidad = unidadDe(d);
  const conUnidad = (nombre) => (unidad && normalizar(nombre) !== normalizar(unidad) ? `${nombre}, ${unidad}` : nombre);
  const tope = Math.max(1, ...d.series.flatMap((s) => s.valores.map((v) => Math.abs(v || 0))));
  // Apiladas, el total es una columna más. La unidad se dice una sola vez: en él, o en la primera serie
  const conTotal = d.apiladas && d.series.length > 1;
  const titulo = (texto) => `<th scope="col" data-alineacion="derecha">${escapar(texto)}</th>`;
  const carril = (dentro = "") => `<td class="ob-grafica-tabla__carril" aria-hidden="true">${dentro}</td>`;
  const celda = (s, k, i) => {
    const v = s.valores[i];
    const falta = Math.min(Math.abs(v || 0), s.previstos?.[i] || 0);
    const tramo = (cuanto, clave, clase = "") => (cuanto > 0 ? `<i class="ob-celda-barra${clase}"${tono(s)} data-clave="${clave}" style="width:${((cuanto / tope) * 100).toFixed(1)}%"></i>` : "");
    return `<td data-alineacion="derecha">${v == null ? VACIO : formatear(v)}</td>${carril(tramo(Math.abs(v || 0) - falta, `${i}|${k}`) + tramo(falta, `${i}|${k}|p`, " ob-celda-barra--prevista"))}`;
  };
  const fila = (_, i) => {
    const nombre = `<span data-rotulo="${i}">${escapar(d.etiquetas[i] ?? i + 1)}</span>`;
    return (
      `<tr data-i="${i}"${lleva ? " data-fila data-abrible" : ""}${i === d.hoy ? " data-hoy" : ""}${apagada(d, i) ? " data-tenue" : ""}><td>${lleva ? `<button type="button">${nombre}</button>` : nombre}</td>` +
      conTonos(d).map((s, k) => celda(s, k, i)).join("") +
      (conTotal ? `<td class="ob-grafica-tabla__total" data-alineacion="derecha">${formatear(sumaEn(d, i))}</td>` : "") +
      "</tr>"
    );
  };
  return (
    `<table class="ob-tabla ob-tabla--auto" style="--ob-filas:${d.n}"><thead><tr><th scope="col">${escapar(d.eje) || '<span class="ob-solo-lector">Categoría</span>'}</th>` +
    `${d.series.map((s, k) => titulo(conTotal || k ? s.nombre : conUnidad(s.nombre || "Valor")) + carril()).join("")}${conTotal ? titulo(conUnidad("Total")) : ""}</tr></thead>` +
    `<tbody>${Array.from({ length: d.n }, fila).join("")}</tbody></table>`
  );
}
/** Una barra acostada: nace en `base` y apunta a la derecha. */
const acostada = (base, x, y, w, h) => ({ x: base, y: y + h / 2, angulo: 90, lejos: x - base, largo: w, grueso: h });
/**
 * Una barra a mitad de camino (t de 0 a 1). Al acostarse primero cae y, ya caída, se separa de su pila;
 * al levantarse, la misma película al revés: se junta y sube.
 */
function enCamino(de, a, t, sube) {
  const suave = (desde, hasta) => {
    const p = limitar(((sube ? 1 - t : t) - desde) / (hasta - desde), 0, 1);
    const s = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
    return sube ? 1 - s : s;
  };
  const [cae, viaja, separa] = [suave(0, 0.78), suave(0.04, 0.92), suave(0.3, 1)];
  const entre = (campo, p) => de[campo] + (a[campo] - de[campo]) * p;
  return { x: entre("x", viaja), y: entre("y", viaja), angulo: entre("angulo", cae), grueso: entre("grueso", separa), lejos: entre("lejos", separa), largo: entre("largo", separa) };
}
const CUADROS_CAIDA = 16;
/**
 * Lleva una barra de una vista a la otra girando sobre su base (x, y). `lejos` es lo que hay entre la base
 * y ella: los tramos de una pila comparten base y por eso caen como una sola pieza. La cara mide lo más
 * grande de las dos puntas: siempre se achica, porque una capa pequeña estirada se ve borrosa.
 */
function tumbar(de, a, sube, op) {
  const { color, borde, opacidad } = de;
  const [w, h] = [Math.max(de.grueso, a.grueso), Math.max(de.largo, a.largo)];
  const cara = crear("i", "ob-viajero");
  cara.style.cssText = `left:${-w / 2}px;top:${-h}px;width:${w}px;height:${h}px;transform-origin:50% 100%;--ob-radio:2px 2px 0 0;--ob-de:${color};opacity:${opacidad}${borde ? `;box-shadow:inset 0 0 0 1.5px ${borde}` : ""}`;
  const cuadros = Array.from({ length: CUADROS_CAIDA + 1 }, (_, i) => {
    const m = enCamino(de, a, i / CUADROS_CAIDA, sube);
    return { transform: `translate(${m.x}px, ${m.y}px) rotate(${m.angulo}deg) translateY(${-m.lejos}px) scale(${m.grueso / w}, ${m.largo / h})` };
  });
  const viaje = animar(cara, cuadros, { ...op, fill: "both" });
  return { cara, viaje, pintura: { color, borde, opacidad }, ahora: () => enCamino(de, a, viaje?.effect.getComputedTiming().progress ?? 1, sube) };
}
/** Lo que se va deja una copia quieta que se funde: nada desaparece de golpe. */
function fundirCopia(vista) {
  const sitio = `left:${vista.offsetLeft}px;top:${vista.offsetTop}px;width:${vista.offsetWidth}px;height:${vista.offsetHeight}px`;
  const copia = vista.cloneNode(true);
  ["id", "data-ob-grafica", "tabindex"].forEach((a) => copia.removeAttribute(a));
  copia.setAttribute("data-ob-dibujada", ""); // la copia no vuelve a entrar
  copia.setAttribute("data-copia", ""); // sin barras ni rótulos: esos van volando
  copia.inert = true;
  copia.style.cssText += `;position:absolute;z-index:1;margin:0;${sitio}`;
  // Lo que todavía no había entrado no se enseña ahora solo para borrarlo
  const [suyos, copias] = [vista, copia].map((x) => $$("table, .ob-grafica__fondo, .ob-grafica__frente, .ob-grafica__linea, .ob-grafica__area, .ob-grafica__punto--final, .ob-meta__raya, .ob-meta__valor", x));
  suyos.forEach((m, i) => (copias[i].style.opacity = getComputedStyle(m).opacity));
  vista.after(copia);
  const fin = () => copia.remove();
  const viaje = animar(copia, [{ opacity: 1 }, { opacity: 0 }], { duration: tiempo("--t-salida", 140), fill: "forwards" });
  viaje ? viaje.finished.then(fin, fin) : fin();
}
const MAX_VUELO = 80; // con más barras el ojo no sigue ninguna: el cambio es un fundido

function cambiarVista(el) {
  const g = el.__obGrafica;
  const quieta = reducido();
  const leyenda = el.previousElementSibling?.matches("[data-ob-leyenda-auto]") ? el.previousElementSibling : null;
  const deTabla = (caja) => {
    const aire = parseFloat(getComputedStyle($(".ob-grafica-tabla__carril", caja)).paddingLeft);
    return {
      marcas: $$("tbody tr", caja).flatMap((fila) => {
        const base = $(".ob-grafica-tabla__carril", fila).getBoundingClientRect().left + aire;
        return $$(".ob-celda-barra", fila).map((m) => {
          const r = m.getBoundingClientRect();
          return { clave: m.getAttribute("data-clave"), de: m, ...acostada(base, r.left, r.top, r.width, r.height) };
        });
      }),
      rotulos: $$("[data-rotulo]", caja).map((t) => {
        const r = t.getBoundingClientRect();
        return { i: Number(t.getAttribute("data-rotulo")), texto: t.textContent, x: r.left, y: r.top + r.height / 2, alInicio: true };
      })
    };
  };
  const mirar = () => (el.__obTabla ? deTabla(el.__obTabla.caja) : { marcas: g.marcas?.() || [], rotulos: g.rotulos?.() || [] });

  /* 1. Medir lo que se ve. Si algo iba por el aire, sale desde donde va */
  const vista = el.__obTabla?.caja || el;
  const r0 = vista.getBoundingClientRect();
  const alto = Math.round(r0.bottom - (el.__obTabla ? r0 : (leyenda || el).getBoundingClientRect()).top);
  const antes = quieta ? { marcas: [], rotulos: [] } : mirar();
  const pintura = (m) => {
    const cs = getComputedStyle(m);
    const color = m.matches("[data-linea]") ? cs.stroke : m.matches("path") ? cs.fill : cs.backgroundColor;
    return { color, borde: /--prevista/.test(m.getAttribute("class")) && cs.getPropertyValue("--ob-tono"), opacidad: getComputedStyle(m.closest(".ob-grafica__grupo") || m).opacity };
  };
  const salen = new Map(antes.marcas.map((m) => [m.clave, { ...m, ...pintura(m.de) }]));
  const vuelo = el.__obVuelo;
  vuelo?.barras.forEach((b) => salen.set(b.clave, { ...b.ahora(), ...b.pintura }));
  const iban = new Map(vuelo?.nombres.map((t) => [t.i, getComputedStyle(t.cara).transform])); // y los nombres también
  vuelo?.terminar();

  /* 2. Cambiar una vista por la otra */
  if (!quieta) fundirCopia(vista);
  if (el.__obTabla) {
    vista.remove();
    el.__obTabla = null;
    el.hidden = false;
    if (leyenda) leyenda.hidden = false;
    el.setAttribute("data-ob-dibujada", "");
    (g.redibujar || g.reproducir)();
  } else {
    const caja = crear("div", "ob-grafica-tabla");
    const llenar = () => (caja.innerHTML = htmlTablaDe(g.datos(), g.tocar && el.hasAttribute("data-ob-lleva")));
    caja.style.height = `${alto}px`;
    if (el.getAttribute("aria-label")) caja.setAttribute("aria-label", el.getAttribute("aria-label"));
    caja.setAttribute("role", "group");
    llenar();
    // Tocar una fila es tocar su dato
    caja.addEventListener("click", (e) => {
      const f = e.target.closest("tr[data-fila]");
      if (f) g.tocar(Number(f.getAttribute("data-i")), null, null, $(".ob-celda-barra", f) || f);
    });
    el.after(caja);
    el.hidden = true;
    if (leyenda) leyenda.hidden = true;
    el.__obTabla = { caja, refrescar: llenar };
    if (caja.scrollHeight > caja.clientHeight + 1) {
      caja.setAttribute("data-desplaza", "");
      caja.tabIndex = 0; // se desplaza con las flechas
      if (g.datos().hoy != null) caja.scrollTop = caja.scrollHeight; // lo último es lo que importa
    }
  }
  emitir(el, "tabla", { abierta: !!el.__obTabla });
  if (quieta) return;

  /* 3. Medir a dónde va cada cosa y soltarlas todas a la vez */
  const sube = !el.__obTabla;
  const destino = sube ? el : el.__obTabla.caja;
  const marco = destino.getBoundingClientRect();
  const ahora = mirar();
  const llegan = ahora.marcas.filter((m) => salen.has(m.clave) && m.largo && m.y > marco.top && m.y < marco.bottom + 1);
  const entrar = (m, delay, duration) => animar(m, [{ opacity: 0 }, { opacity: 1 }], { duration, delay, fill: "backwards" });
  if (!llegan.length || llegan.length > MAX_VUELO) return void entrar(destino, 0, tiempo("--t-vista", 240));
  // Caen de la primera a la última; de vuelta se levantan al revés, y así ninguna atropella a otra
  const ultima = Math.max(...llegan.map((m) => parseInt(m.clave, 10)));
  const op = (i) => ({ duration: tiempo("--t-grafica", 560), delay: Math.min(sube ? ultima - i : i, 12) * 18 });
  const barras = llegan.map((m) => ({ clave: m.clave, ...tumbar(salen.get(m.clave), m, sube, op(parseInt(m.clave, 10))) }));
  const puesto = ({ x, y, alInicio }) => `translate(${x}px, ${y}px) translate(${alInicio ? "0" : "-50%"}, -50%)`;
  const desde = new Map(antes.rotulos.map((t) => [t.i, t]));
  const nombres = ahora.rotulos.filter((t) => desde.has(t.i)).map((t) => {
    const cara = crear("span", "ob-viajero-texto", escapar(t.texto));
    return { i: t.i, cara, viaje: animar(cara, [{ transform: iban.get(t.i) || puesto(desde.get(t.i)) }, { transform: puesto(t) }], { ...op(t.i), easing: curva("--curva-media"), fill: "both" }) };
  });
  const aire = crear("div", "ob-grafica__aire");
  aire.setAttribute("aria-hidden", "true");
  aire.append(...barras.map((b) => b.cara), ...nombres.map((t) => t.cara));
  doc.body.appendChild(aire);
  destino.setAttribute("data-llegando", "");
  // El resto (los números y sus renglones, o la rejilla) entra cuando ya van llegando
  if (sube) [leyenda, ...$$(".ob-grafica__fondo, .ob-grafica__frente, .ob-grafica__linea, .ob-grafica__area, .ob-grafica__punto--final, .ob-meta__raya, .ob-meta__valor", el)].forEach((m) => m && entrar(m, 260, 260));
  else entrar($("table", destino), 400, 260);
  const terminar = () => {
    if (el.__obVuelo?.barras !== barras) return;
    el.__obVuelo = null;
    aire.remove();
    destino.removeAttribute("data-llegando");
  };
  el.__obVuelo = { barras, nombres, terminar };
  Promise.allSettled([...barras, ...nombres].map((b) => b.viaje?.finished)).then(terminar);
}
function iniciarVerTabla(boton) {
  const el = elemento(boton.getAttribute("data-ob-ver-tabla"));
  if (!el) return;
  // El botón dice a dónde lleva: a la tabla, o de vuelta a la gráfica
  const texto = Array.from(boton.childNodes).find((n) => n.nodeType === 3 && n.data.trim());
  const ida = [texto ? texto.data : boton.getAttribute("aria-label"), $("svg, [data-icono]", boton)?.outerHTML];
  // Sin el juego de iconos cargado se queda con el que tenía
  const vuelta = [boton.getAttribute("data-texto-vuelta") || "Ver como gráfica", O.iconos?.["grafica-barras"] ? icono("grafica-barras", 16) : ida[1]];
  boton.addEventListener("click", () => cambiarVista(el));
  el.addEventListener("ob:tabla", ({ detail: { abierta } }) => {
    const [dice, dibujo] = abierta ? vuelta : ida;
    if (texto) texto.data = dice;
    else ["aria-label", "data-ob-pista"].forEach((a) => boton.hasAttribute(a) && boton.setAttribute(a, dice));
    const puesto = $("svg, [data-icono]", boton);
    if (puesto) puesto.outerHTML = dibujo;
  });
}

/* ========================================================================================== */
/* Estado vacío: dibujos                                                                         */
/* ========================================================================================== */
const DIBUJOS_VACIO = { lista: "sin-datos", busqueda: "sin-resultados", documento: "sin-documentos", ruta: "sin-rutas" };
O.vacio = {
  /**
   * SVG para una pantalla vacía: cualquiera de Obsidiana.ilustraciones ("sin-datos", "sin-conexion",
   * "todo-al-dia"…) o su atajo: "lista", "busqueda", "documento", "ruta". Se traza una vez.
   */
  dibujo: (cual) => O.ilustracion?.(DIBUJOS_VACIO[cual] || cual, { clase: "ob-vacio__dibujo" }) || ""
};

/** Barra de progreso: Obsidiana.progreso(el, 0.4). */
O.progreso = (cual, valor) => {
  const el = elemento(cual);
  if (!el) return;
  const v = limitar(Number(valor) || 0, 0, 1);
  el.removeAttribute("data-estado");
  el.style.setProperty("--valor", v);
  if (el.hasAttribute("aria-valuenow")) el.setAttribute("aria-valuenow", Math.round(v * 100));
  if (v >= 1) el.removeAttribute("data-vivo");
};

/* ========================================================================================== */
/* Árbol                                                                                         */
/* ========================================================================================== */
function iniciarArbol(arbol) {
  arbol.setAttribute("role", "tree");
  const nodos = () => $$('[role="treeitem"]', arbol);
  const visibles = () => nodos().filter((n) => !n.parentElement.closest('[role="treeitem"][aria-expanded="false"]'));
  const padreDe = (n) => n.parentElement.closest('[role="treeitem"]');
  const grupoDe = (n) => $(':scope > [role="group"]', n);
  const filaDe = (n) => $(":scope > .ob-arbol__fila", n);
  const textoDe = (n) => $(".ob-arbol__texto", n)?.textContent.trim() || "";
  const abierto = (n) => n.getAttribute("aria-expanded") === "true";
  const elegido = () => $('[role="treeitem"][aria-selected="true"]', arbol);

  /* Lo elegido es una pieza que sobresale y se muda de fila en fila. Vive dentro de la fila: si arriba se
     abre una rama, baja con ella */
  const marca = crear("span", "ob-material ob-arbol__marca");
  marca.setAttribute("aria-hidden", "true");
  const marcar = (n) => {
    const fila = n && filaDe(n);
    if (!fila || marca.parentNode === fila) return;
    const alaVista = marca.isConnected && visible(marca) && !marca.closest('[aria-expanded="false"] > [role="group"]');
    const a = alaVista && !reducido() ? marca.getBoundingClientRect() : null;
    fila.prepend(marca);
    if (!a) return;
    const b = marca.getBoundingClientRect();
    const cuadros = Array.from({ length: 15 }, (_, i) => {
      const [y, alto] = recorrido(a.top, a.height, b.top, b.height, i / 14);
      return { translate: `0 ${y - b.top}px`, height: `${alto}px` };
    });
    animar(marca, cuadros, { duration: tiempo("--t-resorte", 340), easing: "linear" });
  };

  const preparar = () => {
    nodos().forEach((n) => {
      let nivel = 0;
      for (let p = padreDe(n); p; p = padreDe(p)) nivel++;
      n.setAttribute("aria-level", nivel + 1);
      n.tabIndex = -1;
      const fila = filaDe(n);
      fila.style.setProperty("--ob-nivel", nivel);
      const grupo = grupoDe(n);
      if (grupo) {
        grupo.style.setProperty("--ob-sangria", nivel);
        if (!n.hasAttribute("aria-expanded")) n.setAttribute("aria-expanded", "false");
      } else n.removeAttribute("aria-expanded");
      let flecha = $(":scope > .ob-arbol__flecha", fila);
      if (!flecha) {
        flecha = crear("span", "ob-arbol__flecha");
        flecha.setAttribute("aria-hidden", "true");
        fila.prepend(flecha);
      }
      if (!!flecha.firstElementChild !== !!grupo) flecha.innerHTML = grupo ? icono("chevron-derecha", 14) : "";
    });
    marcar(elegido());
  };
  preparar();
  const conFoco = () => $('[role="treeitem"][tabindex="0"]', arbol);
  const fijarFoco = (n, mover = true) => {
    if (!n) return;
    const antes = conFoco();
    if (antes) antes.tabIndex = -1;
    n.tabIndex = 0;
    if (mover) {
      enfocar(n);
      filaDe(n).scrollIntoView({ block: "nearest" });
    }
  };
  fijarFoco(elegido() || nodos()[0], false);

  /* La rama cambia de alto y empuja lo de abajo (arbol.css): nadie pasa por encima de nadie */
  const alternar = (n, abrir = !abierto(n)) => {
    if (!grupoDe(n) || abierto(n) === abrir) return;
    n.setAttribute("aria-expanded", String(abrir));
    if (!abrir && n.contains(doc.activeElement) && doc.activeElement !== n) fijarFoco(n);
    emitir(arbol, "abrir", { nodo: n, abierto: abrir });
  };
  const elegir = (n) => {
    nodos().forEach((o) => (o === n ? o.setAttribute("aria-selected", "true") : o.removeAttribute("aria-selected")));
    marcar(n);
    emitir(arbol, "elegir", { nodo: n, id: n.getAttribute("data-id"), texto: textoDe(n) });
  };
  arbol.addEventListener("click", (e) => {
    const fila = e.target.closest(".ob-arbol__fila");
    if (!fila || e.target.closest("button, a, input")) return;
    const n = fila.parentElement;
    fijarFoco(n);
    if (e.target.closest(".ob-arbol__flecha")) return alternar(n);
    const yaEra = n.getAttribute("aria-selected") === "true";
    elegir(n);
    alternar(n, yaEra ? !abierto(n) : true);
  });

  let buscado = "";
  let reloj = 0;
  arbol.addEventListener("keydown", (e) => {
    const n = e.target;
    if (n.getAttribute("role") !== "treeitem" || e.ctrlKey || e.metaKey || e.altKey) return;
    const v = visibles();
    const i = v.indexOf(n);
    let destino = null;
    if (e.key === "ArrowDown") destino = v[i + 1];
    else if (e.key === "ArrowUp") destino = v[i - 1];
    else if (e.key === "Home") destino = v[0];
    else if (e.key === "End") destino = v.at(-1);
    else if (e.key === "ArrowRight") {
      if (grupoDe(n) && !abierto(n)) alternar(n, true);
      else if (grupoDe(n)) destino = v[i + 1];
    } else if (e.key === "ArrowLeft") {
      if (grupoDe(n) && abierto(n)) alternar(n, false);
      else destino = padreDe(n);
    } else if (e.key === "Enter" || e.key === " ") elegir(n);
    else if (e.key === "*") Array.from(n.parentElement.children).forEach((h) => alternar(h, true));
    else if (e.key.length === 1) {
      clearTimeout(reloj);
      buscado += normalizar(e.key);
      reloj = setTimeout(() => (buscado = ""), 600);
      const desde = buscado.length > 1 ? i : i + 1;
      destino = [...v.slice(desde), ...v.slice(0, desde)].find((x) => normalizar(textoDe(x)).startsWith(buscado));
    } else return;
    e.preventDefault();
    if (destino) fijarFoco(destino);
  });
  arbol.__obArbol = { actualizar: () => (preparar(), conFoco() || fijarFoco(nodos()[0], false)), abrir: alternar, elegir };
}
O.arbol = {
  /** Tras añadir o quitar nodos, o cambiar aria-selected, por código. */
  actualizar: (arbol) => elemento(arbol)?.__obArbol?.actualizar(),
  abrir: (arbol, nodo, si = true) => elemento(arbol)?.__obArbol?.abrir(nodo, si)
};

/* ========================================================================================== */
/* Divisor: dos paneles y una junta que se mueve                                                 */
/* ========================================================================================== */
function iniciarDivision(caja) {
  const asa = $(":scope > .ob-divisor", caja);
  if (!asa) return;
  const vertical = caja.getAttribute("data-ob-division") === "vertical";
  const min = Number(caja.getAttribute("data-min") || 25);
  const max = Number(caja.getAttribute("data-max") || 75);
  const clave = caja.getAttribute("data-recordar") ? `obsidiana:division:${caja.getAttribute("data-recordar")}` : null;
  const inicial = parseFloat(getComputedStyle(caja).getPropertyValue("--ob-parte")) || 60;
  let parte = inicial;
  let cuadro = 0;
  const largo = () => (vertical ? caja.clientHeight : caja.clientWidth);
  const tope = () => (1 - 13 / Math.max(1, largo())) * 100;
  const plegada = () => caja.hasAttribute("data-plegada");
  const poner = (p) => caja.style.setProperty("--ob-parte", `${p.toFixed(2)}%`);
  const contar = () => {
    asa.setAttribute("aria-valuenow", Math.round(plegada() ? 100 : parte));
    if (clave) almacen.guardar(clave, plegada() ? `x${parte}` : String(parte));
    emitir(caja, "division", { parte, plegada: plegada() });
  };
  /** Lleva la junta a su medida nueva sin saltar. */
  const llevar = (desde, hasta, fin) => {
    cancelAnimationFrame(cuadro);
    const terminar = () => {
      poner(hasta);
      fin?.();
      contar();
    };
    if (reducido()) return terminar();
    const t0 = performance.now();
    const dura = tiempo("--t-ventana", 380);
    const paso = (t) => {
      const p = frenar((t - t0) / dura);
      if (p >= 1) return terminar();
      poner(desde + (hasta - desde) * p);
      cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
  };
  const plegar = (si, desde = parte) => {
    if (si === plegada()) return;
    if (si) return llevar(desde, tope(), () => caja.setAttribute("data-plegada", ""));
    caja.removeAttribute("data-plegada");
    llevar(tope(), parte);
  };
  const fijar = (p, suave) => {
    const antes = parte;
    parte = limitar(p, min, max);
    if (suave) return llevar(antes, parte);
    poner(parte);
    contar();
  };

  asa.setAttribute("role", "separator");
  asa.tabIndex = 0;
  asa.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
  asa.setAttribute("aria-valuemin", min);
  asa.setAttribute("aria-valuemax", 100);
  const guardado = clave && almacen.leer(clave);
  if (guardado) {
    parte = limitar(parseFloat(guardado.replace("x", "")) || inicial, min, max);
    if (guardado[0] === "x") caja.setAttribute("data-plegada", "");
    else poner(parte);
  }
  asa.setAttribute("aria-valuenow", Math.round(plegada() ? 100 : parte));

  asa.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    enfocar(asa);
    cancelAnimationFrame(cuadro);
    const r = caja.getBoundingClientRect();
    const estaba = plegada();
    let movido = false;
    let crudo = parte;
    asa.setPointerCapture(e.pointerId);
    asa.setAttribute("data-activo", "");
    const x0 = vertical ? e.clientY : e.clientX;
    const mover = (ev) => {
      const v = vertical ? ev.clientY : ev.clientX;
      if (!movido && Math.abs(v - x0) < 3) return;
      movido = true;
      if (plegada()) caja.removeAttribute("data-plegada");
      crudo = ((v - (vertical ? r.top : r.left)) / (vertical ? r.height : r.width)) * 100;
      parte = limitar(crudo, min, max);
      // Pasado el tope cede un poco: ahí ya se entiende que se va a plegar
      poner(crudo > max ? max + (crudo - max) * 0.35 : parte);
    };
    asa.addEventListener("pointermove", mover);
    asa.addEventListener(
      "lostpointercapture",
      () => {
        asa.removeEventListener("pointermove", mover);
        asa.removeAttribute("data-activo");
        if (!movido) return estaba && plegar(false);
        if (crudo > max + (100 - max) * 0.55) plegar(true, max + (crudo - max) * 0.35);
        else if (crudo > max) llevar(max + (crudo - max) * 0.35, max);
        else contar();
      },
      { once: true }
    );
  });
  asa.addEventListener("dblclick", () => (plegada() ? plegar(false) : fijar(inicial, true)));
  asa.addEventListener("keydown", (e) => {
    const [mas, menos] = vertical ? ["ArrowDown", "ArrowUp"] : ["ArrowRight", "ArrowLeft"];
    const paso = e.shiftKey ? 10 : 2;
    if (e.key === "Enter") plegar(!plegada());
    else if (e.key === mas) fijar(parte + paso);
    else if (e.key === menos) plegada() ? plegar(false) : fijar(parte - paso);
    else if (e.key === "Home") fijar(min, true);
    else if (e.key === "End") fijar(max, true);
    else return;
    e.preventDefault();
  });
  caja.__obDivision = { plegar, fijar };
}
O.division = {
  fijar: (caja, parte) => elemento(caja)?.__obDivision?.fijar(parte, true),
  plegar: (caja, si = true) => elemento(caja)?.__obDivision?.plegar(si)
};

/* ========================================================================================== */
/* Tablero                                                                                       */
/* ========================================================================================== */
/** Cuánto se desplaza solo un contenedor por acercarse a su borde: lo mismo por segundo a 60, 120 y 144 Hz. */
function rodarCerca(medir, alRodar) {
  let cuadro = 0;
  let antes = 0;
  const resto = [0, 0];
  const empuje = (d) => (d > 0 && d < 44 ? (44 - d) / 5 : 0);
  const paso = (ahora) => {
    cuadro = requestAnimationFrame(paso);
    const dt = antes ? Math.min(50, ahora - antes) / 16.67 : 1;
    antes = ahora;
    let movio = false;
    medir().forEach(([caja, eje, punto], i) => {
      const r = caja.getBoundingClientRect();
      resto[i] += (eje === "x" ? empuje(r.right - punto) - empuje(punto - r.left) : empuje(r.bottom - punto) - empuje(punto - r.top)) * dt;
      const entero = Math.trunc(resto[i]);
      if (!entero) return;
      resto[i] -= entero;
      const cual = eje === "x" ? "scrollLeft" : "scrollTop";
      const estaba = caja[cual];
      caja[cual] += entero;
      if (caja[cual] !== estaba) movio = true;
    });
    if (movio) alRodar();
  };
  cuadro = requestAnimationFrame(paso);
  return () => cancelAnimationFrame(cuadro);
}

function iniciarTablero(tablero) {
  const FICHA = ".ob-ficha-kanban";
  const columnas = () => $$(":scope > .ob-columna", tablero);
  const listaDe = (col) => $(".ob-columna__lista", col);
  const fichasDe = (col) => $$(`:scope > ${FICHA}:not([data-arrastrada])`, listaDe(col));
  const colDe = (el) => el.closest(".ob-columna");
  const idCol = (col) => col.getAttribute("data-columna");
  const nombreCol = (col) => $(".ob-columna__titulo", col)?.textContent.trim() || idCol(col);
  const nombreFicha = (f) => $(".ob-ficha-kanban__titulo", f)?.textContent.trim() || f.getAttribute("data-id") || "Ficha";
  const puestoDe = (f) => fichasDe(colDe(f)).indexOf(f);
  const todas = () => $$(`${FICHA}:not([data-fantasma])`, tablero);

  /** La cuenta va al día con la ficha todavía en la mano. Con tope, un guion por puesto: se ve cuántos quedan. */
  const contar = () =>
    columnas().forEach((col) => {
      const n = $$(`:scope > :is(${FICHA}:not([data-arrastrada]), .ob-hueco)`, listaDe(col)).length;
      const tope = Number(col.getAttribute("data-tope")) || 0;
      const sobra = tope > 0 && n > tope;
      col.toggleAttribute("data-exceso", sobra);
      const c = $(".ob-columna__cuenta", col);
      if (!c) return;
      c.toggleAttribute("data-exceso", sobra);
      const dice = tope ? `${n} de ${tope}` : `${n}`;
      if (c.__obDice === dice) return;
      c.textContent = c.__obDice = dice;
      if (!tope) return;
      const puestos = Array.from({ length: Math.max(n, tope) }, (_, i) => `<i${i >= n ? "" : i < tope ? " data-ocupado" : " data-sobra"}></i>`).join("");
      c.insertAdjacentHTML("beforeend", `<span class="ob-columna__puestos" aria-hidden="true">${puestos}</span>`);
    });
  const colocar = (ficha, col, puesto) => {
    const lista = listaDe(col);
    const otras = $$(`:scope > ${FICHA}`, lista).filter((f) => f !== ficha && !f.hasAttribute("data-arrastrada"));
    const conFoco = ficha === doc.activeElement;
    lista.insertBefore(ficha, otras[puesto] || null);
    if (conFoco) enfocar(ficha); // al pasarla de una lista a otra, el navegador se lo quita
  };
  /** Un tablero que no llena la pantalla mide lo que su columna más larga: si eso cambia, lo de abajo se corre, no salta. */
  const conAlto = (cambio) => {
    const antes = tablero.offsetHeight;
    cambio();
    const ahora = tablero.offsetHeight;
    if (antes === ahora || reducido()) return;
    animar(tablero, [{ height: `${antes}px`, overflowY: "hidden" }, { height: `${ahora}px`, overflowY: "hidden" }], { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") });
  };
  const aterrizar = (ficha) => {
    ficha.removeAttribute("data-aterrizada");
    reflujo(ficha);
    ficha.setAttribute("data-aterrizada", "");
    setTimeout(() => ficha.removeAttribute("data-aterrizada"), 740);
  };
  const avisar = (ficha, de, puestoDe0) => {
    const a = colDe(ficha);
    const puesto = puestoDe(ficha);
    contar();
    if (a === de && puesto === puestoDe0) return;
    const devolver = () => mover(ficha, de, puestoDe0, { callado: true });
    const lleno = a !== de && a.hasAttribute("data-exceso") ? `. Admite ${a.getAttribute("data-tope")}: sobra una` : "";
    anunciar(`${nombreFicha(ficha)} pasó a ${nombreCol(a)}, puesto ${puesto + 1} de ${fichasDe(a).length}${lleno}`);
    const ev = emitir(tablero, "mover", { id: ficha.getAttribute("data-id"), ficha, de: idCol(de), a: idCol(a), puesto, devolver }, true);
    if (ev.defaultPrevented) devolver();
  };
  /**
   * La ficha viaja por encima de las columnas (adentro la recortaría el borde) y las demás le abren sitio.
   * Si ya iba volando, sigue desde donde está.
   */
  const llevar = (ficha, col, puesto, alLlegar) => {
    const r0 = (ficha.__obDoble || ficha).getBoundingClientRect();
    ficha.__obDoble?.remove();
    ficha.__obDoble = null;
    conAlto(() => flip(todas().filter((f) => f !== ficha), () => colocar(ficha, col, puesto)));
    ficha.scrollIntoView({ block: "nearest", inline: "nearest" });
    const r1 = ficha.getBoundingClientRect();
    // Se esconde y aparece de una vez: con la transición de su hoja se veía doble al salir y parpadeaba al llegar
    const verse = (v) => {
      ficha.style.transition = "none";
      ficha.style.opacity = v;
      reflujo(ficha);
      ficha.style.transition = "";
    };
    const fin = () => {
      verse("");
      alLlegar?.();
    };
    if (reducido() || Math.abs(r0.left - r1.left) + Math.abs(r0.top - r1.top) < 2) return fin();
    const doble = (ficha.__obDoble = ficha.cloneNode(true));
    ["id", "data-id", "tabindex", "data-aterrizada"].forEach((a) => doble.removeAttribute(a));
    ["data-arrastrada", "data-fantasma"].forEach((a) => doble.setAttribute(a, ""));
    doble.setAttribute("aria-hidden", "true");
    doble.style.width = `${r1.width}px`;
    tablero.appendChild(doble);
    verse("0");
    const vuelo = animar(doble, [{ translate: `${r0.left}px ${r0.top}px` }, { translate: `${r1.left}px ${r1.top}px` }], {
      duration: tiempo("--t-ventana", 380),
      easing: curva("--curva-morfo"),
      fill: "both"
    });
    const llego = () => {
      doble.remove();
      if (ficha.__obDoble !== doble) return; // ya salió otro viaje
      ficha.__obDoble = null;
      fin();
    };
    if (vuelo) vuelo.finished.then(llego, llego);
    else llego();
  };
  /** Mueve por código o por menú. */
  function mover(ficha, col, puesto, { callado } = {}) {
    const de = colDe(ficha);
    const antes = puestoDe(ficha);
    llevar(ficha, col, puesto, () => aterrizar(ficha));
    if (callado) contar();
    else avisar(ficha, de, antes);
  }
  /** Una ficha nueva: sale de `desde` hecha un guion, cae en su columna y ahí se abre; las demás le hacen sitio. */
  const recibir = (ficha, { columna, puesto = 0, desde } = {}) => {
    const col = columnas().find((c) => idCol(c) === columna) || columnas()[0];
    conAlto(() => flip(todas(), () => colocar(ficha, col, puesto)));
    preparar();
    ficha.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (desde) O.movimiento.llegar(ficha, desde);
    return ficha;
  };

  /* --- Arrastrar --- */
  const arrastrar = (ficha, e) => {
    const de = colDe(ficha);
    const antes = puestoDe(ficha);
    const r = ficha.getBoundingClientRect();
    const [ax, ay] = [e.clientX - r.left, e.clientY - r.top];
    const medidas = getComputedStyle(listaDe(de));
    const [aire, relleno] = [parseFloat(medidas.rowGap) || 0, parseFloat(medidas.paddingTop) || 0];
    tablero.style.minHeight = `${tablero.offsetHeight}px`; // con una en la mano, el tablero no se encoge
    const hueco = crear("li", "ob-hueco");
    hueco.setAttribute("aria-hidden", "true");
    hueco.style.height = `${r.height}px`;
    ficha.before(hueco);
    ficha.style.width = `${r.width}px`;
    ficha.setAttribute("data-arrastrada", "");
    tablero.setAttribute("data-en-mano", "");
    let punto = { x: e.clientX, y: e.clientY };
    let destino = de;
    de.setAttribute("data-destino", "");
    const seguir = () => {
      ficha.style.translate = `${punto.x - ax}px ${punto.y - ay}px`;
    };
    seguir();
    const ubicar = () => {
      // La columna que queda más cerca del cursor (así también vale entre dos columnas)
      const cerca = columnas().reduce((m, c) => {
        const q = c.getBoundingClientRect();
        const d = punto.x < q.left ? q.left - punto.x : punto.x > q.right ? punto.x - q.right : 0;
        return d < m.d ? { c, d } : m;
      }, { c: destino, d: Infinity }).c;
      // El puesto cuyo borde queda más cerca del borde de la ficha, contado como si el hueco no estuviera
      const caja = listaDe(cerca);
      const lista = fichasDe(cerca);
      const arriba = punto.y - ay - caja.getBoundingClientRect().top - relleno + caja.scrollTop;
      let i = 0;
      for (let k = 0, y = 0, d = Infinity; k <= lista.length; k++) {
        if (Math.abs(arriba - y) < d) [d, i] = [Math.abs(arriba - y), k];
        if (lista[k]) y += lista[k].offsetHeight + aire;
      }
      const ref = lista[i] || null;
      if (hueco.parentElement === caja && siguienteFicha(hueco) === ref) return;
      conAlto(() => flip(todas().filter((f) => f !== ficha), () => caja.insertBefore(hueco, ref), { duracion: 200, token: "--curva" }));
      if (cerca === destino) return;
      destino.removeAttribute("data-destino");
      cerca.setAttribute("data-destino", "");
      destino = cerca;
      contar();
    };
    // Cerca de un borde, la columna o el tablero se desplazan solos
    const parar = rodarCerca(() => [[listaDe(destino), "y", punto.y], [tablero, "x", punto.x]], ubicar);
    const alMover = (ev) => {
      punto = { x: ev.clientX, y: ev.clientY };
      seguir();
      ubicar();
    };
    const quieto = (ev) => ev.preventDefault();
    const soltar = (cancelado) => {
      parar();
      window.removeEventListener("pointermove", alMover);
      window.removeEventListener("pointerup", alSoltar);
      window.removeEventListener("pointercancel", alCancelar);
      window.removeEventListener("keydown", alTeclear, true);
      window.removeEventListener("touchmove", quieto);
      tablero.removeAttribute("data-en-mano");
      destino.removeAttribute("data-destino");
      conAlto(() => {
        tablero.style.minHeight = "";
        if (cancelado) flip(todas().filter((f) => f !== ficha), () => listaDe(de).insertBefore(hueco, fichasDe(de)[antes] || null));
      });
      const h = hueco.getBoundingClientRect();
      const fin = () => {
        hueco.replaceWith(ficha);
        ficha.removeAttribute("data-arrastrada");
        ficha.style.translate = ficha.style.width = "";
        enfocar(ficha);
        if (cancelado) return contar();
        aterrizar(ficha);
        avisar(ficha, de, antes);
      };
      const caida = animar(ficha, [{ translate: `${punto.x - ax}px ${punto.y - ay}px` }, { translate: `${h.left}px ${h.top}px` }], { duration: 220, easing: curva("--curva"), fill: "both" });
      if (caida) {
        const cerrar = () => (caida.cancel(), fin());
        caida.finished.then(cerrar, fin);
      } else fin();
    };
    const alSoltar = () => soltar(false);
    const alCancelar = () => soltar(true);
    const alTeclear = (ev) => {
      if (ev.key !== "Escape") return;
      ev.preventDefault();
      ev.stopPropagation();
      soltar(true);
    };
    window.addEventListener("pointermove", alMover);
    window.addEventListener("pointerup", alSoltar);
    window.addEventListener("pointercancel", alCancelar);
    window.addEventListener("keydown", alTeclear, true);
    window.addEventListener("touchmove", quieto, { passive: false });
  };
  const siguienteFicha = (el) => {
    let s = el.nextElementSibling;
    while (s && (!s.matches(FICHA) || s.hasAttribute("data-arrastrada"))) s = s.nextElementSibling;
    return s;
  };
  tablero.addEventListener("pointerdown", (e) => {
    const ficha = e.target.closest(FICHA);
    if (!ficha || e.button || e.target.closest("button, a, input, select, textarea")) return;
    const inicio = { x: e.clientX, y: e.clientY };
    let ultimo = e;
    let reloj = 0;
    const quitar = () => {
      clearTimeout(reloj);
      window.removeEventListener("pointermove", mirar);
      window.removeEventListener("pointerup", quitar);
      window.removeEventListener("pointercancel", quitar);
    };
    const empezar = () => {
      quitar();
      soltarTeclado(false);
      arrastrar(ficha, ultimo);
    };
    const mirar = (ev) => {
      ultimo = ev;
      const d = Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y);
      if (e.pointerType === "touch") d > 8 && quitar(); // con el dedo, mover es desplazar
      else if (d > 5) empezar();
    };
    window.addEventListener("pointermove", mirar);
    window.addEventListener("pointerup", quitar);
    window.addEventListener("pointercancel", quitar);
    if (e.pointerType === "touch") reloj = setTimeout(empezar, 260);
  });

  /* --- Teclado: Espacio levanta, flechas llevan, Espacio suelta, Escape devuelve --- */
  let levantada = null; // { ficha, de, antes }
  const soltarTeclado = (guardar) => {
    if (!levantada) return;
    const { ficha, de, antes } = levantada;
    levantada = null;
    ficha.removeAttribute("data-levantada");
    ficha.__obDoble?.removeAttribute("data-levantada");
    if (guardar) {
      aterrizar(ficha);
      avisar(ficha, de, antes);
    } else {
      llevar(ficha, de, antes);
      contar();
      anunciar(`${nombreFicha(ficha)} volvió a ${nombreCol(de)}`);
    }
    enfocar(ficha);
  };
  tablero.addEventListener("keydown", (e) => {
    const ficha = e.target.closest(FICHA);
    if (!ficha || e.target !== ficha || e.ctrlKey || e.metaKey || e.altKey) return;
    const cols = columnas();
    const col = colDe(ficha);
    const i = puestoDe(ficha);
    const lado = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const alto = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.key === " ") {
      e.preventDefault();
      if (levantada) return soltarTeclado(true);
      levantada = { ficha, de: col, antes: i };
      ficha.setAttribute("data-levantada", "");
      return anunciar(`${nombreFicha(ficha)} levantada. Flechas para llevarla, Espacio para soltarla, Escape para devolverla`);
    }
    if (e.key === "Escape" && levantada) {
      e.preventDefault();
      e.stopPropagation();
      return soltarTeclado(false);
    }
    if (e.key === "Enter" && !levantada) {
      e.preventDefault();
      return abrir(ficha);
    }
    if (!lado && !alto) return;
    e.preventDefault();
    const vecina = lado ? cols[cols.indexOf(col) + lado] : col;
    if (!vecina) return;
    if (levantada) {
      const puesto = limitar(i + (alto || 0), 0, fichasDe(vecina).length - (lado ? 0 : 1));
      llevar(ficha, vecina, puesto);
      enfocar(ficha);
      contar();
      anunciar(`${nombreCol(vecina)}, puesto ${puesto + 1} de ${fichasDe(vecina).length}`);
    } else {
      const l = fichasDe(vecina);
      const destino = lado ? l[Math.min(i, l.length - 1)] : l[i + alto];
      if (destino) {
        enfocar(destino);
        destino.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  });
  tablero.addEventListener("focusout", (e) => {
    if (levantada && e.relatedTarget && !tablero.contains(e.relatedTarget)) soltarTeclado(true);
  });

  /* --- Menú de la ficha: por su botón o con clic derecho ---
   * «Mover a» viene puesto. Lo demás lo agrega la pantalla en "ob:menu": detail.acciones.push({ texto, icono, atajo, hacer }).
   * `icono` es un nombre del juego o un SVG ya dibujado */
  const abrirPara = (ficha, ancla, foco) => {
    const actual = idCol(colDe(ficha));
    const acciones = [];
    emitir(tablero, "menu", { id: ficha.getAttribute("data-id"), ficha, acciones });
    const menu = crear(
      "div",
      "ob-menu",
      acciones
        .map((a, i) => `<button type="button" class="ob-menu__elemento" role="menuitem" data-accion="${i}">${typeof a.icono === "string" ? icono(a.icono, 16) : ""}<span class="ob-menu__texto">${escapar(a.texto)}</span>${a.atajo ? `<span class="ob-menu__meta">${escapar(a.atajo)}</span>` : ""}</button>`)
        .join("") +
        (acciones.length ? '<div class="ob-menu__separador" role="separator"></div>' : "") +
        '<div class="ob-menu__etiqueta">Mover a</div>' +
        columnas()
          .map((c) => `<button type="button" class="ob-menu__elemento" role="menuitemradio" aria-checked="${idCol(c) === actual}" data-valor="${escapar(idCol(c))}"><span class="ob-menu__texto">${escapar(nombreCol(c))}</span></button>`)
          .join("")
    );
    acciones.forEach((a, i) => a.icono?.nodeType && menu.children[i].prepend(a.icono));
    menu.id = uid("menu-tablero");
    doc.body.appendChild(menu);
    iniciarMenu(menu);
    menu.addEventListener("ob:seleccion", (e) => {
      const accion = acciones[e.detail.elemento.getAttribute("data-accion")];
      if (accion) return accion.hacer();
      const col = columnas().find((c) => idCol(c) === e.detail.valor);
      if (col && col !== colDe(ficha)) mover(ficha, col, 0); // de primera: se ve dónde quedó sin desplazar
    });
    ficha.setAttribute("data-con-menu", "");
    abrirMenu(menu, ancla, foco, {
      alinear: "end",
      volverA: ficha,
      expandir: false,
      alCerrar: () => {
        ficha.removeAttribute("data-con-menu");
        setTimeout(() => menu.remove(), 400); // cuando termine de irse
      }
    });
  };
  const abrir = (ficha) => emitir(tablero, "abrir", { id: ficha.getAttribute("data-id"), ficha });
  tablero.addEventListener("click", (e) => {
    const ficha = e.target.closest(FICHA);
    if (!ficha) return;
    const b = e.target.closest(`${FICHA}__menu`);
    if (b) abrirPara(ficha, b, e.detail === 0 ? "primero" : null);
    else if (!e.target.closest("button, a, input, select, textarea, label")) abrir(ficha);
  });
  tablero.addEventListener("contextmenu", (e) => {
    if (tablero.hasAttribute("data-en-mano")) return e.preventDefault(); // con el dedo, mantener pulsado es llevarla
    const ficha = e.target.closest(FICHA);
    if (!ficha || e.target.closest("input, textarea") || tablero.hasAttribute("data-ob-menu-contextual")) return;
    e.preventDefault();
    const conRaton = e.clientX || e.clientY;
    const r = ficha.getBoundingClientRect();
    abrirPara(ficha, conRaton ? { x: e.clientX, y: e.clientY } : { x: r.right, y: r.top + 30 }, conRaton ? null : "primero");
  });

  /* El Tab entra a una sola ficha, la última en la que se estuvo; de una a otra se va con las flechas */
  const darTurno = (ficha) => todas().forEach((f) => (f.tabIndex = f === ficha ? 0 : -1));
  tablero.addEventListener("focusin", (e) => e.target.matches(FICHA) && darTurno(e.target));

  const preparar = () => {
    const conTurno = todas().filter((f) => f.tabIndex === 0);
    darTurno(conTurno.length === 1 ? conTurno[0] : todas()[0]);
    todas().forEach((f) => {
      f.setAttribute("aria-roledescription", "ficha que se puede mover");
      let b = $(`${FICHA}__menu`, f);
      if (!b) {
        b = crear("button", "ob-boton ob-boton--fantasma ob-boton--icono ob-boton--sm ob-ficha-kanban__menu", icono("mas-opciones", 16));
        b.type = "button";
        b.tabIndex = -1;
        f.appendChild(b);
      }
      b.setAttribute("aria-label", `Opciones de ${nombreFicha(f)}`);
    });
    contar();
  };
  if (!tablero.getAttribute("role")) tablero.setAttribute("role", "group");
  preparar();
  // La barra de desplazamiento cabe en el aire de la derecha: cuánto mide depende del equipo (en un Mac, a veces nada)
  new ResizeObserver(() => {
    const lista = columnas().map(listaDe).find((l) => l.offsetWidth);
    if (lista) tablero.style.setProperty("--ob-barra", `${lista.offsetWidth - lista.clientWidth}px`);
  }).observe(tablero);
  tablero.__obTablero = {
    actualizar: preparar,
    recibir,
    mover: (id, columna, puesto, op) => {
      const f = todas().find((x) => x === id || x.getAttribute("data-id") === id);
      const c = columnas().find((x) => idCol(x) === columna);
      if (f && c) mover(f, c, puesto ?? fichasDe(c).length, op);
    }
  };
}
O.tablero = {
  /** Mueve una ficha por código: Obsidiana.tablero.mover("tablero", "D-201", "listo", 0). Con { callado: true } no emite "ob:mover". */
  mover: (tablero, ...resto) => elemento(tablero)?.__obTablero?.mover(...resto),
  /** Una ficha nueva sale de un botón y cae en su columna: recibir("tablero", li, { columna, puesto, desde: boton }). */
  recibir: (tablero, ficha, op) => elemento(tablero)?.__obTablero?.recibir(ficha, op),
  actualizar: (tablero) => elemento(tablero)?.__obTablero?.actualizar()
};

/* ========================================================================================== */
/* Cronograma                                                                                    */
/* ========================================================================================== */
const diaCorto = (d) => `${d.d} ${mesCorto(d.m)}`;
const enDias = (n) => `${n} ${n === 1 ? "día" : "días"}`;
function pintarCronograma(el, datos) {
  const desde = deISO(datos.desde);
  const hasta = deISO(datos.hasta);
  if (!desde || !hasta) return;
  const total = diasEntre(desde, hasta) + 1;
  const iHoy = diasEntre(desde, deISO(datos.hoy) || hoy());
  const festivos = new Set(datos.festivos);
  const plazo = escapar(datos.nombreLimite || "Límite"); // cómo se llama esa fecha aquí: «Entrega», «Cierre»…
  const filas = datos.filas.map((f) => ({ ...f }));
  const enIndice = (iso) => diasEntre(desde, deISO(iso));
  el.classList.add("ob-cronograma");
  el.style.setProperty("--ob-total", total);

  let meses = "";
  let fechas = "";
  let descansos = "";
  for (let i = 0, mes = 0, libre = -1; i < total; i++) {
    const f = sumarDias(desde, i);
    if (i === total - 1 || sumarDias(f, 1).d === 1) {
      meses += `<span class="ob-cronograma__mes" style="grid-column:${mes + 1} / ${i + 2}">${i - mes > 2 ? `<span>${MESES[f.m - 1]} ${f.a}</span>` : ""}</span>`;
      mes = i + 1;
    }
    const s = diaSemana(f);
    const descansa = (dia, iso) => dia > 4 || festivos.has(iso);
    const esLibre = descansa(s, diaISO(f));
    fechas += `<span class="ob-cronograma__fecha"${s ? "" : " data-lunes"}${esLibre ? " data-libre" : ""}${i === iHoy ? " data-hoy" : ""} style="grid-column:${i + 1}">${f.d}</span>`;
    // Los días libres seguidos son una sola franja
    if (esLibre && libre < 0) libre = i;
    const manana = sumarDias(f, 1);
    if (esLibre && (i === total - 1 || !descansa(diaSemana(manana), diaISO(manana)))) {
      descansos += `<span class="ob-cronograma__descanso" style="left:${(libre / total) * 100}%;width:${((i + 1 - libre) / total) * 100}%"></span>`;
      libre = -1;
    }
  }
  const quien = (f, i) => (f.quien ? `<span class="ob-avatar ob-avatar--sm ob-cronograma__quien" data-tono="${f.tonoQuien || (i % 6) + 1}" title="${escapar(f.quien)}">${escapar(f.quien.length < 3 ? f.quien : f.quien.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase())}</span>` : "");
  const con = (f) => (f.id ? ` data-con="${escapar(f.id)}"` : "");
  const clave = (f) => (f.id ? ` data-id="${escapar(f.id)}"` : "");
  const cuerpo = filas
    .map((f, i) => {
      const lleva = f.desde
        ? (f.limite ? '<span class="ob-cronograma__plazo"></span>' : "") +
          `<div class="ob-cronograma__barra" role="button" tabindex="-1" data-i="${i}"${clave(f)} data-serie="${escapar(f.tono || 1)}" aria-roledescription="tarea que se puede mover">` +
          '<span class="ob-cronograma__texto"></span><span class="ob-cronograma__asa" data-lado="inicio" aria-hidden="true"></span><span class="ob-cronograma__asa" data-lado="fin" aria-hidden="true"></span></div>' +
          (f.limite ? '<span class="ob-cronograma__limite"></span>' : "")
        : `<span class="ob-cronograma__hito" tabindex="-1" data-i="${i}"${clave(f)} role="img" aria-label="${escapar(f.nombre)}, ${diaCorto(deISO(f.hito))}" data-ob-pista="${escapar(f.nombre)}" data-pista-secundario="${diaCorto(deISO(f.hito))}" style="--ob-desde:${enIndice(f.hito)}"></span>`;
      return `<div class="ob-cronograma__fila" style="--ob-i:${i}">${lleva}</div>`;
    })
    .join("");
  el.innerHTML =
    `<div class="ob-cronograma__nombres"><div class="ob-cronograma__esquina">${filas.some((f) => f.limite) ? `<span class="ob-cronograma__leyenda">${plazo}</span>` : ""}</div>${filas.map((f, i) => `<div class="ob-cronograma__nombre" style="--ob-i:${i}"${con(f)}><span>${escapar(f.nombre)}</span>${f.detalle ? `<span class="ob-cronograma__detalle">${escapar(f.detalle)}</span>` : ""}${quien(f, i)}</div>`).join("")}</div>` +
    `<div class="ob-cronograma__lienzo"><div class="ob-cronograma__cabeza">${meses}${fechas}</div>${descansos}` +
    `${iHoy >= 0 && iHoy < total ? `<span class="ob-cronograma__hoy" style="left:${((iHoy + 0.5) / total) * 100}%"></span>` : ""}${cuerpo}</div>`;

  const barras = $$(".ob-cronograma__barra", el);
  const lienzoEl = $(".ob-cronograma__lienzo", el);
  const filaDe = (b) => filas[b.getAttribute("data-i")];
  const tramo = (f) => ({ a: enIndice(f.desde), n: diasEntre(deISO(f.desde), deISO(f.hasta)) + 1 });
  /** Cuántos días le sobran a una tarea antes de su fecha límite; negativo si se pasa. */
  const holgura = (f) => diasEntre(deISO(f.hasta), deISO(f.limite));
  const enTexto = (f) => {
    const h = f.limite ? holgura(f) : 0;
    const avance = f.avance == null ? "" : `, ${Math.round(f.avance * 100)} % hecho`;
    const limite = f.limite ? `, ${plazo.toLowerCase()} ${diaCorto(deISO(f.limite))}${h < 0 ? `, ${enDias(-h)} tarde` : ""}` : "";
    return `${f.nombre}, ${diaCorto(deISO(f.desde))} a ${diaCorto(deISO(f.hasta))}${avance}${limite}`;
  };
  const vestir = (b) => {
    const f = filaDe(b);
    const fila = b.parentNode;
    const { a, n } = tramo(f);
    fila.style.setProperty("--ob-desde", a);
    fila.style.setProperty("--ob-dias", n);
    b.style.setProperty("--ob-avance", f.avance || 0);
    $(".ob-cronograma__texto", b).textContent = f.avance == null ? enDias(n) : `${Math.round(f.avance * 100)} %`;
    b.setAttribute("aria-label", enTexto(f));
    if (!f.limite) return;
    const cierra = enIndice(f.limite) + 1;
    fila.style.setProperty("--ob-limite", Math.min(cierra, total));
    fila.toggleAttribute("data-tarde", holgura(f) < 0);
    fila.toggleAttribute("data-justo", holgura(f) === 0);
    const rombo = $(".ob-cronograma__limite", fila);
    rombo.hidden = cierra > total; // cae más allá del calendario: queda el hilo, que sigue
    rombo.setAttribute("data-ob-pista", `${plazo}, ${diaCorto(deISO(f.limite))}`);
    rombo.setAttribute("data-pista-secundario", holgura(f) < 0 ? `${enDias(-holgura(f))} tarde` : holgura(f) ? `sobran ${enDias(holgura(f))}` : "justo a tiempo");
  };
  barras.forEach(vestir);
  if (barras[0]) barras[0].tabIndex = 0;

  /* Lo que depende del ancho: los días que caben, el texto que no cabe en su barra (sale a su lado) y abrir con
     hoy a la vista, a un tercio, para ver también lo que viene. Al repintar se queda donde la persona lo dejó */
  const acomodar = () => {
    if (!el.clientWidth) return;
    const nombres = $(".ob-cronograma__nombres", el).offsetWidth;
    const medidas = barras.map((b) => $(".ob-cronograma__texto", b).offsetWidth + 18 > b.clientWidth);
    const ancho = lienzoEl.offsetWidth;
    const irAHoy = !el.__obAbierto && iHoy >= 0 && iHoy < total && el.scrollWidth > el.clientWidth + 1;
    el.style.scrollPaddingLeft = `${nombres}px`; // los nombres tapan ese tramo: ninguna barra se detiene ahí debajo
    $$(".ob-cronograma__mes > span", el).forEach((m) => (m.style.left = `${nombres + 7}px`)); // al deslizar, se queda junto a los nombres
    el.toggleAttribute("data-holgado", ancho / total >= 26);
    barras.forEach((b, i) => b.toggleAttribute("data-angosta", medidas[i]));
    if (irAHoy) el.scrollLeft = ((iHoy + 0.5) / total) * ancho - (el.clientWidth - nombres) / 3;
    el.__obAbierto = true;
  };
  el.__obCronograma?.disconnect();
  acomodar();
  el.__obCronograma = new ResizeObserver(acomodar);
  [el, el.firstElementChild].forEach((x) => el.__obCronograma.observe(x)); // la columna de nombres cambia de ancho al llegar la letra

  /** Corre o estira una tarea en días, sin salirse del calendario ni quedar en menos de un día. */
  const correr = (f, base, lado, dias) => {
    let { a, n } = base;
    if (lado === "inicio") {
      const k = limitar(dias, -a, n - 1);
      a += k;
      n -= k;
    } else if (lado === "fin") n = limitar(n + dias, 1, total - a);
    else a = limitar(a + dias, 0, total - n);
    f.desde = diaISO(sumarDias(desde, a));
    f.hasta = diaISO(sumarDias(desde, a + n - 1));
  };
  const contarFechas = (b, ancla = b) => {
    const f = filaDe(b);
    mostrarPista(ancla, `${diaCorto(deISO(f.desde))} – ${diaCorto(deISO(f.hasta))}<span class="ob-pista__secundario">${f.limite && holgura(f) < 0 ? `${enDias(-holgura(f))} tarde` : enDias(tramo(f).n)}</span>`, { inmediata: true });
  };
  /** Aplica un cambio y lleva la barra de donde se ve a donde queda. El borde que no se tocó no se mueve. */
  const asentar = (b, cambio) => {
    if (reducido()) return cambio();
    const x = b.getBoundingClientRect();
    b.__obAsienta?.cancel();
    cambio();
    const y = b.getBoundingClientRect();
    if (Math.abs(x.left - y.left) + Math.abs(x.width - y.width) < 1) return;
    const ancho = Math.abs(x.width - y.width) < 1 ? [{}, {}] : [{ width: `${x.width}px` }, { width: `${y.width}px` }];
    b.__obAsienta = animar(b, [{ translate: `${x.left - y.left}px 0`, ...ancho[0] }, { translate: "0 0", ...ancho[1] }], { duration: 180, easing: curva("--curva") });
  };
  const fechar = (b, fechas) => {
    ocultarPista(true); // si seguía a la vista, decía las fechas de antes
    asentar(b, () => {
      Object.assign(filaDe(b), fechas);
      vestir(b);
      acomodar();
    });
  };
  el.__obFechar = (i, fechas) => fechar($(`[data-i="${i}"]`, lienzoEl), fechas);
  const contarCambio = (b, antes) => {
    const f = filaDe(b);
    acomodar();
    if (f.desde === antes.desde && f.hasta === antes.hasta) return;
    emitir(el, "cambio", { id: f.id, fila: f, indice: Number(b.getAttribute("data-i")), desde: f.desde, hasta: f.hasta, devolver: () => fechar(b, antes) });
  };
  const tomar = (b) => {
    barras.forEach((o) => (o.tabIndex = o === b ? 0 : -1));
    enfocar(b);
  };
  const abrir = (b) => emitir(el, "abrir", { id: filaDe(b).id, fila: filaDe(b), barra: b });
  // Abre el clic y no el dedo al soltar: lo que se abriera antes recibiría ese clic, y un velo se cierra con él
  let corrida = false;
  lienzoEl.addEventListener("click", (e) => {
    const b = e.target.closest(".ob-cronograma__barra");
    if (b && !corrida) abrir(b);
  });

  /* --- Con la mano: la barra la sigue y el hueco dice en qué día va a quedar, como en el tablero --- */
  lienzoEl.addEventListener("pointerdown", (e) => {
    corrida = false;
    const b = e.target.closest(".ob-cronograma__barra");
    if (!b || e.button) return;
    e.preventDefault();
    tomar(b);
    if (!b.isConnected) return; // al tomarla se cerró un nombre que se estaba escribiendo, y se dibujó todo de nuevo
    const f = filaDe(b);
    const lado = e.target.closest(".ob-cronograma__asa")?.getAttribute("data-lado") || null;
    const base = tramo(f);
    const antes = { desde: f.desde, hasta: f.hasta };
    const dia = lienzoEl.clientWidth / total;
    const ancho = b.offsetWidth;
    const [menos, mas] = lado === "inicio" ? [-base.a, base.n - 1] : lado === "fin" ? [1 - base.n, total - base.a - base.n] : [-base.a, total - base.a - base.n];
    let x = e.clientX;
    let origen = x + el.scrollLeft;
    let dias = 0;
    let hueco = null;
    let parar = null;
    b.setPointerCapture(e.pointerId);
    const llevar = () => {
      const dx = limitar(x + el.scrollLeft - origen, menos * dia, mas * dia);
      if (lado !== "fin") b.style.translate = `${dx}px 0`;
      if (lado) b.style.width = `${ancho + (lado === "fin" ? dx : -dx)}px`;
      if (Math.round(dx / dia) === dias) return;
      dias = Math.round(dx / dia);
      correr(f, base, lado, dias);
      const { a, n } = tramo(f);
      hueco.style.setProperty("--ob-desde", a);
      hueco.style.setProperty("--ob-dias", n);
      contarFechas(b, hueco);
    };
    const mover = (ev) => {
      x = ev.clientX;
      if (!hueco) {
        if (Math.abs(x + el.scrollLeft - origen) < 4) return;
        hueco = crear("span", "ob-hueco ob-cronograma__hueco");
        hueco.setAttribute("aria-hidden", "true");
        b.before(hueco);
        b.setAttribute("data-activa", "");
        if (el.scrollWidth > el.clientWidth + 1) parar = rodarCerca(() => [[el, "x", x]], llevar);
      }
      llevar();
    };
    const soltar = () => {
      b.removeEventListener("pointermove", mover);
      b.removeEventListener("lostpointercapture", soltar);
      window.removeEventListener("keydown", alTeclear, true);
      if (!hueco) return;
      corrida = true;
      parar?.();
      hueco.remove();
      ocultarPista(true);
      asentar(b, () => {
        b.style.translate = b.style.width = "";
        b.removeAttribute("data-activa");
        vestir(b);
      });
      contarCambio(b, antes);
    };
    const alTeclear = (ev) => {
      if (ev.key !== "Escape" || !hueco) return;
      ev.preventDefault();
      ev.stopPropagation();
      Object.assign(f, antes);
      soltar(); // sin esperar al ratón: el navegador avisa que soltó con su próximo movimiento
    };
    b.addEventListener("pointermove", mover);
    b.addEventListener("lostpointercapture", soltar);
    window.addEventListener("keydown", alTeclear, true);
  });
  lienzoEl.addEventListener("keydown", (e) => {
    const b = e.target.closest(".ob-cronograma__barra");
    if (!b || e.ctrlKey || e.metaKey || e.altKey) return;
    const i = barras.indexOf(b);
    const dias = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const otra = { ArrowDown: barras[i + 1], ArrowUp: barras[i - 1], Home: barras[0], End: barras.at(-1) }[e.key];
    if (dias) {
      const f = filaDe(b);
      const antes = { desde: f.desde, hasta: f.hasta };
      correr(f, tramo(f), e.shiftKey ? "fin" : null, dias);
      asentar(b, () => vestir(b));
      contarFechas(b);
      anunciar(enTexto(f));
      contarCambio(b, antes);
    } else if (otra) {
      tomar(otra);
      otra.scrollIntoView({ block: "nearest", inline: "nearest" });
    } else if (e.key === "Enter" || e.key === " ") abrir(b);
    else return;
    e.preventDefault();
  });
  lienzoEl.addEventListener("focusout", () => ocultarPista(true));
}
function iniciarCronograma(el) {
  const t = el.getAttribute("data-ob-cronograma");
  if (t) O.cronograma(el, JSON.parse(t), { estrena: true });
}
/** Dibuja el cronograma. `estrena`: es la primera vez, y las barras crecen desde su primer día. */
O.cronograma = (cual, datos, { estrena = false } = {}) => {
  const el = elemento(cual);
  if (!el) return;
  pintarCronograma(el, datos);
  el.toggleAttribute("data-estrena", estrena);
  if (estrena) $$(".ob-cronograma__barra, .ob-cronograma__hito", el).at(-1)?.addEventListener("animationend", () => el.removeAttribute("data-estrena"), { once: true });
};
/** Lo dibuja con una tarea nueva: sale de `desde` hecha un guion, cae en su fila y las de abajo le hacen sitio. */
O.cronograma.recibir = (cual, datos, { id, desde }) => {
  const el = elemento(cual);
  if (!el) return;
  O.cronograma(el, datos);
  const [pieza, nombre] = ["data-id", "data-con"].map((a) => $(`[${a}="${CSS.escape(id)}"]`, el));
  if (!pieza || reducido()) return;
  const alto = nombre.offsetHeight;
  const sitio = { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") };
  for (let x of [nombre, pieza.parentNode]) while ((x = x.nextElementSibling)) animar(x, [{ translate: `0 ${-alto}px` }, {}], sitio);
  animar(nombre, [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, {}], sitio); // cuando ya hay sitio
  if (desde) O.movimiento.llegar(pieza, desde);
};
/** Cambia las fechas de la tarea `i` sin redibujar: su barra se corre hasta ellas. */
O.cronograma.fechar = (cual, i, fechas) => elemento(cual)?.__obFechar?.(i, fechas);

/* ========================================================================================== */
/* Asistente: pedir permiso, dato por dato                                                       */
/* ========================================================================================== */
/*
 * Nada de lo que propone una IA (o un compañero) se aplica solo. Lo propuesto va hundido al lado de lo
 * vigente y tocarlo lo deja por fuera. El foco nunca cae en «Aprobar». Al aprobar, el botón se reparte
 * entre los valores y la petición queda en una línea que se puede deshacer.
 *
 *   <section class="ob-permiso" data-ob-permiso> … <button data-ob-rechazar> <button data-ob-aprobar>
 *   data-ob-propuestas="#tabla"      los valores están en otra parte de la pantalla
 *   <button class="ob-propuesta" data-id="plazo"><s>45 días</s><ins>60 días</ins></button>
 *                                    en un <span>, el valor va con los demás y no se puede sacar
 *   "ob:propuesta"  { id, dentro, aprobadas, fuera }            al sacar un dato o volver a incluirlo
 *   "ob:permiso"    { aprobado, aprobadas, fuera, devolver }    al responder; aprobado es null al deshacer
 */
const horaCorta = () => new Date().toLocaleTimeString(LOCALE, { hour: "numeric", minute: "2-digit" });
const VUELO = 440;

/** De qué dato se habla: el nombre de su renglón, o su fila y su columna si está en una tabla. */
function datoDe(p) {
  const celda = p.closest("td");
  if (!celda) return $("dt", p.closest(".ob-cambio") || p)?.textContent.trim() || "";
  const columna = celda.closest("table").tHead?.rows[0].cells[celda.cellIndex]?.textContent.trim();
  return [celda.parentNode.cells[0].firstChild?.textContent.trim(), columna].filter(Boolean).join(", ");
}

/*
 * El reparto: del botón sale una tecla por cada valor aprobado y en el camino el metal se vuelve la cara
 * de siempre, ya con su número. Cada eje lleva su curva, así que el viaje es un arco. La ruta va en
 * fotogramas ya calculados: una sola animación de transform, que no pasa por el hilo principal.
 */
const arranque = (sale, llega) => (t) => t ** sale / (t ** sale + (1 - t) ** llega);
const RUTA = Array.from({ length: 19 }, (_, i) => [arranque(1.6, 4.2), arranque(2.4, 3), arranque(1.9, 3.7)].map((eje) => 1 - eje(i / 18)));
function repartir(de, ins, a, retraso) {
  const cs = getComputedStyle(ins);
  const tecla = crear("span", "ob-propuesta ob-propuesta--vuela", `<ins><span>${ins.innerHTML}</span></ins>`);
  tecla.setAttribute("data-estado", "aprobada");
  tecla.setAttribute("aria-hidden", "true");
  for (const n of ["data-theme", "data-marca"]) {
    const v = ins.closest(`[${n}]`)?.getAttribute(n);
    if (v) tecla.setAttribute(n, v);
  }
  tecla.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;font-size:${cs.fontSize};line-height:${cs.lineHeight};letter-spacing:${cs.letterSpacing}`;
  tecla.firstElementChild.style.padding = cs.padding;
  doc.body.appendChild(tecla);
  const op = { duration: VUELO, delay: retraso, fill: "both" };
  const [dx, dy, sx, sy] = [de.left - a.left, de.top - a.top, de.width / a.width - 1, de.height / a.height - 1];
  const viaje = animar(tecla, RUTA.map(([x, y, s]) => ({ transform: `translate(${dx * x}px, ${dy * y}px) scale(${1 + sx * s}, ${1 + sy * s})` })), op);
  animar(tecla, [{ opacity: 1 }, { opacity: 1, offset: 0.12 }, { opacity: 0, offset: 0.78 }, { opacity: 0 }], { ...op, pseudoElement: "::after" });
  animar($("span", tecla), [{ opacity: 0 }, { opacity: 0, offset: 0.34 }, { opacity: 1, offset: 0.8 }, { opacity: 1 }], op);
  const fin = () => tecla.remove();
  return viaje ? viaje.finished.then(fin, fin) : Promise.resolve(fin());
}

function iniciarPermiso(caja) {
  const lejos = caja.getAttribute("data-ob-propuestas");
  const propuestas = $$(".ob-propuesta", (lejos && elemento(lejos)) || caja);
  const total = propuestas.length;
  const nota = $(".ob-permiso__nota", caja);
  const original = nota?.textContent || "";
  const aprobar = $("[data-ob-aprobar]", caja);
  const pie = $(".ob-permiso__pie", caja) || caja;
  const renglones = [pie, ...$$(".ob-cambio", caja)];
  const fuera = new Set(); // lo que la persona dejó por fuera
  let respuesta = null; // null mientras espera; después, true o false
  let vuelta = null; // lo que Ctrl Z sabe deshacer
  let vez = 0;
  let pliegue = null;

  const id = (p) => p.getAttribute("data-id") || asegurarId(p, "propuesta");
  const dentro = () => propuestas.filter((p) => !fuera.has(p));
  const partes = () => {
    const si = respuesta === false ? [] : dentro();
    return { aprobadas: si.map(id), fuera: propuestas.filter((p) => !si.includes(p)).map(id) };
  };

  // La cuenta va en el botón y rueda; si no está escrita, se pone sola
  let cifra = aprobar && $("[data-ob-cifra]", aprobar);
  const texto = aprobar && Array.from(aprobar.childNodes).find((n) => n.nodeType === 3 && n.data.trim());
  if (!cifra && texto && total > 1) {
    const cara = crear("span");
    cifra = crear("span");
    cifra.setAttribute("data-ob-cifra", total);
    cara.append(`${texto.data.trim()} `, cifra);
    texto.replaceWith(cara);
  }
  // La línea en la que queda: qué se respondió, a qué hora y cómo deshacerlo
  const hecho = crear("span", "ob-permiso__hecho");
  const deshacer = crear("button", "ob-boton ob-boton--fantasma", "Deshacer");
  deshacer.type = "button";
  hecho.hidden = deshacer.hidden = true;
  pie.append(hecho, deshacer);
  caja.tabIndex = -1;

  const dice = (p, cual) => $(cual, p)?.textContent.trim() || "";
  const nombrar = (p, valor) => p.setAttribute("aria-label", [datoDe(p), valor].filter(Boolean).join(": "));
  /** Mientras se espera la respuesta: hundido si va, apagado si se dejó por fuera. */
  const vestir = (p) => {
    const va = !fuera.has(p);
    p.setAttribute("data-estado", va ? "propuesta" : "fuera");
    p.removeAttribute("data-llego");
    if (p.tagName !== "BUTTON") return;
    p.disabled = false;
    p.setAttribute("aria-pressed", String(va));
    p.setAttribute("data-ob-pista", va ? "Dejar por fuera" : "Volver a incluir");
    nombrar(p, [dice(p, "s"), dice(p, "ins")].filter(Boolean).join(" pasa a "));
  };
  /** Ya se respondió: el botón deja de serlo y dice solo el valor que quedó. */
  const cerrar = (p, queda) => {
    if (p.tagName !== "BUTTON") return;
    p.disabled = true;
    p.removeAttribute("aria-pressed");
    p.removeAttribute("data-ob-pista");
    nombrar(p, dice(p, queda));
  };
  const contar = () => {
    const n = total - fuera.size;
    if (cifra) O.cifra(cifra, n);
    if (aprobar) aprobar.disabled = total > 0 && !n;
    if (!nota) return;
    if (total && !n) nota.textContent = "Elige al menos uno";
    else nota.textContent = !fuera.size ? original : fuera.size === 1 ? "1 queda como está" : `${fuera.size} quedan como están`;
  };
  const alternar = (p) => {
    if (respuesta !== null) return;
    if (!fuera.delete(p)) fuera.add(p);
    vestir(p);
    contar();
    ocultarPista(true);
    anunciar(fuera.size < total ? `Van ${total - fuera.size} de ${total}` : "No va ninguno: elige al menos uno");
    emitir(caja, "propuesta", { id: id(p), dentro: !fuera.has(p), ...partes() });
  };
  /** Con los valores en otra parte, de la petición solo queda su última línea; si los trae adentro, siguen a la vista. */
  const plegar = (cambio) => {
    const soltar = (r) => {
      r.style.minHeight = "";
      if (r === pie) cambio();
    };
    if (!lejos) return renglones.forEach((r) => transformar(r, () => soltar(r)));
    transformar(caja, () => renglones.forEach(soltar));
    // Mientras dura, lo de arriba sigue ahí: sube con el pie y se va por debajo del canto. Acaba con la
    // animación y no con un reloj: en un equipo atrasado la caja alcanzaría a verse entera otra vez
    const mio = (pliegue = !reducido() && caja.getAnimations().at(-1));
    if (!mio) return;
    caja.setAttribute("data-plegando", "");
    mio.onfinish = mio.oncancel = () => mio === pliegue && caja.removeAttribute("data-plegando");
  };

  /** La última línea: «Aprobaste 5 cambios», con su hora. Devuelve lo que dice y cuántos nombra. */
  const decirHecho = (aprobado, cuales, hora) => {
    const cuantos = total === 1 ? "1 cambio" : cuales && cuales < total ? `${cuales} de ${total} cambios` : `${total} cambios`;
    const que = total ? `${aprobado ? "Aprobaste" : "Rechazaste"} ${cuantos}` : aprobado ? "Aprobado" : "Rechazado";
    hecho.innerHTML = `${icono(aprobado ? "check" : "menos", 16)}<span>${que}</span><time>${escapar(hora)}</time>`;
    caja.setAttribute("data-estado", aprobado ? "aprobado" : "rechazado");
    hecho.hidden = false;
    return { que, cuantos };
  };
  function responder(aprobado) {
    const mia = ++vez;
    const si = aprobado ? dentro() : [];
    const no = propuestas.filter((p) => !si.includes(p));
    respuesta = aprobado;
    // Lo que ocupaba dos líneas pasa a una (el pie en un celular, un valor largo): cada renglón guarda su
    // alto hasta que todo llega, y nada salta
    const altos = renglones.map((r) => r.offsetHeight);
    renglones.forEach((r, i) => (r.style.minHeight = `${altos[i]}px`));

    // Lo que se va deja su sitio y lo que se queda se corre a él. Los huecos ya están donde deben
    // cuando llega lo que los llena: se mide una sola vez, con todo en su lugar final
    const boton = !reducido() && si.length ? origenDe(aprobar) : null;
    let sitios = [];
    flip([...si.map((p) => $("ins", p)), ...no.map((p) => $("s", p))].filter(Boolean), () => {
      si.forEach((p) => p.setAttribute("data-estado", boton ? "llega" : "aprobada"));
      no.forEach((p) => p.setAttribute("data-estado", "rechazada"));
      if (boton) sitios = si.map((p) => $("ins", p).getBoundingClientRect());
    });
    si.forEach((p) => cerrar(p, "ins"));
    no.forEach((p) => cerrar(p, "s"));
    const paso = Math.min(50, 260 / Math.max(1, si.length - 1));
    const llegan = sitios.map((a, i) => {
      const seVe = a.width && a.bottom > 0 && a.top < window.innerHeight;
      const viaje = seVe ? repartir(boton.rect, $("ins", si[i]), a, i * paso) : new Promise((r) => setTimeout(r, i * paso));
      return viaje.then(() => {
        if (mia !== vez) return;
        si[i].setAttribute("data-llego", "");
        si[i].setAttribute("data-estado", "aprobada");
      });
    });

    const { que, cuantos } = decirHecho(aprobado, si.length, horaCorta());
    deshacer.hidden = false;
    enfocar(deshacer);
    anunciar(`${que}. Se puede deshacer.`);
    Promise.all(llegan).then(() => mia === vez && plegar(() => caja.toggleAttribute("data-plegado", !!lejos)));

    vuelta = { titulo: `${aprobado ? "Aprobar" : "Rechazar"}${total ? ` ${cuantos}` : ""}`, hacer: volverAPreguntar };
    if (deshacibles.push(vuelta) > 30) deshacibles.shift();
    // `devolver` es de esta respuesta: si ya la deshicieron y hay otra, no la toca
    emitir(caja, "permiso", { aprobado, ...partes(), devolver: () => mia === vez && volverAPreguntar() });
  }
  function volverAPreguntar() {
    if (respuesta === null) return;
    vez++;
    respuesta = null;
    const i = deshacibles.indexOf(vuelta);
    if (i >= 0) deshacibles.splice(i, 1);
    $$(".ob-propuesta--vuela").forEach((x) => x.remove());
    flip(propuestas.flatMap((p) => $$("s, ins", p)), () => propuestas.forEach(vestir));
    plegar(() => {
      caja.removeAttribute("data-plegado");
      caja.removeAttribute("data-estado");
      hecho.hidden = deshacer.hidden = true;
      contar();
    });
    enfocar(caja);
    emitir(caja, "permiso", { aprobado: null, ...partes() });
  }

  // Una conversación guardada se vuelve a abrir como quedó: sin viaje, sin «Deshacer» y sin poder tocar los valores
  const guardada = caja.getAttribute("data-respondida");
  if (guardada) (caja.getAttribute("data-fuera") || "").split(",").forEach((x) => propuestas.forEach((p) => id(p) === x.trim() && fuera.add(p)));
  propuestas.forEach((p) => {
    $("s", p)?.toggleAttribute("data-vacio", dice(p, "s") === "—");
    p.__obAlternar = alternar;
    vestir(p);
  });
  if (guardada) {
    respuesta = guardada === "aprobado";
    const si = respuesta ? dentro() : [];
    propuestas.forEach((p) => {
      p.setAttribute("data-estado", si.includes(p) ? "aprobada" : "rechazada");
      cerrar(p, si.includes(p) ? "ins" : "s");
    });
    decirHecho(respuesta, si.length, caja.getAttribute("data-cuando") || "");
    caja.toggleAttribute("data-plegado", !!lejos);
  }
  caja.addEventListener("click", (e) => {
    if (respuesta !== null) return;
    if (e.target.closest("[data-ob-aprobar]")) responder(true);
    else if (e.target.closest("[data-ob-rechazar]")) responder(false);
  });
  // «Deshacer» sale donde estaba «Aprobar»: el segundo clic de un doble clic no cuenta
  deshacer.addEventListener("click", (e) => e.detail < 2 && volverAPreguntar());
}
doc.addEventListener("click", (e) => {
  const p = e.target.closest?.("button.ob-propuesta");
  p?.__obAlternar?.(p);
});

/* ========================================================================================== */
/* Citas: lo que se dice y su prueba se encienden juntos                                         */
/* ========================================================================================== */
/*
 *   <a class="ob-cita" href="#fila-nordika" data-ob-cita>Nordika</a>
 *   <button data-ob-cita="#pagos">                   en lo que no es un enlace, el selector va aquí
 * Al pasar o al enfocar, la prueba lleva data-filo="encendido"; al pasar por la prueba, se enciende lo
 * que la cita. Pulsarla lleva hasta ella. Cada cita emite "ob:cita" con { destino, encendida }.
 */
const citas = new Set();
let encendidas = new Set();
let enFrase = new Set(); // las de la frase que se está escribiendo
const destinoDe = (cita) => cita.getAttribute("data-ob-cita") || cita.hash;
const pruebaDe = (cita) => $(destinoDe(cita));

function encenderCitas(ahora) {
  const cambian = [...encendidas].filter((c) => !ahora.has(c)).concat([...ahora].filter((c) => !encendidas.has(c)));
  encendidas = ahora;
  const vivas = new Set([...ahora].map(pruebaDe));
  for (const cita of cambian) {
    const destino = pruebaDe(cita);
    const encendida = ahora.has(cita);
    cita.toggleAttribute("data-encendida", encendida);
    if (vivas.has(destino)) destino?.setAttribute("data-filo", "encendido");
    else destino?.removeAttribute("data-filo");
    emitir(cita, "cita", { destino, encendida });
  }
}
/**
 * Lo que está debajo del cursor (o del foco) dice qué se enciende: la cita, o todas las de esa prueba. Si
 * no hay nada, sigue lo que se está diciendo.
 */
function mirarCitas(sobre) {
  if (!citas.size) return;
  const ahora = new Set();
  for (const cita of citas) {
    if (!cita.isConnected) citas.delete(cita);
    else if (sobre && (cita.contains(sobre) || sobre.closest(destinoDe(cita)))) ahora.add(cita);
  }
  encenderCitas(ahora.size ? ahora : enFrase);
}
function iniciarCita(cita) {
  if (!destinoDe(cita)) return;
  citas.add(cita);
  cita.addEventListener("click", (e) => {
    const destino = pruebaDe(cita);
    if (!destino) return;
    e.preventDefault();
    encenderCitas(new Set([cita])); // con el dedo no hay cursor encima: se queda encendida hasta el próximo toque
    const r = destino.getBoundingClientRect();
    destino.scrollIntoView({ block: r.top < 0 || r.bottom > window.innerHeight ? "center" : "nearest", behavior: reducido() ? "auto" : "smooth" });
    if (e.detail === 0 && destino.hasAttribute("tabindex")) enfocar(destino); // con el teclado, la lectura sigue allá
  });
}
doc.addEventListener("pointerover", (e) => mirarCitas(e.target.closest ? e.target : null));
doc.addEventListener("focusin", (e) => conFocoVisible(e.target) && mirarCitas(e.target));
raiz.addEventListener("pointerleave", () => mirarCitas(null));

/* ========================================================================================== */
/* Escribir a la vista y contar lo que va haciendo                                               */
/* ========================================================================================== */
/** El cuadro de escribir de una conversación: el más cercano hacia arriba. */
function redactorDe(el) {
  for (let p = el; p; p = p.parentElement) {
    const caja = p.matches("[data-ob-redactor]") ? p : $("[data-ob-redactor]", p);
    if (caja) return caja.__obRedactor;
  }
}
/** Lo que está en marcha en una conversación, una cosa a la vez. `alCambiar` recibe si hay algo o no. */
function llevarMarcha(caja, alCambiar) {
  let control = null;
  const ocupar = (nuevo) => {
    control = nuevo;
    alCambiar(!!nuevo);
  };
  const soltar = (viejo) => control === viejo && ocupar(null);
  /** `callado`: quien se fue de la pantalla no necesita oírlo. */
  const detener = (callado) => {
    const viejo = control;
    if (!viejo) return;
    soltar(viejo);
    viejo.abort();
    if (!callado) anunciar("Detenido");
  };
  const mientras = (hacer) => {
    detener(); // una cosa a la vez
    const nuevo = new AbortController();
    ocupar(nuevo);
    return Promise.resolve(hacer(nuevo.signal))
      .finally(() => soltar(nuevo))
      .catch((error) => {
        if (error?.name !== "AbortError") throw error; // detener no es un error
      });
  };
  return (caja.__obRedactor = { mientras, ocupar, soltar, detener, senal: () => control?.signal });
}
/** Todo lo que corre se puede detener: con la señal que le den, la de lo que ya está en marcha o una propia. */
function conSenal(turno, dada) {
  const redactor = redactorDe(turno);
  const senal = dada || redactor?.senal();
  if (senal) return { senal, soltar() {} };
  const control = new AbortController();
  redactor?.ocupar(control);
  return { senal: control.signal, soltar: () => redactor?.soltar(control) };
}
/** Un trozo que no es texto: una cita { texto, cita }, o un nodo tal cual. */
function trozoEspecial(trozo) {
  if (trozo.nodeType) return trozo;
  const cita = crear("a", "ob-cita", escapar(trozo.texto));
  cita.setAttribute("href", trozo.cita);
  cita.setAttribute("data-ob-cita", "");
  return cita;
}

O.asistente = {
  /**
   * Escribe un turno a la vista, con el cursor al final. `texto` es una cadena, una lista de trozos o
   * lo que va llegando de un modelo (cualquier iterable, también asíncrono). Un trozo es texto, una
   * cita { texto, cita: "#prueba" } o un nodo. Mientras dura una frase, sus pruebas van encendidas.
   * Da true si terminó y false si lo detuvieron.
   *   await Obsidiana.asistente.escribir(turno, ["Sube ", { texto: "Altamira", cita: "#altamira" }, "."])
   */
  async escribir(cual, texto, { ritmo = 34, senal: dada } = {}) {
    const turno = elemento(cual);
    const caja = turno && $(".ob-turno__texto", turno);
    if (!caja) return false;
    const mio = (turno.__obEscribe = {}); // si se le pide otro texto, el anterior se detiene
    const { senal, soltar } = conSenal(turno, dada);
    const vigente = () => turno.__obEscribe === mio && caja.isConnected;
    const sigue = () => vigente() && !senal.aborted;
    // Al detener se ve de una vez, aunque el modelo todavía no conteste
    const acabar = () => {
      if (!vigente() || !turno.hasAttribute("data-vivo")) return;
      turno.removeAttribute("data-vivo");
      caja.removeAttribute("aria-busy");
      if (senal.aborted) turno.append(crear("p", "ob-turno__corte", "Detuviste la respuesta"));
    };
    senal.addEventListener("abort", acabar, { once: true });
    $(".ob-turno__corte", turno)?.remove();
    caja.setAttribute("aria-live", "polite");
    caja.setAttribute("aria-busy", "true");
    turno.setAttribute("data-vivo", "");
    caja.replaceChildren();
    let escritas = 0;
    try {
      for await (const trozo of typeof texto === "string" ? [texto] : texto) {
        if (!sigue()) break;
        for (const palabra of typeof trozo === "string" ? trozo.split(/(?<=\s)/) : [trozoEspecial(trozo)]) {
          // Se agrega al final sin tocar lo ya escrito: un turno largo cuesta lo mismo que uno corto
          if (typeof palabra === "string" && caja.lastChild?.nodeType === 3) caja.lastChild.appendData(palabra);
          else caja.append(palabra);
          if (palabra.hasAttribute?.("data-ob-cita")) encenderCitas((enFrase = new Set([...enFrase, palabra])));
          // Empieza a paso de lectura y se va soltando: 400 palabras tardan lo que dos párrafos
          const tramo = 1 + Math.floor(++escritas / 60);
          const signo = /[.:;?!](?=\s*$)/.exec(palabra)?.[0];
          if (escritas % tramo === 0 && !reducido() && !doc.hidden) {
            // Al final de una frase respira: se lee como alguien que escribe, no como una máquina
            await new Promise((r) => setTimeout(r, signo ? (ritmo * 7) / tramo : ritmo * (0.6 + Math.random() * 0.8)));
            if (!sigue()) break;
          }
          if (enFrase.size && signo && ".?!".includes(signo)) encenderCitas((enFrase = new Set()));
        }
      }
    } catch (error) {
      if (!senal.aborted) throw error;
    } finally {
      if (enFrase.size) encenderCitas((enFrase = new Set()));
      acabar();
      soltar();
    }
    return sigue();
  },
  /**
   * Lo que va haciendo, un paso a la vez. Al terminar se pliega en una línea: «Hizo 3 pasos en 4 s».
   *   const t = Obsidiana.asistente.trabajar(turno, ["Leer los pagos", "Comparar los cupos"]);
   *   t.avanzar("24 meses");  t.listo();
   */
  trabajar(cual, pasos, { senal: dada } = {}) {
    const turno = elemento(cual);
    const { senal, soltar } = conSenal(turno, dada);
    const t0 = performance.now();
    const caja = crear("details", "ob-trabajo", `<summary hidden></summary><ol class="ob-registro">${pasos.map((p) => `<li class="ob-registro__paso"><span class="ob-registro__marca"></span>${escapar(p)}<span class="ob-registro__dato"></span></li>`).join("")}</ol>`);
    caja.open = true;
    const [resumen, lista] = caja.children;
    const filas = Array.from(lista.children);
    let actual = 0;
    filas[0]?.setAttribute("data-estado", "actual");
    const texto = $(".ob-turno__texto", turno);
    if (texto) texto.before(caja);
    else turno.append(caja);
    const parar = () => {
      soltar();
      if (!filas[actual]) return;
      filas[actual].removeAttribute("data-estado");
      $(".ob-registro__dato", filas[actual]).textContent = "Detenido";
    };
    if (senal.aborted) parar();
    else senal.addEventListener("abort", parar, { once: true });
    const avanzar = (dato = "") => {
      if (senal.aborted || !filas[actual]) return;
      filas[actual].setAttribute("data-estado", "hecho");
      $(".ob-registro__dato", filas[actual]).textContent = dato;
      filas[++actual]?.setAttribute("data-estado", "actual");
    };
    const listo = (dice) => {
      if (senal.aborted) return;
      while (filas[actual]) avanzar();
      soltar();
      const seg = Math.max(1, Math.round((performance.now() - t0) / 1000));
      resumen.innerHTML = `${icono("chevron-derecha", 14)}${escapar(dice || `Hizo ${pasos.length} ${pasos.length === 1 ? "paso" : "pasos"} en ${seg} s`)}`;
      const alto = caja.offsetHeight;
      resumen.hidden = false;
      const cerrar = () => {
        caja.open = false;
        caja.removeAttribute("data-plegando");
      };
      if (reducido() || !alto) return cerrar();
      // La lista sube y se va; cuando ya no está, aparece en su sitio la línea que la resume
      const linea = resumen.offsetHeight;
      caja.setAttribute("data-plegando", "");
      const ida = animar(lista, [{ transform: `translateY(${-linea}px)`, opacity: 1 }, { transform: `translateY(${-linea - 14}px)`, opacity: 0 }], { duration: tiempo("--t-salida", 140) + 20, easing: "ease-in", fill: "forwards" });
      const pliegue = animar(caja, [{ height: `${alto}px` }, { height: `${linea}px` }], { duration: tiempo("--t-ventana", 380), easing: curva("--curva-morfo") });
      const fin = () => (cerrar(), ida?.cancel());
      if (pliegue) pliegue.finished.then(fin, fin);
      else fin();
    };
    return { elemento: caja, avanzar, listo };
  },
  /**
   * La entrada de lo propuesto: una raya tacha lo vigente y el valor nuevo se hunde a su lado, uno detrás
   * de otro. El HTML ya los trae así; `retraso` (ms) espera sin que se vean antes de tiempo.
   */
  proponer(cuales, { retraso = 0 } = {}) {
    if (reducido()) return;
    const [corta, larga, morfo] = [tiempo("--t-estado", 240), tiempo("--t-ventana", 380), curva("--curva-morfo")];
    const medidas = Array.from(cuales, (p) => {
      const [s, ins] = [$("s", p), $("ins", p)];
      return { s, ins, corre: s && p.closest('[data-alineacion="derecha"]') ? ins.getBoundingClientRect().right - s.getBoundingClientRect().right : 0 };
    });
    medidas.forEach(({ s, ins, corre }, i) => {
      const op = (duration, easing, mas = 0) => ({ duration, easing, delay: retraso + i * 90 + mas, fill: "backwards" });
      animar(ins, [{ transform: "translateY(-5px) scale(1.06)", opacity: 0 }, { opacity: 1, offset: 0.5 }, { transform: "none", opacity: 1 }], op(larga, morfo, 120));
      if (!s) return;
      if (corre) animar(s, [{ translate: `${corre}px 0` }, { translate: "0 0" }], op(larga, morfo));
      animar(s, [{ color: "var(--texto-1)" }, {}], op(corta, "ease-out", 120));
      animar(s, [{ transform: "scaleX(0)", transformOrigin: "0 50%" }, { transform: "none", transformOrigin: "0 50%" }], { ...op(corta, curva("--curva")), pseudoElement: "::after" });
    });
  },
  /**
   * Algo que hace la aplicación por su cuenta: el botón de la conversación dice «Detener» hasta que
   * termine. `hacer` recibe la señal que avisa si lo pulsaron.
   */
  mientras: (cual, hacer) => redactorDe(elemento(cual))?.mientras(hacer),
  /** Detiene lo que esté en marcha en una conversación: lo mismo que pulsar «Detener». */
  detener: (cual) => redactorDe(elemento(cual))?.detener(),
  /** Para un cuadro de escribir que dibuja otro (el kit de React): lleva lo que está en marcha y avisa cuando cambia. */
  redactor: (caja, alCambiar) => llevarMarcha(caja, alCambiar),
  /** Lo mismo que hacen escribir() y trabajar() al empezar, para quien corre algo aparte: { senal, soltar() }. */
  ocupar: (cual, senal) => conSenal(elemento(cual), senal),
  permiso: (cual) => elemento(cual) && enfocar(elemento(cual))
};

/* ========================================================================================== */
/* La conversación sigue lo último que llega; si alguien subió a leer, no lo mueve               */
/* ========================================================================================== */
function iniciarHilo(hilo) {
  let sigue = true;
  let antes = 0;
  let barra = null;
  if (!hilo.hasAttribute("role")) hilo.setAttribute("role", "log");
  const volver = crear("button", "ob-boton ob-boton--sm ob-hilo__volver", `Ir a lo último${icono("chevron-abajo", 14)}`);
  volver.type = "button";
  volver.hidden = true;
  const falta = () => hilo.scrollHeight - hilo.scrollTop - hilo.clientHeight;
  const asomar = () => (volver.hidden = sigue || falta() < 48);
  const bajar = () => {
    if (sigue) hilo.scrollTo({ top: hilo.scrollHeight, behavior: reducido() ? "auto" : "smooth" });
    asomar();
  };
  hilo.addEventListener(
    "scroll",
    () => {
      const y = hilo.scrollTop;
      if (falta() < 3) sigue = true;
      else if (y < antes - 1) sigue = false; // subió: manda quien está leyendo
      antes = y;
      asomar();
    },
    { passive: true }
  );
  volver.addEventListener("click", () => {
    sigue = true;
    bajar();
  });
  // Solo se mira cuando algo cambia de alto: escribir dentro de un renglón no cuesta nada
  const alto = new ResizeObserver(() => {
    // Quien vaya debajo (el cuadro de escribir) puede reservar el mismo ancho que la barra
    const ancho = hilo.offsetWidth - hilo.clientWidth;
    if (ancho !== barra) hilo.parentElement?.style.setProperty("--ob-barra", `${(barra = ancho)}px`);
    bajar();
  });
  [hilo, ...hilo.children].forEach((h) => alto.observe(h));
  hilo.append(volver);
  new MutationObserver((cambios) => {
    for (const { addedNodes } of cambios)
      for (const h of addedNodes) {
        if (h.nodeType !== 1 || h === volver) continue;
        alto.observe(h);
        if (h.matches('.ob-turno[data-de="persona"]')) sigue = true; // acaba de escribir: va abajo con lo suyo
      }
    if (!volver.isConnected) hilo.append(volver);
  }).observe(hilo, { childList: true });
}

/* ========================================================================================== */
/* Escribirle: «Enviar» pasa a «Detener» mientras hay algo en marcha                             */
/* ========================================================================================== */
/*
 * Enter envía (Mayús y Enter baja de línea) y Escape detiene. Evento "ob:enviar" con { texto, mientras }:
 *   mientras(async (senal) => { … })   el botón dice «Detener» hasta que termine. `senal` avisa si lo
 *                                      pulsaron y sirve tal cual en fetch; escribir() y trabajar() la
 *                                      toman solos
 */
function iniciarRedactor(caja) {
  const area = $(".ob-redactor__area", caja);
  const enviar = $("[data-ob-enviar]", caja);
  if (!area) return;
  const caras = [];
  if (enviar) {
    const reposo = crear("span", "ob-boton__cara ob-boton__cara--reposo");
    reposo.append(...enviar.childNodes);
    caras.push(reposo, crear("span", "ob-boton__cara ob-boton__cara--detener", '<i class="ob-redactor__alto"></i>Detener'));
    const juntas = crear("span", "ob-boton__caras");
    juntas.append(...caras);
    enviar.append(juntas);
  }
  const pintar = () => {
    const ocupado = !!marcha.senal();
    caja.toggleAttribute("data-ocupado", ocupado);
    caras.forEach((c, i) => c.setAttribute("aria-hidden", String(!!i !== ocupado)));
    if (enviar) enviar.disabled = !ocupado && !area.value.trim();
  };
  const marcha = llevarMarcha(caja, (ocupado) => {
    if (!ocupado && doc.activeElement === enviar) enfocar(area); // el botón se va a apagar
    pintar();
  });
  const crecer = () => {
    pintar();
    // Donde el navegador no la hace crecer sola (field-sizing), crece aquí
    if (CSS.supports("field-sizing", "content")) return;
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight}px`;
  };
  const mandar = () => {
    const texto = area.value.trim();
    if (!texto || marcha.senal() || emitir(caja, "enviar", { texto, mientras: marcha.mientras }, true).defaultPrevented) return;
    area.value = "";
    crecer();
  };
  area.addEventListener("input", crecer);
  area.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    mandar();
  });
  caja.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !marcha.senal()) return;
    e.preventDefault();
    marcha.detener();
  });
  // El segundo clic de un doble clic en «Enviar» ya cae en «Detener»: no cuenta
  enviar?.addEventListener("click", (e) => (marcha.senal() ? e.detail < 2 && marcha.detener() : mandar()));
  crecer();
}

/* ========================================================================================== */
/* Efectos: el equipo decide cuánto adorno caro lleva. Las animaciones quedan todas              */
/* ========================================================================================== */
/*
 * Lo único caro del sistema es el desenfoque de lo que queda detrás de una ventana: la tarjeta
 * gráfica lo calcula otra vez en cada cuadro mientras la ventana crece. Un equipo normal puede; uno
 * justo de gráfica pierde cuadros en la animación que más se ve. Por eso se mide al abrir las
 * primeras ventanas: si dos seguidas van a saltos, <html> queda con data-efectos="ligeros" y el
 * desenfoque se cambia por un velo más denso. Se recuerda una semana y se vuelve a mirar.
 *
 *   Obsidiana.efectos.nivel()             "plenos" o "ligeros"
 *   Obsidiana.efectos.fijar("ligeros")    lo decide la aplicación: "plenos", "ligeros" o "auto"
 */
const CLAVE_EFECTOS = "obsidiana:efectos";
const efectosLigeros = () => raiz.getAttribute("data-efectos") === "ligeros";
let aSaltos = 0; // ventanas seguidas que no fluyeron
let fluidas = 0; // con tres que fluyen ya no hace falta mirar
let midiendo = false;

function medirEfectos() {
  if (midiendo || fluidas > 2 || raiz.hasAttribute("data-efectos") || reducido()) return;
  midiendo = true;
  const cuadros = [];
  requestAnimationFrame(function paso(ahora) {
    cuadros.push(ahora);
    if (ahora - cuadros[0] < 420) return requestAnimationFrame(paso);
    midiendo = false;
    // Los dos primeros cuadros arman la ventana; lo que se juzga es el viaje
    const viaje = cuadros.slice(3).map((t, i) => t - cuadros[i + 2]);
    const total = viaje.reduce((s, ms) => s + ms, 0);
    const tarde = viaje.reduce((s, ms) => s + (ms > 25 ? ms : 0), 0);
    if (viaje.length > 3 && tarde / total < 0.4) {
      aSaltos = 0;
      fluidas++;
    } else if (++aSaltos > 1) {
      raiz.setAttribute("data-efectos", "ligeros");
      almacen.guardar(CLAVE_EFECTOS, `ligeros ${Date.now() + 6048e5}`);
    }
  });
}
O.efectos = {
  nivel: () => (efectosLigeros() ? "ligeros" : "plenos"),
  fijar(nivel) {
    aSaltos = fluidas = 0;
    if (nivel === "ligeros" || nivel === "plenos") raiz.setAttribute("data-efectos", nivel);
    else raiz.removeAttribute("data-efectos");
    almacen.guardar(CLAVE_EFECTOS, raiz.getAttribute("data-efectos") || "");
  }
};
{
  const [nivel, hasta] = (almacen.leer(CLAVE_EFECTOS) || "").split(" ");
  if (nivel && !raiz.hasAttribute("data-efectos") && !(hasta < Date.now())) raiz.setAttribute("data-efectos", nivel);
}
// El velo se enciende: una ventana está naciendo
doc.addEventListener("transitionrun", (e) => e.propertyName === "opacity" && e.target.classList?.contains("ob-velo") && e.target.getAttribute("data-estado") === "abierta" && medirEfectos());

/* ========================================================================================== */
/* La campana: lo que terminó mientras mirabas otra cosa                                         */
/* ========================================================================================== */
/*
 *   <button type="button" class="ob-boton ob-boton--icono" data-ob-bandeja aria-label="Pendientes">…</button>
 *
 * Con una campana en la página, la cápsula que termina y el aviso que dejó algo por hacer no se
 * desvanecen: se recogen en ella y quedan ahí con su acción viva. Debajo del icono va el guion:
 * parpadea mientras algo trabaja y se queda quieto si hay algo sin ver. Sin campana, todo se retira
 * solo, como siempre.
 */
const pendientesDe = []; // { titulo, detalle, tono, accion: { texto, hacer }, cuando, visto }
const MAX_BANDEJA = 20;
const campanas = new Set(); // la de la barra y, si las hay, otras: vale la que esté a la vista
let panelBandeja = null;
let trabajando = 0;

const campanaVisible = () => [...campanas].filter((c) => c.isConnected && visible(c)).pop() || null;
function pintarCampana() {
  const nuevos = pendientesDe.filter((p) => !p.visto).length;
  const estado = trabajando ? "trabajando" : nuevos ? "nuevo" : "";
  for (const campana of campanas) {
    campana.setAttribute("data-bandeja", estado);
    $(".ob-cursor", campana)?.toggleAttribute("data-vivo", trabajando > 0);
    campana.setAttribute("aria-label", nuevos ? `Pendientes, ${nuevos} sin ver` : trabajando ? "Pendientes, hay algo en marcha" : "Pendientes");
  }
}
const haceCuanto = (cuando) => {
  const min = Math.floor((Date.now() - cuando) / 6e4);
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  return min < 60 * 12 ? `hace ${Math.floor(min / 60)} h` : new Date(cuando).toLocaleTimeString(LOCALE, { hour: "numeric", minute: "2-digit" });
};
function pintarBandeja() {
  panelBandeja.innerHTML =
    '<div class="ob-bandeja__cabeza"><h2 class="ob-popover__titulo">Pendientes</h2>' +
    (pendientesDe.length ? '<button type="button" class="ob-boton ob-boton--fantasma ob-boton--sm" data-limpiar>Limpiar</button>' : "") +
    "</div>" +
    (pendientesDe.length
      ? `<ul class="ob-lista ob-bandeja__lista">${pendientesDe
          .map(
            (p, i) =>
              `<li class="ob-lista__elemento"${p.visto ? "" : " data-nuevo"}><span class="ob-lista__icono" data-tono="${p.tono}">${icono(ICONO_TONO[p.tono] || "info", 16)}</span>` +
              `<div class="ob-lista__cuerpo"><p class="ob-lista__titulo">${escapar(p.titulo)}</p><p class="ob-lista__subtitulo">${escapar([haceCuanto(p.cuando), p.detalle].filter(Boolean).join(" · "))}</p></div>` +
              (p.accion ? `<div class="ob-lista__fin"><button type="button" class="ob-boton ob-boton--secundario ob-boton--sm" data-i="${i}">${escapar(p.accion.texto)}</button></div>` : "") +
              "</li>"
          )
          .join("")}</ul>`
      : '<p class="ob-bandeja__vacia">Lo que termine mientras miras otra cosa queda aquí.</p>');
}
/** Guarda algo en la campana. Devuelve una función que lo saca. */
function dejarEnBandeja(cosa) {
  const p = { tono: "exito", cuando: Date.now(), visto: false, ...cosa };
  pendientesDe.unshift(p);
  pendientesDe.length = Math.min(pendientesDe.length, MAX_BANDEJA);
  pintarCampana();
  emitir(doc, "bandeja", { cuantos: pendientesDe.length });
  return () => {
    const i = pendientesDe.indexOf(p);
    if (i >= 0) pendientesDe.splice(i, 1);
    pintarCampana();
  };
}
/**
 * Una pieza que se retira: si hay campana vuela hasta ella y queda guardada. Devuelve cómo sacarla de
 * ahí; o null si no hay campana.
 */
function recogerEnCampana(el, cosa) {
  const destino = campanaVisible();
  if (!destino) return null;
  const sacar = dejarEnBandeja(cosa);
  const vecinas = Array.from(el.parentNode.children).filter((x) => x !== el);
  const quitar = () => el.parentNode?.removeChild(el);
  if (reducido() || doc.hidden) return quitar(), sacar;
  el.setAttribute("data-estado", "recogiendo");
  volver(el, origenDe(destino), { duracion: tiempo("--t-morfo", 480), seVe: 0.94 }).then(() => {
    flip(vecinas, quitar);
    animar(destino, [{ scale: "1" }, { scale: "1.08" }, { scale: "1" }], { duration: 240, easing: "ease-out" });
  });
  return sacar;
}
function iniciarBandeja(boton) {
  campanas.add(boton);
  if (!$(".ob-cursor", boton)) boton.insertAdjacentHTML("beforeend", '<span class="ob-cursor" aria-hidden="true"></span>');
  if (!panelBandeja) {
    panelBandeja = crear("div", "ob-popover ob-bandeja");
    panelBandeja.id = uid("bandeja");
    panelBandeja.setAttribute("aria-label", "Pendientes");
    panelBandeja.setAttribute("data-alinear", "end");
    panelBandeja.hidden = true;
    doc.body.appendChild(panelBandeja);
    panelBandeja.addEventListener("click", (e) => {
      const b = e.target.closest("[data-i]");
      if (b) {
        const [p] = pendientesDe.splice(Number(b.getAttribute("data-i")), 1);
        cerrarFlotante(panelBandeja, true);
        pintarCampana();
        loQueHace(p?.accion)?.();
      } else if (e.target.closest("[data-limpiar]")) {
        pendientesDe.length = 0;
        pintarCampana();
        cerrarFlotante(panelBandeja, true);
      }
    });
  }
  boton.setAttribute("data-ob-popover", panelBandeja.id);
  // Se pinta antes de que el popover se mida; lo que se vio deja de ser nuevo
  boton.addEventListener(
    "click",
    () => {
      if (flotanteAbierto(panelBandeja)) return;
      pintarBandeja();
      pendientesDe.forEach((p) => (p.visto = true));
      pintarCampana();
    },
    true
  );
  pintarCampana(); // el popover lo arranca su propio iniciador, que va después
}
O.bandeja = {
  /** Deja algo por atender: { titulo, detalle, tono, accion: { texto, hacer } }. */
  dejar: dejarEnBandeja,
  cuantos: () => pendientesDe.length
};

/* --- La pestaña del navegador también cuenta cómo va -------------------------------------------- */
let tituloPropio = "";
let tituloPuesto = "";
function contarEnPestana(texto) {
  if (!doc.hidden || !texto) return;
  if (!tituloPuesto) tituloPropio = doc.title;
  doc.title = tituloPuesto = `${texto} · ${tituloPropio}`;
}
doc.addEventListener("visibilitychange", () => {
  if (doc.hidden || !tituloPuesto) return;
  if (doc.title === tituloPuesto) doc.title = tituloPropio; // si la aplicación puso otro, se respeta
  tituloPuesto = "";
});

/* ========================================================================================== */
/* Teclas: cada botón dice la suya y responde a ella                                             */
/* ========================================================================================== */
/*
 *   <button … data-ob-atajo="N">Nuevo pedido</button>        una letra suelta, fuera de los campos
 *   <button … data-ob-atajo="Ctrl Enter">Enviar</button>     con Ctrl (⌘ en un Mac), también dentro de un campo
 *   <input … data-ob-atajo="/">                              en un campo, la tecla lleva el foco
 *
 * De ahí salen solas la tecla de su pista, la del menú y la de la paleta. Al dejar Ctrl (⌘) pulsado un
 * momento, cada control a la vista enseña su tecla; con «?» sale la lista completa.
 * Con Ctrl usa pocas: casi todas son del navegador (Ctrl R recarga, Ctrl D guarda la página…).
 */
const ATAJOS_FIJOS = [
  ["[data-ob-paleta-abrir]", "Ctrl K", "Buscar o ir a"],
  ["[data-ob-plegar]", "Ctrl B", "Plegar la barra lateral"]
];
// Donde una letra ya quiere decir algo: un campo, o una lista en la que salta a la opción que empieza por ella
const ESCRIBE = 'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"]), textarea, select, [contenteditable="true"], [role="menu"], [role="listbox"], [role="combobox"]';
const loQueDice = (el) => {
  const copia = el.cloneNode(true);
  $$("[hidden], .ob-boton__contador", copia).forEach((x) => x.remove());
  return copia.textContent;
};
const nombreDe = (el) => (el.getAttribute("aria-label") || el.getAttribute("data-ob-pista") || $(".ob-menu__texto, .ob-boton__cara--reposo", el)?.textContent || el.labels?.[0]?.textContent || loQueDice(el)).trim().replace(/\s+/g, " ");
const aLaMano = (el) => visible(el) && !el.disabled && el.getAttribute("aria-disabled") !== "true" && !el.closest("[inert], [data-estado='cerrando']");
const conAtajo = () => $$("[data-ob-atajo]").filter(aLaMano);

function iniciarAtajo(el) {
  const atajo = el.getAttribute("data-ob-atajo");
  el.setAttribute("aria-keyshortcuts", atajo.replace("Ctrl", esMac ? "Meta" : "Control").replace(/\s+/g, "+"));
  if (el.hasAttribute("data-ob-pista") && !el.hasAttribute("data-pista-atajo")) el.setAttribute("data-pista-atajo", atajo);
  if (el.closest(".ob-menu") && !$(".ob-menu__meta", el)) el.insertAdjacentHTML("beforeend", `<span class="ob-menu__meta">${escapar(atajo.split(/\s+/).map(tecla).join(esMac ? "" : " "))}</span>`);
}

/* --- Responder ---------------------------------------------------------------------------------- */
doc.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.altKey || e.isComposing || paletaAbierta) return;
  const ctrl = e.ctrlKey || e.metaKey;
  if (!ctrl && (e.target.closest?.(ESCRIBE) || flotantes.length)) return; // un menú abierto usa las letras para buscar
  const pulsada = `${ctrl ? "Ctrl " : ""}${e.key.length === 1 ? e.key.toUpperCase() : e.key}`;
  if (pulsada === "?" && !doc.querySelector(".ob-dialogo[data-ob-atajos]")) {
    e.preventDefault();
    return listaDeAtajos();
  }
  const el = conAtajo().find((x) => x.getAttribute("data-ob-atajo").replace(/\s+/g, " ").toUpperCase() === pulsada.toUpperCase());
  if (!el) return;
  e.preventDefault();
  // La tecla se hunde igual que con el ratón: se ve cuál respondió
  if (!reducido()) animar(el, [{ translate: "0 1px" }, { translate: "0 1px", offset: 0.4 }, { translate: "0 0" }], { duration: 180, easing: "ease-out" });
  if (el.matches("input, textarea")) enfocar(el);
  else el.click();
});

/* --- Enseñarse ---------------------------------------------------------------------------------- */
let capaTeclas = null;
let esperaTeclas = 0;
function ensenarTeclas() {
  const lista = [...ATAJOS_FIJOS.flatMap(([sel, atajo]) => $$(sel).filter(aLaMano).slice(0, 1).map((el) => [el, atajo])), ...conAtajo().map((el) => [el, el.getAttribute("data-ob-atajo")])];
  if (!lista.length) return;
  ocultarPista(true);
  capaTeclas = crear("div", "ob-atajos");
  capaTeclas.setAttribute("aria-hidden", "true");
  lista.forEach(([el, atajo], i) => {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const caja = crear("span", "ob-atajos__tecla", htmlTeclas(atajo.split(/\s+/)));
    caja.style.cssText = `left:${limitar(r.right, 30, raiz.clientWidth - 6)}px;top:${Math.max(4, r.top - 9)}px;--ob-i:${Math.min(i, 12)}`;
    capaTeclas.appendChild(caja);
  });
  doc.body.appendChild(capaTeclas);
}
function esconderTeclas() {
  clearTimeout(esperaTeclas);
  capaTeclas?.remove();
  capaTeclas = null;
}
doc.addEventListener("keydown", (e) => {
  const sola = e.key === (esMac ? "Meta" : "Control");
  if (!sola) return esconderTeclas();
  if (e.repeat || capaTeclas) return;
  clearTimeout(esperaTeclas);
  esperaTeclas = setTimeout(ensenarTeclas, 600);
});
doc.addEventListener("keyup", esconderTeclas);
["pointerdown", "wheel"].forEach((t) => doc.addEventListener(t, esconderTeclas, { passive: true, capture: true }));
window.addEventListener("blur", esconderTeclas);

/** Todas las teclas que responden en esta pantalla. */
function listaDeAtajos() {
  const fila = ([que, atajo]) => `<div class="ob-descripcion__par"><dt>${escapar(que)}</dt><dd>${htmlTeclas(atajo.split(/\s+/))}</dd></div>`;
  const aqui = conAtajo().map((el) => [nombreDe(el), el.getAttribute("data-ob-atajo")]);
  const siempre = [
    ...ATAJOS_FIJOS.filter(([sel]) => $(sel)).map(([, atajo, que]) => [que, atajo]),
    ...(deshacibles.length ? [["Deshacer lo último", "Ctrl Z"]] : []),
    ["Ir a los avisos", "F6"],
    ["Cerrar lo que está encima", "Esc"]
  ];
  const d = crear("div", "ob-dialogo");
  d.setAttribute("data-ob-atajos", "");
  d.setAttribute("data-ob-efimero", "");
  d.hidden = true;
  const grupo = (titulo, filas) => (filas.length ? `<h3 class="ob-atajos__titulo">${titulo}</h3><dl class="ob-descripcion ob-descripcion--filas">${filas.map(fila).join("")}</dl>` : "");
  d.innerHTML =
    '<div class="ob-dialogo__encabezado"><div class="ob-dialogo__textos"><h2 class="ob-dialogo__titulo">Teclas</h2>' +
    `<p class="ob-dialogo__descripcion">Deja pulsado ${tecla("Ctrl")} y cada botón enseña la suya.</p></div></div>` +
    `<div class="ob-dialogo__cuerpo">${grupo("En esta pantalla", aqui)}${grupo("Siempre", siempre)}</div>` +
    '<div class="ob-dialogo__pie"><div class="ob-dialogo__pie-acciones"><button type="button" class="ob-boton ob-boton--secundario" data-ob-cerrar data-ob-foco-inicial>Cerrar</button></div></div>';
  doc.body.appendChild(d);
  abrirModal(d);
}
/** `deAqui()`: lo que se puede hacer en esta pantalla, por grupos: lo elegido y los botones de la cabecera. */
O.atajos = { lista: listaDeAtajos, deAqui: gruposDeAqui };

/* ========================================================================================== */
/* Papel: Ctrl P da un documento, no una foto de la ventana (css/papel.css)                      */
/* ========================================================================================== */
/*
 * Antes de imprimir la página pasa a claro y se emite ob:imprimir en el documento, para que quien
 * tenga filas por páginas las ponga todas; al terminar, ob:impreso y todo vuelve a como estaba.
 */
let temaDePantalla = null;
window.addEventListener("beforeprint", () => {
  temaDePantalla = raiz.getAttribute("data-theme");
  raiz.setAttribute("data-theme", "claro");
  luz.apagar();
  emitir(doc, "imprimir", {});
});
window.addEventListener("afterprint", () => {
  if (temaDePantalla) raiz.setAttribute("data-theme", temaDePantalla);
  temaDePantalla = null;
  emitir(doc, "impreso", {});
});

/* ========================================================================================== */
/* Arranque: cada atributo con su iniciador                                                      */
/* ========================================================================================== */
/* Las vistas van al final: al mostrarse, lo de dentro ya está listo. */
const INICIADORES = [
  ["[data-ob-app]", iniciarApp],
  ["[data-ob-mod]", iniciarTecla],
  ["[data-ob-atajo]", iniciarAtajo],
  ["[data-ob-bandeja]", iniciarBandeja],
  [".ob-casilla > input", iniciarCasilla],
  [".ob-radio > input", iniciarRadio],
  [".ob-interruptor > input", iniciarInterruptor],
  ["[data-ob-menu]", iniciarDisparadorMenu],
  ["[data-ob-menu-contextual]", iniciarMenuContextual],
  ["[data-ob-popover]", iniciarPopover],
  ["[data-ob-emergente]", iniciarEmergente],
  ["[data-ob-pestanas]", iniciarPestanas],
  ["[data-ob-secciones]", iniciarSecciones],
  ["[data-ob-segmentado]", iniciarSegmentado],
  ["[data-ob-tira]", iniciarTira],
  ["[data-ob-tema]", iniciarConmutadorTema],
  ["select[data-ob-selector]", iniciarSelector],
  ["[data-ob-fecha]", iniciarFecha],
  ["[data-ob-deslizador]", iniciarDeslizador],
  ["[data-ob-numero]", iniciarNumero],
  ["[data-ob-pin]", iniciarPin],
  ["[data-ob-etiquetas]", iniciarEtiquetas],
  ["[data-ob-archivo]", iniciarArchivo],
  ["[data-ob-acordeon]", iniciarAcordeon],
  ["[data-ob-tabla]", iniciarTabla],
  ["[data-ob-lote]", iniciarLote],
  ["[data-ob-cuentas]", iniciarCuentas],
  ["[data-ob-filtros]", iniciarFiltros],
  ["[data-ob-cifra]", iniciarCifra],
  ["[data-ob-escalonar]", (el) => escalonar(el)],
  ["[data-ob-grafica]", iniciarGrafica],
  ["[data-ob-ver-tabla]", iniciarVerTabla],
  ["[data-ob-arbol]", iniciarArbol],
  ["[data-ob-division]", iniciarDivision],
  ["[data-ob-tablero]", iniciarTablero],
  ["[data-ob-cronograma]", iniciarCronograma],
  ["[data-ob-permiso]", iniciarPermiso],
  ["[data-ob-cita]", iniciarCita],
  ["[data-ob-hilo]", iniciarHilo],
  ["[data-ob-redactor]", iniciarRedactor],
  ["[data-ob-vistas]", iniciarVistas]
].map(([selector, fn]) => ({ selector, fn, hechos: new WeakSet() }));

let todos = INICIADORES.map((x) => x.selector).join(", ");
const vacias = new Map(); // piezas que llegaron sin nada adentro, con su iniciador: arrancan cuando se llenan

function arrancarPieza(el, quien) {
  if (quien.hechos.has(el)) return;
  quien.hechos.add(el);
  try {
    if (quien.fn(el) !== false) return;
    quien.hechos.delete(el);
    vacias.set(el, quien);
  } catch (error) {
    console.error(`Obsidiana: no se pudo iniciar ${quien.selector}`, el, error);
  }
}

/** Prepara lo que haya en un contexto. Repetirlo no hace nada: cada pieza arranca una sola vez. */
function iniciar(ctx = doc) {
  // Casi todo lo que se agrega (filas, opciones, trazos) no trae piezas, o trae una: se sabe con una sola
  // mirada, y a cada pieza se le busca su iniciador en vez de buscar cuarenta veces en cada fila
  const piezas = $$(todos, ctx);
  if (ctx !== doc && ctx.matches?.(todos)) piezas.unshift(ctx);
  if (piezas.length) for (const quien of INICIADORES) for (const el of piezas) if (el.matches(quien.selector)) arrancarPieza(el, quien);
  llenar(ctx);
  luz.observar(ctx);
}
/** Lo que llegó vacío arranca cuando le cae algo adentro. */
function llenar(ctx) {
  for (const [el, quien] of vacias) {
    if (el === ctx || !el.contains(ctx)) continue;
    vacias.delete(el);
    arrancarPieza(el, quien);
  }
}
O.iniciar = (ctx) => iniciar(ctx ? elemento(ctx) : doc);
/** Suma un componente propio: Obsidiana.registrar("[data-mi-pieza]", (el) => { … }). */
O.registrar = (selector, fn) => {
  INICIADORES.push({ selector, fn, hechos: new WeakSet() });
  todos += `, ${selector}`;
  if (raiz.hasAttribute("data-ob-listo")) iniciar();
};
O.utilidades = { normalizar, formatear, leerNumero, calcular, numeroEscrito, resultadoDe, escapar, icono, almacen, pixel };

function arrancar() {
  if (!raiz.getAttribute("data-theme")) raiz.setAttribute("data-theme", almacen.leer(CLAVE_TEMA) === "claro" ? "claro" : "oscuro");
  // Lo que se agregue después también arranca solo. Se mira desde antes de empezar: una vista puede
  // armarse mientras se abre, y eso ya cuenta como «después».
  let pendientes = [];
  const vistos = new WeakSet(); // ordenar una tabla vuelve a meter filas que ya se miraron
  new MutationObserver((cambios) => {
    const vacio = !pendientes.length;
    for (const c of cambios) for (const n of c.addedNodes) if (n.nodeType === 1 && !n.matches(".ob-pista, .ob-voz, svg, svg *")) pendientes.push(n);
    if (!vacio || !pendientes.length) return;
    queueMicrotask(() => {
      const lista = pendientes;
      pendientes = [];
      lista.forEach((n) => {
        if (!n.isConnected) return;
        if (vistos.has(n)) return llenar(n);
        vistos.add(n);
        iniciar(n);
      });
    });
  }).observe(doc.body, { childList: true, subtree: true });
  iniciar();
  doc.fonts?.ready.then(recolocar);
  raiz.setAttribute("data-ob-listo", "");
  emitir(doc, "listo", { version: O.version });
}
if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", arrancar);
else arrancar();
})();
