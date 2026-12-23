/* ---------------------------------------------------------------------------------------- */
/* Paleta de comandos                                                                          */
/* ---------------------------------------------------------------------------------------- */
O.paleta.registrar({ titulo: "Muestras", sinTermino: false, elementos: (window.CATALOGO_INDICE || []).map(([ruta, titulo, donde]) => ({ titulo, subtitulo: donde, icono: "capas", alElegir: () => O.vistas.ir(ruta) })) });
// Un icono o un token se copian desde aquí mismo, sin ir a su página
const copiarDePaleta = async (texto, nombre) => {
  await O.copiar(texto);
  O.aviso({ titulo: `Copiado: ${nombre}`, tono: "exito", duracion: 2200 });
};
O.paleta.registrar(() => ({
  titulo: "Iconos",
  sinTermino: false,
  ultimo: true,
  max: 5,
  verTodos: () => O.vistas.ir("iconos"),
  elementos: enHerramienta() ? [] : Object.entries(O.iconos || {}).map(([n, { categoria, etiquetas }]) => ({ titulo: n, subtitulo: categoria, icono: n, claves: [].concat(etiquetas).join(" "), alElegir: () => copiarDePaleta(`<span data-icono="${n}"></span>`, n) }))
}));
O.paleta.registrar(() => ({
  titulo: "Tokens",
  sinTermino: false,
  ultimo: true,
  max: 5,
  elementos: enHerramienta() ? [] : (window.CATALOGO_TOKENS || []).map(([n, color]) => ({ titulo: n, iconoHtml: color ? `<span class="cat-muestra-color" style="background: var(${n})"></span>` : O.icono("copiar", { tamano: 16 }), alElegir: () => copiarDePaleta(`var(${n})`, `var(${n})`) }))
}));
// En una pantalla de ejemplo, los pedidos por atender salen sin escribir nada
const pedidosEnPaleta = () =>
  [...D.pedidos].sort(porUrgencia).map((p) => ({ titulo: `${p.id} · ${p.cliente}`, subtitulo: `${p.estadoTexto} · ${p.producto}`, icono: "documento", alElegir: () => abrirPedido(p, doc.activeElement === doc.body ? $("#contenido") : doc.activeElement) }));
O.paleta.registrar((termino) => ({ titulo: enHerramienta() && !termino ? "Por atender" : "Pedidos", sinTermino: enHerramienta(), primero: enHerramienta(), max: termino ? undefined : 5, elementos: pedidosEnPaleta() }));
O.paleta.registrar({
  titulo: "Hacer",
  elementos: [
    ...MARCAS.map((m) => ({ titulo: `Ver con la marca ${m.nombre}`, icono: "etiqueta", encima: true, alElegir: () => cambiarMarca(m) }))
  ]
});
