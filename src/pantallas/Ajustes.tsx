import { useState } from 'react';
import { CONCEJOS_ASTURIAS } from '../datos';
import type { Ajustes as TAjustes } from '../storage';
import { Icono } from '../iconos';
import { cargarUbicacion, guardarUbicacion, pedirUbicacion, type Ubicacion } from '../mataderos';
import { Cabecera, Campo, Cuerpo, Pantalla, Selector, Texto } from '../ui';

/** Ajustes de la ganadería. La agenda, los crotales y «Mi ganadería» están en el menú superior del inicio. */
export function Ajustes({
  ajustes,
  onGuardar,
  onVolver,
  onContactar,
}: {
  ajustes: TAjustes;
  onGuardar: (a: TAjustes) => void;
  onVolver: () => void;
  onContactar: () => void;
}) {
  const [concejo, setConcejo] = useState(ajustes.concejo);
  const [prefijo, setPrefijo] = useState(ajustes.prefijoCrotal);
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(cargarUbicacion);
  const [avisoUbicacion, setAvisoUbicacion] = useState('');

  return (
    <Pantalla>
      <Cabecera titulo="Ajustes" onVolver={onVolver} />
      <Cuerpo>
        <button
          type="button"
          onClick={onContactar}
          className="flex items-center gap-4 rounded-2xl bg-marca px-5 py-4 text-left text-amarillo shadow-md active:bg-marca-oscuro"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amarillo text-marca">
            <Icono nombre="telefono" className="h-7 w-7" />
          </span>
          <span className="flex flex-1 flex-col">
            <span className="text-xl font-bold">Contactar RemoWeb</span>
            <span className="text-sm text-white/80">Llamar o escribir una consulta</span>
          </span>
          <Icono nombre="derecha" className="h-6 w-6 shrink-0" />
        </button>

        <Campo
          titulo="Ubicación de la ganadería"
          ayuda="Sirve para poner arriba los mataderos más cercanos. Pulsa el botón estando en la ganadería."
        >
          <div className="flex gap-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  const u = await pedirUbicacion();
                  guardarUbicacion(u);
                  setUbicacion(u);
                  setAvisoUbicacion('');
                } catch (e) {
                  setAvisoUbicacion((e as Error).message);
                }
              }}
              className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-xl border border-marca px-3 text-base font-semibold text-marca active:bg-marca-claro"
            >
              <Icono nombre="asturias" className="h-5 w-5 shrink-0" />
              {ubicacion ? 'Actualizar: estoy en la ganadería' : 'Estoy en la ganadería: guardar ubicación'}
            </button>
            {ubicacion && (
              <button
                type="button"
                onClick={() => {
                  guardarUbicacion(null);
                  setUbicacion(null);
                }}
                aria-label="Borrar la ubicación"
                className="flex h-14 w-14 items-center justify-center rounded-xl border border-linea text-gris"
              >
                <Icono nombre="cerrar" />
              </button>
            )}
          </div>
          {ubicacion && <p className="text-sm font-semibold text-marca">Ubicación guardada.</p>}
          {avisoUbicacion && <p className="text-sm text-alerta">{avisoUbicacion}</p>}
        </Campo>

        <Campo titulo="Concejo de la ganadería" ayuda="Se pone solo en las desapariciones.">
          <Selector valor={concejo} onCambio={setConcejo} opciones={CONCEJOS_ASTURIAS} vacio="Sin elegir" />
        </Campo>

        <Campo
          titulo="Inicio de tus crotales"
          ayuda="Las 8 primeras cifras tras «ES» (p. ej. 03004512). Se rellena solo al guardar el primer crotal completo."
        >
          <Texto valor={prefijo} onCambio={(v) => setPrefijo(v.replace(/\D/g, '').slice(0, 8))} placeholder="03004512" numerico />
        </Campo>

        <button
          type="button"
          onClick={() => onGuardar({ ...ajustes, concejo, prefijoCrotal: prefijo })}
          className="h-14 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro"
        >
          Guardar
        </button>
      </Cuerpo>
    </Pantalla>
  );
}
