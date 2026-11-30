import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { Icono } from '../iconos';

export interface Lugar {
  id: string;
  nombre: string;
  detalle: string;
  lat: number;
  lon: number;
}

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

/** Mapa (OpenStreetMap) con lugares para elegir uno tocándolo. */
export default function MapaLugares({
  titulo,
  lugares,
  seleccionado,
  centro,
  onElegir,
  onCerrar,
}: {
  titulo: string;
  lugares: Lugar[];
  seleccionado?: string;
  /** Ubicación de la ganadería (se marca con un punto amarillo). */
  centro?: { lat: number; lon: number } | null;
  onElegir: (id: string) => void;
  onCerrar: () => void;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState<Lugar | null>(lugares.find((l) => l.id === seleccionado) ?? null);

  useEffect(() => {
    if (!contenedor.current) return;
    const mapa = L.map(contenedor.current);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(mapa);
    const marcadores = lugares.map((l) =>
      L.marker([l.lat, l.lon], { icon: icono(l.id === seleccionado), title: l.nombre })
        .addTo(mapa)
        .on('click', () => {
          marcadores.forEach((m, i) => m.setIcon(icono(lugares[i].id === l.id)));
          setActivo(l);
        }),
    );
    if (centro) {
      L.circleMarker([centro.lat, centro.lon], { radius: 8, color: '#0f3d2e', fillColor: '#facc15', fillOpacity: 1, weight: 3 })
        .addTo(mapa)
        .bindTooltip('Tu ganadería');
    }
    const puntos: [number, number][] = [...lugares.map((l) => [l.lat, l.lon] as [number, number]), ...(centro ? [[centro.lat, centro.lon] as [number, number]] : [])];
    if (puntos.length > 1) mapa.fitBounds(L.latLngBounds(puntos), { padding: [40, 40], maxZoom: 12 });
    else mapa.setView(puntos[0] ?? [43.36, -5.85], 10);
    return () => {
      mapa.remove();
    };
    // Solo al abrir el mapa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-white" role="dialog" aria-modal="true" aria-label={titulo}>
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
          <h2 className="text-xl font-extrabold">{titulo}</h2>
          <span className="text-sm text-gris">Toca un punto para elegirlo</span>
        </div>
      </header>
      <div ref={contenedor} className="flex-1" />
      <div className="border-t border-linea px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {activo ? (
          <div className="flex flex-col gap-3">
            <div>
              <p className="text-xl leading-tight font-bold">{activo.nombre}</p>
              <p className="text-base text-gris">{activo.detalle}</p>
            </div>
            <button
              type="button"
              onClick={() => onElegir(activo.id)}
              className="h-14 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro"
            >
              Elegir este
            </button>
          </div>
        ) : (
          <p className="py-3 text-center text-base text-gris">
            {lugares.length ? `${lugares.length} en el mapa` : 'Ninguno tiene ubicación todavía'}
          </p>
        )}
      </div>
    </div>
  );
}
