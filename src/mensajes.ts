/**
 * Mensajes de la Administración (bandeja «sobre»): canales por temática por los que llegan anuncios,
 * notificaciones y avisos de trámites pendientes, para que la información no dependa de carteles en las farolas.
 * En la DEMO los mensajes son de ejemplo (inventados) y se fechan respecto a hoy.
 */
import { priorizarTemas, type TipoGanaderia } from './tipoGanaderia';
import { hoyIso } from './util';

export type IdTema = 'TRAMITES' | 'SANIDAD' | 'AYUDAS' | 'PASTOS' | 'CONCEJO' | 'FAUNA';

export interface Tema {
  id: IdTema;
  nombre: string;
  /** Quién escribe por este canal. */
  remitente: string;
  emoji: string;
  /** Color del círculo del canal (clases de Tailwind). */
  color: string;
}

export const TEMAS: Tema[] = [
  { id: 'TRAMITES', nombre: 'Trámites y RemoWeb', remitente: 'Oficina Comarcal Agraria', emoji: '📋', color: 'bg-marca text-amarillo' },
  { id: 'SANIDAD', nombre: 'Sanidad animal', remitente: 'Servicio de Sanidad y Producción Animal', emoji: '🩺', color: 'bg-red-700 text-white' },
  { id: 'AYUDAS', nombre: 'Ayudas y PAC', remitente: 'Consejería de Medio Rural', emoji: '💶', color: 'bg-amber-500 text-marca' },
  { id: 'PASTOS', nombre: 'Pastos y montes', remitente: 'Servicio de Montes', emoji: '⛰️', color: 'bg-emerald-600 text-white' },
  { id: 'FAUNA', nombre: 'Daños por fauna', remitente: 'Servicio de Caza y Pesca', emoji: '🐺', color: 'bg-stone-600 text-white' },
  { id: 'CONCEJO', nombre: 'Tu concejo', remitente: 'Ayuntamiento', emoji: '🏛️', color: 'bg-sky-700 text-white' },
];

export const TEMA: Record<IdTema, Tema> = Object.fromEntries(TEMAS.map((t) => [t.id, t])) as Record<IdTema, Tema>;

/** A dónde lleva el botón de un mensaje que pide hacer algo. */
export type DestinoMensaje = 'PAC' | 'ALTAS' | 'BAJAS' | 'CROTALES' | 'LIBRO' | 'ARCHIVOS' | 'AGENDAS' | 'MOVIMIENTOS';

export interface Mensaje {
  id: string;
  tema: IdTema;
  fecha: string; // AAAA-MM-DD
  hora: string; // HH:MM
  tipo: 'ANUNCIO' | 'NOTIFICACION' | 'ACCION';
  titulo: string;
  texto: string;
  /** Para los que piden hacer algo: botón que lleva a la pantalla del trámite. */
  accion?: { texto: string; destino: DestinoMensaje };
  /** Respuestas rápidas que puede mandar el ganadero. */
  respuestas?: string[];
}

/** Lo que el ganadero ha leído, resuelto o contestado (se guarda en el móvil). */
export interface EstadoMensajes {
  leidos: string[];
  resueltos: string[];
  respuestas: Record<string, { texto: string; fecha: string; hora: string }>;
}

const CLAVE = 'ganaderia-lite:mensajes';

export function cargarEstadoMensajes(): EstadoMensajes {
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE) ?? '');
    return { leidos: s.leidos ?? [], resueltos: s.resueltos ?? [], respuestas: s.respuestas ?? {} };
  } catch {
    return { leidos: [], resueltos: [], respuestas: {} };
  }
}

export function guardarEstadoMensajes(e: EstadoMensajes) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(e));
  } catch {
    /* sin almacenamiento */
  }
}

/** Mensajes de ejemplo, fechados respecto a hoy para que la demo parezca siempre al día. */
export function mensajesEjemplo(): Mensaje[] {
  const m = (id: string, tema: IdTema, dias: number, hora: string, resto: Omit<Mensaje, 'id' | 'tema' | 'fecha' | 'hora'>): Mensaje => ({
    id,
    tema,
    fecha: hoyIso(-dias),
    hora,
    ...resto,
  });
  return [
    // Trámites y RemoWeb
    m('tr-1', 'TRAMITES', 0, '08:12', {
      tipo: 'ACCION',
      titulo: 'Te falta comunicar un nacimiento',
      texto:
        'Consta un ternero identificado en tu explotación hace 5 días sin el alta de nacimiento en RemoWeb. Tienes 7 días desde el nacimiento para comunicarlo.',
      accion: { texto: 'Comunicar el nacimiento', destino: 'ALTAS' },
    }),
    m('tr-2', 'TRAMITES', 2, '12:40', {
      tipo: 'ACCION',
      titulo: 'Baja a matadero sin cerrar',
      texto: 'El matadero ya registró el sacrificio de un animal de tu explotación. Revisa la guía y confirma la baja para que tu censo quede al día.',
      accion: { texto: 'Ir a Bajas', destino: 'BAJAS' },
    }),
    m('tr-3', 'TRAMITES', 6, '10:05', {
      tipo: 'NOTIFICACION',
      titulo: 'Documentos de identificación listos',
      texto: 'Los DIB de tus últimos nacimientos están disponibles. Puedes recogerlos en la Oficina Comarcal de lunes a viernes, de 9:00 a 14:00, o descargarlos en Archivos.',
      accion: { texto: 'Ir a Archivos', destino: 'ARCHIVOS' },
    }),
    m('tr-4', 'TRAMITES', 18, '09:30', {
      tipo: 'ANUNCIO',
      titulo: 'Declaración censal anual',
      texto: 'Recuerda que antes del 1 de marzo hay que presentar la declaración censal de la explotación. Si tu censo de RemoWeb está al día, solo tendrás que confirmarlo.',
    }),

    // Sanidad animal
    m('sa-1', 'SANIDAD', 1, '17:20', {
      tipo: 'ACCION',
      titulo: 'Campaña de saneamiento: fecha asignada',
      texto:
        'El veterinario de tu ADS hará el saneamiento (tuberculosis y brucelosis) en tu explotación el próximo martes a las 9:00. Ten los animales recogidos en la cuadra y los crotales legibles.',
      respuestas: ['Confirmo la fecha', 'Necesito cambiar la fecha'],
    }),
    m('sa-2', 'SANIDAD', 9, '11:00', {
      tipo: 'NOTIFICACION',
      titulo: 'Resultado del último saneamiento',
      texto: 'Todos los animales han dado negativo. Tu explotación mantiene la calificación de oficialmente indemne de tuberculosis (T3) y brucelosis (B4).',
    }),
    m('sa-3', 'SANIDAD', 14, '08:45', {
      tipo: 'ANUNCIO',
      titulo: 'Vacunación de lengua azul',
      texto:
        'Se abre la vacunación voluntaria frente a la lengua azul. La vacuna es gratuita; pídela a tu veterinario de la ADS antes de fin de mes.',
    }),
    m('sa-4', 'SANIDAD', 30, '13:10', {
      tipo: 'ANUNCIO',
      titulo: 'Alerta: dermatosis nodular contagiosa',
      texto:
        'Ante focos en otras comunidades, extrema la vigilancia: si ves nódulos en la piel, fiebre o bajada de leche, avisa de inmediato a tu veterinario. No muevas animales con síntomas.',
    }),

    // Ayudas y PAC
    m('ay-1', 'AYUDAS', 3, '09:00', {
      tipo: 'ANUNCIO',
      titulo: 'Abierto el plazo de la Solicitud Única (PAC)',
      texto: 'Del 1 de febrero al 30 de abril. Desde «Mi entidad colaboradora» puedes enviar la documentación a sus técnicos y confirmar la cita. Ten el cuaderno al día: lo necesitarás para los ecorregímenes.',
      accion: { texto: 'Preparar mi PAC', destino: 'PAC' },
    }),
    m('ay-2', 'AYUDAS', 21, '14:30', {
      tipo: 'NOTIFICACION',
      titulo: 'Pago del anticipo de la PAC',
      texto: 'Se ha realizado el pago del anticipo de la ayuda básica a la renta. Lo verás en tu cuenta en los próximos días.',
    }),
    m('ay-3', 'AYUDAS', 40, '10:15', {
      tipo: 'ANUNCIO',
      titulo: 'Ayuda a razas autóctonas',
      texto: 'Convocadas las ayudas para el fomento de razas autóctonas en peligro y de la Asturiana de los Valles y de la Montaña. Plazo: un mes desde la publicación en el BOPA.',
    }),

    // Pastos y montes
    m('pa-1', 'PASTOS', 4, '16:00', {
      tipo: 'ACCION',
      titulo: 'Inscripción para la subida a puertos',
      texto: 'Si vas a subir ganado a los pastos comunales este verano, inscríbete antes del 15 de abril indicando el número de animales. Deben tener el saneamiento al día.',
      respuestas: ['Subiré ganado este año', 'Este año no subo'],
    }),
    m('pa-2', 'PASTOS', 12, '08:30', {
      tipo: 'ANUNCIO',
      titulo: 'Quemas controladas',
      texto: 'Se ha aprobado el calendario de quemas controladas de matorral en el monte de utilidad pública de tu zona. No hagas quemas por tu cuenta: pide autorización.',
    }),

    // Daños por fauna
    m('fa-1', 'FAUNA', 5, '19:45', {
      tipo: 'ANUNCIO',
      titulo: 'Ataques de lobo en la zona',
      texto:
        'Se han registrado ataques en parroquias cercanas. Si sufres un daño, comunícalo en las primeras 48 horas y no muevas el animal hasta que llegue la guardería para el peritaje.',
      respuestas: ['Quiero comunicar un daño'],
    }),
    m('fa-2', 'FAUNA', 25, '12:00', {
      tipo: 'NOTIFICACION',
      titulo: 'Indemnización aprobada',
      texto: 'Se ha aprobado la indemnización por el daño de jabalí en tu pradería. El pago se hará en un plazo de dos meses.',
    }),

    // Tu concejo
    m('co-1', 'CONCEJO', 2, '18:00', {
      tipo: 'ANUNCIO',
      titulo: 'Recogida de plásticos de ensilado',
      texto: 'El jueves pasará el camión de recogida de plásticos agrarios. Déjalos atados y limpios junto a la carretera antes de las 8:00.',
    }),
    m('co-2', 'CONCEJO', 7, '20:15', {
      tipo: 'ANUNCIO',
      titulo: 'Corte del camino de la braña',
      texto: 'Por obras de mejora, el camino de acceso a la braña estará cortado del lunes al miércoles de 8:00 a 15:00. Habrá paso para el ganado fuera de ese horario.',
    }),
    m('co-3', 'CONCEJO', 16, '11:30', {
      tipo: 'ANUNCIO',
      titulo: 'Feria de ganado',
      texto: 'Este domingo, feria de ganado en el recinto ferial. Recuerda llevar los DIB y que los animales deben llegar con la guía de movimiento.',
    }),
  ];
}

/** Más reciente primero. */
export function ordenar(ms: Mensaje[]): Mensaje[] {
  return [...ms].sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`));
}

export function noLeidos(ms: Mensaje[], e: EstadoMensajes): number {
  return ms.filter((m) => !e.leidos.includes(m.id)).length;
}

/** Mensajes que piden hacer algo y aún no se han resuelto ni contestado. */
export function pendientes(ms: Mensaje[], e: EstadoMensajes): Mensaje[] {
  return ordenar(ms.filter((m) => m.tipo === 'ACCION' && !e.resueltos.includes(m.id) && !e.respuestas[m.id]));
}

/** Resumen de cada canal para la bandeja: último mensaje, sin leer y pendientes. */
export function resumenTemas(ms: Mensaje[], e: EstadoMensajes, tipo: TipoGanaderia = 'MIXTA') {
  const lista = TEMAS.map((t) => {
    const delTema = ordenar(ms.filter((m) => m.tema === t.id));
    return {
      tema: t,
      ultimo: delTema[0],
      sinLeer: noLeidos(delTema, e),
      pendientes: pendientes(delTema, e).length,
    };
  }).sort((a, b) => (b.ultimo ? `${b.ultimo.fecha} ${b.ultimo.hora}` : '').localeCompare(a.ultimo ? `${a.ultimo.fecha} ${a.ultimo.hora}` : ''));
  return priorizarTemas(lista, (x) => x.tema.id, tipo);
}

/** «Hoy», «Ayer», «lunes», o la fecha corta. */
export function cuando(fecha: string): string {
  if (fecha === hoyIso()) return 'Hoy';
  if (fecha === hoyIso(-1)) return 'Ayer';
  const d = new Date(`${fecha}T12:00:00`);
  const dias = Math.round((new Date(`${hoyIso()}T12:00:00`).getTime() - d.getTime()) / 86400000);
  if (dias < 7) return d.toLocaleDateString('es-ES', { weekday: 'long' });
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}
