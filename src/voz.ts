import { CONCEJOS_ASTURIAS, MERCADOS } from './datos';
import { MATADEROS_BASE } from './mataderos';
import type { TipoRegistro } from './storage';
import { hoyIso } from './util';

/**
 * Intérprete de frases dictadas en la cuadra.
 * Todo se resuelve en el propio dispositivo, con reglas sencillas (sin enviar la voz a ningún servidor
 * aparte del reconocimiento del navegador).
 *
 * Ejemplos:
 *  - "Ha parido la 4521 una ternera frisona, crotal 0892"
 *  - "Vendo la 3901 y la 3902 mañana en Pola de Siero"
 *  - "Mando la 4521 al matadero de Noreña el lunes"
 *  - "Desapareció la 7788 en el puerto de Somiedo, sin denuncia"
 */
export type Comando = 'SINCRONIZAR' | 'AJUSTES';

export interface Interpretacion {
  texto: string;
  tipo: TipoRegistro | null;
  comando?: Comando;
  modo?: 'MERCADO' | 'PARTICULAR' | 'ASTURIAS' | 'FUERA';
  sexo?: 'HEMBRA' | 'MACHO';
  /** Cifras de crotal tal como se dijeron (se completan luego con el prefijo o el censo). */
  crotales: string[];
  madre?: string;
  /** «Ha tenido gemelos / mellizos». */
  gemelos?: boolean;
  raza?: string;
  fecha?: string;
  mercado?: string;
  matadero?: string;
  destino?: string;
  concejo?: string;
  lugarTipo?: 'En la explotación' | 'En el pasto / monte';
  lugarTexto?: string;
  denuncia?: 'SI' | 'NO';
  numDenuncia?: string;
  /** Transporte dictado («con Transportes Ramón») y matrícula («matrícula 1234 ABC»). */
  transporte?: string;
  matricula?: string;
}

export function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[.,;:¡!¿?"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CIFRAS: Record<string, string> = {
  cero: '0', uno: '1', una: '1', dos: '2', tres: '3', cuatro: '4',
  cinco: '5', seis: '6', siete: '7', ocho: '8', nueve: '9',
};

/** "cero ocho nueve dos" → "0892" (solo si se dicen cifras sueltas seguidas). Une "45 21" → "4521". */
function prepararNumeros(t: string): string {
  const palabras = t.split(' ');
  const salida: string[] = [];
  for (let i = 0; i < palabras.length; i++) {
    let j = i;
    let grupo = '';
    while (j < palabras.length && CIFRAS[palabras[j]] !== undefined) {
      grupo += CIFRAS[palabras[j]];
      j++;
    }
    if (j - i >= 2) {
      salida.push(grupo);
      i = j - 1;
    } else {
      salida.push(palabras[i]);
    }
  }
  return salida
    .join(' ')
    .replace(/\bes ?(?=\d)/g, '') // "ES 03..." → "03..."
    .replace(/(\d)[\s-]+(?=\d)/g, '$1');
}

const hay = (t: string, re: RegExp) => re.test(t);

function detectarTipo(t: string): TipoRegistro | null {
  if (hay(t, /desaparec|perdid|extravi|no aparece|no la encuentro|robad|me falta/)) return 'DESAPARICION';
  if (hay(t, /urgencia|sacrificio urgente|accidentad|se ha roto|fractura/)) return 'SACRIFICIO';
  if (hay(t, /matadero|sacrifici|a matar|carnicer/)) return 'MATADERO';
  if (hay(t, /vend|venta/)) return 'VENTA';
  if (hay(t, /\bcompr(e|o|amos|ado|ada|aron)\b|ha llegado|han llegado|entrada de|alta por compra/)) return 'COMPRA';
  if (hay(t, /mercado|feria|subasta|comprador/)) return 'VENTA';
  if (hay(t, /pari|nacio|naci|parto|nacimiento|ternero|ternera|becerr|xat|cria\b/)) return 'NACIMIENTO';
  return null;
}

function detectarFecha(t: string): string | undefined {
  if (hay(t, /\b(anteayer|antes de ayer|antier)\b/)) return hoyIso(-2);
  if (hay(t, /\bayer\b/)) return hoyIso(-1);
  if (hay(t, /\bpasado manana\b/)) return hoyIso(2);
  if (hay(t, /\bmanana\b/)) return hoyIso(1);
  if (hay(t, /\b(hoy|esta manana|esta noche|ahora)\b/)) return hoyIso(0);
  return undefined;
}

function detectarRaza(t: string): string | undefined {
  if (hay(t, /frison|holstein/)) return 'Frisona';
  if (hay(t, /montana|casin/)) return 'Asturiana de la Montaña';
  if (hay(t, /valles|asturiana/)) return 'Asturiana de los Valles';
  if (hay(t, /cruce|cruzad|mestiz/)) return 'Cruce';
  if (hay(t, /\bpard[ao]\b/)) return 'Parda';
  if (hay(t, /limus/)) return 'Limusina';
  return undefined;
}

function detectarSexo(t: string): 'HEMBRA' | 'MACHO' | undefined {
  if (hay(t, /\b(hembra|ternera|becerra|novilla|xata|nena)\b/)) return 'HEMBRA';
  if (hay(t, /\b(macho|ternero|becerro|novillo|xatu|toro|neno)\b/)) return 'MACHO';
  return undefined;
}

function detectarConcejo(t: string): string | undefined {
  const ordenados = [...CONCEJOS_ASTURIAS].sort((a, b) => b.length - a.length);
  return ordenados.find((c) => new RegExp(`\\b${normalizar(c)}\\b`).test(t));
}

/** Nombre del sitio dicho ("puerto de Somiedo", "braña de la Mesa"), con las tildes originales. */
function detectarLugarTexto(original: string): string | undefined {
  const m = original.match(
    /\b(braña|brana|puerto|monte|majada|sierra|pico|collado|vega|prado|finca)\s+(de\s+la\s+|de\s+los\s+|de\s+las\s+|del\s+|de\s+)?[\p{L}]+/iu,
  );
  if (!m) return undefined;
  const s = m[0].trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function interpretar(textoOriginal: string): Interpretacion {
  // La matrícula (1234 ABC) se aparta antes para que sus cifras no se tomen por un crotal.
  const mat =
    textoOriginal.match(/matr[ií]cula\s*(\d{4})\s?([a-z]{3})\b/i) ?? textoOriginal.match(/\b(\d{4})\s?([A-Z]{3})\b/);
  const t = prepararNumeros(normalizar(mat ? textoOriginal.replace(mat[0], ' ') : textoOriginal));
  const r: Interpretacion = { texto: textoOriginal.trim(), tipo: detectarTipo(t), crotales: [] };

  if (!r.tipo) {
    if (hay(t, /sincroniz|remoweb|agroficina/)) r.comando = 'SINCRONIZAR';
    else if (hay(t, /ajuste|configura/)) r.comando = 'AJUSTES';
  }

  r.fecha = detectarFecha(t);
  if (mat) r.matricula = (mat[1] + mat[2]).toUpperCase();
  if (r.tipo === 'MATADERO' || r.tipo === 'VENTA') {
    const tr = textoOriginal.match(/\bcon\s+(?:el\s+|la\s+)?(transportes?\s+[^,.]+?|[A-ZÁÉÍÓÚÑ][^,.]*?)(?=\s*(?:,|\.|\s+y\s|\s+en\s+el\s+cami|\s+matr[ií]cula|$))/);
    if (tr) r.transporte = tr[1].trim().replace(/^./, (x) => x.toUpperCase());
  }

  // Clasificar cada número según las palabras que lo preceden.
  const sinAsignar: string[] = [];
  for (const m of t.matchAll(/\d+/g)) {
    const num = m[0];
    const antes = t.slice(Math.max(0, (m.index ?? 0) - 30), m.index).trim();
    if (/denuncia( numero| n| num)?$/.test(antes) || /(numero|n) de denuncia$/.test(antes)) {
      r.numDenuncia = num;
    } else if (/(explotacion|ganaderia|rega|codigo)( de destino)?$/.test(antes) || (num.length === 12 && num.startsWith('33'))) {
      r.destino = 'ES' + num;
    } else if (r.tipo === 'NACIMIENTO' && /(madre|vaca|pario|parido|pare|de la|hija de|hijo de)( la| el| numero)?$/.test(antes)) {
      r.madre = num;
    } else if (/(crotal|ternero|ternera|cria|becerro|becerra|numero)( el| la| numero)?$/.test(antes)) {
      r.crotales.push(num);
    } else {
      sinAsignar.push(num);
    }
  }
  if (r.tipo === 'NACIMIENTO' && !r.madre && r.crotales.length + sinAsignar.length >= 2 && sinAsignar.length > 0) {
    r.madre = sinAsignar.shift();
  }
  r.crotales.push(...sinAsignar);
  if (r.tipo === 'NACIMIENTO' && !r.madre && r.crotales.length === 1 && /\b(pario|parido|pare)\b/.test(t)) {
    // "Ha parido la 4521": el número dicho es el de la madre.
    r.madre = r.crotales.pop();
  }

  switch (r.tipo) {
    case 'NACIMIENTO':
      if (hay(t, /gemel|melliz/)) r.gemelos = true;
      r.sexo = detectarSexo(t);
      r.raza = detectarRaza(t);
      break;
    case 'VENTA': {
      const m = MERCADOS.find((x) => x.claves.some((c) => new RegExp(`\\b${c}\\b`).test(t)));
      if (m) r.mercado = m.nombre;
      if (r.mercado || hay(t, /mercado|feria|subasta/)) {
        r.modo = 'MERCADO';
      } else if (r.destino || hay(t, /particular|vecino|ganadero|ganaderia|explotacion|a casa de/)) {
        r.modo = 'PARTICULAR';
      }
      break;
    }
    case 'MATADERO':
      if (hay(t, /fuera|otra comunidad|leon|galicia|lugo|cantabria|castilla|pais vasco|madrid|burgos|zamora/)) {
        r.modo = 'FUERA';
      } else {
        // Un matadero de Asturias nombrado por su localidad o su nombre («al matadero de Tineo»).
        const asturianos = MATADEROS_BASE.filter((x) => x.provincia === 'Asturias');
        const nombrado = (x: (typeof asturianos)[number]) =>
          [x.localidad, x.nombre].some((n) => normalizar(n).length >= 4 && new RegExp(`\\b${normalizar(n)}\\b`).test(t));
        const m = asturianos.find(nombrado) ?? (hay(t, /central/) ? asturianos.find((x) => normalizar(x.localidad) === 'norena') : undefined);
        if (m || hay(t, /asturias|aqui/)) r.modo = 'ASTURIAS';
        if (m) r.matadero = m.nombre;
      }
      break;
    case 'DESAPARICION': {
      r.concejo = detectarConcejo(t);
      if (hay(t, /pasto|monte|puerto|brana|sierra|majada|pico|collado/)) r.lugarTipo = 'En el pasto / monte';
      else if (hay(t, /cuadra|explotacion|establo|casa|finca|prado|cuadra/)) r.lugarTipo = 'En la explotación';
      r.lugarTexto = detectarLugarTexto(textoOriginal);
      if (hay(t, /sin denuncia|no (he )?(puesto|presentado|hecho) (la )?denuncia|no hay denuncia|no denuncie|ninguna denuncia/)) {
        r.denuncia = 'NO';
      } else if (hay(t, /denuncia/)) {
        r.denuncia = 'SI';
      }
      break;
    }
  }
  return r;
}

/** Lista legible de lo entendido, para que el ganadero lo confirme. */
export function resumenInterpretacion(r: Interpretacion): { etiqueta: string; valor: string }[] {
  const filas: { etiqueta: string; valor: string }[] = [];
  const add = (etiqueta: string, valor?: string) => valor && filas.push({ etiqueta, valor });
  const modos = { MERCADO: 'Mercado', PARTICULAR: 'Particular', ASTURIAS: 'Asturias', FUERA: 'Fuera de Asturias' };
  add('Tipo', r.modo ? modos[r.modo] : undefined);
  add('Sexo', r.sexo === 'HEMBRA' ? 'Hembra' : r.sexo === 'MACHO' ? 'Macho' : undefined);
  add(r.crotales.length > 1 ? 'Crotales' : 'Crotal', r.crotales.join(', '));
  add('Madre', r.madre);
  add('Raza', r.raza);
  add('Mercado', r.mercado);
  add('Matadero', r.matadero);
  add('Destino', r.destino);
  add('Concejo', r.concejo);
  add('Lugar', [r.lugarTipo, r.lugarTexto].filter(Boolean).join(' · '));
  add('Denuncia', r.denuncia === 'SI' ? `Sí${r.numDenuncia ? ' (nº ' + r.numDenuncia + ')' : ''}` : r.denuncia === 'NO' ? 'No' : undefined);
  add('Transporte', r.transporte);
  add('Matrícula', r.matricula);
  add('Fecha', r.fecha);
  return filas;
}
