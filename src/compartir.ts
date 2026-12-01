import { guardarContacto, normalizarCea, type Contacto } from './agenda';
import { anadirLugar, type MataderoInfo } from './mataderos';
import { nuevoIdTransporte, TIPOS_CAMION, type TipoCamion, type Transportista } from './transportes';

/**
 * Datos que se comparten entre ganaderos (QR o enlace por WhatsApp) para meterlos en la agenda.
 * El QR contiene el mismo enlace, así que también se puede leer con la cámara normal del móvil.
 */
export type TipoFicha = 'GANADERIA' | 'COMPRADOR' | 'MERCADO' | 'MATADERO' | 'TRANSPORTISTA';

export interface Ficha {
  tipo: TipoFicha;
  nombre: string;
  cea?: string;
  localidad?: string;
  provincia?: string;
  lat?: number;
  lon?: number;
  telefono?: string;
  rgseaa?: string;
  sirentra?: string;
  tipoCamion?: TipoCamion;
  camiones?: { matricula: string; bastidor: string; descripcion: string }[];
}

export const NOMBRE_FICHA: Record<TipoFicha, string> = {
  GANADERIA: 'Ganadería',
  COMPRADOR: 'Ganadería compradora',
  MERCADO: 'Mercado',
  MATADERO: 'Matadero',
  TRANSPORTISTA: 'Transportista',
};

const MARCA = 'importar=';
const TIPOS: TipoFicha[] = ['GANADERIA', 'COMPRADOR', 'MERCADO', 'MATADERO', 'TRANSPORTISTA'];

/** Texto → base64 «de URL» (sin +, / ni =), admitiendo tildes. */
function aBase64(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function deBase64(b64: string): string {
  const normal = b64.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(normal + '='.repeat((4 - (normal.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** Quita lo vacío para que el enlace y el QR sean lo más cortos posible. */
function limpia(f: Ficha): Ficha {
  return Object.fromEntries(
    Object.entries(f).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)),
  ) as unknown as Ficha;
}

/** Dirección de la app (la misma página en la que se está, sin # ni parámetros). */
export const direccionApp = () => location.origin + location.pathname;

/** Enlace que, al abrirlo, importa las fichas en la agenda de quien lo abre. */
export function enlaceCompartir(fichas: Ficha[], base = direccionApp()): string {
  return `${base}#${MARCA}${aBase64(JSON.stringify({ v: 1, d: fichas.map(limpia) }))}`;
}

/** Lee las fichas de un enlace (o del texto de un QR). Devuelve [] si no es de GanaderIA. */
export function leerEnlace(texto: string): Ficha[] {
  const i = texto.indexOf(MARCA);
  if (i < 0) return [];
  try {
    const datos = JSON.parse(deBase64(texto.slice(i + MARCA.length).split(/[&\s]/)[0]));
    const lista: unknown[] = Array.isArray(datos?.d) ? datos.d : [];
    return lista.filter(
      (f): f is Ficha =>
        typeof f === 'object' && f !== null && TIPOS.includes((f as Ficha).tipo) && typeof (f as Ficha).nombre === 'string',
    );
  } catch {
    return [];
  }
}

/** Mensaje para WhatsApp con el enlace. */
export function enlaceWhatsApp(fichas: Ficha[]): string {
  const quien = fichas.length === 1 ? `${NOMBRE_FICHA[fichas[0].tipo]}: ${fichas[0].nombre}` : `${fichas.length} contactos`;
  const texto = `${quien}\nTócalo para guardarlo en tu agenda de GanaderIA Lite:\n${enlaceCompartir(fichas)}`;
  return `https://wa.me/?text=${encodeURIComponent(texto)}`;
}

/** Ficha de un lugar (mercado o matadero) de la agenda. */
export const fichaDeLugar = (tipo: 'MERCADO' | 'MATADERO', l: MataderoInfo): Ficha => ({
  tipo,
  nombre: l.nombre,
  cea: l.cea,
  localidad: l.localidad,
  provincia: l.provincia,
  lat: l.lat,
  lon: l.lon,
  rgseaa: l.rgseaa,
});

export const fichaDeContacto = (c: Contacto): Ficha => ({
  tipo: c.tipo === 'MERCADO' ? 'MERCADO' : 'COMPRADOR',
  nombre: c.nombre,
  cea: c.cea,
  localidad: c.localidad,
  provincia: c.provincia,
  lat: c.lat,
  lon: c.lon,
});

export const fichaDeTransportista = (t: Transportista): Ficha => ({
  tipo: 'TRANSPORTISTA',
  nombre: t.nombre,
  sirentra: t.sirentra,
  telefono: t.telefono,
  tipoCamion: t.tipo,
  camiones: t.camiones.map(({ matricula, bastidor, descripcion }) => ({ matricula, bastidor, descripcion })),
});

/** Resultado de importar: las agendas nuevas para guardar. */
export interface Importado {
  agenda: Contacto[];
  transportes: Transportista[];
}

/**
 * Mete las fichas en la agenda: una ganadería o un comprador → compradores; un mercado → mercados (y su CEA);
 * un matadero → mataderos; un transportista → transportistas (si ya existe por SIRENTRA o nombre, se actualiza).
 */
export function importarFichas(fichas: Ficha[], actual: Importado): Importado {
  let agenda = actual.agenda;
  let transportes = actual.transportes;
  const id = () => 'imp-' + nuevoIdTransporte();
  for (const f of fichas) {
    const extras = { localidad: f.localidad, provincia: f.provincia, lat: f.lat, lon: f.lon };
    switch (f.tipo) {
      case 'GANADERIA':
      case 'COMPRADOR':
        agenda = guardarContacto(agenda, { tipo: 'PARTICULAR', nombre: f.nombre, cea: normalizarCea(f.cea ?? ''), ...extras });
        break;
      case 'MERCADO':
        anadirLugar('mercados', { id: id(), nombre: f.nombre, localidad: f.localidad ?? '', provincia: f.provincia ?? '', cea: f.cea, lat: f.lat, lon: f.lon });
        if (f.cea) agenda = guardarContacto(agenda, { tipo: 'MERCADO', nombre: f.nombre, cea: normalizarCea(f.cea) });
        break;
      case 'MATADERO':
        anadirLugar('mataderos', {
          id: id(),
          nombre: f.nombre,
          localidad: f.localidad ?? '',
          provincia: f.provincia ?? '',
          cea: f.cea,
          rgseaa: f.rgseaa,
          lat: f.lat,
          lon: f.lon,
        });
        break;
      case 'TRANSPORTISTA': {
        const mismo = (t: Transportista) => (f.sirentra && t.sirentra === f.sirentra) || t.nombre === f.nombre;
        const previo = transportes.find(mismo);
        const nuevo: Transportista = {
          id: previo?.id ?? nuevoIdTransporte(),
          nombre: f.nombre,
          sirentra: f.sirentra ?? '',
          telefono: f.telefono ?? '',
          tipo: f.tipoCamion && TIPOS_CAMION.includes(f.tipoCamion) ? f.tipoCamion : 'rigido',
          camiones: (f.camiones ?? []).map((c) => ({ id: nuevoIdTransporte(), ...c })),
          usado: new Date().toISOString(),
        };
        transportes = previo ? transportes.map((t) => (t.id === previo.id ? nuevo : t)) : [...transportes, nuevo];
        break;
      }
    }
  }
  return { agenda, transportes };
}
