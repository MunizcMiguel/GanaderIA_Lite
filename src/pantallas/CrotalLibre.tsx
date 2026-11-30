import { useState } from 'react';
import { useCenso } from '../censo';
import { activos, buscarLibres, edadTexto, soloCifras } from '../ganaderia';
import { Icono } from '../iconos';
import { Campo } from '../ui';
import { crotalValido } from '../util';
import { normalizar } from '../voz';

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

/** Elemento de la matriz: un crotal y, si es una vaca, su nombre y datos. */
export interface ElementoCrotal {
  crotal: string;
  nombre?: string;
  detalle?: string;
}

/** Busca por las últimas cifras del crotal o por el nombre de la vaca. */
export function filtrarElementos(elementos: ElementoCrotal[], texto: string): ElementoCrotal[] {
  const t = normalizar(texto);
  if (!t) return elementos;
  const cifras = soloCifras(t);
  if (cifras && cifras === t.replace(/\s/g, '')) return elementos.filter((e) => e.crotal.endsWith(cifras));
  return elementos.filter((e) => normalizar(e.nombre ?? '').includes(t) || normalizar(e.detalle ?? '').includes(t));
}

/** Ventana con los crotales en una matriz de 3 columnas y un buscador por cifras o nombre. */
function ElegirCrotal({
  titulo,
  subtitulo,
  elementos,
  seleccionado,
  busquedaInicial = '',
  vacio,
  onElegir,
  onCerrar,
}: {
  titulo: string;
  subtitulo: string;
  elementos: ElementoCrotal[];
  seleccionado: string;
  busquedaInicial?: string;
  vacio: string;
  onElegir: (crotal: string) => void;
  onCerrar: () => void;
}) {
  const [busqueda, setBusqueda] = useState(busquedaInicial);
  const [manual, setManual] = useState('');
  const lista = filtrarElementos(elementos, busqueda);
  const conNombres = elementos.some((e) => e.nombre);
  const manualCompleto = soloCifras(manual).length === 12 ? 'ES' + soloCifras(manual) : '';

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="mt-auto flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white sm:mx-auto sm:max-w-xl">
        <div className="flex items-center justify-between border-b border-linea px-4 py-3">
          <div className="flex flex-col leading-tight">
            <h2 className="text-lg font-bold">{titulo}</h2>
            <span className="text-sm text-gris">{subtitulo}</span>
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

        <div className="border-b border-linea px-4 py-3">
          <div className="relative">
            <Icono nombre="desaparicion" className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gris" />
            <input
              type="text"
              inputMode={conNombres ? 'text' : 'numeric'}
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder={conNombres ? 'Últimas 4 cifras o nombre de la vaca' : 'Últimas 4 cifras'}
              aria-label="Buscar crotal"
              className="h-12 w-full rounded-lg border border-linea pr-4 pl-10 text-lg outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 overflow-y-auto px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {lista.length === 0 ? (
            <p className="py-4 text-center text-base text-gris">{elementos.length === 0 ? vacio : 'No hay ninguno con esa búsqueda.'}</p>
          ) : (
            <ul className="grid grid-cols-3 gap-x-2 gap-y-2">
              {lista.map((e) => (
                <li key={e.crotal}>
                  <button
                    type="button"
                    onClick={() => onElegir(e.crotal)}
                    aria-pressed={e.crotal === seleccionado}
                    className={`flex w-full flex-col items-center rounded-xl py-1 active:bg-marca-claro ${e.crotal === seleccionado ? 'bg-marca-claro' : ''}`}
                  >
                    <CrotalDibujo crotal={e.crotal} className="h-auto w-full max-w-28" marcado={e.crotal === seleccionado} />
                    {e.nombre && <span className="w-full truncate px-1 text-center text-sm font-bold">{e.nombre}</span>}
                    {e.detalle && <span className="w-full truncate px-1 text-center text-xs text-gris">{e.detalle}</span>}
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
          titulo="Crotales sin asignar"
          subtitulo={`${libres.length} en el cajón · toca uno para elegirlo`}
          elementos={libres.map((crotal) => ({ crotal }))}
          vacio="No te quedan crotales sin asignar."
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

/**
 * Elegir una vaca de la ganadería: hueco con la vaca elegida y «Buscar» para elegirla en la matriz
 * de crotales de los animales activos (con su nombre), con buscador por cifras o por nombre.
 * Se usa en todas las pantallas donde hay que indicar una vaca (madre, ventas, bajas, crotales perdidos).
 */
export function CampoAnimal({
  titulo,
  valor,
  onCambio,
  soloHembras = false,
  excluir = [],
}: {
  titulo: string;
  valor: string;
  onCambio: (v: string) => void;
  soloHembras?: boolean;
  /** Animales ya elegidos en otras filas (ventas de varios animales). */
  excluir?: string[];
}) {
  const { animales } = useCenso();
  const [buscando, setBuscando] = useState(false);
  const esMadre = titulo === 'Madre';
  const hembras = activos(animales)
    .filter((a) => (!soloHembras || a.sexo !== 'Macho') && !excluir.includes(a.crotal))
    .sort((a, b) => a.crotal.slice(-4).localeCompare(b.crotal.slice(-4)));
  const elegida = crotalValido(valor) ? animales.find((a) => a.crotal === valor) : undefined;
  const elementos: ElementoCrotal[] = hembras.map((a) => ({
    crotal: a.crotal,
    nombre: a.nombre ?? (a.sexo === 'Macho' ? 'Ternero' : 'Ternera'),
    detalle: [a.raza, edadTexto(a.nacimiento)].filter(Boolean).join(' · '),
  }));
  // Cifras dictadas sin resolver (p. ej. dos vacas acaban igual): se abre la búsqueda con ellas.
  const cifrasPendientes = !crotalValido(valor) ? soloCifras(valor) : '';

  return (
    <Campo titulo={titulo}>
      {crotalValido(valor) ? (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-marca bg-marca-claro p-3">
          <CrotalDibujo crotal={valor} className="h-24 w-24 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="flex flex-col leading-tight">
              <span className="truncate text-lg font-bold">{elegida?.nombre ?? (elegida ? 'Ternero/a' : 'Fuera de la ganadería')}</span>
              <span className="truncate text-sm text-gris">
                {elegida
                  ? [elegida.raza, edadTexto(elegida.nacimiento), elegida.estado === 'BAJA' ? 'dada de baja' : '']
                      .filter(Boolean)
                      .join(' · ')
                  : 'No está en tu ganadería'}
              </span>
              <span className="truncate font-mono text-xs text-gris">{valor}</span>
            </span>
            <button
              type="button"
              onClick={() => setBuscando(true)}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-marca text-base font-semibold text-marca active:bg-marca-claro"
            >
              <Icono nombre="desaparicion" className="h-5 w-5" /> Cambiar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setBuscando(true)}
          className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-linea bg-white p-3 text-left active:bg-marca-claro"
        >
          <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-fondo text-gris">
            <Icono nombre="vaca" className="h-12 w-12" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="text-base text-gris">{cifrasPendientes ? `Varias vacas acaban en ${cifrasPendientes}` : 'Sin elegir'}</span>
            <span className="flex h-12 items-center justify-center gap-2 rounded-xl bg-marca text-base font-bold text-amarillo shadow-sm">
              <Icono nombre="desaparicion" className="h-5 w-5" /> {esMadre ? 'Buscar la madre' : 'Buscar la vaca'}
            </span>
          </span>
        </button>
      )}

      {buscando && (
        <ElegirCrotal
          titulo={esMadre ? 'Vacas de tu ganadería' : 'Animales de tu ganadería'}
          subtitulo={`${hembras.length} ${soloHembras ? 'hembras' : 'animales'} · toca ${esMadre ? 'la madre' : 'uno para elegirlo'}`}
          elementos={elementos}
          vacio={soloHembras ? 'No hay hembras en tu ganadería.' : 'No hay animales activos en tu ganadería.'}
          seleccionado={valor}
          busquedaInicial={cifrasPendientes}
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

/** Madre del ternero: el campo de vaca, solo con hembras. */
export const CampoMadre = ({ valor, onCambio }: { valor: string; onCambio: (v: string) => void }) => (
  <CampoAnimal titulo="Madre" valor={valor} onCambio={onCambio} soloHembras />
);
