import type { Ajustes, Registro } from '../storage';
import type { Contacto } from '../agenda';
import type { DatosTransporte, Transporte } from '../transportes';
import type { Interpretacion } from '../voz';
import type { AccionesVenta } from './VentasEnMarcha';

export type NuevoRegistro = Omit<Registro, 'id' | 'creado' | 'hechoEnRemoWeb'>;

export interface PropsFlujo {
  ajustes: Ajustes;
  onGuardar: (r: NuevoRegistro) => void;
  onVolver: () => void;
  /** Datos entendidos por voz para rellenar el formulario. */
  inicial?: Interpretacion;
  /** Todos los registros (para mostrar las ventas en marcha). */
  registros?: Registro[];
  onVerRegistro?: (id: string) => void;
  /** Compradores y mercados guardados. */
  agenda?: Contacto[];
  onGuardarContacto?: (c: Omit<Contacto, 'id' | 'usado'>) => void;
  /** Transportes guardados (agenda aparte). */
  transportes?: Transporte[];
  onGuardarTransporte?: (t: DatosTransporte) => void;
  /** Pasar de estado, deshacer, ver o borrar una venta desde la lista de ventas en marcha. */
  accionesVenta?: AccionesVenta;
}
