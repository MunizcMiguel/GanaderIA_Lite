/**
 * «Mi entidad colaboradora»: trámites con los que suelen ayudar las entidades colaboradoras
 * (entidades financieras, cooperativas, organizaciones agrarias…) además de la PAC.
 * Qué ofrece cada una depende de la entidad: la app solo orienta y pone en contacto con sus técnicos.
 */

export interface TramiteEntidad {
  id: string;
  titulo: string;
  texto: string;
  documentos: string[];
  /** Enlace a una parte de la app que ya ayuda con ese trámite. */
  enApp?: { texto: string; destino: 'PAC' | 'BAJAS' | 'MENSAJES' };
}

export interface GrupoTramites {
  titulo: string;
  emoji: string;
  tramites: TramiteEntidad[];
}

export const GRUPOS_TRAMITES: GrupoTramites[] = [
  {
    titulo: 'PAC y SIGPAC',
    emoji: '🗺️',
    tramites: [
      {
        id: 'cesion',
        titulo: 'Cesión de derechos de ayuda básica',
        texto: 'Transferir derechos por compraventa, arrendamiento de tierras o herencia.',
        documentos: ['DNI de quien cede y de quien recibe', 'Contrato de compraventa, arrendamiento o herencia', 'Relación de derechos que se ceden'],
      },
      {
        id: 'sigpac',
        titulo: 'Alegaciones al SIGPAC y monitorización',
        texto: 'Cuando el uso de un recinto, el coeficiente de pastos (CAP) o un aviso de monitorización no cuadran con la realidad.',
        documentos: ['Referencia SIGPAC de la parcela', 'Fotos geoetiquetadas', 'Explicación de lo que no cuadra'],
        enApp: { texto: 'Ver mis avisos de monitorización', destino: 'PAC' },
      },
      {
        id: 'subsanar',
        titulo: 'Requerimientos y subsanaciones',
        texto: 'Responder a una carta de la Consejería, a un control o corregir un error de una solicitud ya presentada.',
        documentos: ['La carta o notificación recibida', 'Los documentos que te piden'],
        enApp: { texto: 'Ver mis mensajes de la Administración', destino: 'MENSAJES' },
      },
    ],
  },
  {
    titulo: 'Otras ayudas',
    emoji: '🌱',
    tramites: [
      {
        id: 'feader',
        titulo: 'Ayudas de desarrollo rural',
        texto: 'Incorporación de jóvenes, planes de mejora y modernización, agroambientales (razas autóctonas, ecológico…).',
        documentos: ['Proyecto o presupuestos de la inversión', 'Documentación de la explotación'],
      },
      {
        id: 'leader',
        titulo: 'Ayudas LEADER (grupos de desarrollo rural)',
        texto: 'Inversiones en la explotación o en transformación; asesoramiento y, a veces, adelanto mientras llega la ayuda.',
        documentos: ['Idea del proyecto y presupuestos'],
      },
      {
        id: 'crisis',
        titulo: 'Ayudas extraordinarias',
        texto: 'Las que se abren por enfermedades del ganado, sequía o daños, si la convocatoria permite tramitarlas por entidad colaboradora.',
        documentos: ['Según la convocatoria'],
      },
    ],
  },
  {
    titulo: 'Fiscal, seguros y pagos',
    emoji: '🧾',
    tramites: [
      {
        id: 'gasoleo',
        titulo: 'Devolución del gasóleo agrícola',
        texto: 'Solicitud anual a Hacienda de la devolución del impuesto del gasóleo de tractores y maquinaria.',
        documentos: ['Facturas de gasóleo B del año'],
      },
      {
        id: 'seguros',
        titulo: 'Seguros agrarios',
        texto: 'Retirada de animales muertos, seguro de ganado, de pastos o daños por el tiempo; contratar, renovar o dar un parte.',
        documentos: ['Póliza actual (si la tienes)', 'Datos del siniestro, si es un parte'],
        enApp: { texto: 'Comunicar la baja del animal', destino: 'BAJAS' },
      },
      {
        id: 'pagos',
        titulo: 'Domiciliaciones y pagos',
        texto: 'Cuotas de la Seguridad Social agraria, cooperativas, asociaciones de criadores y tasas.',
        documentos: ['Recibo o referencia del pago'],
      },
    ],
  },
];

/** Lo que no lleva la entidad, para no confundirse. */
export const NO_GESTIONA = [
  { titulo: 'Movimientos de ganado', texto: 'Altas, bajas, crotales y guías: los haces tú en esta app (RemoWeb), tu cooperativa o tu gestor.' },
  { titulo: 'Saneamiento y veterinario', texto: 'Campañas de saneamiento, recetas y certificados: servicios veterinarios oficiales y tu ADS.' },
];
