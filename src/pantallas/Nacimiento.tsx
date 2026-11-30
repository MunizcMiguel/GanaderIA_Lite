import { useState } from 'react';
import { RAZAS } from '../datos';
import { useCenso } from '../censo';
import { activos, resolverCrotal } from '../ganaderia';
import { BotonGuardar, Cabecera, Campo, CampoCalendario, Cuerpo, Opciones, Pantalla } from '../ui';
import { crotalValido, hoyIso } from '../util';
import { CampoAnimal, CampoCrotalLibre } from './CamposCrotal';
import type { PropsFlujo } from './tipos';

export function Nacimiento({ ajustes, onGuardar, onVolver, inicial }: PropsFlujo) {
  const { animales, libres } = useCenso();
  const hembras = activos(animales).filter((a) => a.sexo !== 'Macho');
  const razaDe = (crotal: string) => animales.find((a) => a.crotal === crotal)?.raza;

  const [sexo, setSexo] = useState<'HEMBRA' | 'MACHO' | ''>(inicial?.sexo ?? '');
  // Lo dictado se busca entre los crotales libres (ternero) y entre las hembras de la ganadería (madre).
  const [crotal, setCrotal] = useState(() => resolverCrotal(inicial?.crotales[0] ?? '', libres));
  const [madre, setMadreEstado] = useState(() => resolverCrotal(inicial?.madre ?? '', hembras.map((a) => a.crotal)));
  const [raza, setRaza] = useState(inicial?.raza ?? razaDe(madre) ?? (ajustes.ultimaRaza || ''));
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());

  // Al elegir la madre, si aún no hay raza puesta a mano, se propone la suya.
  const setMadre = (v: string) => {
    setMadreEstado(v);
    const r = razaDe(v);
    if (r && !inicial?.raza) setRaza(r);
  };

  const crotalCompleto = crotal;
  const madreCompleta = madre;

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
        <CampoCrotalLibre titulo="Crotal del ternero" valor={crotal} onCambio={setCrotal} />
        <CampoAnimal titulo="Madre" valor={madre} onCambio={setMadre} soloHembras />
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
