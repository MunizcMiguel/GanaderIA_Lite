import type { TipoGanaderia } from './tipoGanaderia';
import { mataderoEjemplo, ventasEjemplo } from './ganaderia';

export type TipoRegistro = 'NACIMIENTO' | 'COMPRA' | 'VENTA' | 'MATADERO' | 'DESAPARICION' | 'SACRIFICIO';

export interface Registro {
  id: string;
  tipo: TipoRegistro;
  /** Subtipo: MERCADO / PARTICULAR / ASTURIAS / FUERA */
  modo?: string;
  fecha: string; // YYYY-MM-DD
  crotales: string[];
  datos: Record<string, string>;
  creado: string; // ISO
  hechoEnRemoWeb: boolean;
  /** Solo ventas: en qué punto está el trámite con el Principado. */
  estadoVenta?: EstadoVenta;
  /** Solo ventas: cuándo se pasó por cada estado. */
  pasos?: { estado: EstadoVenta; fecha: string }[];
  /** Venta cerrada y archivada por el ganadero (pasa a «Históricos»). */
  archivada?: boolean;
}

export type EstadoVenta = 'GUIA_TRAMITE' | 'GUIA_APROBADA' | 'ENVIADA' | 'BAJA_CONFIRMADA';

export interface Ajustes {
  concejo: string;
  /** Primeros dígitos del crotal (ES + 8 cifras) para escribir solo los últimos 4. */
  prefijoCrotal: string;
  ultimaRaza: string;
  /** Teléfono de la Oficina Comarcal Agraria (OCA) para llamar desde «Contactar RemoWeb». */
  telefonoOca?: string;
  /** Datos de la propia ganadería para compartirlos (tarjeta con QR o enlace). */
  nombreGanaderia?: string;
  ceaGanaderia?: string;
  telefonoGanaderia?: string;
  /** Leche, carne o mixta (sin valor: mixta; se pregunta una vez al entrar en «Mi ganadería»). */
  tipoGanaderia?: TipoGanaderia;
}

const CLAVE_REGISTROS = 'ganaderia-lite:registros';
const CLAVE_AJUSTES = 'ganaderia-lite:ajustes';

function leer<T>(clave: string, porDefecto: T): T {
  try {
    const crudo = localStorage.getItem(clave);
    return crudo ? (JSON.parse(crudo) as T) : porDefecto;
  } catch {
    return porDefecto;
  }
}

function escribir(clave: string, valor: unknown) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // Sin almacenamiento disponible: la app sigue funcionando en memoria.
  }
}

/**
 * La primera vez se empieza con ventas y bajas a matadero de ejemplo, 2 en cada estado del trámite.
 * A quien ya usaba la app se le añaden una vez las que le falten.
 */
export const cargarRegistros = (): Registro[] => {
  const ejemplos = () => [...ventasEjemplo(), ...mataderoEjemplo()];
  const registros = leer<Registro[]>(CLAVE_REGISTROS, ejemplos());
  const BANDERA = 'ganaderia-lite:ejemplos-tramite-v3';
  try {
    if (localStorage.getItem(BANDERA)) return registros;
    localStorage.setItem(BANDERA, '1');
  } catch {
    return registros;
  }
  const nuevos = ejemplos().filter((m) => !registros.some((r) => r.id === m.id));
  return [...registros, ...nuevos];
};
export const guardarRegistros = (r: Registro[]) => escribir(CLAVE_REGISTROS, r);

export const cargarAjustes = () =>
  leer<Ajustes>(CLAVE_AJUSTES, { concejo: '', prefijoCrotal: '', ultimaRaza: '' });
export const guardarAjustes = (a: Ajustes) => escribir(CLAVE_AJUSTES, a);
