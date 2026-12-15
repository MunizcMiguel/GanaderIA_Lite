/**
 * Tipo de ganadería (leche, carne o mixta): adapta la propuesta de venta del ternero, el orden de las ayudas de la PAC,
 * los ejemplos del dictado y el orden de los mensajes. Funciones puras (con tests en tipoGanaderia.test.ts).
 */

export type TipoGanaderia = 'LECHE' | 'CARNE' | 'MIXTA';

export const TIPOS_GANADERIA: { valor: TipoGanaderia; texto: string; emoji: string; ayuda: string }[] = [
  { valor: 'LECHE', texto: 'Leche', emoji: '🥛', ayuda: 'Ordeño; los terneros suelen ir al mercado' },
  { valor: 'CARNE', texto: 'Carne', emoji: '🥩', ayuda: 'Vacas nodrizas, cría y cebo' },
  { valor: 'MIXTA', texto: 'Mixta', emoji: '🐄', ayuda: 'Un poco de todo' },
];

/** Sin valor guardado (versiones anteriores o aún sin elegir) se toma «Mixta». */
export const tipoDe = (a: { tipoGanaderia?: TipoGanaderia }): TipoGanaderia => a.tipoGanaderia ?? 'MIXTA';

/** Razas de aptitud lechera. */
export const RAZA_LECHE = /frison|holstein|pard|jersey|montbeliard|normand/i;
export const esRazaLeche = (raza?: string) => RAZA_LECHE.test((raza ?? '').normalize('NFD').replace(/[̀-ͯ]/g, ''));

/**
 * ¿Se propone sacar ya la guía y vender el ternero tras registrar el nacimiento?
 * Leche: siempre. Carne: nunca (queda un enlace discreto). Mixta: si la madre es de leche o el ternero es macho de leche.
 */
export function proponerVenta(tipo: TipoGanaderia, ternero: { sexo?: string; raza?: string }, razaMadre?: string): boolean {
  if (tipo === 'LECHE') return true;
  if (tipo === 'CARNE') return false;
  const macho = /^macho$/i.test(ternero.sexo ?? '');
  return esRazaLeche(razaMadre) || (macho && esRazaLeche(ternero.raza));
}

/** Orden de las ayudas de la PAC según el tipo (las ayudas ya vienen evaluadas para ese tipo). */
export function ordenarAyudas<A extends { id: string; cumple: 'CUMPLE' | 'REVISA' | 'NO_APLICA' }>(ayudas: A[], tipo: TipoGanaderia): A[] {
  const primero = (ids: string[], ultimos: string[] = []) => {
    const pos = (a: A) => (ids.includes(a.id) ? ids.indexOf(a.id) : ultimos.includes(a.id) ? 1000 + ultimos.indexOf(a.id) : 100);
    return [...ayudas].sort((a, b) => pos(a) - pos(b));
  };
  if (tipo === 'CARNE') return primero(['nodriza', 'autoctonas', 'eco-pastoreo', 'comunales']);
  if (tipo === 'LECHE') return primero(['leche'], ['nodriza', 'comunales']);
  const peso = { CUMPLE: 0, REVISA: 1, NO_APLICA: 2 };
  return [...ayudas].sort((a, b) => peso[a.cumple] - peso[b.cumple]);
}

/** Ejemplos de «Puedes decir, por ejemplo» del dictado. */
export function ejemplosDictado(tipo: TipoGanaderia): string[] {
  if (tipo === 'LECHE')
    return [
      'Ha parido la 1539 un ternero frisón',
      'Vendo la 3901 mañana en el mercado de Pola de Siero',
      'Llevo la 4521 al matadero de Noreña',
      'Desapareció la 7788 en el puerto de Somiedo, sin denuncia',
    ];
  if (tipo === 'CARNE')
    return [
      'Ha parido la 1360 una ternera asturiana de los valles',
      'Llevo la 4001 mañana al matadero de Noreña con Transportes Ramón',
      'Vendo la 3901 mañana en Pola de Siero',
      'Desapareció la 7788 en el puerto de Somiedo, sin denuncia',
    ];
  return [
    'Ha parido la 4521 una ternera frisona, crotal 0892',
    'Vendo la 3901 mañana en Pola de Siero',
    'Llevo la 4521 al matadero de Noreña',
    'Desapareció la 7788 en el puerto de Somiedo, sin denuncia',
  ];
}

/** Temas de mensajes con menos prioridad según el tipo (en leche, pastos y puertos van al final). */
export const temasSecundarios = (tipo: TipoGanaderia): string[] => (tipo === 'LECHE' ? ['PASTOS'] : []);

/** Reordena (sin quitar ninguno) dejando al final los elementos de temas secundarios; estable. */
export function priorizarTemas<T>(lista: T[], temaDe: (x: T) => string, tipo: TipoGanaderia): T[] {
  const sec = temasSecundarios(tipo);
  return [...lista.filter((x) => !sec.includes(temaDe(x))), ...lista.filter((x) => sec.includes(temaDe(x)))];
}

/** Hectáreas de pastos comunales que se suponen si el ganadero no ha escrito ninguna. */
export const comunalesPorDefecto = (tipo: TipoGanaderia) => (tipo === 'LECHE' ? 0 : 50);
