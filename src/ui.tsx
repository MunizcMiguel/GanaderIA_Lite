import { useState, type ReactNode } from 'react';
import { completarCrotal, crotalValido, hoyIso } from './util';

export type Color = 'verde' | 'azul' | 'rojo' | 'ambar';

export const TEMA: Record<Color, { fondo: string; suave: string; borde: string; texto: string; activo: string }> = {
  verde: {
    fondo: 'bg-emerald-700',
    suave: 'bg-emerald-50',
    borde: 'border-emerald-700',
    texto: 'text-emerald-800',
    activo: 'bg-emerald-700 text-white border-emerald-700',
  },
  azul: {
    fondo: 'bg-sky-700',
    suave: 'bg-sky-50',
    borde: 'border-sky-700',
    texto: 'text-sky-800',
    activo: 'bg-sky-700 text-white border-sky-700',
  },
  rojo: {
    fondo: 'bg-rose-700',
    suave: 'bg-rose-50',
    borde: 'border-rose-700',
    texto: 'text-rose-800',
    activo: 'bg-rose-700 text-white border-rose-700',
  },
  ambar: {
    fondo: 'bg-amber-600',
    suave: 'bg-amber-50',
    borde: 'border-amber-600',
    texto: 'text-amber-800',
    activo: 'bg-amber-600 text-white border-amber-600',
  },
};

export function Cabecera({ titulo, color, onVolver }: { titulo: string; color: Color; onVolver: () => void }) {
  return (
    <header className={`${TEMA[color].fondo} sticky top-0 z-10 flex items-center gap-3 px-3 py-3 text-white shadow-md`}>
      <button
        type="button"
        onClick={onVolver}
        aria-label="Volver"
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-3xl font-bold active:bg-white/40"
      >
        ←
      </button>
      <h1 className="text-2xl font-extrabold">{titulo}</h1>
    </header>
  );
}

export function Pantalla({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-[#f4f6f1]">{children}</div>;
}

export function Cuerpo({ children }: { children: ReactNode }) {
  return <main className="flex flex-1 flex-col gap-6 px-4 pt-5 pb-36">{children}</main>;
}

export function Campo({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xl font-bold">{titulo}</h2>
      {children}
      {ayuda && <p className="text-base text-slate-600">{ayuda}</p>}
    </section>
  );
}

/** Grupo de botones grandes: se elige uno tocándolo. */
export function Opciones<T extends string>({
  opciones,
  valor,
  onCambio,
  color,
  columnas = 2,
}: {
  opciones: readonly { valor: T; texto: string }[];
  valor: T | '';
  onCambio: (v: T) => void;
  color: Color;
  columnas?: 1 | 2 | 3;
}) {
  const cols = columnas === 1 ? 'grid-cols-1' : columnas === 3 ? 'grid-cols-3' : 'grid-cols-2';
  return (
    <div className={`grid ${cols} gap-3`}>
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <button
            key={o.valor}
            type="button"
            aria-pressed={activo}
            onClick={() => onCambio(o.valor)}
            className={`min-h-16 rounded-2xl border-[3px] px-3 py-3 text-lg font-bold leading-tight transition-colors ${
              activo ? TEMA[color].activo : 'border-slate-300 bg-white text-slate-800 active:bg-slate-100'
            }`}
          >
            {activo && '✓ '}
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
      className="h-16 w-full rounded-2xl border-[3px] border-slate-300 bg-white px-4 text-2xl font-semibold outline-none focus:border-slate-800"
    />
  );
}

/** Fecha con atajos Hoy / Ayer (o Hoy / Mañana para salidas). */
export function CampoFecha({
  titulo,
  valor,
  onCambio,
  color,
  futuro = false,
}: {
  titulo: string;
  valor: string;
  onCambio: (v: string) => void;
  color: Color;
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
        color={color}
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
          className="h-16 w-full rounded-2xl border-[3px] border-slate-300 bg-white px-4 text-2xl font-semibold"
        />
      )}
    </Campo>
  );
}

/** Crotal: se puede escribir completo o solo las últimas cifras (si hay prefijo guardado). */
export function CampoCrotal({
  titulo,
  valor,
  onCambio,
  prefijo,
  ayuda,
}: {
  titulo: string;
  valor: string;
  onCambio: (v: string) => void;
  prefijo: string;
  ayuda?: string;
}) {
  const completo = completarCrotal(valor, prefijo);
  const ok = crotalValido(completo);
  return (
    <Campo
      titulo={titulo}
      ayuda={ayuda ?? (prefijo ? 'Basta con las últimas 4 cifras.' : 'Escribe las 12 cifras (sin "ES").')}
    >
      <Texto valor={valor} onCambio={(v) => onCambio(v.replace(/[^\d]/g, ''))} placeholder="Ej: 4521" numerico />
      {valor && (
        <p className={`font-mono text-xl font-bold ${ok ? 'text-emerald-700' : 'text-slate-500'}`}>
          {ok ? '✓ ' : ''}
          {completo}
        </p>
      )}
    </Campo>
  );
}

/** Varios crotales (para ventas y matadero). */
export function CampoVariosCrotales({
  valores,
  onCambio,
  prefijo,
}: {
  valores: string[];
  onCambio: (v: string[]) => void;
  prefijo: string;
}) {
  return (
    <section className="flex flex-col gap-4">
      {valores.map((v, i) => (
        <div key={i} className="flex flex-col gap-2">
          <CampoCrotal
            titulo={valores.length > 1 ? `Crotal ${i + 1}` : 'Crotal'}
            valor={v}
            prefijo={prefijo}
            ayuda={i > 0 ? '' : undefined}
            onCambio={(nv) => onCambio(valores.map((x, j) => (j === i ? nv : x)))}
          />
          {valores.length > 1 && (
            <button
              type="button"
              onClick={() => onCambio(valores.filter((_, j) => j !== i))}
              className="self-start rounded-xl px-2 py-1 text-base font-semibold text-slate-600 underline"
            >
              Quitar este
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => onCambio([...valores, ''])}
        className="h-14 rounded-2xl border-[3px] border-dashed border-slate-400 bg-white text-lg font-bold text-slate-700 active:bg-slate-100"
      >
        + Añadir otro animal
      </button>
    </section>
  );
}

export function BotonGuardar({
  color,
  habilitado,
  falta,
  onGuardar,
}: {
  color: Color;
  habilitado: boolean;
  falta?: string;
  onGuardar: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
      <div className="mx-auto max-w-xl">
        {!habilitado && falta && <p className="mb-2 text-center text-base font-semibold text-slate-600">Falta: {falta}</p>}
        <button
          type="button"
          disabled={!habilitado}
          onClick={onGuardar}
          className={`h-18 w-full rounded-2xl text-2xl font-extrabold text-white shadow-lg ${
            habilitado ? `${TEMA[color].fondo} active:opacity-80` : 'bg-slate-300'
          }`}
        >
          GUARDAR
        </button>
      </div>
    </div>
  );
}

export function Aviso({ children, tipo = 'info' }: { children: ReactNode; tipo?: 'info' | 'error' }) {
  return (
    <p
      className={`rounded-2xl border-2 p-4 text-lg font-semibold ${
        tipo === 'error' ? 'border-rose-300 bg-rose-50 text-rose-800' : 'border-sky-200 bg-sky-50 text-sky-900'
      }`}
    >
      {children}
    </p>
  );
}
