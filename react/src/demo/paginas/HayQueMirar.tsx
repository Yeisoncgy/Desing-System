import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  aviso,
  Boton,
  cn,
  diasEntre,
  EncabezadoTarjeta,
  Estado,
  Glifo,
  Lista,
  motor,
  NumeroVivo,
  Tarjeta,
  useUltimo,
  useVistaConocida,
} from '../../obsidiana';
import { aparte } from '../aparte';
import type { Cosa } from '../cuentas';
import { HOY } from '../datos';

/*
 * «Hay que mirar»: lo que pide hacer algo, de lo más atrasado a lo que viene, cada cosa con su acción.
 *
 * Resolver una cambia los pedidos de verdad, y por eso responde toda la pantalla. La lista va un paso
 * atrás: la forma de la fila pasa a hecha, se queda un momento para que se vea, y solo entonces sale y lo
 * que queda se corre a su puesto.
 */

// Sus dibujos solo se ven cuando ya no queda nada: no bajan con la primera pantalla
const EstadoVacio = aparte(() =>
  import('../../obsidiana/componentes/EstadoVacio').then((m) => m.EstadoVacio),
);

export interface PropsHayQueMirar {
  cosas: readonly Cosa[];
  /** Cuántas se han resuelto hoy. */
  resueltos: number;
  onAbrir: (cosa: Cosa, fila: Element) => void;
  /** Hace lo suyo y devuelve cómo deshacerlo. */
  onResolver: (cosa: Cosa) => () => void;
}

export function HayQueMirar({ cosas, resueltos, onAbrir, onResolver }: PropsHayQueMirar) {
  const lista = useRef<HTMLUListElement>(null);
  const alDia = useUltimo({ cosas, resueltos });
  const [visto, setVisto] = useState({ cosas, resueltos });
  const [primeras] = useState(cosas);
  const [hechas, setHechas] = useState<ReadonlySet<string>>(new Set());
  const conocida = useVistaConocida();
  const [entrando, setEntrando] = useState(!conocida);

  /** Lo que ya no está sale, y lo demás se corre a su puesto. */
  const actualizar = async () => {
    const filas = [...(lista.current?.children ?? [])] as HTMLElement[];
    const siguen = new Set(alDia.current.cosas.map((c) => c.id));
    const salen = filas.filter((f) => f.dataset.id && !siguen.has(f.dataset.id));
    const salidas = motor.movimiento.reducido()
      ? []
      : salen.map((f) =>
          f.animate([{ opacity: 1 }, { opacity: 0, translate: '10px 0' }], {
            duration: 150,
            easing: 'ease-in',
            fill: 'forwards',
          }),
        );
    await Promise.all(salidas.map((a) => a.finished));
    const puesto = salen[0] ? filas.indexOf(salen[0]) : 0;
    motor.movimiento.deslizar(filas, () => flushSync(() => setVisto(alDia.current)));
    // Si la deshicieron mientras se iba, sigue en la lista: que se vuelva a ver
    for (const salida of salidas) salida.cancel();
    // El foco se fue con la fila: sigue en la que quedó en su sitio
    if (!salen.length || document.activeElement !== document.body) return;
    const quedan = lista.current?.querySelectorAll<HTMLElement>('.mirar__abrir') ?? [];
    quedan[Math.min(puesto, quedan.length - 1)]?.focus({ preventScroll: true });
  };
  // De a una: si piden otra mientras una fila sale, espera su turno
  const turno = useRef(Promise.resolve());
  const poner = () => {
    turno.current = turno.current.then(actualizar);
  };

  // Lo que cambia por otro lado (deshacer, guardar en la ventana) se pone de una vez; lo que se resuelve
  // aquí espera a que se vea su forma nueva
  const recien = useRef(false);
  useEffect(() => {
    if (cosas === primeras) return;
    if (recien.current) recien.current = false;
    else poner();
  }, [cosas]);

  const resolver = (cosa: Cosa) => {
    recien.current = true;
    setHechas(new Set(hechas).add(cosa.id));
    const deshacer = onResolver(cosa);
    setTimeout(poner, motor.movimiento.reducido() ? 0 : 460);
    aviso.exito(cosa.hecho, { accion: { texto: 'Deshacer', hacer: deshacer } });
  };

  const siguen = new Set(cosas.map((c) => c.id));
  return (
    <Tarjeta className="mirar" aria-label="Hay que mirar">
      <EncabezadoTarjeta titulo="Hay que mirar" meta={visto.cosas.length || null} />
      <Lista
        ref={lista}
        className={cn('mirar__lista', entrando && 'ob-escalonar')}
        data-ob-sin-luz=""
        // Una tras otra, solo la primera vez
        onAnimationEnd={(e) => {
          if (entrando && e.target === e.currentTarget.lastElementChild) setEntrando(false);
        }}
      >
        {visto.cosas.map((c) => (
          <Fila
            key={c.id}
            cosa={c}
            hecha={hechas.has(c.id) && !siguen.has(c.id)}
            llega={visto.cosas !== primeras}
            onAbrir={onAbrir}
            onResolver={resolver}
          />
        ))}
        {visto.cosas.length ? null : (
          <li className="flex flex-1">
            <EstadoVacio compacto dibujo="todo-al-dia" titulo="Nada por mirar" className="mirar__vacia ob-aparecer" />
          </li>
        )}
      </Lista>
      <p className="mirar__pie">
        <Glifo forma="lleno" />
        <span>
          <NumeroVivo valor={visto.resueltos} /> resueltos hoy
        </span>
      </p>
    </Tarjeta>
  );
}

const plazo = (dias: number) => {
  if (dias === 0) return 'hoy';
  if (dias === 1) return 'mañana';
  if (dias === -1) return 'ayer';
  return dias < 0 ? `hace ${-dias} días` : `en ${dias} días`;
};

function Fila({
  cosa,
  hecha,
  llega,
  onAbrir,
  onResolver,
}: {
  cosa: Cosa;
  hecha: boolean;
  /** La lista ya se estaba viendo: esta aparece sola y no con las demás. */
  llega: boolean;
  onAbrir: (cosa: Cosa, fila: Element) => void;
  onResolver: (cosa: Cosa) => void;
}) {
  const [aparece] = useState(llega); // solo cuenta al llegar
  const fila = useRef<HTMLLIElement>(null);
  const dias = diasEntre(HOY, cosa.dia);
  return (
    <li
      ref={fila}
      className={cn('ob-lista__elemento mirar__fila', aparece && 'ob-aparecer')}
      data-id={cosa.id}
      data-resuelta={hecha ? '' : undefined}
      inert={hecha}
    >
      <Estado estado={hecha ? 'completado' : cosa.estado} soloForma>
        {hecha ? 'Resuelto' : cosa.dice}
      </Estado>
      <button
        type="button"
        className="mirar__abrir"
        onClick={() => fila.current && onAbrir(cosa, fila.current)}
      >
        <b>{cosa.quien}</b>
        {cosa.que}
      </button>
      <span className="mirar__plazo" data-tarde={dias < 0 ? '' : undefined}>
        {plazo(dias)}
      </span>
      <Boton tamano="sm" className="mirar__accion" onClick={() => onResolver(cosa)}>
        {cosa.accion}
      </Boton>
    </li>
  );
}
