import { useEffect, useRef, useState } from 'react';
import { ceaValido, normalizarCea } from '../agenda';
import { enlaceCompartir, enlaceWhatsApp, leerEnlace, NOMBRE_FICHA, type Ficha } from '../compartir';
import { Icono } from '../iconos';
import { cargarUbicacion } from '../mataderos';
import type { Ajustes } from '../storage';
import { Aviso, Cabecera, Campo, Cuerpo, Pantalla, Texto } from '../ui';

const BOTON =
  'flex min-h-14 items-center justify-center gap-2 rounded-2xl px-4 py-2 text-lg font-bold shadow-md active:opacity-85';

/** Ventana al tocar la tarjeta: «Leer» (cámara) o «Mostrar» (mi QR). */
export function MenuTarjeta({ onLeer, onMostrar, onCerrar }: { onLeer: () => void; onMostrar: () => void; onCerrar: () => void }) {
  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label="Tarjeta" onClick={onCerrar}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="mt-auto flex w-full flex-col gap-3 rounded-t-2xl bg-white px-4 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Compartir datos</h2>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="flex h-11 w-11 items-center justify-center rounded-lg text-gris">
            <Icono nombre="cerrar" />
          </button>
        </div>
        <button type="button" onClick={onLeer} className={`${BOTON} bg-marca text-amarillo`}>
          <Icono nombre="camara" className="h-7 w-7" />
          <span className="flex flex-col items-start leading-tight">
            Leer
            <span className="text-sm font-medium text-white/80">Leer un QR y guardarlo en la agenda</span>
          </span>
        </button>
        <button type="button" onClick={onMostrar} className={`${BOTON} border-2 border-marca bg-white text-marca`}>
          <Icono nombre="qr" className="h-7 w-7" />
          <span className="flex flex-col items-start leading-tight">
            Mostrar
            <span className="text-sm font-medium text-gris">El QR o el enlace con los datos de tu ganadería</span>
          </span>
        </button>
      </div>
    </div>
  );
}

/** QR (con el enlace dentro) y botones para enviarlo por WhatsApp, compartirlo o copiarlo. */
export function CompartirFichas({ fichas }: { fichas: Ficha[] }) {
  const enlace = enlaceCompartir(fichas);
  const [qr, setQr] = useState('');
  const [copiado, setCopiado] = useState(false);
  useEffect(() => {
    let vivo = true;
    import('qrcode').then((m) =>
      m.toDataURL(enlace, { margin: 1, width: 320, errorCorrectionLevel: 'L' }).then((u) => vivo && setQr(u)),
    );
    return () => {
      vivo = false;
    };
  }, [enlace]);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  };
  const compartir = () =>
    navigator.share?.({ title: 'GanaderIA Lite', text: `${NOMBRE_FICHA[fichas[0].tipo]}: ${fichas[0].nombre}`, url: enlace }).catch(() => {});

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex aspect-square w-full max-w-72 items-center justify-center rounded-2xl border border-linea bg-white p-3">
        {qr ? <img src={qr} alt="Código QR con los datos" className="h-full w-full [image-rendering:pixelated]" /> : <span className="text-gris">Creando QR…</span>}
      </div>
      <p className="text-center text-sm text-gris">Que lo lean con la cámara del móvil o desde «Leer» en su GanaderIA Lite.</p>
      <a href={enlaceWhatsApp(fichas)} target="_blank" rel="noreferrer" className={`${BOTON} w-full bg-[#1f9d55] text-white`}>
        Enviar por WhatsApp
      </a>
      {'share' in navigator && (
        <button type="button" onClick={compartir} className={`${BOTON} w-full border border-linea bg-white text-tinta`}>
          Compartir por otra app
        </button>
      )}
      <button type="button" onClick={copiar} className={`${BOTON} w-full border border-linea bg-white text-tinta`}>
        <Icono nombre="copiar" className="h-5 w-5" /> {copiado ? 'Enlace copiado' : 'Copiar enlace'}
      </button>
    </div>
  );
}

/** «Mostrar»: los datos de mi ganadería en QR / enlace. Si faltan, se piden primero. */
export function MostrarMiTarjeta({
  ajustes,
  onGuardarAjustes,
  onVolver,
}: {
  ajustes: Ajustes;
  onGuardarAjustes: (a: Ajustes) => void;
  onVolver: () => void;
}) {
  const [editando, setEditando] = useState(!ajustes.nombreGanaderia || !ceaValido(ajustes.ceaGanaderia ?? ''));
  const [nombre, setNombre] = useState(ajustes.nombreGanaderia ?? '');
  const [cea, setCea] = useState(ajustes.ceaGanaderia ?? '');
  const [telefono, setTelefono] = useState(ajustes.telefonoGanaderia ?? '');
  const ceaOk = ceaValido(normalizarCea(cea));
  const ubicacion = cargarUbicacion();
  const ficha: Ficha = {
    tipo: 'GANADERIA',
    nombre: ajustes.nombreGanaderia ?? '',
    cea: ajustes.ceaGanaderia,
    telefono: ajustes.telefonoGanaderia,
    localidad: ajustes.concejo,
    provincia: 'Asturias',
    lat: ubicacion?.lat,
    lon: ubicacion?.lon,
  };

  return (
    <Pantalla>
      <Cabecera titulo="Mi tarjeta" subtitulo="Datos de tu ganadería" onVolver={onVolver} />
      <Cuerpo>
        {editando ? (
          <>
            <Campo titulo="Nombre de la ganadería">
              <Texto valor={nombre} onCambio={setNombre} placeholder="Ej.: Casa Xuacu" />
            </Campo>
            <Campo titulo="CEA (código de explotación)">
              <Texto valor={cea} onCambio={(v) => setCea(v.toUpperCase())} placeholder="ES33..." />
            </Campo>
            {cea && !ceaOk && <Aviso tipo="error">El CEA es ES y 12 cifras.</Aviso>}
            <Campo titulo="Teléfono (opcional)">
              <Texto valor={telefono} onCambio={setTelefono} placeholder="600 000 000" numerico />
            </Campo>
            <button
              type="button"
              disabled={!nombre.trim() || !ceaOk}
              onClick={() => {
                onGuardarAjustes({
                  ...ajustes,
                  nombreGanaderia: nombre.trim(),
                  ceaGanaderia: normalizarCea(cea),
                  telefonoGanaderia: telefono.trim() || undefined,
                });
                setEditando(false);
              }}
              className={`${BOTON} bg-marca text-amarillo disabled:bg-linea disabled:text-gris disabled:shadow-none`}
            >
              Guardar y ver mi QR
            </button>
          </>
        ) : (
          <>
            <div className="flex flex-col rounded-xl border border-linea px-4 py-3">
              <span className="text-xl font-bold">{ficha.nombre}</span>
              <span className="font-mono text-base text-gris">{ficha.cea}</span>
              <span className="text-sm text-gris">{[ficha.localidad, ficha.telefono].filter(Boolean).join(' · ')}</span>
            </div>
            <CompartirFichas fichas={[ficha]} />
            <button type="button" onClick={() => setEditando(true)} className="self-center py-2 text-base font-medium text-marca underline">
              Cambiar mis datos
            </button>
          </>
        )}
      </Cuerpo>
    </Pantalla>
  );
}

/** Detector de QR del navegador (Chrome en Android); si no lo hay, se usa jsQR. */
type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

/** «Leer»: cámara trasera buscando un QR de GanaderIA; también se puede pegar el enlace. */
export function LeerTarjeta({ onLeido, onVolver }: { onLeido: (f: Ficha[]) => void; onVolver: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [pegado, setPegado] = useState('');

  useEffect(() => {
    let flujo: MediaStream | null = null;
    let parar = false;
    const lienzo = document.createElement('canvas');
    const ctx = lienzo.getContext('2d', { willReadFrequently: true });

    const probar = (texto: string) => {
      const fichas = leerEnlace(texto);
      if (fichas.length) {
        parar = true;
        onLeido(fichas);
      } else setAviso('Ese QR no es de GanaderIA Lite.');
    };

    (async () => {
      try {
        flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      } catch {
        setError('No se puede abrir la cámara. Da permiso a la cámara o pega abajo el enlace que te enviaron.');
        return;
      }
      const v = video.current;
      if (!v || parar) return;
      v.srcObject = flujo;
      await v.play().catch(() => {});
      const Nativo = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
      const nativo = Nativo ? new Nativo({ formats: ['qr_code'] }) : null;
      const jsQR = nativo ? null : (await import('jsqr')).default;
      const vuelta = async () => {
        if (parar || !v.videoWidth) {
          if (!parar) setTimeout(vuelta, 250);
          return;
        }
        try {
          if (nativo) {
            const [r] = await nativo.detect(v);
            if (r) probar(r.rawValue);
          } else if (jsQR && ctx) {
            lienzo.width = v.videoWidth;
            lienzo.height = v.videoHeight;
            ctx.drawImage(v, 0, 0);
            const img = ctx.getImageData(0, 0, lienzo.width, lienzo.height);
            const r = jsQR(img.data, img.width, img.height);
            if (r) probar(r.data);
          }
        } catch {
          /* fotograma no válido: se prueba el siguiente */
        }
        if (!parar) setTimeout(vuelta, 250);
      };
      vuelta();
    })();

    return () => {
      parar = true;
      flujo?.getTracks().forEach((t) => t.stop());
    };
  }, [onLeido]);

  return (
    <Pantalla>
      <Cabecera titulo="Leer QR" subtitulo="Apunta al QR de la otra persona" onVolver={onVolver} />
      <Cuerpo>
        {error ? (
          <Aviso tipo="error">{error}</Aviso>
        ) : (
          <div className="relative overflow-hidden rounded-2xl bg-black">
            <video ref={video} playsInline muted className="aspect-square w-full object-cover" />
            <div className="pointer-events-none absolute inset-[15%] rounded-2xl border-4 border-amarillo/90" />
          </div>
        )}
        {aviso && <Aviso>{aviso}</Aviso>}
        <Campo titulo="¿Te llegó un enlace? Pégalo aquí">
          <Texto valor={pegado} onCambio={setPegado} placeholder="https://…#importar=…" />
        </Campo>
        <button
          type="button"
          disabled={!pegado.trim()}
          onClick={() => {
            const f = leerEnlace(pegado);
            if (f.length) onLeido(f);
            else setAviso('Ese enlace no es de GanaderIA Lite.');
          }}
          className={`${BOTON} bg-marca text-amarillo disabled:bg-linea disabled:text-gris disabled:shadow-none`}
        >
          Importar el enlace
        </button>
      </Cuerpo>
    </Pantalla>
  );
}

/** Lo leído (QR o enlace): se enseña y se guarda en la agenda al confirmar. */
export function ImportarFichas({
  fichas,
  onGuardar,
  onVolver,
}: {
  fichas: Ficha[];
  onGuardar: () => void;
  onVolver: () => void;
}) {
  return (
    <Pantalla>
      <Cabecera titulo="Guardar en la agenda" onVolver={onVolver} />
      <Cuerpo>
        <p className="text-lg">Te han compartido {fichas.length === 1 ? 'estos datos' : `${fichas.length} contactos`}:</p>
        <ul className="flex flex-col gap-2">
          {fichas.map((f, i) => (
            <li key={i} className="flex flex-col rounded-xl border border-linea px-4 py-3">
              <span className="text-sm font-semibold tracking-wide text-marca uppercase">{NOMBRE_FICHA[f.tipo]}</span>
              <span className="text-xl font-bold">{f.nombre}</span>
              {(f.cea || f.sirentra || f.rgseaa) && <span className="font-mono text-base text-gris">{f.cea ?? f.sirentra ?? f.rgseaa}</span>}
              <span className="text-sm text-gris">
                {[f.localidad, f.provincia, f.telefono, f.camiones?.length ? `${f.camiones.length} camión(es)` : ''].filter(Boolean).join(' · ')}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-base text-gris">
          Una ganadería se guarda en compradores; un mercado, matadero o transportista, en su agenda.
        </p>
        <button type="button" onClick={onGuardar} className={`${BOTON} bg-marca text-amarillo`}>
          <Icono nombre="ok" /> Guardar en mi agenda
        </button>
        <button type="button" onClick={onVolver} className="self-center py-2 text-base text-gris underline">
          No guardar
        </button>
      </Cuerpo>
    </Pantalla>
  );
}
