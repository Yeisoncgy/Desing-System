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
