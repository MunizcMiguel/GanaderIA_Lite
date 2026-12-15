import { useEffect, useRef, useState } from 'react';
import { Icono } from '../iconos';
import { interpretar, resumenInterpretacion, type Interpretacion } from '../voz';
import { NOMBRE_TIPO } from './textos';

/* Tipos mínimos de la Web Speech API (no vienen en lib.dom de TypeScript). */
interface ResultadoVoz {
  isFinal: boolean;
  0: { transcript: string };
}
interface EventoVoz {
  resultIndex: number;
  results: ArrayLike<ResultadoVoz>;
}
interface Reconocedor {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: EventoVoz) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type ConstructorReconocedor = new () => Reconocedor;

function obtenerReconocedor(): ConstructorReconocedor | null {
  const w = window as unknown as { SpeechRecognition?: ConstructorReconocedor; webkitSpeechRecognition?: ConstructorReconocedor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const EJEMPLOS = [
  'Ha parido la 4521 una ternera frisona, crotal 0892',
  'Vendo la 3901 mañana en Pola de Siero',
  'Llevo la 4521 al matadero de Noreña',
  'Desapareció la 7788 en el puerto de Somiedo, sin denuncia',
];

const MENSAJES_ERROR: Record<string, string> = {
  'not-allowed': 'No hay permiso para usar el micrófono. Actívalo en el navegador.',
  'service-not-allowed': 'El navegador no permite el dictado aquí. Puedes escribirlo.',
  'no-speech': 'No se ha oído nada. Vuelve a intentarlo.',
  'audio-capture': 'No se encuentra el micrófono.',
  network: 'El dictado necesita conexión a internet en este navegador.',
};

export function Dictado({
  onCerrar,
  onContinuar,
  ejemplos = EJEMPLOS,
}: {
  ejemplos?: string[];
  onCerrar: () => void;
  onContinuar: (r: Interpretacion) => void;
}) {
  const Reconocedor = obtenerReconocedor();
  const [escuchando, setEscuchando] = useState(false);
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState<Interpretacion | null>(null);
  const rec = useRef<Reconocedor | null>(null);

  const terminar = (frase: string) => {
    if (frase.trim()) setResultado(interpretar(frase));
  };

  const empezar = () => {
    if (!Reconocedor) return;
    setError('');
    setTexto('');
    setResultado(null);
    const r = new Reconocedor();
    r.lang = 'es-ES';
    r.interimResults = true;
    r.continuous = false;
    let acumulado = '';
    r.onresult = (e) => {
      let provisional = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) acumulado += res[0].transcript + ' ';
        else provisional += res[0].transcript;
      }
      setTexto((acumulado + provisional).trim());
    };
    r.onerror = (e) => setError(MENSAJES_ERROR[e.error] ?? 'No se ha podido escuchar. Vuelve a intentarlo.');
    r.onend = () => {
      setEscuchando(false);
      terminar(acumulado);
    };
    rec.current = r;
    setEscuchando(true);
    r.start();
  };

  // Empieza a escuchar nada más abrir.
  useEffect(() => {
    empezar();
    return () => rec.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filas = resultado ? resumenInterpretacion(resultado) : [];
  const entendido = resultado && (resultado.tipo || resultado.comando);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label="Dictar">
      <div className="mt-auto flex max-h-[92dvh] w-full flex-col overflow-y-auto rounded-t-2xl bg-white sm:mx-auto sm:max-w-xl">
        <div className="flex items-center justify-between border-b border-linea px-4 py-3">
          <h2 className="text-lg font-semibold">Dictar</h2>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-gris active:bg-fondo"
          >
            <Icono nombre="cerrar" />
          </button>
        </div>

        <div className="flex flex-col gap-5 px-4 py-5">
          {Reconocedor ? (
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => (escuchando ? rec.current?.stop() : empezar())}
                aria-label={escuchando ? 'Parar' : 'Hablar'}
                className={`flex h-20 w-20 items-center justify-center rounded-full text-white ${
                  escuchando ? 'animate-pulse bg-alerta ring-8 ring-alerta/20' : 'bg-alerta active:opacity-85'
                }`}
              >
                <Icono nombre="microfono" className="h-9 w-9" />
              </button>
              <p className="text-base text-gris">
                {escuchando ? 'Te escucho… habla con normalidad' : 'Toca el micrófono para hablar'}
              </p>
            </div>
          ) : (
            <p className="border-l-4 border-linea bg-fondo px-4 py-3 text-base text-gris">
              Este navegador no permite dictar. Usa Chrome o Edge, o escríbelo aquí abajo.
            </p>
          )}

          {error && <p className="border-l-4 border-alerta px-4 py-2 text-base text-alerta">{error}</p>}

          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold tracking-wide text-gris uppercase">Lo que has dicho</span>
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              rows={2}
              placeholder="También puedes escribirlo"
              className="w-full rounded-lg border border-linea px-4 py-3 text-lg outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
            />
          </label>
          {!escuchando && texto.trim() && (!resultado || resultado.texto !== texto.trim()) && (
            <button
              type="button"
              onClick={() => terminar(texto)}
              className="h-12 rounded-lg border border-marca text-base font-medium text-marca active:bg-marca-claro"
            >
              Interpretar
            </button>
          )}

          {resultado && entendido && (
            <section className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold tracking-wide text-gris uppercase">He entendido</h3>
              <div className="divide-y divide-linea rounded-xl border border-linea">
                <p className="px-4 py-3 text-xl font-semibold text-marca">
                  {resultado.tipo
                    ? NOMBRE_TIPO[resultado.tipo]
                    : resultado.comando === 'SINCRONIZAR'
                      ? 'Sincronizar con RemoWeb'
                      : 'Abrir ajustes'}
                </p>
                {filas.map((f) => (
                  <div key={f.etiqueta} className="flex justify-between gap-3 px-4 py-2 text-base">
                    <span className="text-gris">{f.etiqueta}</span>
                    <span className="text-right font-medium">{f.valor}</span>
                  </div>
                ))}
              </div>
              {resultado.tipo && (
                <p className="text-sm text-gris">Revisa el formulario y completa lo que falte antes de guardar.</p>
              )}
              <button
                type="button"
                onClick={() => onContinuar(resultado)}
                className="h-14 rounded-lg bg-marca text-lg font-semibold text-white active:bg-marca-oscuro"
              >
                Continuar
              </button>
            </section>
          )}

          {resultado && !entendido && (
            <p className="border-l-4 border-alerta px-4 py-2 text-base">
              No he entendido qué quieres registrar. Di «parió», «vendo», «matadero» o «desapareció».
            </p>
          )}

          {!resultado && (
            <section className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold tracking-wide text-gris uppercase">Puedes decir, por ejemplo</h3>
              <ul className="flex flex-col gap-1 text-base text-gris">
                {ejemplos.map((e) => (
                  <li key={e}>«{e}»</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
