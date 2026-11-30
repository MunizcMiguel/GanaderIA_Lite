import { useState } from 'react';
import { useCenso } from '../censo';
import { buscarLibres, soloCifras } from '../ganaderia';
import { Icono } from '../iconos';
import { Campo } from '../ui';
import { crotalValido } from '../util';

/**
 * Dibujo de un crotal como el real: triángulo amarillo con el agujero arriba, el código pequeño
 * y las 4 últimas cifras grandes en negro.
 */
export function CrotalDibujo({ crotal, className = 'h-24 w-24', marcado = false }: { crotal: string; className?: string; marcado?: boolean }) {
  const cifras = crotal.slice(-4);
  const inicio = crotal.slice(0, -4);
  return (
    <svg viewBox="0 0 100 104" className={className} role="img" aria-label={`Crotal ${crotal}`}>
      {marcado && (
        <polygon points="50,4 98,98 2,98" fill="none" stroke="#0f3d2e" strokeWidth="20" strokeLinejoin="round" />
      )}
      <polygon points="50,10 92,92 8,92" fill="#facc15" stroke="#facc15" strokeWidth="14" strokeLinejoin="round" />
      <polygon points="50,10 92,92 8,92" fill="none" stroke="#d4a90c" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="50" cy="30" r="6.5" fill="#fff" stroke="#b58f08" strokeWidth="1.5" />
      <text x="50" y="62" textAnchor="middle" fontFamily="'JetBrains Mono', ui-monospace, monospace" fontSize="7.5" fontWeight="600" fill="#1f1a05">
        {inicio}
      </text>
      <text x="50" y="88" textAnchor="middle" fontFamily="'JetBrains Mono', ui-monospace, monospace" fontSize="25" fontWeight="800" fill="#000">
        {cifras}
      </text>
    </svg>
  );
}

/** Ventana con todos los crotales sin asignar, en orden, en una matriz de 3 columnas. */
function ElegirCrotal({
  libres,
  seleccionado,
  onElegir,
  onCerrar,
}: {
  libres: string[];
  seleccionado: string;
  onElegir: (crotal: string) => void;
  onCerrar: () => void;
}) {
  const [cifras, setCifras] = useState('');
  const [manual, setManual] = useState('');
  const lista = buscarLibres(libres, cifras);
  const manualCompleto = soloCifras(manual).length === 12 ? 'ES' + soloCifras(manual) : '';

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label="Elegir crotal">
      <div className="mt-auto flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white sm:mx-auto sm:max-w-xl">
        <div className="flex items-center justify-between border-b border-linea px-4 py-3">
          <div className="flex flex-col leading-tight">
            <h2 className="text-lg font-bold">Crotales sin asignar</h2>
            <span className="text-sm text-gris">{libres.length} en el cajón · toca uno para elegirlo</span>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-gris active:bg-fondo"
          >
            <Icono nombre="cerrar" />
          </button>
        </div>

        <div className="flex flex-col gap-3 overflow-y-auto px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {libres.length > 6 && (
            <input
              type="text"
              inputMode="numeric"
              value={cifras}
              onChange={(e) => setCifras(soloCifras(e.target.value).slice(0, 4))}
              placeholder="Buscar por las últimas cifras"
              aria-label="Buscar crotal por sus últimas cifras"
              className="h-12 w-full rounded-lg border border-linea px-4 text-lg outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
            />
          )}

          {lista.length === 0 ? (
            <p className="py-4 text-center text-base text-gris">
              {libres.length === 0 ? 'No te quedan crotales sin asignar.' : `Ningún crotal acaba en ${cifras}.`}
            </p>
          ) : (
            <ul className="grid grid-cols-3 gap-x-2 gap-y-1">
              {lista.map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => onElegir(c)}
                    aria-pressed={c === seleccionado}
                    className={`flex w-full flex-col items-center rounded-xl py-1 active:bg-marca-claro ${c === seleccionado ? 'bg-marca-claro' : ''}`}
                  >
                    <CrotalDibujo crotal={c} className="h-auto w-full max-w-28" marcado={c === seleccionado} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <section className="flex flex-col gap-2 border-t border-linea pt-3">
            <span className="text-sm font-semibold tracking-wide text-gris uppercase">¿No está en la lista?</span>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={manual}
                onChange={(e) => setManual(soloCifras(e.target.value).slice(0, 12))}
                placeholder="Las 12 cifras, sin «ES»"
                aria-label="Escribir otro crotal"
                className="h-12 min-w-0 flex-1 rounded-lg border border-linea px-3 font-mono text-lg outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
              />
              <button
                type="button"
                disabled={!manualCompleto}
                onClick={() => onElegir(manualCompleto)}
                className="h-12 shrink-0 rounded-lg bg-marca px-4 text-base font-bold text-amarillo disabled:bg-linea disabled:text-gris"
              >
                Usar
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/**
 * Crotal del ternero: en el hueco se propone el siguiente crotal del cajón (sin asignar),
 * con «Validar» para quedárselo o «Buscar otro» para elegir en la matriz.
 */
export function CampoCrotalLibre({
  titulo,
  valor,
  onCambio,
  excluir = [],
}: {
  titulo: string;
  valor: string;
  onCambio: (v: string) => void;
  /** Crotales que no se deben proponer (el del otro gemelo). */
  excluir?: string[];
}) {
  const { libres: todos, animales } = useCenso();
  const libres = todos.filter((c) => !excluir.includes(c));
  const [buscando, setBuscando] = useState(false);
  const validado = crotalValido(valor);
  // Si se dictaron unas cifras, se propone el primer crotal libre que acabe en ellas.
  const propuesta = validado ? valor : (buscarLibres(libres, valor)[0] ?? libres[0] ?? '');
  const usado = validado && animales.some((a) => a.crotal === valor);
  const fueraDelCajon = validado && !todos.includes(valor);

  return (
    <Campo titulo={titulo}>
      {propuesta ? (
        <div
          className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${validado ? 'border-marca bg-marca-claro' : 'border-dashed border-linea bg-white'}`}
        >
          <CrotalDibujo crotal={propuesta} className="h-24 w-24 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-semibold text-gris">{validado ? 'Crotal elegido' : 'Siguiente del cajón'}</span>
              <span className="truncate font-mono text-sm text-gris">{propuesta}</span>
            </span>
            {validado ? (
              <span className="flex items-center gap-1 text-base font-bold text-marca">
                <Icono nombre="ok" className="h-5 w-5" /> Validado
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onCambio(propuesta)}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-marca text-base font-bold text-amarillo shadow-sm active:bg-marca-oscuro"
              >
                <Icono nombre="ok" className="h-5 w-5" /> Validar
              </button>
            )}
            <button
              type="button"
              onClick={() => setBuscando(true)}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-marca text-base font-semibold text-marca active:bg-marca-claro"
            >
              <Icono nombre="desaparicion" className="h-5 w-5" /> Buscar otro
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setBuscando(true)}
          className="flex h-14 items-center justify-center gap-2 rounded-xl border border-dashed border-alerta text-base font-semibold text-alerta"
        >
          No te quedan crotales en el cajón · escribir uno
        </button>
      )}
      {usado && <p className="text-sm text-alerta">Este crotal ya lo tiene otro animal de tu ganadería.</p>}
      {fueraDelCajon && !usado && <p className="text-sm text-gris">Este crotal no estaba entre tus crotales sin asignar.</p>}

      {buscando && (
        <ElegirCrotal
          libres={libres}
          seleccionado={valor}
          onCerrar={() => setBuscando(false)}
          onElegir={(c) => {
            onCambio(c);
            setBuscando(false);
          }}
        />
      )}
    </Campo>
  );
}
