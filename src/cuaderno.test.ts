import { describe, expect, it } from 'vitest';
import { avisosAbonado, balanceAnual, cuadernoCsv, cuadernoEjemplo, nitrogenoDe, obligaciones, queda, CONFIG_POR_DEFECTO } from './cuaderno';

describe('cuaderno de explotación', () => {
  it('pasa cubas, toneladas y sacos a kg de nitrógeno', () => {
    const cfg = CONFIG_POR_DEFECTO;
    const base = { id: 'x', fecha: '2026-03-01', parcelas: ['p'], metodo: 'TUBOS' as const };
    expect(nitrogenoDe({ ...base, producto: 'PURIN', cantidad: 2, unidad: 'cubas' }, cfg).organico).toBeCloseTo(70); // 20 m³ × 3,5
    expect(nitrogenoDe({ ...base, producto: 'ESTIERCOL', cantidad: 10, unidad: 't' }, cfg).organico).toBeCloseTo(50);
    expect(nitrogenoDe({ ...base, producto: 'MINERAL', cantidad: 4, unidad: 'sacos', riquezaN: 27 }, cfg).mineral).toBeCloseTo(54);
  });

  it('reparte un abonado entre sus parcelas por superficie y suma solo el año pedido', () => {
    const c = cuadernoEjemplo(new Date('2026-12-01'));
    c.abonados = [
      { id: 'a', fecha: '2026-04-01', parcelas: ['p-grande', 'p-llosa'], producto: 'PURIN', cantidad: 5, unidad: 'cubas', metodo: 'TUBOS' },
      { id: 'b', fecha: '2025-04-01', parcelas: ['p-grande'], producto: 'PURIN', cantidad: 5, unidad: 'cubas', metodo: 'TUBOS' },
    ];
    const b = balanceAnual(c, 2026);
    // 50 m³ × 3,5 = 175 kg N en 5 ha → 35 kg N/ha en las dos.
    expect(b.find((x) => x.parcela.id === 'p-grande')?.organicoHa).toBeCloseTo(35);
    expect(b.find((x) => x.parcela.id === 'p-llosa')?.organicoHa).toBeCloseTo(35);
    expect(b.find((x) => x.parcela.id === 'p-monte')?.abonados).toBe(0);
  });

  it('ganadería de prados y forraje: registro sí, plan de abonado no', () => {
    const o = obligaciones(cuadernoEjemplo());
    expect(o.hectareas).toBeCloseTo(13.5);
    expect(o.registro.obligado).toBe(true);
    expect(o.plan.obligado).toBe(false);
  });

  it('avisa del purín con abanico y de anotar tarde', () => {
    expect(avisosAbonado({ producto: 'PURIN', metodo: 'ABANICO', fecha: '2026-11-30' }, '2026-12-01')).toHaveLength(1);
    expect(avisosAbonado({ producto: 'PURIN', metodo: 'TUBOS', fecha: '2026-09-01' }, '2026-12-01')).toHaveLength(1);
    expect(avisosAbonado({ producto: 'PURIN', metodo: 'TUBOS', fecha: '2026-11-30' }, '2026-12-01')).toHaveLength(0);
  });

  it('el CSV lleva parcelas, abonados y tratamientos', () => {
    const csv = cuadernoCsv(cuadernoEjemplo());
    expect(csv).toContain('"Prao Grande"');
    expect(csv).toContain('ABONADOS');
    expect(csv).toContain('TRATAMIENTOS');
  });
});

describe('catálogo de productos', () => {
  it('lo que queda baja con cada uso y vuelve al borrarlo', () => {
    const c = cuadernoEjemplo();
    const nac = c.productos.find((p) => p.id === 'c-nac')!;
    expect(queda(c, nac)).toBe(12); // 20 sacos comprados, 8 echados
    c.abonados.push({ id: 'n', fecha: '2026-11-30', parcelas: ['p-maiz'], producto: 'MINERAL', productoId: 'c-nac', cantidad: 100, unidad: 'kg', metodo: 'ABONADORA', riquezaN: 27 });
    expect(queda(c, nac)).toBe(10); // 100 kg = 2 sacos de 50
    expect(queda(c, nac, 'n')).toBe(12); // al editar ese abonado no se cuenta
    const herbi = c.productos.find((p) => p.id === 'c-herbi')!;
    expect(queda(c, herbi)).toBeCloseTo(2.5);
  });
});
