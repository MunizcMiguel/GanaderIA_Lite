import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { ceaValido, normalizarCea } from '../agenda';
import { Icono } from '../iconos';
import {
  cargarMataderosPropios,
  cargarUbicacion,
  cargarUsos,
  distanciaA,
  guardarMataderosPropios,
  guardarUbicacion,
  logoReducido,
  MATADEROS_BASE,
  ordenarMataderos,
  pedirUbicacion,
  type MataderoInfo,
  type Ubicacion,
} from '../mataderos';
import { Campo, Texto } from '../ui';
import { normalizar } from '../voz';

const MapaLugares = lazy(() => import('./MapaLugares'));

type Modo = 'ASTURIAS' | 'FUERA';

export const enModo = (m: MataderoInfo, modo: Modo) => (modo === 'ASTURIAS' ? m.provincia === 'Asturias' : m.provincia !== 'Asturias');

/** Todos los mataderos: los conocidos y los añadidos por el ganadero. */
export const todosLosMataderos = () => [...MATADEROS_BASE, ...cargarMataderosPropios()];

/** Icono del matadero: su logo o, si no tiene, el nombre de la ciudad. */
function IconoMatadero({ m, className = 'h-24 w-full' }: { m: MataderoInfo; className?: string }) {
  if (m.logo) {
    return <img src={m.logo} alt={`Logo de ${m.nombre}`} className={`${className} rounded-2xl border border-linea bg-white object-contain p-1`} />;
  }
  const largo = m.localidad.length;
  return (
    <span
      className={`${className} flex items-center justify-center rounded-2xl bg-marca px-1 text-center leading-tight font-extrabold text-amarillo shadow-sm ${
        largo > 14 ? 'text-sm' : largo > 9 ? 'text-base' : 'text-xl'
      }`}
    >
      {m.localidad}
    </span>
  );
}

function FormularioMatadero({
  modo,
  ubicacion,
  onGuardar,
  onCancelar,
}: {
  modo: Modo;
  ubicacion: Ubicacion | null;
  onGuardar: (m: MataderoInfo) => void;
  onCancelar: () => void;
}) {
  const [nombre, setNombre] = useState('');
  const [localidad, setLocalidad] = useState('');
  const [provincia, setProvincia] = useState(modo === 'ASTURIAS' ? 'Asturias' : '');
  const [cea, setCea] = useState('');
  const [punto, setPunto] = useState<Ubicacion | null>(null);
  const [logo, setLogo] = useState('');
  const [aviso, setAviso] = useState('');
  const archivo = useRef<HTMLInputElement>(null);
  const ceaNorm = normalizarCea(cea);
  const ceaMal = ceaNorm !== '' && !ceaValido(ceaNorm);
  const valido = nombre.trim() && localidad.trim() && provincia.trim() && !ceaMal;

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-lg font-bold">Añadir matadero</h3>
      <Texto valor={nombre} onCambio={setNombre} placeholder="Nombre del matadero" />
      <Texto valor={localidad} onCambio={setLocalidad} placeholder="Localidad (ej. Tineo)" />
      {modo === 'FUERA' && <Texto valor={provincia} onCambio={setProvincia} placeholder="Provincia (ej. León)" />}
      <Texto valor={cea} onCambio={(v) => setCea(v.toUpperCase())} placeholder="CEA del matadero (opcional): ES…" />
      {ceaMal && <p className="text-sm text-alerta">El CEA es «ES» seguido de 12 cifras.</p>}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={async () => {
            try {
              setPunto(await pedirUbicacion());
              setAviso('');
            } catch (e) {
              setAviso((e as Error).message);
            }
          }}
          className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-2 text-sm font-semibold ${
            punto ? 'border-marca bg-marca-claro text-marca' : 'border-linea'
          }`}
        >
          <Icono nombre="asturias" className="h-5 w-5 shrink-0" />
          {punto ? 'Ubicación guardada' : 'Estoy aquí: usar mi ubicación'}
        </button>
        <button
          type="button"
          onClick={() => archivo.current?.click()}
          className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-2 text-sm font-semibold ${
            logo ? 'border-marca bg-marca-claro text-marca' : 'border-linea'
          }`}
        >
          {logo ? <img src={logo} alt="" className="h-8 w-8 rounded object-contain" /> : <Icono nombre="subir" className="h-5 w-5 shrink-0" />}
          {logo ? 'Cambiar logo' : 'Logo (opcional)'}
        </button>
      </div>
      <input
        ref={archivo}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            setLogo(await logoReducido(f));
          } catch {
            setAviso('No se pudo usar esa imagen como logo.');
          }
        }}
      />
      {aviso && <p className="text-sm text-alerta">{aviso}</p>}
      {!punto && !ubicacion && (
        <p className="text-sm text-gris">Sin ubicación, el matadero sale en la lista pero no en el mapa.</p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onCancelar} className="h-14 rounded-2xl border border-linea text-lg font-medium">
          Cancelar
        </button>
        <button
          type="button"
          disabled={!valido}
          onClick={() =>
            onGuardar({
              id: 'propio-' + Date.now().toString(36),
              nombre: nombre.trim(),
              localidad: localidad.trim(),
              provincia: provincia.trim(),
              ...(ceaNorm ? { cea: ceaNorm } : {}),
              ...(punto ? { lat: punto.lat, lon: punto.lon } : {}),
              ...(logo ? { logo } : {}),
              propio: true,
            })
          }
          className="h-14 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md disabled:bg-linea disabled:text-gris disabled:shadow-none"
        >
          Guardar
        </button>
      </div>
    </section>
  );
}

/** Ventana de mataderos: matriz de 3 columnas (más usados y más cercanos arriba), búsqueda, mapa y «+ Añadir». */
function VentanaMataderos({
  modo,
  seleccionado,
  onElegir,
  onCerrar,
}: {
  modo: Modo;
  seleccionado: string;
  onElegir: (m: MataderoInfo) => void;
  onCerrar: () => void;
}) {
  const [propios, setPropios] = useState<MataderoInfo[]>(cargarMataderosPropios);
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(cargarUbicacion);
  const usos = useMemo(cargarUsos, []);
  const [texto, setTexto] = useState('');
  const [anadiendo, setAnadiendo] = useState(false);
  const [verMapa, setVerMapa] = useState(false);
  const [aviso, setAviso] = useState('');

  const lista = ordenarMataderos([...MATADEROS_BASE, ...propios].filter((m) => enModo(m, modo)), ubicacion, usos);
  const t = normalizar(texto);
  const filtrados = lista.filter((m) => !t || normalizar(`${m.nombre} ${m.localidad} ${m.provincia}`).includes(t));

  const usarMiUbicacion = async () => {
    try {
      const u = await pedirUbicacion();
      guardarUbicacion(u);
      setUbicacion(u);
      setAviso('');
    } catch (e) {
      setAviso((e as Error).message);
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label="Elegir matadero">
      <div className="mt-auto flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white sm:mx-auto sm:max-w-xl">
        <div className="flex items-center gap-2 border-b border-linea px-4 py-3">
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <h2 className="text-lg font-bold">{modo === 'ASTURIAS' ? 'Mataderos de Asturias' : 'Mataderos fuera de Asturias'}</h2>
            <span className="text-sm text-gris">Arriba, los más usados y los más cercanos</span>
          </div>
          {!anadiendo && (
            <button
              type="button"
              onClick={() => setAnadiendo(true)}
              className="flex h-11 shrink-0 items-center gap-1 rounded-xl bg-marca px-3 text-base font-bold text-amarillo shadow-sm"
            >
              <Icono nombre="altas" className="h-5 w-5" /> Añadir
            </button>
          )}
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gris active:bg-fondo"
          >
            <Icono nombre="cerrar" />
          </button>
        </div>

        <div className="flex flex-col gap-3 overflow-y-auto px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {anadiendo ? (
            <FormularioMatadero
              modo={modo}
              ubicacion={ubicacion}
              onCancelar={() => setAnadiendo(false)}
              onGuardar={(m) => {
                const nuevos = [...propios, m];
                guardarMataderosPropios(nuevos);
                setPropios(nuevos);
                setAnadiendo(false);
                onElegir(m);
              }}
            />
          ) : (
            <>
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <Icono nombre="desaparicion" className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gris" />
                  <input
                    type="text"
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    placeholder="Buscar por nombre o ciudad"
                    aria-label="Buscar matadero"
                    className="h-12 w-full rounded-lg border border-linea pr-3 pl-10 text-lg outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setVerMapa(true)}
                  className="flex h-12 shrink-0 items-center gap-1 rounded-lg border border-marca px-3 text-base font-bold text-marca active:bg-marca-claro"
                >
                  <Icono nombre="asturias" className="h-5 w-5" /> Mapa
                </button>
              </div>

              {!ubicacion && (
                <button
                  type="button"
                  onClick={usarMiUbicacion}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-marca-claro px-3 text-sm font-semibold text-marca"
                >
                  <Icono nombre="asturias" className="h-5 w-5" /> Estoy en la ganadería: ver los más cercanos
                </button>
              )}
              {aviso && <p className="text-sm text-alerta">{aviso}</p>}

              {filtrados.length === 0 ? (
                <p className="py-4 text-center text-base text-gris">
                  {lista.length === 0 ? 'Aún no hay mataderos aquí. Añade uno con «+ Añadir».' : 'Ninguno con esa búsqueda.'}
                </p>
              ) : (
                <ul className="grid grid-cols-3 gap-x-2 gap-y-3">
                  {filtrados.map((m) => {
                    const km = distanciaA(m, ubicacion);
                    const veces = usos[m.nombre] ?? 0;
                    const activo = m.nombre === seleccionado;
                    return (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => onElegir(m)}
                          aria-pressed={activo}
                          className={`flex w-full flex-col items-center gap-1 rounded-2xl p-1 text-center active:bg-marca-claro ${
                            activo ? 'bg-marca-claro ring-4 ring-amarillo' : ''
                          }`}
                        >
                          <IconoMatadero m={m} className="aspect-square h-auto w-full" />
                          <span className="line-clamp-2 text-xs leading-tight font-semibold">{m.nombre}</span>
                          <span className="text-[0.7rem] text-gris">
                            {veces ? `Usado ${veces} ${veces === 1 ? 'vez' : 'veces'}` : km !== undefined ? `${Math.round(km)} km` : m.provincia}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>
      </div>

      {verMapa && (
        <Suspense fallback={<div className="fixed inset-0 z-40 flex items-center justify-center bg-white text-lg text-gris">Cargando mapa…</div>}>
          <MapaLugares
            titulo="Mataderos"
            centro={ubicacion}
            seleccionado={lista.find((m) => m.nombre === seleccionado)?.id}
            lugares={lista
              .filter((m) => m.lat !== undefined && m.lon !== undefined)
              .map((m) => ({ id: m.id, nombre: m.nombre, detalle: `${m.localidad} · ${m.provincia}`, lat: m.lat!, lon: m.lon! }))}
            onCerrar={() => setVerMapa(false)}
            onElegir={(id) => {
              const m = lista.find((x) => x.id === id);
              setVerMapa(false);
              if (m) onElegir(m);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

/** Campo «Matadero» del formulario: hueco con el matadero elegido y la ventana para elegirlo. */
export function SelectorMatadero({
  modo,
  valor,
  onCambio,
}: {
  modo: Modo;
  valor: MataderoInfo | null;
  onCambio: (m: MataderoInfo) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <Campo titulo="Matadero">
      {valor ? (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-marca bg-marca-claro p-3">
          <IconoMatadero m={valor} className="h-20 w-20 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-bold">{valor.nombre}</span>
              <span className="text-sm text-gris">
                {valor.localidad} · {valor.provincia}
              </span>
              {valor.cea && <span className="font-mono text-xs text-gris">{valor.cea}</span>}
            </span>
            <button
              type="button"
              onClick={() => setAbierto(true)}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-marca text-base font-semibold text-marca active:bg-marca-claro"
            >
              <Icono nombre="desaparicion" className="h-5 w-5" /> Cambiar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-linea bg-white p-3 text-left active:bg-marca-claro"
        >
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-fondo text-gris">
            <Icono nombre="matadero" className="h-10 w-10" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="text-base text-gris">Sin elegir</span>
            <span className="flex h-12 items-center justify-center gap-2 rounded-xl bg-marca text-base font-bold text-amarillo shadow-sm">
              <Icono nombre="desaparicion" className="h-5 w-5" /> Elegir matadero
            </span>
          </span>
        </button>
      )}
      {abierto && (
        <VentanaMataderos
          modo={modo}
          seleccionado={valor?.nombre ?? ''}
          onCerrar={() => setAbierto(false)}
          onElegir={(m) => {
            onCambio(m);
            setAbierto(false);
          }}
        />
      )}
    </Campo>
  );
}
