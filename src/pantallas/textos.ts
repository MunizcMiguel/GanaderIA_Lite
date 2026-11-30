import type { TipoRegistro } from '../storage';
import type { Color } from '../ui';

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

export const COLOR_TIPO: Record<TipoRegistro, Color> = {
  NACIMIENTO: 'verde',
  VENTA: 'azul',
  MATADERO: 'rojo',
  DESAPARICION: 'ambar',
};

export const ICONO_TIPO: Record<TipoRegistro, string> = {
  NACIMIENTO: '🐮',
  VENTA: '🤝',
  MATADERO: '🚚',
  DESAPARICION: '🔍',
};
