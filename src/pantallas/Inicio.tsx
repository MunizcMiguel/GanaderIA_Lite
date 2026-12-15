import { useState } from 'react';
import { MenuTarjeta } from './Tarjeta';
import { VentasEnMarcha, type AccionesVenta } from './VentasEnMarcha';
import { Icono, Logo, Marca } from '../iconos';
import type { NombreIcono } from '../iconos';
import type { Registro } from '../storage';

export type BotonInicio = 'ALTAS' | 'BAJAS' | 'MOVIMIENTOS' | 'LIBRO';
export type MenuSuperior = 'RECIENTES' | 'GANADERIA' | 'CROTALES' | 'AGENDAS' | 'ARCHIVOS' | 'CONTACTO' | 'PAC' | 'APOYO';

const MENU: { id: MenuSuperior; texto: string; icono: NombreIcono }[] = [
  { id: 'RECIENTES', texto: 'Últimos movimientos', icono: 'reloj' },
  { id: 'GANADERIA', texto: 'Mi ganadería', icono: 'vaca' },
  { id: 'CROTALES', texto: 'Crotales', icono: 'crotal' },
  { id: 'AGENDAS', texto: 'Agendas', icono: 'agenda' },
  { id: 'ARCHIVOS', texto: 'Archivos RemoWeb', icono: 'carpeta' },
  { id: 'CONTACTO', texto: 'Contactar RemoWeb', icono: 'telefono' },
  { id: 'PAC', texto: 'PAC y ayudas', icono: 'ayudas' },
  { id: 'APOYO', texto: 'Apoyar el proyecto', icono: 'ok' },
];

const BOTONES: { id: BotonInicio; texto: string; icono: NombreIcono }[] = [
  { id: 'ALTAS', texto: 'Altas', icono: 'altas' },
  { id: 'BAJAS', texto: 'Bajas', icono: 'bajas' },
  { id: 'MOVIMIENTOS', texto: 'Movimientos', icono: 'venta' },
  { id: 'LIBRO', texto: 'Cuaderno de explotación', icono: 'libro' },
];

export function Inicio({
  registros,
  onAbrir,
  onMenu,
  onAjustes,
  onLeerTarjeta,
  mensajesSinLeer,
  avisoPac,
  onOcultarPac,
  onMensajes,
  onMostrarTarjeta,
  onDictar,
  onSincronizar,
  accionesTramite,
}: {
  registros: Registro[];
  onAbrir: (b: BotonInicio) => void;
  onMenu: (m: MenuSuperior) => void;
  onAjustes: () => void;
  onLeerTarjeta: () => void;
  mensajesSinLeer: number;
  avisoPac: { abierto: boolean; dias: number; campana: number } | null;
  onOcultarPac: () => void;
  onMensajes: () => void;
  onMostrarTarjeta: () => void;
  onDictar: () => void;
  onSincronizar: () => void;
  accionesTramite: AccionesVenta;
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [tarjeta, setTarjeta] = useState(false);
  const [quitarPac, setQuitarPac] = useState(false);

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-fondo">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-1 border-b border-linea bg-white py-3 pr-2 pl-3">
        <div className="flex min-w-0 items-center gap-2">
          <Logo />
          <div className="flex flex-col leading-none">
            <Marca className="text-xl" />
            <span className="mt-1 text-xs font-bold tracking-[0.2em] text-gris uppercase">Lite</span>
          </div>
          {/* Tarjeta: leer el QR de otro o mostrar el de mi ganadería. */}
          <button
            type="button"
            onClick={() => setTarjeta(true)}
            aria-label="Tarjeta: leer o mostrar QR"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amarillo bg-amarillo text-marca shadow-sm active:opacity-80"
          >
            <Icono nombre="tarjeta" className="h-7 w-7" />
          </button>
          {/* Mensajes y avisos de la Administración, por temáticas. */}
          <button
            type="button"
            onClick={onMensajes}
            aria-label={mensajesSinLeer ? `Mensajes: ${mensajesSinLeer} sin leer` : 'Mensajes'}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-marca text-amarillo shadow-sm active:bg-marca-oscuro"
          >
            <Icono nombre="sobre" className="h-7 w-7" />
            {mensajesSinLeer > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-xs font-bold text-white">
                {mensajesSinLeer > 9 ? '9+' : mensajesSinLeer}
              </span>
            )}
          </button>

        </div>
        <button
          type="button"
          onClick={() => setMenuAbierto((v) => !v)}
          aria-label="Menú"
          aria-expanded={menuAbierto}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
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

        {/* Tarjeta de la PAC: solo desde 60 días antes de abrirse el plazo hasta que se cierra. */}
        {avisoPac && (
          <div className="flex items-stretch overflow-hidden rounded-2xl border-2 border-amarillo bg-amarillo/15 shadow-sm">
            <button type="button" onClick={() => onMenu('PAC')} className="flex flex-1 items-center gap-4 p-4 text-left active:bg-amarillo/30">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amarillo text-marca">
                <Icono nombre="ayudas" className="h-9 w-9" />
              </span>
              <span className="flex flex-1 flex-col leading-tight">
                <span className="text-sm font-bold tracking-wide text-gris uppercase">PAC {avisoPac.campana}</span>
                <span className="text-xl font-extrabold text-tinta">{avisoPac.abierto ? 'Plazo abierto' : 'Prepara tu solicitud'}</span>
                <span className="text-base font-semibold text-ia">
                  {avisoPac.abierto ? `Quedan ${avisoPac.dias} días` : `El plazo se abre en ${avisoPac.dias} días`}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setQuitarPac(true)}
              aria-label="Quitar el aviso de la PAC del inicio"
              className="flex w-14 shrink-0 items-center justify-center border-l border-amarillo/60 text-gris active:bg-amarillo/30"
            >
              <Icono nombre="papelera" className="h-6 w-6" />
            </button>
          </div>
        )}
        {quitarPac && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="titulo-quitar-pac">
            <div className="flex w-full max-w-lg flex-col gap-4 rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl">
              <h2 id="titulo-quitar-pac" className="flex items-center gap-2 text-xl font-extrabold">
                <Icono nombre="papelera" className="h-6 w-6 text-alerta" /> Quitar el aviso de la PAC
              </h2>
              <p className="text-base leading-relaxed">
                Si este año no vas a solicitar la PAC, el aviso dejará de salir en la pantalla de inicio. No se borra nada de lo que
                hayas preparado.
              </p>
              <p className="rounded-xl bg-marca-claro px-4 py-3 text-base leading-relaxed text-marca-oscuro">
                <b>Para volver a verlo aquí:</b> menú <b>☰</b> → <b>PAC y ayudas</b> → marca <b>«Mostrar el aviso de la PAC en el
                inicio»</b> (al final de la pantalla).
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuitarPac(false);
                  onOcultarPac();
                }}
                className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-alerta px-4 text-lg font-bold text-white active:opacity-85"
              >
                <Icono nombre="papelera" className="h-6 w-6" /> Quitar del inicio
              </button>
              <button
                type="button"
                onClick={() => setQuitarPac(false)}
                className="flex min-h-14 items-center justify-center rounded-2xl border border-linea bg-white px-4 text-lg font-semibold active:bg-fondo"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Visión general de los trámites en curso: bajas a matadero y ventas, por estado. */}
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold tracking-wide text-tinta uppercase">En curso</h2>
          <VentasEnMarcha tipo="MATADERO" titulo="Bajas a matadero" registros={registros} acciones={accionesTramite} resumen />
          <VentasEnMarcha tipo="VENTA" titulo="Ventas" registros={registros} acciones={accionesTramite} resumen />
        </section>
      </main>

      {tarjeta && (
        <MenuTarjeta
          onCerrar={() => setTarjeta(false)}
          onLeer={() => {
            setTarjeta(false);
            onLeerTarjeta();
          }}
          onMostrar={() => {
            setTarjeta(false);
            onMostrarTarjeta();
          }}
        />
      )}

      {/* Micrófono flotante abajo a la derecha (Sincronizar con RemoWeb está en el menú ☰). */}
      <button
        type="button"
        onClick={onDictar}
        aria-label="Dictar por voz"
        className="fixed right-[max(1rem,calc((100vw-36rem)/2+1rem))] bottom-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] z-10 flex h-16 w-16 items-center justify-center rounded-full bg-alerta text-white shadow-lg ring-4 ring-white active:opacity-85"
      >
        <Icono nombre="microfono" className="h-8 w-8" />
      </button>
    </div>
  );
}
