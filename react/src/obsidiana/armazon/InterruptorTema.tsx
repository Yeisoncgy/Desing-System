import { IconoLuna, IconoSol } from '../iconos';
import { cn } from '../lib/cn';
import { useIndicador } from '../lib/indicador';
import { fijarTema, type Tema, useTema } from '../lib/tema';
import { Pista } from '../ui/pista';

/*
 * Conmutador de tema. El pulgar se desliza al elegido, su icono hace un gesto y la luz barre la
 * pantalla en diagonal. La barra superior ya lo trae; suelto sirve en unos ajustes.
 *
 *   <InterruptorTema />
 */
const OPCIONES: readonly { valor: Tema; nombre: string; Icono: typeof IconoSol }[] = [
  { valor: 'claro', nombre: 'Tema claro', Icono: IconoSol },
  { valor: 'oscuro', nombre: 'Tema oscuro', Icono: IconoLuna },
];

/** Lo que dura el gesto del icono, en milisegundos. */
const GESTO = 540;

export function InterruptorTema({ className }: { className?: string }) {
  const tema = useTema();
  const { caja, pieza } = useIndicador<HTMLDivElement>('[aria-pressed="true"]', tema);
  return (
    <div
      ref={caja}
      className={cn('ob-tema', className)}
      role="group"
      aria-label="Tema"
      data-ob-listo=""
    >
      <span ref={pieza} className="ob-tema__pulgar" aria-hidden />
      {OPCIONES.map(({ valor, nombre, Icono }) => (
        <Pista key={valor} contenido={nombre} lado="bottom">
          <button
            type="button"
            className="ob-tema__opcion"
            data-tema={valor}
            aria-label={nombre}
            aria-pressed={tema === valor}
            onClick={(e) => {
              if (tema === valor) return;
              const boton = e.currentTarget;
              boton.setAttribute('data-gesto', '');
              setTimeout(() => boton.removeAttribute('data-gesto'), GESTO);
              fijarTema(valor, boton.closest<HTMLElement>('.ob-tema'));
            }}
          >
            <Icono tamano={14} />
          </button>
        </Pista>
      ))}
    </div>
  );
}
