import type { GestionCrotales } from './crotales';
import { PLAZO_NOTIFICAR_DIAS } from './datos';
import { CON_PLAZO, NOMBRE_MODO, NOMBRE_TIPO } from './pantallas/textos';
import type { Registro } from './storage';
import { diasEntre, hoyIso } from './util';
import { conTramite, estadoDe, infoEstado, ventaArchivada } from './ventas';

/** Algo pendiente que el ganadero tiene que hacer. */
export interface Aviso {
  id: string;
  /** 0 = urgente (fuera de plazo o ≤ 2 días), 1 = pendiente, 2 = informativo. */
  prioridad: 0 | 1 | 2;
  titulo: string;
  detalle: string;
  /** Qué abrir al tocarlo. */
  destino: { tipo: 'REGISTRO'; id: string } | { tipo: 'CROTALES' };
}

const LIMITE_CROTALES = 10;

export function calcularAvisos(registros: Registro[], gestion: GestionCrotales, libres: number): Aviso[] {
  const avisos: Aviso[] = [];
  const hoy = hoyIso();

  for (const r of registros) {
    const crotal = r.crotales.map((c) => '…' + c.slice(-4)).join(' ');
    const nombre = NOMBRE_TIPO[r.tipo] + (r.modo ? ` · ${NOMBRE_MODO[r.modo] ?? r.modo}` : '');
    if (conTramite(r)) {
      if (ventaArchivada(r)) continue;
      avisos.push({
        id: r.id,
        prioridad: 1,
        titulo: `${nombre} ${crotal}`,
        detalle: infoEstado(estadoDe(r)).etiqueta,
        destino: { tipo: 'REGISTRO', id: r.id },
      });
      continue;
    }
    if (r.hechoEnRemoWeb) continue;
    if (CON_PLAZO.includes(r.tipo)) {
      const quedan = PLAZO_NOTIFICAR_DIAS - diasEntre(r.fecha, hoy);
      avisos.push({
        id: r.id,
        prioridad: quedan <= 2 ? 0 : 1,
        titulo: `${nombre} ${crotal}`,
        detalle:
          quedan < 0
            ? 'Fuera de plazo: comunícalo en RemoWeb cuanto antes'
            : quedan === 0
              ? 'Hoy es el último día para comunicarlo'
              : `Comunicar en RemoWeb · quedan ${quedan} días`,
        destino: { tipo: 'REGISTRO', id: r.id },
      });
    } else {
      avisos.push({
        id: r.id,
        prioridad: 1,
        titulo: `${nombre} ${crotal}`,
        detalle: 'Pendiente de comunicar en RemoWeb',
        destino: { tipo: 'REGISTRO', id: r.id },
      });
    }
  }

  for (const p of gestion.perdidos.filter((x) => x.estado === 'PENDIENTE')) {
    avisos.push({
      id: p.id,
      prioridad: 1,
      titulo: `Crotal perdido …${p.crotal.slice(-4)}`,
      detalle: 'Falta pedir el duplicado',
      destino: { tipo: 'CROTALES' },
    });
  }

  if (libres < LIMITE_CROTALES) {
    avisos.push({
      id: 'stock-crotales',
      prioridad: libres === 0 ? 0 : 2,
      titulo: libres === 0 ? 'No te quedan crotales' : `Solo quedan ${libres} crotales sin asignar`,
      detalle: 'Pide más antes de los próximos partos',
      destino: { tipo: 'CROTALES' },
    });
  }

  return avisos.sort((a, b) => a.prioridad - b.prioridad);
}
