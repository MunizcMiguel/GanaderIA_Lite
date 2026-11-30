import { describe, expect, it } from 'vitest';
import {
  activos,
  buscarLibres,
  buscarPorCifras,
  crotalesLibresEjemplo,
  efectoAlBorrar,
  efectoAlGuardar,
  efectoVentaConfirmada,
  ganaderiaEjemplo,
  resolverCrotal,
} from './ganaderia';

describe('registro de la ganadería', () => {
  const censo = ganaderiaEjemplo();
  const libres = crotalesLibresEjemplo();

  it('el ejemplo tiene unos 100 animales con crotales válidos y sin repetir', () => {
    expect(censo.animales.length).toBeGreaterThanOrEqual(100);
    expect(censo.animales.every((a) => /^ES\d{12}$/.test(a.crotal))).toBe(true);
    expect(new Set(censo.animales.map((a) => a.crotal)).size).toBe(censo.animales.length);
    expect(libres).toHaveLength(30);
    expect(libres[0]).toBe('ES030041205401');
  });

  it('busca por las 4 últimas cifras y distingue los repetidos', () => {
    const vaca = censo.animales[5];
    expect(buscarPorCifras(censo.animales, vaca.crotal.slice(-4)).map((a) => a.crotal)).toContain(vaca.crotal);
    // El ejemplo incluye dos vacas que acaban igual.
    const repetida = censo.animales[1].crotal.slice(-4);
    expect(buscarPorCifras(censo.animales, repetida)).toHaveLength(2);
    expect(resolverCrotal(repetida, censo.animales.map((a) => a.crotal))).toBe(repetida);
    expect(resolverCrotal(vaca.crotal.slice(-4), censo.animales.map((a) => a.crotal))).toBe(vaca.crotal);
    expect(buscarLibres(libres, '5412')).toEqual(['ES030041205412']);
  });

  it('nacimiento: el ternero entra y su crotal deja de estar libre; al borrar se deshace', () => {
    const g = { censo, libres };
    const r = { tipo: 'NACIMIENTO', fecha: '2026-11-30', crotales: ['ES030041205401'], datos: { Sexo: 'Hembra', Raza: 'Frisona', Madre: censo.animales[3].crotal } };
    const tras = efectoAlGuardar(g, r);
    expect(tras.libres).not.toContain('ES030041205401');
    expect(tras.censo.animales[0]).toMatchObject({ crotal: 'ES030041205401', sexo: 'Hembra', estado: 'ACTIVO' });
    const deshecho = efectoAlBorrar(tras, { ...r, hechoEnRemoWeb: false });
    expect(deshecho.libres).toContain('ES030041205401');
    expect(deshecho.censo.animales.find((a) => a.crotal === 'ES030041205401')).toBeUndefined();
  });

  it('matadero y venta dan de baja cuando se tramita la baja; ya no aparecen al buscar', () => {
    const vaca = censo.animales[7];
    // Al pedir la guía a matadero la vaca sigue en la ganadería; sale al tramitarse la baja.
    const pedida = efectoAlGuardar({ censo, libres }, { tipo: 'MATADERO', fecha: '2026-11-30', crotales: [vaca.crotal], datos: {} });
    expect(activos(pedida.censo.animales).some((a) => a.crotal === vaca.crotal)).toBe(true);
    const g = efectoVentaConfirmada(pedida, [vaca.crotal], true, 'MATADERO');
    expect(g.censo.animales.find((a) => a.crotal === vaca.crotal)).toMatchObject({ estado: 'BAJA', motivoBaja: 'Matadero' });
    expect(activos(g.censo.animales).some((a) => a.crotal === vaca.crotal)).toBe(false);
    expect(buscarPorCifras(g.censo.animales, vaca.crotal.slice(-4)).some((a) => a.crotal === vaca.crotal)).toBe(false);

    const otra = censo.animales[8];
    const vendida = efectoVentaConfirmada({ censo, libres }, [otra.crotal], true);
    expect(vendida.censo.animales.find((a) => a.crotal === otra.crotal)).toMatchObject({ estado: 'BAJA', motivoBaja: 'Vendido' });
    expect(efectoVentaConfirmada(vendida, [otra.crotal], false).censo.animales.find((a) => a.crotal === otra.crotal)?.estado).toBe('ACTIVO');
  });

  it('gemelos: entran los dos terneros con su sexo y gastan dos crotales libres', () => {
    const r = {
      tipo: 'NACIMIENTO',
      fecha: '2026-11-30',
      crotales: ['ES030041205401', 'ES030041205402'],
      datos: { Sexo: 'Hembra', 'Sexo 2.º ternero': 'Macho', Raza: 'Frisona', Madre: censo.animales[3].crotal, Gemelos: 'Sí' },
    };
    const tras = efectoAlGuardar({ censo, libres }, r);
    expect(tras.censo.animales.slice(0, 2).map((a) => [a.crotal, a.sexo])).toEqual([
      ['ES030041205401', 'Hembra'],
      ['ES030041205402', 'Macho'],
    ]);
    expect(tras.libres).toHaveLength(28);
    expect(efectoAlBorrar(tras, { ...r, hechoEnRemoWeb: false }).libres).toHaveLength(30);
  });

  it('compra: los animales entran; sacrificio de urgencia: baja', () => {
    const g0 = { censo, libres };
    const compra = {
      tipo: 'COMPRA',
      fecha: '2026-11-30',
      crotales: ['ES030077770001', 'ES030077770002'],
      datos: { Sexo: 'Hembra', Raza: 'Frisona' },
    };
    const tras = efectoAlGuardar(g0, compra);
    expect(buscarPorCifras(tras.censo.animales, '0001').map((a) => a.crotal)).toContain('ES030077770001');
    const deshecho = efectoAlBorrar(tras, { ...compra, hechoEnRemoWeb: false });
    expect(deshecho.censo.animales.some((a) => a.crotal === 'ES030077770002')).toBe(false);

    const vaca = censo.animales[20];
    const sac = efectoAlGuardar(g0, { tipo: 'SACRIFICIO', fecha: '2026-11-30', crotales: [vaca.crotal], datos: {} });
    expect(sac.censo.animales.find((a) => a.crotal === vaca.crotal)).toMatchObject({
      estado: 'BAJA',
      motivoBaja: 'Sacrificio de urgencia',
    });
  });
});
