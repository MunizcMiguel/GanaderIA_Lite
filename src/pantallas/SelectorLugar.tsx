import { lazy, Suspense, useRef, useState } from 'react';
import { ceaValido, normalizarCea } from '../agenda';
import { Icono, type NombreIcono } from '../iconos';
import {
  cargarUbicacion,
  distanciaA,
  guardarUbicacion,
  logoReducido,
  ordenarMataderos,
  pedirUbicacion,
  type MataderoInfo,
  type Ubicacion,
} from '../mataderos';
import { Campo, Texto } from '../ui';
import { normalizar } from '../voz';

const MapaLugares = lazy(() => import('./MapaLugares'));

/** Un sitio de la agenda: matadero, mercado o ganadería. */
export type LugarInfo = MataderoInfo;

/** Qué se pide al añadir y cómo se llama cada cosa. */
export interface ConfigLugar {
  /** Título del campo en el formulario: «Matadero», «Mercado», «Ganadería que compra». */
  campo: string;
  tituloVentana: string;
  textoElegir: string;
  /** «matadero», «mercado», «ganadería» (para los textos). */
  nombre: string;
  iconoVacio: NombreIcono;
  placeholderNombre: string;
  /** Pedir la provincia (si no, se usa `provinciaPorDefecto`). */
  pedirProvincia: boolean;
  provinciaPorDefecto: string;
  localidadObligatoria: boolean;
  ceaObligatorio: boolean;
}

const iniciales = (s: string) =>
  s
    .split(/\s+/)
    .filter((p) => p.length > 2 || /^[A-ZÁÉÍÓÚÑ]/.test(p))
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

/** Icono: el logo, o el nombre de la ciudad, o las iniciales si no hay ciudad. */
export function IconoLugar({ l, className = 'h-24 w-full' }: { l: LugarInfo; className?: string }) {
  if (l.logo) {
    return <img src={l.logo} alt={`Logo de ${l.nombre}`} className={`${className} rounded-2xl border border-linea bg-white object-contain p-1`} />;
  }
  const texto = l.localidad || iniciales(l.nombre);
  const largo = texto.length;
  return (
    <span
      className={`${className} flex items-center justify-center rounded-2xl bg-marca px-1 text-center leading-tight font-extrabold text-amarillo shadow-sm ${
        largo > 12 ? 'text-sm' : largo > 7 ? 'text-base' : 'text-xl'
      }`}
    >
      {texto}
    </span>
  );
}

function Formulario({ config, onGuardar, onCancelar }: { config: ConfigLugar; onGuardar: (l: LugarInfo) => void; onCancelar: () => void }) {
  const [nombre, setNombre] = useState('');
  const [localidad, setLocalidad] = useState('');
  const [provincia, setProvincia] = useState(config.provinciaPorDefecto);
  const [cea, setCea] = useState('');
  const [punto, setPunto] = useState<Ubicacion | null>(null);
  const [logo, setLogo] = useState('');
  const [aviso, setAviso] = useState('');
  const archivo = useRef<HTMLInputElement>(null);
  const ceaNorm = normalizarCea(cea);
  const ceaMal = ceaNorm !== '' && !ceaValido(ceaNorm);
  const valido =
    nombre.trim() &&
    (!config.localidadObligatoria || localidad.trim()) &&
    (!config.pedirProvincia || provincia.trim()) &&
    (config.ceaObligatorio ? ceaValido(ceaNorm) : !ceaMal);

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-lg font-bold">Añadir {config.nombre}</h3>
      <Texto valor={nombre} onCambio={setNombre} placeholder={config.placeholderNombre} />
      <Texto valor={localidad} onCambio={setLocalidad} placeholder={`Localidad${config.localidadObligatoria ? '' : ' (opcional)'} (ej. Tineo)`} />
      {config.pedirProvincia && <Texto valor={provincia} onCambio={setProvincia} placeholder="Provincia (ej. León)" />}
      <Texto
        valor={cea}
        onCambio={(v) => setCea(v.toUpperCase())}
        placeholder={`CEA${config.ceaObligatorio ? '' : ' (opcional)'}: ES33…`}
      />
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
      {!punto && <p className="text-sm text-gris">Sin ubicación, sale en la lista pero no en el mapa.</p>}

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

/** Ventana: matriz de 3 columnas (más usados y más cercanos arriba), búsqueda, Mapa y «+ Añadir». */
export function VentanaLugares({
  config,
  elementos,
  usos,
  seleccionado,
  onAnadir,
  onElegir,
  onCerrar,
}: {
  config: ConfigLugar;
  elementos: LugarInfo[];
  usos: Record<string, number>;
  seleccionado: string;
  onAnadir: (l: LugarInfo) => void;
  onElegir: (l: LugarInfo) => void;
  onCerrar: () => void;
}) {
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(cargarUbicacion);
  const [texto, setTexto] = useState('');
  const [anadiendo, setAnadiendo] = useState(false);
  const [verMapa, setVerMapa] = useState(false);
  const [aviso, setAviso] = useState('');

  const lista = ordenarMataderos(elementos, ubicacion, usos);
  const t = normalizar(texto);
  const filtrados = lista.filter(
    (l) => !t || normalizar(`${l.nombre} ${l.localidad} ${l.provincia} ${l.cea ?? ''} ${l.rgseaa ?? ''}`).includes(t),
  );
  const enMapa = lista.filter((l) => l.lat !== undefined && l.lon !== undefined);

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
    <div className="fixed inset-0 z-30 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label={config.tituloVentana}>
      <div className="mt-auto flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white sm:mx-auto sm:max-w-xl">
        <div className="flex items-center gap-2 border-b border-linea px-4 py-3">
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <h2 className="text-lg font-bold">{config.tituloVentana}</h2>
            <span className="text-sm text-gris">
              {elementos.length} · arriba, los más usados{enMapa.length ? ' y los más cercanos' : ''}
            </span>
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
            <Formulario
              config={config}
              onCancelar={() => setAnadiendo(false)}
              onGuardar={(l) => {
                onAnadir(l);
                setAnadiendo(false);
                onElegir(l);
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
                    placeholder="Buscar por nombre, ciudad o provincia"
                    aria-label={`Buscar ${config.nombre}`}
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

              {!ubicacion && enMapa.length > 0 && (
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
                  {lista.length === 0 ? `Aún no hay ninguno. Añade uno con «+ Añadir».` : 'Ninguno con esa búsqueda.'}
                </p>
              ) : (
                <ul className="grid grid-cols-3 gap-x-2 gap-y-3">
                  {filtrados.map((l) => {
                    const km = distanciaA(l, ubicacion);
                    const veces = usos[l.nombre] ?? 0;
                    const activo = l.nombre === seleccionado;
                    return (
                      <li key={l.id}>
                        <button
                          type="button"
                          onClick={() => onElegir(l)}
                          aria-pressed={activo}
                          className={`flex w-full flex-col items-center gap-1 rounded-2xl p-1 text-center active:bg-marca-claro ${
                            activo ? 'bg-marca-claro ring-4 ring-amarillo' : ''
                          }`}
                        >
                          <IconoLugar l={l} className="aspect-square h-auto w-full" />
                          <span className="line-clamp-2 text-xs leading-tight font-semibold">{l.nombre}</span>
                          <span className="text-[0.7rem] text-gris">
                            {veces
                              ? `Usado ${veces} ${veces === 1 ? 'vez' : 'veces'}`
                              : km !== undefined
                                ? `${l.ubicacionAproximada ? '≈' : ''}${Math.round(km)} km`
                                : l.provincia || l.cea || ''}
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
            titulo={config.tituloVentana}
            centro={ubicacion}
            seleccionado={lista.find((l) => l.nombre === seleccionado)?.id}
            lugares={enMapa.map((l) => ({
              id: l.id,
              nombre: l.nombre,
              detalle: [l.localidad, l.provincia].filter(Boolean).join(' · '),
              lat: l.lat!,
              lon: l.lon!,
            }))}
            onCerrar={() => setVerMapa(false)}
            onElegir={(id) => {
              const l = lista.find((x) => x.id === id);
              setVerMapa(false);
              if (l) onElegir(l);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

/** Campo del formulario: hueco con lo elegido y la ventana para elegir (matadero, mercado o ganadería). */
export function SelectorLugar({
  config,
  elementos,
  usos,
  valor,
  onCambio,
  onAnadir,
}: {
  config: ConfigLugar;
  elementos: LugarInfo[];
  usos: Record<string, number>;
  valor: LugarInfo | null;
  onCambio: (l: LugarInfo) => void;
  onAnadir: (l: LugarInfo) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <Campo titulo={config.campo}>
      {valor ? (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-marca bg-marca-claro p-3">
          <IconoLugar l={valor} className="h-20 w-20 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-bold">{valor.nombre}</span>
              {(valor.localidad || valor.provincia) && (
                <span className="text-sm text-gris">{[valor.localidad, valor.provincia].filter(Boolean).join(' · ')}</span>
              )}
              {valor.rgseaa && <span className="font-mono text-xs text-gris">Nº RGSEAA {valor.rgseaa}</span>}
              {valor.cea && <span className="font-mono text-xs text-gris">CEA {valor.cea}</span>}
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
            <Icono nombre={config.iconoVacio} className="h-10 w-10" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="text-base text-gris">Sin elegir</span>
            <span className="flex h-12 items-center justify-center gap-2 rounded-xl bg-marca text-base font-bold text-amarillo shadow-sm">
              <Icono nombre="desaparicion" className="h-5 w-5" /> {config.textoElegir}
            </span>
          </span>
        </button>
      )}
      {abierto && (
        <VentanaLugares
          config={config}
          elementos={elementos}
          usos={usos}
          seleccionado={valor?.nombre ?? ''}
          onAnadir={onAnadir}
          onCerrar={() => setAbierto(false)}
          onElegir={(l) => {
            onCambio(l);
            setAbierto(false);
          }}
        />
      )}
    </Campo>
  );
}
