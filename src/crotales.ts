import { hoyIso } from './util';

/** Gestión de crotales: pedidos de crotales nuevos, crotales perdidos (duplicados) y lotes recibidos. */

export type Proveedor = 'AZASA' | 'DATAMARS';
export const PROVEEDORES: Proveedor[] = ['AZASA', 'DATAMARS'];

export interface Pedido {
  id: string;
  fecha: string;
  cantidad: number;
  proveedor: Proveedor;
  estado: 'PEDIDO' | 'RECIBIDO';
  fechaRecibido?: string;
}

export type Oreja = 'IZQUIERDA' | 'DERECHA' | 'LAS DOS';

export interface Perdido {
  id: string;
  crotal: string;
  oreja: Oreja;
  fecha: string;
  /** PENDIENTE: falta pedir el duplicado · PEDIDO: duplicado pedido · REPUESTO: ya puesto. */
  estado: 'PENDIENTE' | 'PEDIDO' | 'REPUESTO';
}

export interface Lote {
  id: string;
  fecha: string;
  desde: string;
  hasta: string;
  cantidad: number;
}

export interface GestionCrotales {
  pedidos: Pedido[];
  perdidos: Perdido[];
  lotes: Lote[];
}

const CLAVE = 'ganaderia-lite:gestion-crotales';

/** Ejemplo inicial: el lote de 30 crotales libres ya recibido y un crotal perdido pendiente. */
export const gestionEjemplo = (): GestionCrotales => ({
  pedidos: [{ id: 'ej-pedido', fecha: '2026-10-15', cantidad: 30, proveedor: 'AZASA', estado: 'RECIBIDO', fechaRecibido: '2026-10-28' }],
  perdidos: [],
  lotes: [{ id: 'ej-lote', fecha: '2026-10-28', desde: 'ES030041205401', hasta: 'ES030041205430', cantidad: 30 }],
});

export function cargarGestion(): GestionCrotales {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? (JSON.parse(crudo) as GestionCrotales) : gestionEjemplo();
  } catch {
    return gestionEjemplo();
  }
}

export function guardarGestion(g: GestionCrotales) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(g));
  } catch {
    // Sin almacenamiento.
  }
}

export const nuevoIdCrotal = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/**
 * Crotales correlativos a partir del primero: ES030041205501 + 3 → …5501, …5502, …5503.
 * Se incrementan las cifras finales manteniendo el resto del código.
 */
export function rangoCrotales(desde: string, cantidad: number): string[] {
  const cifras = desde.replace(/\D/g, '');
  if (cifras.length !== 12 || cantidad < 1) return [];
  const base = BigInt(cifras);
  return Array.from({ length: Math.min(cantidad, 500) }, (_, i) => 'ES' + (base + BigInt(i)).toString().padStart(12, '0'));
}

export function registrarLote(g: GestionCrotales, crotales: string[]): GestionCrotales {
  if (!crotales.length) return g;
  return {
    ...g,
    lotes: [
      { id: nuevoIdCrotal(), fecha: hoyIso(), desde: crotales[0], hasta: crotales[crotales.length - 1], cantidad: crotales.length },
      ...g.lotes,
    ],
  };
}

export const ESTADO_PERDIDO: Record<Perdido['estado'], string> = {
  PENDIENTE: 'Falta pedir el duplicado',
  PEDIDO: 'Duplicado pedido',
  REPUESTO: 'Crotal repuesto',
};
