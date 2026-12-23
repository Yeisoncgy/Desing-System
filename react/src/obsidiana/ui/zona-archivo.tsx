import { type ReactNode, useId, useRef, useState } from 'react';
import { IconoCerrar, IconoDocumento, IconoSubir } from '../iconos';
import { cn } from '../lib/cn';
import { formatearDecimal } from '../lib/formato';
import { BotonIcono } from './boton';
import { useControlDeCampo } from './campo';

/*
 * Carga de archivos: un hueco donde se dejan caer. Al arrastrar encima, la pieza del centro sube a
 * recibirlos. Con `multiple`, soltar más los suma y uno repetido no entra dos veces.
 *
 *   <ZonaArchivo archivos={archivos} onArchivos={setArchivos} acepta=".xlsx,.csv" multiple
 *     ayuda="Excel o CSV, hasta 20 MB" />
 */
export interface PropsZonaArchivo {
  archivos: readonly File[];
  onArchivos: (archivos: File[]) => void;
  /** Extensiones o tipos, como en `accept`. */
  acepta?: string;
  multiple?: boolean;
  titulo?: ReactNode;
  ayuda?: ReactNode;
  deshabilitada?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

/** «24 KB», «1,3 MB». */
export function formatearPeso(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${formatearDecimal(bytes / 1024, 0)} KB`;
  return `${formatearDecimal(bytes / 1048576, 1)} MB`;
}

const clave = (f: File) => `${f.name}·${f.size}`;

export function ZonaArchivo({
  archivos,
  onArchivos,
  acepta,
  multiple,
  titulo,
  ayuda,
  deshabilitada,
  className,
  ...props
}: PropsZonaArchivo) {
  const campo = useRef<HTMLInputElement>(null);
  const [encima, setEncima] = useState(false);
  const dentro = useRef(0);
  const idAyuda = useId();
  const control = useControlDeCampo(props);

  const sumar = (llegan: FileList | null) => {
    if (!llegan?.length) return;
    const nuevos = Array.from(llegan);
    if (!multiple) return onArchivos(nuevos.slice(0, 1));
    const ya = new Set(archivos.map(clave));
    onArchivos([...archivos, ...nuevos.filter((f) => !ya.has(clave(f)))]);
  };
  const salir = () => {
    dentro.current = 0;
    setEncima(false);
  };

  return (
    <div className={className}>
      <label
        className="ob-archivo"
        data-estado={encima ? 'arrastrando' : undefined}
        onDragEnter={(e) => {
          e.preventDefault();
          dentro.current += 1;
          setEncima(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={() => {
          dentro.current -= 1;
          if (dentro.current <= 0) salir();
        }}
        onDrop={(e) => {
          e.preventDefault();
          salir();
          if (!deshabilitada) sumar(e.dataTransfer.files);
        }}
      >
        <input
          {...props}
          {...control}
          ref={campo}
          type="file"
          className="ob-solo-lector"
          accept={acepta}
          multiple={multiple}
          disabled={deshabilitada}
          aria-describedby={ayuda ? idAyuda : control['aria-describedby']}
          onChange={(e) => {
            sumar(e.target.files);
            e.target.value = ''; // así se puede volver a elegir el mismo
          }}
        />
        <span className="ob-archivo__icono">
          <IconoSubir tamano={20} />
        </span>
        <span className="ob-archivo__titulo">
          {titulo ?? (
            <>
              Arrastra {multiple ? 'los archivos' : 'el archivo'} aquí o{' '}
              <span className="ob-archivo__enlace">{multiple ? 'elígelos' : 'elígelo'}</span>
            </>
          )}
        </span>
        {ayuda ? (
          <span className="ob-archivo__ayuda" id={idAyuda}>
            {ayuda}
          </span>
        ) : null}
      </label>
      {archivos.length ? (
        <ul className={cn('ob-archivo__lista')}>
          {archivos.map((f) => (
            <li key={clave(f)} className="ob-archivo__elemento">
              <IconoDocumento />
              <span className="ob-archivo__nombre">{f.name}</span>
              <span className="ob-archivo__peso">{formatearPeso(f.size)}</span>
              <BotonIcono
                etiqueta={`Quitar ${f.name}`}
                tamano="xs"
                onClick={() => {
                  onArchivos(archivos.filter((g) => g !== f));
                  campo.current?.focus();
                }}
              >
                <IconoCerrar tamano={14} />
              </BotonIcono>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
