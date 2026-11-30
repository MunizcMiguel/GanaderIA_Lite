import { useState } from 'react';
import { RAZAS } from '../datos';
import { BotonGuardar, Cabecera, Campo, CampoCalendario, CampoCrotal, Cuerpo, Opciones, Pantalla } from '../ui';
import { useCenso } from '../censo';
import { completarCrotal, crotalValido, hoyIso, prefijoDe } from '../util';
import type { PropsFlujo } from './tipos';

export function Nacimiento({ ajustes, onGuardar, onVolver, inicial }: PropsFlujo) {
  const [sexo, setSexo] = useState<'HEMBRA' | 'MACHO' | ''>(inicial?.sexo ?? '');
  const [crotal, setCrotal] = useState(inicial?.crotales[0] ?? '');
  const [madre, setMadre] = useState(inicial?.madre ?? '');
  const [raza, setRaza] = useState(inicial?.raza ?? (ajustes.ultimaRaza || ''));
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());
  const censo = useCenso();

  const crotalCompleto = completarCrotal(crotal, ajustes.prefijoCrotal, censo);
  // Si aún no hay prefijo guardado, la madre usa el del ternero recién escrito.
  const prefijoMadre = ajustes.prefijoCrotal || prefijoDe(crotalCompleto);
  const madreCompleta = completarCrotal(madre, prefijoMadre, censo);

  const falta = !sexo
    ? 'macho o hembra'
    : !crotalValido(crotalCompleto)
      ? 'crotal del ternero'
      : !crotalValido(madreCompleta)
        ? 'crotal de la madre'
        : !raza
          ? 'raza'
          : '';

  return (
    <Pantalla>
      <Cabecera titulo="Nacimiento" onVolver={onVolver} />
      <Cuerpo>
        <Campo titulo="¿Macho o hembra?">
          <Opciones
            valor={sexo}
            onCambio={setSexo}
            opciones={[
              { valor: 'HEMBRA', texto: 'Hembra' },
              { valor: 'MACHO', texto: 'Macho' },
            ]}
          />
        </Campo>
        <CampoCrotal titulo="Crotal del ternero" comprobarCenso={false} valor={crotal} onCambio={setCrotal} prefijo={ajustes.prefijoCrotal} />
        <CampoCrotal titulo="Crotal de la madre" valor={madre} onCambio={setMadre} prefijo={prefijoMadre} />
        <Campo titulo="Raza">
          <Opciones
            valor={raza}
            onCambio={setRaza}
            opciones={RAZAS.map((r) => ({ valor: r as string, texto: r }))}
          />
        </Campo>
        <CampoCalendario titulo="¿Cuándo nació?" valor={fecha} onCambio={setFecha} />
      </Cuerpo>
      <BotonGuardar
        habilitado={!falta}
        falta={falta}
        onGuardar={() =>
          onGuardar({
            tipo: 'NACIMIENTO',
            fecha,
            crotales: [crotalCompleto],
            datos: {
              Sexo: sexo === 'HEMBRA' ? 'Hembra' : 'Macho',
              Madre: madreCompleta,
              Raza: raza,
            },
          })
        }
      />
    </Pantalla>
  );
}
