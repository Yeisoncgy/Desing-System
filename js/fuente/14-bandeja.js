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
