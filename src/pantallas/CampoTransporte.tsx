import { useState } from 'react';
import { Icono } from '../iconos';
import {
  buscarTransportes,
  detalleTransporte,
  limpiarTransporte,
  normalizarSirentra,
  sirentraValido,
  transporteGuardado,
  transporteVacio,
  type DatosTransporte,
  type Transporte,
} from '../transportes';
import { Campo, Texto } from '../ui';

export const TRANSPORTE_VACIO: DatosTransporte = { nombre: '', sirentra: '', matricula: '', bastidor: '' };

/** ¿El SIRENTRA escrito es incorrecto? (vacío vale: es opcional en RemoWeb) */
export const sirentraMal = (t: DatosTransporte) => t.sirentra.trim() !== '' && !sirentraValido(t.sirentra);

function Etiqueta({ texto }: { texto: string }) {
  return <span className="text-sm font-medium text-gris">{texto}</span>;
}

/** Ventana con todos los transportes guardados. */
function BuscarTransporte({
  lista,
  onElegir,
  onCerrar,
}: {
  lista: Transporte[];
  onElegir: (t: Transporte) => void;
  onCerrar: () => void;
}) {
  const [texto, setTexto] = useState('');
  const encontrados = buscarTransportes(lista, texto);
  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label="Transportes">
      <div className="mt-auto flex max-h-[88dvh] w-full flex-col rounded-t-2xl bg-white sm:mx-auto sm:max-w-xl">
        <div className="flex items-center justify-between border-b border-linea px-4 py-3">
          <h2 className="text-lg font-bold">Transportes guardados</h2>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-gris active:bg-fondo"
          >
            <Icono nombre="cerrar" />
          </button>
        </div>
        <div className="flex flex-col gap-3 overflow-y-auto px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <input
            type="text"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por nombre, SIRENTRA o matrícula"
            aria-label="Buscar transporte"
            className="h-14 w-full rounded-lg border border-linea px-4 text-xl outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
          />
          {encontrados.length === 0 ? (
            <p className="py-4 text-center text-base text-gris">No hay ningún transporte con esos datos.</p>
          ) : (
            <ul className="divide-y divide-linea rounded-lg border border-linea">
              {encontrados.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => onElegir(t)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-marca-claro"
                  >
                    <Icono nombre="matadero" className="h-6 w-6 shrink-0 text-marca" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-lg font-semibold">{t.nombre}</span>
                      <span className="truncate font-mono text-sm text-gris">{detalleTransporte(t)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Datos del transporte para la guía: nombre, SIRENTRA, matrícula y bastidor.
 * Los últimos transportes usados salen como botones para elegirlos de un toque.
 */
export function CampoTransporte({
  titulo = 'Transporte',
  valor,
  onCambio,
  guardados,
}: {
  titulo?: string;
  valor: DatosTransporte;
  onCambio: (t: DatosTransporte) => void;
  guardados: Transporte[];
}) {
  const [verTodos, setVerTodos] = useState(false);
  const recientes = buscarTransportes(guardados).slice(0, 3);
  const cambiar = (campo: keyof DatosTransporte, v: string) => onCambio({ ...valor, [campo]: v });
  const elegir = (t: Transporte) =>
    onCambio({ nombre: t.nombre, sirentra: t.sirentra, matricula: t.matricula, bastidor: t.bastidor });

  return (
    <Campo titulo={titulo}>
      {recientes.length > 0 && (
        <div className="flex flex-col gap-2">
          {recientes.map((t) => {
            const activo = t.nombre === valor.nombre && t.sirentra === normalizarSirentra(valor.sirentra);
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={activo}
                onClick={() => elegir(t)}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left shadow-sm ${
                  activo ? 'bg-marca text-amarillo' : 'border border-linea bg-white active:bg-marca-claro'
                }`}
              >
                <Icono nombre="matadero" className={`h-7 w-7 shrink-0 ${activo ? '' : 'text-marca'}`} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-lg font-bold">{t.nombre}</span>
                  <span className={`truncate font-mono text-sm ${activo ? 'text-white/80' : 'text-gris'}`}>
                    {detalleTransporte(t)}
                  </span>
                </span>
                {activo && <Icono nombre="ok" className="h-6 w-6 shrink-0" />}
              </button>
            );
          })}
          {guardados.length > recientes.length && (
            <button
              type="button"
              onClick={() => setVerTodos(true)}
              className="flex h-12 items-center justify-center gap-2 rounded-lg border border-marca text-base font-semibold text-marca active:bg-marca-claro"
            >
              <Icono nombre="agenda" className="h-5 w-5" />
              Ver todos los transportes ({guardados.length})
            </button>
          )}
        </div>
      )}

      <label className="flex flex-col gap-1">
        <Etiqueta texto="Nombre del transporte" />
        <Texto valor={valor.nombre} onCambio={(v) => cambiar('nombre', v)} placeholder="Ej. Transportes Ramón" />
      </label>
      <label className="flex flex-col gap-1">
        <Etiqueta texto="Código SIRENTRA" />
        <Texto valor={valor.sirentra} onCambio={(v) => cambiar('sirentra', v.toUpperCase())} placeholder="ATES03330000026" />
      </label>
      {sirentraMal(valor) && (
        <p className="text-sm text-alerta">El SIRENTRA es «ATES» seguido de 11 cifras (ej. ATES03330000026).</p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <label className="flex min-w-0 flex-col gap-1">
          <Etiqueta texto="Matrícula" />
          <Texto valor={valor.matricula} onCambio={(v) => cambiar('matricula', v.toUpperCase())} placeholder="1234ABC" />
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          <Etiqueta texto="Nº de bastidor" />
          <Texto valor={valor.bastidor} onCambio={(v) => cambiar('bastidor', v.toUpperCase())} placeholder="VF1…" />
        </label>
      </div>

      {verTodos && (
        <BuscarTransporte
          lista={guardados}
          onCerrar={() => setVerTodos(false)}
          onElegir={(t) => {
            elegir(t);
            setVerTodos(false);
          }}
        />
      )}
    </Campo>
  );
}

/** Casilla «Guardar … para la próxima vez». */
export function CasillaGuardar({ marcada, onCambio, texto }: { marcada: boolean; onCambio: (v: boolean) => void; texto: string }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-linea px-4 py-2 text-lg">
      <input
        type="checkbox"
        checked={marcada}
        onChange={(e) => onCambio(e.target.checked)}
        className="h-6 w-6 shrink-0 accent-[#0f3d2e]"
      />
      {texto}
    </label>
  );
}

/**
 * Sección de transporte de una salida: código de movimiento (si se pide, obligatorio)
 * + datos del transporte (opcionales) + casilla para guardarlo en la agenda de transportes.
 * Devuelve lo que falta, los datos para el registro y la vista lista para pintar.
 */
export function useTransporte({
  guardados,
  onGuardarTransporte,
  pedirMovimiento,
}: {
  guardados: Transporte[];
  onGuardarTransporte?: (t: DatosTransporte) => void;
  pedirMovimiento: boolean;
}) {
  const [transporte, setTransporte] = useState<DatosTransporte>(TRANSPORTE_VACIO);
  const [guardar, setGuardar] = useState(true);
  const [movimiento, setMovimiento] = useState('');

  const hay = !transporteVacio(transporte);
  const puedeGuardar = hay && !sirentraMal(transporte) && !transporteGuardado(guardados, transporte);
  const codigoMovimiento = movimiento.trim().toUpperCase().replace(/\s+/g, '');

  const falta =
    pedirMovimiento && !codigoMovimiento
      ? 'código de movimiento'
      : sirentraMal(transporte)
        ? 'SIRENTRA correcto (o déjalo vacío)'
        : '';

  /** Al guardar la salida: guarda el transporte en la agenda si toca y devuelve los datos para el registro. */
  const confirmar = (): Record<string, string> => {
    // Nuevo y con la casilla marcada, o ya guardado (sube arriba como último usado).
    if (hay && (guardar || !puedeGuardar)) onGuardarTransporte?.(transporte);
    const t = limpiarTransporte(transporte);
    return {
      ...(pedirMovimiento ? { 'Código de movimiento': codigoMovimiento } : {}),
      ...(t.nombre ? { Transporte: t.nombre } : {}),
      ...(t.sirentra ? { SIRENTRA: t.sirentra } : {}),
      ...(t.matricula ? { Matrícula: t.matricula } : {}),
      ...(t.bastidor ? { Bastidor: t.bastidor } : {}),
    };
  };

  const vista = (
    <>
      {pedirMovimiento && (
        <Campo titulo="Código de movimiento (obligatorio)" ayuda="El código del movimiento / guía en RemoWeb.">
          <Texto valor={movimiento} onCambio={(v) => setMovimiento(v.toUpperCase())} placeholder="Código de movimiento" />
        </Campo>
      )}
      <CampoTransporte titulo="Transporte (opcional)" valor={transporte} onCambio={setTransporte} guardados={guardados} />
      {puedeGuardar && (
        <CasillaGuardar marcada={guardar} onCambio={setGuardar} texto="Guardar este transporte para la próxima vez" />
      )}
    </>
  );

  return { falta, confirmar, vista };
}
