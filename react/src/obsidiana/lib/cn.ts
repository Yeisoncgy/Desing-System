import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/*
 * `cn`: une clases y resuelve los choques entre utilidades de Tailwind conociendo los tokens del
 * sistema. Sin esta lista, tailwind-merge toma `text-etiqueta` (un tamaño) por un color y descarta
 * uno de los dos. Las clases ob-* no las toca.
 */
const unir = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'portada', 'titulo', 'titulo-ventana', 'titulo-tarjeta', 'cifra', 'cifra-2', 'cuerpo',
        'etiqueta', 'columna', 'codigo', 'paleta', 'mini', 'micro',
      ],
      'font-weight': ['medio', 'fuerte'],
      radius: ['mini', 'elemento', 'control', 'interno', 'tarjeta', 'ventana', 'hoja', 'pildora'],
      shadow: ['tarjeta', 'hoja', 'flotante', 'ventana', 'tecla', 'hundido'],
      ease: ['salida', 'media', 'suave', 'resorte', 'morfo'],
      spacing: [
        'control', 'control-compacto', 'control-grande', 'fila', 'encabezado-tabla', 'superior',
        'pagina',
      ],
    },
  },
});

export function cn(...entradas: ClassValue[]) {
  return unir(clsx(entradas));
}
