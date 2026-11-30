import { normalizar } from './voz';

/** Comprador o mercado guardado para no tener que volver a escribir su nombre y su CEA. */
export interface Contacto {
  id: string;
  tipo: 'PARTICULAR' | 'MERCADO';
  nombre: string;
  /** Código de explotación (CEA/REGA): ES + 12 cifras. Puede faltar en un mercado. */
  cea: string;
  usado: string; // ISO de la última vez que se usó (para ordenar)
}

const CLAVE = 'ganaderia-lite:agenda';

export function cargarAgenda(): Contacto[] {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? (JSON.parse(crudo) as Contacto[]) : [];
  } catch {
    return [];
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
export function guardarContacto(agenda: Contacto[], c: Omit<Contacto, 'id' | 'usado'>): Contacto[] {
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
