import { useState } from 'react';
import { conTramite, estadoDe } from '../ventas';
import { PLAZO_NOTIFICAR_DIAS } from '../datos';
import { Icono } from '../iconos';
import type { Registro } from '../storage';
import { Aviso, Cabecera, Cuerpo, Pantalla } from '../ui';
import { diasEntre, fechaBonita, hoyIso } from '../util';
import { SeguimientoVenta } from './SeguimientoVenta';
import { CON_PLAZO, NOMBRE_MODO, NOMBRE_TIPO } from './textos';

/** Qué hay que hacer después en RemoWeb / Agroficina. */
function siguientePaso(r: Registro): string {
  switch (r.tipo) {
    case 'NACIMIENTO':
      return `Comunica el nacimiento en RemoWeb antes de ${PLAZO_NOTIFICAR_DIAS} días y coloca los crotales antes de 20 días.`;
    case 'VENTA':
      return 'Solicita la guía de origen y sanidad pecuaria en RemoWeb antes de la salida.';
    case 'MATADERO':
      return 'Solicita la guía a matadero en RemoWeb antes de cargar.';
    case 'COMPRA':
      return 'Confirma la entrada en RemoWeb: Trámites de movimientos → Alta con DM o con guía.';
    case 'SACRIFICIO':
      return `Comunica la baja en RemoWeb: Confirmación de baja por muerte → Sacrificio de urgencia, antes de ${PLAZO_NOTIFICAR_DIAS} días.`;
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

const BOTON_SECUNDARIO =
  'flex h-14 items-center justify-center gap-2 rounded-lg border border-linea bg-white text-lg font-medium active:bg-fondo';

/** Vacas de una guía de varias: se puede anular la de una sola sin tocar las demás. */
function VacasDeLaGuia({ crotales, onAnular }: { crotales: string[]; onAnular: (crotal: string) => void }) {
  const [anulando, setAnulando] = useState<string | null>(null);
  return (
    <section className="flex flex-col gap-2 rounded-xl border border-linea p-4">
      <h2 className="text-base font-semibold tracking-wide text-gris uppercase">Vacas de esta guía ({crotales.length})</h2>
      <p className="text-sm text-gris">Si una no va a salir, anula su guía: las demás siguen igual.</p>
      <ul className="flex flex-col gap-2">
        {crotales.map((c) => (
          <li key={c} className="flex flex-col gap-2 rounded-lg border border-linea p-2">
            <div className="flex items-center gap-2">
              <Icono nombre="vaca" className="h-6 w-6 shrink-0 text-marca" />
              <span className="flex-1 font-mono text-base font-bold">{c}</span>
              {anulando !== c && (
                <button
                  type="button"
                  onClick={() => setAnulando(c)}
                  className="min-h-11 rounded-xl border-2 border-alerta/50 px-3 text-sm font-bold text-alerta"
                >
                  Anular esta
                </button>
              )}
            </div>
            {anulando === c && (
              <div className="flex flex-col gap-2 rounded-lg bg-red-50 p-2">
                <span className="text-sm font-semibold text-alerta">¿Anular la guía de …{c.slice(-4)}? Recuerda anularla también en RemoWeb.</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onAnular(c);
                      setAnulando(null);
                    }}
                    className="min-h-11 rounded-xl bg-alerta text-sm font-bold text-white"
                  >
                    Sí, anular
                  </button>
                  <button type="button" onClick={() => setAnulando(null)} className="min-h-11 rounded-xl border border-linea bg-white text-sm">
                    No
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Resumen({
  registro,
  recienGuardado,
  onVolver,
  onMarcarHecho,
  onBorrar,
  onAvanzarVenta,
  onRetrocederVenta,
  onArchivarVenta,
  onAnularAnimal,
  onTramitarVenta,
}: {
  registro: Registro;
  recienGuardado: boolean;
  onVolver: () => void;
  onMarcarHecho: () => void;
  onBorrar: () => void;
  onAvanzarVenta: () => void;
  onRetrocederVenta: () => void;
  onArchivarVenta: () => void;
  /** Anular la guía de una sola vaca en una venta o baja a matadero de varias. */
  onAnularAnimal?: (crotal: string) => void;
  /** Nacimiento sin la propuesta automática: enlace discreto para tramitar la venta del ternero. */
  onTramitarVenta?: () => void;
}) {
  const esVenta = conTramite(registro);
  const [copiado, setCopiado] = useState(false);
  const [confirmarBorrar, setConfirmarBorrar] = useState(false);
  const plazo =
    CON_PLAZO.includes(registro.tipo)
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
      <Cabecera
        titulo={NOMBRE_TIPO[registro.tipo]}
        subtitulo={registro.modo ? NOMBRE_MODO[registro.modo] : undefined}
        onVolver={onVolver}
      />
      <Cuerpo>
        {recienGuardado && (
          <div className="flex items-center gap-3 rounded-xl bg-marca-claro px-4 py-4 text-marca-oscuro">
            <Icono nombre="ok" className="h-8 w-8 shrink-0 text-marca" />
            <p className="text-xl font-semibold">Registro guardado</p>
          </div>
        )}
        {onTramitarVenta && (
          <button type="button" onClick={onTramitarVenta} className="-mt-2 self-start text-base font-semibold text-ia underline">
            Tramitar la venta de este ternero
          </button>
        )}

        <dl className="divide-y divide-linea rounded-xl border border-linea bg-white">
          <Fila etiqueta="Fecha" valor={fechaBonita(registro.fecha)} />
          <Fila
            etiqueta={registro.crotales.length > 1 ? 'Crotales' : 'Crotal'}
            valor={registro.crotales.join('\n')}
            mono
          />
          {Object.entries(registro.datos).map(([k, v]) => (
            <Fila key={k} etiqueta={k} valor={v} mono={/^ES\d/.test(v)} />
          ))}
        </dl>

        {esVenta && (
          <SeguimientoVenta registro={registro} onAvanzar={onAvanzarVenta} onRetroceder={onRetrocederVenta} onArchivar={onArchivarVenta} />
        )}
        {esVenta && onAnularAnimal && registro.crotales.length > 1 && !registro.archivada && estadoDe(registro) !== 'BAJA_CONFIRMADA' && (
          <VacasDeLaGuia crotales={registro.crotales} onAnular={onAnularAnimal} />
        )}

        {!registro.hechoEnRemoWeb && !esVenta && (
          <Aviso tipo={plazo !== null && plazo <= 2 ? 'error' : 'info'}>
            {siguientePaso(registro)}
            {plazo !== null && (
              <strong className="mt-1 block">
                {plazo > 0 ? `Quedan ${plazo} días.` : plazo === 0 ? 'Hoy es el último día.' : 'Fuera de plazo.'}
              </strong>
            )}
          </Aviso>
        )}

        <div className="flex flex-col gap-3">
          {esVenta ? null : registro.hechoEnRemoWeb ? (
            <p className="flex items-center justify-center gap-2 py-2 text-lg font-medium text-marca">
              <Icono nombre="ok" /> Comunicado en RemoWeb
            </p>
          ) : (
            <button
              type="button"
              onClick={onMarcarHecho}
              className="h-14 rounded-lg bg-marca text-lg font-semibold text-white active:bg-marca-oscuro"
            >
              Marcar como comunicado en RemoWeb
            </button>
          )}
          <button type="button" onClick={copiar} className={BOTON_SECUNDARIO}>
            <Icono nombre={copiado ? 'ok' : 'copiar'} className="h-5 w-5" />
            {copiado ? 'Datos copiados' : 'Copiar datos'}
          </button>
          <button type="button" onClick={onVolver} className={BOTON_SECUNDARIO}>
            Volver
          </button>
        </div>

        {confirmarBorrar ? (
          <div className="flex flex-col gap-3 rounded-xl border border-alerta/40 bg-white p-4">
            <p className="text-base font-medium">¿Borrar este registro? No se puede deshacer.</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onBorrar}
                className="h-12 rounded-lg bg-alerta text-base font-semibold text-white"
              >
                Borrar
              </button>
              <button
                type="button"
                onClick={() => setConfirmarBorrar(false)}
                className="h-12 rounded-lg border border-linea bg-white text-base font-medium"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmarBorrar(true)}
            className="self-center p-2 text-base font-medium text-alerta"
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
    <div className="flex flex-col gap-0.5 px-4 py-3">
      <dt className="text-sm text-gris">{etiqueta}</dt>
      <dd className={`text-lg font-medium break-all whitespace-pre-line ${mono ? 'font-mono' : ''}`}>{valor}</dd>
    </div>
  );
}
