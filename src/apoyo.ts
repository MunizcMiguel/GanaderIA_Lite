/**
 * Apoyo al proyecto: quien prueba la demo puede firmar que apoya GanaderIA. Se genera un PDF con la firma
 * (que se descarga) y, si está configurado, se envía una copia a un almacén privado del equipo.
 */

/** Dirección del servicio que guarda las copias (ver servidor/). Vacía = solo se descarga el PDF. */
export const ENVIO_APOYO_URL = 'https://script.google.com/macros/s/AKfycbw-z68prsXvZj_f8xTkgVKk0_Ig5ta7H7z7OX_UvmoHZA9sdQrEw4PypUhK6HVJFYhF/exec';

/** Responsable del tratamiento de los datos: lo debe confirmar el delegado de protección de datos. */
export const RESPONSABLE_DATOS = 'Grupo DyMaSt de la Universidad de Oviedo';

/** Correo para pedir acceso, rectificación o borrado de los datos, o retirar el apoyo. */
export const CONTACTO_DATOS = 'munizcmiguel@uniovi.es';

/** Cláusula de protección de datos (la misma en el formulario y, resumida, en el PDF). */
export function clausulaDatos(): string[] {
  return [
    `Responsable: ${RESPONSABLE_DATOS}.`,
    'Finalidad: acreditar el apoyo de futuros usuarios en la solicitud de GanaderIA a la convocatoria «IA en el Territorio» de la Cátedra Caja Rural.',
    'Datos: nombre y apellidos, tipo de usuario, nombre de la ganadería o entidad, concejo y firma. No pedimos DNI ni otros números de identificación.',
    'Base jurídica: tu consentimiento, que puedes retirar en cualquier momento.',
    'Conservación: hasta que se resuelva la convocatoria y termine su justificación; después se borran.',
    'Destinatarios: solo la Cátedra Caja Rural, como parte de la solicitud.',
    `Derechos: para pedir acceso, rectificación o borrado de tus datos, o retirar tu apoyo, escribe a ${CONTACTO_DATOS} indicando la referencia de tu declaración. También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).`,
  ];
}

export type TipoEntidad = 'GANADERIA' | 'ADMINISTRACION' | 'TRANSPORTISTA' | 'MATADERO' | 'MERCADO' | 'OTRO';

export const NOMBRE_ENTIDAD: Record<TipoEntidad, string> = {
  GANADERIA: 'Ganadería',
  ADMINISTRACION: 'Administración',
  TRANSPORTISTA: 'Transportista',
  MATADERO: 'Matadero',
  MERCADO: 'Mercado',
  OTRO: 'Otro',
};

/** Datos mínimos: sin DNI ni CEA (la convocatoria no exige cartas de apoyo). */
export interface DatosApoyo {
  nombre: string;
  tipo: TipoEntidad;
  /** Nombre de la ganadería (opcional). */
  ganaderia: string;
  /** Empresa o entidad (transportista y demás, opcional). */
  entidad: string;
  /** Concejo (opcional). */
  concejo: string;
}

/** Cómo se presenta quien firma: «titular de la ganadería Casa Pepe», «en nombre de Transportes X»… */
export function enCalidadDe(d: DatosApoyo): string {
  const entidad = d.entidad.trim();
  switch (d.tipo) {
    case 'GANADERIA':
      return d.ganaderia.trim() ? `titular de la ganadería ${d.ganaderia.trim()}` : 'ganadero/a';
    case 'TRANSPORTISTA':
      return entidad ? `en nombre de la empresa de transporte ${entidad}` : 'transportista de ganado';
    default:
      return entidad
        ? `en nombre de ${entidad} (${NOMBRE_ENTIDAD[d.tipo].toLowerCase()})`
        : `en representación del sector: ${NOMBRE_ENTIDAD[d.tipo].toLowerCase()}`;
  }
}

/** El texto que se firma (el mismo en pantalla y en el PDF). */
export function textoApoyo(d: DatosApoyo): string[] {
  const nombre = d.nombre.trim() || '[nombre y apellidos]';
  const concejo = d.concejo.trim();
  return [
    `${nombre}, ${enCalidadDe(d)}${concejo ? `, en el concejo de ${concejo}` : ''},`,
    'APOYA la iniciativa GanaderIA, una aplicación para simplificar los trámites y el papeleo de las explotaciones ganaderas, y le gustaría que la Cátedra Caja Rural la financiase para que un grupo de investigación de la Universidad de Oviedo pueda hacerla realidad.',
    'Este apoyo no supone ningún compromiso económico.',
  ];
}

/** Referencia única del documento: GIA-APOYO-20261214-AB12C. */
export function referenciaApoyo(fecha = new Date()): string {
  return `GIA-APOYO-${fecha.toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

/** PDF con el texto, los datos, la firma y el pie de auditoría. */
export async function pdfApoyo(d: DatosApoyo, firmaPng: string, ref: string, fechaUtc: string) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const ancho = 210;
  const margen = 22;
  const util = ancho - margen * 2;

  doc.setFillColor(15, 61, 46);
  doc.rect(0, 0, ancho, 28, 'F');
  doc.setTextColor(250, 204, 21);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('GanaderIA', margen, 16);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Gestión ganadera y trámites sin papeleo', margen, 22.5);

  doc.setTextColor(20, 32, 27);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('DECLARACIÓN DE APOYO', margen, 44);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(91, 107, 100);
  doc.text(`Referencia: ${ref}`, margen, 50);

  doc.setTextColor(20, 32, 27);
  doc.setFontSize(12);
  let y = 62;
  for (const p of textoApoyo(d)) {
    const lineas = doc.splitTextToSize(p, util);
    doc.text(lineas, margen, y, { lineHeightFactor: 1.45 });
    y += lineas.length * 12 * 0.3528 * 1.45 + 5;
  }

  // Datos del firmante
  y += 2;
  doc.setFontSize(10.5);
  const datos: [string, string][] = [
    ['Nombre', d.nombre.trim()],
    ['Tipo', NOMBRE_ENTIDAD[d.tipo]],
    ...(d.tipo === 'GANADERIA' && d.ganaderia.trim() ? ([['Ganadería', d.ganaderia.trim()]] as [string, string][]) : []),
    ...(d.tipo !== 'GANADERIA' && d.entidad.trim() ? ([[d.tipo === 'TRANSPORTISTA' ? 'Empresa' : 'Entidad', d.entidad.trim()]] as [string, string][]) : []),
    ...(d.concejo.trim() ? ([['Concejo', d.concejo.trim()]] as [string, string][]) : []),
  ];
  for (const [k, v] of datos) {
    doc.setTextColor(91, 107, 100);
    doc.text(`${k}:`, margen, y);
    doc.setTextColor(20, 32, 27);
    doc.text(v, margen + 24, y);
    y += 6.5;
  }

  // Firma
  y += 4;
  doc.setTextColor(91, 107, 100);
  doc.text('Firma:', margen, y);
  doc.addImage(firmaPng, firmaPng.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG', margen, y + 2, 80, 32);
  doc.setDrawColor(217, 226, 221);
  doc.line(margen, y + 35, margen + 80, y + 35);

  // Auditoría
  const pie = 272;
  doc.line(margen, pie - 6, ancho - margen, pie - 6);
  doc.setFontSize(8.5);
  doc.text(
    [
      `Firmado en la demo de GanaderIA Lite (firma manuscrita digitalizada). Referencia: ${ref}`,
      `Fecha y hora (UTC): ${fechaUtc}`,
      'Documento de apoyo sin compromiso económico.',
      `Datos tratados por ${RESPONSABLE_DATOS}. Acceso, rectificación o borrado: ${CONTACTO_DATOS}`,
    ],
    margen,
    pie,
    { lineHeightFactor: 1.5 },
  );
  return doc;
}

/** Envía la copia al almacén privado. Devuelve si se guardó (sin dirección configurada, no se envía nada). */
export async function enviarApoyo(d: DatosApoyo, ref: string, fechaUtc: string, pdfBase64: string): Promise<'ENVIADO' | 'SIN_ENVIO' | 'ERROR'> {
  if (!ENVIO_APOYO_URL) return 'SIN_ENVIO';
  return enviarCuerpo(JSON.stringify({ ...d, referencia: ref, fechaUtc, pdfBase64 }));
}

async function enviarCuerpo(cuerpo: string): Promise<'ENVIADO' | 'ERROR'> {
  try {
    const r = await fetch(ENVIO_APOYO_URL, {
      method: 'POST',
      // text/plain evita la comprobación previa del navegador (vale para Apps Script y para el Worker).
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: cuerpo,
    });
    if (!r.ok) return 'ERROR';
    // Apps Script responde 200 también cuando rechaza el envío: se mira el campo «ok» de su respuesta.
    const j = await r.json().catch(() => null);
    return j && j.ok === false ? 'ERROR' : 'ENVIADO';
  } catch {
    return 'ERROR';
  }
}

/*
 * Apoyos pendientes: si el envío falla (sin cobertura, se cerró la app a medias…), la copia se guarda en el
 * dispositivo y se reintenta sola cada vez que se abre la app, hasta que llegue. Así no se pierde ningún apoyo.
 */
const CLAVE_PENDIENTES = 'ganaderia-lite-apoyos-pendientes';

export function apoyosPendientes(): { ref: string; cuerpo: string }[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_PENDIENTES) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function guardarPendientes(lista: { ref: string; cuerpo: string }[]) {
  try {
    if (lista.length) localStorage.setItem(CLAVE_PENDIENTES, JSON.stringify(lista));
    else localStorage.removeItem(CLAVE_PENDIENTES);
  } catch {
    // almacenamiento lleno o bloqueado: no se puede guardar para reintentar
  }
}

/** Apunta el apoyo como pendiente ANTES de enviarlo; si llega, se quita. */
export function apuntarPendiente(d: DatosApoyo, ref: string, fechaUtc: string, pdfBase64: string) {
  const cuerpo = JSON.stringify({ ...d, referencia: ref, fechaUtc, pdfBase64 });
  guardarPendientes([...apoyosPendientes().filter((p) => p.ref !== ref), { ref, cuerpo }]);
}

export function quitarPendiente(ref: string) {
  guardarPendientes(apoyosPendientes().filter((p) => p.ref !== ref));
}

let reintentando = false;
/** Reintenta los apoyos que no llegaron. Devuelve cuántos se han enviado ahora. */
export async function reintentarPendientes(): Promise<number> {
  if (!ENVIO_APOYO_URL || reintentando) return 0;
  reintentando = true;
  let enviados = 0;
  try {
    for (const p of apoyosPendientes()) {
      if ((await enviarCuerpo(p.cuerpo)) === 'ENVIADO') {
        quitarPendiente(p.ref);
        enviados++;
      }
    }
  } finally {
    reintentando = false;
  }
  return enviados;
}

/**
 * La firma, reducida al tamaño con el que va en el PDF (80 × 32 mm) y en JPEG: pasa de ~2 MB a unos pocos kB,
 * para que el envío sea rápido incluso con poca cobertura y nunca supere el límite del servidor.
 */
export function firmaLigera(lienzo: HTMLCanvasElement): string {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(lienzo, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}
