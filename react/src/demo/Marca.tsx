/*
 * La marca de la muestra. Para tu herramienta cambia estos dibujos por los de tu logo y pásalos a
 * <Armazon marca>. El color lo da `--marca`, en estilos/tokens.css.
 */
import { useTema } from '../obsidiana';

const CARPETA = `${import.meta.env.BASE_URL}marcas/subproceso/`;

export function MarcaCompleta() {
  const fondo = useTema();
  return (
    <img src={`${CARPETA}subproceso-nombre-para-fondo-${fondo}.svg`} alt="Subproceso" width={126} height={19} />
  );
}

/** Con la barra plegada. */
export function Simbolo() {
  return <img src={`${CARPETA}subproceso-icono.svg`} alt="" width={30} height={30} className="rounded-elemento" />;
}
