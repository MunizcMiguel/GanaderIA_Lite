import type { Ajustes, Registro } from '../storage';

export type NuevoRegistro = Omit<Registro, 'id' | 'creado' | 'hechoEnRemoWeb'>;

export interface PropsFlujo {
  ajustes: Ajustes;
  onGuardar: (r: NuevoRegistro) => void;
  onVolver: () => void;
}
