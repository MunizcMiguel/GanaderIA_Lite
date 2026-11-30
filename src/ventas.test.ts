import { describe, expect, it } from 'vitest';
import type { Registro } from './storage';
import { accionGanadero, archivarVenta, avanzarVenta, estadoDe, retrocederVenta, ventaArchivada, ventaCerrada } from './ventas';

const venta = (extra: Partial<Registro> = {}): Registro => ({
  id: 'v1',
  tipo: 'VENTA',
  modo: 'MERCADO',
  fecha: '2026-11-30',
  crotales: ['ES030041203901'],
  datos: { Mercado: 'Pola de Siero' },
  creado: '2026-11-30T10:00:00Z',
  hechoEnRemoWeb: false,
  estadoVenta: 'GUIA_TRAMITE',
  pasos: [{ estado: 'GUIA_TRAMITE', fecha: '2026-11-30' }],
  ...extra,
});

describe('trámite de una venta', () => {
  it('recorre los 4 estados; con la baja tramitada queda cerrada y se archiva', () => {
    let v = venta();
    expect(ventaCerrada(v)).toBe(false);
    expect(archivarVenta(v)).toBe(v);
    v = avanzarVenta(v);
    expect(estadoDe(v)).toBe('GUIA_APROBADA');
    v = avanzarVenta(v);
    expect(estadoDe(v)).toBe('ENVIADA');
    expect(v.hechoEnRemoWeb).toBe(false);
    v = avanzarVenta(v);
    expect(estadoDe(v)).toBe('BAJA_CONFIRMADA');
    expect(v.hechoEnRemoWeb).toBe(true);
    expect(ventaCerrada(v)).toBe(true);
    expect(ventaArchivada(v)).toBe(false);
    const archivada = archivarVenta(v);
    expect(ventaArchivada(archivada)).toBe(true);
    expect(ventaCerrada(archivada)).toBe(false);
    expect(v.pasos?.map((p) => p.estado)).toEqual(['GUIA_TRAMITE', 'GUIA_APROBADA', 'ENVIADA', 'BAJA_CONFIRMADA']);
    // No hay más pasos después de la baja.
    expect(avanzarVenta(v)).toBe(v);
  });

  it('el ganadero solo confirma la salida (guía aprobada) y archiva (baja tramitada)', () => {
    expect(accionGanadero('GUIA_TRAMITE')).toBeNull();
    expect(accionGanadero('GUIA_APROBADA')).toBe('CONFIRMAR_SALIDA');
    expect(accionGanadero('ENVIADA')).toBeNull();
    expect(accionGanadero('BAJA_CONFIRMADA')).toBe('ARCHIVAR');
  });

  it('deshacer vuelve al paso anterior y saca la venta del histórico', () => {
    const terminada = avanzarVenta(avanzarVenta(avanzarVenta(venta())));
    const v = retrocederVenta(terminada);
    expect(estadoDe(v)).toBe('ENVIADA');
    expect(v.hechoEnRemoWeb).toBe(false);
    expect(v.pasos).toHaveLength(3);
  });

  it('las ventas guardadas antes de existir los estados se deducen', () => {
    expect(estadoDe(venta({ estadoVenta: undefined }))).toBe('GUIA_TRAMITE');
    expect(estadoDe(venta({ estadoVenta: undefined, hechoEnRemoWeb: true }))).toBe('BAJA_CONFIRMADA');
  });
});

describe('siglas del comprador o mercado', () => {
  it('saca 5 letras legibles', async () => {
    const { siglasDestino } = await import('./ventas');
    const conDatos = (datos: Record<string, string>) => venta({ datos });
    expect(siglasDestino(conDatos({ Mercado: 'Pola de Siero' }))).toBe('POLAS');
    expect(siglasDestino(conDatos({ Mercado: 'Torrelavega' }))).toBe('TORRE');
    expect(siglasDestino(conDatos({ Mercado: 'Silleda (Central Agropecuaria de Galicia)' }))).toBe('SILLE');
    expect(siglasDestino(conDatos({ Comprador: 'Casa Pepín', 'Explotación destino': 'ES330440000123' }))).toBe('PEPIN');
    expect(siglasDestino(conDatos({ 'Explotación destino': 'ES330440000123' }))).toBe('00123');
  });
});
