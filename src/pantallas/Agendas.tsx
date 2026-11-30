import { useState } from 'react';
import { buscarContactos, ceaValido, normalizarCea, type Contacto } from '../agenda';
import { Icono, type NombreIcono } from '../iconos';
import type { Transportista } from '../transportes';
import { Cabecera, Cuerpo, Opciones, Pantalla, Texto } from '../ui';
import { normalizar } from '../voz';
import {
  cargarMataderosPropios,
  cargarMercadosPropios,
  cargarUsosDe,
  guardarMataderosPropios,
  guardarMercadosPropios,
  MATADEROS_BASE,
} from '../mataderos';
import { PanelTransportistas } from './CampoTransporte';
import { CONFIG_MERCADO, MERCADOS_LUGAR } from './SelectorMercado';
import { VentanaLugares, type ConfigLugar, type LugarInfo } from './SelectorLugar';

type Pestana = 'PARTICULAR' | 'MERCADO' | 'MATADERO' | 'TRANSPORTES';

interface Elemento {
  id: string;
  nombre: string;
  detalle: string;
  /** Los de las listas oficiales no se borran; solo los añadidos por el ganadero. */
  borrable?: boolean;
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
              <span className={`truncate text-sm text-gris ${/^ESd/.test(e.detalle) ? 'font-mono' : ''}`}>{e.detalle}</span>
            </span>
            {e.borrable === false ? null : aBorrar === e.id ? (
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

const CONFIG_MATADERO: ConfigLugar = {
  campo: 'Matadero',
  tituloVentana: 'Mataderos de España',
  textoElegir: 'Elegir matadero',
  nombre: 'matadero',
  iconoVacio: 'matadero',
  placeholderNombre: 'Nombre del matadero',
  pedirProvincia: true,
  provinciaPorDefecto: 'Asturias',
  localidadObligatoria: true,
  ceaObligatorio: false,
};

/** «Pola de Siero (Asturias) · CEA ES33…» / «Noreña (Asturias) · RGSEAA 10.…» y el aviso, si lo hay. */
function detalleLugar(l: LugarInfo): string {
  return [
    [l.localidad, l.provincia && `(${l.provincia})`].filter(Boolean).join(' '),
    l.cea ? `CEA ${l.cea}` : l.rgseaa ? `RGSEAA ${l.rgseaa}` : '',
    l.nota ?? '',
  ]
    .filter(Boolean)
    .join(' · ');
}

/**
 * Agenda de mercados o de mataderos: la lista completa (oficial + añadidos), con buscador, y la ventana
 * de siempre para verlos en el mapa, ordenarlos por cercanía y añadir uno nuevo.
 */
function AgendaLugares({
  tipo,
  agenda,
  onBorrarContacto,
}: {
  tipo: 'MERCADO' | 'MATADERO';
  agenda: Contacto[];
  onBorrarContacto: (id: string) => void;
}) {
  const esMercado = tipo === 'MERCADO';
  const [propios, setPropios] = useState<LugarInfo[]>(esMercado ? cargarMercadosPropios : cargarMataderosPropios);
  const [ventana, setVentana] = useState(false);
  const guardarPropios = (l: LugarInfo[]) => {
    (esMercado ? guardarMercadosPropios : guardarMataderosPropios)(l);
    setPropios(l);
  };
  const base: LugarInfo[] = esMercado ? MERCADOS_LUGAR : MATADEROS_BASE;
  // Mercados: el CEA que el ganadero guardó en la agenda se muestra junto al mercado.
  const guardados = esMercado ? buscarContactos(agenda, 'MERCADO') : [];
  const ceaDe = (nombre: string) => guardados.find((c) => c.nombre === nombre)?.cea;
  const lista = [...base, ...propios].map((l) => ({ ...l, cea: l.cea ?? ceaDe(l.nombre) }));
  const sueltos = guardados.filter((c) => !lista.some((l) => l.nombre === c.nombre));
  const idsPropios = new Set(propios.map((p) => p.id));
  const elementos: Elemento[] = [
    ...lista.map((l) => ({ id: l.id, nombre: l.nombre, detalle: detalleLugar(l), borrable: idsPropios.has(l.id) })),
    ...sueltos.map((c) => ({ id: c.id, nombre: c.nombre, detalle: c.cea || 'Sin CEA' })),
  ];

  return (
    <>
      <button type="button" onClick={() => setVentana(true)} className={BOTON}>
        <Icono nombre="asturias" className="h-6 w-6" /> Mapa y + Añadir
      </button>
      <Lista
        elementos={elementos}
        icono={esMercado ? 'mercado' : 'matadero'}
        vacia=""
        onBorrar={(id) => (idsPropios.has(id) ? guardarPropios(propios.filter((p) => p.id !== id)) : onBorrarContacto(id))}
      />
      {ventana && (
        <VentanaLugares
          config={esMercado ? CONFIG_MERCADO : CONFIG_MATADERO}
          elementos={lista}
          usos={cargarUsosDe(esMercado ? 'mercados' : 'mataderos')}
          seleccionado=""
          onAnadir={(l) => guardarPropios([...propios, l])}
          onElegir={() => setVentana(false)}
          onCerrar={() => setVentana(false)}
        />
      )}
    </>
  );
}

/** Agendas: compradores, mercados, mataderos y transportes. */
export function Agendas({
  agenda,
  transportes,
  onGuardarContacto,
  onBorrarContacto,
  onCambiarTransportistas,
  onVolver,
}: {
  agenda: Contacto[];
  transportes: Transportista[];
  onGuardarContacto: (c: Omit<Contacto, 'id' | 'usado'>) => void;
  onBorrarContacto: (id: string) => void;
  onCambiarTransportistas: (l: Transportista[]) => void;
  onVolver: () => void;
}) {
  const [pestana, setPestana] = useState<Pestana>('PARTICULAR');
  const compradores = buscarContactos(agenda, 'PARTICULAR');
  const mercados = MERCADOS_LUGAR.length + cargarMercadosPropios().length;
  const mataderos = MATADEROS_BASE.length + cargarMataderosPropios().length;
  const comoLista = (cs: Contacto[]): Elemento[] => cs.map((c) => ({ id: c.id, nombre: c.nombre, detalle: c.cea || 'Sin CEA' }));

  return (
    <Pantalla>
      <Cabecera titulo="Agendas" onVolver={onVolver} />
      <Cuerpo>
        <Opciones
          columnas={2}
          valor={pestana}
          onCambio={setPestana}
          opciones={[
            { valor: 'PARTICULAR', texto: `Compradores (${compradores.length})` },
            { valor: 'MERCADO', texto: `Mercados (${mercados})` },
            { valor: 'MATADERO', texto: `Mataderos (${mataderos})` },
            { valor: 'TRANSPORTES', texto: `Transportes (${transportes.length})` },
          ]}
        />

        {pestana === 'MERCADO' || pestana === 'MATADERO' ? (
          <AgendaLugares key={pestana} tipo={pestana} agenda={agenda} onBorrarContacto={onBorrarContacto} />
        ) : pestana === 'TRANSPORTES' ? (
          <div className="flex flex-col overflow-hidden rounded-xl border border-linea">
            <PanelTransportistas lista={transportes} onCambiarLista={onCambiarTransportistas} />
          </div>
        ) : (
          <>
            <Lista
              elementos={comoLista(compradores)}
              icono="particular"
              vacia="Aún no hay compradores. Se guardan al vender a un particular, o añádelos aquí."
              onBorrar={onBorrarContacto}
            />
            <NuevoContacto key={pestana} tipo={pestana} onGuardar={onGuardarContacto} />
          </>
        )}
      </Cuerpo>
    </Pantalla>
  );
}
