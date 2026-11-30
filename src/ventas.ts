import type { EstadoVenta, Registro } from './storage';
import { hoyIso } from './util';

export interface InfoEstado {
  id: EstadoVenta;
  /** Texto completo del estado. */
  etiqueta: string;
  /** Texto corto para la leyenda de colores. */
  corto: string;
  /** Texto del botón que lleva a este estado. */
  accion: string;
  /** Clases para la etiqueta de color (fondo + texto). */
  pastilla: string;
  /** Clase de fondo para el punto / barra lateral. */
  punto: string;
}

/** Orden del trámite de una venta. Colores: rojo, naranja, verde y verde oscuro (histórico). */
export const ESTADOS_VENTA: InfoEstado[] = [
  {
    id: 'GUIA_TRAMITE',
    corto: 'Guía enviada',
    etiqueta: 'Guía enviada (no aprobada por el Principado)',
    accion: 'Guía enviada',
    pastilla: 'bg-estado-rojo text-white',
    punto: 'bg-estado-rojo',
  },
  {
    id: 'GUIA_APROBADA',
    corto: 'Guía aprobada',
    etiqueta: 'Guía aprobada por el Principado (la vaca se puede enviar)',
    accion: 'Guía aprobada por el Principado',
    pastilla: 'bg-estado-naranja text-white',
    punto: 'bg-estado-naranja',
  },
  {
    id: 'ENVIADA',
    corto: 'Vaca enviada',
    etiqueta: 'Vaca enviada (confirmado por el ganadero)',
    accion: 'Confirmo que la vaca se ha enviado',
    pastilla: 'bg-estado-verde text-white',
    punto: 'bg-estado-verde',
  },
  {
    id: 'BAJA_CONFIRMADA',
    corto: 'Baja confirmada (histórico)',
    etiqueta: 'Baja confirmada por el Principado',
    accion: 'Baja confirmada por el Principado',
    pastilla: 'bg-marca text-amarillo',
    punto: 'bg-marca',
  },
];

export const infoEstado = (e: EstadoVenta) => ESTADOS_VENTA.find((x) => x.id === e)!;

/** Estado de una venta (las guardadas antes de existir los estados se deducen). */
export function estadoDe(r: Registro): EstadoVenta {
  return r.estadoVenta ?? (r.hechoEnRemoWeb ? 'BAJA_CONFIRMADA' : 'GUIA_TRAMITE');
}

export const ventaTerminada = (r: Registro) => r.tipo === 'VENTA' && estadoDe(r) === 'BAJA_CONFIRMADA';

export function siguienteEstado(e: EstadoVenta): EstadoVenta | null {
  const i = ESTADOS_VENTA.findIndex((x) => x.id === e);
  return ESTADOS_VENTA[i + 1]?.id ?? null;
}

/** Pasa la venta al siguiente estado. Al confirmar la baja, queda como terminada (va al histórico). */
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
