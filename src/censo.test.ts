import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import { leerArchivoCenso } from './censo';
import { completarCrotal } from './util';

/** Excel con las columnas de RemoWeb → Consultas → Censo → Exportar. */
function excelCenso(): File {
  const hoja = XLSX.utils.aoa_to_sheet([
    ['Censo de la explotación ES330440000123'],
    [],
    ['Crotal', 'Crotal de la madre', 'Fecha de nacimiento', 'Sexo', 'Raza'],
    ['ES030041204521', 'ES030041201111', '12/03/2021', 'Hembra', 'Frisona'],
    ['ES 03 0041 203901', '', '05/06/2022', 'Hembra', 'Asturiana de los Valles'],
    ['ES030041204521', '', '', '', ''], // repetido
  ]);
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, 'Censo');
  const datos = XLSX.write(libro, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  return new File([datos], 'censo.xlsx');
}

describe('censo de RemoWeb', () => {
  it('lee crotales, sexo, raza y nacimiento sin repetir animales', async () => {
    const animales = await leerArchivoCenso(excelCenso());
    expect(animales).toHaveLength(2);
    expect(animales[0]).toEqual({
      crotal: 'ES030041204521',
      sexo: 'Hembra',
      raza: 'Frisona',
      nacimiento: '2021-03-12',
    });
    expect(animales[1].crotal).toBe('ES030041203901');
  });

  it('lee un CSV con fechas en formato español', async () => {
    const csv = new File(
      ['Crotal;Crotal de la madre;Fecha de nacimiento;Sexo;Raza\nES030041204521;;12/03/2021;Hembra;Frisona\n'],
      'censo.csv',
    );
    const [a] = await leerArchivoCenso(csv);
    expect(a).toEqual({ crotal: 'ES030041204521', sexo: 'Hembra', raza: 'Frisona', nacimiento: '2021-03-12' });
  });

  it('completa el crotal con las últimas cifras si solo un animal coincide', () => {
    const censo = ['ES030041204521', 'ES030041203901', 'ES030099994521'];
    expect(completarCrotal('3901', '', censo)).toBe('ES030041203901');
    // 4521 es ambiguo en el censo → se usa el prefijo guardado
    expect(completarCrotal('4521', '03004120', censo)).toBe('ES030041204521');
  });
});
