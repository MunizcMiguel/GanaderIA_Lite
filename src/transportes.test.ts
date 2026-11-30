import { describe, expect, it } from 'vitest';
import { buscarTransportistas, datosDe, marcarUsado, migrarAntiguos, sirentraValido, type Transportista } from './transportes';

const ramon: Transportista = {
  id: 't1',
  nombre: 'Transportes Ramón',
  sirentra: 'ATES03330000026',
  telefono: '',
  tipo: 'trailer',
  camiones: [
    { id: 'c1', matricula: '1234ABC', bastidor: '', descripcion: 'Tráiler grande' },
    { id: 'c2', matricula: '9999XYZ', bastidor: 'VF1ABC', descripcion: 'Rígido' },
  ],
  usado: '2026-11-01T00:00:00Z',
};
const pepe: Transportista = { ...ramon, id: 't2', nombre: 'Pepe el del camión', sirentra: '', camiones: [], usado: '2026-11-20T00:00:00Z' };

describe('agenda de transportistas', () => {
  it('valida el formato SIRENTRA del manual (ATES + 11 cifras)', () => {
    expect(sirentraValido('ATES03330000026')).toBe(true);
    expect(sirentraValido('ates 0333 0000026')).toBe(true);
    expect(sirentraValido('ATES0333')).toBe(false);
  });

  it('busca por nombre o por la matrícula de un camión y ordena por uso', () => {
    expect(buscarTransportistas([ramon, pepe]).map((t) => t.id)).toEqual(['t2', 't1']);
    expect(buscarTransportistas([ramon, pepe], '9999').map((t) => t.id)).toEqual(['t1']);
    expect(buscarTransportistas([ramon, pepe], 'pepe').map((t) => t.id)).toEqual(['t2']);
    expect(buscarTransportistas(marcarUsado([ramon, pepe], 't1'))[0].id).toBe('t1');
  });

  it('los datos de la salida combinan transportista y camión', () => {
    expect(datosDe(ramon, ramon.camiones[1])).toEqual({
      nombre: 'Transportes Ramón',
      sirentra: 'ATES03330000026',
      matricula: '9999XYZ',
      bastidor: 'VF1ABC',
    });
  });

  it('pasa la agenda antigua a transportistas con camiones', () => {
    const l = migrarAntiguos([
      { nombre: 'Transportes Ramón', sirentra: 'ATES03330000026', matricula: '1234ABC', bastidor: '' },
      { nombre: 'Transportes Ramón', sirentra: 'ATES03330000026', matricula: '5555ZZZ', bastidor: '' },
      { nombre: 'Furgón propio', sirentra: '', matricula: '9999XYZ', bastidor: '' },
    ]);
    expect(l).toHaveLength(2);
    expect(l[0].camiones.map((c) => c.matricula)).toEqual(['1234ABC', '5555ZZZ']);
  });
});

describe('transportistas de ejemplo', () => {
  it('hay uno de cada tipo de camión y se añaden sin duplicar', async () => {
    const { conEjemplos, transportistasEjemplo, TIPOS_CAMION } = await import('./transportes');
    const ejemplos = transportistasEjemplo();
    expect(new Set(ejemplos.map((t) => t.tipo))).toEqual(new Set(TIPOS_CAMION));
    const conPropio = conEjemplos([ramon]);
    expect(conPropio.length).toBe(ejemplos.length + 1);
    expect(conEjemplos(conEjemplos([]))).toHaveLength(ejemplos.length);
  });
});
