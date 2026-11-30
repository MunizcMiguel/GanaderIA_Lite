import { useState } from 'react';
import { Icono } from '../iconos';
import type { Registro } from '../storage';
import { fechaBonita } from '../util';
import { ESTADOS_VENTA, estadoDe, infoEstado, ventaTerminada } from '../ventas';
import { NOMBRE_MODO } from './textos';

function FilaVenta({ r, onClick }: { r: Registro; onClick: () => void }) {
  const info = infoEstado(estadoDe(r));
  const destino = r.datos.Mercado ?? r.datos.Comprador ?? r.datos['Explotación destino'] ?? '';
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-stretch text-left active:bg-fondo">
        <span className={`w-2 shrink-0 ${info.punto}`} aria-hidden />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5 px-4 py-3">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-lg font-semibold">
              {r.crotales.length > 1 ? `${r.crotales.length} animales` : `Crotal …${r.crotales[0]?.slice(-4)}`}
            </span>
            <span className="shrink-0 text-sm text-gris">{fechaBonita(r.fecha)}</span>
          </span>
          <span className="truncate text-sm text-gris">
            {r.modo ? NOMBRE_MODO[r.modo] : ''}
            {destino ? ` · ${destino}` : ''}
          </span>
          <span className={`self-start rounded-full px-2.5 py-0.5 text-sm font-semibold ${info.pastilla}`}>
            {info.etiqueta}
          </span>
        </span>
        <span className="flex items-center pr-3 text-gris">
          <Icono nombre="derecha" className="h-5 w-5" />
        </span>
      </button>
    </li>
  );
}

/** Ventas en marcha (con su estado en color) y, plegado, el histórico de las ya terminadas. */
export function VentasEnMarcha({ registros, onVer }: { registros: Registro[]; onVer: (id: string) => void }) {
  const [verHistorico, setVerHistorico] = useState(false);
  const ventas = registros.filter((r) => r.tipo === 'VENTA');
  const enMarcha = ventas.filter((r) => !ventaTerminada(r));
  const historico = ventas.filter(ventaTerminada);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold tracking-wide text-gris uppercase">Ventas en marcha</h2>
        {enMarcha.length === 0 ? (
          <p className="rounded-xl border border-linea p-4 text-base text-gris">No hay ventas en marcha.</p>
        ) : (
          <ul className="divide-y divide-linea overflow-hidden rounded-xl border border-linea bg-white">
            {enMarcha.map((r) => (
              <FilaVenta key={r.id} r={r} onClick={() => onVer(r.id)} />
            ))}
          </ul>
        )}
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gris" aria-label="Leyenda de colores">
          {ESTADOS_VENTA.map((e) => (
            <li key={e.id} className="flex items-center gap-1.5">
              <span className={`h-3 w-3 rounded-full ${e.punto}`} aria-hidden />
              {e.accion}
            </li>
          ))}
        </ul>
      </section>

      {historico.length > 0 && (
        <section className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setVerHistorico((v) => !v)}
            className="flex items-center justify-between text-left text-base font-semibold tracking-wide text-gris uppercase"
            aria-expanded={verHistorico}
          >
            Histórico de ventas ({historico.length})
            <Icono nombre="derecha" className={`h-5 w-5 transition-transform ${verHistorico ? 'rotate-90' : ''}`} />
          </button>
          {verHistorico && (
            <ul className="divide-y divide-linea overflow-hidden rounded-xl border border-linea bg-white">
              {historico.map((r) => (
                <FilaVenta key={r.id} r={r} onClick={() => onVer(r.id)} />
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
