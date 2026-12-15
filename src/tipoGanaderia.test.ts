import { describe, expect, it } from 'vitest';
import { ayudasPac, datosPac } from './pac';
import { comunalesPorDefecto, ejemplosDictado, ordenarAyudas, priorizarTemas, proponerVenta, tipoDe } from './tipoGanaderia';

describe('tipo de ganadería', () => {
  it('sin valor guardado se toma Mixta', () => {
    expect(tipoDe({})).toBe('MIXTA');
    expect(tipoDe({ tipoGanaderia: 'LECHE' })).toBe('LECHE');
  });

  it('propone la venta del ternero según el tipo', () => {
    const asturiana = { sexo: 'Hembra', raza: 'Asturiana de los Valles' };
    expect(proponerVenta('LECHE', asturiana, 'Asturiana de los Valles')).toBe(true);
    expect(proponerVenta('CARNE', { sexo: 'Macho', raza: 'Frisona' }, 'Frisona')).toBe(false);
    // Mixta: madre de leche, o macho de raza de leche
    expect(proponerVenta('MIXTA', asturiana, 'Frisona')).toBe(true);
    expect(proponerVenta('MIXTA', { sexo: 'Macho', raza: 'Frisona' }, 'Cruce')).toBe(true);
    expect(proponerVenta('MIXTA', { sexo: 'Hembra', raza: 'Frisona' }, 'Cruce')).toBe(false);
    expect(proponerVenta('MIXTA', asturiana, 'Asturiana de los Valles')).toBe(false);
    expect(proponerVenta('MIXTA', { sexo: 'Macho', raza: 'Parda' }, undefined)).toBe(true);
  });

  it('ordena las ayudas: carne con nodriza primero, leche con su ayuda primero y nodriza/comunales al final, mixta por estado', () => {
    const animales = [
      { crotal: 'ES1', sexo: 'Hembra', raza: 'Asturiana de los Valles', nacimiento: '2018-01-01', estado: 'ACTIVO' },
      { crotal: 'ES2', sexo: 'Hembra', raza: 'Frisona', nacimiento: '2018-01-01', estado: 'ACTIVO' },
    ] as never;
    const d = datosPac(animales, [], [], '2026-12-15', 10);
    const carne = ordenarAyudas(ayudasPac(d, 'CARNE'), 'CARNE').map((a) => a.id);
    expect(carne.slice(0, 4)).toEqual(['nodriza', 'autoctonas', 'eco-pastoreo', 'comunales']);
    expect(carne).not.toContain('leche');

    const leche = ordenarAyudas(ayudasPac(d, 'LECHE'), 'LECHE');
    expect(leche[0].id).toBe('leche');
    expect(leche[0].cumple).toBe('CUMPLE');
    expect(leche.slice(-2).map((a) => [a.id, a.cumple])).toEqual([
      ['nodriza', 'NO_APLICA'],
      ['comunales', 'NO_APLICA'],
    ]);

    const mixta = ordenarAyudas(ayudasPac(d, 'MIXTA'), 'MIXTA');
    expect(mixta.map((a) => a.id)).toContain('leche');
    const peso = { CUMPLE: 0, REVISA: 1, NO_APLICA: 2 };
    const pesos = mixta.map((a) => peso[a.cumple]);
    expect(pesos).toEqual([...pesos].sort((a, b) => a - b));
  });

  it('cambia los ejemplos del dictado y la prioridad de los temas, sin quitar mensajes', () => {
    expect(ejemplosDictado('LECHE')[0]).toMatch(/frisón/);
    expect(ejemplosDictado('LECHE')[1]).toMatch(/mercado/);
    expect(ejemplosDictado('CARNE')[0]).toMatch(/asturiana/);
    expect(ejemplosDictado('CARNE')[1]).toMatch(/matadero/);
    const ms = [{ tema: 'PASTOS' }, { tema: 'SANIDAD' }, { tema: 'PASTOS' }, { tema: 'AYUDAS' }];
    const leche = priorizarTemas(ms, (m) => m.tema, 'LECHE');
    expect(leche.map((m) => m.tema)).toEqual(['SANIDAD', 'AYUDAS', 'PASTOS', 'PASTOS']);
    expect(priorizarTemas(ms, (m) => m.tema, 'CARNE')).toEqual(ms);
    expect(comunalesPorDefecto('LECHE')).toBe(0);
    expect(comunalesPorDefecto('CARNE')).toBe(50);
  });
});
