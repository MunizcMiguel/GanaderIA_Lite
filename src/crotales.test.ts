import { describe, expect, it } from 'vitest';
import { gestionEjemplo, rangoCrotales, registrarLote } from './crotales';

describe('gestión de crotales', () => {
  it('genera crotales correlativos manteniendo el código', () => {
    expect(rangoCrotales('ES030041205501', 3)).toEqual(['ES030041205501', 'ES030041205502', 'ES030041205503']);
    expect(rangoCrotales('ES030041205599', 2)).toEqual(['ES030041205599', 'ES030041205600']);
    expect(rangoCrotales('ES0300', 3)).toEqual([]);
  });

  it('registra un lote recibido con su primer y último crotal', () => {
    const g = registrarLote(gestionEjemplo(), rangoCrotales('ES030041205501', 25));
    expect(g.lotes[0]).toMatchObject({ desde: 'ES030041205501', hasta: 'ES030041205525', cantidad: 25 });
  });
});
