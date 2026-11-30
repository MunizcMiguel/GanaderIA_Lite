import { Icono } from '../iconos';
import type { Registro } from '../storage';
import { fechaBonita } from '../util';
import { ESTADOS_VENTA, estadoDe, infoEstado, siguienteEstado } from '../ventas';

/** Pasos del trámite de una venta, con el actual resaltado y un botón para pasar al siguiente. */
export function SeguimientoVenta({
  registro,
  onAvanzar,
  onRetroceder,
}: {
  registro: Registro;
  onAvanzar: () => void;
  onRetroceder: () => void;
}) {
  const actual = estadoDe(registro);
  const iActual = ESTADOS_VENTA.findIndex((e) => e.id === actual);
  const siguiente = siguienteEstado(actual);
  const fechaDe = (id: string) => registro.pasos?.find((p) => p.estado === id)?.fecha;

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-linea p-4">
      <h2 className="text-base font-semibold tracking-wide text-gris uppercase">Estado de la venta</h2>

      <ol className="flex flex-col">
        {ESTADOS_VENTA.map((e, i) => {
          const hecho = i <= iActual;
          const esActual = i === iActual;
          const fecha = fechaDe(e.id);
          return (
            <li key={e.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                    hecho ? `${e.punto} border-transparent` : 'border-linea bg-white'
                  } ${esActual ? 'ring-4 ring-black/10' : ''}`}
                >
                  {hecho && i < iActual && <Icono nombre="ok" className={`h-4 w-4 ${e.id === 'GUIA_TRAMITE' ? 'text-tinta' : 'text-white'}`} />}
                </span>
                {i < ESTADOS_VENTA.length - 1 && (
                  <span className={`w-0.5 flex-1 ${i < iActual ? 'bg-gris/40' : 'bg-linea'}`} />
                )}
              </div>
              <div className="flex flex-col pb-4">
                <span className={`text-base leading-tight ${esActual ? 'font-bold text-tinta' : hecho ? 'text-tinta' : 'text-gris'}`}>
                  {e.etiqueta}
                </span>
                {hecho && fecha && <span className="text-sm text-gris">{fechaBonita(fecha)}</span>}
              </div>
            </li>
          );
        })}
      </ol>

      {siguiente ? (
        <button
          type="button"
          onClick={onAvanzar}
          className={`h-16 rounded-2xl px-3 text-lg leading-tight font-bold shadow-md active:opacity-85 ${infoEstado(siguiente).pastilla}`}
        >
          {infoEstado(siguiente).accion}
          {siguiente === 'BAJA_CONFIRMADA' && <span className="block text-sm font-medium opacity-80">Pasa al histórico</span>}
        </button>
      ) : (
        <p className="flex items-center justify-center gap-2 rounded-2xl bg-marca py-3 text-lg font-bold text-amarillo">
          <Icono nombre="ok" /> Venta terminada · en el histórico
        </p>
      )}

      {iActual > 0 && (
        <button type="button" onClick={onRetroceder} className="self-center py-1 text-sm font-medium text-gris underline">
          Deshacer último paso
        </button>
      )}
    </section>
  );
}
