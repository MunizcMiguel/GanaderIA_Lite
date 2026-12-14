import type { Ajustes, Registro } from '../storage';
import type { Contacto } from '../agenda';
import type { Transportista } from '../transportes';
import type { Interpretacion } from '../voz';
import type { AccionesVenta } from './VentasEnMarcha';
import type { GuiaEntrada, SeleccionGuia } from '../entradas';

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
  /** Agenda de transportistas (con sus camiones). */
  transportes?: Transportista[];
  onCambiarTransportistas?: (l: Transportista[]) => void;
  /** Pasar de estado, deshacer, ver o borrar una venta desde la lista de ventas en marcha. */
  accionesVenta?: AccionesVenta;
  /** Compras con guía en origen pendientes de confirmar y su confirmación (una, varias o todas). */
  guiasEntrada?: GuiaEntrada[];
  onConfirmarGuias?: (sel: SeleccionGuia[]) => void;
  onRechazarGuia?: (sel: SeleccionGuia) => void;
}
