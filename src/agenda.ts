import { normalizar } from './voz';

/** Comprador o mercado guardado para no tener que volver a escribir su nombre y su CEA. */
export interface Contacto {
  id: string;
  tipo: 'PARTICULAR' | 'MERCADO';
  nombre: string;
  /** Código de explotación (CEA/REGA): ES + 12 cifras. Puede faltar en un mercado. */
  cea: string;
  usado: string; // ISO de la última vez que se usó (para ordenar)
  /** Datos opcionales para verla en la matriz y en el mapa. */
  localidad?: string;
  provincia?: string;
  lat?: number;
  lon?: number;
  logo?: string;
}

type Extras = Pick<Contacto, 'localidad' | 'provincia' | 'lat' | 'lon' | 'logo'>;

const CLAVE = 'ganaderia-lite:agenda';

/** 3 ganaderías compradoras de ejemplo (datos inventados) para ver cómo funciona el selector. */
export const compradoresEjemplo = (): Contacto[] => [
  { id: 'ej-pepin', tipo: 'PARTICULAR', nombre: 'Casa Pepín', cea: 'ES330260000123', usado: '2026-11-20T00:00:00Z', localidad: 'Grado', provincia: 'Asturias', lat: 43.3885, lon: -6.0734 },
  { id: 'ej-brana', tipo: 'PARTICULAR', nombre: 'Ganadería La Braña', cea: 'ES330730000456', usado: '2026-11-10T00:00:00Z', localidad: 'Tineo', provincia: 'Asturias', lat: 43.3361, lon: -6.4161 },
  { id: 'ej-nalon', tipo: 'PARTICULAR', nombre: 'SAT Valle del Nalón', cea: 'ES330310000789', usado: '2026-11-01T00:00:00Z', localidad: 'Langreo', provincia: 'Asturias', lat: 43.2967, lon: -5.6914 },
];

/** Marca de que los ejemplos ya se pusieron (si se borran, no vuelven). */
const CLAVE_EJEMPLOS = 'ganaderia-lite:compradores-ejemplo';

export function cargarAgenda(): Contacto[] {
  let lista: Contacto[] = [];
  try {
    const crudo = localStorage.getItem(CLAVE);
    lista = crudo ? (JSON.parse(crudo) as Contacto[]) : [];
    if (!localStorage.getItem(CLAVE_EJEMPLOS)) {
      const ids = new Set(lista.map((c) => c.id));
      lista = [...lista, ...compradoresEjemplo().filter((c) => !ids.has(c.id))];
      localStorage.setItem(CLAVE_EJEMPLOS, '1');
    }
    return lista;
  } catch {
    return lista;
  }
}

export function guardarAgenda(a: Contacto[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(a));
  } catch {
    // Sin almacenamiento: la agenda solo dura esta sesión.
  }
}

export const normalizarCea = (v: string) => v.toUpperCase().replace(/\s/g, '');
export const ceaValido = (v: string) => /^ES\d{12}$/.test(normalizarCea(v));

/**
 * Añade o actualiza un contacto. Es el mismo si coincide el CEA, o si coincide el nombre
 * y a uno de los dos le falta el CEA (p. ej. un mercado guardado antes de saber su código).
 */
export function guardarContacto(agenda: Contacto[], c: Omit<Contacto, 'id' | 'usado'> & Extras): Contacto[] {
  const cea = normalizarCea(c.cea);
  const nombre = c.nombre.trim();
  const mismo = (x: Contacto) =>
    x.tipo === c.tipo &&
    ((!!cea && x.cea === cea) || (normalizar(x.nombre) === normalizar(nombre) && (!cea || !x.cea)));
  const existente = agenda.find(mismo);
  const nuevo: Contacto = {
    id: existente?.id ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    tipo: c.tipo,
    nombre: nombre || existente?.nombre || cea,
    cea: cea || existente?.cea || '',
    usado: new Date().toISOString(),
    localidad: c.localidad || existente?.localidad,
    provincia: c.provincia || existente?.provincia,
    lat: c.lat ?? existente?.lat,
    lon: c.lon ?? existente?.lon,
    logo: c.logo || existente?.logo,
  };
  return [nuevo, ...agenda.filter((x) => x !== existente)];
}

/** Contactos de un tipo, los más usados recientemente primero, filtrados por lo escrito. */
export function buscarContactos(agenda: Contacto[], tipo: Contacto['tipo'], texto = ''): Contacto[] {
  const t = normalizar(texto);
  return agenda
    .filter((c) => c.tipo === tipo)
    .filter((c) => !t || normalizar(c.nombre).includes(t) || c.cea.toLowerCase().includes(t.replace(/\s/g, '')))
    .sort((a, b) => b.usado.localeCompare(a.usado));
}

/** Contacto cuyo nombre aparece en una frase dictada («vendo la 3901 a Manolo de Grado»). */
export function contactoEnFrase(agenda: Contacto[], frase: string): Contacto | undefined {
  const t = ` ${normalizar(frase)} `;
  return [...agenda]
    .sort((a, b) => b.nombre.length - a.nombre.length)
    .find((c) => c.nombre.trim().length >= 3 && t.includes(` ${normalizar(c.nombre)} `));
}
