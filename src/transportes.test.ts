import { describe, expect, it } from 'vitest';
import {
  buscarTransportes,
  guardarTransporte,
  sirentraValido,
  transporteGuardado,
  type Transporte,
} from './transportes';

const camion = { nombre: 'Transportes Ramón', sirentra: 'ates 0333 0000026', matricula: '1234-abc', bastidor: '' };

describe('agenda de transportes', () => {
  it('valida el formato SIRENTRA del manual (ATES + 11 cifras)', () => {
    expect(sirentraValido('ATES03330000026')).toBe(true);
    expect(sirentraValido('ates 0333 0000026')).toBe(true);
    expect(sirentraValido('ATES0333')).toBe(false);
  });

  it('guarda normalizado, completa datos sin duplicar y busca por nombre o matrícula', () => {
    let l: Transporte[] = guardarTransporte([], camion);
    expect(l[0]).toMatchObject({ sirentra: 'ATES03330000026', matricula: '1234ABC' });
    // Mismo SIRENTRA: se actualiza el bastidor en vez de crear otro.
    l = guardarTransporte(l, { nombre: '', sirentra: 'ATES03330000026', matricula: '', bastidor: 'vf1abc123' });
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ nombre: 'Transportes Ramón', matricula: '1234ABC', bastidor: 'VF1ABC123' });
    l = guardarTransporte(l, { nombre: 'Furgón propio', sirentra: '', matricula: '9999XYZ', bastidor: '' });
    expect(l).toHaveLength(2);
    expect(buscarTransportes(l, 'ramon').map((t) => t.nombre)).toEqual(['Transportes Ramón']);
    expect(buscarTransportes(l, '9999')).toHaveLength(1);
  });

  it('sabe si un transporte ya está guardado tal cual', () => {
    const l = guardarTransporte([], camion);
    expect(transporteGuardado(l, camion)).toBe(true);
    expect(transporteGuardado(l, { ...camion, matricula: '5555ZZZ' })).toBe(false);
  });
});
