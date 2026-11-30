import { useMemo, useState } from 'react';
import { MERCADOS } from '../datos';
import { cargarMercadosPropios, cargarUsosDe, guardarMercadosPropios } from '../mataderos';
import { SelectorLugar, type ConfigLugar, type LugarInfo } from './SelectorLugar';

/** Mercados de ganado de la lista (con su ubicación) en el formato del selector común. */
export const MERCADOS_LUGAR: LugarInfo[] = MERCADOS.map((m, i) => ({
  id: `mercado-${i}`,
  nombre: m.nombre,
  localidad: m.localidad,
  provincia: m.provincia,
  lat: m.lat,
  lon: m.lon,
  ...(m.nota ? { nota: m.nota } : {}),
}));

/** Todos los mercados: los de la lista y los añadidos por el ganadero. */
export const todosLosMercados = () => [...MERCADOS_LUGAR, ...cargarMercadosPropios()];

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
  const [propios, setPropios] = useState<LugarInfo[]>(cargarMercadosPropios);
  const usos = useMemo(() => cargarUsosDe('mercados'), []);
  const lista = [...MERCADOS_LUGAR, ...propios];
  const elegido = lista.find((m) => m.nombre === valor) ?? (valor ? { id: 'otro', nombre: valor, localidad: '', provincia: '' } : null);
  return (
    <SelectorLugar
      config={CONFIG_MERCADO}
      elementos={lista}
      usos={usos}
      valor={elegido}
      onCambio={(m) => onCambio(m.nombre)}
      onAnadir={(m) => {
        const nuevos = [...propios, m];
        guardarMercadosPropios(nuevos);
        setPropios(nuevos);
      }}
    />
  );
}
