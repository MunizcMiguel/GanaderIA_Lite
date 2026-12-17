import { useEffect, useRef, useState } from 'react';
import {
  apuntarPendiente,
  clausulaDatos,
  enviarApoyo,
  firmaLigera,
  NOMBRE_ENTIDAD,
  pdfApoyo,
  quitarPendiente,
  referenciaApoyo,
  textoApoyo,
  type DatosApoyo,
  type TipoEntidad,
} from '../apoyo';
import { Icono } from '../iconos';
import { Aviso, Cabecera, Campo, Cuerpo, Opciones, Pantalla, Texto } from '../ui';

const BOTON =
  'flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-marca px-4 text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro disabled:bg-linea disabled:text-gris disabled:shadow-none';
const BOTON_SEC = 'flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-linea bg-white px-4 text-lg font-semibold active:bg-fondo';


/** Ventana al entrar por el enlace: qué es esta demo, quién la hará realidad y por qué importa el apoyo. */
/**
 * Reel de presentación (marketing/reel, «python generar_reel.py app»): empieza solo, con sonido y en bucle.
 * Si el navegador no deja arrancar con sonido (casi todos lo impiden hasta que se toca la pantalla), arranca
 * sin sonido y el primer toque en cualquier sitio lo activa. Los botones salen al tocar el vídeo, como en YouTube.
 */
function ReelDemo() {
  const video = useRef<HTMLVideoElement>(null);
  const temporizador = useRef<number | undefined>(undefined);
  const [mudo, setMudo] = useState(false);
  const [parado, setParado] = useState(false);
  const [controles, setControles] = useState(false);
  const base = import.meta.env.BASE_URL;

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let activar: (() => void) | undefined;
    v.muted = false;
    v.play().catch(() => {
      // Sin permiso para sonar: se reproduce sin sonido y se activa con el primer toque.
      v.muted = true;
      setMudo(true);
      void v.play().catch(() => undefined);
      activar = () => {
        v.muted = false;
        setMudo(false);
        void v.play().catch(() => undefined);
      };
      document.addEventListener('pointerdown', activar, { once: true, capture: true });
    });
    return () => {
      if (activar) document.removeEventListener('pointerdown', activar, { capture: true });
      window.clearTimeout(temporizador.current);
    };
  }, []);

  const mostrar = () => {
    setControles(true);
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setControles(false), 2500);
  };
  const sonido = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = video.current;
    if (!v) return;
    v.muted = !mudo;
    setMudo(!mudo);
    mostrar();
  };
  const pausa = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
    mostrar();
  };
  const verControles = controles || parado;
  const BOTON_VIDEO =
    'flex min-h-12 items-center gap-1.5 rounded-full bg-black/60 px-4 text-base font-bold text-white backdrop-blur active:bg-black/75';
  return (
    <div
      className="relative mx-auto aspect-[9/16] h-[min(68dvh,40rem)] max-w-full shrink-0 overflow-hidden rounded-2xl bg-marca shadow-lg"
      onClick={mostrar}
    >
      <video
        ref={video}
        src={`${base}reel-demo.mp4`}
        poster={`${base}reel-demo.jpg`}
        className="h-full w-full object-cover"
        loop
        playsInline
        preload="auto"
        onPlay={() => setParado(false)}
        onPause={() => setParado(true)}
        aria-label="Vídeo de presentación de GanaderIA"
      />
      {verControles && (
        <div className="absolute inset-0 flex items-center justify-center gap-4 bg-black/25">
          <button type="button" onClick={pausa} className={BOTON_VIDEO} aria-label={parado ? 'Reproducir el vídeo' : 'Pausar el vídeo'}>
            {parado ? '▶' : '❚❚'}
          </button>
          <button type="button" onClick={sonido} className={BOTON_VIDEO}>
            {mudo ? '🔊 Sonido' : '🔇 Silenciar'}
          </button>
        </div>
      )}
      {mudo && !verControles && (
        <span className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1.5 text-sm font-bold whitespace-nowrap text-white">
          🔇 Toca para oír el sonido
        </span>
      )}
    </div>
  );
}

export function BienvenidaDemo({ onApoyar, onVerDemo }: { onApoyar: () => void; onVerDemo: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="titulo-demo">
      <div className="flex max-h-[96dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-t-3xl bg-white px-5 pt-4 shadow-2xl sm:rounded-3xl">
        <ReelDemo />
        <h2 id="titulo-demo" className="text-2xl leading-tight font-extrabold">
          Esto es una <span className="rounded-md bg-amarillo px-1.5 text-marca">DEMO</span>
        </h2>
        <p className="text-base leading-relaxed">
          La hemos creado para enseñar a todas las partes implicadas —<b>ganaderos, transportistas, mataderos, mercados y
          Administración</b>— cómo sería la aplicación y el alcance que pretende tener: menos papeleo y trámites más
          sencillos para todos.
        </p>
        <p className="text-base leading-relaxed">
          Si finalmente se financia a través de <b>«IA en el Territorio» de la Cátedra Caja Rural</b>, un <b>grupo de
          investigación de la Universidad de Oviedo</b> la hará realidad.
        </p>
        <p className="rounded-2xl bg-marca-claro px-4 py-3 text-base leading-relaxed font-semibold text-marca-oscuro">
          Para que esto ocurra es muy importante contar con el apoyo de sus futuros usuarios. Tu firma cuenta.
        </p>
        <p className="text-sm text-gris">Los datos que ves son de ejemplo y lo que cambies se queda solo en este móvil.</p>
        {/* Los botones quedan siempre a la vista, aunque el texto no quepa en la pantalla. */}
        <div className="sticky bottom-0 -mx-5 flex flex-col gap-2 border-t border-linea bg-white px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onApoyar}
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-amarillo px-4 text-lg font-extrabold text-marca shadow-md active:opacity-85"
          >
            <Icono nombre="ok" className="h-6 w-6" /> Apoyar el proyecto
          </button>
          <button type="button" onClick={onVerDemo} className={BOTON_SEC}>
            Ver la demo
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Botón flotante «Apoyar»: pequeño pero llamativo, siempre a mano dentro de la demo (abajo a la izquierda,
 * por encima de las barras de guardar).
 */
export function BotonApoyarFlotante({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Apoyar el proyecto"
      className="fixed bottom-[max(6.5rem,calc(env(safe-area-inset-bottom)+6rem))] left-[max(0.75rem,calc((100vw-36rem)/2+0.75rem))] z-20 flex items-center gap-1.5 rounded-full bg-amarillo py-2 pr-4 pl-3 text-sm font-extrabold text-marca shadow-lg ring-2 ring-marca/80 active:scale-95"
    >
      <span className="relative flex h-2.5 w-2.5" aria-hidden>
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-alerta opacity-75 motion-reduce:hidden" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-alerta" />
      </span>
      Apoyar
    </button>
  );
}

/** Lienzo para firmar con el dedo o el ratón. Devuelve la firma en PNG (fondo blanco). */
function PadFirma({ onAceptar, onCancelar }: { onAceptar: (png: string) => void; onCancelar: () => void }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [vacio, setVacio] = useState(true);

  useEffect(() => {
    const c = lienzo.current;
    if (!c) return;
    const escala = window.devicePixelRatio || 1;
    const caja = c.getBoundingClientRect();
    c.width = caja.width * escala;
    c.height = caja.height * escala;
    const ctx = c.getContext('2d')!;
    ctx.scale(escala, escala);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, caja.width, caja.height);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#14201b';
    let pintando = false;
    const punto = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    const bajar = (e: PointerEvent) => {
      pintando = true;
      c.setPointerCapture(e.pointerId);
      const [x, y] = punto(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.1, y + 0.1);
      ctx.stroke();
      setVacio(false);
    };
    const mover = (e: PointerEvent) => {
      if (!pintando) return;
      const [x, y] = punto(e);
      ctx.lineTo(x, y);
      ctx.stroke();
    };
    const subir = () => (pintando = false);
    c.addEventListener('pointerdown', bajar);
    c.addEventListener('pointermove', mover);
    c.addEventListener('pointerup', subir);
    c.addEventListener('pointercancel', subir);
    return () => {
      c.removeEventListener('pointerdown', bajar);
      c.removeEventListener('pointermove', mover);
      c.removeEventListener('pointerup', subir);
      c.removeEventListener('pointercancel', subir);
    };
  }, []);

  const borrar = () => {
    const c = lienzo.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.restore();
    setVacio(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white" role="dialog" aria-modal="true" aria-label="Firma">
      <div className="flex items-center justify-between border-b border-linea px-4 py-3">
        <span className="text-xl font-bold">Firma aquí</span>
        <button type="button" onClick={onCancelar} aria-label="Cancelar" className="flex h-11 w-11 items-center justify-center text-gris">
          <Icono nombre="cerrar" />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <p className="text-base text-gris">Firma con el dedo (o con el ratón) dentro del recuadro.</p>
        <canvas
          ref={lienzo}
          aria-label="Recuadro para firmar"
          className="h-64 w-full touch-none rounded-2xl border-2 border-dashed border-marca bg-white sm:h-80"
        />
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={borrar} className={BOTON_SEC}>
            Borrar
          </button>
          <button type="button" disabled={vacio} onClick={() => lienzo.current && onAceptar(firmaLigera(lienzo.current))} className={BOTON}>
            <Icono nombre="ok" /> Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}

/** Formulario de apoyo: datos mínimos, texto corto, firma y PDF. */
export function ApoyarProyecto({ onVolver, onVerDemo }: { onVolver: () => void; onVerDemo: () => void }) {
  const [d, setD] = useState<DatosApoyo>({ nombre: '', tipo: 'GANADERIA', ganaderia: '', entidad: '', concejo: '' });
  const [acepto, setAcepto] = useState(false);
  const [firmando, setFirmando] = useState(false);
  const [resultado, setResultado] = useState<{ ref: string; envio: 'ENVIADO' | 'SIN_ENVIO' | 'ERROR'; descargar: () => void } | null>(null);
  const [error, setError] = useState('');
  const cambio = (k: keyof DatosApoyo) => (v: string) => setD((x) => ({ ...x, [k]: v }));

  const falta = !d.nombre.trim() ? 'tu nombre' : !acepto ? 'marcar la casilla' : '';

  const [enviando, setEnviando] = useState(false);
  const firmar = async (png: string) => {
    setFirmando(false);
    setError('');
    let doc: Awaited<ReturnType<typeof pdfApoyo>>;
    let ref: string;
    let fechaUtc: string;
    try {
      ref = referenciaApoyo();
      fechaUtc = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
      doc = await pdfApoyo(d, png, ref, fechaUtc);
    } catch {
      setError('No se pudo crear el PDF. Inténtalo otra vez.');
      return;
    }
    const nombre = `apoyo-GanaderIA-${ref}.pdf`;
    const pdfBase64 = doc.output('datauristring').split(',')[1];
    // Primero se apunta en el dispositivo: si el envío no llega, se reintenta solo al volver a abrir la app.
    apuntarPendiente(d, ref, fechaUtc, pdfBase64);
    setEnviando(true);
    const envio = await enviarApoyo(d, ref, fechaUtc, pdfBase64);
    if (envio !== 'ERROR') quitarPendiente(ref);
    setEnviando(false);
    try {
      doc.save(nombre);
    } catch {
      // la descarga no es imprescindible: el apoyo ya está enviado o pendiente
    }
    setResultado({ ref, envio, descargar: () => doc.save(nombre) });
  };

  if (enviando) {
    return (
      <Pantalla>
        <Cabecera titulo="Enviando tu apoyo…" onVolver={onVolver} />
        <Cuerpo>
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-marca-claro p-6 text-center" role="status" aria-live="polite">
            <span className="h-12 w-12 animate-spin rounded-full border-4 border-marca border-t-transparent" />
            <p className="text-xl font-bold">Enviando tu firma</p>
            <p className="text-base">Tarda unos segundos. No cierres esta pantalla.</p>
          </div>
        </Cuerpo>
      </Pantalla>
    );
  }

  if (resultado) {
    return (
      <Pantalla>
        <Cabecera titulo="¡Gracias por tu apoyo!" onVolver={onVolver} />
        <Cuerpo>
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-marca-claro p-5 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-marca text-amarillo">
              <Icono nombre="ok" className="h-9 w-9" />
            </span>
            <p className="text-xl font-bold">Tu declaración de apoyo está firmada</p>
            <p className="font-mono text-sm text-gris">{resultado.ref}</p>
          </div>
          <p className="text-base">Se ha descargado el PDF con tu firma en este dispositivo.</p>
          {resultado.envio === 'ENVIADO' && <Aviso>También hemos recibido una copia. ¡Gracias!</Aviso>}
          {resultado.envio === 'SIN_ENVIO' && (
            <Aviso>De momento la copia no se envía automáticamente: si quieres, guarda el PDF y compártelo con el equipo.</Aviso>
          )}
          {resultado.envio === 'ERROR' && <Aviso tipo="error">Ahora no hay conexión y no ha llegado la copia. Queda guardada en este móvil y se enviará sola la próxima vez que abras GanaderIA Lite con cobertura.</Aviso>}
          <button type="button" onClick={resultado.descargar} className={BOTON_SEC}>
            Descargar otra vez el PDF
          </button>
          <button type="button" onClick={onVerDemo} className={BOTON}>
            Ver la demo
          </button>
        </Cuerpo>
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <Cabecera titulo="Apoyar el proyecto" subtitulo="GanaderIA · Cátedra Caja Rural" onVolver={onVolver} />
      <Cuerpo>
        <Campo titulo="Nombre y apellidos">
          <Texto valor={d.nombre} onCambio={cambio('nombre')} placeholder="Nombre y apellidos" />
        </Campo>
        <Campo titulo="¿Quién eres?">
          <Opciones
            columnas={3}
            valor={d.tipo}
            onCambio={(t: TipoEntidad) => setD((x) => ({ ...x, tipo: t }))}
            opciones={(Object.keys(NOMBRE_ENTIDAD) as TipoEntidad[]).map((t) => ({ valor: t, texto: NOMBRE_ENTIDAD[t] }))}
          />
        </Campo>
        {d.tipo === 'GANADERIA' ? (
          <Campo titulo="Nombre de la ganadería (opcional)">
            <Texto valor={d.ganaderia} onCambio={cambio('ganaderia')} placeholder="Ej.: Casa Pepe" />
          </Campo>
        ) : (
          <Campo titulo={d.tipo === 'TRANSPORTISTA' ? 'Empresa' : 'Entidad (opcional)'}>
            <Texto
              valor={d.entidad}
              onCambio={cambio('entidad')}
              placeholder={d.tipo === 'TRANSPORTISTA' ? 'Nombre de la empresa' : 'Nombre de la entidad'}
            />
          </Campo>
        )}

        <Campo titulo="Concejo (opcional)">
          <Texto valor={d.concejo} onCambio={cambio('concejo')} placeholder="Ej.: Siero" />
        </Campo>

        <section className="flex flex-col gap-2 rounded-2xl border border-linea bg-fondo p-4 text-base leading-relaxed">
          {textoApoyo(d).map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </section>

        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 accent-[#0f3d2e]" />
          <span>Apoyo la iniciativa y acepto que mis datos y mi firma se usen para presentar este apoyo a la Cátedra Caja Rural.</span>
        </label>
        <details className="text-xs text-gris">
          <summary className="cursor-pointer font-semibold">Protección de datos</summary>
          <div className="mt-2 flex flex-col gap-1.5 leading-relaxed">
            {clausulaDatos().map((p) => (
              <p key={p.slice(0, 16)}>{p}</p>
            ))}
          </div>
        </details>

        {error && <Aviso tipo="error">{error}</Aviso>}
        <button type="button" disabled={Boolean(falta)} onClick={() => setFirmando(true)} className={BOTON}>
          ✍ Firmar
        </button>
        {falta && <p className="-mt-2 text-center text-sm text-gris">Falta {falta}.</p>}
      </Cuerpo>
      {firmando && <PadFirma onAceptar={firmar} onCancelar={() => setFirmando(false)} />}
    </Pantalla>
  );
}

