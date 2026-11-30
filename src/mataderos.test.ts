import { describe, expect, it } from 'vitest';
import { distanciaKm, MATADEROS_BASE, ordenarMataderos, type MataderoInfo } from './mataderos';

const oviedo = { lat: 43.361, lon: -5.849 };
const tineo = { lat: 43.336, lon: -6.416 };

const prueba: MataderoInfo[] = [
  { id: 'a', nombre: 'Matadero A', localidad: 'Noreña', provincia: 'Asturias', lat: 43.393, lon: -5.708 },
  { id: 'b', nombre: 'Matadero B', localidad: 'Gijón', provincia: 'Asturias', lat: 43.517, lon: -5.661 },
  { id: 'c', nombre: 'Matadero C', localidad: 'Pola de Laviana', provincia: 'Asturias', lat: 43.247, lon: -5.565 },
];

describe('orden de los mataderos', () => {
  it('calcula distancias razonables', () => {
    const km = distanciaKm(oviedo, { lat: 43.393, lon: -5.708 });
    expect(km).toBeGreaterThan(9);
    expect(km).toBeLessThan(15);
  });

  it('sin usos, los más cercanos a la ganadería primero', () => {
    expect(ordenarMataderos(prueba, { lat: 43.25, lon: -5.56 }, {})[0].id).toBe('c');
    expect(ordenarMataderos(prueba, { lat: 43.53, lon: -5.66 }, {})[0].id).toBe('b');
  });

  it('con el uso, los más usados suben arriba aunque estén más lejos', () => {
    const orden = ordenarMataderos(prueba, tineo, { 'Matadero B': 3, 'Matadero C': 1 });
    expect(orden.map((m) => m.id)).toEqual(['b', 'c', 'a']);
  });
});

describe('lista oficial de mataderos de bovino', () => {
  it('tiene los mataderos de toda España, sin repetir, y casi todos situados en el mapa', () => {
    expect(MATADEROS_BASE.length).toBeGreaterThan(150);
    expect(new Set(MATADEROS_BASE.map((m) => m.id)).size).toBe(MATADEROS_BASE.length);
    expect(MATADEROS_BASE.every((m) => m.especies?.split(/,\s*/).includes('B'))).toBe(true);
    const conMapa = MATADEROS_BASE.filter((m) => m.lat !== undefined).length;
    expect(conMapa / MATADEROS_BASE.length).toBeGreaterThan(0.9);
    expect(MATADEROS_BASE.filter((m) => m.provincia === 'Asturias').length).toBeGreaterThan(5);
  });
});
