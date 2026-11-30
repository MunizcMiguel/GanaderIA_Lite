import { useState } from 'react';
import { useCenso } from '../censo';
import { activos, edadTexto } from '../ganaderia';
import { Cabecera, Cuerpo, Opciones, Pantalla } from '../ui';
import { normalizar } from '../voz';

type Vista = 'ACTIVOS' | 'BAJAS' | 'LIBRES';

/** Registro de todos los animales de la ganadería y de los crotales sin asignar. */
export function MiGanaderia({ onVolver }: { onVolver: () => void }) {
  const { animales, libres } = useCenso();
  const [vista, setVista] = useState<Vista>('ACTIVOS');
  const [texto, setTexto] = useState('');
  const t = normalizar(texto);
  const vivos = activos(animales);
  const bajas = animales.filter((a) => a.estado === 'BAJA');
  const lista = (vista === 'ACTIVOS' ? vivos : bajas).filter(
    (a) => !t || a.crotal.toLowerCase().includes(t) || normalizar(a.nombre ?? '').includes(t) || normalizar(a.raza ?? '').includes(t),
  );
  const libresFiltrados = libres.filter((c) => !t || c.toLowerCase().includes(t));

  return (
    <Pantalla>
      <Cabecera titulo="Mi ganadería" subtitulo={`${vivos.length} animales · ${libres.length} crotales sin asignar`} onVolver={onVolver} />
      <Cuerpo>
        <Opciones
          columnas={3}
          valor={vista}
          onCambio={setVista}
          opciones={[
            { valor: 'ACTIVOS', texto: `Activos (${vivos.length})` },
            { valor: 'BAJAS', texto: `Bajas (${bajas.length})` },
            { valor: 'LIBRES', texto: `Crotales (${libres.length})` },
          ]}
        />
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={vista === 'LIBRES' ? 'Buscar crotal' : 'Buscar por cifras, nombre o raza'}
          aria-label="Buscar en mi ganadería"
          className="h-14 w-full rounded-lg border border-linea px-4 text-xl outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
        />

        {vista === 'LIBRES' ? (
          libresFiltrados.length === 0 ? (
            <p className="text-base text-gris">No hay crotales sin asignar.</p>
          ) : (
            <ul className="divide-y divide-linea rounded-xl border border-linea">
              {libresFiltrados.map((c) => (
                <li key={c} className="flex items-baseline justify-between px-4 py-3">
                  <span className="font-mono text-xl font-bold">…{c.slice(-4)}</span>
                  <span className="font-mono text-sm text-gris">{c}</span>
                </li>
              ))}
            </ul>
          )
        ) : lista.length === 0 ? (
          <p className="text-base text-gris">No hay animales{texto ? ' con esa búsqueda' : ''}.</p>
        ) : (
          <ul className="divide-y divide-linea rounded-xl border border-linea">
            {lista.map((a) => (
              <li key={a.crotal} className="flex items-center gap-3 px-4 py-3">
                <span className="w-20 shrink-0 font-mono text-xl font-bold">…{a.crotal.slice(-4)}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-base font-semibold">
                    {a.nombre ?? (a.sexo === 'Macho' ? 'Ternero' : 'Ternera')}
                    <span className="font-normal text-gris"> · {a.raza ?? 'Sin raza'}</span>
                  </span>
                  <span className="truncate text-sm text-gris">
                    {[a.sexo, edadTexto(a.nacimiento), a.estado === 'BAJA' ? a.motivoBaja : undefined].filter(Boolean).join(' · ')}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Cuerpo>
    </Pantalla>
  );
}
