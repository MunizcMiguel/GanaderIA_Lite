import type { Aviso } from '../avisos';
import { Icono } from '../iconos';
import { Cabecera, Cuerpo, Pantalla } from '../ui';

const ESTILO: Record<Aviso['prioridad'], { borde: string; icono: string; texto: string }> = {
  0: { borde: 'border-l-alerta', icono: 'bg-alerta text-white', texto: 'Urgente' },
  1: { borde: 'border-l-amarillo', icono: 'bg-amarillo text-tinta', texto: 'Pendiente' },
  2: { borde: 'border-l-linea', icono: 'bg-marca-claro text-marca', texto: 'Aviso' },
};

/** Todo lo pendiente, lo más urgente primero. */
export function Avisos({
  avisos,
  onAbrir,
  onVolver,
}: {
  avisos: Aviso[];
  onAbrir: (a: Aviso) => void;
  onVolver: () => void;
}) {
  return (
    <Pantalla>
      <Cabecera
        titulo="Pendiente"
        subtitulo={avisos.length ? `${avisos.length} cosa${avisos.length > 1 ? 's' : ''} por hacer` : 'Todo al día'}
        onVolver={onVolver}
      />
      <Cuerpo>
        {avisos.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-linea p-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-marca text-amarillo">
              <Icono nombre="ok" className="h-9 w-9" />
            </span>
            <p className="text-xl font-bold">No hay nada pendiente</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {avisos.map((a) => {
              const e = ESTILO[a.prioridad];
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => onAbrir(a)}
                    className={`flex w-full items-center gap-3 rounded-xl border border-l-8 border-linea ${e.borde} bg-white px-4 py-3 text-left shadow-sm active:bg-fondo`}
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${e.icono}`}>
                      <Icono nombre="urgencia" className="h-6 w-6" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-xs font-bold tracking-wide text-gris uppercase">{e.texto}</span>
                      <span className="text-lg leading-tight font-semibold">{a.titulo}</span>
                      <span className="text-sm text-gris">{a.detalle}</span>
                    </span>
                    <Icono nombre="derecha" className="h-5 w-5 shrink-0 text-gris" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Cuerpo>
    </Pantalla>
  );
}
