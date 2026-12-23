import { Boton, EstadoVacio, Pagina } from '../../obsidiana';
import { hrefDe } from '../ruta';

export function NoEncontrada() {
  return (
    <Pagina>
      <EstadoVacio
        dibujo="sin-resultados"
        titulo="Esta página no existe"
        descripcion="La dirección no lleva a ninguna parte de la herramienta."
        accion={
          <Boton asChild>
            <a href={hrefDe('/')}>Ir al panel</a>
          </Boton>
        }
      />
    </Pagina>
  );
}
