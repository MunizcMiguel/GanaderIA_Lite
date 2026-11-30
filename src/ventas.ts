import type { EstadoVenta, Registro } from './storage';
import { hoyIso } from './util';

export interface InfoEstado {
  id: EstadoVenta;
  /** Texto completo del estado. */
  etiqueta: string;
  /** Texto corto (Libro de campo, volver a…). */
  corto: string;
  /** Título del bloque que agrupa las vacas en este estado. */
  bloque: string;
  /** Qué pasa en este estado mientras el ganadero no puede hacer nada (lo hace RemoWeb o la Consejería). */
  espera?: string;
  /** Clases para la etiqueta de color (fondo + texto). */
  pastilla: string;
  /** Clase de fondo para el punto / barra lateral. */
  punto: string;
}

/** Orden del trámite de una venta. Colores: rojo, naranja, verde y verde oscuro (histórico). */
export const ESTADOS_VENTA: InfoEstado[] = [
  {
    id: 'GUIA_TRAMITE',
    corto: 'Guía en espera',
    bloque: 'Guía enviada (no aprobada)',
    etiqueta: 'Guía enviada a RemoWeb (en espera)',
    espera: 'Esperando a que RemoWeb apruebe la guía',
    pastilla: 'bg-estado-rojo text-white',
    punto: 'bg-estado-rojo',
  },
  {
    id: 'GUIA_APROBADA',
    corto: 'Guía aprobada',
    bloque: 'Guía aprobada (se puede mover el animal)',
    etiqueta: 'Guía aprobada en RemoWeb (puede moverse el animal)',
    pastilla: 'bg-estado-naranja text-white',
    punto: 'bg-estado-naranja',
  },
  {
    id: 'ENVIADA',
    corto: 'Animal ya salió',
    bloque: 'Animales enviados',
    etiqueta: 'Animal ya salió de la ganadería',
    espera: 'Esperando a que la Consejería tramite la baja',
    pastilla: 'bg-estado-verde text-white',
    punto: 'bg-estado-verde',
  },
  {
    id: 'BAJA_CONFIRMADA',
    corto: 'Baja tramitada',
    bloque: 'Bajas confirmadas',
    etiqueta: 'Baja tramitada en RemoWeb',
    pastilla: 'bg-marca text-amarillo',
    punto: 'bg-marca',
  },
];

export const infoEstado = (e: EstadoVenta) => ESTADOS_VENTA.find((x) => x.id === e)!;

/** Estado de una venta (las guardadas antes de existir los estados se deducen). */
export function estadoDe(r: Registro): EstadoVenta {
  return r.estadoVenta ?? (r.hechoEnRemoWeb ? 'BAJA_CONFIRMADA' : 'GUIA_TRAMITE');
}

/** Registros que siguen el trámite guía → salida → baja: ventas y bajas a matadero. */
export const conTramite = (r: { tipo: string }) => r.tipo === 'VENTA' || r.tipo === 'MATADERO';

/** Venta archivada: está en «Históricos» y no en los movimientos en curso. */
export const ventaArchivada = (r: Registro) => conTramite(r) && !!r.archivada;

/** Caso cerrado: la Consejería ya tramitó la baja, solo falta archivarlo. */
export const ventaCerrada = (r: Registro) => conTramite(r) && !r.archivada && estadoDe(r) === 'BAJA_CONFIRMADA';

/** Lo único que hace el ganadero en la venta: confirmar la salida (guía aprobada) y archivar (baja tramitada). */
export function accionGanadero(e: EstadoVenta): 'CONFIRMAR_SALIDA' | 'ARCHIVAR' | null {
  if (e === 'GUIA_APROBADA') return 'CONFIRMAR_SALIDA';
  if (e === 'BAJA_CONFIRMADA') return 'ARCHIVAR';
  return null;
}

export const archivarVenta = (r: Registro): Registro => (ventaCerrada(r) ? { ...r, archivada: true } : r);

export function siguienteEstado(e: EstadoVenta): EstadoVenta | null {
  const i = ESTADOS_VENTA.findIndex((x) => x.id === e);
  return ESTADOS_VENTA[i + 1]?.id ?? null;
}

/** Pasa la venta al siguiente estado (el ganadero solo lo hace al confirmar la salida; el resto llega de RemoWeb). */
export function avanzarVenta(r: Registro): Registro {
  const sig = siguienteEstado(estadoDe(r));
  if (!sig) return r;
  return {
    ...r,
    estadoVenta: sig,
    pasos: [...(r.pasos ?? []), { estado: sig, fecha: hoyIso() }],
    hechoEnRemoWeb: sig === 'BAJA_CONFIRMADA',
  };
}

/** Deshace el último paso (por si se tocó sin querer). */
export function retrocederVenta(r: Registro): Registro {
  const i = ESTADOS_VENTA.findIndex((x) => x.id === estadoDe(r));
  if (i <= 0) return r;
  return {
    ...r,
    estadoVenta: ESTADOS_VENTA[i - 1].id,
    pasos: (r.pasos ?? []).slice(0, -1),
    hechoEnRemoWeb: false,
  };
}

const PALABRAS_VACIAS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'casa']);

/**
 * 5 letras que identifican al comprador o al mercado: «Pola de Siero» → POLAS, «Torrelavega» → TORRE,
 * «Casa Pepín» → PEPIN. Si solo hay CEA, sus 5 últimas cifras.
 */
export function siglasDestino(r: Registro): string {
  const nombre = r.datos.Mercado ?? r.datos.Comprador ?? r.datos['Localidad matadero'] ?? r.datos.Matadero ?? '';
  const palabras = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\(.*?\)/g, ' ')
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean);
  const utiles = palabras.filter((p) => !PALABRAS_VACIAS.has(p.toLowerCase()));
  const base = utiles.length ? utiles : palabras;
  if (base.length) {
    let s = base[0].slice(0, 5);
    for (const p of base.slice(1)) {
      if (s.length >= 5) break;
      s += p[0];
    }
    return s.slice(0, 5);
  }
  const cea = r.datos['Explotación destino'] ?? r.datos['CEA mercado'] ?? '';
  return cea ? cea.slice(-5) : '—';
}
