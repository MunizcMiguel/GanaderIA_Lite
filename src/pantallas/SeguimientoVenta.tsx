import { Icono } from '../iconos';
import type { Registro } from '../storage';
import { fechaBonita } from '../util';
import type { EstadoVenta } from '../storage';
import { accionGanadero, ESTADOS_VENTA, estadoDe, infoEstado } from '../ventas';

/**
 * Lo que puede hacer el ganadero según el estado de la venta: confirmar la salida (guía aprobada),
 * archivar el trámite (baja tramitada) o, en los demás, solo esperar a RemoWeb / la Consejería.
 */
export function AccionesEstadoVenta({
  estado,
  archivada,
  onConfirmarSalida,
  onDeshacerSalida,
  onArchivar,
}: {
  estado: EstadoVenta;
  archivada?: boolean;
  onConfirmarSalida: () => void;
  onDeshacerSalida: () => void;
  onArchivar: () => void;
}) {
  if (archivada) {
    return (
      <p className="flex items-center justify-center gap-2 rounded-2xl bg-marca py-3 text-lg font-bold text-amarillo">
        <Icono nombre="ok" /> Trámite archivado · en Históricos
      </p>
    );
  }
  const accion = accionGanadero(estado);
  const espera = infoEstado(estado).espera;
  return (
    <div className="flex flex-col gap-3">
      {accion === 'CONFIRMAR_SALIDA' && (
        <button
          type="button"
          onClick={onConfirmarSalida}
          className={`flex min-h-16 flex-col items-center justify-center rounded-2xl px-3 py-2 text-lg leading-tight font-bold shadow-md active:opacity-85 ${infoEstado('ENVIADA').pastilla}`}
        >
          Confirmar salida
          <span className="text-sm font-medium opacity-90">El animal fue recogido por el transporte</span>
        </button>
      )}
      {accion === 'ARCHIVAR' && (
        <button
          type="button"
          onClick={onArchivar}
          className={`flex min-h-16 items-center justify-center gap-2 rounded-2xl px-3 py-2 text-lg leading-tight font-bold shadow-md active:opacity-85 ${infoEstado('BAJA_CONFIRMADA').pastilla}`}
        >
          <Icono nombre="ok" /> Archivar trámite
        </button>
      )}
      {espera && (
        <p className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-linea px-3 py-3 text-center text-base text-gris">
          <Icono nombre="reloj" className="h-5 w-5 shrink-0" /> {espera}
        </p>
      )}
      {estado === 'ENVIADA' && (
        <button type="button" onClick={onDeshacerSalida} className="self-center py-1 text-sm font-medium text-gris underline">
          Deshacer «Confirmar salida»
        </button>
      )}
    </div>
  );
}

/** Pasos del trámite de una venta, con el actual resaltado y un botón para pasar al siguiente. */
export function SeguimientoVenta({
  registro,
  onAvanzar,
  onRetroceder,
  onArchivar,
}: {
  registro: Registro;
  onAvanzar: () => void;
  onRetroceder: () => void;
  onArchivar: () => void;
}) {
  const actual = estadoDe(registro);
  const iActual = ESTADOS_VENTA.findIndex((e) => e.id === actual);
  const fechaDe = (id: string) => registro.pasos?.find((p) => p.estado === id)?.fecha;

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-linea p-4">
      <h2 className="text-base font-semibold tracking-wide text-gris uppercase">{registro.tipo === 'MATADERO' ? 'Estado de la baja a matadero' : 'Estado de la venta'}</h2>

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
                  {hecho && i < iActual && <Icono nombre="ok" className="h-4 w-4 text-white" />}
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

      <AccionesEstadoVenta
        estado={actual}
        archivada={registro.archivada}
        onConfirmarSalida={onAvanzar}
        onDeshacerSalida={onRetroceder}
        onArchivar={onArchivar}
      />
    </section>
  );
}
