import { describe, expect, it } from 'vitest';
import { filtrarElementos } from './CrotalLibre';

const vacas = [
  { crotal: 'ES030041201539', nombre: 'Paloma', detalle: 'Frisona · 11 años' },
  { crotal: 'ES030041203569', nombre: 'Moracha', detalle: 'Asturiana de los Valles' },
  { crotal: 'ES030099993569', nombre: 'Gemela', detalle: 'Frisona' },
];

describe('buscador de crotales', () => {
  it('busca por las últimas cifras', () => {
    expect(filtrarElementos(vacas, '1539').map((v) => v.nombre)).toEqual(['Paloma']);
    expect(filtrarElementos(vacas, '3569')).toHaveLength(2);
  });

  it('busca por el nombre de la vaca, sin importar mayúsculas ni tildes', () => {
    expect(filtrarElementos(vacas, 'palo').map((v) => v.crotal)).toEqual(['ES030041201539']);
    expect(filtrarElementos(vacas, 'MORÁCHA')).toHaveLength(1);
  });

  it('sin búsqueda los devuelve todos', () => {
    expect(filtrarElementos(vacas, '')).toHaveLength(3);
  });
});
