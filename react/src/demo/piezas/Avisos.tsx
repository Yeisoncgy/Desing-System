import { useRef, useState } from 'react';
import {
  Anillo,
  atajoLocal,
  aviso,
  Banner,
  Boton,
  dejarEnCampana,
  ElementoLista,
  Esqueleto,
  Esqueletos,
  Estado,
  Lista,
  PasoRegistro,
  Progreso,
  Registro,
  useAccion,
} from '../../obsidiana';
import { PEDIDOS } from '../datos';
import { espera } from '../exportar';
import { hrefDe, navegar } from '../ruta';
import { Muestra } from './Muestra';

export function Avisos() {
  return (
    <>
      <LoQueYaPaso />
      <LoQueEstaPasando />
      <LoQueFaltaAtender />
      <MientrasLlega />
    </>
  );
}

function LoQueYaPaso() {
  const llegoFactura = () =>
    dejarEnCampana({
      titulo: 'Llegó la factura FV-2231',
      detalle: 'De Altamira',
      accion: { texto: 'Ver', hacer: () => navegar('/pedidos?pedido=PE-26014') },
    });
  return (
    <Muestra titulo="Avisos" nota="F6 lleva a ellos" codigo="Avisos/LoQueYaPaso">
      <Lista aspecto="lineas">
        <ElementoLista
          titulo="Algo terminó"
          subtitulo="Se va solo en 5 segundos"
          fin={<Boton onClick={() => aviso.exito('PE-26014 guardado')}>Salió bien</Boton>}
        />
        <ElementoLista
          titulo="Se puede devolver"
          subtitulo={`Con su botón o con ${atajoLocal('Ctrl Z')}`}
          fin={
            <Boton
              onClick={() =>
                aviso('PE-26015 anulado', {
                  accion: { texto: 'Deshacer', hacer: () => aviso.exito('PE-26015 sigue activo') },
                })
              }
            >
              Con deshacer
            </Boton>
          }
        />
        <ElementoLista
          titulo="Algo falló"
          subtitulo="Qué pasó y cómo arreglarlo"
          fin={
            <Boton
              onClick={() =>
                aviso.error('No se pudo leer el archivo', { descripcion: 'Tiene que ser un .xlsx' })
              }
            >
              Falló
            </Boton>
          }
        />
        <ElementoLista
          titulo="Sigue a un trabajo"
          subtitulo="Espera, y dice cómo terminó"
          fin={
            <Boton
              onClick={() =>
                aviso.promesa(espera(1600), { cargando: 'Guardando', exito: 'Guardado' })
              }
            >
              Que tarda
            </Boton>
          }
        />
        <ElementoLista
          titulo="Queda por atender"
          subtitulo="Se guarda en la campana, arriba"
          fin={<Boton onClick={llegoFactura}>A la campana</Boton>}
        />
      </Lista>
    </Muestra>
  );
}

const PASOS = ['Leer el archivo', 'Revisar los clientes', 'Crear los pedidos'];

function LoQueEstaPasando() {
  const [van, setVan] = useState(48);
  const [vez, setVez] = useState(0);
  const ultima = useRef(0);
  const importar = async () => {
    const esta = ++ultima.current;
    setVez(esta);
    for (let n = 0; n <= 48; n += 3) {
      if (esta !== ultima.current) return;
      setVan(n);
      await espera(150);
    }
  };
  const listo = van === 48;
  const paso = Math.floor(van / 16);
  return (
    <Muestra titulo="Lo que está pasando" codigo="Avisos/LoQueEstaPasando" alVerse={importar}>
      <div key={`${vez}-anillo`} className="flex items-center gap-5">
        <Anillo valor={van / 48} mostrar tamano="lg" tono={listo ? 'verde' : undefined} />
        <Registro className="flex-1">
          {PASOS.map((nombre, i) => (
            <PasoRegistro
              key={nombre}
              estado={i < paso ? 'hecho' : i === paso ? 'actual' : 'pendiente'}
              dato={i < paso ? '16 filas' : i === paso ? `${van % 16} de 16` : undefined}
            >
              {nombre}
            </PasoRegistro>
          ))}
        </Registro>
      </div>
      <Progreso
        key={`${vez}-barra`}
        valor={van / 48}
        etiqueta={listo ? 'Pedidos importados' : 'Importando pedidos'}
        dato={`${van} de 48`}
        vivo={!listo}
        tono={listo ? 'verde' : undefined}
      />
      <div className="mt-auto flex items-center justify-between gap-3">
        <span className="text-etiqueta text-texto-3">
          El mismo trabajo como anillo, como registro y como barra
        </span>
        <Boton tamano="sm" onClick={importar}>
          Importar otra vez
        </Boton>
      </div>
    </Muestra>
  );
}

function LoQueFaltaAtender() {
  const [alDia, setAlDia] = useState(false);
  const [estado, actualizar] = useAccion(async () => {
    await espera(900);
    setAlDia(true);
  });
  return (
    <Muestra titulo="En la página" nota="Se queda hasta que se resuelve" codigo="Avisos/LoQueFaltaAtender">
      <Banner
        tono={alDia ? 'verde' : 'ambar'}
        titulo={alDia ? 'El tipo de cambio es de hoy' : 'El tipo de cambio es de ayer'}
        acciones={
          alDia ? null : (
            <Boton tamano="sm" estado={estado} textoCargando="Trayendo" onClick={actualizar}>
              Actualizar
            </Boton>
          )
        }
      >
        {alDia ? 'USD 1 son 4.120 pesos.' : 'Los valores en pesos pueden variar.'}
      </Banner>
      <Banner
        tono="rojo"
        titulo="El PE-26027 está vencido"
        acciones={
          <Boton asChild tamano="sm">
            <a href={hrefDe('/pedidos?pedido=PE-26027')}>Abrirlo</a>
          </Boton>
        }
      >
        Lumen Andino lo esperaba el 10 de diciembre.
      </Banner>
    </Muestra>
  );
}

function MientrasLlega() {
  const [estado, traer] = useAccion(() => espera(1400));
  return (
    <Muestra titulo="Mientras llega" codigo="Avisos/MientrasLlega" alVerse={traer}>
      <div className="min-h-26">
        {estado === 'cargando' ? (
          <Esqueletos etiqueta="Trayendo los pedidos">
            {[0, 1].map((i) => (
              <span key={i} className="flex h-13 flex-col justify-center gap-2">
                <Esqueleto className="w-32" />
                <Esqueleto className="w-48" />
              </span>
            ))}
          </Esqueletos>
        ) : (
          <Lista aspecto="lineas" className="ob-entrar">
            {PEDIDOS.slice(1, 3).map((p) => (
              <ElementoLista
                key={p.id}
                titulo={p.cliente}
                subtitulo={`${p.id} · ${p.producto}`}
                fin={<Estado estado={p.estado} />}
              />
            ))}
          </Lista>
        )}
      </div>
      <div className="mt-auto flex items-center justify-between gap-3">
        <span className="text-etiqueta text-texto-3">El esqueleto ocupa lo mismo que la lista</span>
        <Boton tamano="sm" estado={estado} textoCargando="Trayendo" textoListo="Aquí están" onClick={traer}>
          Traer otra vez
        </Boton>
      </div>
    </Muestra>
  );
}
