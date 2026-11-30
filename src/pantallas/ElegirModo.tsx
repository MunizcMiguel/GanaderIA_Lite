import { Icono, type NombreIcono } from '../iconos';
import { Cabecera, Cuerpo, Pantalla } from '../ui';

/** Primer paso de Venta y Matadero: dos opciones grandes. */
export function ElegirModo<T extends string>({
  titulo,
  pregunta,
  opciones,
  onElegir,
  onVolver,
}: {
  titulo: string;
  pregunta: string;
  opciones: { valor: T; texto: string; detalle: string; icono: NombreIcono }[];
  onElegir: (v: T) => void;
  onVolver: () => void;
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
              className="flex min-h-24 items-center gap-4 rounded-xl border border-linea bg-white px-5 py-4 text-left active:bg-marca-claro"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-marca-claro text-marca">
                <Icono nombre={o.icono} className="h-7 w-7" />
              </span>
              <span className="flex flex-1 flex-col">
                <span className="text-2xl font-semibold">{o.texto}</span>
                <span className="text-base text-gris">{o.detalle}</span>
              </span>
              <Icono nombre="derecha" className="h-6 w-6 text-gris" />
            </button>
          ))}
        </div>
      </Cuerpo>
    </Pantalla>
  );
}
