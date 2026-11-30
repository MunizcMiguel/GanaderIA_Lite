import { useState } from "react";
import { useCenso } from "../censo";
import { Icono } from "../iconos";
import type { Registro } from "../storage";
import { fechaBonita } from "../util";
import {
  ESTADOS_VENTA,
  estadoDe,
  infoEstado,
  siglasDestino,
  ventaArchivada,
  ventaCerrada,
} from "../ventas";
import { AccionesEstadoVenta } from "./SeguimientoVenta";
import { NOMBRE_MODO } from "./textos";

export interface AccionesVenta {
  onVer: (id: string) => void;
  onAvanzar: (id: string) => void;
  onRetroceder: (id: string) => void;
  onBorrar: (id: string) => void;
  onArchivar: (ids: string[]) => void;
}

/** Una vaca: icono sobre un círculo del color de su estado, con las 4 cifras y las siglas del destino debajo. */
function VacaVenta({ r, onClick }: { r: Registro; onClick: () => void }) {
  const info = infoEstado(estadoDe(r));
  const crotal = r.crotales[0] ?? "";
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-label={`Crotal ${crotal.slice(-4)}, ${siglasDestino(r)}: ${info.etiqueta}`}
        className="flex w-full flex-col items-center gap-1 rounded-xl py-2 active:bg-fondo"
      >
        <span
          className={`relative flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md ${info.punto}`}
        >
          <Icono nombre="vaca" className="h-10 w-10" />
          {r.crotales.length > 1 && (
            <span className="absolute -top-1 -right-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-tinta px-1 text-xs font-bold text-white">
              {r.crotales.length}
            </span>
          )}
        </span>
        <span className="font-mono text-lg leading-none font-bold">
          {crotal.slice(-4)}
        </span>
        <span className="text-xs leading-none font-semibold tracking-widest text-gris">
          {siglasDestino(r)}
        </span>
      </button>
    </li>
  );
}

/** Ventana de acciones al tocar una vaca: confirmar la salida o archivar (según el estado), ver la ficha o borrar la guía. */
function MenuVenta({
  r,
  acciones,
  onCerrar,
}: {
  r: Registro;
  acciones: AccionesVenta;
  onCerrar: () => void;
}) {
  const { animales } = useCenso();
  const [confirmarBorrar, setConfirmarBorrar] = useState(false);
  const actual = estadoDe(r);
  const info = infoEstado(actual);
  const animal = animales.find((a) => a.crotal === r.crotales[0]);
  const destino =
    r.datos.Mercado ??
    r.datos.Comprador ??
    r.datos["Explotación destino"] ??
    "";
  const hacer = (f: (id: string) => void) => () => {
    f(r.id);
    onCerrar();
  };

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label="Acciones de la venta"
    >
      <div className="mt-auto flex max-h-[92dvh] w-full flex-col gap-4 overflow-y-auto rounded-t-2xl bg-white px-4 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-xl">
        <div className="flex items-center gap-4">
          <span
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-white ${info.punto}`}
          >
            <Icono nombre="vaca" className="h-10 w-10" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="font-mono text-2xl leading-tight font-bold">
              {r.crotales.map((c) => c.slice(-4)).join(" · ")}
            </span>
            <span className="truncate text-base text-gris">
              {[animal?.nombre, r.modo ? NOMBRE_MODO[r.modo] : "", destino]
                .filter(Boolean)
                .join(" · ")}
            </span>
            <span className="text-sm text-gris">
              Sale el {fechaBonita(r.fecha)}
            </span>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="flex h-11 w-11 shrink-0 items-center justify-center self-start rounded-lg text-gris active:bg-fondo"
          >
            <Icono nombre="cerrar" />
          </button>
        </div>

        <p
          className={`rounded-xl px-4 py-2 text-base font-semibold ${info.pastilla}`}
        >
          Ahora: {info.etiqueta}
        </p>

        {confirmarBorrar ? (
          <div className="flex flex-col gap-3 rounded-xl border border-alerta/40 p-4">
            <p className="text-lg font-semibold">
              ¿Borrar {r.tipo === "MATADERO" ? "esta baja" : "esta venta"} y su
              guía?
            </p>
            <p className="text-base text-gris">
              Desaparece de{" "}
              {r.tipo === "MATADERO" ? "las bajas a matadero" : "las ventas"}.
              No se puede deshacer.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={hacer(acciones.onBorrar)}
                className="h-14 rounded-xl bg-alerta text-lg font-bold text-white"
              >
                Sí, borrar
              </button>
              <button
                type="button"
                onClick={() => setConfirmarBorrar(false)}
                className="h-14 rounded-xl border border-linea text-lg font-medium"
              >
                No
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <AccionesEstadoVenta
              estado={actual}
              archivada={r.archivada}
              onConfirmarSalida={hacer(acciones.onAvanzar)}
              onDeshacerSalida={hacer(acciones.onRetroceder)}
              onArchivar={hacer((id) => acciones.onArchivar([id]))}
            />
            <button
              type="button"
              onClick={hacer(acciones.onVer)}
              className="flex h-14 items-center justify-center gap-2 rounded-xl border border-linea text-lg font-medium active:bg-fondo"
            >
              <Icono nombre="agenda" className="h-5 w-5" />
              Ver ficha completa
            </button>
            <button
              type="button"
              onClick={() => setConfirmarBorrar(true)}
              className="flex h-14 items-center justify-center gap-2 rounded-xl border border-alerta/40 text-lg font-semibold text-alerta active:bg-fondo"
            >
              <Icono nombre="cerrar" className="h-5 w-5" />
              Borrar la guía
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Rejilla({
  ventas,
  onElegir,
}: {
  ventas: Registro[];
  onElegir: (r: Registro) => void;
}) {
  return (
    <ul className="grid grid-cols-3 gap-2 min-[400px]:grid-cols-4">
      {ventas.map((r) => (
        <VacaVenta key={r.id} r={r} onClick={() => onElegir(r)} />
      ))}
    </ul>
  );
}

/** Ventas en curso (vacas en círculos del color de su estado) y, plegado, «Históricos» con las archivadas. */
export function VentasEnMarcha({
  registros,
  acciones,
  tipo = "VENTA",
}: {
  registros: Registro[];
  acciones: AccionesVenta;
  tipo?: "VENTA" | "MATADERO";
}) {
  const [verHistorico, setVerHistorico] = useState(false);
  const [abierta, setAbierta] = useState<string | null>(null);
  const ventas = registros.filter((r) => r.tipo === tipo);
  const titulo =
    tipo === "MATADERO" ? "Bajas a matadero en curso" : "Ventas en curso";
  const enMarcha = ventas.filter((r) => !ventaArchivada(r));
  const historico = ventas.filter(ventaArchivada);
  const cerradas = ventas.filter(ventaCerrada);
  const ventaAbierta = ventas.find((r) => r.id === abierta);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold tracking-wide text-gris uppercase">
          {titulo}
        </h2>
        {/* Un bloque por estado, con sus vacas dentro. */}
        {ESTADOS_VENTA.map((e) => {
          const delEstado = enMarcha.filter((r) => estadoDe(r) === e.id);
          return (
            <div
              key={e.id}
              className="flex flex-col gap-2 rounded-xl border border-linea p-3"
            >
              <h3 className="flex items-center gap-2 text-base leading-tight font-semibold">
                <span
                  className={`h-4 w-4 shrink-0 rounded-full ${e.punto}`}
                  aria-hidden
                />
                <span className="flex-1">{e.bloque}</span>
                <span className="text-gris">{delEstado.length}</span>
              </h3>
              {delEstado.length === 0 ? (
                <p className="text-sm text-gris">Ninguna</p>
              ) : (
                <Rejilla
                  ventas={delEstado}
                  onElegir={(r) => setAbierta(r.id)}
                />
              )}
              {e.id === "BAJA_CONFIRMADA" && cerradas.length > 0 && (
                <button
                  type="button"
                  onClick={() => acciones.onArchivar(cerradas.map((r) => r.id))}
                  className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-marca px-3 py-2 text-base leading-tight font-bold text-amarillo shadow-md active:opacity-85"
                >
                  <Icono nombre="ok" /> Archivar todos los casos cerrados (
                  {cerradas.length})
                </button>
              )}
            </div>
          );
        })}
        {enMarcha.length > 0 && (
          <p className="text-sm text-gris">
            Toca una vaca para ver en qué punto está y qué puedes hacer.
          </p>
        )}
      </section>

      {historico.length > 0 && (
        <section className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setVerHistorico((v) => !v)}
            className="flex items-center justify-between text-left text-base font-semibold tracking-wide text-gris uppercase"
            aria-expanded={verHistorico}
          >
            Históricos ({historico.length})
            <Icono
              nombre="derecha"
              className={`h-5 w-5 transition-transform ${verHistorico ? "rotate-90" : ""}`}
            />
          </button>
          {verHistorico && (
            <Rejilla ventas={historico} onElegir={(r) => setAbierta(r.id)} />
          )}
        </section>
      )}

      {ventaAbierta && (
        <MenuVenta
          r={ventaAbierta}
          acciones={acciones}
          onCerrar={() => setAbierta(null)}
        />
      )}
    </div>
  );
}
