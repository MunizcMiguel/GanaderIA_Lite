import { describe, expect, it } from 'vitest';
import { buscarContactos, contactoEnFrase, guardarContacto, type Contacto } from './agenda';

describe('agenda de compradores y mercados', () => {
  it('guarda, actualiza por CEA sin duplicar y busca por nombre o código', () => {
    let a: Contacto[] = [];
    a = guardarContacto(a, { tipo: 'PARTICULAR', nombre: 'Manolo de Grado', cea: 'es330440000123' });
    a = guardarContacto(a, { tipo: 'PARTICULAR', nombre: 'Casa Pepín', cea: 'ES330110000999' });
    a = guardarContacto(a, { tipo: 'PARTICULAR', nombre: 'Manolo (Grado)', cea: 'ES330440000123' });
    expect(a).toHaveLength(2);
    expect(a[0]).toMatchObject({ nombre: 'Manolo (Grado)', cea: 'ES330440000123' });
    expect(buscarContactos(a, 'PARTICULAR', 'pepin').map((c) => c.nombre)).toEqual(['Casa Pepín']);
    expect(buscarContactos(a, 'PARTICULAR', '0999')).toHaveLength(1);
    expect(buscarContactos(a, 'MERCADO')).toHaveLength(0);
  });

  it('mercado sin CEA se identifica por el nombre', () => {
    let a: Contacto[] = [];
    a = guardarContacto(a, { tipo: 'MERCADO', nombre: 'Pola de Siero', cea: '' });
    a = guardarContacto(a, { tipo: 'MERCADO', nombre: 'Pola de Siero', cea: 'ES330660000001' });
    expect(a).toHaveLength(1);
    expect(a[0].cea).toBe('ES330660000001');
  });

  it('reconoce un comprador de la agenda en una frase dictada', () => {
    const a = guardarContacto([], { tipo: 'PARTICULAR', nombre: 'Casa Pepín', cea: 'ES330110000999' });
    expect(contactoEnFrase(a, 'Vendo la 3901 a casa pepin mañana')?.cea).toBe('ES330110000999');
    expect(contactoEnFrase(a, 'Vendo la 3901 en Pola')).toBeUndefined();
  });
});
