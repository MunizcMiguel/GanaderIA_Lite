import { MERCADOS } from './datos';
import { MATADEROS_ESPANA } from './mataderosEspana';

/**
 * Mataderos: los del registro oficial, los que añade el ganadero (con logo opcional),
 * cuántas veces se ha usado cada uno y la ubicación de la ganadería para ordenarlos por cercanía.
 */

export interface MataderoInfo {
  id: string;
  nombre: string;
  localidad: string;
  provincia: string;
  lat?: number;
  lon?: number;
  cea?: string;
  /** Logo como imagen (data URL), solo en los añadidos por el ganadero. */
  logo?: string;
  propio?: boolean;
  /** Nº de autorización sanitaria (RGSEAA) del registro de la AESAN. */
  rgseaa?: string;
  /** Especies que sacrifica (B bovino, P porcino, O ovino, C caprino, S solípedos…). */
  especies?: string;
  /** La ubicación es la de la provincia, no la del municipio. */
  ubicacionAproximada?: boolean;
  /** Aviso (por ejemplo, un mercado que puede no tener actividad). */
  nota?: string;
}

export interface Ubicacion {
  lat: number;
  lon: number;
}

/**
 * Mataderos autorizados para bovino en toda España (registro oficial de la AESAN), con la ubicación
 * aproximada de su municipio. Ver `mataderosEspana.ts`.
 */
export const MATADEROS_BASE: MataderoInfo[] = MATADEROS_ESPANA;

const CLAVE_PROPIOS = 'ganaderia-lite:mataderos';
const CLAVE_USOS = 'ganaderia-lite:mataderos-usos';
const CLAVE_UBICACION = 'ganaderia-lite:ubicacion';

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
    // Sin almacenamiento.
  }
}

export const cargarMataderosPropios = () => leer<MataderoInfo[]>(CLAVE_PROPIOS, []);
export const guardarMataderosPropios = (l: MataderoInfo[]) => escribir(CLAVE_PROPIOS, l);
export const cargarUsos = () => leer<Record<string, number>>(CLAVE_USOS, {});
export const cargarUbicacion = () => leer<Ubicacion | null>(CLAVE_UBICACION, null);
export const guardarUbicacion = (u: Ubicacion | null) => escribir(CLAVE_UBICACION, u);

/** Se llama al guardar una salida a matadero: así los más usados suben arriba. */
export function registrarUsoMatadero(nombre: string) {
  registrarUso('mataderos', nombre);
}

/** Usos de otras agendas con el mismo orden (mercados, compradores). */
export const cargarUsosDe = (agenda: 'mataderos' | 'mercados' | 'compradores') =>
  leer<Record<string, number>>(agenda === 'mataderos' ? CLAVE_USOS : `ganaderia-lite:${agenda}-usos`, {});

export function registrarUso(agenda: 'mataderos' | 'mercados' | 'compradores', nombre: string) {
  if (!nombre) return;
  const usos = cargarUsosDe(agenda);
  usos[nombre] = (usos[nombre] ?? 0) + 1;
  escribir(agenda === 'mataderos' ? CLAVE_USOS : `ganaderia-lite:${agenda}-usos`, usos);
}

/** Mercados añadidos por el ganadero (con + Añadir). */
export const cargarMercadosPropios = () => leer<MataderoInfo[]>('ganaderia-lite:mercados-propios', []);
export const guardarMercadosPropios = (l: MataderoInfo[]) => escribir('ganaderia-lite:mercados-propios', l);

/** Mercados de ganado de la lista (con su ubicación) en el formato común de lugares. */
export const MERCADOS_LUGAR: MataderoInfo[] = MERCADOS.map((m, i) => ({
  id: `mercado-${i}`,
  nombre: m.nombre,
  localidad: m.localidad,
  provincia: m.provincia,
  lat: m.lat,
  lon: m.lon,
  ...(m.nota ? { nota: m.nota } : {}),
}));

export type AgendaLugares = 'mataderos' | 'mercados';

/** Cambios del ganadero sobre los lugares de las listas oficiales: datos corregidos y lugares quitados. */
interface CambiosLugares {
  editados: Record<string, MataderoInfo>;
  ocultos: string[];
}
const claveCambios = (a: AgendaLugares) => `ganaderia-lite:${a}-cambios`;
const cargarCambios = (a: AgendaLugares) => leer<CambiosLugares>(claveCambios(a), { editados: {}, ocultos: [] });
const propiosDe = (a: AgendaLugares) => (a === 'mataderos' ? cargarMataderosPropios() : cargarMercadosPropios());
const guardarPropiosDe = (a: AgendaLugares, l: MataderoInfo[]) =>
  a === 'mataderos' ? guardarMataderosPropios(l) : guardarMercadosPropios(l);

/** Lista completa de una agenda: la oficial (con los cambios del ganadero) y la añadida por él. */
export function listaLugares(a: AgendaLugares): MataderoInfo[] {
  const c = cargarCambios(a);
  const base = a === 'mataderos' ? MATADEROS_BASE : MERCADOS_LUGAR;
  return [...base, ...propiosDe(a)].filter((l) => !c.ocultos.includes(l.id)).map((l) => c.editados[l.id] ?? l);
}
export const listaMataderos = () => listaLugares('mataderos');
export const listaMercados = () => listaLugares('mercados');

/** Añade un lugar nuevo (o lo sustituye si ya existe uno igual por nombre y localidad). */
export function anadirLugar(a: AgendaLugares, l: MataderoInfo) {
  const propios = propiosDe(a).filter((p) => !(p.nombre === l.nombre && p.localidad === l.localidad));
  guardarPropiosDe(a, [...propios, l]);
}

/** Corrige los datos de cualquier lugar de la agenda (oficial o añadido). */
export function editarLugar(a: AgendaLugares, l: MataderoInfo) {
  const propios = propiosDe(a);
  if (propios.some((p) => p.id === l.id)) {
    guardarPropiosDe(a, propios.map((p) => (p.id === l.id ? l : p)));
    return;
  }
  const c = cargarCambios(a);
  escribir(claveCambios(a), { ...c, editados: { ...c.editados, [l.id]: l } });
}

/** Quita un lugar de la agenda (los oficiales se ocultan; los añadidos se borran). */
export function borrarLugar(a: AgendaLugares, id: string) {
  const propios = propiosDe(a);
  if (propios.some((p) => p.id === id)) {
    guardarPropiosDe(a, propios.filter((p) => p.id !== id));
    return;
  }
  const c = cargarCambios(a);
  escribir(claveCambios(a), { ...c, ocultos: [...new Set([...c.ocultos, id])] });
}

/** Distancia en línea recta (km). */
export function distanciaKm(a: Ubicacion, b: Ubicacion): number {
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export const distanciaA = (m: MataderoInfo, u: Ubicacion | null) =>
  u && m.lat !== undefined && m.lon !== undefined ? distanciaKm(u, { lat: m.lat, lon: m.lon }) : undefined;

/**
 * Orden de la matriz: primero los más usados; luego los más cercanos a la ganadería;
 * los que no tienen ubicación, al final y por nombre.
 */
export function ordenarMataderos(lista: MataderoInfo[], ubicacion: Ubicacion | null, usos: Record<string, number>): MataderoInfo[] {
  return [...lista].sort((a, b) => {
    const ua = usos[a.nombre] ?? 0;
    const ub = usos[b.nombre] ?? 0;
    if (ua !== ub) return ub - ua;
    const da = distanciaA(a, ubicacion) ?? Infinity;
    const db = distanciaA(b, ubicacion) ?? Infinity;
    if (da !== db) return da - db;
    return a.nombre.localeCompare(b.nombre, 'es');
  });
}

/** Reduce una imagen (logo) a un cuadrado pequeño para guardarla en el móvil. */
export function logoReducido(archivo: File, lado = 128): Promise<string> {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onerror = () => rechazar(new Error('No se pudo leer la imagen'));
    lector.onload = () => {
      const img = new Image();
      img.onerror = () => rechazar(new Error('Imagen no válida'));
      img.onload = () => {
        const lienzo = document.createElement('canvas');
        lienzo.width = lado;
        lienzo.height = lado;
        const ctx = lienzo.getContext('2d');
        if (!ctx) return rechazar(new Error('Sin lienzo'));
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, lado, lado);
        const escala = Math.min(lado / img.width, lado / img.height);
        const w = img.width * escala;
        const h = img.height * escala;
        ctx.drawImage(img, (lado - w) / 2, (lado - h) / 2, w, h);
        resolver(lienzo.toDataURL('image/png'));
      };
      img.src = String(lector.result);
    };
    lector.readAsDataURL(archivo);
  });
}

/** Pide al móvil la ubicación actual (para ordenar por cercanía). */
export function pedirUbicacion(): Promise<Ubicacion> {
  return new Promise((resolver, rechazar) => {
    if (!('geolocation' in navigator)) return rechazar(new Error('Este navegador no da la ubicación.'));
    navigator.geolocation.getCurrentPosition(
      (p) => resolver({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => rechazar(new Error('No se pudo obtener la ubicación (revisa el permiso).')),
      { enableHighAccuracy: false, timeout: 15000 },
    );
  });
}
