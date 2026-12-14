import { useState } from 'react';
import { buscarExpedientes, NOMBRE_TRAMITE, ORDEN_TRAMITES, textoDocumento, type Coincidencia, type Expediente } from '../archivos';
import { Icono } from '../iconos';
import { descargarArchivo } from '../remoweb';
import type { Registro, TipoRegistro } from '../storage';
import { Cabecera, Cuerpo, Opciones, Pantalla } from '../ui';
import { fechaBonita } from '../util';
import { conTramite, estadoDe, infoEstado } from '../ventas';
import { ICONO_TIPO, NOMBRE_MODO, NOMBRE_TIPO } from './textos';

type FiltroEstado = 'TODOS' | 'CURSO' | 'TERMINADOS';

/** Punto de color: el del estado en ventas y matadero; verde si ya está comunicado, rojo si falta. */
function colorEstado(e: Expediente): string {
  const r = e.registro;
  if (conTramite(r)) return infoEstado(estadoDe(r)).punto;
  return r.hechoEnRemoWeb ? 'bg-estado-verde' : 'bg-estado-rojo';
}

function FilaExpediente({ c, onAbrir }: { c: Coincidencia; onAbrir: (e: Expediente) => void }) {
  const e = c.expediente;
  const r = e.registro;
  const animales = r.crotales.length > 1 ? `${r.crotales.length} animales` : `Crotal …${r.crotales[0]?.slice(-4) ?? ''}`;
  return (
    <li>
      <button type="button" onClick={() => onAbrir(e)} className="flex w-full items-start gap-3 px-4 py-3 text-left active:bg-fondo">
        <Icono nombre={ICONO_TIPO[r.tipo]} className="mt-0.5 h-7 w-7 shrink-0 text-marca" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-base leading-tight font-bold">
            {NOMBRE_TIPO[r.tipo]}
            {r.modo ? <span className="font-medium text-gris"> · {NOMBRE_MODO[r.modo]}</span> : null}
          </span>
          <span className="font-mono text-xs text-gris">{e.numero}</span>
          <span className="text-sm text-gris">
            {animales} · {fechaBonita(r.fecha)} · {e.documentos.length} {e.documentos.length === 1 ? 'documento' : 'documentos'}
          </span>
          <span className="flex items-center gap-1.5 text-sm font-medium">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${colorEstado(e)}`} aria-hidden />
            {e.estado}
          </span>
          {c.donde.length > 0 && (
            <span className="mt-1 flex flex-wrap gap-1">
              {c.donde.slice(0, 3).map((d) => (
                <span key={d} className="rounded-md bg-amarillo/40 px-1.5 py-0.5 text-xs font-semibold text-tinta">
                  {d}
                </span>
              ))}
            </span>
          )}
        </span>
        <Icono nombre="derecha" className="mt-1 h-5 w-5 shrink-0 text-gris" />
      </button>
    </li>
  );
}

/** Ficha de un expediente: datos, documentos (para descargar) y enlace a la ficha del trámite. */
function DetalleExpediente({ e, onVer, onVolver }: { e: Expediente; onVer: (id: string) => void; onVolver: () => void }) {
  const r = e.registro;
  return (
    <Pantalla>
      <Cabecera titulo={e.numero} subtitulo={e.tramite} onVolver={onVolver} />
      <Cuerpo>
        <div className="flex items-center gap-2 rounded-xl border border-linea px-4 py-3">
          <span className={`h-3 w-3 shrink-0 rounded-full ${colorEstado(e)}`} aria-hidden />
          <span className="text-base font-semibold">{e.estado}</span>
        </div>
        <dl className="divide-y divide-linea rounded-xl border border-linea bg-white">
          {[
            ['Trámite', `${NOMBRE_TIPO[r.tipo]}${r.modo ? ' · ' + NOMBRE_MODO[r.modo] : ''}`],
            ['Fecha', fechaBonita(r.fecha)],
            [r.crotales.length > 1 ? 'Crotales' : 'Crotal', r.crotales.join('\n')],
            ...Object.entries(r.datos),
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col px-4 py-2">
              <dt className="text-sm text-gris">{k}</dt>
              <dd className={`text-base whitespace-pre-line ${/^ES\d/.test(v) ? 'font-mono' : 'font-semibold'}`}>{v}</dd>
            </div>
          ))}
        </dl>

        <section className="flex flex-col gap-2">
          <h2 className="text-base font-semibold tracking-wide text-gris uppercase">Documentos ({e.documentos.length})</h2>
          <ul className="divide-y divide-linea rounded-xl border border-linea bg-white">
            {e.documentos.map((d) => (
              <li key={d.nombre} className="flex items-center gap-3 px-4 py-3">
                <Icono nombre="carpeta" className="h-6 w-6 shrink-0 text-marca" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-base leading-tight font-semibold">{d.nombre}</span>
                  <span className="text-sm text-gris">
                    {d.fecha ? fechaBonita(d.fecha) : ''}
                    {d.enviado ? '' : `${d.fecha ? ' · ' : ''}Pendiente de enviar`}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={`Descargar ${d.nombre}`}
                  onClick={() =>
                    descargarArchivo(
                      `${e.numero}-${d.nombre.toLowerCase().replace(/[^a-z0-9áéíóúñ]+/gi, '-')}.txt`,
                      textoDocumento(e, d),
                      'text/plain;charset=utf-8',
                    )
                  }
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-linea text-marca active:bg-fondo"
                >
                  <Icono nombre="descargar" className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ul>
          <p className="text-sm text-gris">
            Por ahora cada documento es un resumen generado por la app. Cuando GanaderIA descargue los archivos oficiales de
            RemoWeb, aparecerán aquí mismo.
          </p>
        </section>

        <button
          type="button"
          onClick={() => onVer(r.id)}
          className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro"
        >
          Ver ficha del trámite
        </button>
      </Cuerpo>
    </Pantalla>
  );
}

/**
 * Archivos RemoWeb: el histórico de expedientes de los trámites, agrupados por trámite, con un buscador general
 * (crotal o sus últimas cifras, nº de expediente, CEA, mercado, comprador, matadero…) y filtros por trámite y estado.
 */
export function ArchivosRemoweb({
  registros,
  onVer,
  onVolver,
}: {
  registros: Registro[];
  onVer: (id: string) => void;
  onVolver: () => void;
}) {
  const [texto, setTexto] = useState('');
  const [tramite, setTramite] = useState<TipoRegistro | 'TODOS'>('TODOS');
  const [estado, setEstado] = useState<FiltroEstado>('TODOS');
  const [abierto, setAbierto] = useState<Expediente | null>(null);

  if (abierto) return <DetalleExpediente e={abierto} onVer={onVer} onVolver={() => setAbierto(null)} />;

  const todos = buscarExpedientes(registros, '');
  const encontrados = buscarExpedientes(registros, texto).filter(
    (c) =>
      (tramite === 'TODOS' || c.expediente.registro.tipo === tramite) &&
      (estado === 'TODOS' || (estado === 'TERMINADOS') === c.expediente.terminado),
  );
  const cuenta = (t: TipoRegistro) => todos.filter((c) => c.expediente.registro.tipo === t).length;
  const buscando = texto.trim() !== '';

  return (
    <Pantalla>
      <Cabecera titulo="Archivos RemoWeb" subtitulo={`${todos.length} expedientes`} onVolver={onVolver} />
      <Cuerpo>
        <div className="relative">
          <Icono nombre="buscar" className="pointer-events-none absolute top-1/2 left-3 h-6 w-6 -translate-y-1/2 text-gris" />
          <input
            type="text"
            inputMode="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Crotal, expediente, CEA…"
            aria-label="Buscar en los archivos de RemoWeb"
            className="h-14 w-full rounded-2xl border-2 border-marca bg-white pr-12 pl-11 text-lg outline-none focus:ring-2 focus:ring-marca/25"
          />
          {texto && (
            <button
              type="button"
              onClick={() => setTexto('')}
              aria-label="Borrar la búsqueda"
              className="absolute top-1/2 right-2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-gris"
            >
              <Icono nombre="cerrar" />
            </button>
          )}
        </div>
        {!buscando && (
          <p className="-mt-2 text-sm text-gris">Escribe un crotal (o sus 4 últimas cifras), un nº de expediente, un CEA, un mercado, un comprador…</p>
        )}

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filtrar por trámite">
          {(['TODOS', ...ORDEN_TRAMITES.filter((t) => cuenta(t) > 0)] as const).map((t) => {
            const on = tramite === t;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setTramite(t)}
                className={`shrink-0 rounded-full border-2 px-3 py-1.5 text-sm font-semibold ${on ? 'border-marca bg-marca text-amarillo' : 'border-linea bg-white text-tinta'}`}
              >
                {t === 'TODOS' ? `Todos (${todos.length})` : `${NOMBRE_TRAMITE[t]} (${cuenta(t)})`}
              </button>
            );
          })}
        </div>
        <Opciones
          columnas={3}
          valor={estado}
          onCambio={setEstado}
          opciones={[
            { valor: 'TODOS', texto: 'Todos' },
            { valor: 'CURSO', texto: 'En curso' },
            { valor: 'TERMINADOS', texto: 'Terminados' },
          ]}
        />

        {encontrados.length === 0 ? (
          <p className="rounded-xl border border-linea p-4 text-base text-gris">
            {buscando ? `No hay nada con «${texto.trim()}».` : 'No hay expedientes con estos filtros.'}
          </p>
        ) : buscando ? (
          <section className="flex flex-col gap-2">
            <h2 className="text-base font-semibold tracking-wide text-gris uppercase">
              {encontrados.length} {encontrados.length === 1 ? 'resultado' : 'resultados'}
            </h2>
            <ul className="divide-y divide-linea rounded-xl border border-linea bg-white">
              {encontrados.map((c) => (
                <FilaExpediente key={c.expediente.registro.id} c={c} onAbrir={setAbierto} />
              ))}
            </ul>
          </section>
        ) : (
          ORDEN_TRAMITES.map((t) => {
            const grupo = encontrados.filter((c) => c.expediente.registro.tipo === t);
            if (!grupo.length) return null;
            return (
              <details key={t} open className="group flex flex-col gap-2">
                <summary className="flex cursor-pointer list-none items-center justify-between py-1 text-base font-semibold tracking-wide text-gris uppercase">
                  <span className="flex items-center gap-2">
                    <Icono nombre={ICONO_TIPO[t]} className="h-5 w-5 text-marca" />
                    {NOMBRE_TRAMITE[t]}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="rounded-full bg-tinta px-2.5 py-0.5 text-sm text-white">{grupo.length}</span>
                    <Icono nombre="derecha" className="h-5 w-5 transition-transform group-open:rotate-90" />
                  </span>
                </summary>
                <ul className="mt-2 divide-y divide-linea rounded-xl border border-linea bg-white">
                  {grupo.map((c) => (
                    <FilaExpediente key={c.expediente.registro.id} c={c} onAbrir={setAbierto} />
                  ))}
                </ul>
              </details>
            );
          })
        )}
      </Cuerpo>
    </Pantalla>
  );
}
