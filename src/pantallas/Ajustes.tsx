import { useState } from 'react';
import { CONCEJOS_ASTURIAS } from '../datos';
import type { Ajustes as TAjustes } from '../storage';
import { Cabecera, Campo, Cuerpo, Pantalla, Selector, Texto } from '../ui';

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
      <Cabecera titulo="Ajustes" onVolver={onVolver} />
      <Cuerpo>
        <Campo titulo="Concejo de la ganadería" ayuda="Se pone solo en las desapariciones.">
          <Selector valor={concejo} onCambio={setConcejo} opciones={CONCEJOS_ASTURIAS} vacio="Sin elegir" />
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
          className="h-14 rounded-lg bg-marca text-lg font-semibold text-white active:bg-marca-oscuro"
        >
          Guardar
        </button>
      </Cuerpo>
    </Pantalla>
  );
}
