import { useState } from 'react';
import { TIPOS_GANADERIA, type TipoGanaderia } from '../tipoGanaderia';
import { useCenso, type AnimalCenso } from '../censo';
import { activos, edadTexto } from '../ganaderia';
import { Icono } from '../iconos';
import type { Registro } from '../storage';
import { fechaBonita } from '../util';
import { Cabecera, Cuerpo, Opciones, Pantalla } from '../ui';
import { normalizar } from '../voz';
import { detalleLibro } from './LibroCampo';
import { ICONO_TIPO, NOMBRE_MODO, NOMBRE_TIPO } from './textos';

type Vista = 'ACTIVOS' | 'BAJAS' | 'LIBRES';

const nombreDe = (a: AnimalCenso) => a.nombre ?? (a.sexo === 'Macho' ? 'Ternero' : 'Ternera');

function Dato({ etiqueta, valor, mono }: { etiqueta: string; valor?: string; mono?: boolean }) {
  if (!valor) return null;
  return (
    <div className="flex items-baseline justify-between gap-3 px-4 py-2.5">
      <dt className="text-sm text-gris">{etiqueta}</dt>
      <dd className={`text-right text-base font-semibold ${mono ? 'font-mono' : ''}`}>{valor}</dd>
    </div>
  );
}

/** Ficha de un animal: datos del censo de RemoWeb, madre, crías e historial de trámites en la app. */
function FichaAnimal({
  animal,
  registros,
  origenCenso,
  onAbrir,
  onVerRegistro,
  onCerrar,
}: {
  animal: AnimalCenso;
  registros: Registro[];
  origenCenso: string;
  onAbrir: (a: AnimalCenso) => void;
  onVerRegistro: (id: string) => void;
  onCerrar: () => void;
}) {
  const { animales } = useCenso();
  const madre = animal.madre ? animales.find((a) => a.crotal === animal.madre) : undefined;
  const crias = animales.filter((a) => a.madre === animal.crotal);
  const historial = registros
    .filter((r) => r.crotales.includes(animal.crotal) || r.datos.Madre === animal.crotal)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  const baja = animal.estado === 'BAJA';

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label="Ficha del animal">
      <div className="mt-auto flex max-h-[92dvh] w-full flex-col overflow-y-auto rounded-t-2xl bg-white sm:mx-auto sm:max-w-xl">
        <div className="sticky top-0 flex items-center gap-4 border-b border-linea bg-white px-4 py-4">
          <span
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${baja ? 'bg-linea text-gris' : 'bg-marca text-amarillo'}`}
          >
            <Icono nombre="vaca" className="h-9 w-9" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="font-mono text-2xl leading-tight font-bold">…{animal.crotal.slice(-4)}</span>
            <span className="truncate text-base text-gris">
              {nombreDe(animal)} · {animal.raza ?? 'Sin raza'}
            </span>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gris active:bg-fondo"
          >
            <Icono nombre="cerrar" />
          </button>
        </div>

        <div className="flex flex-col gap-5 px-4 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold tracking-wide text-gris uppercase">Datos de RemoWeb</h3>
            <dl className="divide-y divide-linea rounded-xl border border-linea">
              <Dato etiqueta="Crotal" valor={animal.crotal} mono />
              <Dato etiqueta="Nombre" valor={animal.nombre} />
              <Dato etiqueta="Sexo" valor={animal.sexo} />
              <Dato etiqueta="Raza" valor={animal.raza} />
              <Dato
                etiqueta="Nacimiento"
                valor={
                  animal.nacimiento
                    ? `${new Date(animal.nacimiento + 'T00:00:00').toLocaleDateString('es-ES')} (${edadTexto(animal.nacimiento)})`
                    : undefined
                }
              />
              <Dato etiqueta="Madre" valor={animal.madre} mono />
              <Dato
                etiqueta="Situación"
                valor={baja ? `Baja${animal.motivoBaja ? ` · ${animal.motivoBaja}` : ''}` : 'Activa en la explotación'}
              />
            </dl>
            <p className="text-xs text-gris">Origen de los datos: {origenCenso}.</p>
          </section>

          {(madre || crias.length > 0) && (
            <section className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold tracking-wide text-gris uppercase">Familia</h3>
              <ul className="divide-y divide-linea rounded-xl border border-linea">
                {madre && (
                  <li>
                    <button type="button" onClick={() => onAbrir(madre)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-fondo">
                      <span className="w-16 text-sm text-gris">Madre</span>
                      <span className="font-mono text-lg font-bold">…{madre.crotal.slice(-4)}</span>
                      <span className="min-w-0 flex-1 truncate text-base">{nombreDe(madre)}</span>
                      <Icono nombre="derecha" className="h-5 w-5 text-gris" />
                    </button>
                  </li>
                )}
                {crias.map((c) => (
                  <li key={c.crotal}>
                    <button type="button" onClick={() => onAbrir(c)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-fondo">
                      <span className="w-16 text-sm text-gris">Cría</span>
                      <span className="font-mono text-lg font-bold">…{c.crotal.slice(-4)}</span>
                      <span className="min-w-0 flex-1 truncate text-base">
                        {c.sexo} · {edadTexto(c.nacimiento)}
                      </span>
                      <Icono nombre="derecha" className="h-5 w-5 text-gris" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold tracking-wide text-gris uppercase">Historial en la app</h3>
            {historial.length === 0 ? (
              <p className="rounded-xl border border-linea p-3 text-base text-gris">Sin trámites anotados.</p>
            ) : (
              <ul className="divide-y divide-linea rounded-xl border border-linea">
                {historial.map((r) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => onVerRegistro(r.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-fondo">
                      <Icono nombre={ICONO_TIPO[r.tipo]} className="h-6 w-6 shrink-0 text-marca" />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-base font-semibold">
                          {r.datos.Madre === animal.crotal && r.tipo === 'NACIMIENTO' ? 'Parto' : NOMBRE_TIPO[r.tipo]}
                          {r.modo ? <span className="font-normal text-gris"> · {NOMBRE_MODO[r.modo]}</span> : null}
                        </span>
                        <span className="truncate text-sm text-gris">{detalleLibro(r)}</span>
                      </span>
                      <span className="shrink-0 text-sm text-gris">{fechaBonita(r.fecha)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

/** Registro de todos los animales de la ganadería y de los crotales sin asignar. */
export function MiGanaderia({
  registros,
  origenCenso,
  onVerRegistro,
  onUbicacion,
  tipoElegido,
  onElegirTipo,
  onVolver,
}: {
  registros: Registro[];
  origenCenso: string;
  onVerRegistro: (id: string) => void;
  onUbicacion: () => void;
  /** ¿Ya eligió leche, carne o mixta? Si no, se pregunta al entrar. */
  tipoElegido: boolean;
  onElegirTipo: (t: TipoGanaderia) => void;
  onVolver: () => void;
}) {
  const { animales, libres } = useCenso();
  const [vista, setVista] = useState<Vista>('ACTIVOS');
  const [texto, setTexto] = useState('');
  const [abierto, setAbierto] = useState<AnimalCenso | null>(null);
  const t = normalizar(texto);
  const vivos = activos(animales);
  const bajas = animales.filter((a) => a.estado === 'BAJA');
  const lista = (vista === 'ACTIVOS' ? vivos : bajas).filter(
    (a) => !t || a.crotal.toLowerCase().includes(t) || normalizar(a.nombre ?? '').includes(t) || normalizar(a.raza ?? '').includes(t),
  );
  const libresFiltrados = libres.filter((c) => !t || c.toLowerCase().includes(t));

  return (
    <Pantalla>
      <Cabecera titulo="Mi ganadería" subtitulo={`${vivos.length} animales · ${libres.length} crotales sin asignar`}
        onVolver={onVolver}
        extra={
          <button
            type="button"
            onClick={onUbicacion}
            aria-label="GPS: ubicación de la ganadería"
            className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl border-2 border-marca px-3 text-base font-extrabold text-marca active:bg-marca-claro"
          >
            <Icono nombre="asturias" className="h-5 w-5" /> GPS
          </button>
        }
      />
      {!tipoElegido && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="titulo-tipo">
          <div className="flex w-full max-w-lg flex-col gap-4 rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl">
            <h2 id="titulo-tipo" className="text-2xl font-extrabold">¿Qué tipo de ganadería tienes?</h2>
            <p className="text-base text-gris">Así la app te propone lo que más te sirve. Puedes cambiarlo en «GPS y datos».</p>
            {TIPOS_GANADERIA.map((t) => (
              <button
                key={t.valor}
                type="button"
                onClick={() => onElegirTipo(t.valor)}
                className="flex min-h-16 items-center gap-4 rounded-2xl bg-marca px-5 py-3 text-left text-amarillo active:bg-marca-oscuro"
              >
                <span className="text-3xl" aria-hidden>{t.emoji}</span>
                <span className="flex flex-col leading-tight">
                  <span className="text-xl font-extrabold">{t.texto}</span>
                  <span className="text-sm text-white/80">{t.ayuda}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      <Cuerpo>
        <Opciones
          columnas={3}
          valor={vista}
          onCambio={setVista}
          opciones={[
            { valor: 'ACTIVOS', texto: `Activos (${vivos.length})` },
            { valor: 'BAJAS', texto: `Bajas (${bajas.length})` },
            { valor: 'LIBRES', texto: `Crotales (${libres.length})` },
          ]}
        />
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={vista === 'LIBRES' ? 'Buscar crotal' : 'Buscar por cifras, nombre o raza'}
          aria-label="Buscar en mi ganadería"
          className="h-14 w-full rounded-lg border border-linea px-4 text-xl outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
        />
        {vista !== 'LIBRES' && lista.length > 0 && <p className="-mt-3 text-sm text-gris">Toca un animal para ver su ficha.</p>}

        {vista === 'LIBRES' ? (
          libresFiltrados.length === 0 ? (
            <p className="text-base text-gris">No hay crotales sin asignar.</p>
          ) : (
            <ul className="divide-y divide-linea rounded-xl border border-linea">
              {libresFiltrados.map((c) => (
                <li key={c} className="flex items-baseline justify-between px-4 py-3">
                  <span className="font-mono text-xl font-bold">…{c.slice(-4)}</span>
                  <span className="font-mono text-sm text-gris">{c}</span>
                </li>
              ))}
            </ul>
          )
        ) : lista.length === 0 ? (
          <p className="text-base text-gris">No hay animales{texto ? ' con esa búsqueda' : ''}.</p>
        ) : (
          <ul className="divide-y divide-linea rounded-xl border border-linea">
            {lista.map((a) => (
              <li key={a.crotal}>
                <button type="button" onClick={() => setAbierto(a)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-fondo">
                  <span className="w-16 shrink-0 font-mono text-xl font-bold">…{a.crotal.slice(-4)}</span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-base font-semibold">
                      {nombreDe(a)}
                      <span className="font-normal text-gris"> · {a.raza ?? 'Sin raza'}</span>
                    </span>
                    <span className="truncate text-sm text-gris">
                      {[a.sexo, edadTexto(a.nacimiento), a.estado === 'BAJA' ? a.motivoBaja : undefined].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <Icono nombre="derecha" className="h-5 w-5 shrink-0 text-gris" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Cuerpo>

      {abierto && (
        <FichaAnimal
          animal={abierto}
          registros={registros}
          origenCenso={origenCenso}
          onAbrir={setAbierto}
          onVerRegistro={onVerRegistro}
          onCerrar={() => setAbierto(null)}
        />
      )}
    </Pantalla>
  );
}
