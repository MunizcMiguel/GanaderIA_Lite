export function hoyIso(desplazamientoDias = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + desplazamientoDias);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dia}`;
}

export function diasEntre(desdeIso: string, hastaIso: string): number {
  const a = new Date(desdeIso + 'T00:00:00');
  const b = new Date(hastaIso + 'T00:00:00');
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function fechaBonita(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
}

/**
 * Completa un crotal bovino español (ES + 12 cifras).
 * Si se escriben solo los últimos dígitos y hay prefijo guardado, se completa con él.
 */
export function completarCrotal(entrada: string, prefijo: string, censo: string[] = []): string {
  const cifras = entrada.replace(/\D/g, '');
  if (cifras.length === 0) return '';
  if (cifras.length >= 12) return 'ES' + cifras.slice(0, 12);
  // Si hay censo de RemoWeb cargado y solo un animal acaba en esas cifras, es ese.
  if (cifras.length >= 3 && censo.length) {
    const coincidencias = censo.filter((c) => c.endsWith(cifras));
    if (coincidencias.length === 1) return coincidencias[0];
  }
  const pref = prefijo.replace(/\D/g, '');
  if (pref && pref.length + cifras.length >= 12) {
    return 'ES' + pref.slice(0, 12 - cifras.length) + cifras;
  }
  return 'ES' + cifras;
}

export function crotalValido(crotal: string): boolean {
  return /^ES\d{12}$/.test(crotal);
}

/** Guarda las 8 primeras cifras de un crotal completo como prefijo para la próxima vez. */
export function prefijoDe(crotal: string): string {
  return crotalValido(crotal) ? crotal.slice(2, 10) : '';
}

export function nuevoId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
