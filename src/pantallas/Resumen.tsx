import { useState } from 'react';
import { PLAZO_NOTIFICAR_DIAS } from '../datos';
import type { Registro } from '../storage';
import { Cabecera, Cuerpo, Pantalla, TEMA } from '../ui';
import { diasEntre, fechaBonita, hoyIso } from '../util';
import { COLOR_TIPO, NOMBRE_MODO, NOMBRE_TIPO } from './textos';

/** Qué hay que hacer después en RemoWeb / Agroficina. */
function siguientePaso(r: Registro): string {
  switch (r.tipo) {
    case 'NACIMIENTO':
      return `Comunica el nacimiento en RemoWeb antes de ${PLAZO_NOTIFICAR_DIAS} días y pon los crotales antes de 20 días.`;
    case 'VENTA':
      return 'Pide la guía de origen y sanidad pecuaria en RemoWeb antes de que salga el animal.';
    case 'MATADERO':
      return 'Pide la guía a matadero en RemoWeb antes de cargar.';
    case 'DESAPARICION':
      return 'En RemoWeb: Trámites de movimientos → Comunicación de animales desaparecidos.';
  }
}

export function textoParaCopiar(r: Registro): string {
  const lineas = [
    `${NOMBRE_TIPO[r.tipo]}${r.modo ? ' · ' + NOMBRE_MODO[r.modo] : ''}`,
    `Fecha: ${r.fecha}`,
    `Crotal${r.crotales.length > 1 ? 'es' : ''}: ${r.crotales.join(', ')}`,
    ...Object.entries(r.datos).map(([k, v]) => `${k}: ${v}`),
  ];
  return lineas.join('\n');
}

export function Resumen({
  registro,
  recienGuardado,
  onVolver,
  onMarcarHecho,
  onBorrar,
}: {
  registro: Registro;
  recienGuardado: boolean;
  onVolver: () => void;
  onMarcarHecho: () => void;
  onBorrar: () => void;
}) {
  const color = COLOR_TIPO[registro.tipo];
  const [copiado, setCopiado] = useState(false);
  const [confirmarBorrar, setConfirmarBorrar] = useState(false);
  const plazo =
    registro.tipo === 'NACIMIENTO' || registro.tipo === 'DESAPARICION'
      ? PLAZO_NOTIFICAR_DIAS - diasEntre(registro.fecha, hoyIso())
      : null;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoParaCopiar(registro));
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <Pantalla>
      <Cabecera titulo={NOMBRE_TIPO[registro.tipo]} color={color} onVolver={onVolver} />
      <Cuerpo>
        {recienGuardado && (
          <div className={`flex flex-col items-center gap-1 rounded-3xl ${TEMA[color].suave} p-6`}>
            <span className="text-7xl" aria-hidden>
              ✅
            </span>
            <p className={`text-3xl font-extrabold ${TEMA[color].texto}`}>Guardado</p>
          </div>
        )}

        <dl className="flex flex-col gap-3 rounded-3xl border-2 border-slate-200 bg-white p-5 text-xl">
          {registro.modo && <Fila etiqueta="Tipo" valor={NOMBRE_MODO[registro.modo]} />}
          <Fila etiqueta="Fecha" valor={fechaBonita(registro.fecha)} />
          {registro.crotales.map((c, i) => (
            <Fila key={c + i} etiqueta={i === 0 ? 'Crotal' : ''} valor={c} mono />
          ))}
          {Object.entries(registro.datos).map(([k, v]) => (
            <Fila key={k} etiqueta={k} valor={v} mono={/^ES\d/.test(v)} />
          ))}
        </dl>

        {!registro.hechoEnRemoWeb && (
          <p className="rounded-2xl border-2 border-sky-200 bg-sky-50 p-4 text-lg font-semibold text-sky-900">
            👉 {siguientePaso(registro)}
            {plazo !== null && (
              <span className={`mt-2 block text-xl ${plazo <= 2 ? 'text-rose-700' : ''}`}>
                {plazo > 0 ? `Te quedan ${plazo} días.` : plazo === 0 ? '¡Hoy es el último día!' : '¡Fuera de plazo!'}
              </span>
            )}
          </p>
        )}

        <button
          type="button"
          onClick={copiar}
          className="h-16 rounded-2xl border-[3px] border-slate-400 bg-white text-xl font-bold active:bg-slate-100"
        >
          {copiado ? '✓ Copiado' : '📋 Copiar datos'}
        </button>

        {registro.hechoEnRemoWeb ? (
          <p className="text-center text-xl font-bold text-emerald-700">✓ Ya pasado a RemoWeb</p>
        ) : (
          <button
            type="button"
            onClick={onMarcarHecho}
            className="h-16 rounded-2xl bg-emerald-700 text-xl font-bold text-white active:opacity-80"
          >
            ✓ Ya lo he pasado a RemoWeb
          </button>
        )}

        <button
          type="button"
          onClick={onVolver}
          className="h-18 rounded-2xl bg-slate-800 text-2xl font-extrabold text-white active:opacity-80"
        >
          Volver al inicio
        </button>

        {confirmarBorrar ? (
          <div className="flex flex-col gap-2 rounded-2xl border-2 border-rose-300 bg-rose-50 p-4">
            <p className="text-lg font-bold text-rose-800">¿Seguro que quieres borrar este registro?</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onBorrar}
                className="h-14 rounded-xl bg-rose-700 text-lg font-bold text-white"
              >
                Sí, borrar
              </button>
              <button
                type="button"
                onClick={() => setConfirmarBorrar(false)}
                className="h-14 rounded-xl border-2 border-slate-300 bg-white text-lg font-bold"
              >
                No
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmarBorrar(true)}
            className="self-center p-2 text-lg font-semibold text-rose-700 underline"
          >
            Borrar registro
          </button>
        )}
      </Cuerpo>
    </Pantalla>
  );
}

function Fila({ etiqueta, valor, mono }: { etiqueta: string; valor: string; mono?: boolean }) {
  return (
    <div className="flex flex-col">
      {etiqueta && <dt className="text-base font-semibold text-slate-500">{etiqueta}</dt>}
      <dd className={`font-bold break-all ${mono ? 'font-mono' : ''}`}>{valor}</dd>
    </div>
  );
}
