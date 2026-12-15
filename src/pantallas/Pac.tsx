import { useMemo, useRef, useState, type ReactNode } from 'react';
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
  ENTIDAD_PAC,
  mensajesTecnico,
  NOMBRE_ESTADO,
  pdfPac,
  plazoSolicitud,
  type AvisoMonitorizacion,
  type Cumple,
  type EstadoPac,
  type EnvioPac,
  type EstadoSolicitud,
} from '../pac';
import type { Ajustes, Registro } from '../storage';
import { Cabecera, Campo, Opciones, Pantalla } from '../ui';
import { OtrosTramites } from './OtrosTramites';
import { comunalesPorDefecto, ordenarAyudas, type TipoGanaderia } from '../tipoGanaderia';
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

/** Mi entidad colaboradora: chat con sus técnicos, la Solicitud Única (PAC) y otros trámites con los que suele ayudar. */
export function Pac({
  animales,
  parcelas,
  registros,
  ajustes,
  estado,
  onCambiarEstado,
  onVerCuaderno,
  onIr,
  tipo,
  onVolver,
}: {
  animales: AnimalCenso[];
  parcelas: Parcela[];
  registros: Registro[];
  ajustes: Ajustes;
  estado: EstadoPac;
  onCambiarEstado: (e: EstadoPac) => void;
  onVerCuaderno: () => void;
  onIr: (destino: 'BAJAS' | 'MENSAJES') => void;
  tipo: TipoGanaderia;
  onVolver: () => void;
}) {
  const [pestana, setPestana] = useState<'CHAT' | 'PAC' | 'TRAMITES'>('PAC');
  const hoy = hoyIso();
  const campana = campanaVigente(hoy);
  const plazo = plazoSolicitud(campana);
  const aviso = avisoPlazo(hoy);
  const comunales = estado.comunales ?? comunalesPorDefecto(tipo);
  const d = useMemo(() => datosPac(animales, parcelas, registros, hoy, comunales), [animales, parcelas, registros, hoy, comunales]);
  const ayudas = useMemo(() => ordenarAyudas(ayudasPac(d, tipo), tipo), [d, tipo]);
  const [pedirComunales, setPedirComunales] = useState(false);
  const monit = useMemo(() => avisosMonitorizacion(parcelas), [parcelas]);
  const [verNodrizas, setVerNodrizas] = useState(false);
  const [generando, setGenerando] = useState(false);
  const cambia = (c: Partial<EstadoPac>) => onCambiarEstado({ ...estado, ...c });

  const descargarPdf = async () => {
    setGenerando(true);
    try {
      const doc = await pdfPac(d, ayudas, estado, campana, { titular: ajustes.nombreGanaderia, cea: ajustes.ceaGanaderia });
      doc.save(`PAC-${campana}-resumen-GanaderIA.pdf`);
    } finally {
      setGenerando(false);
    }
  };

  const enviarResumen = async () => {
    setGenerando(true);
    try {
      await pdfPac(d, ayudas, estado, campana, { titular: ajustes.nombreGanaderia, cea: ajustes.ceaGanaderia });
      enviar('Resumen de GanaderIA (PDF)', `PAC-${campana}-resumen-GanaderIA.pdf`);
    } finally {
      setGenerando(false);
    }
  };
  const enviar = (documento: string, archivo: string) => {
    const e: EnvioPac = { id: Date.now().toString(36), documento, archivo, fecha: hoyIso(), hora: new Date().toTimeString().slice(0, 5) };
    cambia({
      envios: [...estado.envios, e],
      documentos: documento !== 'Otro documento' && !estado.documentos.includes(documento) ? [...estado.documentos, documento] : estado.documentos,
    });
  };

  return (
    <Pantalla>
      <Cabecera titulo="Mi entidad colaboradora" subtitulo="PAC y otros trámites · demo" onVolver={onVolver} />
      <main className="flex flex-1 flex-col gap-7 px-4 pt-5 pb-36">
        <Opciones<'CHAT' | 'PAC' | 'TRAMITES'>
          valor={pestana}
          onCambio={setPestana}
          columnas={3}
          opciones={[
            { valor: 'CHAT', texto: '💬 Técnicos' },
            { valor: 'PAC', texto: '€ PAC' },
            { valor: 'TRAMITES', texto: '📋 Trámites' },
          ]}
        />
        {pestana === 'CHAT' && (
          <>
            <CanalEntidad estado={estado} onCambiar={cambia} onAdjuntar={enviar} />
            <p className="text-sm text-gris">
              Puede ser tu banco, cooperativa u organización agraria, si está autorizada. Demo: los mensajes y archivos no salen de
              este móvil.
            </p>
          </>
        )}
        {pestana === 'TRAMITES' && (
          <OtrosTramites
            onPedir={(t) => {
              cambia({
                notas: [
                  ...estado.notas,
                  nota(`📌 Quiero ayuda con: ${t}`),
                  { ...nota(`Recibido. Te ayudamos con «${t}». Envíanos por aquí la documentación y te decimos si falta algo.`), tecnico: true },
                ],
              });
              setPestana('CHAT');
              window.scrollTo(0, 0);
            }}
            onIr={(d) => (d === 'PAC' ? setPestana('PAC') : onIr(d))}
          />
        )}
        {pestana === 'PAC' && (
          <>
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
            Plazo: del {fechaLarga(plazo.inicio)} al {fechaLarga(plazo.fin)}. La tramita {ENTIDAD_PAC} autorizada (o la oficina
            comarcal): aquí la preparas y envías la documentación a sus técnicos.
          </p>
        </section>

        <Campo titulo="¿En qué punto está?">
          <Opciones<EstadoSolicitud>
            valor={estado.estado}
            onCambio={(v) => cambia({ estado: v })}
            opciones={(Object.keys(NOMBRE_ESTADO) as EstadoSolicitud[]).map((v) => ({ valor: v, texto: NOMBRE_ESTADO[v] }))}
          />
        </Campo>
        <button
          type="button"
          onClick={() => setPestana('CHAT')}
          className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-marca bg-white px-4 text-lg font-bold text-marca active:bg-marca-claro"
        >
          💬 Hablar con los técnicos{estado.cita ? ` · cita el ${fechaLarga(estado.cita)}` : ''}
        </button>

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
          {tipo === 'LECHE' && !comunales && !pedirComunales ? (
            <button type="button" onClick={() => setPedirComunales(true)} className="self-start text-base font-semibold text-ia underline">
              ¿Subes ganado a pastos comunales?
            </button>
          ) : (
          <label className="flex items-center justify-between gap-3 rounded-xl border border-linea bg-white px-3 py-2">
            <span className="text-base leading-tight">Pastos comunales asignados (ha)</span>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              value={comunales}
              onChange={(e) => cambia({ comunales: Math.max(0, Number(e.target.value) || 0) })}
              className="h-12 w-24 rounded-lg border border-linea px-3 text-right text-xl outline-none focus:border-marca"
            />
          </label>
          )}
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
        <Bloque titulo={`Ayudas que podrías pedir · ganadería de ${tipo === 'LECHE' ? 'leche' : tipo === 'CARNE' ? 'carne' : 'tipo mixto'}`}>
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

        {/* Documentación para los técnicos */}
        <Bloque
          titulo="Documentación para tu entidad"
          extra={<span className="text-sm font-bold text-ia">{estado.documentos.length}/{DOCUMENTOS_CITA.length}</span>}
        >
          <ul className="flex flex-col divide-y divide-linea rounded-xl border border-linea bg-white">
            {DOCUMENTOS_CITA.map((doc) => {
              const enviado = [...estado.envios].reverse().find((e) => e.documento === doc);
              const esResumen = doc === 'Resumen de GanaderIA (PDF)';
              return (
                <li key={doc} className="flex min-h-14 items-center gap-3 px-3 py-2">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${enviado ? 'bg-emerald-600 text-white' : 'border-2 border-linea text-transparent'}`}>
                    ✓
                  </span>
                  <span className="flex flex-1 flex-col leading-tight">
                    <span className="text-base font-semibold">{doc}</span>
                    {enviado && (
                      <span className="text-xs text-gris">
                        Enviado {cuandoCorto(enviado.fecha)} · {enviado.archivo}
                      </span>
                    )}
                  </span>
                  {esResumen ? (
                    <button
                      type="button"
                      onClick={enviarResumen}
                      disabled={generando}
                      className="min-h-11 shrink-0 rounded-xl bg-marca px-3 text-sm font-bold text-amarillo active:bg-marca-oscuro"
                    >
                      {generando ? '…' : enviado ? 'Reenviar' : 'Enviar'}
                    </button>
                  ) : (
                    <BotonAdjuntar texto={enviado ? 'Otro' : 'Adjuntar'} onArchivo={(a) => enviar(doc, a.name)} />
                  )}
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={descargarPdf}
            disabled={generando}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-linea bg-white px-4 font-semibold active:bg-fondo"
          >
            <Icono nombre="descargar" /> Descargar el resumen en este móvil
          </button>
          <p className="text-sm text-gris">
            Demo: los archivos no salen de este móvil. En la versión real llegarán directamente a los técnicos de {ENTIDAD_PAC}.
          </p>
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

        <label className="flex items-center gap-3 rounded-xl border border-linea bg-white px-3 py-3">
          <input
            type="checkbox"
            checked={!estado.tarjetaOculta}
            onChange={(e) => cambia({ tarjetaOculta: !e.target.checked })}
            className="h-6 w-6 shrink-0 accent-[#0f3d2e]"
          />
          <span className="flex flex-col leading-tight">
            <span className="text-base font-semibold">Mostrar el aviso de la PAC en el inicio</span>
            <span className="text-sm text-gris">Sale desde 60 días antes de abrirse el plazo hasta que se cierra.</span>
          </span>
        </label>
          </>
        )}
      </main>
    </Pantalla>
  );
}

const cuandoCorto = (f: string) => (f === hoyIso() ? 'hoy' : f === hoyIso(-1) ? 'ayer' : `el ${fechaLarga(f)}`);

function BotonAdjuntar({ texto, onArchivo }: { texto: string; onArchivo: (f: File) => void }) {
  return (
    <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-marca px-3 text-sm font-bold text-marca active:bg-marca-claro">
      📎 {texto}
      <input
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onArchivo(f);
          e.target.value = '';
        }}
      />
    </label>
  );
}

/** Canal con los técnicos de la entidad colaboradora: sus mensajes, la cita y lo que el ganadero envía. */
function CanalEntidad({
  estado,
  onCambiar,
  onAdjuntar,
}: {
  estado: EstadoPac;
  onCambiar: (c: Partial<EstadoPac>) => void;
  onAdjuntar: (documento: string, archivo: string) => void;
}) {
  const [texto, setTexto] = useState('');
  const caja = useRef<HTMLDivElement>(null);
  const tecnicos = mensajesTecnico();
  type Burbuja = { clave: string; fecha: string; hora: string; mio: boolean; contenido: ReactNode };
  const burbujas: Burbuja[] = [
    ...tecnicos.map((t) => ({
      clave: t.id,
      fecha: t.fecha,
      hora: t.hora,
      mio: false,
      contenido: (
        <>
          <p>{t.texto}</p>
          {t.cita && (
            <div className="mt-2 flex flex-col gap-2 rounded-lg bg-marca-claro p-2">
              <span className="font-bold text-marca">📅 {fechaLarga(t.cita)} a las 10:00 · en la oficina</span>
              {estado.cita === t.cita ? (
                <span className="text-sm font-bold text-emerald-700">✓ Cita confirmada</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onCambiar({ cita: t.cita!, notas: [...estado.notas, nota('Confirmo la cita, gracias.')] })}
                    className="min-h-11 rounded-full bg-marca px-3 text-sm font-bold text-amarillo"
                  >
                    Confirmar la cita
                  </button>
                  <button
                    type="button"
                    onClick={() => onCambiar({ notas: [...estado.notas, nota('¿Podemos buscar otra fecha?')] })}
                    className="min-h-11 rounded-full border border-marca px-3 text-sm font-bold text-marca"
                  >
                    Pedir otra fecha
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      ),
    })),
    ...estado.envios.map((e) => ({
      clave: e.id,
      fecha: e.fecha,
      hora: e.hora,
      mio: true,
      contenido: (
        <p>
          📎 <b>{e.documento}</b>
          <br />
          <span className="text-sm text-gris">{e.archivo}</span>
        </p>
      ),
    })),
    ...estado.notas.map((n, i) => ({ clave: `n${i}`, fecha: n.fecha, hora: n.hora, mio: !n.tecnico, contenido: <p>{n.texto}</p> })),
  ].sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));

  const mandar = () => {
    const t = texto.trim();
    if (!t) return;
    onCambiar({ notas: [...estado.notas, nota(t)] });
    setTexto('');
    setTimeout(() => caja.current?.scrollTo({ top: caja.current.scrollHeight, behavior: 'smooth' }), 50);
  };

  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-linea">
      <div className="flex items-center gap-3 bg-marca px-3 py-2.5 text-white">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amarillo text-xl" aria-hidden>
          🏦
        </span>
        <span className="flex flex-col leading-tight">
          <span className="font-extrabold">Mi entidad colaboradora</span>
          <span className="text-sm text-white/80">Técnicos · entidad autorizada</span>
        </span>
      </div>
      <div ref={caja} className="flex max-h-[26rem] flex-col gap-2 overflow-y-auto bg-[#efeae2] p-3">
        {burbujas.map((b) => (
          <div
            key={b.clave}
            className={`flex max-w-[88%] flex-col gap-1 rounded-2xl p-3 text-base shadow-sm ${
              b.mio ? 'self-end rounded-tr-sm bg-[#d9fdd3]' : 'self-start rounded-tl-sm bg-white'
            }`}
          >
            {b.contenido}
            <span className="self-end text-xs text-gris">
              {cuandoCorto(b.fecha)} · {b.hora}
              {b.mio ? ' ✓' : ''}
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t border-linea bg-white p-2">
        <BotonAdjuntar texto="" onArchivo={(f) => onAdjuntar('Otro documento', f.name)} />
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && mandar()}
          placeholder="Escribe a los técnicos…"
          className="h-11 min-w-0 flex-1 rounded-full border border-linea px-4 text-base outline-none focus:border-marca"
        />
        <button
          type="button"
          onClick={mandar}
          disabled={!texto.trim()}
          aria-label="Enviar mensaje"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-marca text-amarillo disabled:bg-linea disabled:text-gris"
        >
          ➤
        </button>
      </div>
      {estado.cita && (
        <p className="bg-marca-claro px-3 py-2 text-sm font-semibold text-marca">📅 Cita: {fechaLarga(estado.cita)} a las 10:00</p>
      )}
    </section>
  );
}

const nota = (texto: string) => ({ texto, fecha: hoyIso(), hora: new Date().toTimeString().slice(0, 5) });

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
