import { describe, expect, it } from 'vitest';
import { hoyIso } from './util';
import { MATADEROS_BASE } from './mataderos';
import { interpretar } from './voz';

describe('interpretar dictado', () => {
  it('nacimiento con madre, crotal, sexo y raza', () => {
    const r = interpretar('Ha parido la 4521 una ternera frisona, crotal 0892');
    expect(r.tipo).toBe('NACIMIENTO');
    expect(r.madre).toBe('4521');
    expect(r.crotales).toEqual(['0892']);
    expect(r.sexo).toBe('HEMBRA');
    expect(r.raza).toBe('Frisona');
  });

  it('nacimiento solo con la madre y fecha de ayer', () => {
    const r = interpretar('Ayer parió la 4521, un ternero asturiano de los valles');
    expect(r.tipo).toBe('NACIMIENTO');
    expect(r.madre).toBe('4521');
    expect(r.crotales).toEqual([]);
    expect(r.sexo).toBe('MACHO');
    expect(r.raza).toBe('Asturiana de los Valles');
    expect(r.fecha).toBe(hoyIso(-1));
  });

  it('cifras dictadas una a una', () => {
    const r = interpretar('nació una xata de la 4521 crotal cero ocho nueve dos');
    expect(r.madre).toBe('4521');
    expect(r.crotales).toEqual(['0892']);
    expect(r.sexo).toBe('HEMBRA');
  });

  it('venta en mercado con varios animales', () => {
    const r = interpretar('Vendo la 3901 y la 3902 mañana en Pola de Siero');
    expect(r.tipo).toBe('VENTA');
    expect(r.modo).toBe('MERCADO');
    expect(r.mercado).toBe('Pola de Siero');
    expect(interpretar('vendo la 3901 en Torrelavega').mercado).toBe('Torrelavega');
    expect(r.crotales).toEqual(['3901', '3902']);
    expect(r.fecha).toBe(hoyIso(1));
  });

  it('venta a particular con código de explotación', () => {
    const r = interpretar('Vendí la 3901 a un vecino, explotación ES330440000123');
    expect(r.modo).toBe('PARTICULAR');
    expect(r.destino).toBe('ES330440000123');
    expect(r.crotales).toEqual(['3901']);
  });

  it('matadero en Asturias y fuera', () => {
    const a = interpretar('Llevo la 4521 al matadero de Noreña');
    expect(a.tipo).toBe('MATADERO');
    expect(a.modo).toBe('ASTURIAS');
    expect(a.matadero).toBe(MATADEROS_BASE.find((m) => m.localidad === 'Noreña')?.nombre);
    const f = interpretar('mando la 4521 a un matadero de León pasado mañana');
    expect(f.modo).toBe('FUERA');
    expect(f.fecha).toBe(hoyIso(2));
  });

  it('desaparición con concejo, lugar y sin denuncia', () => {
    const r = interpretar('Desapareció la 7788 en el puerto de Somiedo, sin denuncia');
    expect(r.tipo).toBe('DESAPARICION');
    expect(r.crotales).toEqual(['7788']);
    expect(r.concejo).toBe('Somiedo');
    expect(r.lugarTipo).toBe('En el pasto / monte');
    expect(r.lugarTexto).toBe('Puerto de Somiedo');
    expect(r.denuncia).toBe('NO');
  });

  it('desaparición con número de denuncia', () => {
    const r = interpretar('Me falta la 7788 en Cangas del Narcea, puse denuncia número 4512');
    expect(r.concejo).toBe('Cangas del Narcea');
    expect(r.denuncia).toBe('SI');
    expect(r.numDenuncia).toBe('4512');
    expect(r.crotales).toEqual(['7788']);
  });

  it('compra y sacrificio de urgencia', () => {
    expect(interpretar('Compré dos terneras en Pola de Siero').tipo).toBe('COMPRA');
    expect(interpretar('Han llegado los terneros de Casa Pepín').tipo).toBe('COMPRA');
    expect(interpretar('Sacrificio de urgencia de la 4521, se ha roto una pata').tipo).toBe('SACRIFICIO');
    expect(interpretar('Llevo la 4521 al matadero').tipo).toBe('MATADERO');
    expect(interpretar('Vendo la 3901 al comprador de siempre').tipo).toBe('VENTA');
  });

  it('órdenes de la app', () => {
    expect(interpretar('sincroniza con RemoWeb').comando).toBe('SINCRONIZAR');
    expect(interpretar('hola qué tal').tipo).toBeNull();
  });
});

describe('transporte dictado', () => {
  it('reconoce el transportista y la matrícula sin tomarla por crotal', () => {
    const r = interpretar('Llevo la 4001 mañana al matadero de Noreña con Transportes Ramón, matrícula 1234 ABC');
    expect(r.tipo).toBe('MATADERO');
    expect(r.crotales).toEqual(['4001']);
    expect(r.transporte).toBe('Transportes Ramón');
    expect(r.matricula).toBe('1234ABC');
  });
});
