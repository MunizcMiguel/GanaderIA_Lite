import { useState } from 'react';
import { buscarContactos, type Contacto } from '../agenda';
import { Icono } from '../iconos';

/** Ventana para elegir un comprador o mercado guardado. */
export function BuscarAgenda({
  agenda,
  tipo,
  onElegir,
  onCerrar,
}: {
  agenda: Contacto[];
  tipo: Contacto['tipo'];
  onElegir: (c: Contacto) => void;
  onCerrar: () => void;
}) {
  const [texto, setTexto] = useState('');
  const lista = buscarContactos(agenda, tipo, texto);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label="Agenda">
      <div className="mt-auto flex max-h-[88dvh] w-full flex-col rounded-t-2xl bg-white sm:mx-auto sm:max-w-xl">
        <div className="flex items-center justify-between border-b border-linea px-4 py-3">
          <h2 className="text-lg font-bold">{tipo === 'PARTICULAR' ? 'Compradores guardados' : 'Mercados guardados'}</h2>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-gris active:bg-fondo"
          >
            <Icono nombre="cerrar" />
          </button>
        </div>
        <div className="flex flex-col gap-3 overflow-y-auto px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <input
            type="text"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por nombre o CEA"
            aria-label="Buscar en la agenda"
            className="h-14 w-full rounded-lg border border-linea px-4 text-xl outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
          />
          {lista.length === 0 ? (
            <p className="py-4 text-center text-base text-gris">No hay nadie con ese nombre en la agenda.</p>
          ) : (
            <ul className="divide-y divide-linea rounded-lg border border-linea">
              {lista.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => onElegir(c)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-marca-claro"
                  >
                    <Icono nombre={tipo === 'PARTICULAR' ? 'particular' : 'mercado'} className="h-6 w-6 shrink-0 text-marca" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-lg font-semibold">{c.nombre}</span>
                      <span className="font-mono text-sm text-gris">{c.cea || 'Sin CEA'}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
