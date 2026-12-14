import type { NuevoRegistro } from './pantallas/tipos';
import { hoyIso } from './util';

/**
 * Guías de entrada: compras que el vendedor ya registró con guía en origen (RemoWeb). Al comprador solo le queda
 * confirmar que los animales han llegado; la app hace entonces el alta por compra con esos datos.
 * Llegarán al sincronizar con RemoWeb; mientras, la app trae unas de ejemplo.
 */
export interface AnimalGuia {
  crotal: string;
  sexo?: 'Hembra' | 'Macho';
  raza?: string;
}

export interface GuiaEntrada {
  id: string;
  /** Nº de la guía de origen y sanidad pecuaria. */
  numeroGuia: string;
  fechaSalida: string;
  origen: 'MERCADO' | 'PARTICULAR';
  /** Mercado o ganadería que vende. */
  procedencia: string;
  /** CEA de la explotación de origen (en compra a particular). */
  ceaOrigen?: string;
  codigoMovimiento?: string;
  animales: AnimalGuia[];
}

const CLAVE = 'ganaderia-lite:guias-entrada';
const CLAVE_EJEMPLO = 'ganaderia-lite:guias-entrada-ejemplo';

/** 3 compras de ejemplo pendientes de confirmar (una de mercado y dos de particulares). */
export function guiasEjemplo(): GuiaEntrada[] {
  return [
    {
      id: 'ge-1',
      numeroGuia: 'GU-33-2026-004512',
      fechaSalida: hoyIso(-1),
      origen: 'MERCADO',
      procedencia: 'Pola de Siero',
      codigoMovimiento: 'MV0098001',
      animales: [
        { crotal: 'ES070033451201', sexo: 'Macho', raza: 'Asturiana de los Valles' },
        { crotal: 'ES070033451202', sexo: 'Macho', raza: 'Asturiana de los Valles' },
      ],
    },
    {
      id: 'ge-2',
      numeroGuia: 'GU-33-2026-004530',
      fechaSalida: hoyIso(-2),
      origen: 'PARTICULAR',
      procedencia: 'Ganadería La Braña',
      ceaOrigen: 'ES330730000456',
      codigoMovimiento: 'MV0098015',
      animales: [{ crotal: 'ES090033778801', sexo: 'Hembra', raza: 'Frisona' }],
    },
    {
      id: 'ge-3',
      numeroGuia: 'GU-33-2026-004547',
      fechaSalida: hoyIso(),
      origen: 'PARTICULAR',
      procedencia: 'SAT Valle del Nalón',
      ceaOrigen: 'ES330310000789',
      codigoMovimiento: 'MV0098022',
      animales: [
        { crotal: 'ES010033901101', sexo: 'Hembra', raza: 'Asturiana de la Montaña' },
        { crotal: 'ES010033901102', sexo: 'Hembra', raza: 'Asturiana de la Montaña' },
        { crotal: 'ES010033901103', sexo: 'Macho', raza: 'Asturiana de la Montaña' },
      ],
    },
  ];
}

export function cargarGuiasEntrada(): GuiaEntrada[] {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) return JSON.parse(crudo) as GuiaEntrada[];
    if (!localStorage.getItem(CLAVE_EJEMPLO)) {
      localStorage.setItem(CLAVE_EJEMPLO, '1');
      return guiasEjemplo();
    }
  } catch {
    /* sin almacenamiento */
  }
  return [];
}

export function guardarGuiasEntrada(g: GuiaEntrada[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(g));
  } catch {
    /* sin almacenamiento */
  }
}

/** Qué se confirma o rechaza de una guía: toda (sin crotales) o solo esas vacas. */
export interface SeleccionGuia {
  id: string;
  crotales?: string[];
}

/** La guía reducida a las vacas elegidas (todas si no se dice cuáles). */
export const soloAnimales = (g: GuiaEntrada, crotales?: string[]): GuiaEntrada =>
  crotales ? { ...g, animales: g.animales.filter((a) => crotales.includes(a.crotal)) } : g;

/** Quita de las guías pendientes las vacas ya confirmadas o rechazadas; una guía sin vacas desaparece. */
export function quitarDeGuias(guias: GuiaEntrada[], sel: SeleccionGuia[]): GuiaEntrada[] {
  return guias
    .map((g) => {
      const s = sel.find((x) => x.id === g.id);
      if (!s) return g;
      return s.crotales ? { ...g, animales: g.animales.filter((a) => !s.crotales!.includes(a.crotal)) } : { ...g, animales: [] };
    })
    .filter((g) => g.animales.length > 0);
}

/** El mismo valor para todos los animales, o nada si son distintos. */
const comun = <T,>(valores: (T | undefined)[]): T | undefined => (valores.every((v) => v === valores[0]) ? valores[0] : undefined);

/** Alta por compra a partir de la guía del vendedor (lo que la app guarda al confirmar). */
export function compraDeGuia(g: GuiaEntrada, fechaLlegada = hoyIso()): NuevoRegistro {
  const sexo = comun(g.animales.map((a) => a.sexo));
  const raza = comun(g.animales.map((a) => a.raza));
  return {
    tipo: 'COMPRA',
    modo: g.origen,
    fecha: fechaLlegada,
    crotales: g.animales.map((a) => a.crotal),
    datos: {
      Procedencia: g.procedencia,
      ...(g.ceaOrigen ? { 'Explotación origen': g.ceaOrigen } : {}),
      ...(g.codigoMovimiento ? { 'Código de movimiento': g.codigoMovimiento } : {}),
      'Nº de guía': g.numeroGuia,
      'Fecha de salida': g.fechaSalida,
      ...(sexo ? { Sexo: sexo } : {}),
      ...(raza ? { Raza: raza } : {}),
    },
  };
}
