import type { NombreIcono } from '../iconos';
import type { TipoRegistro } from '../storage';

export const NOMBRE_TIPO: Record<TipoRegistro, string> = {
  NACIMIENTO: 'Nacimiento',
  VENTA: 'Venta',
  MATADERO: 'Matadero',
  DESAPARICION: 'Desaparición',
};

export const NOMBRE_MODO: Record<string, string> = {
  MERCADO: 'Mercado',
  PARTICULAR: 'Particular',
  ASTURIAS: 'Asturias',
  FUERA: 'Fuera de Asturias',
};

export const ICONO_TIPO: Record<TipoRegistro, NombreIcono> = {
  NACIMIENTO: 'nacimiento',
  VENTA: 'venta',
  MATADERO: 'matadero',
  DESAPARICION: 'desaparicion',
};
