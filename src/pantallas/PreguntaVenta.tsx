import { Icono, type NombreIcono } from '../iconos';

type Modo = 'MERCADO' | 'PARTICULAR';

const OPCIONES: { valor: Modo; texto: string; icono: NombreIcono }[] = [
  { valor: 'MERCADO', texto: 'Mercado', icono: 'mercado' },
  { valor: 'PARTICULAR', texto: 'Particular', icono: 'particular' },
];

/** Tras guardar un nacimiento: ofrece sacar ya la guía y tramitar la venta del ternero. */
export function PreguntaVenta({
  crotal,
  onElegir,
  onAhoraNo,
}: {
  crotal: string;
  onElegir: (modo: Modo) => void;
  onAhoraNo: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-30 flex flex-col bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pregunta-venta"
    >
      <div className="mt-auto flex w-full flex-col gap-5 rounded-t-2xl bg-white px-4 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-xl">
        <div className="flex flex-col gap-1 text-center">
          <h2 id="pregunta-venta" className="text-2xl leading-tight font-extrabold text-tinta">
            ¿Quieres sacar ya la Guía y Tramitar la venta?
          </h2>
          <p className="font-mono text-base text-gris">{crotal}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {OPCIONES.map((o) => (
            <button
              key={o.valor}
              type="button"
              onClick={() => onElegir(o.valor)}
              className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-2xl bg-marca text-amarillo shadow-md active:bg-marca-oscuro"
            >
              <Icono nombre={o.icono} className="h-12 w-12" />
              <span className="text-xl font-bold">{o.texto}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onAhoraNo}
          className="h-14 rounded-2xl border border-linea text-lg font-medium text-tinta active:bg-marca-claro"
        >
          Ahora no
        </button>
      </div>
    </div>
  );
}
