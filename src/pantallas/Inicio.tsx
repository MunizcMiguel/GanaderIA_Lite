import { useState } from 'react';
import { PLAZO_NOTIFICAR_DIAS } from '../datos';
import type { Registro, TipoRegistro } from '../storage';
import { TEMA } from '../ui';
import { diasEntre, fechaBonita, hoyIso } from '../util';
import { COLOR_TIPO, ICONO_TIPO, NOMBRE_MODO, NOMBRE_TIPO } from './textos';

const BOTONES: TipoRegistro[] = ['NACIMIENTO', 'VENTA', 'MATADERO', 'DESAPARICION'];

export function Inicio({
  registros,
  onAbrir,
  onVerRegistro,
  onAjustes,
}: {
  registros: Registro[];
  onAbrir: (t: TipoRegistro) => void;
  onVerRegistro: (id: string) => void;
  onAjustes: () => void;
}) {
  const [verHechos, setVerHechos] = useState(false);
  const pendientes = registros.filter((r) => !r.hechoEnRemoWeb);
  const hechos = registros.filter((r) => r.hechoEnRemoWeb);

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-[#f4f6f1]">
      <header className="flex items-center justify-between bg-[#0f3d2e] px-4 py-3 text-white">
        <h1 className="text-2xl font-extrabold">
          GanaderIA <span className="text-yellow-300">Lite</span>
        </h1>
        <button
          type="button"
          onClick={onAjustes}
          aria-label="Ajustes"
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-3xl active:bg-white/30"
        >
          ⚙️
        </button>
      </header>

      <main className="flex flex-col gap-6 px-4 py-5">
        <div className="grid grid-cols-2 gap-4">
          {BOTONES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onAbrir(t)}
              className={`${TEMA[COLOR_TIPO[t]].fondo} flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl p-3 text-white shadow-lg active:scale-95`}
            >
              <span className="text-6xl" aria-hidden>
                {ICONO_TIPO[t]}
              </span>
              <span className="text-xl font-extrabold leading-tight sm:text-2xl">{NOMBRE_TIPO[t]}</span>
            </button>
          ))}
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-bold">
            Por pasar a RemoWeb {pendientes.length > 0 && <span className="text-rose-700">({pendientes.length})</span>}
          </h2>
          {pendientes.length === 0 ? (
            <p className="rounded-2xl bg-white p-4 text-lg text-slate-600">✓ No tienes nada pendiente.</p>
          ) : (
            pendientes.map((r) => <Tarjeta key={r.id} r={r} onClick={() => onVerRegistro(r.id)} />)
          )}
        </section>

        {hechos.length > 0 && (
          <section className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setVerHechos((v) => !v)}
              className="text-left text-lg font-semibold text-slate-600 underline"
            >
              {verHechos ? 'Ocultar' : 'Ver'} ya pasados ({hechos.length})
            </button>
            {verHechos && hechos.map((r) => <Tarjeta key={r.id} r={r} onClick={() => onVerRegistro(r.id)} />)}
          </section>
        )}
      </main>
    </div>
  );
}

function Tarjeta({ r, onClick }: { r: Registro; onClick: () => void }) {
  const color = COLOR_TIPO[r.tipo];
  const conPlazo = !r.hechoEnRemoWeb && (r.tipo === 'NACIMIENTO' || r.tipo === 'DESAPARICION');
  const quedan = PLAZO_NOTIFICAR_DIAS - diasEntre(r.fecha, hoyIso());
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 rounded-2xl border-l-8 ${TEMA[color].borde} bg-white p-4 text-left shadow-sm active:bg-slate-50`}
    >
      <span className="text-4xl" aria-hidden>
        {ICONO_TIPO[r.tipo]}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-lg font-bold">
          {NOMBRE_TIPO[r.tipo]}
          {r.modo ? ` · ${NOMBRE_MODO[r.modo]}` : ''}
        </span>
        <span className="truncate font-mono text-base text-slate-700">
          {r.crotales.length > 1 ? `${r.crotales.length} animales` : r.crotales[0]?.slice(-4)}
          {' · '}
          {fechaBonita(r.fecha)}
        </span>
      </span>
      {conPlazo && (
        <span
          className={`shrink-0 rounded-xl px-3 py-1 text-center text-base font-extrabold ${
            quedan <= 2 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {quedan >= 0 ? `${quedan} d` : 'Tarde'}
        </span>
      )}
    </button>
  );
}
