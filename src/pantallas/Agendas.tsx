import { useState } from 'react';
import { buscarContactos, ceaValido, normalizarCea, type Contacto } from '../agenda';
import { Icono, type NombreIcono } from '../iconos';
import {
  buscarTransportes,
  detalleTransporte,
  sirentraValido,
  transporteVacio,
  type DatosTransporte,
  type Transporte,
} from '../transportes';
import { Cabecera, Cuerpo, Opciones, Pantalla, Texto } from '../ui';
import { normalizar } from '../voz';
import { TRANSPORTE_VACIO } from './CampoTransporte';

type Pestana = 'PARTICULAR' | 'MERCADO' | 'TRANSPORTES';

interface Elemento {
  id: string;
  nombre: string;
  detalle: string;
}

const BOTON =
  'flex h-14 items-center justify-center gap-2 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro disabled:bg-linea disabled:text-gris disabled:shadow-none';

/** Lista con buscador y borrado (con confirmación). */
function Lista({
  elementos,
  icono,
  vacia,
  onBorrar,
}: {
  elementos: Elemento[];
  icono: NombreIcono;
  vacia: string;
  onBorrar: (id: string) => void;
}) {
  const [texto, setTexto] = useState('');
  const [aBorrar, setABorrar] = useState<string | null>(null);
  const t = normalizar(texto);
  const filtrados = elementos.filter((e) => !t || normalizar(e.nombre + ' ' + e.detalle).includes(t));

  if (elementos.length === 0) return <p className="rounded-xl border border-linea p-4 text-base text-gris">{vacia}</p>;

  return (
    <div className="flex flex-col gap-2">
      {elementos.length > 4 && (
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar"
          aria-label="Buscar en la agenda"
          className="h-12 w-full rounded-lg border border-linea px-4 text-lg outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
        />
      )}
      <ul className="divide-y divide-linea rounded-xl border border-linea">
        {filtrados.map((e) => (
          <li key={e.id} className="flex items-center gap-3 px-4 py-3">
            <Icono nombre={icono} className="h-6 w-6 shrink-0 text-marca" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-lg font-semibold">{e.nombre}</span>
              <span className="truncate font-mono text-sm text-gris">{e.detalle}</span>
            </span>
            {aBorrar === e.id ? (
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onBorrar(e.id)}
                  className="h-11 rounded-lg bg-alerta px-3 text-base font-semibold text-white"
                >
                  Borrar
                </button>
                <button type="button" onClick={() => setABorrar(null)} className="h-11 rounded-lg border border-linea px-3 text-base">
                  No
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setABorrar(e.id)}
                aria-label={`Borrar ${e.nombre}`}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-gris active:bg-fondo"
              >
                <Icono nombre="cerrar" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function NuevoContacto({ tipo, onGuardar }: { tipo: Contacto['tipo']; onGuardar: (c: Omit<Contacto, 'id' | 'usado'>) => void }) {
  const [nombre, setNombre] = useState('');
  const [cea, setCea] = useState('');
  const ceaNorm = normalizarCea(cea);
  // El CEA es obligatorio en compradores; en mercados es opcional.
  const valido = nombre.trim() !== '' && (tipo === 'MERCADO' ? !ceaNorm || ceaValido(ceaNorm) : ceaValido(ceaNorm));
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-linea p-4">
      <h2 className="text-lg font-bold">{tipo === 'PARTICULAR' ? 'Añadir comprador' : 'Añadir mercado'}</h2>
      <Texto valor={nombre} onCambio={setNombre} placeholder={tipo === 'PARTICULAR' ? 'Nombre (ej. Casa Pepín)' : 'Nombre del mercado'} />
      <Texto
        valor={cea}
        onCambio={(v) => setCea(v.toUpperCase())}
        placeholder={tipo === 'PARTICULAR' ? 'CEA: ES33...' : 'CEA (opcional): ES33...'}
      />
      {cea.trim() !== '' && !ceaValido(ceaNorm) && <p className="text-sm text-alerta">El CEA es «ES» seguido de 12 cifras.</p>}
      <button
        type="button"
        className={BOTON}
        disabled={!valido}
        onClick={() => {
          onGuardar({ tipo, nombre: nombre.trim(), cea: ceaNorm });
          setNombre('');
          setCea('');
        }}
      >
        <Icono nombre="altas" className="h-6 w-6" />
        Añadir
      </button>
    </section>
  );
}

function NuevoTransporte({ onGuardar }: { onGuardar: (t: DatosTransporte) => void }) {
  const [t, setT] = useState<DatosTransporte>(TRANSPORTE_VACIO);
  const cambiar = (campo: keyof DatosTransporte, v: string) => setT({ ...t, [campo]: v });
  const sirentraMal = t.sirentra.trim() !== '' && !sirentraValido(t.sirentra);
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-linea p-4">
      <h2 className="text-lg font-bold">Añadir transporte</h2>
      <Texto valor={t.nombre} onCambio={(v) => cambiar('nombre', v)} placeholder="Nombre (ej. Transportes Ramón)" />
      <Texto valor={t.sirentra} onCambio={(v) => cambiar('sirentra', v.toUpperCase())} placeholder="SIRENTRA: ATES03330000026" />
      {sirentraMal && <p className="text-sm text-alerta">El SIRENTRA es «ATES» seguido de 11 cifras.</p>}
      <div className="grid grid-cols-2 gap-2">
        <Texto valor={t.matricula} onCambio={(v) => cambiar('matricula', v.toUpperCase())} placeholder="Matrícula" />
        <Texto valor={t.bastidor} onCambio={(v) => cambiar('bastidor', v.toUpperCase())} placeholder="Nº bastidor" />
      </div>
      <button
        type="button"
        className={BOTON}
        disabled={transporteVacio(t) || sirentraMal}
        onClick={() => {
          onGuardar(t);
          setT(TRANSPORTE_VACIO);
        }}
      >
        <Icono nombre="altas" className="h-6 w-6" />
        Añadir
      </button>
    </section>
  );
}

/** Agendas: compradores, mercados y transportes guardados. */
export function Agendas({
  agenda,
  transportes,
  onGuardarContacto,
  onBorrarContacto,
  onGuardarTransporte,
  onBorrarTransporte,
  onVolver,
}: {
  agenda: Contacto[];
  transportes: Transporte[];
  onGuardarContacto: (c: Omit<Contacto, 'id' | 'usado'>) => void;
  onBorrarContacto: (id: string) => void;
  onGuardarTransporte: (t: DatosTransporte) => void;
  onBorrarTransporte: (id: string) => void;
  onVolver: () => void;
}) {
  const [pestana, setPestana] = useState<Pestana>('PARTICULAR');
  const compradores = buscarContactos(agenda, 'PARTICULAR');
  const mercados = buscarContactos(agenda, 'MERCADO');
  const comoLista = (cs: Contacto[]): Elemento[] => cs.map((c) => ({ id: c.id, nombre: c.nombre, detalle: c.cea || 'Sin CEA' }));

  return (
    <Pantalla>
      <Cabecera titulo="Agendas" onVolver={onVolver} />
      <Cuerpo>
        <Opciones
          columnas={3}
          valor={pestana}
          onCambio={setPestana}
          opciones={[
            { valor: 'PARTICULAR', texto: `Compradores (${compradores.length})` },
            { valor: 'MERCADO', texto: `Mercados (${mercados.length})` },
            { valor: 'TRANSPORTES', texto: `Transportes (${transportes.length})` },
          ]}
        />

        {pestana === 'TRANSPORTES' ? (
          <>
            <Lista
              elementos={buscarTransportes(transportes).map((t) => ({ id: t.id, nombre: t.nombre, detalle: detalleTransporte(t) }))}
              icono="matadero"
              vacia="Aún no hay transportes. Se guardan al hacer una venta o salida a matadero, o añádelos aquí."
              onBorrar={onBorrarTransporte}
            />
            <NuevoTransporte onGuardar={onGuardarTransporte} />
          </>
        ) : (
          <>
            <Lista
              elementos={comoLista(pestana === 'PARTICULAR' ? compradores : mercados)}
              icono={pestana === 'PARTICULAR' ? 'particular' : 'mercado'}
              vacia={
                pestana === 'PARTICULAR'
                  ? 'Aún no hay compradores. Se guardan al vender a un particular, o añádelos aquí.'
                  : 'Aún no hay mercados guardados. Se guardan al vender en un mercado con su CEA, o añádelos aquí.'
              }
              onBorrar={onBorrarContacto}
            />
            <NuevoContacto key={pestana} tipo={pestana} onGuardar={onGuardarContacto} />
          </>
        )}
      </Cuerpo>
    </Pantalla>
  );
}
