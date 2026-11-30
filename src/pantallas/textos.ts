import type { NombreIcono } from '../iconos';
import type { TipoRegistro } from '../storage';

export const NOMBRE_TIPO: Record<TipoRegistro, string> = {
  NACIMIENTO: 'Nacimiento',
  COMPRA: 'Compra',
  VENTA: 'Venta',
  MATADERO: 'Matadero',
  DESAPARICION: 'Desaparición',
  SACRIFICIO: 'Sacrificio de urgencia',
};

export const NOMBRE_MODO: Record<string, string> = {
  MERCADO: 'Mercado',
  PARTICULAR: 'Particular',
  ASTURIAS: 'Asturias',
  FUERA: 'Fuera de Asturias',
};

export const ICONO_TIPO: Record<TipoRegistro, NombreIcono> = {
  NACIMIENTO: 'nacimiento',
  COMPRA: 'compra',
  VENTA: 'venta',
  MATADERO: 'matadero',
  DESAPARICION: 'desaparicion',
  SACRIFICIO: 'urgencia',
};

/** Grupo de cada trámite en el Libro de campo y en los menús de inicio. */
export type Grupo = 'ALTAS' | 'BAJAS' | 'MOVIMIENTOS';
export const GRUPO_TIPO: Record<TipoRegistro, Grupo> = {
  NACIMIENTO: 'ALTAS',
  COMPRA: 'ALTAS',
  VENTA: 'MOVIMIENTOS',
  MATADERO: 'BAJAS',
  DESAPARICION: 'BAJAS',
  SACRIFICIO: 'BAJAS',
};
export const NOMBRE_GRUPO: Record<Grupo, string> = { ALTAS: 'Altas', BAJAS: 'Bajas', MOVIMIENTOS: 'Movimientos' };

/** Trámites con plazo de 7 días para comunicarlos (nacimientos y bajas por muerte/desaparición). */
export const CON_PLAZO: TipoRegistro[] = ['NACIMIENTO', 'DESAPARICION', 'SACRIFICIO'];
