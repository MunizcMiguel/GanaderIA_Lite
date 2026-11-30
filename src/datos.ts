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

export const MERCADOS = ['Pola de Siero'] as const;

export const MATADEROS_ASTURIAS = ['Matadero Central de Asturias (Noreña)'] as const;

/** Plazos de la normativa (ver app principal: reglasNormativas / manual RemoWeb). */
export const PLAZO_NOTIFICAR_DIAS = 7;
/** Una guía en Asturias puede pedirse como mucho 8 días antes; fuera de Asturias, 5. */
export const MAX_DIAS_GUIA_ASTURIAS = 8;
export const MAX_DIAS_GUIA_FUERA = 5;
