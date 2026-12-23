/**
 * Texto: normalización para búsqueda.
 *
 * Ignora mayúsculas y tildes y busca el texto literal, incluidos puntos, comas y paréntesis;
 * `%` y `_` son caracteres normales (no comodines); un término vacío no filtra. Es la misma
 * regla en las listas, los filtros, el combobox y la paleta de comandos.
 */

/**
 * Normaliza un texto para búsqueda y comparación: minúsculas, sin tildes ni diacríticos
 * (descomposición NFD y eliminación de marcas combinantes) y sin espacios en los extremos.
 * `null` y `undefined` se tratan como cadena vacía.
 */
export function normalizarTexto(s: string | null | undefined): string {
  if (s == null) return '';
  return String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

/**
 * ¿`valor` contiene `termino`? Sin distinguir mayúsculas ni tildes, como subcadena literal.
 * Un término vacío (o solo espacios) no filtra: devuelve `true`. Un valor nulo con un término
 * no vacío devuelve `false`.
 */
export function coincideBusqueda(
  valor: string | number | null | undefined,
  termino: string | null | undefined,
): boolean {
  const t = normalizarTexto(termino);
  if (!t) return true;
  if (valor == null) return false;
  return normalizarTexto(String(valor)).includes(t);
}

/**
 * ¿Alguno de los `valores` contiene `termino`? (O entre campos: una búsqueda sobre varias
 * columnas.) Un término vacío no filtra.
 */
export function coincideBusquedaEnCampos(
  valores: ReadonlyArray<string | number | null | undefined>,
  termino: string | null | undefined,
): boolean {
  const t = normalizarTexto(termino);
  if (!t) return true;
  return valores.some((v) => v != null && normalizarTexto(String(v)).includes(t));
}

/**
 * Un buscador para una lista larga. Lo que dice cada fila se normaliza una sola vez y se guarda con ella:
 * cada tecla cuesta casi lo mismo con cuarenta filas que con cinco mil. Va fuera del componente.
 *
 *   const busca = crearBuscador((p: Pedido) => [p.id, p.cliente, p.ciudad]);
 *
 *   const texto = useDeferredValue(busqueda);   // escribir no espera a la tabla
 *   const visibles = useMemo(() => pedidos.filter(busca(texto)), [pedidos, texto]);
 */
export function crearBuscador<T extends object>(
  textos: (fila: T) => readonly (string | number | null | undefined)[],
): (termino: string) => (fila: T) => boolean {
  const dichos = new WeakMap<T, string>();
  const loQueDice = (fila: T): string => {
    const guardado = dichos.get(fila);
    if (guardado !== undefined) return guardado;
    const dicho = normalizarTexto(textos(fila).join(' '));
    dichos.set(fila, dicho);
    return dicho;
  };
  return (termino) => {
    const buscado = normalizarTexto(termino);
    return (fila) => !buscado || loQueDice(fila).includes(buscado);
  };
}
