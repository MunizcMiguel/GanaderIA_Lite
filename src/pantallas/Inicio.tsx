import { useState } from 'react';
import { PLAZO_NOTIFICAR_DIAS } from '../datos';
import { Icono, Logo, Marca } from '../iconos';
import type { NombreIcono } from '../iconos';
import type { Registro } from '../storage';
import { diasEntre, fechaBonita, hoyIso } from '../util';
import { conTramite, estadoDe, infoEstado } from '../ventas';
import { CON_PLAZO, ICONO_TIPO, NOMBRE_MODO, NOMBRE_TIPO } from './textos';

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
  onVerRegistro,
  onAjustes,
  pendientes: totalPendientes,
  onAvisos,
  onDictar,
  onSincronizar,
}: {
  registros: Registro[];
  onAbrir: (b: BotonInicio) => void;
  onMenu: (m: MenuSuperior) => void;
  onVerRegistro: (id: string) => void;
  onAjustes: () => void;
  pendientes: number;
  onAvisos: () => void;
  onDictar: () => void;
  onSincronizar: () => void;
}) {
  const [verHechos, setVerHechos] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const pendientes = registros.filter((r) => !r.hechoEnRemoWeb);
  const hechos = registros.filter((r) => r.hechoEnRemoWeb);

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

        <section className="flex flex-col gap-3">
          <h2 className="flex items-center justify-between text-base font-semibold tracking-wide text-gris uppercase">
            Pendiente en RemoWeb
            {pendientes.length > 0 && (
              <span className="rounded-full bg-tinta px-2.5 py-0.5 text-sm text-white">{pendientes.length}</span>
            )}
          </h2>
          {pendientes.length === 0 ? (
            <p className="rounded-xl border border-linea bg-white p-4 text-base text-gris">No hay nada pendiente.</p>
          ) : (
            <ul className="divide-y divide-linea overflow-hidden rounded-xl border border-linea bg-white">
              {pendientes.map((r) => (
                <Fila key={r.id} r={r} onClick={() => onVerRegistro(r.id)} />
              ))}
            </ul>
          )}
        </section>

        {hechos.length > 0 && (
          <section className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setVerHechos((v) => !v)}
              className="text-left text-base font-medium text-marca"
            >
              {verHechos ? 'Ocultar' : 'Ver'} ya comunicados ({hechos.length})
            </button>
            {verHechos && (
              <ul className="divide-y divide-linea overflow-hidden rounded-xl border border-linea bg-white">
                {hechos.map((r) => (
                  <Fila key={r.id} r={r} onClick={() => onVerRegistro(r.id)} />
                ))}
              </ul>
            )}
          </section>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-linea bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button
            type="button"
            onClick={onSincronizar}
            className="flex h-16 flex-1 items-center justify-center gap-2 rounded-2xl bg-marca px-3 text-base leading-tight font-bold text-white active:bg-marca-oscuro"
          >
            <Icono nombre="sincronizar" className="h-6 w-6 shrink-0 text-amarillo" />
            Sincronizar con RemoWeb
          </button>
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

function Fila({ r, onClick }: { r: Registro; onClick: () => void }) {
  const conPlazo = !r.hechoEnRemoWeb && CON_PLAZO.includes(r.tipo);
  const quedan = PLAZO_NOTIFICAR_DIAS - diasEntre(r.fecha, hoyIso());
  const urgente = quedan <= 2;
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-fondo">
        <Icono nombre={ICONO_TIPO[r.tipo]} className="h-6 w-6 shrink-0 text-marca" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-lg font-medium">
            {NOMBRE_TIPO[r.tipo]}
            {r.modo ? <span className="text-gris"> · {NOMBRE_MODO[r.modo]}</span> : null}
          </span>
          <span className="truncate text-sm text-gris">
            {r.crotales.length > 1 ? `${r.crotales.length} animales` : `Crotal …${r.crotales[0]?.slice(-4)}`}
            {' · '}
            {fechaBonita(r.fecha)}
          </span>
        </span>
        {conTramite(r) && !r.hechoEnRemoWeb && (
          <span
            className={`h-3.5 w-3.5 shrink-0 rounded-full ${infoEstado(estadoDe(r)).punto}`}
            title={infoEstado(estadoDe(r)).etiqueta}
            aria-label={infoEstado(estadoDe(r)).etiqueta}
          />
        )}
        {conPlazo && (
          <span
            className={`shrink-0 text-right text-sm font-semibold ${urgente ? 'text-alerta' : 'text-gris'}`}
          >
            {quedan >= 0 ? `${quedan} días` : 'Fuera de plazo'}
          </span>
        )}
        <Icono nombre="derecha" className="h-5 w-5 shrink-0 text-gris" />
      </button>
    </li>
  );
}
