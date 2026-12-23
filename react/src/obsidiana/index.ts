/*
 * Obsidiana en React: todo lo que exporta el kit.
 *
 *   import { Armazon, Boton, IconoBuscar, TablaDatos } from './obsidiana';
 *
 * Los estilos van aparte y una sola vez, en el punto de entrada: `import './estilos/base.css'`.
 * El orden de aquí es el de las páginas del catálogo.
 */

/* Armazón */
export { Armazon, type PropsArmazon } from './armazon/Armazon';
export { BarraLateral, type PropsBarraLateral } from './armazon/BarraLateral';
export { BarraSuperior, type PropsBarraSuperior } from './armazon/BarraSuperior';
export {
  type AccionesArmazon,
  ContextoArmazon,
  Enlace,
  rutaCoincide,
  useArmazon,
} from './armazon/contexto';
export { Campana, dejarEnCampana, type PorAtender } from './armazon/Campana';
export { InterruptorTema } from './armazon/InterruptorTema';
export { PaletaComandos, type PropsPaletaComandos, Resaltado } from './armazon/PaletaComandos';
export {
  coincidencia,
  type ElementoIndexado,
  filtrarPaleta,
  type Hallazgo,
  indexarPaleta,
  type ResultadoPaleta,
  type TramoHallado,
  useAccionesPaleta,
  useAccionesPantalla,
} from './armazon/registro';
export type {
  AccionPie,
  ContadorNav,
  DestinoNavegacion,
  ElementoPaleta,
  EstadoPie,
  FuentePaleta,
  GrupoNavegacion,
  MarcaArmazon,
  PersonaArmazon,
} from './armazon/tipos';

/* Botones y teclas */
export {
  Acciones,
  Boton,
  BotonCopiar,
  BotonIcono,
  type EstadoAccion,
  GrupoBotones,
  type PropsBoton,
  type PropsBotonIcono,
  useAccion,
  variantesBoton,
  variantesBotonIcono,
} from './ui/boton';
export { Tecla, Teclas } from './ui/tecla';

/* Campos */
export {
  Campo,
  Control,
  Etiqueta,
  Formulario,
  GrupoControles,
  type PropsCampo,
  type PropsControl,
  revisar,
  useMotivo,
} from './ui/campo';
export {
  AreaTexto,
  Entrada,
  EntradaNumero,
  interpretarNumero,
  type PropsEntrada,
  type PropsEntradaNumero,
} from './ui/entrada';
export { Numero, type PropsNumero } from './ui/numero';
export { Pin, type PropsPin } from './ui/pin';
export { Etiquetas, type PropsEtiquetas } from './ui/etiquetas';
export { formatearPeso, type PropsZonaArchivo, ZonaArchivo } from './ui/zona-archivo';

/* Elegir */
export {
  Casilla,
  Eleccion,
  Interruptor,
  type PropsCasilla,
  type PropsEleccion,
  type PropsInterruptor,
  Radio,
} from './ui/casilla';
export { GrupoRadio, type OpcionRadio, type PropsGrupoRadio } from './ui/grupo-radio';
export { type OpcionSegmentado, type PropsSegmentado, Segmentado } from './ui/segmentado';
export {
  type OpcionSelector,
  type PropsSelector,
  Selector,
  SelectorContenido,
  SelectorDisparador,
  SelectorEtiqueta,
  SelectorGrupo,
  SelectorOpcion,
  SelectorRaiz,
  SelectorSeparador,
  SelectorValor,
} from './ui/selector';
export {
  Combobox,
  ComboboxVarios,
  filtroLiteral,
  type OpcionCombobox,
  type PropsCombobox,
  type PropsComboboxVarios,
} from './ui/combobox';
export { Deslizador, type PropsDeslizador } from './ui/deslizador';

/* Fechas */
export {
  Calendario,
  CampoFecha,
  CampoPeriodo,
  interpretarFecha,
  type PropsCampoFecha,
  type PropsCampoPeriodo,
} from './ui/campo-fecha';

/* Menús y flotantes */
export {
  Menu,
  MenuCasilla,
  MenuContenido,
  MenuContextual,
  MenuContextualContenido,
  MenuContextualZona,
  MenuDisparador,
  MenuElemento,
  MenuEtiqueta,
  MenuGrupo,
  MenuGrupoRadio,
  MenuRadio,
  MenuSeparador,
  MenuSub,
  MenuSubContenido,
  MenuSubDisparador,
  type PropsMenuContextual,
  type PropsMenuElemento,
} from './ui/menu';
export { type PropsPista, Pista, ProveedorPistas } from './ui/pista';
export {
  Emergente,
  EmergenteAncla,
  EmergenteCerrar,
  EmergenteContenido,
  EmergenteDisparador,
  EmergentePie,
  EmergenteTexto,
  EmergenteTitulo,
  type PropsEmergenteContenido,
} from './ui/emergente';
export { type PropsTarjetaEmergente, TarjetaEmergente } from './ui/tarjeta-emergente';

/* Ventanas */
export { type DatoResumen, type PestanaVentana, type PropsVentana, Ventana } from './ui/ventana';
export {
  Dialogo,
  DialogoCerrar,
  DialogoContenido,
  DialogoCuerpo,
  DialogoDisparador,
  DialogoEncabezado,
  DialogoPie,
  type PropsDialogoContenido,
  type PropsDialogoEncabezado,
  type PropsDialogoPie,
} from './ui/dialogo';
export { DialogoAlerta, type PropsDialogoAlerta } from './ui/dialogo-alerta';
export {
  Cajon,
  CajonCerrar,
  CajonContenido,
  CajonDisparador,
  type PropsCajonContenido,
} from './ui/cajon';

/* Avisos, procesos y espera */
export {
  aviso,
  Banner,
  esDeAvisos,
  type IdAviso,
  type OpcionesAviso,
  type PropsBanner,
  type TonoAviso,
} from './ui/avisos';
export {
  type EstadoPaso,
  PasoRegistro,
  proceso,
  type PropsPasoRegistro,
  Registro,
} from './componentes/Proceso';
export {
  Anillo,
  Cursor,
  Esqueleto,
  Esqueletos,
  Indicador,
  Progreso,
  type PropsAnillo,
  type PropsProgreso,
  type TonoProgreso,
} from './ui/progreso';

/* Navegación */
export {
  Pestana,
  PestanaContenido,
  Pestanas,
  PestanasLista,
  type PropsPestanas,
} from './ui/pestanas';
export { Acordeon, type ElementoAcordeon, type PropsAcordeon } from './ui/acordeon';
export {
  type Hito,
  LineaTiempo,
  Miga,
  type Paso,
  Pasos,
  type SeccionPagina,
  Secciones,
  type TramoMiga,
} from './componentes/Navegacion';
export { Paginacion, paginasVisibles, type PropsPaginacion } from './componentes/Paginacion';

/* Estados y marcas */
export {
  type AparienciaEstado,
  definirEstados,
  ESTADOS,
  Estado,
  type EstadoSistema,
  Glifo,
  PildoraEstado,
  type PropsEstado,
  type TonoEstado,
  type TonoGlifo,
} from './componentes/Estado';
export {
  Avatar,
  Avatares,
  Contador,
  Ficha,
  Fichas,
  inicialesDe,
  Insignia,
  type PropsAvatar,
  type PropsFicha,
  type PropsInsignia,
  type Tono,
} from './ui/insignia';
export { type DibujoVacio, EstadoVacio, type PropsEstadoVacio } from './componentes/EstadoVacio';

/* Tarjetas y listas */
export {
  CuerpoTarjeta,
  EncabezadoTarjeta,
  IconoTarjeta,
  PartesTarjeta,
  PieTarjeta,
  type PropsEncabezadoTarjeta,
  type PropsTarjeta,
  type PropsTarjetaElegible,
  SubtituloTarjeta,
  Tarjeta,
  TarjetaElegible,
  TituloTarjeta,
} from './componentes/Tarjeta';
export {
  type DatoDescripcion,
  Descripcion,
  ElementoLista,
  Lista,
  type PropsElementoLista,
} from './componentes/Lista';
export { AreaDesplazable, type PropsAreaDesplazable, Separador } from './ui/varios';
export { BloqueCodigo, CodigoLinea, type PropsBloqueCodigo } from './ui/codigo';

/* Tablas */
export {
  type AlineacionColumna,
  type ColumnaTabla,
  type ControlTabla,
  type EdicionTabla,
  type OrdenTabla,
  type PropsTablaDatos,
  type SeleccionTabla,
  TablaDatos,
  type TamanoPagina,
} from './componentes/TablaDatos';
export { type OpcionCelda, usePorSubir, type ValorEditado } from './componentes/TablaEdicion';
export {
  type AlcanceSeleccionarTodo,
  aplicarSeleccionarTodo,
  BarraFiltros,
  BotonFiltros,
  type CategoriaFiltro,
  FichaFiltro,
  FichasFiltros,
  type FiltrosTabla,
  type OpcionFiltro,
  type PropsBarraFiltros,
  type PropsBotonFiltros,
  type PropsFichasFiltros,
  type SeleccionFiltros,
} from './componentes/BarraFiltros';
export { Lote, type PropsLote, type SumaLote } from './componentes/Lote';

/* Cifras y gráficas */
export {
  Cifra,
  Delta,
  GrupoCifras,
  NumeroVivo,
  type PropsCifra,
  type PropsDelta,
  type PropsNumeroVivo,
} from './componentes/Cifra';
export { type ElementoTira, type PropsTiraCifras, TiraCifras } from './componentes/TiraCifras';
export {
  type ElementoLeyenda,
  Grafica,
  Leyenda,
  type PropsGrafica,
  type PropsVerTabla,
  type TipoGrafica,
  VerTabla,
} from './componentes/Grafica';

/* Tablero, cronograma, árbol y divisor */
export {
  type AccionFicha,
  type ColumnaTablero,
  FichaTablero,
  type MovimientoTablero,
  type PropsFichaTablero,
  type PropsTablero,
  Tablero,
} from './componentes/Tablero';
export {
  type CambioCronograma,
  Cronograma,
  type PropsCronograma,
  type TareaCronograma,
} from './componentes/Cronograma';
export {
  Arbol,
  Division,
  type NodoArbol,
  type PropsArbol,
  type PropsDivision,
} from './componentes/Arbol';

/* Asistente */
export {
  type CambioPropuesto,
  Cita,
  type CitaTocada,
  type EstadoPropuesta,
  Fuente,
  Fuentes,
  Hilo,
  Permiso,
  Propuesta,
  type PropsCita,
  type PropsFuente,
  type PropsHilo,
  type PropsPermiso,
  type PropsPropuesta,
  type PropsRedactor,
  type PropsTrabajo,
  type PropsTurno,
  type PropuestaTocada,
  Redactor,
  type RespuestaPermiso,
  Trabajo,
  Turno,
} from './componentes/Asistente';

/* Página y movimiento */
export {
  EncabezadoPagina,
  Pagina,
  Pila,
  type PropsEncabezadoPagina,
  type PropsPagina,
  Rejilla,
} from './componentes/Pagina';
export { ProveedorMovimiento } from './componentes/ProveedorMovimiento';
export { TransicionVista } from './componentes/TransicionVista';

/* Iconos */
export * from './iconos';
export { FORMAS_GLIFO, type FormaGlifo, GlifoEstado } from './iconos/glifos';
export {
  Ilustracion,
  ILUSTRACIONES,
  type NombreIlustracion,
  type PropsIlustracion,
} from './iconos/ilustraciones';

/* Motor: la luz, el tema y lo que se mueve fuera de React */
export {
  type AccionProceso,
  type ColorSerie,
  type DatosAnillo,
  type DatosCalor,
  type DatosCronograma,
  type DatosEjes,
  type DatosMeta,
  type DatoTocado,
  type FilaCronograma,
  type ManejadorProceso,
  type Mientras,
  type Motor,
  motor,
  type OpcionesProceso,
  type Origen,
  type Salida,
  type SerieGrafica,
  type TextoAsistente,
  type TonoTarea,
  type TrozoAsistente,
} from './motor';

/* Utilidades */
export { CLAVES_PREFERENCIA, guardarPreferencia, leerPreferencia } from './lib/almacen';
export { type Atajo, focoEnCampo, useAtajo } from './lib/atajos';
export { cn } from './lib/cn';
export { useControlado, useRefs, useUltimo } from './lib/controlado';
export {
  DIAS_SEMANA,
  diasEntre,
  diaSemana,
  diaVista,
  finMes,
  hoyISO,
  inicioMes,
  MESES,
  type Periodo,
  periodosListos,
  sumarDias,
  sumarMeses,
} from './lib/fechas';
export {
  aFecha,
  diaISO,
  fechaCorta,
  fechaRelativa,
  formatearCantidad,
  formatearDecimal,
  formatearFecha,
  formatearMoneda,
  formatearNumero,
  formatearPorcentaje,
  horaCorta,
  LOCALE,
  plural,
  VACIO,
} from './lib/formato';
export { useIndicador } from './lib/indicador';
export {
  CURVA,
  CURVA_MEDIA,
  CURVA_SUAVE,
  DESPLAZAMIENTO,
  DURACION,
  ESCALA,
  ESCALONADO,
  ESCALONADO_PASOS,
  fijarMovimientoReducido,
  RESORTE_INDICADOR,
  retrasoEscalonado,
  TRANSICION_BLOQUE,
  TRANSICION_MENU,
  TRANSICION_SALIDA,
  TRANSICION_VENTANA,
  TRANSICION_VISTA,
  TRANSICION_VISTA_SALIDA,
  useMovimientoReducido,
  usePrimeraAparicion,
  useVistaConocida,
} from './lib/movimiento';
export { deslizar, type LoCreado, nacer, type OrigenCapa, volver } from './lib/nacer';
export { PANTALLA_ANGOSTA, PANTALLA_CELULAR, useMedia } from './lib/pantalla';
export { usePresencia } from './lib/presencia';
export { atajoLocal, esMac, teclaLocal } from './lib/teclas';
export { alCambiarTema, alternarTema, fijarTema, type Tema, useTema } from './lib/tema';
export { useFiltradas } from './lib/filtradas';
export { coincideBusqueda, coincideBusquedaEnCampos, crearBuscador, normalizarTexto } from './lib/texto';
