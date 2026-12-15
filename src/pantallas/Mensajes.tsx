import { useEffect, useRef, useState } from 'react';
import { priorizarTemas, type TipoGanaderia } from '../tipoGanaderia';
import { Icono } from '../iconos';
import {
  cuando,
  ordenar,
  pendientes,
  resumenTemas,
  TEMA,
  type DestinoMensaje,
  type EstadoMensajes,
  type IdTema,
  type Mensaje,
} from '../mensajes';
import { Cabecera, Pantalla } from '../ui';
import { hoyIso } from '../util';

const ETIQUETA: Record<Mensaje['tipo'], { texto: string; clase: string }> = {
  ACCION: { texto: 'Tienes que hacer algo', clase: 'bg-red-100 text-red-800' },
  NOTIFICACION: { texto: 'Notificación', clase: 'bg-marca-claro text-marca' },
  ANUNCIO: { texto: 'Anuncio', clase: 'bg-amber-100 text-amber-900' },
};

const ahora = () => new Date().toTimeString().slice(0, 5);

/** Bandeja de mensajes de la Administración: un chat por temática. */
export function Mensajes({
  mensajes,
  estado,
  onCambiarEstado,
  onIr,
  tipo,
  onVolver,
}: {
  mensajes: Mensaje[];
  estado: EstadoMensajes;
  onCambiarEstado: (e: EstadoMensajes) => void;
  onIr: (destino: DestinoMensaje) => void;
  tipo: TipoGanaderia;
  onVolver: () => void;
}) {
  const [abierto, setAbierto] = useState<IdTema | null>(null);

  if (abierto) {
    return (
      <Conversacion
        tema={abierto}
        mensajes={ordenar(mensajes.filter((m) => m.tema === abierto)).reverse()}
        estado={estado}
        onCambiarEstado={onCambiarEstado}
        onIr={onIr}
        onVolver={() => setAbierto(null)}
      />
    );
  }

  const porHacer = priorizarTemas(pendientes(mensajes, estado), (m) => m.tema, tipo);
  const canales = resumenTemas(mensajes, estado, tipo);
  return (
    <Pantalla>
      <Cabecera titulo="Mensajes" subtitulo="De la Administración y tu concejo" onVolver={onVolver} />
      <main className="flex flex-1 flex-col gap-5 px-4 pt-5 pb-36">
        {porHacer.length > 0 && (
          <section className="flex flex-col gap-2 rounded-2xl border border-red-200 bg-red-50 p-4">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-red-800">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-700 text-sm text-white">{porHacer.length}</span>
              Te piden hacer algo
            </h2>
            <ul className="flex flex-col gap-1.5">
              {porHacer.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => setAbierto(m.tema)}
                    className="flex w-full items-center gap-3 rounded-xl bg-white px-3 py-2.5 text-left shadow-sm active:bg-red-100"
                  >
                    <span className="text-xl" aria-hidden>
                      {TEMA[m.tema].emoji}
                    </span>
                    <span className="flex flex-1 flex-col leading-tight">
                      <span className="font-bold">{m.titulo}</span>
                      <span className="text-sm text-gris">{TEMA[m.tema].nombre}</span>
                    </span>
                    <Icono nombre="atras" className="h-5 w-5 rotate-180 text-gris" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <ul className="flex flex-col divide-y divide-linea overflow-hidden rounded-2xl border border-linea bg-white">
          {canales.map(({ tema, ultimo, sinLeer, pendientes: pend }) => (
            <li key={tema.id}>
              <button type="button" onClick={() => setAbierto(tema.id)} className="flex w-full items-center gap-3 px-3 py-3 text-left active:bg-fondo">
                <span className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-full text-2xl ${tema.color}`} aria-hidden>
                  {tema.emoji}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={`truncate text-lg ${sinLeer ? 'font-extrabold' : 'font-bold'}`}>{tema.nombre}</span>
                    {ultimo && (
                      <span className={`shrink-0 text-xs ${sinLeer ? 'font-bold text-ia' : 'text-gris'}`}>{cuando(ultimo.fecha)}</span>
                    )}
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span className={`truncate text-sm ${sinLeer ? 'font-semibold text-tinta' : 'text-gris'}`}>
                      {pend > 0 && <span className="mr-1 font-bold text-red-700">● Pendiente ·</span>}
                      {ultimo?.titulo}
                    </span>
                    {sinLeer > 0 && (
                      <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-ia px-1.5 text-xs font-bold text-white">
                        {sinLeer}
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-gris">{tema.remitente}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="text-center text-sm text-gris">
          Mensajes de ejemplo. En la versión real llegarían de la Administración, las ADS y los ayuntamientos, sin depender de
          carteles en las farolas.
        </p>
      </main>
    </Pantalla>
  );
}

function Conversacion({
  tema,
  mensajes,
  estado,
  onCambiarEstado,
  onIr,
  onVolver,
}: {
  tema: IdTema;
  mensajes: Mensaje[];
  estado: EstadoMensajes;
  onCambiarEstado: (e: EstadoMensajes) => void;
  onIr: (destino: DestinoMensaje) => void;
  onVolver: () => void;
}) {
  const t = TEMA[tema];
  const fin = useRef<HTMLDivElement>(null);

  // Al abrir el chat se marcan como leídos y se baja al último mensaje.
  useEffect(() => {
    const nuevos = mensajes.filter((m) => !estado.leidos.includes(m.id)).map((m) => m.id);
    if (nuevos.length) onCambiarEstado({ ...estado, leidos: [...estado.leidos, ...nuevos] });
    fin.current?.scrollIntoView({ block: 'end' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tema]);

  const responder = (m: Mensaje, texto: string) =>
    onCambiarEstado({ ...estado, respuestas: { ...estado.respuestas, [m.id]: { texto, fecha: hoyIso(), hora: ahora() } } });
  const resolver = (m: Mensaje) => {
    onCambiarEstado({ ...estado, resueltos: estado.resueltos.includes(m.id) ? estado.resueltos : [...estado.resueltos, m.id] });
    if (m.accion) onIr(m.accion.destino);
  };

  let diaAnterior = '';
  return (
    <Pantalla>
      <Cabecera titulo={`${t.emoji} ${t.nombre}`} subtitulo={t.remitente} onVolver={onVolver} />
      <main className="flex flex-1 flex-col gap-3 bg-[#efeae2] px-3 pt-4 pb-36">
        {mensajes.map((m) => {
          const separador = m.fecha !== diaAnterior;
          diaAnterior = m.fecha;
          const resp = estado.respuestas[m.id];
          const hecho = estado.resueltos.includes(m.id);
          const e = ETIQUETA[m.tipo];
          return (
            <div key={m.id} className="flex flex-col gap-2">
              {separador && (
                <span className="mx-auto rounded-lg bg-white/80 px-3 py-1 text-xs font-semibold text-gris shadow-sm first-letter:uppercase">
                  {cuando(m.fecha)}
                </span>
              )}
              <article
                className={`mr-8 flex flex-col gap-2 rounded-2xl rounded-tl-sm bg-white p-3 shadow-sm ${
                  m.tipo === 'ACCION' && !hecho && !resp ? 'ring-2 ring-red-300' : ''
                }`}
              >
                <span className={`self-start rounded-md px-2 py-0.5 text-xs font-bold ${e.clase}`}>{e.texto}</span>
                <h3 className="text-lg leading-snug font-extrabold">{m.titulo}</h3>
                <p className="text-base leading-relaxed">{m.texto}</p>
                {m.accion && (
                  <button
                    type="button"
                    onClick={() => resolver(m)}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-marca px-3 font-bold text-amarillo active:bg-marca-oscuro"
                  >
                    {hecho ? '✓ ' : ''}
                    {m.accion.texto}
                  </button>
                )}
                {m.respuestas && !resp && (
                  <div className="flex flex-wrap gap-2">
                    {m.respuestas.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => responder(m, r)}
                        className="min-h-11 rounded-full border border-marca px-3 text-sm font-bold text-marca active:bg-marca-claro"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                )}
                <span className="self-end text-xs text-gris">{m.hora}</span>
              </article>
              {resp && (
                <div className="ml-10 flex flex-col gap-1 self-end rounded-2xl rounded-tr-sm bg-[#d9fdd3] p-3 shadow-sm">
                  <p className="text-base font-semibold">{resp.texto}</p>
                  <span className="self-end text-xs text-gris">
                    {resp.fecha === hoyIso() ? '' : `${cuando(resp.fecha)} · `}
                    {resp.hora} ✓✓
                  </span>
                </div>
              )}
            </div>
          );
        })}
        <div ref={fin} />
        <p className="mx-auto max-w-xs rounded-lg bg-white/80 px-3 py-1.5 text-center text-xs text-gris shadow-sm">
          Canal de avisos: solo puedes contestar con las respuestas que te propone cada mensaje.
        </p>
      </main>
    </Pantalla>
  );
}
