import { useState } from 'react';
import type { GuiaEntrada, SeleccionGuia } from '../entradas';
import { Icono } from '../iconos';
import { Cabecera, Cuerpo, Pantalla } from '../ui';
import { fechaBonita } from '../util';

const BOTON =
  'flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-marca px-4 text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro disabled:bg-linea disabled:text-gris disabled:shadow-none';
const PEQUENO = 'flex min-h-11 items-center justify-center gap-1 rounded-xl px-3 text-sm font-bold';

/**
 * Una compra pendiente: de dónde viene, la guía y cada vaca con «Aprobar» y «Rechazar» por separado;
 * abajo, aprobar o rechazar la guía entera. La casilla la incluye en «Confirmar seleccionadas».
 */
function TarjetaGuia({
  g,
  marcada,
  onMarcar,
  onAprobar,
  onRechazar,
  onVer,
}: {
  g: GuiaEntrada;
  marcada: boolean;
  onMarcar: () => void;
  onAprobar: (crotales?: string[]) => void;
  onRechazar: (crotales?: string[]) => void;
  /** Abre la ficha de la guía (de una vaca, si se da su crotal). */
  onVer: (crotal?: string) => void;
}) {
  const [rechazando, setRechazando] = useState<string | null>(null);
  const varias = g.animales.length > 1;
  return (
    <li className={`flex flex-col gap-3 rounded-2xl border-2 p-3 ${marcada ? 'border-marca bg-marca-claro' : 'border-linea bg-white'}`}>
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={marcada}
          onChange={onMarcar}
          aria-label={`Seleccionar la compra de ${g.procedencia}`}
          className="mt-1 h-6 w-6 shrink-0 accent-[#0f3d2e]"
        />
        <button type="button" onClick={() => onVer()} className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
          <span className="text-lg leading-tight font-bold">
            {g.origen === 'MERCADO' ? 'Mercado' : 'Particular'} · {g.procedencia}
          </span>
          <span className="text-sm text-gris">
            Guía {g.numeroGuia} · salió el {fechaBonita(g.fechaSalida)}
            {g.ceaOrigen ? ` · ${g.ceaOrigen}` : ''}
          </span>
          <span className="text-sm font-semibold text-marca underline">Ver la guía</span>
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        {g.animales.map((a) => (
          <li key={a.crotal} className="flex flex-col gap-2 rounded-xl border border-linea bg-white p-2">
            <button
              type="button"
              onClick={() => onVer(a.crotal)}
              aria-label={`Ver la guía de ${a.crotal}`}
              className="flex items-center gap-2 rounded-lg text-left active:bg-fondo"
            >
              <Icono nombre="vaca" className="h-7 w-7 shrink-0 text-marca" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-mono text-base font-bold">{a.crotal}</span>
                <span className="text-xs text-gris">{[a.sexo, a.raza].filter(Boolean).join(' · ')}</span>
              </span>
              <Icono nombre="derecha" className="h-5 w-5 shrink-0 text-gris" />
            </button>
            {varias &&
              (rechazando === a.crotal ? (
                <div className="flex flex-col gap-2 rounded-lg bg-red-50 p-2">
                  <span className="text-sm font-semibold text-alerta">¿Rechazar solo esta vaca? Las demás siguen pendientes.</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => onRechazar([a.crotal])} className={`${PEQUENO} bg-alerta text-white`}>
                      Sí, rechazar
                    </button>
                    <button type="button" onClick={() => setRechazando(null)} className={`${PEQUENO} border border-linea bg-white`}>
                      No
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => onAprobar([a.crotal])} className={`${PEQUENO} border-2 border-marca text-marca`}>
                    <Icono nombre="ok" className="h-4 w-4" /> Aprobar
                  </button>
                  <button type="button" onClick={() => setRechazando(a.crotal)} className={`${PEQUENO} border-2 border-alerta/50 text-alerta`}>
                    <Icono nombre="cerrar" className="h-4 w-4" /> Rechazar
                  </button>
                </div>
              ))}
          </li>
        ))}
      </ul>

      {rechazando === 'TODA' ? (
        <div className="flex flex-col gap-2 rounded-xl bg-red-50 p-3">
          <span className="text-base font-semibold text-alerta">
            ¿Rechazar la guía entera{varias ? ` (${g.animales.length} vacas)` : ''}? No entrarán en tu ganadería.
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onRechazar()} className={`${PEQUENO} bg-alerta text-white`}>
              Sí, rechazar
            </button>
            <button type="button" onClick={() => setRechazando(null)} className={`${PEQUENO} border border-linea bg-white`}>
              No
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <button type="button" onClick={() => onAprobar()} className={`${PEQUENO} min-h-12 bg-marca text-base text-amarillo`}>
            <Icono nombre="ok" className="h-5 w-5" /> {varias ? `Aprobar las ${g.animales.length}` : 'Aprobar'}
          </button>
          <button type="button" onClick={() => setRechazando('TODA')} className={`${PEQUENO} min-h-12 border-2 border-alerta/50 text-alerta`}>
            {varias ? 'Rechazar guía' : 'Rechazar'}
          </button>
        </div>
      )}
    </li>
  );
}

/** Ficha de una guía de entrada: lo que registró el vendedor y el botón para aprobarla (la vaca o la guía entera). */
function FichaGuia({
  g,
  crotal,
  onAprobar,
  onCerrar,
}: {
  g: GuiaEntrada;
  crotal?: string;
  onAprobar: (crotales?: string[]) => void;
  onCerrar: () => void;
}) {
  const vaca = crotal ? g.animales.find((a) => a.crotal === crotal) : undefined;
  const animales = vaca ? [vaca] : g.animales;
  const filas: [string, string | undefined][] = [
    ['Nº de guía', g.numeroGuia],
    ['Fecha de salida', fechaBonita(g.fechaSalida)],
    ['Tipo de compra', g.origen === 'MERCADO' ? 'En mercado' : 'A otra ganadería (particular)'],
    [g.origen === 'MERCADO' ? 'Mercado' : 'Ganadería que vende', g.procedencia],
    ['CEA de origen', g.ceaOrigen],
    ['Código de movimiento', g.codigoMovimiento],
    ['Animales en la guía', String(g.animales.length)],
  ];
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label="Detalle de la guía" onClick={onCerrar}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="mt-auto flex max-h-[92dvh] w-full flex-col gap-4 overflow-y-auto rounded-t-2xl bg-white px-4 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-wide text-gris uppercase">Guía de origen y sanidad pecuaria</span>
            <span className="text-xl font-bold">{vaca ? `Vaca …${vaca.crotal.slice(-4)}` : g.procedencia}</span>
          </div>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gris">
            <Icono nombre="cerrar" />
          </button>
        </div>

        <dl className="divide-y divide-linea rounded-xl border border-linea">
          {filas
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="flex flex-col px-4 py-2">
                <dt className="text-sm text-gris">{k}</dt>
                <dd className={`text-base font-semibold ${/^(ES\d|GU-|MV)/.test(v!) ? 'font-mono' : ''}`}>{v}</dd>
              </div>
            ))}
        </dl>

        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold tracking-wide text-gris uppercase">{vaca ? 'Animal' : 'Animales'}</h3>
          <ul className="flex flex-col gap-2">
            {animales.map((a) => (
              <li key={a.crotal} className="flex items-center gap-3 rounded-xl border border-linea px-3 py-2">
                <Icono nombre="vaca" className="h-7 w-7 shrink-0 text-marca" />
                <span className="flex flex-col">
                  <span className="font-mono text-base font-bold">{a.crotal}</span>
                  <span className="text-sm text-gris">{[a.sexo, a.raza].filter(Boolean).join(' · ') || 'Sin datos de sexo y raza'}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        <p className="text-sm text-gris">Datos de la guía que registró el vendedor en RemoWeb.</p>

        <button
          type="button"
          onClick={() => onAprobar(vaca ? [vaca.crotal] : undefined)}
          className={BOTON}
        >
          <Icono nombre="ok" /> {vaca ? 'Aprobar esta vaca' : g.animales.length > 1 ? `Aprobar la guía (${g.animales.length} vacas)` : 'Aprobar la guía'}
        </button>
        {vaca && g.animales.length > 1 && (
          <button type="button" onClick={() => onAprobar()} className="self-center p-2 text-base font-semibold text-marca underline">
            Aprobar la guía entera ({g.animales.length} vacas)
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Compras en trámite: lo que el vendedor ya registró con guía en origen y falta confirmar. Se aprueban o rechazan
 * por vaca, por guía, las marcadas o todas; debajo, «Registrar compra manualmente» para lo que no aparezca.
 */
export function ComprasEnTramite({
  guias,
  onConfirmar,
  onRechazar,
  onManual,
  onVolver,
}: {
  guias: GuiaEntrada[];
  onConfirmar: (sel: SeleccionGuia[]) => void;
  onRechazar: (sel: SeleccionGuia) => void;
  onManual: () => void;
  onVolver: () => void;
}) {
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [hecho, setHecho] = useState('');
  const [ficha, setFicha] = useState<{ id: string; crotal?: string } | null>(null);
  const guiaFicha = ficha ? guias.find((g) => g.id === ficha.id) : undefined;
  const vigentes = marcadas.filter((id) => guias.some((g) => g.id === id));
  const todas = guias.length > 0 && vigentes.length === guias.length;
  const cuantas = (sel: SeleccionGuia[]) =>
    sel.reduce((n, s) => n + (s.crotales?.length ?? guias.find((g) => g.id === s.id)?.animales.length ?? 0), 0);
  const plural = (n: number) => `${n} ${n === 1 ? 'animal' : 'animales'}`;

  const confirmar = (sel: SeleccionGuia[]) => {
    const n = cuantas(sel);
    onConfirmar(sel);
    setMarcadas((m) => m.filter((id) => !sel.some((s) => s.id === id && !s.crotales)));
    setHecho(`${plural(n)} ${n === 1 ? 'dado' : 'dados'} de alta en tu ganadería.`);
  };
  const rechazar = (sel: SeleccionGuia) => {
    const n = cuantas([sel]);
    onRechazar(sel);
    setHecho(`${plural(n)} ${n === 1 ? 'rechazado' : 'rechazados'}: no ${n === 1 ? 'entra' : 'entran'} en tu ganadería.`);
  };

  return (
    <Pantalla>
      <Cabecera titulo="Compras" subtitulo="Alta de animales comprados" onVolver={onVolver} />
      <Cuerpo>
        {hecho && (
          <p className="flex items-center gap-2 rounded-xl bg-marca-claro px-4 py-3 text-base font-semibold text-marca-oscuro" role="status">
            <Icono nombre="ok" className="h-6 w-6 shrink-0 text-marca" /> {hecho}
          </p>
        )}

        <section className="flex flex-col gap-3">
          <h2 className="flex items-center justify-between text-base font-semibold tracking-wide text-gris uppercase">
            Compras en trámite
            {guias.length > 0 && <span className="rounded-full bg-tinta px-2.5 py-0.5 text-sm text-white">{guias.length}</span>}
          </h2>
          {guias.length === 0 ? (
            <p className="rounded-xl border border-linea p-4 text-base text-gris">
              No tienes compras pendientes de confirmar. Cuando un vendedor registre una guía hacia tu explotación, aparecerá aquí.
            </p>
          ) : (
            <>
              <p className="text-sm text-gris">
                El vendedor ya registró la guía: aprueba las vacas que han llegado y rechaza las que no. En una guía de varias vacas
                puedes decidir vaca a vaca.
              </p>
              <label className="flex cursor-pointer items-center gap-3 px-1 text-base font-semibold">
                <input
                  type="checkbox"
                  checked={todas}
                  onChange={() => setMarcadas(todas ? [] : guias.map((g) => g.id))}
                  className="h-6 w-6 accent-[#0f3d2e]"
                />
                Seleccionar todas
              </label>
              <ul className="flex flex-col gap-3">
                {guias.map((g) => (
                  <TarjetaGuia
                    key={g.id}
                    g={g}
                    marcada={vigentes.includes(g.id)}
                    onMarcar={() => setMarcadas((m) => (m.includes(g.id) ? m.filter((x) => x !== g.id) : [...m, g.id]))}
                    onAprobar={(crotales) => confirmar([{ id: g.id, crotales }])}
                    onRechazar={(crotales) => rechazar({ id: g.id, crotales })}
                    onVer={(crotal) => setFicha({ id: g.id, crotal })}
                  />
                ))}
              </ul>
              {vigentes.length > 0 && !todas ? (
                <button type="button" onClick={() => confirmar(vigentes.map((id) => ({ id })))} className={BOTON}>
                  <Icono nombre="ok" /> Aprobar seleccionadas ({vigentes.length})
                </button>
              ) : (
                <button type="button" onClick={() => confirmar(guias.map((g) => ({ id: g.id })))} className={BOTON}>
                  <Icono nombre="ok" /> Aprobar todas ({guias.length}) · {plural(cuantas(guias.map((g) => ({ id: g.id }))))}
                </button>
              )}
            </>
          )}
        </section>

        <button
          type="button"
          onClick={onManual}
          className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-marca bg-white px-4 text-lg font-bold text-marca active:bg-marca-claro"
        >
          <Icono nombre="altas" className="h-6 w-6" /> Registrar compra manualmente
        </button>
        <p className="-mt-2 text-center text-sm text-gris">Si la compra no aparece arriba (el vendedor no la registró bien).</p>
      </Cuerpo>
      {guiaFicha && (
        <FichaGuia
          g={guiaFicha}
          crotal={ficha?.crotal}
          onCerrar={() => setFicha(null)}
          onAprobar={(crotales) => {
            confirmar([{ id: guiaFicha.id, crotales }]);
            setFicha(null);
          }}
        />
      )}
    </Pantalla>
  );
}
