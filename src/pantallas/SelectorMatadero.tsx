import { useMemo, useState } from 'react';
import { anadirLugar, cargarUsos, listaMataderos, type MataderoInfo } from '../mataderos';
import { SelectorLugar, type ConfigLugar } from './SelectorLugar';

type Modo = 'ASTURIAS' | 'FUERA';

export const enModo = (m: MataderoInfo, modo: Modo) => (modo === 'ASTURIAS' ? m.provincia === 'Asturias' : m.provincia !== 'Asturias');

/** Todos los mataderos: los del registro oficial y los añadidos por el ganadero. */
export const todosLosMataderos = () => listaMataderos();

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
  const [lista, setLista] = useState<MataderoInfo[]>(listaMataderos);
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
      elementos={lista.filter((m) => enModo(m, modo))}
      usos={usos}
      valor={valor}
      onCambio={onCambio}
      onAnadir={(m) => {
        anadirLugar('mataderos', m);
        setLista(listaMataderos());
      }}
    />
  );
}
