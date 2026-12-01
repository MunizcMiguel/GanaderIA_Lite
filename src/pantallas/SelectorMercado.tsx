import { useMemo, useState } from 'react';
import { anadirLugar, cargarUsosDe, listaMercados } from '../mataderos';
import { SelectorLugar, type ConfigLugar, type LugarInfo } from './SelectorLugar';

export { MERCADOS_LUGAR } from '../mataderos';

/** Todos los mercados: los de la lista y los añadidos por el ganadero. */
export const todosLosMercados = () => listaMercados();

export const CONFIG_MERCADO: ConfigLugar = {
  campo: 'Mercado',
  tituloVentana: 'Mercados de ganado',
  textoElegir: 'Elegir mercado',
  nombre: 'mercado',
  iconoVacio: 'mercado',
  placeholderNombre: 'Nombre del mercado',
  pedirProvincia: true,
  provinciaPorDefecto: 'Asturias',
  localidadObligatoria: true,
  ceaObligatorio: false,
};

/**
 * Campo «Mercado»: el mismo selector que el de mataderos (matriz de 3 columnas con los más usados
 * y más cercanos arriba, buscador, Mapa y + Añadir), con la lista de mercados de ganado.
 */
export function SelectorMercado({ valor, onCambio }: { valor: string; onCambio: (nombre: string) => void }) {
  const [lista, setLista] = useState<LugarInfo[]>(listaMercados);
  const usos = useMemo(() => cargarUsosDe('mercados'), []);
  const elegido = lista.find((m) => m.nombre === valor) ?? (valor ? { id: 'otro', nombre: valor, localidad: '', provincia: '' } : null);
  return (
    <SelectorLugar
      config={CONFIG_MERCADO}
      elementos={lista}
      usos={usos}
      valor={elegido}
      onCambio={(m) => onCambio(m.nombre)}
      onAnadir={(m) => {
        anadirLugar('mercados', m);
        setLista(listaMercados());
      }}
    />
  );
}
