import type { ReactNode } from 'react';
import { Icono, type NombreIcono } from '../iconos';
import { Cabecera, Cuerpo, Pantalla } from '../ui';

/** Primer paso de Venta y Matadero: dos opciones grandes. */
export function ElegirModo<T extends string>({
  titulo,
  pregunta,
  opciones,
  onElegir,
  onVolver,
  children,
}: {
  titulo: string;
  pregunta: string;
  opciones: { valor: T; texto: string; detalle: string; icono: NombreIcono }[];
  onElegir: (v: T) => void;
  onVolver: () => void;
  /** Contenido extra bajo las opciones (p. ej. las ventas en marcha). */
  children?: ReactNode;
}) {
  return (
    <Pantalla>
      <Cabecera titulo={titulo} onVolver={onVolver} />
      <Cuerpo>
        <h2 className="text-xl font-semibold">{pregunta}</h2>
        <div className="flex flex-col gap-3">
          {opciones.map((o) => (
            <button
              key={o.valor}
              type="button"
              onClick={() => onElegir(o.valor)}
              className="flex min-h-28 items-center gap-4 rounded-2xl bg-marca px-5 py-4 text-left text-amarillo shadow-md active:bg-marca-oscuro"
            >
              <Icono nombre={o.icono} className="h-12 w-12 shrink-0" />
              <span className="flex flex-1 flex-col">
                <span className="text-2xl font-bold">{o.texto}</span>
                <span className="text-base text-white/80">{o.detalle}</span>
              </span>
              <Icono nombre="derecha" className="h-6 w-6 shrink-0" />
            </button>
          ))}
        </div>
        {children}
      </Cuerpo>
    </Pantalla>
  );
}
