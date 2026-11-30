import { createContext, useContext } from 'react';

/** Animal del censo descargado de RemoWeb (Consulta de censo → Exportar). */
export interface AnimalCenso {
  crotal: string;
  sexo?: string;
  raza?: string;
  nacimiento?: string;
}

export interface Censo {
  actualizado: string; // ISO
  archivo: string;
  animales: AnimalCenso[];
}

const CLAVE = 'ganaderia-lite:censo';

export function cargarCenso(): Censo | null {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? (JSON.parse(crudo) as Censo) : null;
  } catch {
    return null;
  }
}

export function guardarCenso(c: Censo | null) {
  try {
    if (c) localStorage.setItem(CLAVE, JSON.stringify(c));
    else localStorage.removeItem(CLAVE);
  } catch {
    // Sin almacenamiento: el censo solo dura esta sesión.
  }
}

/** Lista de crotales del censo cargado (vacía si no hay censo). */
export const CensoContext = createContext<string[]>([]);
export const useCenso = () => useContext(CensoContext);

/** La celda contiene solo un crotal (ES + 12 cifras, con o sin espacios). Así no se confunde con títulos. */
function limpiarCrotal(v: string): string | null {
  const s = v.replace(/\s/g, '').toUpperCase();
  return /^ES\d{12}$/.test(s) ? s : null;
}
const esCrotal = (c: unknown) => typeof c === 'string' && limpiarCrotal(c) !== null;

function aFechaIso(v: unknown): string | undefined {
  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    // Fecha local (toISOString pasaría a UTC y podría restar un día).
    return `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, '0')}-${String(v.getDate()).padStart(2, '0')}`;
  }
  const s = String(v ?? '').trim();
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return undefined;
}

/**
 * Lee el Excel (o CSV) exportado desde RemoWeb → Consulta de censo → Exportar.
 * Busca la columna de crotal por su contenido (ES + 12 cifras) y, si existen, sexo, raza y nacimiento.
 */
export async function leerArchivoCenso(archivo: File): Promise<AnimalCenso[]> {
  const XLSX = await import('xlsx');
  // En CSV no se interpretan valores: así «12/03/2021» se queda como texto día/mes/año (formato español).
  const esTexto = /\.(csv|txt)$/i.test(archivo.name);
  const libro = XLSX.read(await archivo.arrayBuffer(), { type: 'array', cellDates: true, raw: esTexto });
  const animales = new Map<string, AnimalCenso>();

  for (const nombreHoja of libro.SheetNames) {
    const filas = XLSX.utils.sheet_to_json<unknown[]>(libro.Sheets[nombreHoja], { header: 1, raw: true, defval: '' });
    let cab: { sexo: number; raza: number; nac: number } = { sexo: -1, raza: -1, nac: -1 };

    for (const fila of filas) {
      const celdas = fila.map((c) => (c instanceof Date ? c : String(c ?? '')));
      const textos = celdas.map((c) => (c instanceof Date ? '' : c.toLowerCase()));
      const idxCrotal = celdas.findIndex(esCrotal);

      if (idxCrotal === -1) {
        // Posible fila de cabecera: recordamos dónde están las columnas útiles.
        if (textos.some((t) => /crotal|identificaci/.test(t))) {
          cab = {
            sexo: textos.findIndex((t) => /sexo/.test(t)),
            raza: textos.findIndex((t) => /raza/.test(t)),
            nac: textos.findIndex((t) => /nacim/.test(t)),
          };
        }
        continue;
      }

      const crotal = limpiarCrotal(celdas[idxCrotal] as string);
      if (!crotal || animales.has(crotal)) continue;
      const valor = (i: number) => (i >= 0 && !(celdas[i] instanceof Date) ? String(celdas[i]).trim() || undefined : undefined);
      animales.set(crotal, {
        crotal,
        sexo: valor(cab.sexo),
        raza: valor(cab.raza),
        nacimiento: cab.nac >= 0 ? aFechaIso(fila[cab.nac]) : undefined,
      });
    }
  }
  return [...animales.values()];
}
