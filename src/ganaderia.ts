import type { AnimalCenso, Censo } from './censo';
import type { EstadoVenta, Registro } from './storage';
import { hoyIso } from './util';

/**
 * Registro de la ganadería: todos los animales (activos y dados de baja) y los crotales
 * comprados que aún no se han puesto a ningún ternero.
 */

const CLAVE_LIBRES = 'ganaderia-lite:crotales-libres';

/** Prefijo de los crotales de ejemplo: ES + 03 (Asturias) + 0041 + 2 cifras → ES030041 20xxxx */
const PREFIJO_EJEMPLO = 'ES03004120';

const NOMBRES = [
  'Lucera', 'Moracha', 'Paloma', 'Golondrina', 'Estrella', 'Rubia', 'Gallarda', 'Careta', 'Pinta', 'Morena',
  'Cordera', 'Princesa', 'Linda', 'Bonita', 'Romera', 'Garbosa', 'Asturiana', 'Xana', 'Corza', 'Perla',
  'Canela', 'Chispa', 'Duquesa', 'Gitana', 'Jardinera', 'Lechera', 'Marquesa', 'Navarra', 'Pastora', 'Reina',
  'Salada', 'Tórtola', 'Valiente', 'Vizcaína', 'Zalamera', 'Blanca', 'Castaña', 'Fermosa', 'Galana', 'Hermosa',
];

/** Generador pseudoaleatorio con semilla: el ejemplo sale siempre igual. */
function aleatorio(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function fechaHaceDias(dias: number): string {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** 100 animales de ejemplo (vacas y algunos terneros), con crotales del mismo lote. */
export function ganaderiaEjemplo(): Censo {
  const r = aleatorio(2026);
  const usados = new Set<string>();
  const animales: AnimalCenso[] = [];
  for (let i = 0; animales.length < 100; i++) {
    const cifras = String(1000 + Math.floor(r() * 4000)).padStart(4, '0'); // 1000-4999
    if (usados.has(cifras)) continue;
    usados.add(cifras);
    const esTernero = i % 9 === 0;
    const tirada = r();
    const raza =
      tirada < 0.6 ? 'Frisona' : tirada < 0.8 ? 'Asturiana de los Valles' : tirada < 0.9 ? 'Cruce' : 'Asturiana de la Montaña';
    animales.push({
      crotal: PREFIJO_EJEMPLO + cifras,
      nombre: esTernero ? undefined : NOMBRES[i % NOMBRES.length],
      sexo: esTernero && r() < 0.5 ? 'Macho' : 'Hembra',
      raza,
      nacimiento: fechaHaceDias(esTernero ? 20 + Math.floor(r() * 300) : 800 + Math.floor(r() * 3600)),
      estado: 'ACTIVO',
    });
  }
  // Dos vacas con las mismas 4 últimas cifras (de otro lote), para ver cómo se elige entre ellas.
  const primera = animales[1];
  animales.push({
    crotal: 'ES03009999' + primera.crotal.slice(-4),
    nombre: 'Gemela',
    sexo: 'Hembra',
    raza: 'Frisona',
    nacimiento: fechaHaceDias(2100),
    estado: 'ACTIVO',
  });
  return { actualizado: new Date().toISOString(), archivo: 'Ejemplo (100 animales)', animales };
}

/** 30 crotales comprados y sin asignar: ES030041205401 … ES030041205430. */
export const crotalesLibresEjemplo = () =>
  Array.from({ length: 30 }, (_, i) => `ES030041205${String(401 + i).padStart(3, '0')}`);

export function cargarCrotalesLibres(): string[] {
  try {
    const crudo = localStorage.getItem(CLAVE_LIBRES);
    return crudo ? (JSON.parse(crudo) as string[]) : crotalesLibresEjemplo();
  } catch {
    return crotalesLibresEjemplo();
  }
}

export function guardarCrotalesLibres(l: string[]) {
  try {
    localStorage.setItem(CLAVE_LIBRES, JSON.stringify(l));
  } catch {
    // Sin almacenamiento.
  }
}

export const soloCifras = (v: string) => v.replace(/\D/g, '');
export const activos = (animales: AnimalCenso[]) => animales.filter((a) => (a.estado ?? 'ACTIVO') === 'ACTIVO');

/** Animales activos cuyo crotal termina en esas cifras. */
export function buscarPorCifras(animales: AnimalCenso[], cifras: string, soloHembras = false): AnimalCenso[] {
  const c = soloCifras(cifras);
  if (!c) return [];
  return activos(animales).filter((a) => a.crotal.endsWith(c) && (!soloHembras || a.sexo !== 'Macho'));
}

/** Crotales libres que terminan en esas cifras (o todos si no se ha escrito nada). */
export const buscarLibres = (libres: string[], cifras: string) => {
  const c = soloCifras(cifras);
  return c ? libres.filter((x) => x.endsWith(c)) : libres;
};

/** Cifras dictadas → crotal completo si solo hay una coincidencia (si no, se dejan las cifras para elegir). */
export function resolverCrotal(cifras: string, candidatos: string[]): string {
  const c = soloCifras(cifras);
  if (c.length >= 12) return 'ES' + c.slice(-12);
  const m = candidatos.filter((x) => x.endsWith(c));
  return m.length === 1 ? m[0] : c;
}

export function edadTexto(nacimiento?: string): string {
  if (!nacimiento) return '';
  const dias = Math.round((Date.parse(hoyIso()) - Date.parse(nacimiento)) / 86_400_000);
  if (dias < 60) return `${dias} días`;
  const meses = Math.floor(dias / 30.44);
  if (meses < 24) return `${meses} meses`;
  return `${Math.floor(meses / 12)} años`;
}

/** Cambia el estado de unos animales (ACTIVO ↔ BAJA). */
export function marcarEstado(censo: Censo, crotales: string[], estado: 'ACTIVO' | 'BAJA', motivo?: string): Censo {
  return {
    ...censo,
    animales: censo.animales.map((a) =>
      crotales.includes(a.crotal) ? { ...a, estado, motivoBaja: estado === 'BAJA' ? motivo : undefined } : a,
    ),
  };
}

export interface EstadoGanaderia {
  censo: Censo;
  libres: string[];
}

export const censoVacio = (): Censo => ({ actualizado: new Date().toISOString(), archivo: 'Registro', animales: [] });

const MOTIVO: Record<string, string> = {
  MATADERO: 'Matadero',
  DESAPARICION: 'Desaparecido',
  SACRIFICIO: 'Sacrificio de urgencia',
  VENTA: 'Vendido',
};

/**
 * Efecto de un registro guardado sobre la ganadería:
 * - Nacimiento: el ternero entra en la ganadería y su crotal deja de estar libre.
 * - Matadero y desaparición: los animales pasan a baja.
 * - Venta: no cambia nada hasta que el Principado confirma la baja (ver `efectoVentaConfirmada`).
 */
export function efectoAlGuardar(
  g: EstadoGanaderia,
  r: { tipo: string; fecha: string; crotales: string[]; datos: Record<string, string> },
): EstadoGanaderia {
  if (r.tipo === 'NACIMIENTO') {
    // Uno o dos terneros (gemelos): el 2.º lleva su sexo en «Sexo 2.º ternero».
    const terneros: AnimalCenso[] = r.crotales.map((crotal, i) => ({
      crotal,
      sexo: i === 0 ? r.datos.Sexo : (r.datos['Sexo 2.º ternero'] ?? r.datos.Sexo),
      raza: r.datos.Raza,
      nacimiento: r.fecha,
      madre: r.datos.Madre,
      estado: 'ACTIVO',
    }));
    return {
      censo: { ...g.censo, animales: [...terneros, ...g.censo.animales.filter((a) => !r.crotales.includes(a.crotal))] },
      libres: g.libres.filter((c) => !r.crotales.includes(c)),
    };
  }
  if (r.tipo === 'COMPRA') {
    // Los animales comprados entran en la ganadería.
    const nuevos: AnimalCenso[] = r.crotales.map((crotal) => ({
      crotal,
      sexo: r.datos.Sexo,
      raza: r.datos.Raza,
      estado: 'ACTIVO',
    }));
    return {
      ...g,
      censo: { ...g.censo, animales: [...nuevos, ...g.censo.animales.filter((a) => !r.crotales.includes(a.crotal))] },
    };
  }
  // El matadero, como la venta, da de baja al animal cuando la Consejería tramita la baja (efectoBajaConfirmada).
  if (r.tipo === 'DESAPARICION' || r.tipo === 'SACRIFICIO') {
    return { ...g, censo: marcarEstado(g.censo, r.crotales, 'BAJA', MOTIVO[r.tipo]) };
  }
  return g;
}

/** Deshace el efecto de un registro que se borra (el crotal vuelve a estar libre, los animales vuelven a activos). */
export function efectoAlBorrar(
  g: EstadoGanaderia,
  r: { tipo: string; crotales: string[]; hechoEnRemoWeb: boolean },
): EstadoGanaderia {
  if (r.tipo === 'NACIMIENTO') {
    return {
      censo: { ...g.censo, animales: g.censo.animales.filter((a) => !r.crotales.includes(a.crotal)) },
      libres: [...new Set([...g.libres, ...r.crotales])].sort(),
    };
  }
  if (r.tipo === 'COMPRA') {
    return { ...g, censo: { ...g.censo, animales: g.censo.animales.filter((a) => !r.crotales.includes(a.crotal)) } };
  }
  if (
    r.tipo === 'DESAPARICION' ||
    r.tipo === 'SACRIFICIO' ||
    ((r.tipo === 'VENTA' || r.tipo === 'MATADERO') && r.hechoEnRemoWeb)
  ) {
    return { ...g, censo: marcarEstado(g.censo, r.crotales, 'ACTIVO') };
  }
  return g;
}

/** Venta o matadero con la baja confirmada (o deshecha): los animales salen (o vuelven) de la ganadería. */
export const efectoVentaConfirmada = (
  g: EstadoGanaderia,
  crotales: string[],
  confirmada: boolean,
  tipo: 'VENTA' | 'MATADERO' = 'VENTA',
): EstadoGanaderia => ({
  ...g,
  censo: marcarEstado(g.censo, crotales, confirmada ? 'BAJA' : 'ACTIVO', confirmada ? MOTIVO[tipo] : undefined),
});

const ORDEN_TRAMITE: EstadoVenta[] = ['GUIA_TRAMITE', 'GUIA_APROBADA', 'ENVIADA', 'BAJA_CONFIRMADA'];

/** Registro de ejemplo en un estado del trámite, con los pasos anteriores ya dados. */
function ejemploTramite(
  id: string,
  tipo: 'VENTA' | 'MATADERO',
  modo: string,
  crotal: string | string[],
  datos: Record<string, string>,
  estado: EstadoVenta,
): Registro {
  const n = ORDEN_TRAMITE.indexOf(estado) + 1;
  return {
    id,
    tipo,
    modo,
    // Los más avanzados salieron hace unos días.
    fecha: hoyIso(-(n - 1) * 2),
    crotales: Array.isArray(crotal) ? crotal : [crotal],
    datos,
    creado: new Date().toISOString(),
    hechoEnRemoWeb: estado === 'BAJA_CONFIRMADA',
    estadoVenta: estado,
    // Un paso por día hasta hoy.
    pasos: ORDEN_TRAMITE.slice(0, n).map((e, i) => ({ estado: e, fecha: hoyIso(i - (n - 1)) })),
  };
}

const vacasEjemplo = () => ganaderiaEjemplo().animales.filter((a) => a.sexo === 'Hembra' && a.nombre);

/** Ventas de ejemplo: 2 en cada estado del trámite y una guía con 3 vacas. */
export function ventasEjemplo(): Registro[] {
  const vacas = vacasEjemplo();
  const POLA = { Mercado: 'Pola de Siero', 'CEA mercado': 'ES330660000001' };
  const PEPIN = { Comprador: 'Casa Pepín', 'Explotación destino': 'ES330260000123', 'Código de movimiento': 'MV0012345' };
  const BRANA = { Comprador: 'Ganadería La Braña', 'Explotación destino': 'ES330730000456', 'Código de movimiento': 'MV0012346' };
  const TORRE = { Mercado: 'Torrelavega', Transporte: 'Transportes Ramón', SIRENTRA: 'ATES03330000026' };
  const TINEO = { Mercado: 'Tineo (recinto ferial)' };
  const NALON = { Comprador: 'SAT Valle del Nalón', 'Explotación destino': 'ES330310000789', 'Código de movimiento': 'MV0012347' };
  const lista: [string, Record<string, string>, EstadoVenta][] = [
    ['MERCADO', POLA, 'GUIA_TRAMITE'],
    ['PARTICULAR', BRANA, 'GUIA_TRAMITE'],
    ['PARTICULAR', PEPIN, 'GUIA_APROBADA'],
    ['MERCADO', TINEO, 'GUIA_APROBADA'],
    ['MERCADO', TORRE, 'ENVIADA'],
    ['PARTICULAR', NALON, 'ENVIADA'],
    ['MERCADO', POLA, 'BAJA_CONFIRMADA'],
    ['PARTICULAR', PEPIN, 'BAJA_CONFIRMADA'],
  ];
  return [
    ...lista.map(([modo, datos, estado], i) =>
      ejemploTramite(`ejemplo-venta-${i + 1}`, 'VENTA', modo, vacas[3 + i].crotal, datos, estado),
    ),
    // Una guía con 3 vacas a la vez.
    ejemploTramite('ejemplo-venta-9', 'VENTA', 'MERCADO', vacas.slice(20, 23).map((v) => v.crotal), POLA, 'GUIA_APROBADA'),
  ];
}

/** Bajas a matadero de ejemplo: 2 en cada estado del trámite y una guía con 4 vacas. */
export function mataderoEjemplo(): Registro[] {
  const vacas = vacasEjemplo();
  const m = (nombre: string, localidad: string, mv: number) => ({
    Matadero: nombre,
    'Localidad matadero': localidad,
    'Código de movimiento': `MV00${mv}`,
  });
  const lista: [string, Record<string, string>, EstadoVenta][] = [
    ['ASTURIAS', m('Serincar 92 SL', 'Noreña', 54321), 'GUIA_TRAMITE'],
    ['ASTURIAS', m('Berdasco e Hijos S.L.', 'Tineo', 54322), 'GUIA_TRAMITE'],
    ['ASTURIAS', m('Serincar 92 SL', 'Noreña', 54323), 'GUIA_APROBADA'],
    ['ASTURIAS', m('Macelo de Asturias SA', 'Sueros', 54324), 'GUIA_APROBADA'],
    ['ASTURIAS', m('Serincar 92 SL', 'Noreña', 54325), 'ENVIADA'],
    ['ASTURIAS', m('Embutidos Taramundi SL', 'Pravia', 54326), 'ENVIADA'],
    ['ASTURIAS', m('Serincar 92 SL', 'Noreña', 54327), 'BAJA_CONFIRMADA'],
    ['ASTURIAS', m('Berdasco e Hijos S.L.', 'Tineo', 54328), 'BAJA_CONFIRMADA'],
  ];
  return [
    ...lista.map(([modo, datos, estado], i) =>
      ejemploTramite(`ejemplo-matadero-${i + 1}`, 'MATADERO', modo, vacas[12 + i].crotal, datos, estado),
    ),
    // Una guía con 4 vacas a la vez.
    ejemploTramite('ejemplo-matadero-9', 'MATADERO', 'ASTURIAS', vacas.slice(23, 27).map((v) => v.crotal), m('Serincar 92 SL', 'Noreña', 54329), 'GUIA_TRAMITE'),
  ];
}
