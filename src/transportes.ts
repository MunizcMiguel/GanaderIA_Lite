import { normalizar } from './voz';

/**
 * Agenda de transportistas: cada transportista (con su código SIRENTRA) tiene sus camiones
 * (matrícula, bastidor). Al hacer una salida se elige el transportista y el camión que va a venir.
 */

/** Tipos de camión de ganado, para que cada transportista tenga un logo distinto. */
export const TIPOS_CAMION = ['rigido', 'trailer', 'dospisos', 'furgoneta', 'pickup', 'tractor'] as const;
export type TipoCamion = (typeof TIPOS_CAMION)[number];

export const NOMBRE_TIPO_CAMION: Record<TipoCamion, string> = {
  rigido: 'Camión rígido',
  trailer: 'Tráiler',
  dospisos: 'Camión de 2 pisos',
  furgoneta: 'Furgoneta y remolque',
  pickup: 'Todoterreno y remolque',
  tractor: 'Tractor y remolque',
};

export interface Camion {
  id: string;
  matricula: string;
  bastidor: string;
  /** Ej.: «Rígido de 2 pisos», «El pequeño». */
  descripcion: string;
}

export interface Transportista {
  id: string;
  nombre: string;
  /** Código SIRENTRA del transportista: ATES + 11 cifras (p. ej. ATES03330000026). */
  sirentra: string;
  telefono: string;
  tipo: TipoCamion;
  camiones: Camion[];
  usado: string; // ISO de la última vez que se usó
}

/** Lo que se guarda en cada salida. */
export interface DatosTransporte {
  nombre: string;
  sirentra: string;
  matricula: string;
  bastidor: string;
}

const CLAVE = 'ganaderia-lite:transportistas';
/** Agenda antigua (un transporte por fila), para pasarla al nuevo formato. */
const CLAVE_ANTIGUA = 'ganaderia-lite:transportes';

export const nuevoIdTransporte = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const normalizarSirentra = (v: string) => v.toUpperCase().replace(/[\s-]/g, '');
export const normalizarMatricula = (v: string) => v.toUpperCase().replace(/[\s-]/g, '');
/** Formato oficial del manual de RemoWeb: ATESNNNNNNNNNNN. */
export const sirentraValido = (v: string) => /^ATES\d{11}$/.test(normalizarSirentra(v));

/** Pasa la agenda antigua (nombre + SIRENTRA + matrícula + bastidor por fila) a transportistas con camiones. */
export function migrarAntiguos(
  antiguos: { nombre: string; sirentra: string; matricula: string; bastidor: string; usado?: string }[],
): Transportista[] {
  const lista: Transportista[] = [];
  antiguos.forEach((a, i) => {
    const clave = normalizar(a.nombre || a.sirentra || a.matricula);
    let t = lista.find((x) => normalizar(x.nombre || x.sirentra) === clave);
    if (!t) {
      t = {
        id: nuevoIdTransporte() + i,
        nombre: a.nombre || a.matricula || a.sirentra,
        sirentra: a.sirentra,
        telefono: '',
        tipo: TIPOS_CAMION[lista.length % TIPOS_CAMION.length],
        camiones: [],
        usado: a.usado ?? new Date().toISOString(),
      };
      lista.push(t);
    }
    if (a.matricula || a.bastidor) {
      t.camiones.push({ id: nuevoIdTransporte() + i, matricula: a.matricula, bastidor: a.bastidor, descripcion: '' });
    }
  });
  return lista;
}

/** Transportistas de ejemplo para la primera vez (datos inventados). */
export const transportistasEjemplo = (): Transportista[] => [
  {
    id: 'ej-ramon',
    nombre: 'Transportes Ramón',
    sirentra: 'ATES03330000026',
    telefono: '',
    tipo: 'trailer',
    camiones: [
      { id: 'ej-ramon-1', matricula: '1234ABC', bastidor: '', descripcion: 'Tráiler grande' },
      { id: 'ej-ramon-2', matricula: '5678DEF', bastidor: '', descripcion: 'Rígido de 2 pisos' },
    ],
    usado: '2026-11-20T00:00:00Z',
  },
  {
    id: 'ej-pepe',
    nombre: 'Pepe el de Tineo',
    sirentra: '',
    telefono: '',
    tipo: 'pickup',
    camiones: [{ id: 'ej-pepe-1', matricula: '4321GHJ', bastidor: '', descripcion: 'Todoterreno con remolque' }],
    usado: '2026-11-10T00:00:00Z',
  },
  {
    id: 'ej-ganados',
    nombre: 'Ganados del Nalón',
    sirentra: '',
    telefono: '',
    tipo: 'dospisos',
    camiones: [{ id: 'ej-ganados-1', matricula: '9876KLM', bastidor: '', descripcion: '2 pisos' }],
    usado: '2026-11-01T00:00:00Z',
  },
];

export function cargarTransportistas(): Transportista[] {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) return JSON.parse(crudo) as Transportista[];
    const antiguo = localStorage.getItem(CLAVE_ANTIGUA);
    return antiguo ? migrarAntiguos(JSON.parse(antiguo)) : transportistasEjemplo();
  } catch {
    return transportistasEjemplo();
  }
}

export function guardarTransportistas(l: Transportista[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(l));
  } catch {
    // Sin almacenamiento.
  }
}

/** Más usados recientemente primero; filtra por nombre, SIRENTRA o matrícula de sus camiones. */
export function buscarTransportistas(lista: Transportista[], texto = ''): Transportista[] {
  const t = normalizar(texto).replace(/\s/g, '');
  return [...lista]
    .filter(
      (x) =>
        !t ||
        normalizar(x.nombre).replace(/\s/g, '').includes(t) ||
        x.sirentra.toLowerCase().includes(t) ||
        x.camiones.some((c) => c.matricula.toLowerCase().includes(t)),
    )
    .sort((a, b) => b.usado.localeCompare(a.usado));
}

/** Marca un transportista como usado ahora (sube arriba en la agenda). */
export const marcarUsado = (lista: Transportista[], id: string): Transportista[] =>
  lista.map((t) => (t.id === id ? { ...t, usado: new Date().toISOString() } : t));

export const datosDe = (t: Transportista | null, c: Camion | null): DatosTransporte => ({
  nombre: t?.nombre ?? '',
  sirentra: t?.sirentra ?? '',
  matricula: c?.matricula ?? '',
  bastidor: c?.bastidor ?? '',
});

/** Línea corta para listas. */
export const detalleCamion = (c: Camion) =>
  [c.matricula, c.descripcion, c.bastidor && `bastidor ${c.bastidor}`].filter(Boolean).join(' · ') || 'Sin datos';
