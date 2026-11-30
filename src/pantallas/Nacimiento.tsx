import { useState } from 'react';
import { RAZAS } from '../datos';
import { BotonGuardar, Cabecera, Campo, CampoCrotal, CampoFecha, Cuerpo, Opciones, Pantalla } from '../ui';
import { completarCrotal, crotalValido, hoyIso, prefijoDe } from '../util';
import type { PropsFlujo } from './tipos';

export function Nacimiento({ ajustes, onGuardar, onVolver }: PropsFlujo) {
  const [sexo, setSexo] = useState<'HEMBRA' | 'MACHO' | ''>('');
  const [crotal, setCrotal] = useState('');
  const [madre, setMadre] = useState('');
  const [raza, setRaza] = useState(ajustes.ultimaRaza || '');
  const [fecha, setFecha] = useState(hoyIso());

  const crotalCompleto = completarCrotal(crotal, ajustes.prefijoCrotal);
  // Si aún no hay prefijo guardado, la madre usa el del ternero recién escrito.
  const prefijoMadre = ajustes.prefijoCrotal || prefijoDe(crotalCompleto);
  const madreCompleta = completarCrotal(madre, prefijoMadre);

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
      <Cabecera titulo="Nacimiento" color="verde" onVolver={onVolver} />
      <Cuerpo>
        <Campo titulo="¿Macho o hembra?">
          <Opciones
            color="verde"
            valor={sexo}
            onCambio={setSexo}
            opciones={[
              { valor: 'HEMBRA', texto: '♀ Hembra' },
              { valor: 'MACHO', texto: '♂ Macho' },
            ]}
          />
        </Campo>
        <CampoCrotal titulo="Crotal del ternero" valor={crotal} onCambio={setCrotal} prefijo={ajustes.prefijoCrotal} />
        <CampoCrotal titulo="Crotal de la madre" valor={madre} onCambio={setMadre} prefijo={prefijoMadre} />
        <Campo titulo="Raza">
          <Opciones
            color="verde"
            valor={raza}
            onCambio={setRaza}
            opciones={RAZAS.map((r) => ({ valor: r as string, texto: r }))}
          />
        </Campo>
        <CampoFecha titulo="¿Cuándo nació?" valor={fecha} onCambio={setFecha} color="verde" />
      </Cuerpo>
      <BotonGuardar
        color="verde"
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
