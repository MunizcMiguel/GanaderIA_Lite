import { lazy, Suspense, useState } from 'react';
import { buscarMercados, MERCADOS } from '../datos';
import { Icono } from '../iconos';
import { Campo } from '../ui';

// El mapa (Leaflet) solo se descarga cuando se abre.
const MapaMercados = lazy(() => import('./MapaMercados'));

/**
 * Elegir mercado: se escribe y aparecen sugerencias; con el campo vacío se ve la lista entera.
 * También se puede elegir desde el mapa. Si no está en la lista, vale lo escrito.
 */
export function SelectorMercado({ valor, onCambio }: { valor: string; onCambio: (v: string) => void }) {
  const [texto, setTexto] = useState('');
  const [editando, setEditando] = useState(!valor);
  const [verMapa, setVerMapa] = useState(false);
  const sugerencias = buscarMercados(texto);
  const elegido = MERCADOS.find((m) => m.nombre === valor);

  const elegir = (nombre: string) => {
    onCambio(nombre);
    setTexto('');
    setEditando(false);
  };

  return (
    <Campo titulo="Mercado">
      {!editando && valor ? (
        <div className="flex items-center gap-3 rounded-2xl bg-marca px-4 py-3 text-amarillo">
          <Icono nombre="mercado" className="h-8 w-8 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-lg leading-tight font-bold">{valor}</span>
            {elegido && (
              <span className="text-sm text-white/80">
                {elegido.localidad} · {elegido.provincia}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setEditando(true)}
            className="rounded-lg border border-amarillo/60 px-3 py-2 text-sm font-semibold active:bg-white/10"
          >
            Cambiar
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <input
            type="text"
            value={texto}
            autoFocus={!!valor}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escribe el mercado o la localidad"
            className="h-14 w-full rounded-lg border border-linea bg-white px-4 text-xl text-tinta outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
            aria-label="Buscar mercado"
          />
          <ul className="max-h-72 divide-y divide-linea overflow-y-auto rounded-lg border border-linea" role="listbox">
            {sugerencias.map((m) => (
              <li key={m.nombre}>
                <button
                  type="button"
                  role="option"
                  aria-selected={m.nombre === valor}
                  onClick={() => elegir(m.nombre)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-marca-claro"
                >
                  <Icono nombre="mercado" className="h-6 w-6 shrink-0 text-marca" />
                  <span className="flex flex-1 flex-col">
                    <span className="text-lg leading-tight font-medium">{m.nombre}</span>
                    <span className="text-sm text-gris">
                      {m.localidad} · {m.provincia}
                      {m.tipo === 'Feria' ? ' · ferias' : ''}
                    </span>
                  </span>
                </button>
              </li>
            ))}
            {texto.trim() && (
              <li>
                <button
                  type="button"
                  onClick={() => elegir(texto.trim())}
                  className="w-full px-4 py-3 text-left text-base text-gris active:bg-marca-claro"
                >
                  Usar «{texto.trim()}»
                </button>
              </li>
            )}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={() => setVerMapa(true)}
        className="flex h-12 items-center justify-center gap-2 rounded-lg border border-marca text-base font-semibold text-marca active:bg-marca-claro"
      >
        <Icono nombre="asturias" className="h-5 w-5" />
        Ver mercados en el mapa
      </button>

      {verMapa && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-30 flex items-center justify-center bg-white text-lg text-gris">
              Cargando mapa…
            </div>
          }
        >
          <MapaMercados
            seleccionado={valor}
            onElegir={(nombre) => {
              elegir(nombre);
              setVerMapa(false);
            }}
            onCerrar={() => setVerMapa(false)}
          />
        </Suspense>
      )}
    </Campo>
  );
}
