import { useMemo, useState } from 'react';
import { cargarMataderosPropios, cargarUsos, guardarMataderosPropios, MATADEROS_BASE, type MataderoInfo } from '../mataderos';
import { SelectorLugar, type ConfigLugar } from './SelectorLugar';

type Modo = 'ASTURIAS' | 'FUERA';

export const enModo = (m: MataderoInfo, modo: Modo) => (modo === 'ASTURIAS' ? m.provincia === 'Asturias' : m.provincia !== 'Asturias');

/** Todos los mataderos: los del registro oficial y los añadidos por el ganadero. */
export const todosLosMataderos = () => [...MATADEROS_BASE, ...cargarMataderosPropios()];

/** Campo «Matadero»: el selector común con los mataderos (de Asturias o de fuera). */
export function SelectorMatadero({
  modo,
  valor,
  onCambio,
}: {
  modo: Modo;
  valor: MataderoInfo | null;
  onCambio: (m: MataderoInfo) => void;
}) {
  const [propios, setPropios] = useState<MataderoInfo[]>(cargarMataderosPropios);
  const usos = useMemo(cargarUsos, []);
  const config: ConfigLugar = {
    campo: 'Matadero',
    tituloVentana: modo === 'ASTURIAS' ? 'Mataderos de Asturias' : 'Mataderos fuera de Asturias',
    textoElegir: 'Elegir matadero',
    nombre: 'matadero',
    iconoVacio: 'matadero',
    placeholderNombre: 'Nombre del matadero',
    pedirProvincia: modo === 'FUERA',
    provinciaPorDefecto: modo === 'ASTURIAS' ? 'Asturias' : '',
    localidadObligatoria: true,
    ceaObligatorio: false,
  };
  return (
    <SelectorLugar
      config={config}
      elementos={[...MATADEROS_BASE, ...propios].filter((m) => enModo(m, modo))}
      usos={usos}
      valor={valor}
      onCambio={onCambio}
      onAnadir={(m) => {
        const nuevos = [...propios, m];
        guardarMataderosPropios(nuevos);
        setPropios(nuevos);
      }}
    />
  );
}
