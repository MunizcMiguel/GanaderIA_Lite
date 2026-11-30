import { useState } from 'react';
import { VentasEnMarcha, type AccionesVenta } from './VentasEnMarcha';
import { Icono, Logo, Marca } from '../iconos';
import type { NombreIcono } from '../iconos';
import type { Registro } from '../storage';

export type BotonInicio = 'ALTAS' | 'BAJAS' | 'MOVIMIENTOS' | 'LIBRO';
export type MenuSuperior = 'RECIENTES' | 'GANADERIA' | 'CROTALES' | 'AGENDAS';

const MENU: { id: MenuSuperior; texto: string; icono: NombreIcono }[] = [
  { id: 'RECIENTES', texto: 'Últimos movimientos', icono: 'reloj' },
  { id: 'GANADERIA', texto: 'Mi ganadería', icono: 'vaca' },
  { id: 'CROTALES', texto: 'Crotales', icono: 'crotal' },
  { id: 'AGENDAS', texto: 'Agendas', icono: 'agenda' },
];

const BOTONES: { id: BotonInicio; texto: string; icono: NombreIcono }[] = [
  { id: 'ALTAS', texto: 'Altas', icono: 'altas' },
  { id: 'BAJAS', texto: 'Bajas', icono: 'bajas' },
  { id: 'MOVIMIENTOS', texto: 'Movimientos', icono: 'venta' },
  { id: 'LIBRO', texto: 'Libro de campo', icono: 'libro' },
];

export function Inicio({
  registros,
  onAbrir,
  onMenu,
  onAjustes,
  pendientes: totalPendientes,
  onAvisos,
  onDictar,
  onSincronizar,
  accionesTramite,
}: {
  registros: Registro[];
  onAbrir: (b: BotonInicio) => void;
  onMenu: (m: MenuSuperior) => void;
  onAjustes: () => void;
  pendientes: number;
  onAvisos: () => void;
  onDictar: () => void;
  onSincronizar: () => void;
  accionesTramite: AccionesVenta;
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-fondo">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-linea bg-white py-3 pr-2 pl-4">
        <div className="flex items-center gap-3">
          <Logo />
          <div className="flex flex-col leading-none">
            <Marca />
            <span className="mt-1 text-xs font-bold tracking-[0.2em] text-gris uppercase">Lite</span>
          </div>
          {/* Solo aparece si hay algo pendiente; con todo al día no se muestra. */}
          {totalPendientes > 0 && (
            <button
              type="button"
              onClick={onAvisos}
              aria-label={`${totalPendientes} cosas pendientes`}
              className="relative ml-1 flex h-12 w-12 items-center justify-center rounded-xl border border-amarillo bg-amarillo text-tinta shadow-sm active:opacity-80"
            >
              <Icono nombre="urgencia" className="h-7 w-7" />
              <span className="absolute -top-2 -right-2 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-alerta px-1 text-xs font-bold text-white">
                {totalPendientes > 99 ? '99+' : totalPendientes}
              </span>
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setMenuAbierto((v) => !v)}
          aria-label="Menú"
          aria-expanded={menuAbierto}
          className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
            menuAbierto ? 'border-marca bg-marca text-amarillo' : 'border-linea text-marca active:bg-marca-claro'
          }`}
        >
          <Icono nombre={menuAbierto ? 'cerrar' : 'menu'} className="h-7 w-7" />
        </button>
      </header>

      {menuAbierto && (
        <div className="fixed inset-0 z-20" onClick={() => setMenuAbierto(false)}>
          <div className="absolute inset-0 bg-black/30" />
          <nav
            aria-label="Menú"
            onClick={(e) => e.stopPropagation()}
            className="absolute top-[76px] right-2 w-[min(20rem,calc(100vw-1rem))] overflow-hidden rounded-2xl border border-linea bg-white shadow-xl"
          >
            <ul className="divide-y divide-linea">
              {[...MENU, { id: 'AJUSTES' as const, texto: 'Ajustes', icono: 'ajustes' as NombreIcono }].map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuAbierto(false);
                      if (m.id === 'AJUSTES') onAjustes();
                      else onMenu(m.id);
                    }}
                    className="flex w-full items-center gap-4 px-4 py-3 text-left active:bg-marca-claro"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-marca text-amarillo">
                      <Icono nombre={m.icono} className="h-6 w-6" />
                    </span>
                    <span className="text-lg font-semibold text-tinta">{m.texto}</span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setMenuAbierto(false);
                    onSincronizar();
                  }}
                  className="flex w-full items-center gap-4 bg-alerta px-4 py-3 text-left active:opacity-85"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                    <Icono nombre="sincronizar" className="h-6 w-6" />
                  </span>
                  <span className="text-lg font-bold text-white">Sincronizar con RemoWeb</span>
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      <main className="flex flex-col gap-8 px-4 pt-6 pb-32">
        <section className="grid grid-cols-2 gap-3">
          {BOTONES.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onAbrir(b.id)}
              className="flex aspect-square min-w-0 flex-col items-center justify-center gap-3 rounded-2xl bg-marca px-2 text-amarillo shadow-md active:bg-marca-oscuro"
            >
              <Icono nombre={b.icono} className="h-14 w-14" />
              <span className="w-full text-center text-[clamp(1rem,4.6vw,1.35rem)] leading-tight font-bold">
                {b.texto}
              </span>
            </button>
          ))}
        </section>

        {/* Visión general de los trámites en curso: bajas a matadero y ventas, por estado. */}
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold tracking-wide text-tinta uppercase">En curso</h2>
          <VentasEnMarcha tipo="MATADERO" titulo="Bajas a matadero" registros={registros} acciones={accionesTramite} resumen />
          <VentasEnMarcha tipo="VENTA" titulo="Ventas" registros={registros} acciones={accionesTramite} resumen />
        </section>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-linea bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {/* Sincronizar con RemoWeb está en el menú ☰; abajo queda solo el micrófono. */}
        <div className="mx-auto flex max-w-xl items-center justify-center">
          <button
            type="button"
            onClick={onDictar}
            aria-label="Dictar por voz"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-alerta text-white shadow-md active:opacity-85"
          >
            <Icono nombre="microfono" className="h-8 w-8" />
          </button>
        </div>
      </nav>
    </div>
  );
}
