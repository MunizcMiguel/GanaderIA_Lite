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
}

/**
 * Mercados de ganado de España (asociados a ASEMGA, más Castro Riberas de Lea) y recintos feriales
 * asturianos con ferias de vacuno. Coordenadas aproximadas.
 */
export const MERCADOS: MercadoGanado[] = [
  { nombre: 'Pola de Siero', localidad: 'Pola de Siero', provincia: 'Asturias', lat: 43.3905, lon: -5.6655, claves: ['pola', 'siero', 'asturias'], tipo: 'Mercado' },
  { nombre: 'Torrelavega', localidad: 'Torrelavega', provincia: 'Cantabria', lat: 43.3460, lon: -4.0560, claves: ['torrelavega', 'cantabria', 'jesus collado'], tipo: 'Mercado' },
  { nombre: 'Silleda (Central Agropecuaria de Galicia)', localidad: 'Silleda', provincia: 'Pontevedra', lat: 42.6960, lon: -8.2440, claves: ['silleda', 'central agropecuaria', 'semana verde', 'pontevedra', 'galicia'], tipo: 'Mercado' },
  { nombre: 'Santiago de Compostela (Amio)', localidad: 'Santiago de Compostela', provincia: 'A Coruña', lat: 42.9060, lon: -8.5050, claves: ['santiago', 'amio', 'compostela', 'coruna'], tipo: 'Mercado' },
  { nombre: 'Castro Riberas de Lea', localidad: 'Castro de Rei', provincia: 'Lugo', lat: 43.1320, lon: -7.4860, claves: ['castro', 'riberas', 'lea', 'lugo'], tipo: 'Mercado' },
  { nombre: 'León', localidad: 'León', provincia: 'León', lat: 42.5820, lon: -5.5510, claves: ['leon'], tipo: 'Mercado' },
  { nombre: 'Medina del Campo', localidad: 'Medina del Campo', provincia: 'Valladolid', lat: 41.3040, lon: -4.9160, claves: ['medina', 'valladolid'], tipo: 'Mercado' },
  { nombre: 'Salamanca', localidad: 'Salamanca', provincia: 'Salamanca', lat: 40.9790, lon: -5.6780, claves: ['salamanca'], tipo: 'Mercado' },
  { nombre: 'Talavera de la Reina', localidad: 'Talavera de la Reina', provincia: 'Toledo', lat: 39.9620, lon: -4.8260, claves: ['talavera', 'toledo'], tipo: 'Mercado' },
  { nombre: 'Tineo (recinto ferial)', localidad: 'Tineo', provincia: 'Asturias', lat: 43.3360, lon: -6.4160, claves: ['tineo'], tipo: 'Feria' },
  { nombre: 'Cangas del Narcea (La Imera)', localidad: 'Cangas del Narcea', provincia: 'Asturias', lat: 43.1770, lon: -6.5500, claves: ['cangas del narcea', 'imera'], tipo: 'Feria' },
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

export const MATADEROS_ASTURIAS = ['Matadero Central de Asturias (Noreña)'] as const;

/** Plazos de la normativa (ver app principal: reglasNormativas / manual RemoWeb). */
export const PLAZO_NOTIFICAR_DIAS = 7;
/** Una guía en Asturias puede pedirse como mucho 8 días antes; fuera de Asturias, 5. */
export const MAX_DIAS_GUIA_ASTURIAS = 8;
export const MAX_DIAS_GUIA_FUERA = 5;
