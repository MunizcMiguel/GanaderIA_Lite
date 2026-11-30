import { describe, expect, it } from 'vitest';
import { MERCADOS } from './datos';

describe('mercados de ganado', () => {
  it('trae los 9 nacionales y las ferias de vacuno, con nombre único y situados en España', () => {
    expect(MERCADOS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(MERCADOS.map((m) => m.nombre)).size).toBe(MERCADOS.length);
    expect(MERCADOS.filter((m) => m.tipo === 'Mercado')).toHaveLength(9);
    for (const m of MERCADOS) {
      expect(m.lat).toBeGreaterThan(36);
      expect(m.lat).toBeLessThan(44);
      expect(m.lon).toBeGreaterThan(-9.5);
      expect(m.lon).toBeLessThan(3.5);
    }
  });
});
