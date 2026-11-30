import { useState } from 'react';
import type { Contacto } from '../agenda';
import { detalleTransporte, type Transporte } from '../transportes';
import { CONCEJOS_ASTURIAS } from '../datos';
import { Icono } from '../iconos';
import type { Ajustes as TAjustes } from '../storage';
import { Cabecera, Campo, Cuerpo, Pantalla, Selector, Texto } from '../ui';

interface Elemento {
  id: string;
  nombre: string;
  detalle: string;
}

function ListaAgenda({
  titulo,
  contactos,
  onBorrar,
  vacia = 'Vacía. Se rellena al guardar una venta con la casilla «Guardar en la agenda».',
}: {
  titulo: string;
  contactos: Elemento[];
  onBorrar: (id: string) => void;
  vacia?: string;
}) {
  const [aBorrar, setABorrar] = useState<string | null>(null);
  return (
    <Campo titulo={titulo}>
      {contactos.length === 0 ? (
        <p className="rounded-lg border border-linea p-4 text-base text-gris">
          {vacia}
        </p>
      ) : (
        <ul className="divide-y divide-linea rounded-lg border border-linea">
          {contactos.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-4 py-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-lg font-semibold">{c.nombre}</span>
                <span className="truncate font-mono text-sm text-gris">{c.detalle}</span>
              </span>
              {aBorrar === c.id ? (
                <span className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onBorrar(c.id)}
                    className="h-11 rounded-lg bg-alerta px-3 text-base font-semibold text-white"
                  >
                    Borrar
                  </button>
                  <button
                    type="button"
                    onClick={() => setABorrar(null)}
                    className="h-11 rounded-lg border border-linea px-3 text-base"
                  >
                    No
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setABorrar(c.id)}
                  aria-label={`Borrar ${c.nombre} de la agenda`}
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-gris active:bg-fondo"
                >
                  <Icono nombre="cerrar" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Campo>
  );
}

const comoLista = (cs: Contacto[]): Elemento[] =>
  cs.map((c) => ({ id: c.id, nombre: c.nombre, detalle: c.cea || 'Sin CEA' }));

export function Ajustes({
  ajustes,
  agenda,
  onBorrarContacto,
  transportes,
  onBorrarTransporte,
  onGuardar,
  onVolver,
  totalAnimales,
  totalLibres,
  onVerGanaderia,
}: {
  ajustes: TAjustes;
  agenda: Contacto[];
  onBorrarContacto: (id: string) => void;
  transportes: Transporte[];
  onBorrarTransporte: (id: string) => void;
  onGuardar: (a: TAjustes) => void;
  onVolver: () => void;
  totalAnimales: number;
  totalLibres: number;
  onVerGanaderia: () => void;
}) {
  const [concejo, setConcejo] = useState(ajustes.concejo);
  const [prefijo, setPrefijo] = useState(ajustes.prefijoCrotal);

  return (
    <Pantalla>
      <Cabecera titulo="Ajustes" onVolver={onVolver} />
      <Cuerpo>
        <button
          type="button"
          onClick={onVerGanaderia}
          className="flex items-center gap-4 rounded-2xl bg-marca px-5 py-4 text-left text-amarillo shadow-md active:bg-marca-oscuro"
        >
          <Icono nombre="nacimiento" className="h-10 w-10 shrink-0" />
          <span className="flex flex-1 flex-col">
            <span className="text-xl font-bold">Mi ganadería</span>
            <span className="text-sm text-white/80">
              {totalAnimales} animales · {totalLibres} crotales sin asignar
            </span>
          </span>
          <Icono nombre="derecha" className="h-6 w-6 shrink-0" />
        </button>

        <Campo titulo="Concejo de la ganadería" ayuda="Se pone solo en las desapariciones.">
          <Selector valor={concejo} onCambio={setConcejo} opciones={CONCEJOS_ASTURIAS} vacio="Sin elegir" />
        </Campo>

        <Campo
          titulo="Inicio de tus crotales"
          ayuda="Las 8 primeras cifras tras «ES» (p. ej. 03004512). Así solo escribes las 4 últimas. Se rellena solo al guardar el primer crotal completo."
        >
          <Texto valor={prefijo} onCambio={(v) => setPrefijo(v.replace(/\D/g, '').slice(0, 8))} placeholder="03004512" numerico />
        </Campo>

        <button
          type="button"
          onClick={() => onGuardar({ ...ajustes, concejo, prefijoCrotal: prefijo })}
          className="h-14 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro"
        >
          Guardar
        </button>

        <h2 className="flex items-center gap-2 border-t border-linea pt-6 text-xl font-extrabold">
          <Icono nombre="agenda" className="h-6 w-6 text-marca" /> Agenda
        </h2>
        <ListaAgenda
          titulo="Compradores"
          contactos={comoLista(agenda.filter((c) => c.tipo === 'PARTICULAR'))}
          onBorrar={onBorrarContacto}
        />
        <ListaAgenda
          titulo="Mercados"
          contactos={comoLista(agenda.filter((c) => c.tipo === 'MERCADO'))}
          onBorrar={onBorrarContacto}
        />

        <h2 className="flex items-center gap-2 border-t border-linea pt-6 text-xl font-extrabold">
          <Icono nombre="matadero" className="h-6 w-6 text-marca" /> Transportes
        </h2>
        <ListaAgenda
          titulo="Guardados"
          contactos={transportes.map((t) => ({ id: t.id, nombre: t.nombre, detalle: detalleTransporte(t) }))}
          onBorrar={onBorrarTransporte}
          vacia="Vacía. Se rellena al guardar una venta con la casilla «Guardar este transporte»."
        />
      </Cuerpo>
    </Pantalla>
  );
}
