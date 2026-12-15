import { describe, expect, it } from 'vitest';
import { mensajesEjemplo, noLeidos, pendientes, resumenTemas, TEMAS, type EstadoMensajes } from './mensajes';

const vacio: EstadoMensajes = { leidos: [], resueltos: [], respuestas: {} };

describe('mensajes de la Administración', () => {
  const ms = mensajesEjemplo();

  it('cada canal temático tiene mensajes y todos empiezan sin leer', () => {
    for (const t of TEMAS) expect(ms.some((m) => m.tema === t.id)).toBe(true);
    expect(noLeidos(ms, vacio)).toBe(ms.length);
    expect(new Set(ms.map((m) => m.id)).size).toBe(ms.length);
  });

  it('lo que pide hacer algo deja de estar pendiente al resolverlo o contestarlo', () => {
    const antes = pendientes(ms, vacio);
    expect(antes.length).toBeGreaterThan(0);
    expect(antes.every((m) => m.tipo === 'ACCION')).toBe(true);
    const [a, b] = antes;
    const e: EstadoMensajes = { ...vacio, resueltos: [a.id], respuestas: { [b.id]: { texto: 'Vale', fecha: '2026-01-01', hora: '10:00' } } };
    expect(pendientes(ms, e).map((m) => m.id)).not.toContain(a.id);
    expect(pendientes(ms, e).map((m) => m.id)).not.toContain(b.id);
    expect(pendientes(ms, e)).toHaveLength(antes.length - 2);
  });

  it('la bandeja va del canal con el mensaje más reciente al más antiguo', () => {
    const r = resumenTemas(ms, vacio);
    expect(r).toHaveLength(TEMAS.length);
    const claves = r.map((x) => `${x.ultimo!.fecha} ${x.ultimo!.hora}`);
    expect([...claves].sort().reverse()).toEqual(claves);
    const leidos = resumenTemas(ms, { ...vacio, leidos: ms.map((m) => m.id) });
    expect(leidos.every((x) => x.sinLeer === 0)).toBe(true);
  });
});
