import { useState } from 'react';
import { Icono } from '../iconos';
import { URL_AGROFICINA } from '../remoweb';
import { Aviso, Cabecera, Campo, Cuerpo, Opciones, Pantalla, Texto } from '../ui';

/** Formulario oficial «Contacta con nosotros» del Servicio de Atención Ciudadana del Principado. */
const URL_CONTACTO_SAC = 'https://miprincipado.asturias.es/ayuda/contacta-con-nosotros';

const TEMAS = [
  'No puedo entrar con Cl@ve o certificado',
  'Error al pedir una guía',
  'Duda sobre un nacimiento o un crotal',
  'Baja o desaparición de un animal',
] as const;

function BotonLlamar({ numero, marcar, texto, detalle }: { numero: string; marcar: string; texto: string; detalle: string }) {
  return (
    <a
      href={`tel:${marcar}`}
      className="flex items-center gap-4 rounded-2xl bg-marca px-5 py-4 text-amarillo shadow-md active:bg-marca-oscuro"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amarillo text-marca">
        <Icono nombre="telefono" className="h-7 w-7" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-2xl font-extrabold tracking-wide">{numero}</span>
        <span className="text-base font-semibold">{texto}</span>
        <span className="text-sm text-white/80">{detalle}</span>
      </span>
    </a>
  );
}

/**
 * Contactar con RemoWeb / Principado: llamar directamente o escribir la consulta
 * (se copia y se abre el formulario oficial de contacto).
 */
export function ContactarRemoweb({
  telefonoOca,
  onTelefonoOca,
  onVolver,
}: {
  telefonoOca: string;
  onTelefonoOca: (t: string) => void;
  onVolver: () => void;
}) {
  const [tema, setTema] = useState<(typeof TEMAS)[number] | ''>('');
  const [mensaje, setMensaje] = useState('');
  const [oca, setOca] = useState(telefonoOca);
  const [estado, setEstado] = useState('');
  const ocaMarcar = oca.replace(/[^\d+]/g, '');

  const texto = [tema && `Tema: ${tema}`, mensaje.trim()].filter(Boolean).join('\n\n');

  const enviar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setEstado('Mensaje copiado. Pégalo en el formulario que se acaba de abrir.');
    } catch {
      setEstado('No se pudo copiar: escribe el mensaje en el formulario que se acaba de abrir.');
    }
    window.open(URL_CONTACTO_SAC, '_blank', 'noopener');
  };

  return (
    <Pantalla>
      <Cabecera titulo="Contactar RemoWeb" subtitulo="Atención al ganadero" onVolver={onVolver} />
      <Cuerpo>
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold tracking-wide text-gris uppercase">Llamar</h2>
          <BotonLlamar
            numero="012"
            marcar="012"
            texto="Atención Ciudadana del Principado"
            detalle="Desde Asturias. Pide que te pasen con Medio Rural (RemoWeb)."
          />
          <BotonLlamar
            numero="985 279 100"
            marcar="+34985279100"
            texto="Atención Ciudadana del Principado"
            detalle="Desde fuera de Asturias o si el 012 no funciona."
          />
          {ocaMarcar.length >= 9 && (
            <BotonLlamar numero={oca} marcar={ocaMarcar} texto="Mi Oficina Comarcal (OCA)" detalle="El veterinario de tu zona." />
          )}
          <Campo titulo="Teléfono de tu Oficina Comarcal (OCA)" ayuda="Guárdalo una vez y tendrás el botón para llamar.">
            <div className="flex gap-2">
              <div className="min-w-0 flex-1">
                <Texto valor={oca} onCambio={setOca} placeholder="985 ..." numerico />
              </div>
              <button
                type="button"
                onClick={() => onTelefonoOca(oca.trim())}
                disabled={oca.trim() === telefonoOca}
                className="h-14 shrink-0 rounded-lg bg-marca px-4 text-base font-bold text-amarillo disabled:bg-linea disabled:text-gris"
              >
                Guardar
              </button>
            </div>
          </Campo>
        </section>

        <section className="flex flex-col gap-3 rounded-xl border border-linea p-4">
          <h2 className="text-lg font-bold">Escribir una consulta</h2>
          <Campo titulo="Tema">
            <Opciones
              columnas={1}
              valor={tema}
              onCambio={(v) => setTema(v === tema ? '' : v)}
              opciones={TEMAS.map((t) => ({ valor: t, texto: t }))}
            />
          </Campo>
          <Campo titulo="Tu mensaje">
            <textarea
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              rows={5}
              placeholder="Explica qué te pasa (crotal, fecha, qué estabas haciendo…)"
              className="w-full rounded-lg border border-linea px-4 py-3 text-lg outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
            />
          </Campo>
          <button
            type="button"
            onClick={enviar}
            disabled={!texto}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro disabled:bg-linea disabled:text-gris disabled:shadow-none"
          >
            <Icono nombre="externo" className="h-6 w-6" />
            Enviar al Principado
          </button>
          {estado && <p className="text-base font-semibold text-marca">{estado}</p>}
          <p className="text-sm text-gris">
            RemoWeb no tiene chat propio: el mensaje se copia y se abre el formulario oficial «Contacta con nosotros» del
            Principado, donde se pega y se envía.
          </p>
        </section>

        <Aviso>
          Para hacer el trámite tú mismo:{' '}
          <a href={URL_AGROFICINA} target="_blank" rel="noopener noreferrer" className="font-semibold text-marca underline">
            Agroficina Virtual
          </a>
          .
        </Aviso>
      </Cuerpo>
    </Pantalla>
  );
}
