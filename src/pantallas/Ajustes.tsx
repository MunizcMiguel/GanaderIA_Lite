import { useState } from 'react';
import { CONCEJOS_ASTURIAS } from '../datos';
import type { Ajustes as TAjustes } from '../storage';
import { Cabecera, Campo, Cuerpo, Pantalla, Selector, Texto } from '../ui';

/** Ajustes de la ganadería. La agenda, los crotales y «Mi ganadería» están en el menú superior del inicio. */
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
