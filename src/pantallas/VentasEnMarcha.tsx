import { useState } from 'react';
import { useCenso } from '../censo';
import { Icono } from '../iconos';
import type { Registro } from '../storage';
import { accionGanadero, ESTADOS_VENTA, estadoDe, infoEstado, ventaArchivada, ventaCerrada } from '../ventas';
import { NOMBRE_MODO } from './textos';

export interface AccionesVenta {
  onVer: (id: string) => void;
  onAvanzar: (id: string) => void;
  onRetroceder: (id: string) => void;
  onBorrar: (id: string) => void;
  onArchivar: (ids: string[]) => void;
}

/** Una vaca sobre un círculo del color del estado; con varias vacas, 2 círculos superpuestos. */
function IconoVacas({ r }: { r: Registro }) {
  const punto = infoEstado(estadoDe(r)).punto;
  const circulo = `flex h-12 w-12 items-center justify-center rounded-full border-2 border-white text-white shadow ${punto}`;
  if (r.crotales.length <= 1) {
    return (
      <span className={`shrink-0 ${circulo}`} aria-hidden>
        <Icono nombre="vaca" className="h-8 w-8" />
      </span>
    );
  }
  return (
    <span className="relative h-12 w-16 shrink-0" aria-hidden>
      <span className={`absolute top-0 left-0 brightness-90 ${circulo}`}>
        <Icono nombre="vaca" className="h-8 w-8" />
      </span>
      <span className={`absolute top-0 right-0 ${circulo}`}>
        <Icono nombre="vaca" className="h-8 w-8" />
      </span>
    </span>
  );
}

/** Operación del trámite: Mercado, Particular o Matadero. */
const operacion = (r: Registro) => (r.tipo === 'MATADERO' ? 'Matadero' : r.modo ? NOMBRE_MODO[r.modo] : 'Venta');

/** Lugar de destino: el mercado, la ganadería que compra o el matadero (con su localidad). */
function destinoDe(r: Registro): string {
  const d = r.datos;
  if (r.tipo === 'MATADERO') {
    return [d.Matadero, d['Localidad matadero'] && `(${d['Localidad matadero']})`].filter(Boolean).join(' ');
  }
  return d.Mercado ?? d.Comprador ?? d['Explotación destino'] ?? '';
}

/**
 * Una fila por trámite: vaca(s) del color del estado, operación y destino, vacas, transportista, estado y,
 * si toca, el botón del siguiente paso. Al tocar la fila se abre su ficha completa.
 */
function FilaTramite({ r, acciones }: { r: Registro; acciones: AccionesVenta }) {
  const { animales } = useCenso();
  const estado = estadoDe(r);
  const info = infoEstado(estado);
  const accion = r.archivada ? null : accionGanadero(estado);
  const vacas =
    r.crotales.length > 1
      ? `${r.crotales.length} vacas`
      : [r.crotales[0]?.slice(-4), animales.find((a) => a.crotal === r.crotales[0])?.nombre].filter(Boolean).join(' · ');

  return (
    <li className="flex flex-col gap-2 py-3 first:pt-1 last:pb-1">
      <button
        type="button"
        onClick={() => acciones.onVer(r.id)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left active:bg-fondo"
      >
        <IconoVacas r={r} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="line-clamp-2 text-base leading-tight font-bold text-tinta">
            {operacion(r)} · <span className="font-semibold">{destinoDe(r)}</span>
          </span>
          <span className="truncate text-sm text-gris">
            <span className={r.crotales.length > 1 ? 'font-semibold text-tinta' : 'font-mono font-semibold text-tinta'}>
              {vacas}
            </span>
            {r.datos.Transporte && <> · 🚚 {r.datos.Transporte}</>}
          </span>
          <span className="flex items-center gap-1.5 text-sm leading-tight font-medium text-tinta">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${info.punto}`} aria-hidden />
            <span className="truncate">{r.archivada ? 'Archivado' : info.corto}</span>
          </span>
        </span>
      </button>
      {accion === 'CONFIRMAR_SALIDA' && (
        <button
          type="button"
          onClick={() => acciones.onAvanzar(r.id)}
          className={`ml-[3.75rem] h-11 rounded-xl px-3 text-base font-bold shadow active:opacity-85 ${infoEstado('ENVIADA').pastilla}`}
        >
          Confirmar salida
        </button>
      )}
      {accion === 'ARCHIVAR' && (
        <button
          type="button"
          onClick={() => acciones.onArchivar([r.id])}
          className={`ml-[3.75rem] h-11 rounded-xl px-3 text-base font-bold shadow active:opacity-85 ${infoEstado('BAJA_CONFIRMADA').pastilla}`}
        >
          Archivar
        </button>
      )}
    </li>
  );
}

const orden = (r: Registro) => ESTADOS_VENTA.findIndex((e) => e.id === estadoDe(r));

function ListaTramites({ tramites, acciones }: { tramites: Registro[]; acciones: AccionesVenta }) {
  return (
    <ul className="divide-y divide-linea rounded-xl border border-linea bg-white px-3 py-2">
      {[...tramites]
        .sort((a, b) => orden(a) - orden(b))
        .map((r) => (
          <FilaTramite key={r.id} r={r} acciones={acciones} />
        ))}
    </ul>
  );
}

/** Trámites en curso (ventas o bajas a matadero), uno por fila, y plegado «Históricos» con los archivados. */
export function VentasEnMarcha({
  registros,
  acciones,
  tipo = 'VENTA',
  titulo: tituloPropio,
  resumen = false,
}: {
  registros: Registro[];
  acciones: AccionesVenta;
  tipo?: 'VENTA' | 'MATADERO';
  /** Título del apartado (por defecto «Ventas en curso» / «Bajas a matadero en curso»). */
  titulo?: string;
  /** En la pantalla de inicio: sin Históricos ni textos de ayuda. */
  resumen?: boolean;
}) {
  const [verHistorico, setVerHistorico] = useState(false);
  const tramites = registros.filter((r) => r.tipo === tipo);
  const titulo = tituloPropio ?? (tipo === 'MATADERO' ? 'Bajas a matadero en curso' : 'Ventas en curso');
  const enCurso = tramites.filter((r) => !ventaArchivada(r));
  const historico = tramites.filter(ventaArchivada);
  const cerradas = tramites.filter(ventaCerrada);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="flex items-center justify-between text-base font-semibold tracking-wide text-gris uppercase">
          {titulo}
          {enCurso.length > 0 && (
            <span className="rounded-full bg-tinta px-2.5 py-0.5 text-sm text-white">{enCurso.length}</span>
          )}
        </h2>
        {enCurso.length === 0 ? (
          <p className="rounded-xl border border-linea bg-white p-4 text-base text-gris">
            No hay {tipo === 'MATADERO' ? 'bajas a matadero' : 'ventas'} en curso.
          </p>
        ) : (
          <ListaTramites tramites={enCurso} acciones={acciones} />
        )}
        {cerradas.length > 0 && (
          <button
            type="button"
            onClick={() => acciones.onArchivar(cerradas.map((r) => r.id))}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-marca px-3 py-2 text-base leading-tight font-bold text-amarillo shadow-md active:opacity-85"
          >
            <Icono nombre="ok" /> Archivar todos los casos cerrados ({cerradas.length})
          </button>
        )}
        {!resumen && enCurso.length > 0 && <p className="text-sm text-gris">Toca un trámite para ver su ficha completa.</p>}
      </section>

      {!resumen && historico.length > 0 && (
        <section className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setVerHistorico((v) => !v)}
            className="flex items-center justify-between text-left text-base font-semibold tracking-wide text-gris uppercase"
            aria-expanded={verHistorico}
          >
            Históricos ({historico.length})
            <Icono nombre="derecha" className={`h-5 w-5 transition-transform ${verHistorico ? 'rotate-90' : ''}`} />
          </button>
          {verHistorico && <ListaTramites tramites={historico} acciones={acciones} />}
        </section>
      )}
    </div>
  );
}
