import { useState } from 'react';
import { CONCEJOS_ASTURIAS } from '../datos';
import type { Ajustes as TAjustes } from '../storage';
import { Cabecera, Campo, Cuerpo, Pantalla, Texto } from '../ui';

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

  return (
    <Pantalla>
      <Cabecera titulo="Ajustes" color="verde" onVolver={onVolver} />
      <Cuerpo>
        <Campo titulo="Concejo de la ganadería" ayuda="Se pone solo en las desapariciones.">
          <select
            value={concejo}
            onChange={(e) => setConcejo(e.target.value)}
            className="h-16 w-full rounded-2xl border-[3px] border-slate-300 bg-white px-4 text-2xl font-semibold"
          >
            <option value="">Sin elegir</option>
            {CONCEJOS_ASTURIAS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Campo>

        <Campo
          titulo="Inicio de tus crotales"
          ayuda="Las 8 primeras cifras tras «ES» (p. ej. 03004512). Así solo escribes las 4 últimas. Se rellena solo al guardar el primer crotal completo."
        >
          <Texto valor={prefijo} onCambio={(v) => setPrefijo(v.replace(/\D/g, '').slice(0, 8))} placeholder="03004512" numerico />
        </Campo>

        <button
          type="button"
          onClick={() => onGuardar({ ...ajustes, concejo, prefijoCrotal: prefijo })}
          className="h-18 rounded-2xl bg-emerald-700 text-2xl font-extrabold text-white active:opacity-80"
        >
          GUARDAR
        </button>
      </Cuerpo>
    </Pantalla>
  );
}
