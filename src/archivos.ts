import type { Registro, TipoRegistro } from './storage';
import { conTramite, ESTADOS_VENTA, estadoDe, infoEstado } from './ventas';
import { normalizar } from './voz';

/**
 * Archivos RemoWeb: cada trámite es un expediente con los documentos que genera en RemoWeb
 * (comunicación, solicitud de guía, guía aprobada, confirmación de salida, justificante de baja…).
 * Mientras la herramienta no descarga los archivos oficiales, cada documento es un resumen generado por la app.
 */

export interface Documento {
  nombre: string;
  /** Fecha del paso que lo genera (si se conoce). */
  fecha?: string;
  /** Si ya está en RemoWeb o aún falta enviarlo. */
  enviado: boolean;
}

export interface Expediente {
  registro: Registro;
  numero: string;
  tramite: string;
  estado: string;
  terminado: boolean;
  documentos: Documento[];
}

export const NOMBRE_TRAMITE: Record<TipoRegistro, string> = {
  NACIMIENTO: 'Nacimientos',
  COMPRA: 'Compras',
  VENTA: 'Ventas',
  MATADERO: 'Bajas a matadero',
  DESAPARICION: 'Desapariciones',
  SACRIFICIO: 'Sacrificios de urgencia',
};

export const ORDEN_TRAMITES: TipoRegistro[] = ['NACIMIENTO', 'COMPRA', 'VENTA', 'MATADERO', 'DESAPARICION', 'SACRIFICIO'];

/** Nº de expediente estable a partir del trámite: RW-2026-1A2B3C. */
export function numeroExpediente(r: Registro): string {
  const anio = (r.creado || r.fecha).slice(0, 4);
  const sufijo = r.id.replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase().padStart(6, '0');
  return `RW-${anio}-${sufijo}`;
}

const COMUNICACION: Partial<Record<TipoRegistro, string>> = {
  NACIMIENTO: 'Comunicación de nacimiento',
  COMPRA: 'Alta por compra (entrada con guía)',
  DESAPARICION: 'Comunicación de animal desaparecido',
  SACRIFICIO: 'Comunicación de baja por sacrificio de urgencia',
};

/** Documentos del expediente según el tipo de trámite y el punto en que está. */
export function documentosDe(r: Registro): Documento[] {
  if (conTramite(r)) {
    const iActual = ESTADOS_VENTA.findIndex((e) => e.id === estadoDe(r));
    const fechaDe = (id: string) => r.pasos?.find((p) => p.estado === id)?.fecha;
    const nombres = ['Solicitud de guía de movimiento', 'Guía de movimiento aprobada', 'Confirmación de salida del animal', 'Justificante de baja'];
    return ESTADOS_VENTA.slice(0, iActual + 1).map((e, i) => ({
      nombre: nombres[i],
      fecha: fechaDe(e.id) ?? (i === 0 ? r.fecha : undefined),
      enviado: true,
    }));
  }
  const docs: Documento[] = [{ nombre: COMUNICACION[r.tipo] ?? 'Comunicación', fecha: r.fecha, enviado: r.hechoEnRemoWeb }];
  const denuncia = r.tipo === 'DESAPARICION' ? r.datos.Denuncia?.match(/nº\s*([^)]+)/)?.[1] : undefined;
  if (denuncia) docs.push({ nombre: `Denuncia nº ${denuncia.trim()}`, fecha: r.fecha, enviado: true });
  return docs;
}

export function expedienteDe(r: Registro): Expediente {
  const tramite = conTramite(r);
  return {
    registro: r,
    numero: numeroExpediente(r),
    tramite: NOMBRE_TRAMITE[r.tipo],
    estado: tramite ? (r.archivada ? 'Archivado' : infoEstado(estadoDe(r)).etiqueta) : r.hechoEnRemoWeb ? 'Comunicado en RemoWeb' : 'Pendiente de enviar',
    terminado: tramite ? estadoDe(r) === 'BAJA_CONFIRMADA' : r.hechoEnRemoWeb,
    documentos: documentosDe(r),
  };
}

export interface Coincidencia {
  expediente: Expediente;
  /** Dónde encaja la búsqueda: «Crotal ES0300…», «CEA mercado ES33…», «Nº de expediente». */
  donde: string[];
}

/**
 * Búsqueda general: crotal (entero o últimas cifras), nº de expediente, CEA o cualquier dato del trámite
 * (mercado, comprador, matadero, código de movimiento, transportista…). Sin texto, devuelve todos.
 */
export function buscarExpedientes(registros: Registro[], texto: string): Coincidencia[] {
  const t = normalizar(texto).replace(/\s+/g, '');
  const lista = [...registros]
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creado.localeCompare(a.creado))
    .map(expedienteDe);
  if (!t) return lista.map((expediente) => ({ expediente, donde: [] }));
  const encaja = (v: string) => normalizar(v).replace(/\s+/g, '').includes(t);
  const salida: Coincidencia[] = [];
  for (const e of lista) {
    const donde: string[] = [];
    if (encaja(e.numero)) donde.push(`Nº de expediente ${e.numero}`);
    for (const c of e.registro.crotales) if (encaja(c)) donde.push(`Crotal ${c}`);
    for (const [k, v] of Object.entries(e.registro.datos)) if (v && encaja(v)) donde.push(`${k}: ${v}`);
    if (encaja(e.tramite) || encaja(e.estado)) donde.push(e.tramite === e.estado ? e.tramite : `${e.tramite} · ${e.estado}`);
    for (const d of e.documentos) if (encaja(d.nombre)) donde.push(d.nombre);
    if (donde.length) salida.push({ expediente: e, donde: [...new Set(donde)] });
  }
  return salida;
}

/** Resumen de texto de un documento (lo que se descarga mientras no hay archivo oficial). */
export function textoDocumento(e: Expediente, d: Documento): string {
  const r = e.registro;
  return [
    'GanaderIA Lite · Archivo RemoWeb (resumen generado por la app)',
    '',
    `Documento: ${d.nombre}`,
    `Expediente: ${e.numero} (${e.tramite})`,
    `Estado: ${e.estado}`,
    `Fecha: ${d.fecha ?? r.fecha}`,
    `Crotal${r.crotales.length > 1 ? 'es' : ''}: ${r.crotales.join(', ')}`,
    ...Object.entries(r.datos).map(([k, v]) => `${k}: ${v}`),
  ].join('\r\n');
}
