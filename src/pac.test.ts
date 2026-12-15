import { describe, expect, it } from 'vitest';
import type { AnimalCenso } from './censo';
import type { Parcela } from './cuaderno';
import { avisoPlazo, ayudasPac, campanaVigente, datosPac, ENTIDAD_PAC, mensajesTecnico, ugm } from './pac';
import { GRUPOS_TRAMITES } from './entidad';
import type { Registro } from './storage';

const hoy = '2027-03-01';
const vaca = (crotal: string, raza: string, nacimiento: string, sexo = 'Hembra'): AnimalCenso => ({ crotal, raza, nacimiento, sexo, estado: 'ACTIVO' });
const parcelas: Parcela[] = [
  { id: 'a', nombre: 'Prao', hectareas: 4, uso: 'PRADO' },
  { id: 'b', nombre: 'Monte', hectareas: 6, uso: 'PASTO' },
  { id: 'c', nombre: 'Maíz', hectareas: 2, uso: 'CULTIVO' },
];

describe('PAC y ayudas', () => {
  it('el plazo se anuncia 60 días antes y cuenta los días que quedan', () => {
    expect(campanaVigente('2026-12-15')).toBe(2027);
    expect(avisoPlazo('2026-12-15')).toEqual({ abierto: false, dias: 48, campana: 2027 });
    expect(avisoPlazo('2027-04-20')).toEqual({ abierto: true, dias: 10, campana: 2027 });
    expect(avisoPlazo('2027-07-01')).toBeNull();
  });

  it('calcula UGM, carga ganadera y posibles nodrizas (sin las lecheras ni las novillas)', () => {
    expect(ugm(vaca('x', 'Frisona', '2020-01-01'), hoy)).toBe(1);
    expect(ugm(vaca('x', 'Frisona', '2026-06-01'), hoy)).toBe(0.6);
    expect(ugm(vaca('x', 'Frisona', '2027-01-01'), hoy)).toBe(0.4);
    const animales = [
      vaca('ES1', 'Asturiana de los Valles', '2020-05-01'),
      vaca('ES2', 'Frisona', '2019-05-01'),
      vaca('ES3', 'Cruce', '2026-06-01'),
      vaca('ES4', 'Asturiana de la Montaña', '2021-05-01', 'Macho'),
    ];
    const registros = [{ tipo: 'NACIMIENTO', fecha: '2026-10-01', crotales: ['ES9'], datos: { Madre: 'ES1' } }] as unknown as Registro[];
    const d = datosPac(animales, parcelas, registros, hoy);
    expect(d.nodrizasPosibles.map((a) => a.crotal)).toEqual(['ES1']);
    expect(d.nodrizasConParto.map((a) => a.crotal)).toEqual(['ES1']);
    expect(d.haTotal).toBe(12);
    expect(d.haForrajera).toBe(10);
    expect(d.ugm).toBe(3.6);
    expect(d.carga).toBe(0.36);
    expect(d.autoctonas).toBe(2);
    const ayudas = Object.fromEntries(ayudasPac(d).map((a) => [a.id, a.cumple]));
    expect(ayudas).toMatchObject({ basica: 'CUMPLE', 'eco-pastoreo': 'CUMPLE', nodriza: 'CUMPLE', autoctonas: 'CUMPLE', jovenes: 'REVISA' });
  });

  it('los técnicos de la entidad colaboradora saludan y proponen cita dentro de la campaña', () => {
    expect(ENTIDAD_PAC).not.toMatch(/caja|banco/i);
    const [saludo, cita] = mensajesTecnico('2026-12-15');
    expect(saludo.texto).toContain('entidad colaboradora');
    expect(cita.cita).toBe('2027-02-08');
    expect(mensajesTecnico('2027-03-01')[1].cita! > '2027-03-01').toBe(true);
  });

  it('los otros trámites de la entidad tienen ids únicos, documentos y no nombran a ninguna entidad concreta', () => {
    const t = GRUPOS_TRAMITES.flatMap((g) => g.tramites);
    expect(new Set(t.map((x) => x.id)).size).toBe(t.length);
    for (const x of t) expect(x.documentos.length).toBeGreaterThan(0);
    expect(JSON.stringify(GRUPOS_TRAMITES)).not.toMatch(/caja rural/i);
  });
});
