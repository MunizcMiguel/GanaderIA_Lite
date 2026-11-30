/** Datos fijos de Asturias usados para no tener que escribir. */

/** Los 78 concejos del Principado (desplegable oficial de RemoWeb para desapariciones). */
export const CONCEJOS_ASTURIAS = [
  'Allande', 'Aller', 'Amieva', 'Avilés', 'Belmonte de Miranda', 'Bimenes', 'Boal', 'Cabrales',
  'Cabranes', 'Candamo', 'Cangas de Onís', 'Cangas del Narcea', 'Caravia', 'Carreño', 'Caso',
  'Castrillón', 'Castropol', 'Coaña', 'Colunga', 'Corvera de Asturias', 'Cudillero', 'Degaña',
  'El Franco', 'Gijón', 'Gozón', 'Grado', 'Grandas de Salime', 'Ibias', 'Illano', 'Illas',
  'Langreo', 'Las Regueras', 'Laviana', 'Lena', 'Llanera', 'Llanes', 'Mieres', 'Morcín',
  'Muros de Nalón', 'Nava', 'Navia', 'Noreña', 'Onís', 'Oviedo', 'Parres', 'Peñamellera Alta',
  'Peñamellera Baja', 'Pesoz', 'Piloña', 'Ponga', 'Pravia', 'Proaza', 'Quirós', 'Ribadedeva',
  'Ribadesella', 'Ribera de Arriba', 'Riosa', 'Salas', 'San Martín de Oscos',
  'San Martín del Rey Aurelio', 'San Tirso de Abres', 'Santa Eulalia de Oscos', 'Santo Adriano',
  'Sariego', 'Siero', 'Sobrescobio', 'Somiedo', 'Soto del Barco', 'Tapia de Casariego',
  'Taramundi', 'Teverga', 'Tineo', 'Valdés', 'Vegadeo', 'Villanueva de Oscos', 'Villaviciosa',
  'Villayón', 'Yernes y Tameza',
] as const;

export const RAZAS = [
  'Frisona',
  'Asturiana de los Valles',
  'Asturiana de la Montaña',
  'Cruce',
  'Parda',
  'Limusina',
] as const;

export interface MercadoGanado {
  nombre: string;
  localidad: string;
  provincia: string;
  /** Ubicación aproximada (para el mapa). */
  lat: number;
  lon: number;
  /** Palabras con las que se reconoce al escribir o al dictar (sin tildes). */
  claves: string[];
  tipo: 'Mercado' | 'Feria';
  /** Aviso sobre el mercado (por ejemplo, si no tiene actividad). */
  nota?: string;
}

/**
 * Mercados y ferias de ganado vacuno de España:
 * - Los 9 mercados nacionales asociados a ASEMGA (asemga.com/mercados-asociados).
 * - Asturias: lugares con ferias o subastas de vacuno del calendario oficial «Certámenes ganaderos 2026» de la
 *   Consejería de Medio Rural (sin concursos ni rifas).
 * - Fuera de Asturias: ferias con subasta de vacuno (Ciudad Rodrigo, Cantavieja).
 * Coordenadas aproximadas (las del pueblo, OpenStreetMap).
 */
export const MERCADOS: MercadoGanado[] = [
  { nombre: 'Pola de Siero', localidad: 'Pola de Siero', provincia: 'Asturias', lat: 43.3905, lon: -5.6655, claves: ['pola', 'siero', 'asturias'], tipo: 'Mercado' },
  { nombre: 'Torrelavega', localidad: 'Torrelavega', provincia: 'Cantabria', lat: 43.3460, lon: -4.0560, claves: ['torrelavega', 'cantabria', 'jesus collado'], tipo: 'Mercado' },
  { nombre: 'Silleda (Central Agropecuaria de Galicia)', localidad: 'Silleda', provincia: 'Pontevedra', lat: 42.6960, lon: -8.2440, claves: ['silleda', 'central agropecuaria', 'semana verde', 'pontevedra', 'galicia'], tipo: 'Mercado' },
  { nombre: 'Santiago de Compostela (Amio)', localidad: 'Santiago de Compostela', provincia: 'A Coruña', lat: 42.9060, lon: -8.5050, claves: ['santiago', 'amio', 'compostela', 'coruna'], tipo: 'Mercado' },
  { nombre: 'Castro Riberas de Lea', localidad: 'Castro de Rei', provincia: 'Lugo', lat: 43.1320, lon: -7.4860, claves: ['castro', 'riberas', 'lea', 'lugo'], tipo: 'Mercado' },
  { nombre: 'León', localidad: 'León', provincia: 'León', lat: 42.5820, lon: -5.5510, claves: ['leon'], tipo: 'Mercado' },
  { nombre: 'Medina del Campo', localidad: 'Medina del Campo', provincia: 'Valladolid', lat: 41.3040, lon: -4.9160, claves: ['medina', 'valladolid'], tipo: 'Mercado', nota: 'Puede no tener actividad: confírmalo antes' },
  { nombre: 'Salamanca', localidad: 'Salamanca', provincia: 'Salamanca', lat: 40.9790, lon: -5.6780, claves: ['salamanca'], tipo: 'Mercado' },
  { nombre: 'Talavera de la Reina', localidad: 'Talavera de la Reina', provincia: 'Toledo', lat: 39.9620, lon: -4.8260, claves: ['talavera', 'toledo'], tipo: 'Mercado', nota: 'Sin ganado vivo desde 2012 según CEVA: confírmalo antes' },
  { nombre: 'Tineo (recinto ferial)', localidad: 'Tineo', provincia: 'Asturias', lat: 43.3360, lon: -6.4160, claves: ['tineo'], tipo: 'Feria' },
  { nombre: 'Cangas del Narcea (La Imera)', localidad: 'Cangas del Narcea', provincia: 'Asturias', lat: 43.1770, lon: -6.5500, claves: ['cangas del narcea', 'imera'], tipo: 'Feria' },
  { nombre: 'Xedre (Cangas del Narcea)', localidad: 'Xedre', provincia: 'Asturias', lat: 43.0141, lon: -6.6061, claves: ['xedre', 'gedrez'], tipo: 'Feria' },
  { nombre: 'Gera (Tineo)', localidad: 'Gera', provincia: 'Asturias', lat: 43.3046, lon: -6.4961, claves: ['gera'], tipo: 'Feria' },
  { nombre: 'Soto de la Barca (Tineo)', localidad: 'Soto de la Barca', provincia: 'Asturias', lat: 43.2938, lon: -6.3941, claves: ['soto de la barca'], tipo: 'Feria' },
  { nombre: 'Sellaño (Ponga)', localidad: 'Sellaño', provincia: 'Asturias', lat: 43.2578, lon: -5.2013, claves: ['sellano', 'ponga'], tipo: 'Feria' },
  { nombre: 'Santillán (Amieva)', localidad: 'Santillán', provincia: 'Asturias', lat: 43.2732, lon: -5.1423, claves: ['santillan', 'amieva'], tipo: 'Feria' },
  { nombre: 'Ables (Llanera)', localidad: 'Ables', provincia: 'Asturias', lat: 43.4285, lon: -5.8556, claves: ['ables', 'llanera'], tipo: 'Feria' },
  { nombre: 'Nueva (Llanes)', localidad: 'Nueva', provincia: 'Asturias', lat: 43.4405, lon: -4.9354, claves: ['nueva de llanes'], tipo: 'Feria' },
  { nombre: 'Posada (Llanes)', localidad: 'Posada', provincia: 'Asturias', lat: 43.4251, lon: -4.8652, claves: ['posada de llanes'], tipo: 'Feria' },
  { nombre: 'Porrúa (Llanes)', localidad: 'Porrúa', provincia: 'Asturias', lat: 43.4117, lon: -4.8009, claves: ['porrua'], tipo: 'Feria' },
  { nombre: 'Santa Eulalia de Oscos', localidad: 'Santa Eulalia de Oscos', provincia: 'Asturias', lat: 43.2587, lon: -7.0279, claves: ['santa eulalia de oscos'], tipo: 'Feria' },
  { nombre: 'San Martín de Oscos', localidad: 'San Martín de Oscos', provincia: 'Asturias', lat: 43.2654, lon: -6.9617, claves: ['san martin de oscos'], tipo: 'Feria' },
  { nombre: 'San Martín de Luiña (Cudillero)', localidad: 'San Martín de Luiña', provincia: 'Asturias', lat: 43.5384, lon: -6.2316, claves: ['luina', 'cudillero'], tipo: 'Feria' },
  { nombre: 'Salas', localidad: 'Salas', provincia: 'Asturias', lat: 43.4079, lon: -6.258, claves: ['salas'], tipo: 'Feria' },
  { nombre: 'Pola de Somiedo', localidad: 'Pola de Somiedo', provincia: 'Asturias', lat: 43.0931, lon: -6.2573, claves: ['somiedo'], tipo: 'Feria' },
  { nombre: 'Pola de Allande', localidad: 'Pola de Allande', provincia: 'Asturias', lat: 43.2778, lon: -6.6348, claves: ['allande'], tipo: 'Feria' },
  { nombre: 'Arenas de Cabrales (Llaneces)', localidad: 'Arenas', provincia: 'Asturias', lat: 43.3034, lon: -4.8147, claves: ['cabrales', 'llaneces', 'arenas de cabrales'], tipo: 'Feria' },
  { nombre: 'El Carmen (Ribadesella)', localidad: 'El Carmen', provincia: 'Asturias', lat: 43.454, lon: -5.1068, claves: ['el carmen', 'ribadesella'], tipo: 'Feria' },
  { nombre: 'Corao (Cangas de Onís)', localidad: 'Corao', provincia: 'Asturias', lat: 43.3466, lon: -5.0659, claves: ['corao', 'cangas de onis'], tipo: 'Feria' },
  { nombre: 'Campo de Caso', localidad: 'Campo de Caso', provincia: 'Asturias', lat: 43.1825, lon: -5.3444, claves: ['campo de caso', 'caso'], tipo: 'Feria' },
  { nombre: 'Cabañaquinta (Aller)', localidad: 'Cabañaquinta', provincia: 'Asturias', lat: 43.1524, lon: -5.6258, claves: ['cabanaquinta', 'aller'], tipo: 'Feria' },
  { nombre: 'Belmonte de Miranda', localidad: 'Belmonte de Miranda', provincia: 'Asturias', lat: 43.2856, lon: -6.2189, claves: ['belmonte'], tipo: 'Feria' },
  { nombre: 'Infiesto (Piloña)', localidad: 'Infiesto', provincia: 'Asturias', lat: 43.3519, lon: -5.3692, claves: ['infiesto', 'pilona'], tipo: 'Feria' },
  { nombre: 'Gijón', localidad: 'Gijón', provincia: 'Asturias', lat: 43.5421, lon: -5.6172, claves: ['gijon', 'xixon'], tipo: 'Feria' },
  { nombre: 'Mieres', localidad: 'Mieres', provincia: 'Asturias', lat: 43.2488, lon: -5.7722, claves: ['mieres'], tipo: 'Feria' },
  { nombre: 'Ciudad Rodrigo (Los Chabarcones)', localidad: 'Ciudad Rodrigo', provincia: 'Salamanca', lat: 40.6087, lon: -6.5305, claves: ['ciudad rodrigo', 'chabarcones'], tipo: 'Feria', nota: 'Feria de San Andrés (finales de noviembre)' },
  { nombre: 'Cantavieja', localidad: 'Cantavieja', provincia: 'Teruel', lat: 40.526, lon: -0.404, claves: ['cantavieja', 'teruel'], tipo: 'Feria', nota: 'Feria anual con subasta de vacuno' },
];

const sinTildes = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Mercados que encajan con lo escrito (nombre, localidad, provincia o claves). */
export function buscarMercados(texto: string): MercadoGanado[] {
  const t = sinTildes(texto.trim());
  if (!t) return MERCADOS;
  return MERCADOS.filter((m) =>
    [m.nombre, m.localidad, m.provincia, ...m.claves].some((c) => sinTildes(c).includes(t) || t.includes(sinTildes(c))),
  );
}


/** Plazos de la normativa (ver app principal: reglasNormativas / manual RemoWeb). */
export const PLAZO_NOTIFICAR_DIAS = 7;
/** Una guía en Asturias puede pedirse como mucho 8 días antes; fuera de Asturias, 5. */
export const MAX_DIAS_GUIA_ASTURIAS = 8;
export const MAX_DIAS_GUIA_FUERA = 5;
