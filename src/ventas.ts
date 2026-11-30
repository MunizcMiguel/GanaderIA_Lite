import type { EstadoVenta, Registro } from './storage';
import { hoyIso } from './util';

export interface InfoEstado {
  id: EstadoVenta;
  /** Texto completo del estado. */
  etiqueta: string;
  /** Texto del botón que lleva a este estado. */
  accion: string;
  /** Clases para la etiqueta de color (fondo + texto). */
  pastilla: string;
  /** Clase de fondo para el punto / barra lateral. */
  punto: string;
}

/** Orden del trámite de una venta. Colores pedidos: amarillo, verde, azul y verde oscuro. */
export const ESTADOS_VENTA: InfoEstado[] = [
  {
    id: 'GUIA_TRAMITE',
    etiqueta: 'Guía enviada, en trámite',
    accion: 'Guía enviada',
    pastilla: 'bg-amarillo text-tinta',
    punto: 'bg-amarillo',
  },
  {
    id: 'GUIA_APROBADA',
    etiqueta: 'Guía aprobada por el Principado',
    accion: 'Guía aprobada por el Principado',
    pastilla: 'bg-aprobada text-white',
    punto: 'bg-aprobada',
  },
  {
    id: 'ENVIADA',
    etiqueta: 'Vaca enviada, pendiente de confirmar la baja',
    accion: 'Vaca enviada',
    pastilla: 'bg-enviada text-white',
    punto: 'bg-enviada',
  },
  {
    id: 'BAJA_CONFIRMADA',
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
