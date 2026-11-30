import { useRef, useState } from 'react';
import { leerArchivoCenso, type Censo } from '../censo';
import { Icono, type NombreIcono } from '../iconos';
import { descargarArchivo, paqueteRemoWeb, URL_AGROFICINA } from '../remoweb';
import type { Registro } from '../storage';
import { Aviso, Cabecera, Cuerpo, Pantalla } from '../ui';
import { hoyIso } from '../util';
import { conTramite, estadoDe } from '../ventas';

function Boton({
  icono,
  texto,
  onClick,
  principal,
}: {
  icono: NombreIcono;
  texto: string;
  onClick: () => void;
  principal?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-14 items-center justify-center gap-2 rounded-lg text-lg font-medium ${
        principal ? 'bg-marca font-semibold text-white active:bg-marca-oscuro' : 'border border-linea bg-white active:bg-fondo'
      }`}
    >
      <Icono nombre={icono} className="h-5 w-5" />
      {texto}
    </button>
  );
}

function Pasos({ pasos }: { pasos: string[] }) {
  return (
    <ol className="flex flex-col gap-2 text-base text-gris">
      {pasos.map((p, i) => (
        <li key={p} className="flex gap-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-marca-claro text-sm font-semibold text-marca">
            {i + 1}
          </span>
          <span>{p}</span>
        </li>
      ))}
    </ol>
  );
}

export function Sincronizar({
  registros,
  concejo,
  censo,
  onCenso,
  onMarcarTodos,
  onVolver,
}: {
  registros: Registro[];
  concejo: string;
  censo: Censo | null;
  onCenso: (c: Censo | null) => void;
  onMarcarTodos: () => void;
  onVolver: () => void;
}) {
  // Las ventas solo se envían mientras la guía está en trámite; luego siguen su seguimiento en Venta.
  const pendientes = registros.filter(
    (r) => !r.hechoEnRemoWeb && (!conTramite(r) || estadoDe(r) === 'GUIA_TRAMITE'),
  );
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(paqueteRemoWeb(pendientes, concejo));
      setMensaje('Paquete copiado. Pégalo en la extensión GanaderIA · RemoWeb.');
    } catch {
      setMensaje('No se pudo copiar. Usa «Descargar archivo».');
    }
  };

  const cargar = async (archivo: File | undefined) => {
    if (!archivo) return;
    setCargando(true);
    setError('');
    try {
      const animales = await leerArchivoCenso(archivo);
      if (animales.length === 0) {
        setError('No se ha encontrado ningún crotal en el archivo. Comprueba que es la exportación del censo.');
      } else {
        onCenso({ actualizado: new Date().toISOString(), archivo: archivo.name, animales });
      }
    } catch {
      setError('No se ha podido leer el archivo. Debe ser el Excel o CSV exportado desde RemoWeb.');
    } finally {
      setCargando(false);
      if (entrada.current) entrada.current.value = '';
    }
  };

  return (
    <Pantalla>
      <Cabecera titulo="Sincronizar con RemoWeb" onVolver={onVolver} />
      <Cuerpo>
        <Aviso>
          RemoWeb no permite que otras aplicaciones se conecten solas: tú entras con Cl@ve o certificado digital y
          GanaderIA Lite te deja los datos preparados.
        </Aviso>

        <section className="flex flex-col gap-4 rounded-xl border border-linea bg-white p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-marca-claro text-marca">
              <Icono nombre="subir" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">Enviar a RemoWeb</h2>
              <p className="text-sm text-gris">
                {pendientes.length === 0
                  ? 'No hay nada pendiente de comunicar.'
                  : `${pendientes.length} registro${pendientes.length > 1 ? 's' : ''} pendiente${pendientes.length > 1 ? 's' : ''}`}
              </p>
            </div>
          </div>

          {pendientes.length > 0 && (
            <>
              <Pasos
                pasos={[
                  'Copia el paquete con los trámites pendientes.',
                  'Entra en Agroficina Virtual / RemoWeb con tu Cl@ve o certificado.',
                  'Abre la extensión GanaderIA · RemoWeb, pega el paquete y pulsa «Rellenar». Revisa y firma.',
                ]}
              />
              <Boton principal icono="copiar" texto="Copiar paquete" onClick={copiar} />
              <Boton
                icono="bajar"
                texto="Descargar archivo"
                onClick={() =>
                  descargarArchivo(`ganaderia-lite-remoweb-${hoyIso()}.json`, paqueteRemoWeb(pendientes, concejo))
                }
              />
              <Boton icono="externo" texto="Abrir Agroficina Virtual" onClick={() => window.open(URL_AGROFICINA, '_blank', 'noopener')} />
              {mensaje && <p className="text-base text-marca">{mensaje}</p>}

              {confirmar ? (
                <div className="flex flex-col gap-2 border-t border-linea pt-4">
                  <p className="text-base">¿Ya has comunicado los {pendientes.length} registros en RemoWeb?</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onMarcarTodos();
                        setConfirmar(false);
                      }}
                      className="h-12 rounded-lg bg-marca text-base font-semibold text-white"
                    >
                      Sí, marcarlos
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmar(false)}
                      className="h-12 rounded-lg border border-linea text-base font-medium"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmar(true)}
                  className="self-start text-base font-medium text-marca"
                >
                  Marcar todos como comunicados
                </button>
              )}
            </>
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-xl border border-linea bg-white p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-marca-claro text-marca">
              <Icono nombre="bajar" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">Traer de RemoWeb</h2>
              <p className="text-sm text-gris">
                {censo
                  ? `Censo: ${censo.animales.length} animales · ${new Date(censo.actualizado).toLocaleDateString('es-ES')}`
                  : 'Aún no has cargado tu censo.'}
              </p>
            </div>
          </div>
          <Pasos
            pasos={[
              'En RemoWeb, entra en Consultas → Censo, pulsa BUSCAR y luego EXPORTAR.',
              'Carga aquí el archivo Excel que se descarga.',
            ]}
          />
          <p className="text-sm text-gris">
            El censo de RemoWeb sustituye a los animales de «Mi ganadería» (se conservan los nombres). Así las últimas 4
            cifras del crotal encuentran siempre a la vaca correcta.
          </p>
          <input
            ref={entrada}
            type="file"
            accept=".xlsx,.xls,.csv,.ods"
            className="hidden"
            onChange={(e) => cargar(e.target.files?.[0])}
          />
          <Boton
            principal={!censo}
            icono="sincronizar"
            texto={cargando ? 'Leyendo…' : censo ? 'Actualizar censo' : 'Cargar censo de RemoWeb'}
            onClick={() => entrada.current?.click()}
          />
          {error && <p className="text-base text-alerta">{error}</p>}
          {censo && (
            <button type="button" onClick={() => onCenso(null)} className="self-start text-base font-medium text-gris">
              Vaciar mi ganadería
            </button>
          )}
        </section>
      </Cuerpo>
    </Pantalla>
  );
}
