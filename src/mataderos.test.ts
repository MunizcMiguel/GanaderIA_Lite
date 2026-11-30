import { describe, expect, it } from 'vitest';
import { distanciaKm, MATADEROS_BASE, ordenarMataderos } from './mataderos';

const oviedo = { lat: 43.361, lon: -5.849 };
const tineo = { lat: 43.336, lon: -6.416 };

describe('orden de los mataderos', () => {
  it('calcula distancias razonables', () => {
    expect(Math.round(distanciaKm(oviedo, { lat: 43.393, lon: -5.708 }))).toBeGreaterThan(9);
    expect(Math.round(distanciaKm(oviedo, { lat: 43.393, lon: -5.708 }))).toBeLessThan(15);
  });

  it('sin usos, los más cercanos a la ganadería primero', () => {
    const desdeLaviana = ordenarMataderos(MATADEROS_BASE, { lat: 43.25, lon: -5.56 }, {});
    expect(desdeLaviana[0].id).toBe('laviana');
    const desdeGijon = ordenarMataderos(MATADEROS_BASE, { lat: 43.53, lon: -5.66 }, {});
    expect(desdeGijon[0].id).toBe('gijon');
  });

  it('con el uso, los más usados suben arriba aunque estén más lejos', () => {
    const orden = ordenarMataderos(MATADEROS_BASE, tineo, { 'Matadero de Gijón': 3, 'Cárnicas José Tomás': 1 });
    expect(orden.map((m) => m.id)).toEqual(['gijon', 'laviana', 'mca']);
  });
});
