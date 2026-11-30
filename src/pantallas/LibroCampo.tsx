import { useState } from 'react';
import { Icono } from '../iconos';
import { descargarArchivo } from '../remoweb';
import type { Registro } from '../storage';
import { fechaBonita, hoyIso } from '../util';
import { conTramite, estadoDe, infoEstado } from '../ventas';
import { Cabecera, Cuerpo, Opciones, Pantalla } from '../ui';
import { GRUPO_TIPO, ICONO_TIPO, NOMBRE_GRUPO, NOMBRE_MODO, NOMBRE_TIPO, type Grupo } from './textos';

type Filtro = Grupo | 'TODO';

/** Detalle corto de cada registro para el libro. */
export function detalleLibro(r: Registro): string {
  const d = r.datos;
  switch (r.tipo) {
    case 'NACIMIENTO':
      return [d.Sexo, d.Raza, d.Madre && `madre …${d.Madre.slice(-4)}`].filter(Boolean).join(' · ');
    case 'COMPRA':
      return [d.Procedencia ?? d['Explotación origen'], d.Raza].filter(Boolean).join(' · ');
    case 'VENTA':
      return d.Mercado ?? d.Comprador ?? d['Explotación destino'] ?? '';
    case 'MATADERO':
      return d.Matadero ?? '';
    case 'DESAPARICION':
      return [d.Concejo, d.Lugar].filter(Boolean).join(' · ');
    case 'SACRIFICIO':
      return [d.Motivo, d['CEA matadero']].filter(Boolean).join(' · ');
  }
}

/** Situación del trámite con RemoWeb. */
function situacion(r: Registro): string {
  if (conTramite(r)) return infoEstado(estadoDe(r)).corto;
  return r.hechoEnRemoWeb ? 'Comunicado' : 'Pendiente';
}

const mes = (fecha: string) =>
  new Date(fecha + 'T00:00:00').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

/** CSV con «;» para abrirlo directamente en Excel en español. */
function libroCsv(registros: Registro[]): string {
  const campo = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const filas = registros.map((r) =>
    [
      r.fecha,
      NOMBRE_GRUPO[GRUPO_TIPO[r.tipo]],
      NOMBRE_TIPO[r.tipo] + (r.modo ? ` · ${NOMBRE_MODO[r.modo] ?? r.modo}` : ''),
      r.crotales.join(' '),
      detalleLibro(r),
      Object.entries(r.datos)
        .map(([k, v]) => `${k}: ${v}`)
        .join(' | '),
      situacion(r),
    ]
      .map(campo)
      .join(';'),
  );
  return '﻿' + ['Fecha;Grupo;Trámite;Crotales;Detalle;Datos;Situación', ...filas].join('\r\n');
}

/** Libro de campo: todo lo registrado (altas, bajas y movimientos) por orden de fecha. */
export function LibroCampo({
  registros,
  onVer,
  onVolver,
  titulo = 'Libro de campo',
  limite,
}: {
  registros: Registro[];
  onVer: (id: string) => void;
  onVolver: () => void;
  titulo?: string;
  /** «Últimos movimientos»: solo las N anotaciones más recientes y sin descarga. */
  limite?: number;
}) {
  const [filtro, setFiltro] = useState<Filtro>('TODO');
  const ordenados = [...registros].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creado.localeCompare(a.creado));
  const filtrados = filtro === 'TODO' ? ordenados : ordenados.filter((r) => GRUPO_TIPO[r.tipo] === filtro);
  const lista = limite ? filtrados.slice(0, limite) : filtrados;
  const cuenta = (g: Grupo) => registros.filter((r) => GRUPO_TIPO[r.tipo] === g).length;

  // Agrupado por meses.
  const meses: { mes: string; registros: Registro[] }[] = [];
  for (const r of lista) {
    const m = mes(r.fecha);
    const ultimo = meses[meses.length - 1];
    if (ultimo?.mes === m) ultimo.registros.push(r);
    else meses.push({ mes: m, registros: [r] });
  }

  return (
    <Pantalla>
      <Cabecera
        titulo={titulo}
        subtitulo={limite ? `Las ${Math.min(limite, registros.length)} más recientes` : `${registros.length} anotaciones`}
        onVolver={onVolver}
      />
      <Cuerpo>
        <Opciones
          columnas={2}
          valor={filtro}
          onCambio={setFiltro}
          opciones={[
            { valor: 'TODO', texto: `Todo (${registros.length})` },
            { valor: 'ALTAS', texto: `Altas (${cuenta('ALTAS')})` },
            { valor: 'BAJAS', texto: `Bajas (${cuenta('BAJAS')})` },
            { valor: 'MOVIMIENTOS', texto: `Movimientos (${cuenta('MOVIMIENTOS')})` },
          ]}
        />

        {lista.length === 0 ? (
          <p className="rounded-xl border border-linea p-4 text-base text-gris">Todavía no hay nada anotado.</p>
        ) : (
          meses.map((m) => (
            <section key={m.mes} className="flex flex-col gap-2">
              <h2 className="text-base font-semibold tracking-wide text-gris uppercase">{m.mes}</h2>
              <ul className="divide-y divide-linea overflow-hidden rounded-xl border border-linea">
                {m.registros.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => onVer(r.id)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-fondo"
                    >
                      <span className="flex w-9 shrink-0 flex-col items-center leading-tight">
                        <span className="text-xl font-bold">{r.fecha.slice(8, 10)}</span>
                        <span className="text-xs text-gris uppercase">{fechaBonita(r.fecha).split(' ').pop()}</span>
                      </span>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marca text-amarillo">
                        <Icono nombre={ICONO_TIPO[r.tipo]} className="h-5 w-5" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-base leading-tight font-semibold">
                          {NOMBRE_TIPO[r.tipo]}
                          {r.modo ? <span className="font-normal text-gris"> · {NOMBRE_MODO[r.modo]}</span> : null}
                        </span>
                        <span className="truncate text-sm">
                          <span className="font-mono font-semibold">{r.crotales.map((c) => '…' + c.slice(-4)).join(' ')}</span>
                          <span className="text-gris"> · {situacion(r)}</span>
                        </span>
                        <span className="truncate text-sm text-gris">{detalleLibro(r)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}

        {!limite && registros.length > 0 && (
          <button
            type="button"
            onClick={() => descargarArchivo(`libro-de-campo-${hoyIso()}.csv`, libroCsv(ordenados), 'text/csv;charset=utf-8')}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro"
          >
            <Icono nombre="bajar" className="h-6 w-6" />
            Descargar libro (Excel)
          </button>
        )}
      </Cuerpo>
    </Pantalla>
  );
}
