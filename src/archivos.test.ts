import { describe, expect, it } from 'vitest';
import { buscarExpedientes, documentosDe, expedienteDe, numeroExpediente } from './archivos';
import { mataderoEjemplo, ventasEjemplo } from './ganaderia';
import type { Registro } from './storage';

const nacimiento: Registro = {
  id: 'abc123xyz',
  tipo: 'NACIMIENTO',
  fecha: '2026-11-20',
  crotales: ['ES030041205401'],
  datos: { Madre: 'ES030041203901', Sexo: 'Hembra' },
  creado: '2026-11-20T10:00:00Z',
  hechoEnRemoWeb: false,
};
const todos = [nacimiento, ...ventasEjemplo(), ...mataderoEjemplo()];

describe('archivos RemoWeb', () => {
  it('cada trámite es un expediente con número estable', () => {
    expect(numeroExpediente(nacimiento)).toBe('RW-2026-123XYZ');
    expect(expedienteDe(nacimiento).estado).toBe('Pendiente de enviar');
  });

  it('una venta tiene un documento por cada paso dado', () => {
    const v = ventasEjemplo().find((r) => r.estadoVenta === 'BAJA_CONFIRMADA')!;
    expect(documentosDe(v).map((d) => d.nombre)).toEqual([
      'Solicitud de guía de movimiento',
      'Guía de movimiento aprobada',
      'Confirmación de salida del animal',
      'Justificante de baja',
    ]);
  });

  it('busca por las últimas cifras del crotal, por CEA, por expediente y por mercado', () => {
    expect(buscarExpedientes(todos, '5401').map((c) => c.expediente.registro.id)).toEqual(['abc123xyz']);
    expect(buscarExpedientes(todos, '3901')[0].donde[0]).toContain('Madre');
    expect(buscarExpedientes(todos, 'ES330260000123').length).toBeGreaterThan(0);
    expect(buscarExpedientes(todos, 'rw-2026-123xyz')).toHaveLength(1);
    expect(buscarExpedientes(todos, 'pola de siero').every((c) => c.expediente.registro.tipo === 'VENTA')).toBe(true);
    expect(buscarExpedientes(todos, '')).toHaveLength(todos.length);
  });
});
