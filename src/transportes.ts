import { normalizar } from './voz';

/** Transporte guardado (agenda propia, separada de la de compradores y mercados). */
export interface Transporte {
  id: string;
  nombre: string;
  /** Código SIRENTRA del transportista: ATES + 11 cifras (p. ej. ATES03330000026). */
  sirentra: string;
  matricula: string;
  bastidor: string;
  usado: string; // ISO de la última vez que se usó
}

export type DatosTransporte = Omit<Transporte, 'id' | 'usado'>;

const CLAVE = 'ganaderia-lite:transportes';

export function cargarTransportes(): Transporte[] {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? (JSON.parse(crudo) as Transporte[]) : [];
  } catch {
    return [];
  }
}

export function guardarTransportes(t: Transporte[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(t));
  } catch {
    // Sin almacenamiento: solo dura esta sesión.
  }
}

export const normalizarSirentra = (v: string) => v.toUpperCase().replace(/[\s-]/g, '');
export const normalizarMatricula = (v: string) => v.toUpperCase().replace(/[\s-]/g, '');
/** Formato oficial del manual de RemoWeb: ATESNNNNNNNNNNN. */
export const sirentraValido = (v: string) => /^ATES\d{11}$/.test(normalizarSirentra(v));

export function limpiarTransporte(t: DatosTransporte): DatosTransporte {
  return {
    nombre: t.nombre.trim(),
    sirentra: normalizarSirentra(t.sirentra),
    matricula: normalizarMatricula(t.matricula),
    bastidor: t.bastidor.toUpperCase().replace(/\s/g, ''),
  };
}

export const transporteVacio = (t: DatosTransporte) => !t.nombre.trim() && !t.sirentra.trim() && !t.matricula.trim() && !t.bastidor.trim();

/** Mismo transporte si coincide el SIRENTRA, o la matrícula, o (sin ninguno de los dos) el nombre. */
function mismo(a: DatosTransporte, b: DatosTransporte): boolean {
  if (a.sirentra && b.sirentra) return a.sirentra === b.sirentra;
  if (a.matricula && b.matricula) return a.matricula === b.matricula;
  return !!a.nombre && normalizar(a.nombre) === normalizar(b.nombre);
}

export function guardarTransporte(lista: Transporte[], datos: DatosTransporte): Transporte[] {
  const t = limpiarTransporte(datos);
  const existente = lista.find((x) => mismo(x, t));
  const nuevo: Transporte = {
    id: existente?.id ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    nombre: t.nombre || existente?.nombre || t.matricula || t.sirentra,
    sirentra: t.sirentra || existente?.sirentra || '',
    matricula: t.matricula || existente?.matricula || '',
    bastidor: t.bastidor || existente?.bastidor || '',
    usado: new Date().toISOString(),
  };
  return [nuevo, ...lista.filter((x) => x !== existente)];
}

/** ¿Ya está guardado tal cual? (para no ofrecer guardarlo otra vez) */
export function transporteGuardado(lista: Transporte[], datos: DatosTransporte): boolean {
  const t = limpiarTransporte(datos);
  return lista.some(
    (x) =>
      mismo(x, t) &&
      (!t.nombre || x.nombre === t.nombre) &&
      (!t.sirentra || x.sirentra === t.sirentra) &&
      (!t.matricula || x.matricula === t.matricula) &&
      (!t.bastidor || x.bastidor === t.bastidor),
  );
}

export function buscarTransportes(lista: Transporte[], texto = ''): Transporte[] {
  const t = normalizar(texto).replace(/\s/g, '');
  return [...lista]
    .filter(
      (x) =>
        !t ||
        normalizar(x.nombre).replace(/\s/g, '').includes(t) ||
        [x.sirentra, x.matricula, x.bastidor].some((v) => v.toLowerCase().includes(t)),
    )
    .sort((a, b) => b.usado.localeCompare(a.usado));
}

/** Línea corta para listas: «ATES03330000026 · 1234ABC». */
export const detalleTransporte = (t: DatosTransporte) =>
  [t.sirentra, t.matricula, t.bastidor && `Bastidor ${t.bastidor}`].filter(Boolean).join(' · ') || 'Sin datos';
