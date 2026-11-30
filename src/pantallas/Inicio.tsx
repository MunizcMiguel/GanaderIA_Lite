import { useState } from 'react';
import { PLAZO_NOTIFICAR_DIAS } from '../datos';
import { Icono } from '../iconos';
import type { Registro, TipoRegistro } from '../storage';
import { diasEntre, fechaBonita, hoyIso } from '../util';
import { ICONO_TIPO, NOMBRE_MODO, NOMBRE_TIPO } from './textos';

const BOTONES: TipoRegistro[] = ['NACIMIENTO', 'VENTA', 'MATADERO', 'DESAPARICION'];

export function Inicio({
  registros,
  onAbrir,
  onVerRegistro,
  onAjustes,
  onDictar,
  onSincronizar,
}: {
  registros: Registro[];
  onAbrir: (t: TipoRegistro) => void;
  onVerRegistro: (id: string) => void;
  onAjustes: () => void;
  onDictar: () => void;
  onSincronizar: () => void;
}) {
  const [verHechos, setVerHechos] = useState(false);
  const pendientes = registros.filter((r) => !r.hechoEnRemoWeb);
  const hechos = registros.filter((r) => r.hechoEnRemoWeb);

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-fondo">
      <header className="flex items-center justify-between bg-marca py-3 pr-2 pl-4 text-white">
        <h1 className="text-xl font-semibold tracking-tight">
          GanaderIA <span className="font-normal text-white/75">Lite</span>
        </h1>
        <button
          type="button"
          onClick={onAjustes}
          aria-label="Ajustes"
          className="flex h-12 w-12 items-center justify-center rounded-lg active:bg-white/15"
        >
          <Icono nombre="ajustes" />
        </button>
      </header>

      <main className="flex flex-col gap-8 px-4 pt-6 pb-32">
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold tracking-wide text-gris uppercase">Registrar</h2>
          <div className="grid grid-cols-2 gap-3">
            {BOTONES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onAbrir(t)}
                className="flex aspect-[5/4] flex-col items-start justify-between rounded-xl border border-linea bg-white p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] active:bg-marca-claro"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-marca-claro text-marca">
                  <Icono nombre={ICONO_TIPO[t]} className="h-7 w-7" />
                </span>
                <span className="text-lg font-semibold sm:text-xl">{NOMBRE_TIPO[t]}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="flex items-center justify-between text-base font-semibold tracking-wide text-gris uppercase">
            Pendiente en RemoWeb
            {pendientes.length > 0 && (
              <span className="rounded-full bg-tinta px-2.5 py-0.5 text-sm text-white">{pendientes.length}</span>
            )}
          </h2>
          {pendientes.length === 0 ? (
            <p className="rounded-xl border border-linea bg-white p-4 text-base text-gris">No hay nada pendiente.</p>
          ) : (
            <ul className="divide-y divide-linea overflow-hidden rounded-xl border border-linea bg-white">
              {pendientes.map((r) => (
                <Fila key={r.id} r={r} onClick={() => onVerRegistro(r.id)} />
              ))}
            </ul>
          )}
        </section>

        {hechos.length > 0 && (
          <section className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setVerHechos((v) => !v)}
              className="text-left text-base font-medium text-marca"
            >
              {verHechos ? 'Ocultar' : 'Ver'} ya comunicados ({hechos.length})
            </button>
            {verHechos && (
              <ul className="divide-y divide-linea overflow-hidden rounded-xl border border-linea bg-white">
                {hechos.map((r) => (
                  <Fila key={r.id} r={r} onClick={() => onVerRegistro(r.id)} />
                ))}
              </ul>
            )}
          </section>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-linea bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button
            type="button"
            onClick={onSincronizar}
            className="flex h-16 flex-1 items-center justify-center gap-2 rounded-lg border border-marca px-3 text-base leading-tight font-semibold text-marca active:bg-marca-claro"
          >
            <Icono nombre="sincronizar" className="h-6 w-6 shrink-0" />
            Sincronizar con RemoWeb
          </button>
          <button
            type="button"
            onClick={onDictar}
            aria-label="Dictar por voz"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-alerta text-white shadow-md active:opacity-85"
          >
            <Icono nombre="microfono" className="h-8 w-8" />
          </button>
        </div>
      </nav>
    </div>
  );
}

function Fila({ r, onClick }: { r: Registro; onClick: () => void }) {
  const conPlazo = !r.hechoEnRemoWeb && (r.tipo === 'NACIMIENTO' || r.tipo === 'DESAPARICION');
  const quedan = PLAZO_NOTIFICAR_DIAS - diasEntre(r.fecha, hoyIso());
  const urgente = quedan <= 2;
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-fondo">
        <Icono nombre={ICONO_TIPO[r.tipo]} className="h-6 w-6 shrink-0 text-marca" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-lg font-medium">
            {NOMBRE_TIPO[r.tipo]}
            {r.modo ? <span className="text-gris"> · {NOMBRE_MODO[r.modo]}</span> : null}
          </span>
          <span className="truncate text-sm text-gris">
            {r.crotales.length > 1 ? `${r.crotales.length} animales` : `Crotal …${r.crotales[0]?.slice(-4)}`}
            {' · '}
            {fechaBonita(r.fecha)}
          </span>
        </span>
        {conPlazo && (
          <span
            className={`shrink-0 text-right text-sm font-semibold ${urgente ? 'text-alerta' : 'text-gris'}`}
          >
            {quedan >= 0 ? `${quedan} días` : 'Fuera de plazo'}
          </span>
        )}
        <Icono nombre="derecha" className="h-5 w-5 shrink-0 text-gris" />
      </button>
    </li>
  );
}
