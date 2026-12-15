import { useMemo, useState, type ReactNode } from 'react';
import type { AnimalCenso } from '../censo';
import type { Parcela } from '../cuaderno';
import { Icono } from '../iconos';
import {
  avisoPlazo,
  avisosMonitorizacion,
  ayudasPac,
  calendarioPac,
  campanaVigente,
  datosPac,
  DOCUMENTOS_CITA,
  NOMBRE_ESTADO,
  pdfPac,
  plazoSolicitud,
  type AvisoMonitorizacion,
  type Cumple,
  type EstadoPac,
  type EstadoSolicitud,
} from '../pac';
import type { Ajustes, Registro } from '../storage';
import { Cabecera, Campo, Opciones, Pantalla, Texto } from '../ui';
import { hoyIso } from '../util';

const fmt = (n: number) => n.toLocaleString('es-ES', { maximumFractionDigits: 2 });
const fechaLarga = (f: string) => new Date(`${f}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });

const MARCA_CUMPLE: Record<Cumple, { texto: string; clase: string }> = {
  CUMPLE: { texto: 'Cumples', clase: 'bg-emerald-100 text-emerald-800' },
  REVISA: { texto: 'Revisa', clase: 'bg-amber-100 text-amber-900' },
  NO_APLICA: { texto: 'No aplica', clase: 'bg-stone-100 text-stone-600' },
};

function Bloque({ titulo, children, extra }: { titulo: string; children: ReactNode; extra?: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-wide text-gris uppercase">{titulo}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}

function Dato({ valor, texto }: { valor: string; texto: string }) {
  return (
    <div className="flex flex-col rounded-xl border border-linea bg-white px-3 py-2.5">
      <span className="text-2xl font-extrabold text-marca">{valor}</span>
      <span className="text-sm leading-tight text-gris">{texto}</span>
    </div>
  );
}

/** PAC y ayudas: la app prepara la Solicitud Única con lo que ya sabe; la presenta la entidad colaboradora. */
export function Pac({
  animales,
  parcelas,
  registros,
  ajustes,
  estado,
  onCambiarEstado,
  onVerCuaderno,
  onVolver,
}: {
  animales: AnimalCenso[];
  parcelas: Parcela[];
  registros: Registro[];
  ajustes: Ajustes;
  estado: EstadoPac;
  onCambiarEstado: (e: EstadoPac) => void;
  onVerCuaderno: () => void;
  onVolver: () => void;
}) {
  const hoy = hoyIso();
  const campana = campanaVigente(hoy);
  const plazo = plazoSolicitud(campana);
  const aviso = avisoPlazo(hoy);
  const d = useMemo(() => datosPac(animales, parcelas, registros, hoy, estado.comunales), [animales, parcelas, registros, hoy, estado.comunales]);
  const ayudas = useMemo(() => ayudasPac(d), [d]);
  const monit = useMemo(() => avisosMonitorizacion(parcelas), [parcelas]);
  const [verNodrizas, setVerNodrizas] = useState(false);
  const [envio, setEnvio] = useState(false);
  const [generando, setGenerando] = useState(false);
  const cambia = (c: Partial<EstadoPac>) => onCambiarEstado({ ...estado, ...c });

  const descargarPdf = async () => {
    setGenerando(true);
    try {
      const doc = await pdfPac(d, ayudas, estado, campana, { titular: ajustes.nombreGanaderia, cea: ajustes.ceaGanaderia });
      doc.save(`PAC-${campana}-resumen-GanaderIA.pdf`);
      if (!estado.documentos.includes('Resumen de GanaderIA (PDF)'))
        cambia({ documentos: [...estado.documentos, 'Resumen de GanaderIA (PDF)'] });
    } finally {
      setGenerando(false);
    }
  };

  return (
    <Pantalla>
      <Cabecera titulo="PAC y ayudas" subtitulo={`Solicitud Única ${campana} · orientativo`} onVolver={onVolver} />
      <main className="flex flex-1 flex-col gap-7 px-4 pt-5 pb-36">
        {/* Mi solicitud */}
        <section className="flex flex-col gap-3 rounded-2xl bg-marca p-4 text-white shadow-md">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-wide text-amarillo uppercase">Mi solicitud {campana}</span>
              <span className="text-2xl font-extrabold">{NOMBRE_ESTADO[estado.estado]}</span>
            </div>
            <span className="rounded-xl bg-white/15 px-3 py-1.5 text-center text-sm leading-tight font-bold">
              {aviso?.abierto ? (
                <>
                  Quedan
                  <br />
                  <span className="text-2xl text-amarillo">{aviso.dias}</span> días
                </>
              ) : aviso ? (
                <>
                  Se abre en
                  <br />
                  <span className="text-2xl text-amarillo">{aviso.dias}</span> días
                </>
              ) : hoy > plazo.fin ? (
                'Plazo cerrado'
              ) : (
                'Plazo cerrado'
              )}
            </span>
          </div>
          <p className="text-sm text-white/85">
            Plazo: del {fechaLarga(plazo.inicio)} al {fechaLarga(plazo.fin)}. La presenta tu entidad colaboradora o la oficina
            comarcal; aquí la preparas.
          </p>
        </section>

        <Campo titulo="¿En qué punto está?">
          <Opciones<EstadoSolicitud>
            valor={estado.estado}
            onCambio={(v) => cambia({ estado: v })}
            opciones={(Object.keys(NOMBRE_ESTADO) as EstadoSolicitud[]).map((v) => ({ valor: v, texto: NOMBRE_ESTADO[v] }))}
          />
        </Campo>
        <Campo titulo="Entidad colaboradora">
          <Texto valor={estado.entidad} onCambio={(v) => cambia({ entidad: v })} placeholder="Ej.: Cooperativa, OCA de tu comarca…" />
        </Campo>
        <Campo titulo="Fecha de la cita">
          <input
            type="date"
            value={estado.cita}
            onChange={(e) => cambia({ cita: e.target.value })}
            className="h-14 w-full rounded-lg border border-linea bg-white px-4 text-xl outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
          />
        </Campo>

        {/* Lo que la app ya sabe */}
        <Bloque titulo="Lo que la app ya sabe">
          <div className="grid grid-cols-2 gap-2">
            <Dato valor={String(d.activos)} texto="animales activos" />
            <Dato valor={fmt(d.ugm)} texto="UGM (unidades de ganado mayor)" />
            <Dato valor={String(d.nodrizasPosibles.length)} texto="posibles vacas nodrizas" />
            <Dato valor={`${fmt(d.haTotal)} ha`} texto={`${d.parcelas.length} parcelas y pastos comunales`} />
            <Dato valor={`${fmt(d.haForrajera)} ha`} texto="prados y pastos" />
            <Dato valor={fmt(d.carga)} texto="carga ganadera (UGM/ha)" />
          </div>
          <label className="flex items-center justify-between gap-3 rounded-xl border border-linea bg-white px-3 py-2">
            <span className="text-base leading-tight">Pastos comunales asignados (ha)</span>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              value={estado.comunales}
              onChange={(e) => cambia({ comunales: Math.max(0, Number(e.target.value) || 0) })}
              className="h-12 w-24 rounded-lg border border-linea px-3 text-right text-xl outline-none focus:border-marca"
            />
          </label>
          <button type="button" onClick={() => setVerNodrizas((v) => !v)} className="self-start text-base font-bold text-ia underline">
            {verNodrizas ? 'Ocultar' : 'Ver'} las posibles nodrizas
          </button>
          {verNodrizas && (
            <ul className="flex max-h-72 flex-col divide-y divide-linea overflow-y-auto rounded-xl border border-linea bg-white text-sm">
              {d.nodrizasPosibles.map((a) => (
                <li key={a.crotal} className="flex items-center justify-between gap-2 px-3 py-2">
                  <span>
                    <span className="font-mono font-bold">{a.crotal.slice(-4)}</span> {a.nombre ?? ''}
                  </span>
                  <span className="text-gris">
                    {a.raza} {d.nodrizasConParto.includes(a) ? '· parto registrado' : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-sm text-gris">
            Nodriza: hembra de aptitud cárnica de 2 años o más. Para la ayuda debe haber parido en los últimos 20 meses: la app
            solo conoce los partos que has registrado.{' '}
            <button type="button" onClick={onVerCuaderno} className="font-bold text-ia underline">
              Revisar parcelas
            </button>
          </p>
        </Bloque>

        {/* Ayudas */}
        <Bloque titulo="Ayudas que podrías pedir">
          <ul className="flex flex-col gap-2">
            {ayudas.map((a) => {
              const mc = MARCA_CUMPLE[a.cumple];
              return (
                <li key={a.id} className="flex flex-col gap-1 rounded-xl border border-linea bg-white p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-lg leading-snug font-bold">{a.nombre}</span>
                    <span className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-bold ${mc.clase}`}>{mc.texto}</span>
                  </div>
                  <span className="text-sm text-gris">{a.que}</span>
                  <span className="text-sm font-semibold">{a.motivo}</span>
                </li>
              );
            })}
          </ul>
          <p className="text-sm text-gris">Comprobación orientativa, sin importes: los requisitos exactos los confirma tu entidad.</p>
        </Bloque>

        {/* Monitorización */}
        <Bloque titulo="Avisos de monitorización">
          <p className="text-sm text-gris">
            La Administración revisa las parcelas por satélite. Cuando no ve clara la actividad, pide una foto geolocalizada.
          </p>
          {monit.map((m) => (
            <AvisoFoto
              key={m.id}
              aviso={m}
              foto={estado.fotos[m.id]}
              onFoto={(f) => cambia({ fotos: { ...estado.fotos, [m.id]: f } })}
            />
          ))}
        </Bloque>

        {/* Documentos para la cita */}
        <Bloque titulo="Lo que llevar a la cita" extra={<span className="text-sm font-bold text-ia">{estado.documentos.length}/{DOCUMENTOS_CITA.length}</span>}>
          <ul className="flex flex-col divide-y divide-linea rounded-xl border border-linea bg-white">
            {DOCUMENTOS_CITA.map((doc) => {
              const ok = estado.documentos.includes(doc);
              return (
                <li key={doc}>
                  <label className="flex min-h-13 items-center gap-3 px-3 py-2">
                    <input
                      type="checkbox"
                      checked={ok}
                      onChange={() =>
                        cambia({ documentos: ok ? estado.documentos.filter((x) => x !== doc) : [...estado.documentos, doc] })
                      }
                      className="h-6 w-6 shrink-0 accent-[#0f3d2e]"
                    />
                    <span className={`text-base ${ok ? 'text-gris line-through' : ''}`}>{doc}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Bloque>

        {/* Calendario */}
        <Bloque titulo={`Calendario PAC ${campana}`}>
          <ol className="flex flex-col gap-0 border-l-2 border-marca-claro pl-4">
            {calendarioPac(campana).map((h) => {
              const pasado = h.fecha < hoy;
              return (
                <li key={h.fecha} className="relative pb-3">
                  <span className={`absolute top-1.5 -left-[1.4rem] h-3 w-3 rounded-full ${pasado ? 'bg-linea' : 'bg-marca'}`} />
                  <span className={`block text-sm font-bold ${pasado ? 'text-gris' : 'text-ia'}`}>{fechaLarga(h.fecha)}</span>
                  <span className={pasado ? 'text-gris' : ''}>{h.texto}</span>
                </li>
              );
            })}
          </ol>
          <p className="text-sm text-gris">Te avisaremos de cada fecha en el chat «Ayudas y PAC» del sobre.</p>
        </Bloque>

        {/* Resumen */}
        <Bloque titulo="Resumen para tu entidad">
          <button
            type="button"
            onClick={descargarPdf}
            disabled={generando}
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-marca px-4 text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro"
          >
            <Icono nombre="descargar" /> {generando ? 'Preparando…' : 'Descargar resumen (PDF)'}
          </button>
          <button
            type="button"
            onClick={() => setEnvio(true)}
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-linea bg-white px-4 text-lg font-semibold active:bg-fondo"
          >
            Enviar a mi entidad colaboradora
          </button>
        </Bloque>
      </main>

      {envio && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" role="dialog" aria-modal="true">
          <div className="flex w-full max-w-lg flex-col gap-4 rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">
            <h2 className="text-xl font-extrabold">Envío a la entidad colaboradora</h2>
            <p className="text-base leading-relaxed">
              Aquí se enviará el resumen directamente a tu entidad colaboradora para que prepare la Solicitud Única. En esta demo
              no se envía nada: descarga el PDF y llévalo a la cita.
            </p>
            <button type="button" onClick={() => setEnvio(false)} className="min-h-14 rounded-2xl bg-marca text-lg font-bold text-amarillo">
              Entendido
            </button>
          </div>
        </div>
      )}
    </Pantalla>
  );
}

function AvisoFoto({
  aviso,
  foto,
  onFoto,
}: {
  aviso: AvisoMonitorizacion;
  foto?: EstadoPac['fotos'][string];
  onFoto: (f: EstadoPac['fotos'][string]) => void;
}) {
  const [buscando, setBuscando] = useState(false);
  const elegida = (archivo: File | undefined) => {
    if (!archivo) return;
    const guardar = (posicion?: string) =>
      onFoto({ fecha: hoyIso(), hora: new Date().toTimeString().slice(0, 5), posicion, archivo: archivo.name });
    if (!navigator.geolocation) return guardar();
    setBuscando(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setBuscando(false);
        guardar(`${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}`);
      },
      () => {
        setBuscando(false);
        guardar();
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
  return (
    <div className={`flex flex-col gap-2 rounded-xl border p-3 ${foto ? 'border-emerald-200 bg-emerald-50' : 'border-amber-300 bg-amber-50'}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-lg font-bold">{aviso.parcela}</span>
        {aviso.sigpac && <span className="font-mono text-xs text-gris">SIGPAC {aviso.sigpac}</span>}
      </div>
      <p className="text-sm">{aviso.texto}</p>
      {foto ? (
        <p className="text-sm font-semibold text-emerald-800">
          ✓ Foto enviada el {fechaLarga(foto.fecha)} a las {foto.hora}
          {foto.posicion ? ` · posición ${foto.posicion}` : ' · sin posición (activa la ubicación)'}
        </p>
      ) : (
        <>
          <p className="text-sm font-semibold text-amber-900">Plazo: hasta el {fechaLarga(aviso.plazo)}</p>
          <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-marca px-3 font-bold text-amarillo active:bg-marca-oscuro">
            <Icono nombre="camara" /> {buscando ? 'Buscando la posición…' : 'Hacer la foto'}
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => elegida(e.target.files?.[0])} />
          </label>
        </>
      )}
    </div>
  );
}
