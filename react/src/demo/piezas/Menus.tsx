import { useState } from 'react';
import {
  atajoLocal,
  Avatar,
  aviso,
  Boton,
  BotonCopiar,
  BotonIcono,
  ElementoLista,
  Emergente,
  EmergenteCerrar,
  EmergenteContenido,
  EmergenteDisparador,
  EmergentePie,
  EmergenteTexto,
  EmergenteTitulo,
  Estado,
  ESTADOS,
  type EstadoSistema,
  formatearMoneda,
  IconoActualizar,
  IconoCopiar,
  IconoEditar,
  IconoEliminar,
  IconoEstrella,
  IconoVer,
  Lista,
  Menu,
  MenuContenido,
  MenuContextual,
  MenuContextualContenido,
  MenuContextualZona,
  MenuDisparador,
  MenuElemento,
  MenuGrupoRadio,
  MenuRadio,
  MenuSeparador,
  MenuSub,
  MenuSubContenido,
  MenuSubDisparador,
  motor,
  Pista,
  plural,
  TarjetaEmergente,
} from '../../obsidiana';
import { type Pedido, PEDIDOS, resumen, TODOS } from '../datos';
import { hrefDe, navegar } from '../ruta';
import { Muestra } from './Muestra';

export function Menus() {
  return (
    <>
      <NaceDelBoton />
      <ClicDerecho />
    </>
  );
}

function NaceDelBoton() {
  const [destacado, setDestacado] = useState(false);
  const cuenta = resumen(TODOS.filter((p) => p.cliente === 'Altamira'));
  return (
    <Muestra titulo="Nace del botón" codigo="Menus/NaceDelBoton">
      <Lista aspecto="lineas">
        <ElementoLista
          titulo="Un menú"
          subtitulo="Lo que se puede hacer con el pedido"
          fin={
            <Menu>
              <MenuDisparador asChild>
                <Boton desplegable>Acciones</Boton>
              </MenuDisparador>
              <MenuContenido align="end">
                <MenuElemento icono={<IconoVer />} onSelect={() => navegar('/pedidos?pedido=PE-26014')}>
                  Abrir
                </MenuElemento>
                <MenuElemento icono={<IconoEditar />} onSelect={() => aviso('PE-26014 listo para editar')}>
                  Editar
                </MenuElemento>
                <MenuElemento icono={<IconoCopiar />} onSelect={() => aviso.exito('PE-26014 duplicado')}>
                  Duplicar
                </MenuElemento>
                <MenuSeparador />
                <MenuElemento
                  peligro
                  icono={<IconoEliminar />}
                  onSelect={() =>
                    aviso('PE-26014 anulado', {
                      accion: { texto: 'Deshacer', hacer: () => aviso.exito('PE-26014 sigue activo') },
                    })
                  }
                >
                  Anular
                </MenuElemento>
              </MenuContenido>
            </Menu>
          }
        />
        <ElementoLista
          titulo="Un flotante"
          subtitulo="Una tarea corta, sin tapar la pantalla"
          fin={
            <Emergente>
              <EmergenteDisparador asChild>
                <Boton>Compartir</Boton>
              </EmergenteDisparador>
              <EmergenteContenido aria-label="Compartir el pedido" align="end" className="w-80">
                <EmergenteTitulo>Compartir el pedido</EmergenteTitulo>
                <EmergenteTexto>Quien tenga el enlace lo ve, pero no lo puede cambiar.</EmergenteTexto>
                <EmergentePie>
                  <EmergenteCerrar asChild>
                    <Boton tamano="sm">Cerrar</Boton>
                  </EmergenteCerrar>
                  <BotonCopiar variante="primario" texto="https://ejemplo.test/PE-26014">
                    Copiar enlace
                  </BotonCopiar>
                </EmergentePie>
              </EmergenteContenido>
            </Emergente>
          }
        />
        <ElementoLista
          titulo="Una tarjeta"
          subtitulo="Quién es, sin tener que entrar: detente encima"
          fin={
            <TarjetaEmergente
              titulo="Altamira"
              texto="Bogotá, cliente desde octubre"
              avatar={<Avatar iniciales="AL" empresa tamano="lg" />}
              datos={[
                { etiqueta: 'Pedidos', valor: cuenta.total },
                { etiqueta: 'Por cobrar', valor: formatearMoneda(cuenta.porCobrar.valor) },
              ]}
            >
              <a className="ob-enlace" href={hrefDe('/pedidos?q=altamira')}>
                Altamira
              </a>
            </TarjetaEmergente>
          }
        />
        <ElementoLista
          titulo="Una pista"
          subtitulo="El nombre de un icono, y su tecla"
          fin={
            <Pista contenido={destacado ? 'Quitar de destacados' : 'Destacar'}>
              <BotonIcono
                etiqueta="Destacar"
                atajo="F"
                variante="borde"
                aria-pressed={destacado}
                onClick={() => setDestacado(!destacado)}
              >
                <IconoEstrella className={destacado ? 'text-ambar' : undefined} />
              </BotonIcono>
            </Pista>
          }
        />
      </Lista>
    </Muestra>
  );
}

function ClicDerecho() {
  const [filas, setFilas] = useState<readonly Pedido[]>(PEDIDOS.slice(0, 4));
  const [cual, setCual] = useState('');
  const elegida = filas.find((p) => p.id === cual);
  const pasarA = (estado: EstadoSistema) =>
    setFilas(filas.map((p) => (p.id === cual ? { ...p, estado } : p)));
  return (
    <Muestra
      titulo="Clic derecho"
      nota={`O el dedo sostenido, o ${atajoLocal('Mayús F10')}`}
      codigo="Menus/ClicDerecho"
    >
      <MenuContextual onObjetivo={(fila) => setCual(fila.getAttribute('data-id') ?? '')}>
        <MenuContextualZona>
          <Lista aspecto="lineas">
            {filas.map((p) => (
              <ElementoLista
                key={p.id}
                id={p.id}
                href={hrefDe(`/pedidos?pedido=${p.id}`)}
                titulo={p.cliente}
                subtitulo={`${p.id} · ${plural(p.cantidad, 'unidad', 'unidades')}`}
                fin={<Estado estado={p.estado} />}
              />
            ))}
          </Lista>
        </MenuContextualZona>
        <MenuContextualContenido>
          <MenuElemento icono={<IconoVer />} onSelect={() => navegar(`/pedidos?pedido=${cual}`)}>
            Abrir
          </MenuElemento>
          <MenuSub>
            <MenuSubDisparador icono={<IconoActualizar />}>Cambiar el estado</MenuSubDisparador>
            <MenuSubContenido>
              <MenuGrupoRadio
                value={elegida?.estado}
                onValueChange={(estado) => pasarA(estado as EstadoSistema)}
              >
                {Object.entries(ESTADOS).map(([valor, nombre]) => (
                  <MenuRadio key={valor} value={valor}>
                    {nombre}
                  </MenuRadio>
                ))}
              </MenuGrupoRadio>
            </MenuSubContenido>
          </MenuSub>
          <MenuElemento icono={<IconoCopiar />} meta={cual} onSelect={() => motor.copiar(cual)}>
            Copiar
          </MenuElemento>
          <MenuSeparador />
          <MenuElemento
            peligro
            icono={<IconoEliminar />}
            disabled={elegida?.estado === 'anulado'}
            onSelect={() => pasarA('anulado')}
          >
            Anular
          </MenuElemento>
        </MenuContextualContenido>
      </MenuContextual>
    </Muestra>
  );
}
