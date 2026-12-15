import { useState } from 'react';
import { CONCEJOS_ASTURIAS } from '../datos';
import type { Ajustes as TAjustes } from '../storage';
import { Icono } from '../iconos';
import { cargarUbicacion, guardarUbicacion, pedirUbicacion, type Ubicacion } from '../mataderos';
import { Cabecera, Campo, Cuerpo, Opciones, Pantalla, Selector, Texto } from '../ui';
import { TIPOS_GANADERIA, tipoDe, type TipoGanaderia } from '../tipoGanaderia';

/** Ubicación (GPS) y datos de la ganadería; se abre con el botón «GPS» de «Mi ganadería». */
export function Ajustes({
  ajustes,
  onGuardar,
  onVolver,
}: {
  ajustes: TAjustes;
  onGuardar: (a: TAjustes) => void;
  onVolver: () => void;
}) {
  const [concejo, setConcejo] = useState(ajustes.concejo);
  const [prefijo, setPrefijo] = useState(ajustes.prefijoCrotal);
  const [tipo, setTipo] = useState<TipoGanaderia>(tipoDe(ajustes));
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(cargarUbicacion);
  const [avisoUbicacion, setAvisoUbicacion] = useState('');

  return (
    <Pantalla>
      <Cabecera titulo="GPS y datos" subtitulo="Mi ganadería" onVolver={onVolver} />
      <Cuerpo>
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

        <Campo titulo="Tipo de ganadería" ayuda="Adapta la propuesta de venta de los terneros, las ayudas de la PAC y los ejemplos del dictado.">
          <Opciones<TipoGanaderia>
            valor={tipo}
            onCambio={setTipo}
            columnas={3}
            opciones={TIPOS_GANADERIA.map((t) => ({ valor: t.valor, texto: `${t.emoji} ${t.texto}` }))}
          />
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
          onClick={() => onGuardar({ ...ajustes, concejo, prefijoCrotal: prefijo, tipoGanaderia: tipo })}
          className="h-14 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro"
        >
          Guardar
        </button>
      </Cuerpo>
    </Pantalla>
  );
}
