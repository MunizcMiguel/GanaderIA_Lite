import { describe, expect, it } from 'vitest';
import { clausulaDatos, enCalidadDe, textoApoyo, type DatosApoyo } from './apoyo';

const base: DatosApoyo = { nombre: 'Ana Ejemplo', tipo: 'GANADERIA', ganaderia: 'Casa Pepe', entidad: '', concejo: 'Siero' };

describe('apoyo al proyecto', () => {
  it('el texto dice quién firma según sea ganadería, transportista u otra entidad', () => {
    expect(enCalidadDe(base)).toBe('titular de la ganadería Casa Pepe');
    expect(enCalidadDe({ ...base, ganaderia: '' })).toBe('ganadero/a');
    expect(enCalidadDe({ ...base, tipo: 'TRANSPORTISTA', entidad: 'Transportes Ramón' })).toBe('en nombre de la empresa de transporte Transportes Ramón');
    expect(enCalidadDe({ ...base, tipo: 'MATADERO', entidad: '' })).toBe('en representación del sector: matadero');
    expect(textoApoyo(base)[0]).toBe('Ana Ejemplo, titular de la ganadería Casa Pepe, en el concejo de Siero,');
    expect(textoApoyo({ ...base, concejo: '' })[0]).toBe('Ana Ejemplo, titular de la ganadería Casa Pepe,');
    const t = textoApoyo(base).join(' ');
    expect(t).toContain('Cátedra Caja Rural');
    expect(t).toContain('Universidad de Oviedo');
    expect(t).toContain('ningún compromiso económico');
    expect(t).not.toMatch(/NIF|CEA/);
  });

  it('la cláusula indica plazo de conservación y correo para ejercer los derechos', () => {
    const c = clausulaDatos().join(' ');
    expect(c).toContain('hasta que se resuelva la convocatoria');
    expect(c).toContain('munizcmiguel@uniovi.es');
    expect(c).toContain('No pedimos DNI');
  });
});
