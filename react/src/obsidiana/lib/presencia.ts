import { useEffect, useState } from 'react';
import { motor } from '../motor';

/**
 * Deja algo pintado mientras sale. Devuelve en qué va, o null cuando ya no hay nada que pintar.
 *
 *   const estado = usePresencia(cuantas > 0);
 *   return estado && <div className="ob-lote" data-estado={estado}>…</div>;
 */
export function usePresencia(presente: boolean): 'abierto' | 'cerrando' | null {
  const [montada, setMontada] = useState(presente);
  if (presente && !montada) setMontada(true);
  useEffect(() => {
    if (presente || !montada) return;
    const espera = motor.movimiento.reducido() ? 0 : motor.movimiento.tiempo('--t-salida', 140);
    const reloj = setTimeout(() => setMontada(false), espera);
    return () => clearTimeout(reloj);
  }, [presente, montada]);
  if (presente) return 'abierto';
  return montada ? 'cerrando' : null;
}
