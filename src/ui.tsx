import { useState, type ReactNode } from 'react';
import { Icono } from './iconos';
import { hoyIso } from './util';

const CAJA_ENTRADA =
  'h-14 w-full rounded-lg border border-linea bg-white px-4 text-xl text-tinta outline-none focus:border-marca focus:ring-2 focus:ring-marca/25';

export function Cabecera({
  titulo,
  subtitulo,
  onVolver,
  extra,
}: {
  titulo: string;
  subtitulo?: string;
  onVolver: () => void;
  /** Botón opcional a la derecha. */
  extra?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-linea bg-white px-3 py-3">
      <button
        type="button"
        onClick={onVolver}
        aria-label="Volver"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-marca text-amarillo shadow-sm active:bg-marca-oscuro"
      >
        <Icono nombre="atras" />
      </button>
      <div className="flex min-w-0 flex-1 flex-col leading-tight">
        <h1 className="text-xl font-extrabold text-tinta">{titulo}</h1>
        {subtitulo && <span className="text-sm font-medium text-ia">{subtitulo}</span>}
      </div>
      {extra}
    </header>
  );
}

export function Pantalla({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-fondo">{children}</div>;
}

export function Cuerpo({ children }: { children: ReactNode }) {
  return <main className="flex flex-1 flex-col gap-7 px-4 pt-6 pb-36">{children}</main>;
}

export function Campo({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-semibold tracking-wide text-gris uppercase">{titulo}</h2>
      {children}
      {ayuda && <p className="text-sm text-gris">{ayuda}</p>}
    </section>
  );
}

/** Grupo de botones grandes: se elige uno tocándolo. */
export function Opciones<T extends string>({
  opciones,
  valor,
  onCambio,
  columnas = 2,
}: {
  opciones: readonly { valor: T; texto: string }[];
  valor: T | '';
  onCambio: (v: T) => void;
  columnas?: 1 | 2 | 3;
}) {
  const cols = columnas === 1 ? 'grid-cols-1' : columnas === 3 ? 'grid-cols-3' : 'grid-cols-2';
  return (
    <div className={`grid ${cols} gap-2`}>
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <button
            key={o.valor}
            type="button"
            aria-pressed={activo}
            onClick={() => onCambio(o.valor)}
            className={`min-h-14 rounded-lg border px-2 py-2 text-[clamp(0.8rem,3.8vw,1.125rem)] leading-tight font-medium ${
              activo
                ? 'border-marca bg-marca font-bold text-amarillo'
                : 'border-linea bg-white text-tinta active:bg-marca-claro'
            }`}
          >
            {o.texto}
          </button>
        );
      })}
    </div>
  );
}

export function Texto({
  valor,
  onCambio,
  placeholder,
  numerico,
}: {
  valor: string;
  onCambio: (v: string) => void;
  placeholder?: string;
  numerico?: boolean;
}) {
  return (
    <input
      type="text"
      inputMode={numerico ? 'numeric' : 'text'}
      value={valor}
      placeholder={placeholder}
      onChange={(e) => onCambio(e.target.value)}
      className={CAJA_ENTRADA}
    />
  );
}

export function Selector({
  valor,
  onCambio,
  opciones,
  vacio,
}: {
  valor: string;
  onCambio: (v: string) => void;
  opciones: readonly string[];
  vacio: string;
}) {
  return (
    <select value={valor} onChange={(e) => onCambio(e.target.value)} className={CAJA_ENTRADA}>
      <option value="">{vacio}</option>
      {opciones.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
}

/** Fecha directamente con el calendario del móvil (por defecto hoy; no admite fechas futuras salvo `futuro`). */
export function CampoCalendario({
  titulo,
  valor,
  onCambio,
  futuro = false,
}: {
  titulo: string;
  valor: string;
  onCambio: (v: string) => void;
  futuro?: boolean;
}) {
  const hoy = hoyIso();
  return (
    <Campo titulo={titulo}>
      <input
        type="date"
        value={valor}
        min={futuro ? hoy : undefined}
        max={futuro ? undefined : hoy}
        onChange={(e) => e.target.value && onCambio(e.target.value)}
        onClick={(e) => {
          // Abre el calendario al tocar cualquier parte del campo (Chrome/Edge/Android).
          try {
            (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
          } catch {
            // Navegadores sin showPicker: se abre con su propio icono.
          }
        }}
        className={`${CAJA_ENTRADA} h-16 cursor-pointer text-2xl font-semibold`}
      />
    </Campo>
  );
}

/** Fecha con atajos Hoy / Ayer (o Hoy / Mañana para salidas). */
export function CampoFecha({
  titulo,
  valor,
  onCambio,
  futuro = false,
}: {
  titulo: string;
  valor: string;
  onCambio: (v: string) => void;
  futuro?: boolean;
}) {
  const hoy = hoyIso();
  const otro = futuro ? hoyIso(1) : hoyIso(-1);
  const esAtajo = valor === hoy || valor === otro;
  const [manual, setManual] = useState(!esAtajo);
  const seleccion = manual ? 'OTRA' : valor === hoy ? 'HOY' : 'OTRO_DIA';
  return (
    <Campo titulo={titulo}>
      <Opciones
        columnas={3}
        valor={seleccion}
        opciones={[
          { valor: 'HOY', texto: 'Hoy' },
          { valor: 'OTRO_DIA', texto: futuro ? 'Mañana' : 'Ayer' },
          { valor: 'OTRA', texto: 'Otra' },
        ]}
        onCambio={(v) => {
          if (v === 'HOY') {
            setManual(false);
            onCambio(hoy);
          } else if (v === 'OTRO_DIA') {
            setManual(false);
            onCambio(otro);
          } else {
            setManual(true);
          }
        }}
      />
      {manual && (
        <input
          type="date"
          value={valor}
          min={futuro ? hoy : undefined}
          max={futuro ? undefined : hoy}
          onChange={(e) => onCambio(e.target.value)}
          className={CAJA_ENTRADA}
        />
      )}
    </Campo>
  );
}

export function BotonGuardar({
  habilitado,
  falta,
  onGuardar,
}: {
  habilitado: boolean;
  falta?: string;
  onGuardar: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-linea bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-xl">
        {!habilitado && falta && <p className="mb-2 text-center text-sm text-gris">Falta: {falta}</p>}
        <button
          type="button"
          disabled={!habilitado}
          onClick={onGuardar}
          className={`h-14 w-full rounded-2xl text-lg font-bold tracking-wide ${
            habilitado ? 'bg-marca text-amarillo shadow-md active:bg-marca-oscuro' : 'bg-linea text-gris'
          }`}
        >
          Guardar
        </button>
      </div>
    </div>
  );
}

export function Aviso({ children, tipo = 'info' }: { children: ReactNode; tipo?: 'info' | 'error' }) {
  return (
    <p
      className={`border-l-4 bg-white px-4 py-3 text-base ${
        tipo === 'error' ? 'border-alerta text-alerta' : 'border-marca text-tinta'
      }`}
    >
      {children}
    </p>
  );
}
