/**
 * Cuaderno de explotación (Asturias): parcelas, abonados (registro de fertilización) y tratamientos.
 *
 * Normativa de referencia (pendiente de confirmar con la Consejería de Medio Rural del Principado):
 * - RD 1051/2022 de nutrición sostenible (mod. RD 840/2024 y RD 934/2025): anotar cada aporte de nutrientes
 *   o materia orgánica en el plazo de un mes (desde 1/1/2026) y plan de abonado anual (desde 1/9/2026).
 * - RD 1054/2022: cuaderno digital de explotación (CUE/SIEX). En Asturias se accede por SGA (sga.asturias.es).
 * Los valores de nitrógeno son orientativos: un análisis del purín o del estiércol da el dato real.
 */

export type UsoParcela = 'PRADO' | 'PASTO' | 'CULTIVO';
export type Producto = 'PURIN' | 'ESTIERCOL' | 'MINERAL' | 'OTRO';
export type Unidad = 'cubas' | 'm3' | 't' | 'sacos' | 'kg';
export type Metodo = 'TUBOS' | 'INYECCION' | 'ABANICO' | 'ESPARCIDOR' | 'ABONADORA' | 'MANO';

export interface Parcela {
  id: string;
  /** El nombre de uso diario: «Prao Grande», «La Llosa». */
  nombre: string;
  hectareas: number;
  uso: UsoParcela;
  /** Referencia SIGPAC (provincia:municipio:polígono:parcela:recinto), si se conoce. */
  sigpac?: string;
  /** Cultivo cuando es tierra de labor (ej. maíz forrajero). */
  cultivo?: string;
}

/** Producto comprado (abono de saco o fitosanitario) en el catálogo del ganadero. */
export interface ProductoCatalogo {
  id: string;
  tipo: 'ABONO' | 'FITO';
  nombre: string;
  /** Cómo se cuenta: sacos de abono, litros o kg de fitosanitario. */
  unidad: 'sacos' | 'l' | 'kg';
  /** Cuánto se ha comprado en total (en su unidad). */
  comprado: number;
  /** Abono: riqueza en nitrógeno (%) y peso del saco. */
  riquezaN?: number;
  kgPorSaco?: number;
  /** Fitosanitario: nº de registro y dosis de la etiqueta. */
  registro?: string;
  dosis?: string;
  /** De dónde viene: sincronizado de Campoastur, foto de la etiqueta o a mano. */
  origen: 'CAMPOASTUR' | 'FOTO' | 'MANUAL';
  /** Foto de la etiqueta o del saco (reducida). */
  foto?: string;
  fechaCompra?: string;
}

export interface Abonado {
  id: string;
  /** Producto del catálogo del que sale (se descuenta de lo que queda). */
  productoId?: string;
  fecha: string;
  parcelas: string[];
  producto: Producto;
  /** Nombre comercial del abono mineral (ej. «NAC 27 %», «15-15-15»). */
  nombreProducto?: string;
  cantidad: number;
  unidad: Unidad;
  metodo: Metodo;
  /** Riqueza en nitrógeno (%) de un abono mineral. */
  riquezaN?: number;
  nota?: string;
}

export interface Tratamiento {
  id: string;
  /** Producto del catálogo y cantidad gastada (en su unidad), que se descuenta. */
  productoId?: string;
  cantidadUsada?: number;
  fecha: string;
  parcelas: string[];
  producto: string;
  /** Nº de registro del producto fitosanitario. */
  registro: string;
  dosis: string;
  motivo: string;
  /** Carné de aplicador (ROPO) de quien lo echa. */
  aplicador: string;
}

export interface ConfigCuaderno {
  /** Capacidad de la cuba de purín (m³). */
  m3PorCuba: number;
  /** Peso de un saco de abono (kg). */
  kgPorSaco: number;
  /** kg de nitrógeno por m³ de purín de vacuno. */
  nPurin: number;
  /** kg de nitrógeno por tonelada de estiércol de vacuno. */
  nEstiercol: number;
}

export interface Cuaderno {
  parcelas: Parcela[];
  productos: ProductoCatalogo[];
  abonados: Abonado[];
  tratamientos: Tratamiento[];
  config: ConfigCuaderno;
}

export const NOMBRE_USO: Record<UsoParcela, string> = {
  PRADO: 'Prado de siega',
  PASTO: 'Pasto',
  CULTIVO: 'Cultivo (maíz, forraje…)',
};

export const NOMBRE_PRODUCTO: Record<Producto, string> = {
  PURIN: 'Purín',
  ESTIERCOL: 'Estiércol (cucho)',
  MINERAL: 'Abono de saco',
  OTRO: 'Otro',
};

export const NOMBRE_METODO: Record<Metodo, string> = {
  TUBOS: 'Tubos colgantes',
  INYECCION: 'Inyección / enterrado',
  ABANICO: 'Abanico o plato',
  ESPARCIDOR: 'Esparcidor (estiércol)',
  ABONADORA: 'Abonadora',
  MANO: 'A mano',
};

/** Unidades y métodos con sentido para cada producto (lo primero es lo habitual). */
export const UNIDADES: Record<Producto, Unidad[]> = {
  PURIN: ['cubas', 'm3'],
  ESTIERCOL: ['t'],
  MINERAL: ['sacos', 'kg'],
  OTRO: ['kg', 't', 'm3'],
};
export const METODOS: Record<Producto, Metodo[]> = {
  PURIN: ['TUBOS', 'INYECCION', 'ABANICO'],
  ESTIERCOL: ['ESPARCIDOR', 'MANO'],
  MINERAL: ['ABONADORA', 'MANO'],
  OTRO: ['ESPARCIDOR', 'ABONADORA', 'MANO'],
};

/** Referencia de nitrógeno orgánico por hectárea y año (kg N/ha). Orientativo. */
export const LIMITE_N_ORGANICO = 170;
/** Plazo para anotar un abonado desde que se hace (días). */
export const PLAZO_ANOTAR_DIAS = 30;

export const CONFIG_POR_DEFECTO: ConfigCuaderno = { m3PorCuba: 10, kgPorSaco: 50, nPurin: 3.5, nEstiercol: 5 };

const CLAVE = 'ganaderia-lite:cuaderno';
const CLAVE_EJEMPLO = 'ganaderia-lite:cuaderno-ejemplo';

export const nuevoIdCuaderno = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** Cuaderno de ejemplo: 4 parcelas típicas, abonados de la temporada y un tratamiento. */
export function cuadernoEjemplo(hoy = new Date()): Cuaderno {
  const fecha = (diasAtras: number) => {
    const d = new Date(hoy);
    d.setDate(d.getDate() - diasAtras);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  return {
    parcelas: [
      { id: 'p-grande', nombre: 'Prao Grande', hectareas: 3.2, uso: 'PRADO', sigpac: '33:26:12:145:1' },
      { id: 'p-llosa', nombre: 'La Llosa', hectareas: 1.8, uso: 'PRADO', sigpac: '33:26:12:146:2' },
      { id: 'p-maiz', nombre: 'La Vega (maíz)', hectareas: 2.5, uso: 'CULTIVO', cultivo: 'Maíz forrajero', sigpac: '33:26:9:33:1' },
      { id: 'p-monte', nombre: 'El Monte', hectareas: 6, uso: 'PASTO', sigpac: '33:26:3:210:1' },
    ],
    productos: [
      { id: 'c-nac', tipo: 'ABONO', nombre: 'NAC 27 %', unidad: 'sacos', comprado: 20, riquezaN: 27, kgPorSaco: 50, origen: 'CAMPOASTUR', fechaCompra: fecha(160) },
      { id: 'c-151515', tipo: 'ABONO', nombre: 'Complejo 15-15-15', unidad: 'sacos', comprado: 10, riquezaN: 15, kgPorSaco: 50, origen: 'CAMPOASTUR', fechaCompra: fecha(160) },
      {
        id: 'c-herbi',
        tipo: 'FITO',
        nombre: 'Herbicida de preemergencia (ejemplo)',
        unidad: 'l',
        comprado: 10,
        registro: 'ES-00000',
        dosis: '3 l/ha',
        origen: 'CAMPOASTUR',
        fechaCompra: fecha(165),
      },
    ],
    abonados: [
      { id: 'a1', fecha: fecha(200), parcelas: ['p-grande'], producto: 'PURIN', cantidad: 6, unidad: 'cubas', metodo: 'TUBOS' },
      { id: 'a2', fecha: fecha(200), parcelas: ['p-llosa'], producto: 'PURIN', cantidad: 3, unidad: 'cubas', metodo: 'TUBOS' },
      { id: 'a3', fecha: fecha(170), parcelas: ['p-maiz'], producto: 'ESTIERCOL', cantidad: 40, unidad: 't', metodo: 'ESPARCIDOR' },
      {
        id: 'a4',
        fecha: fecha(150),
        parcelas: ['p-maiz'],
        producto: 'MINERAL',
        productoId: 'c-nac',
        nombreProducto: 'NAC 27 %',
        riquezaN: 27,
        cantidad: 8,
        unidad: 'sacos',
        metodo: 'ABONADORA',
      },
      { id: 'a5', fecha: fecha(90), parcelas: ['p-grande'], producto: 'PURIN', cantidad: 5, unidad: 'cubas', metodo: 'INYECCION' },
      { id: 'a6', fecha: fecha(10), parcelas: ['p-llosa'], producto: 'PURIN', cantidad: 4, unidad: 'cubas', metodo: 'ABANICO' },
    ],
    tratamientos: [
      {
        id: 't1',
        fecha: fecha(160),
        parcelas: ['p-maiz'],
        productoId: 'c-herbi',
        cantidadUsada: 7.5,
        producto: 'Herbicida de preemergencia (ejemplo)',
        registro: 'ES-00000',
        dosis: '3 l/ha',
        motivo: 'Malas hierbas en el maíz',
        aplicador: 'ROPO básico',
      },
    ],
    config: CONFIG_POR_DEFECTO,
  };
}

const vacio = (): Cuaderno => ({ parcelas: [], productos: [], abonados: [], tratamientos: [], config: CONFIG_POR_DEFECTO });

/** La primera vez se carga el cuaderno de ejemplo para ver cómo funciona. */
export function cargarCuaderno(): Cuaderno {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) {
      const c = JSON.parse(crudo) as Cuaderno;
      // Quien ya tenía el cuaderno de ejemplo recibe también el catálogo de ejemplo (una vez).
      if (!c.productos && localStorage.getItem(CLAVE_EJEMPLO)) {
        const ej = cuadernoEjemplo();
        c.productos = ej.productos;
        c.abonados = (c.abonados ?? []).map((a) => (a.id === 'a4' ? { ...a, productoId: 'c-nac' } : a));
        c.tratamientos = (c.tratamientos ?? []).map((t) => (t.id === 't1' ? { ...t, productoId: 'c-herbi', cantidadUsada: 7.5 } : t));
      }
      return { ...vacio(), ...c, config: { ...CONFIG_POR_DEFECTO, ...c.config } };
    }
    if (!localStorage.getItem(CLAVE_EJEMPLO)) {
      localStorage.setItem(CLAVE_EJEMPLO, '1');
      return cuadernoEjemplo();
    }
  } catch {
    /* sin almacenamiento: cuaderno vacío en memoria */
  }
  return vacio();
}

export function guardarCuaderno(c: Cuaderno) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(c));
  } catch {
    /* sin almacenamiento */
  }
}

/** Cuánto se ha gastado de un producto del catálogo (en su unidad). */
export function gastado(c: Cuaderno, p: ProductoCatalogo, sinContar?: string): number {
  let total = 0;
  for (const a of c.abonados) {
    if (a.productoId !== p.id || a.id === sinContar) continue;
    if (p.unidad === 'sacos') total += a.unidad === 'kg' ? a.cantidad / (p.kgPorSaco || c.config.kgPorSaco) : a.cantidad;
    else total += a.cantidad;
  }
  for (const t of c.tratamientos) {
    if (t.productoId === p.id && t.id !== sinContar) total += t.cantidadUsada ?? 0;
  }
  return total;
}

/** Lo que queda de un producto (no baja de 0). `sinContar`: un uso que se está editando. */
export const queda = (c: Cuaderno, p: ProductoCatalogo, sinContar?: string) => Math.max(0, p.comprado - gastado(c, p, sinContar));

/** Cantidad en la unidad «real» (m³ de purín, t de estiércol, kg de abono). */
export function cantidadReal(a: Abonado, cfg: ConfigCuaderno): number {
  if (a.unidad === 'cubas') return a.cantidad * cfg.m3PorCuba;
  if (a.unidad === 'sacos') return a.cantidad * cfg.kgPorSaco;
  return a.cantidad;
}

/** kg de nitrógeno que aporta un abonado (en total, repartido luego entre sus parcelas). */
export function nitrogenoDe(a: Abonado, cfg: ConfigCuaderno): { organico: number; mineral: number } {
  const q = cantidadReal(a, cfg);
  switch (a.producto) {
    case 'PURIN':
      return { organico: q * cfg.nPurin, mineral: 0 };
    case 'ESTIERCOL':
      return { organico: q * cfg.nEstiercol, mineral: 0 };
    case 'MINERAL':
      return { organico: 0, mineral: (q * (a.riquezaN ?? 0)) / 100 };
    default:
      return { organico: 0, mineral: 0 };
  }
}

export interface BalanceParcela {
  parcela: Parcela;
  /** kg N/ha en el año natural. */
  organicoHa: number;
  mineralHa: number;
  abonados: number;
}

/** Nitrógeno por hectárea de cada parcela en un año (el abonado se reparte por superficie entre sus parcelas). */
export function balanceAnual(c: Cuaderno, anio: number): BalanceParcela[] {
  return c.parcelas.map((p) => {
    let organico = 0;
    let mineral = 0;
    let n = 0;
    for (const a of c.abonados) {
      if (!a.parcelas.includes(p.id) || !a.fecha.startsWith(String(anio))) continue;
      const sup = a.parcelas.reduce((s, id) => s + (c.parcelas.find((x) => x.id === id)?.hectareas ?? 0), 0) || 1;
      const parte = p.hectareas / sup;
      const nt = nitrogenoDe(a, c.config);
      organico += nt.organico * parte;
      mineral += nt.mineral * parte;
      n++;
    }
    const ha = p.hectareas || 1;
    return { parcela: p, organicoHa: organico / ha, mineralHa: mineral / ha, abonados: n };
  });
}

export interface Obligaciones {
  hectareas: number;
  /** Superficie que no es pasto ni prado (tierra de cultivo). */
  hectareasCultivo: number;
  registro: { obligado: boolean; motivo: string };
  plan: { obligado: boolean; motivo: string };
}

/**
 * ¿Qué le toca a esta ganadería? Criterios simplificados del RD 1051/2022 tal como los recogen las guías
 * consultadas (a confirmar con la Consejería): registro de abonados salvo cultivo ≤ 5 ha; plan de abonado salvo
 * explotaciones de ≤ 10 ha o dedicadas solo a pastos y forrajes para el propio ganado.
 */
export function obligaciones(c: Cuaderno): Obligaciones {
  const hectareas = c.parcelas.reduce((s, p) => s + p.hectareas, 0);
  const hectareasCultivo = c.parcelas.filter((p) => p.uso === 'CULTIVO').reduce((s, p) => s + p.hectareas, 0);
  const soloPastosYForraje = c.parcelas.every((p) => p.uso !== 'CULTIVO' || /forraj|maiz|maíz|hierba|ray/i.test(p.cultivo ?? ''));
  const registroObligado = hectareasCultivo > 5 || c.abonados.length > 0;
  return {
    hectareas,
    hectareasCultivo,
    registro: {
      obligado: registroObligado,
      motivo: registroObligado
        ? 'Hay que anotar cada abonado (purín, estiércol o saco) como mucho un mes después de echarlo.'
        : 'Con menos de 5 ha de cultivo y sin abonar, no parece obligatorio. Anotarlo igualmente ayuda.',
    },
    plan: {
      obligado: hectareas > 10 && !soloPastosYForraje,
      motivo:
        hectareas <= 10
          ? 'Con 10 ha o menos, en principio no hace falta plan de abonado.'
          : soloPastosYForraje
            ? 'Al ser prados, pastos y forraje para tu ganado, en principio no hace falta plan de abonado. Confírmalo en tu OCA.'
            : 'Necesitas un plan de abonado anual (revisado por un técnico). La app te prepara el borrador.',
    },
  };
}

/** Avisos de un abonado antes de guardarlo. */
export function avisosAbonado(a: Pick<Abonado, 'producto' | 'metodo' | 'fecha'>, hoy: string): string[] {
  const avisos: string[] = [];
  if (a.producto === 'PURIN' && a.metodo === 'ABANICO') {
    avisos.push('El purín con abanico o plato está restringido: usa tubos colgantes o inyección salvo excepción autorizada.');
  }
  const dias = (Date.parse(hoy) - Date.parse(a.fecha)) / 86400000;
  if (dias > PLAZO_ANOTAR_DIAS) avisos.push(`Se anota con más de ${PLAZO_ANOTAR_DIAS} días de retraso: el plazo es de un mes.`);
  return avisos;
}

/** Cuaderno en CSV (abre en Excel) para la OCA o el técnico. */
export function cuadernoCsv(c: Cuaderno): string {
  const nombre = (ids: string[]) => ids.map((id) => c.parcelas.find((p) => p.id === id)?.nombre ?? id).join(' + ');
  const sigpac = (ids: string[]) => ids.map((id) => c.parcelas.find((p) => p.id === id)?.sigpac ?? '').join(' + ');
  const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const filas = [
    ['PARCELAS'],
    ['Nombre', 'Hectáreas', 'Uso', 'SIGPAC', 'Cultivo'],
    ...c.parcelas.map((p) => [p.nombre, String(p.hectareas).replace('.', ','), NOMBRE_USO[p.uso], p.sigpac ?? '', p.cultivo ?? '']),
    [],
    ['ABONADOS (registro de fertilización)'],
    ['Fecha', 'Parcelas', 'SIGPAC', 'Producto', 'Cantidad', 'Unidad', 'Cantidad real', 'Método', 'kg N orgánico', 'kg N mineral'],
    ...[...c.abonados]
      .sort((a, b) => a.fecha.localeCompare(b.fecha))
      .map((a) => {
        const n = nitrogenoDe(a, c.config);
        return [
          a.fecha,
          nombre(a.parcelas),
          sigpac(a.parcelas),
          a.nombreProducto ?? NOMBRE_PRODUCTO[a.producto],
          String(a.cantidad),
          a.unidad,
          String(Math.round(cantidadReal(a, c.config))),
          NOMBRE_METODO[a.metodo],
          String(Math.round(n.organico)),
          String(Math.round(n.mineral)),
        ];
      }),
    [],
    ['TRATAMIENTOS FITOSANITARIOS'],
    ['Fecha', 'Parcelas', 'Producto', 'Nº registro', 'Dosis', 'Motivo', 'Aplicador (ROPO)'],
    ...c.tratamientos.map((t) => [t.fecha, nombre(t.parcelas), t.producto, t.registro, t.dosis, t.motivo, t.aplicador]),
  ];
  return '﻿' + filas.map((f) => f.map(q).join(';')).join('\r\n');
}
