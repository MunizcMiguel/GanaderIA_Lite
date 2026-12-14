import { describe, expect, it } from 'vitest';
import { compraDeGuia, guiasEjemplo, quitarDeGuias, soloAnimales } from './entradas';

describe('compras con guía en origen', () => {
  it('la guía del vendedor se convierte en el alta por compra', () => {
    const g = guiasEjemplo().find((x) => x.id === 'ge-2')!;
    const r = compraDeGuia(g, '2026-12-14');
    expect(r).toMatchObject({ tipo: 'COMPRA', modo: 'PARTICULAR', fecha: '2026-12-14', crotales: ['ES090033778801'] });
    expect(r.datos).toMatchObject({ Procedencia: 'Ganadería La Braña', 'Explotación origen': 'ES330730000456', Sexo: 'Hembra', Raza: 'Frisona' });
  });

  it('con sexos distintos no se pone uno común', () => {
    const g = guiasEjemplo().find((x) => x.id === 'ge-3')!;
    expect(compraDeGuia(g).datos.Sexo).toBeUndefined();
    expect(compraDeGuia(g).datos.Raza).toBe('Asturiana de la Montaña');
  });

  it('se aprueba o rechaza vaca a vaca sin tocar las demás; la guía vacía desaparece', () => {
    const guias = guiasEjemplo();
    const g3 = guias.find((x) => x.id === 'ge-3')!;
    expect(soloAnimales(g3, ['ES010033901102']).animales).toHaveLength(1);
    const tras = quitarDeGuias(guias, [{ id: 'ge-3', crotales: ['ES010033901102'] }]);
    expect(tras.find((x) => x.id === 'ge-3')!.animales.map((a) => a.crotal)).toEqual(['ES010033901101', 'ES010033901103']);
    expect(quitarDeGuias(tras, [{ id: 'ge-1' }]).some((x) => x.id === 'ge-1')).toBe(false);
  });
});
