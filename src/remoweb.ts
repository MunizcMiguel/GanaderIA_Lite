import type { Registro } from './storage';

export const URL_AGROFICINA = 'https://www.asturias.es/agroficina-virtual';

/** Tipos de trámite que entiende la extensión «GanaderIA · RemoWeb» (carpeta extension-remoweb). */
function tipoExtension(r: Registro): string {
  if (r.tipo === 'NACIMIENTO') return 'NACIMIENTO';
  if (r.tipo === 'DESAPARICION') return 'DESAPARICION';
  if (r.tipo === 'COMPRA') return 'COMPRA';
  if (r.tipo === 'SACRIFICIO') return 'BAJA_MUERTE';
  if (r.tipo === 'MATADERO') return 'SALIDA_MATADERO';
  return r.modo === 'MERCADO' ? 'SALIDA_MERCADO' : 'VENTA';
}

/**
 * Paquete JSON con el mismo formato (`ganaderia-remoweb-v2`) que genera la app principal,
 * para pegarlo en la extensión de autocompletado de RemoWeb. Un trámite por animal.
 */
export function paqueteRemoWeb(registros: Registro[], concejo: string): string {
  const tramites = registros.flatMap((r) =>
    r.crotales.map((crotal, i) => ({
      id: r.crotales.length > 1 ? `${r.id}-${i + 1}` : r.id,
      tipo: tipoExtension(r),
      especie: 'BOVINO',
      crotal,
      crotalMadre: r.datos.Madre ?? null,
      sexo: (() => {
        const s = i === 1 && r.datos['Sexo 2.º ternero'] ? r.datos['Sexo 2.º ternero'] : r.datos.Sexo;
        return s ? (s === 'Hembra' ? 'HEMBRA' : 'MACHO') : null;
      })(),
      raza: r.datos.Raza ?? null,
      fechaEvento: r.fecha,
      destino: r.datos.Mercado ?? r.datos.Matadero ?? null,
      codigoRegaDestino: r.datos['Explotación destino'] ?? r.datos['CEA mercado'] ?? null,
      comprador: r.datos.Comprador ?? null,
      codigoRegaOrigen: r.datos['Explotación origen'] ?? null,
      modalidadMuerte: r.tipo === 'SACRIFICIO' ? 'SACRIFICIO_URGENCIA' : null,
      ceaMatadero: r.datos['CEA matadero'] ?? null,
      motivo: r.datos.Motivo ?? null,
      medioTransporte: r.datos.SIRENTRA || r.datos['Matrícula'] ? 'CAMION' : null,
      codigoSirentra: r.datos.SIRENTRA ?? null,
      matriculaVehiculo: r.datos['Matrícula'] ?? r.datos.Bastidor ?? null,
      transportista: r.datos.Transporte ?? null,
      codigoMovimiento: r.datos['Código de movimiento'] ?? null,
      concejo: r.datos.Concejo ?? null,
      lugarMuerte: r.datos.Lugar ?? null,
      presentaDenuncia: r.tipo === 'DESAPARICION' ? r.datos.Denuncia?.startsWith('Sí') ?? false : null,
      numeroDenuncia: r.datos.Denuncia?.match(/nº (.+)\)/)?.[1] ?? null,
    })),
  );
  return JSON.stringify(
    {
      schemaVersion: 'ganaderia-remoweb-v2',
      generadoEn: new Date().toISOString(),
      origen: 'GanaderIA Lite',
      explotacion: { comunidad: 'ASTURIAS', municipio: concejo || null },
      tramitesPendientes: tramites,
    },
    null,
    2,
  );
}

export function descargarArchivo(nombre: string, contenido: string, tipo = 'application/json') {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
