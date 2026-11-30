import { describe, expect, it } from 'vitest';
import { calcularAvisos } from './avisos';
import { gestionEjemplo } from './crotales';
import { ventasEjemplo } from './ganaderia';
import type { Registro } from './storage';
import { hoyIso } from './util';

const nacimiento = (fecha: string, hecho = false): Registro => ({
  id: 'n-' + fecha,
  tipo: 'NACIMIENTO',
  fecha,
  crotales: ['ES030041205401'],
  datos: {},
  creado: fecha,
  hechoEnRemoWeb: hecho,
});

describe('avisos de cosas pendientes', () => {
  it('cuenta ventas en marcha, trámites sin comunicar, crotales perdidos y pocos crotales', () => {
    const gestion = gestionEjemplo();
    gestion.perdidos.push({ id: 'p1', crotal: 'ES030041201539', oreja: 'DERECHA', fecha: hoyIso(), estado: 'PENDIENTE' });
    const avisos = calcularAvisos([...ventasEjemplo(), nacimiento(hoyIso()), nacimiento(hoyIso(-1), true)], gestion, 5);
    // 3 ventas + 1 nacimiento pendiente + 1 perdido + pocos crotales (el nacimiento comunicado no cuenta).
    // 9 ventas de ejemplo sin archivar (las de baja tramitada avisan de que falta archivarlas).
    expect(avisos).toHaveLength(12);
  });

  it('lo urgente (fuera de plazo) va primero', () => {
    const avisos = calcularAvisos([nacimiento(hoyIso()), nacimiento(hoyIso(-10))], gestionEjemplo(), 30);
    expect(avisos[0].prioridad).toBe(0);
    expect(avisos[0].detalle).toMatch(/Fuera de plazo/);
  });

  it('sin nada pendiente no hay avisos', () => {
    expect(calcularAvisos([], gestionEjemplo(), 30)).toHaveLength(0);
  });
});
