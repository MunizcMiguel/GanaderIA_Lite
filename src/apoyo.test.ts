import { describe, expect, it } from 'vitest';
import { enCalidadDe, nifValido, textoApoyo, type DatosApoyo } from './apoyo';

const base: DatosApoyo = { nombre: 'Ana Ejemplo', nif: '12345678Z', tipo: 'GANADERIA', cea: 'ES330440001234', entidad: '' };

describe('apoyo al proyecto', () => {
  it('comprueba la letra del DNI y del NIE, y el formato del CIF', () => {
    expect(nifValido('12345678Z')).toBe(true);
    expect(nifValido('12345678A')).toBe(false);
    expect(nifValido('x1234567l')).toBe(true);
    expect(nifValido('B12345678')).toBe(true);
    expect(nifValido('hola')).toBe(false);
  });

  it('el texto dice quién firma según sea ganadería, transportista u otra entidad', () => {
    expect(enCalidadDe(base)).toBe('titular de la explotación ganadera ES330440001234');
    expect(enCalidadDe({ ...base, tipo: 'TRANSPORTISTA', entidad: 'Transportes Ramón' })).toBe('en nombre de la empresa de transporte Transportes Ramón');
    expect(enCalidadDe({ ...base, tipo: 'MATADERO', entidad: '' })).toBe('en representación del sector: matadero');
    const t = textoApoyo(base).join(' ');
    expect(t).toContain('Cátedra Caja Rural');
    expect(t).toContain('Universidad de Oviedo');
    expect(t).toContain('ningún compromiso económico');
  });
});
