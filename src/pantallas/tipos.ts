import type { Ajustes, Registro } from '../storage';
import type { Interpretacion } from '../voz';

export type NuevoRegistro = Omit<Registro, 'id' | 'creado' | 'hechoEnRemoWeb'>;

export interface PropsFlujo {
  ajustes: Ajustes;
  onGuardar: (r: NuevoRegistro) => void;
  onVolver: () => void;
  /** Datos entendidos por voz para rellenar el formulario. */
  inicial?: Interpretacion;
}
