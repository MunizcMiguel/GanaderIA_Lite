import { useState } from 'react';
import { GRUPOS_TRAMITES, NO_GESTIONA, type TramiteEntidad } from '../entidad';

/** Otros trámites con los que suele ayudar una entidad colaboradora: cada ficha explica qué es y abre el chat con los técnicos. */
export function OtrosTramites({
  onPedir,
  onIr,
}: {
  onPedir: (titulo: string) => void;
  onIr: (destino: NonNullable<TramiteEntidad['enApp']>['destino']) => void;
}) {
  const [abierto, setAbierto] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-6">
      <p className="text-base text-gris">
        Además de la PAC, muchas entidades colaboradoras ayudan con estos trámites. Toca uno para ver qué hace falta y pedir ayuda a
        sus técnicos. Lo que ofrece cada entidad puede variar: confírmalo con la tuya.
      </p>
      {GRUPOS_TRAMITES.map((g) => (
        <section key={g.titulo} className="flex flex-col gap-2">
          <h2 className="text-sm font-bold tracking-wide text-gris uppercase">
            {g.emoji} {g.titulo}
          </h2>
          <ul className="flex flex-col divide-y divide-linea overflow-hidden rounded-2xl border border-linea bg-white">
            {g.tramites.map((t) => {
              const ver = abierto === t.id;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => setAbierto(ver ? null : t.id)}
                    aria-expanded={ver}
                    className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left active:bg-marca-claro"
                  >
                    <span className="flex flex-1 flex-col leading-tight">
                      <span className="text-lg font-bold text-tinta">{t.titulo}</span>
                      {!ver && <span className="line-clamp-1 text-sm text-gris">{t.texto}</span>}
                    </span>
                    <span className={`text-xl text-gris transition-transform ${ver ? 'rotate-90' : ''}`}>›</span>
                  </button>
                  {ver && (
                    <div className="flex flex-col gap-3 px-4 pb-4">
                      <p className="text-base">{t.texto}</p>
                      <div className="rounded-xl bg-fondo p-3">
                        <span className="text-sm font-bold text-gris uppercase">Suele hacer falta</span>
                        <ul className="mt-1 list-disc pl-5 text-base">
                          {t.documentos.map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                      </div>
                      <button
                        type="button"
                        onClick={() => onPedir(t.titulo)}
                        className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-marca px-4 text-lg font-bold text-amarillo active:bg-marca-oscuro"
                      >
                        💬 Pedir ayuda a un técnico
                      </button>
                      {t.enApp && (
                        <button
                          type="button"
                          onClick={() => onIr(t.enApp!.destino)}
                          className="min-h-12 rounded-xl border border-marca px-4 font-semibold text-marca active:bg-marca-claro"
                        >
                          {t.enApp.texto}
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <section className="flex flex-col gap-2 rounded-2xl border border-dashed border-linea p-4">
        <h2 className="text-sm font-bold tracking-wide text-gris uppercase">🚫 Esto no lo lleva la entidad</h2>
        {NO_GESTIONA.map((n) => (
          <p key={n.titulo} className="text-base">
            <b>{n.titulo}:</b> {n.texto}
          </p>
        ))}
      </section>
    </div>
  );
}
