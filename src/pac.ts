/**
 * PAC y ayudas: prepara la Solicitud Única con lo que la app ya sabe (censo, nacimientos y parcelas del cuaderno).
 * Todo es ORIENTATIVO: los requisitos están simplificados para la demo y la solicitud la presenta la entidad
 * colaboradora (o la oficina comarcal), no la app.
 */
import type { TipoGanaderia } from './tipoGanaderia';
import type { AnimalCenso } from './censo';
import type { Parcela } from './cuaderno';
import type { Registro } from './storage';
import { hoyIso } from './util';

// ---------------- Campaña y calendario ----------------

/** Campaña vigente: la del año en curso; desde diciembre (tras el pago del saldo), la del año siguiente. */
export function campanaVigente(hoy = hoyIso()): number {
  const anio = Number(hoy.slice(0, 4));
  return hoy.slice(5) >= '12-01' ? anio + 1 : anio;
}

export const plazoSolicitud = (campana: number) => ({ inicio: `${campana}-02-01`, fin: `${campana}-04-30` });

const diasEntre = (a: string, b: string) => Math.round((new Date(`${b}T12:00:00`).getTime() - new Date(`${a}T12:00:00`).getTime()) / 86400000);

/** Para la tarjeta del inicio: se ve desde 60 días antes de abrirse el plazo hasta que se cierra. */
export function avisoPlazo(hoy = hoyIso()): { abierto: boolean; dias: number; campana: number } | null {
  const campana = campanaVigente(hoy);
  const { inicio, fin } = plazoSolicitud(campana);
  if (hoy >= inicio && hoy <= fin) return { abierto: true, dias: diasEntre(hoy, fin), campana };
  const faltan = diasEntre(hoy, inicio);
  if (faltan > 0 && faltan <= 60) return { abierto: false, dias: faltan, campana };
  return null;
}

export interface Hito {
  fecha: string;
  texto: string;
}

export function calendarioPac(campana: number): Hito[] {
  return [
    { fecha: `${campana}-02-01`, texto: 'Se abre el plazo de la Solicitud Única' },
    { fecha: `${campana}-04-30`, texto: 'Último día para presentar la solicitud' },
    { fecha: `${campana}-05-31`, texto: 'Último día para modificar la solicitud' },
    { fecha: `${campana}-09-30`, texto: 'Fin de los avisos de monitorización por satélite' },
    { fecha: `${campana}-10-16`, texto: 'Pago del anticipo' },
    { fecha: `${campana}-12-01`, texto: 'Pago del saldo' },
  ];
}

// ---------------- Lo que la app ya sabe ----------------

const LECHERA = /frison|holstein|pard|jersey/i;
const AUTOCTONA = /asturiana/i;

const mesesDesde = (fecha: string | undefined, hoy: string) => (fecha ? diasEntre(fecha, hoy) / 30.44 : NaN);

/** Unidades de ganado mayor (UGM): vacuno de más de 2 años = 1; de 6 meses a 2 años = 0,6; menores de 6 meses = 0,4. */
export function ugm(a: AnimalCenso, hoy = hoyIso()): number {
  const m = mesesDesde(a.nacimiento, hoy);
  if (Number.isNaN(m)) return 1;
  return m >= 24 ? 1 : m >= 6 ? 0.6 : 0.4;
}

export interface DatosPac {
  activos: number;
  ugm: number;
  /** Hembras de aptitud cárnica de 2 años o más: posibles nodrizas. */
  nodrizasPosibles: AnimalCenso[];
  /** De ellas, las que constan con un parto en los últimos 20 meses. */
  nodrizasConParto: AnimalCenso[];
  autoctonas: number;
  /** Hembras de raza de leche de 2 años o más. */
  lecheras: number;
  haTotal: number;
  /** Pastos comunales asignados (no están en el cuaderno). */
  comunales: number;
  /** Prados y pastos (superficie que pasta el ganado). */
  haForrajera: number;
  carga: number;
  parcelas: Parcela[];
}

export function datosPac(animales: AnimalCenso[], parcelas: Parcela[], registros: Registro[], hoy = hoyIso(), comunales = 0): DatosPac {
  const activos = animales.filter((a) => a.estado !== 'BAJA');
  const ref = new Date(`${hoy}T12:00:00`);
  ref.setDate(ref.getDate() - Math.round(20 * 30.44));
  const desde = ref.toISOString().slice(0, 10);
  // Madres con parto reciente: por los nacimientos registrados y por las madres que figuran en el censo.
  const madres = new Set<string>();
  for (const r of registros) if (r.tipo === 'NACIMIENTO' && r.fecha >= desde && r.datos.Madre) madres.add(r.datos.Madre);
  for (const a of animales) if (a.madre && a.nacimiento && a.nacimiento >= desde) madres.add(a.madre);

  const nodrizasPosibles = activos.filter(
    (a) => a.sexo === 'Hembra' && mesesDesde(a.nacimiento, hoy) >= 24 && !LECHERA.test(a.raza ?? ''),
  );
  const forrajeras = parcelas.filter((p) => p.uso !== 'CULTIVO');
  const haForrajera = forrajeras.reduce((s, p) => s + p.hectareas, 0) + comunales;
  const totalUgm = activos.reduce((s, a) => s + ugm(a, hoy), 0);
  return {
    activos: activos.length,
    ugm: Math.round(totalUgm * 10) / 10,
    nodrizasPosibles,
    nodrizasConParto: nodrizasPosibles.filter((a) => madres.has(a.crotal)),
    autoctonas: activos.filter((a) => AUTOCTONA.test(a.raza ?? '')).length,
    lecheras: activos.filter((a) => a.sexo === 'Hembra' && mesesDesde(a.nacimiento, hoy) >= 24 && LECHERA.test(a.raza ?? '')).length,
    haTotal: Math.round((parcelas.reduce((s, p) => s + p.hectareas, 0) + comunales) * 100) / 100,
    comunales,
    haForrajera: Math.round(haForrajera * 100) / 100,
    carga: haForrajera ? Math.round((totalUgm / haForrajera) * 100) / 100 : 0,
    parcelas,
  };
}

// ---------------- Ayudas ----------------

export type Cumple = 'CUMPLE' | 'REVISA' | 'NO_APLICA';

export interface Ayuda {
  id: string;
  nombre: string;
  que: string;
  cumple: Cumple;
  motivo: string;
}

/** Ayudas a las que podría optar la ganadería, con una comprobación orientativa. */
export function ayudasPac(d: DatosPac, tipo: TipoGanaderia = 'MIXTA'): Ayuda[] {
  const nod = d.nodrizasPosibles.length;
  const leche = tipo === 'LECHE';
  const lista: Ayuda[] = [
    {
      id: 'basica',
      nombre: 'Ayuda básica a la renta',
      que: 'Pago por hectárea admisible, con derechos de pago.',
      cumple: d.haTotal > 0 ? 'CUMPLE' : 'REVISA',
      motivo: d.haTotal > 0 ? `Declaras ${fmt(d.haTotal)} ha en el cuaderno.` : 'Añade tus parcelas en el cuaderno.',
    },
    {
      id: 'eco-pastoreo',
      nombre: 'Ecorrégimen de pastoreo extensivo',
      que: 'Pastos y prados aprovechados por el ganado con una carga moderada.',
      cumple: d.haForrajera === 0 ? 'REVISA' : d.carga >= 0.2 && d.carga <= 2 ? 'CUMPLE' : 'REVISA',
      motivo:
        d.haForrajera === 0
          ? 'No hay prados ni pastos en el cuaderno.'
          : `Carga de ${fmt(d.carga)} UGM/ha en ${fmt(d.haForrajera)} ha de prados y pastos${d.carga > 2 ? ': parece alta, revísala con tu técnico.' : '.'}`,
    },
    {
      id: 'nodriza',
      nombre: 'Ayuda asociada a la vaca nodriza',
      que: 'Por cada vaca de aptitud cárnica que haya parido en los últimos 20 meses.',
      cumple: leche || nod === 0 ? 'NO_APLICA' : 'CUMPLE',
      motivo: leche
        ? 'En una ganadería de leche no aplica.'
        : nod === 0
          ? 'No hay hembras de carne de 2 años o más en el censo.'
          : `${nod} posibles nodrizas; ${d.nodrizasConParto.length} con el parto registrado en la app. Comprueba el resto.`,
    },
    {
      id: 'autoctonas',
      nombre: 'Razas autóctonas',
      que: 'Fomento de la Asturiana de los Valles y de la Montaña.',
      cumple: d.autoctonas > 0 ? 'CUMPLE' : 'NO_APLICA',
      motivo: d.autoctonas > 0 ? `${d.autoctonas} animales de raza asturiana en el censo.` : 'No hay animales de raza asturiana.',
    },
    {
      id: 'agroambiental',
      nombre: 'Agroambientales y montaña',
      que: 'Compromisos voluntarios (pastoreo, conservación de prados) y zonas con limitaciones naturales.',
      cumple: 'REVISA',
      motivo: 'Depende de la zona y de los compromisos que quieras asumir: pregúntalo en la cita.',
    },
    {
      id: 'jovenes',
      nombre: 'Complemento para jóvenes',
      que: 'Para titulares de 40 años o menos que se instalan por primera vez.',
      cumple: 'REVISA',
      motivo: 'La app no conoce la edad del titular.',
    },
    {
      id: 'comunales',
      nombre: 'Pastos comunales',
      que: 'Superficie de pastos del concejo o de la parroquia asignada a tu ganado; cuenta para la PAC.',
      cumple: leche ? 'NO_APLICA' : d.comunales > 0 ? 'CUMPLE' : 'REVISA',
      motivo: leche
        ? 'En una ganadería de leche no suele aplicar.'
        : d.comunales > 0
          ? `${fmt(d.comunales)} ha asignadas.`
          : 'Si subes el ganado a pastos comunales, indica las hectáreas asignadas.',
    },
  ];
  if (tipo !== 'CARNE')
    lista.push({
      id: 'leche',
      nombre: 'Ayuda asociada al vacuno de leche',
      que: 'Por cada vaca de leche de la explotación, según la producción comercializada.',
      cumple: d.lecheras > 0 ? 'CUMPLE' : 'NO_APLICA',
      motivo: d.lecheras > 0 ? `${d.lecheras} vacas de raza de leche de 2 años o más en el censo.` : 'No hay vacas de raza de leche en el censo.',
    });
  return lista;
}

const fmt = (n: number) => n.toLocaleString('es-ES', { maximumFractionDigits: 2 });

// ---------------- Monitorización por satélite ----------------

export interface AvisoMonitorizacion {
  id: string;
  parcela: string;
  sigpac?: string;
  texto: string;
  plazo: string;
}

/** Avisos de ejemplo: la Administración revisa las parcelas por satélite y pide fotos cuando no está clara la actividad. */
export function avisosMonitorizacion(parcelas: Parcela[]): AvisoMonitorizacion[] {
  const pasto = parcelas.find((p) => p.uso === 'PASTO');
  const prado = parcelas.find((p) => p.uso === 'PRADO');
  const lista: AvisoMonitorizacion[] = [];
  if (pasto)
    lista.push({
      id: `mon-${pasto.id}`,
      parcela: pasto.nombre,
      sigpac: pasto.sigpac,
      texto: 'El satélite no detecta pastoreo ni siega. Sube una foto geolocalizada en la que se vea el ganado o el pasto aprovechado.',
      plazo: hoyIso(12),
    });
  if (prado)
    lista.push({
      id: `mon-${prado.id}`,
      parcela: prado.nombre,
      sigpac: prado.sigpac,
      texto: 'Hay dudas sobre el uso declarado (prado). Sube una foto geolocalizada de la parcela.',
      plazo: hoyIso(20),
    });
  return lista;
}

// ---------------- Lo que guarda el ganadero ----------------

export type EstadoSolicitud = 'SIN_EMPEZAR' | 'PREPARADA' | 'PRESENTADA' | 'PAGADA';

export const NOMBRE_ESTADO: Record<EstadoSolicitud, string> = {
  SIN_EMPEZAR: 'Sin empezar',
  PREPARADA: 'Preparada',
  PRESENTADA: 'Presentada',
  PAGADA: 'Cobrada',
};

/** Nombre genérico de la entidad colaboradora autorizada que tramita la Solicitud Única. */
export const ENTIDAD_PAC = 'tu entidad colaboradora';

/** Mensajes de ejemplo de los técnicos PAC de la entidad: saludo y cita propuesta. */
export function mensajesTecnico(hoy = hoyIso()): { id: string; fecha: string; hora: string; texto: string; cita?: string }[] {
  const campana = campanaVigente(hoy);
  const mas = (dias: number) => {
    const d = new Date(`${hoy}T12:00:00`);
    d.setDate(d.getDate() + dias);
    return d.toISOString().slice(0, 10);
  };
  const propuesta = `${campana}-02-08` > hoy ? `${campana}-02-08` : mas(5);
  return [
    {
      id: 't-1',
      fecha: mas(-3),
      hora: '09:15',
      texto: `Hola, somos el equipo técnico de ${ENTIDAD_PAC}. Vamos a preparar tu Solicitud Única ${campana}. Envíanos por aquí la documentación de la lista y, si algo cambió desde el año pasado (parcelas, arrendamientos, animales), cuéntanoslo.`,
    },
    {
      id: 't-2',
      fecha: mas(-1),
      hora: '12:30',
      texto: 'Te proponemos cita para revisar y firmar la solicitud:',
      cita: propuesta,
    },
  ];
}

/** Lo que piden los técnicos de la entidad para preparar la solicitud. */
export const DOCUMENTOS_CITA = [
  'DNI o NIF del titular',
  'Número de cuenta (IBAN) para el pago',
  'Contratos de arrendamiento o cesión de parcelas',
  'Cuaderno de explotación al día',
  'Censo de animales actualizado',
  'Resumen de GanaderIA (PDF)',
];

export interface EnvioPac {
  id: string;
  /** Documento de la lista al que corresponde (o «Otro documento»). */
  documento: string;
  archivo: string;
  fecha: string;
  hora: string;
}

export interface NotaPac {
  texto: string;
  /** Respuesta automática de los técnicos (demo). */
  tecnico?: boolean;
  fecha: string;
  hora: string;
}

export interface EstadoPac {
  estado: EstadoSolicitud;
  /** (Versión anterior: entidad escrita a mano.) */
  entidad?: string;
  /** Fecha de la cita confirmada con los técnicos. */
  cita: string;
  /** Documentos enviados a los técnicos y mensajes escritos por el ganadero (en la demo no salen del móvil). */
  envios: EnvioPac[];
  notas: NotaPac[];
  /** El ganadero quitó la tarjeta de la PAC del inicio (se recupera desde Mi entidad colaboradora → PAC). */
  tarjetaOculta: boolean;
  /** Hectáreas de pastos comunales asignados (sin valor: 50 en carne y mixta, 0 en leche). */
  comunales?: number;
  documentos: string[];
  /** Fotos de monitorización subidas: id del aviso → fecha, hora y posición. */
  fotos: Record<string, { fecha: string; hora: string; posicion?: string; archivo: string }>;
}

const CLAVE = 'ganaderia-lite:pac';

export function cargarEstadoPac(): EstadoPac {
  const base: EstadoPac = { estado: 'SIN_EMPEZAR', cita: '', documentos: [], fotos: {}, envios: [], notas: [], tarjetaOculta: false };
  try {
    return { ...base, ...JSON.parse(localStorage.getItem(CLAVE) ?? '{}') };
  } catch {
    return base;
  }
}

export function guardarEstadoPac(e: EstadoPac) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(e));
  } catch {
    /* sin almacenamiento */
  }
}

// ---------------- Resumen en PDF para la entidad ----------------

export async function pdfPac(d: DatosPac, ayudas: Ayuda[], e: EstadoPac, campana: number, ganaderia: { titular?: string; cea?: string }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const ancho = 210;
  const m = 18;
  doc.setFillColor(15, 61, 46);
  doc.rect(0, 0, ancho, 24, 'F');
  doc.setTextColor(250, 204, 21);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('GanaderIA', m, 15);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Resumen para la Solicitud Única PAC ${campana} · orientativo`, ancho - m, 15, { align: 'right' });

  let y = 36;
  const linea = (k: string, v: string) => {
    doc.setTextColor(91, 107, 100);
    doc.text(k, m, y);
    doc.setTextColor(20, 32, 27);
    doc.text(v, m + 62, y);
    y += 6;
  };
  const titulo = (t: string) => {
    y += 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 61, 46);
    doc.text(t, m, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    y += 7;
  };

  titulo('Explotación');
  if (ganaderia.titular) linea('Titular', ganaderia.titular);
  if (ganaderia.cea) linea('CEA', ganaderia.cea);
  linea('Cita', e.cita || '—');

  titulo('Ganado');
  linea('Animales activos', String(d.activos));
  linea('UGM', fmt(d.ugm));
  linea('Posibles vacas nodrizas', `${d.nodrizasPosibles.length} (con parto registrado: ${d.nodrizasConParto.length})`);
  linea('Raza asturiana', String(d.autoctonas));

  titulo('Superficie');
  linea('Total declarada', `${fmt(d.haTotal)} ha`);
  if (d.comunales) linea('Pastos comunales', `${fmt(d.comunales)} ha`);
  linea('Prados y pastos', `${fmt(d.haForrajera)} ha · carga ${fmt(d.carga)} UGM/ha`);
  for (const p of d.parcelas) linea(`  ${p.nombre}`, `${fmt(p.hectareas)} ha · ${p.uso.toLowerCase()}${p.sigpac ? ` · SIGPAC ${p.sigpac}` : ''}`);

  titulo('Ayudas a revisar');
  for (const a of ayudas) {
    const marca = a.cumple === 'CUMPLE' ? 'Cumple' : a.cumple === 'REVISA' ? 'Revisar' : 'No aplica';
    linea(a.nombre, marca);
  }

  doc.setFontSize(8.5);
  doc.setTextColor(91, 107, 100);
  doc.text(
    [
      'Documento orientativo generado con la demo de GanaderIA Lite a partir de los datos de la app.',
      'No es una solicitud: la presenta la entidad colaboradora o la oficina comarcal, que comprueba los requisitos.',
      `Generado el ${hoyIso()}.`,
    ],
    m,
    278,
    { lineHeightFactor: 1.5 },
  );
  return doc;
}
