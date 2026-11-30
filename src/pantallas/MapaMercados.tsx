import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { MERCADOS, type MercadoGanado } from '../datos';
import { Icono } from '../iconos';

/** Marcador redondo verde con borde amarillo (sin imágenes externas). */
function icono(activo: boolean) {
  const t = activo ? 30 : 22;
  return L.divIcon({
    className: '',
    iconSize: [t, t],
    iconAnchor: [t / 2, t / 2],
    html: `<span style="display:block;width:${t}px;height:${t}px;border-radius:9999px;background:#0f3d2e;border:${
      activo ? 4 : 3
    }px solid #facc15;box-shadow:0 1px 4px rgba(0,0,0,.4)"></span>`,
  });
}

const comoLlegar = (m: MercadoGanado) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`mercado de ganado ${m.localidad} ${m.provincia}`)}`;

export default function MapaMercados({
  seleccionado,
  onElegir,
  onCerrar,
}: {
  seleccionado: string;
  onElegir: (nombre: string) => void;
  onCerrar: () => void;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState<MercadoGanado | null>(MERCADOS.find((m) => m.nombre === seleccionado) ?? null);

  useEffect(() => {
    if (!contenedor.current) return;
    const mapa = L.map(contenedor.current, { zoomControl: true, attributionControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '© OpenStreetMap',
    }).addTo(mapa);

    const marcadores = MERCADOS.map((m) => {
      const mk = L.marker([m.lat, m.lon], { icon: icono(m.nombre === seleccionado), title: m.nombre })
        .addTo(mapa)
        .on('click', () => {
          marcadores.forEach((x, i) => x.setIcon(icono(MERCADOS[i] === m)));
          setActivo(m);
        });
      return mk;
    });
    mapa.fitBounds(L.latLngBounds(MERCADOS.map((m) => [m.lat, m.lon])), { padding: [30, 30] });
    return () => {
      mapa.remove();
    };
    // Solo al abrir el mapa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-white" role="dialog" aria-modal="true" aria-label="Mapa de mercados">
      <header className="flex items-center gap-3 border-b border-linea px-3 py-3">
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar mapa"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-marca text-amarillo shadow-sm"
        >
          <Icono nombre="atras" />
        </button>
        <div className="flex flex-col leading-tight">
          <h2 className="text-xl font-extrabold">Mercados de ganado</h2>
          <span className="text-sm text-gris">Toca un punto para elegirlo</span>
        </div>
      </header>

      <div ref={contenedor} className="flex-1" />

      <div className="border-t border-linea px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {activo ? (
          <div className="flex flex-col gap-3">
            <div>
              <p className="text-xl leading-tight font-bold">{activo.nombre}</p>
              <p className="text-base text-gris">
                {activo.localidad} · {activo.provincia}
                {activo.tipo === 'Feria' ? ' · recinto de ferias' : ''}
              </p>
            </div>
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <button
                type="button"
                onClick={() => onElegir(activo.nombre)}
                className="h-14 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro"
              >
                Elegir este mercado
              </button>
              <a
                href={comoLlegar(activo)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-14 items-center gap-1 rounded-2xl border border-linea px-4 text-base font-medium"
              >
                <Icono nombre="externo" className="h-5 w-5" />
                Cómo llegar
              </a>
            </div>
          </div>
        ) : (
          <p className="py-3 text-center text-base text-gris">{MERCADOS.length} mercados y recintos feriales</p>
        )}
      </div>
    </div>
  );
}
