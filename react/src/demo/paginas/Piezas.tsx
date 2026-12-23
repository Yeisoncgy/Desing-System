import { memo, startTransition, useEffect, useState } from 'react';
import {
  Boton,
  EncabezadoPagina,
  fijarMovimientoReducido,
  IconoRayo,
  Pagina,
  Secciones,
  useMovimientoReducido,
} from '../../obsidiana';
import { Asistente } from '../piezas/Asistente';
import { Avisos } from '../piezas/Avisos';
import { Botones } from '../piezas/Botones';
import { Campos } from '../piezas/Campos';
import { Datos } from '../piezas/Datos';
import { Elegir } from '../piezas/Elegir';
import { Estados } from '../piezas/Estados';
import { Fechas } from '../piezas/Fechas';
import { Menus } from '../piezas/Menus';
import { Navegacion } from '../piezas/Navegacion';
import { Tablas } from '../piezas/Tablas';
import { Tarjetas } from '../piezas/Tarjetas';
import { Ventanas } from '../piezas/Ventanas';

/*
 * Lo que trae el kit, en las mismas familias del catálogo. Cada muestra hace algo de verdad con los
 * pedidos de diciembre y enseña su código, que sale del mismo archivo. Las reglas de cuándo va cada
 * pieza están en GUIA.md.
 */
const FAMILIAS = [
  {
    id: 'botones',
    etiqueta: 'Botones',
    dice: 'Una tecla: sobresale, y al pulsarla se hunde un píxel. Una sola principal por pantalla',
    trae: 'Boton BotonIcono BotonCopiar GrupoBotones Acciones Tecla Teclas useAccion useAtajo',
    Muestras: Botones,
  },
  {
    id: 'campos',
    etiqueta: 'Campos',
    dice: 'Un hueco en la superficie: ahí se escribe. Al enfocarlo, el borde entero toma el acento',
    trae: 'Formulario Campo Entrada EntradaNumero Numero AreaTexto Deslizador Etiquetas Pin ZonaArchivo',
    Muestras: Campos,
  },
  {
    id: 'elegir',
    etiqueta: 'Elegir',
    dice: 'Desde dos opciones hasta doscientas. La pieza depende de cuántas son y de si se ven todas',
    trae: 'Segmentado GrupoRadio Casilla Interruptor Control Selector Combobox ComboboxVarios',
    Muestras: Elegir,
  },
  {
    id: 'fechas',
    etiqueta: 'Fechas',
    dice: 'Se escriben o se eligen. Lunes primero, y hoy siempre lleva el cursor debajo',
    trae: 'CampoFecha CampoPeriodo Calendario',
    Muestras: Fechas,
  },
  {
    id: 'menus',
    etiqueta: 'Menús',
    dice: 'Nacen del punto que los llamó y vuelven ahí. Nunca se salen de la pantalla',
    trae: 'Menu MenuContextual Emergente TarjetaEmergente Pista',
    Muestras: Menus,
  },
  {
    id: 'ventanas',
    etiqueta: 'Ventanas',
    dice: 'Crecen desde lo que las abrió y al cerrar vuelven ahí, o se vuelven lo que crearon',
    trae: 'Ventana Dialogo DialogoAlerta Cajon nacer volver deslizar',
    Muestras: Ventanas,
  },
  {
    id: 'avisos',
    etiqueta: 'Avisos',
    dice: 'Lo que ya pasó, un aviso. Lo que está pasando, un proceso. Lo que falta atender, en la página',
    trae: 'aviso proceso Campana dejarEnCampana Banner Registro Progreso Anillo Esqueleto Indicador Cursor',
    Muestras: Avisos,
  },
  {
    id: 'navegacion',
    etiqueta: 'Navegación',
    dice: 'El guion bajo dice siempre dónde estás: en el menú, en las pestañas y en los pasos',
    trae: 'Armazon PaletaComandos Miga Pestanas Paginacion Pasos Acordeon LineaTiempo Secciones TransicionVista',
    Muestras: Navegacion,
  },
  {
    id: 'estados',
    etiqueta: 'Estados',
    dice: 'Cada estado tiene su forma, su color y su palabra. En blanco y negro también se entiende',
    trae: 'Estado definirEstados Glifo Ficha Insignia Contador Avatar Avatares EstadoVacio',
    Muestras: Estados,
  },
  {
    id: 'tarjetas',
    etiqueta: 'Tarjetas',
    dice: 'Una tarjeta es un objeto: se abre, se elige o se lee sola. Lo demás se separa con espacio',
    trae: 'Tarjeta TarjetaElegible PartesTarjeta Lista Descripcion Pagina Pila Rejilla Separador AreaDesplazable',
    Muestras: Tarjetas,
  },
  {
    id: 'tablas',
    etiqueta: 'Tablas',
    dice: 'Se ordena, se filtra, se elige y se edita ahí mismo. Todo también con el teclado',
    trae: 'TablaDatos BarraFiltros BotonFiltros FichasFiltros Lote useFiltradas usePorSubir crearBuscador',
    Muestras: Tablas,
  },
  {
    id: 'datos',
    etiqueta: 'Datos',
    dice: 'Una sola cifra manda. Los números se comparan y un color quiere decir siempre lo mismo',
    trae: 'Cifra GrupoCifras Delta TiraCifras NumeroVivo Grafica Leyenda VerTabla Tablero Cronograma Arbol Division BloqueCodigo',
    Muestras: Datos,
  },
  {
    id: 'asistente',
    etiqueta: 'Asistente',
    dice: 'Lo que propone una IA va hundido: todavía no es verdad. Al aprobarlo, sube',
    trae: 'Hilo Turno Trabajo Fuentes Fuente Cita Permiso Propuesta Redactor',
    Muestras: Asistente,
  },
];
const CUANTAS = FAMILIAS.reduce((suma, f) => suma + f.trae.split(' ').length, 0);

/** Lo que se ve al abrir sale de una; lo de más abajo llega detrás, de a una familia, sin frenar la entrada. */
function useDeAPoco(total: number, primeras: number): number {
  const [van, setVan] = useState(primeras);
  useEffect(() => {
    if (van >= total) return;
    const reloj = setTimeout(() => startTransition(() => setVan(van + 1)));
    return () => clearTimeout(reloj);
  }, [van, total]);
  return van;
}

export function Piezas() {
  const quieto = useMovimientoReducido();
  const van = useDeAPoco(FAMILIAS.length, 2);
  return (
    <Pagina className="@container">
      <EncabezadoPagina
        titulo="Piezas"
        contexto={`${CUANTAS} en ${FAMILIAS.length} familias. Cada muestra funciona y enseña su código`}
        acciones={
          <Boton
            variante="fantasma"
            className="-mr-3.5"
            onClick={() => fijarMovimientoReducido(!quieto)}
          >
            <IconoRayo />
            {quieto ? 'Ver las animaciones' : 'Reducir movimiento'}
          </Boton>
        }
      />
      <Secciones secciones={FAMILIAS} etiqueta="Familias de piezas" />
      {FAMILIAS.map((f, i) => (
        <Familia key={f.id} {...f} puesta={i < van} />
      ))}
    </Pagina>
  );
}

/** Con memo: cuando llega la siguiente, las que ya están no se vuelven a pintar. */
const Familia = memo(function Familia({
  id,
  etiqueta,
  dice,
  trae,
  Muestras,
  puesta,
}: (typeof FAMILIAS)[number] & { puesta: boolean }) {
  return (
    <section id={id} aria-label={etiqueta} className="pt-7 outline-none">
      <header className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className="ob-t-titulo-ventana">{etiqueta}</h2>
        <p className="text-texto-2">{dice}</p>
        <p className="ob-codigo flex basis-full flex-wrap gap-x-4 text-texto-3">
          {trae.split(' ').map((pieza) => (
            <span key={pieza}>{pieza}</span>
          ))}
        </p>
      </header>
      <div className="grid grid-flow-dense gap-4 @4xl:grid-cols-12">
        {puesta ? <Muestras /> : null}
      </div>
    </section>
  );
});
