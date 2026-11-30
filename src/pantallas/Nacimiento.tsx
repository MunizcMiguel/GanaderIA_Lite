import { useState } from 'react';
import { RAZAS } from '../datos';
import { useCenso } from '../censo';
import { activos, resolverCrotal } from '../ganaderia';
import { Icono } from '../iconos';
import { BotonGuardar, Cabecera, Campo, CampoCalendario, Cuerpo, Opciones, Pantalla } from '../ui';
import { crotalValido, hoyIso } from '../util';
import { CampoCrotalLibre } from './CamposCrotal';
import { CampoMadre } from './CrotalLibre';
import type { PropsFlujo } from './tipos';

type Sexo = 'HEMBRA' | 'MACHO' | '';

const OPCIONES_SEXO = [
  { valor: 'HEMBRA' as const, texto: 'Hembra' },
  { valor: 'MACHO' as const, texto: 'Macho' },
];

const textoSexo = (s: Sexo) => (s === 'HEMBRA' ? 'Hembra' : 'Macho');

export function Nacimiento({ ajustes, onGuardar, onVolver, inicial }: PropsFlujo) {
  const { animales, libres } = useCenso();
  const hembras = activos(animales).filter((a) => a.sexo !== 'Macho');
  const razaDe = (crotal: string) => animales.find((a) => a.crotal === crotal)?.raza;

  // «Gemelos»: dos terneros de la misma madre, cada uno con su crotal y su sexo.
  const [gemelos, setGemelos] = useState(inicial?.gemelos ?? false);
  const [sexo, setSexo] = useState<Sexo>(inicial?.sexo ?? '');
  const [sexo2, setSexo2] = useState<Sexo>('');
  // Lo dictado se busca entre los crotales libres (ternero) y entre las hembras de la ganadería (madre).
  const [crotal, setCrotal] = useState(() => resolverCrotal(inicial?.crotales[0] ?? '', libres));
  const [crotal2, setCrotal2] = useState(() => resolverCrotal(inicial?.crotales[1] ?? '', libres));
  const [madre, setMadreEstado] = useState(() => resolverCrotal(inicial?.madre ?? '', hembras.map((a) => a.crotal)));
  const [raza, setRaza] = useState(inicial?.raza ?? razaDe(madre) ?? (ajustes.ultimaRaza || ''));
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());

  // Al elegir la madre, si aún no hay raza puesta a mano, se propone la suya.
  const setMadre = (v: string) => {
    setMadreEstado(v);
    const r = razaDe(v);
    if (r && !inicial?.raza) setRaza(r);
  };

  const falta = !sexo
    ? gemelos
      ? 'sexo del 1.er ternero'
      : 'macho o hembra'
    : !crotalValido(crotal)
      ? gemelos
        ? 'crotal del 1.er ternero'
        : 'crotal del ternero'
      : gemelos && !sexo2
        ? 'sexo del 2.º ternero'
        : gemelos && !crotalValido(crotal2)
          ? 'crotal del 2.º ternero'
          : gemelos && crotal2 === crotal
            ? 'dos crotales distintos'
            : !crotalValido(madre)
              ? 'crotal de la madre'
              : !raza
                ? 'raza'
                : '';

  return (
    <Pantalla>
      <Cabecera titulo={gemelos ? 'Nacimiento · Gemelos' : 'Nacimiento'} onVolver={onVolver} />
      <Cuerpo>
        <button
          type="button"
          aria-pressed={gemelos}
          onClick={() => setGemelos((g) => !g)}
          className={`flex min-h-14 items-center justify-center gap-3 rounded-2xl border-2 px-4 text-lg font-bold ${
            gemelos ? 'border-marca bg-marca text-amarillo shadow-md' : 'border-marca bg-white text-marca active:bg-marca-claro'
          }`}
        >
          <span className="flex">
            <Icono nombre="vaca" className="h-7 w-7" />
            <Icono nombre="vaca" className="-ml-2 h-7 w-7" />
          </span>
          {gemelos ? 'Gemelos ✓ (2 terneros)' : 'Gemelos'}
        </button>

        {gemelos && <h2 className="-mb-4 text-lg font-extrabold text-marca">1.er ternero</h2>}
        <Campo titulo={gemelos ? 'Sexo' : '¿Macho o hembra?'}>
          <Opciones valor={sexo} onCambio={setSexo} opciones={OPCIONES_SEXO} />
        </Campo>
        <CampoCrotalLibre
          titulo={gemelos ? 'Crotal del 1.er ternero' : 'Crotal del ternero'}
          valor={crotal}
          onCambio={setCrotal}
          excluir={gemelos ? [crotal2] : []}
        />

        {gemelos && (
          <>
            <h2 className="-mb-4 border-t border-linea pt-5 text-lg font-extrabold text-marca">2.º ternero</h2>
            <Campo titulo="Sexo">
              <Opciones valor={sexo2} onCambio={setSexo2} opciones={OPCIONES_SEXO} />
            </Campo>
            <CampoCrotalLibre
              titulo="Crotal del 2.º ternero"
              valor={crotal2}
              onCambio={setCrotal2}
              // Si el 1.º aún no está validado, al 2.º se le propone el siguiente del cajón.
              excluir={[crotalValido(crotal) ? crotal : (libres[0] ?? '')]}
            />
            <div className="border-t border-linea" />
          </>
        )}

        <CampoMadre valor={madre} onCambio={setMadre} />
        <Campo titulo="Raza">
          <Opciones valor={raza} onCambio={setRaza} opciones={RAZAS.map((r) => ({ valor: r as string, texto: r }))} />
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
            crotales: gemelos ? [crotal, crotal2] : [crotal],
            datos: {
              Sexo: textoSexo(sexo),
              ...(gemelos ? { 'Sexo 2.º ternero': textoSexo(sexo2), Gemelos: 'Sí' } : {}),
              Madre: madre,
              Raza: raza,
            },
          })
        }
      />
    </Pantalla>
  );
}
