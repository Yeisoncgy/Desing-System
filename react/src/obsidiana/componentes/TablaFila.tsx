import { memo, type ReactNode, type RefObject } from 'react';
import { fechaCorta, formatearNumero, VACIO } from '../lib/formato';
import { Casilla } from '../ui/casilla';
import type { AlineacionColumna, ColumnaTabla } from './TablaDatos';
import { EditorCelda, type MarcaCelda, type SalidaCelda, type ValorEditado } from './TablaEdicion';

/*
 * Una fila de <TablaDatos>. No se usa suelta.
 *
 * Solo se vuelve a pintar si algo suyo cambió: elegir una entre doscientas pinta una. Por eso recibe
 * valores sueltos y no la tabla entera, y lo que hace falta al editar llega en un ref que no cambia.
 */

/** Una celda, por su fila y su columna. */
export interface Sitio {
  fila: string;
  columna: string;
}

export const estaVacio = (v: unknown): boolean =>
  v === null ||
  v === undefined ||
  v === false ||
  (typeof v === 'number' && Number.isNaN(v)) ||
  (typeof v === 'string' && (v.trim() === '' || v === VACIO));

/** Un dato suelto, escrito. */
export const escribir = (v: unknown): string => {
  if (estaVacio(v)) return '';
  if (typeof v === 'number') return formatearNumero(v);
  return v instanceof Date ? fechaCorta(v) : String(v);
};

export const alineacionDe = <T,>(c: ColumnaTabla<T>): AlineacionColumna | undefined =>
  c.alineacion ?? (c.tipo === 'numero' ? 'derecha' : undefined);

export interface AccionesFila {
  haySiguiente: (sitio: Sitio, atras: boolean) => boolean;
  guardar: (sitio: Sitio, valor: ValorEditado, dice: ReactNode) => void;
  salir: (sitio: Sitio, hacia: SalidaCelda) => void;
}

export interface PropsFila<T> {
  fila: T;
  id: string;
  /** Su id en el documento, para citarla. */
  ancla: string | undefined;
  /** Su puesto entre todas, para quien no las ve. */
  puesto: number;
  columnas: readonly ColumnaTabla<T>[];
  editable: boolean;
  primeraFija: boolean;
  abrible: boolean;
  /** Sin decirlo, la tabla no lleva casillas. */
  elegida: boolean | undefined;
  /** Está abierta al lado. */
  seleccionada: boolean;
  /** Es la última que se abrió: su referencia lleva el guion. */
  ultima: boolean;
  /** Se ve, pero no cuenta en los totales. */
  sinSuma: boolean;
  /** Es a la que llega Tab. */
  conTab: boolean;
  /** Su celda que se está escribiendo, y con qué letra se empezó. */
  edicion: { columna: string; letra?: string } | null;
  /** La columna de la que cuelga una lista abierta. */
  enLista: string | null;
  /** En qué va lo que se escribió en sus celdas, por columna. */
  marcas: ReadonlyMap<string, MarcaCelda> | undefined;
  acciones: RefObject<AccionesFila>;
}

function FilaSuelta<T>({
  fila,
  id,
  ancla,
  puesto,
  columnas,
  editable,
  primeraFija,
  abrible,
  elegida,
  seleccionada,
  ultima,
  sinSuma,
  conTab,
  edicion,
  enLista,
  marcas,
  acciones,
}: PropsFila<T>) {
  const celda = (c: ColumnaTabla<T>, i: number) => {
    const sitio = { fila: id, columna: c.id };
    const seEdita = editable ? c.editable : undefined;
    const editando = edicion?.columna === c.id;
    const marca = marcas?.get(c.id);
    const [pista, secundario] = marca?.pista ?? [];
    const codigo = c.codigo || c.tipo === 'codigo';
    const texto = escribir(c.valor(fila));
    const dicho = marca?.dice ?? (c.celda ? c.celda(fila) : codigo ? String(c.valor(fila) ?? '') : texto);
    const contenido = estaVacio(dicho) ? <span className="ob-vacio-valor">{VACIO}</span> : dicho;
    const fija = primeraFija && i === 0;
    const lleva = (si: boolean) => (si ? '' : undefined);
    return (
      <td
        key={c.id}
        data-columna={c.id}
        data-fija={lleva(fija)}
        data-alineacion={alineacionDe(c)}
        data-codigo={lleva(codigo)}
        data-tono={c.tono === 'principal' ? undefined : c.tono}
        data-editable={seEdita}
        data-editando={editando ? '' : enLista === c.id ? 'lista' : undefined}
        data-ob-escape={lleva(editando)}
        data-subiendo={lleva(marca?.va === 'subiendo')}
        data-guardada={lleva(marca?.va === 'guardada')}
        data-por-subir={lleva(marca?.va === 'por-subir')}
        data-fallo={lleva(marca?.va === 'fallo')}
        data-ob-pista={pista}
        data-pista-secundario={secundario}
        aria-invalid={marca?.va === 'fallo' || undefined}
        tabIndex={seEdita ? -1 : undefined}
      >
        {editando ? (
          <EditorCelda
            nombre={c.encabezado}
            inicial={marca?.valor === undefined ? texto : escribir(marca.valor)}
            letra={edicion?.letra}
            numerico={seEdita === 'numero'}
            haySiguiente={(atras) => acciones.current.haySiguiente(sitio, atras)}
            onGuardar={(valor) => acciones.current.guardar(sitio, valor, escribir(valor))}
            onSalir={(hacia) => acciones.current.salir(sitio, hacia)}
          />
        ) : fija ? (
          <div className="ob-tabla__celda-fija">{contenido}</div>
        ) : (
          contenido
        )}
      </td>
    );
  };
  return (
    <tr
      id={ancla}
      data-fila=""
      data-id={id}
      data-abrible={abrible ? '' : undefined}
      data-seleccionada={seleccionada ? '' : undefined}
      data-ultima={ultima ? '' : undefined}
      data-no-suma={sinSuma ? '' : undefined}
      aria-selected={elegida ?? (seleccionada || undefined)}
      aria-rowindex={puesto}
      tabIndex={conTab ? 0 : -1}
    >
      {elegida === undefined ? null : (
        <td data-elegir="">
          {/* El clic lo atiende la tabla: así vale la celda entera, el tramo con Mayús y arrastrar */}
          <Casilla tabIndex={-1} aria-label="Elegir fila" checked={elegida} />
        </td>
      )}
      {columnas.map(celda)}
    </tr>
  );
}

export const Fila = memo(FilaSuelta) as typeof FilaSuelta;
