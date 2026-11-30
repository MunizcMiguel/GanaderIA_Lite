import { Cabecera, Cuerpo, Pantalla, TEMA, type Color } from '../ui';

/** Primer paso de Venta y Matadero: dos botones enormes. */
export function ElegirModo<T extends string>({
  titulo,
  pregunta,
  color,
  opciones,
  onElegir,
  onVolver,
}: {
  titulo: string;
  pregunta: string;
  color: Color;
  opciones: { valor: T; texto: string; detalle: string; icono: string }[];
  onElegir: (v: T) => void;
  onVolver: () => void;
}) {
  return (
    <Pantalla>
      <Cabecera titulo={titulo} color={color} onVolver={onVolver} />
      <Cuerpo>
        <h2 className="text-2xl font-bold">{pregunta}</h2>
        {opciones.map((o) => (
          <button
            key={o.valor}
            type="button"
            onClick={() => onElegir(o.valor)}
            className={`flex min-h-36 items-center gap-4 rounded-3xl border-4 ${TEMA[color].borde} bg-white p-5 text-left shadow-sm active:scale-[0.98]`}
          >
            <span className="text-6xl" aria-hidden>
              {o.icono}
            </span>
            <span className="flex flex-col">
              <span className={`text-3xl font-extrabold ${TEMA[color].texto}`}>{o.texto}</span>
              <span className="text-lg text-slate-600">{o.detalle}</span>
            </span>
          </button>
        ))}
      </Cuerpo>
    </Pantalla>
  );
}
