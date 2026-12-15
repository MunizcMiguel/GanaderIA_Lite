/**
 * Apoyo al proyecto: quien prueba la demo puede firmar que apoya GanaderIA. Se genera un PDF con la firma
 * (que se descarga) y, si está configurado, se envía una copia a un almacén privado del equipo.
 */

/** Dirección del servicio que guarda las copias (ver servidor/). Vacía = solo se descarga el PDF. */
export const ENVIO_APOYO_URL = 'https://script.google.com/macros/s/AKfycbw-z68prsXvZj_f8xTkgVKk0_Ig5ta7H7z7OX_UvmoHZA9sdQrEw4PypUhK6HVJFYhF/exec';

/** Responsable del tratamiento de los datos: lo debe confirmar el delegado de protección de datos. */
export const RESPONSABLE_DATOS = 'Grupo de investigación de la Universidad de Oviedo responsable de GanaderIA (por confirmar)';

export type TipoEntidad = 'GANADERIA' | 'ADMINISTRACION' | 'TRANSPORTISTA' | 'MATADERO' | 'MERCADO' | 'OTRO';

export const NOMBRE_ENTIDAD: Record<TipoEntidad, string> = {
  GANADERIA: 'Ganadería',
  ADMINISTRACION: 'Administración',
  TRANSPORTISTA: 'Transportista',
  MATADERO: 'Matadero',
  MERCADO: 'Mercado',
  OTRO: 'Otro',
};

export interface DatosApoyo {
  nombre: string;
  nif: string;
  tipo: TipoEntidad;
  /** CEA de la explotación (ganadería). */
  cea: string;
  /** Empresa o entidad (transportista y demás). */
  entidad: string;
}

const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';

/** DNI, NIE (con su letra de control) o CIF (formato). */
export function nifValido(v: string): boolean {
  const n = v.toUpperCase().replace(/[\s-]/g, '');
  const dni = n.match(/^(\d{8})([A-Z])$/);
  if (dni) return LETRAS_DNI[Number(dni[1]) % 23] === dni[2];
  const nie = n.match(/^([XYZ])(\d{7})([A-Z])$/);
  if (nie) return LETRAS_DNI[Number('XYZ'.indexOf(nie[1]) + nie[2]) % 23] === nie[3];
  return /^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(n);
}

export const normalizarNif = (v: string) => v.toUpperCase().replace(/[\s-]/g, '');

/** Cómo se presenta quien firma: «titular de la ganadería ES33…», «en nombre de Transportes X»… */
export function enCalidadDe(d: DatosApoyo): string {
  const entidad = d.entidad.trim();
  switch (d.tipo) {
    case 'GANADERIA':
      return d.cea.trim() ? `titular de la explotación ganadera ${d.cea.trim().toUpperCase()}` : 'ganadero/a';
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
  const nif = normalizarNif(d.nif) || '[NIF]';
  return [
    `${nombre}, con NIF ${nif}, ${enCalidadDe(d)},`,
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
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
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
    ['NIF', normalizarNif(d.nif)],
    ['Tipo', NOMBRE_ENTIDAD[d.tipo]],
    ...(d.tipo === 'GANADERIA' && d.cea.trim() ? ([['CEA', d.cea.trim().toUpperCase()]] as [string, string][]) : []),
    ...(d.tipo !== 'GANADERIA' && d.entidad.trim() ? ([[d.tipo === 'TRANSPORTISTA' ? 'Empresa' : 'Entidad', d.entidad.trim()]] as [string, string][]) : []),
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
  doc.addImage(firmaPng, 'PNG', margen, y + 2, 80, 32);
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
  try {
    const r = await fetch(ENVIO_APOYO_URL, {
      method: 'POST',
      // text/plain evita la comprobación previa del navegador (vale para Apps Script y para el Worker).
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...d, nif: normalizarNif(d.nif), referencia: ref, fechaUtc, pdfBase64 }),
    });
    if (!r.ok) return 'ERROR';
    // Apps Script responde 200 también cuando rechaza el envío: se mira el campo «ok» de su respuesta.
    const j = await r.json().catch(() => null);
    return j && j.ok === false ? 'ERROR' : 'ENVIADO';
  } catch {
    return 'ERROR';
  }
}
