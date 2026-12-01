import { useState } from 'react';
import { buscarContactos, ceaValido, normalizarCea, type Contacto } from '../agenda';
import { fichaDeContacto, fichaDeLugar, type Ficha } from '../compartir';
import { Icono, type NombreIcono } from '../iconos';
import { anadirLugar, borrarLugar, cargarUsosDe, editarLugar, listaLugares, type AgendaLugares } from '../mataderos';
import type { Transportista } from '../transportes';
import { Cabecera, Campo, Cuerpo, Opciones, Pantalla, Texto } from '../ui';
import { normalizar } from '../voz';
import { PanelTransportistas } from './CampoTransporte';
import { CONFIG_MERCADO } from './SelectorMercado';
import { VentanaLugares, type ConfigLugar, type LugarInfo } from './SelectorLugar';
import { CompartirFichas } from './Tarjeta';

type Pestana = 'PARTICULAR' | 'MERCADO' | 'MATADERO' | 'TRANSPORTES';

/** Una fila de la agenda y lo que se puede editar de ella. */
interface Elemento {
  id: string;
  nombre: string;
  detalle: string;
  datos: DatosEditables;
  ficha: Ficha;
}

interface DatosEditables {
  nombre: string;
  cea: string;
  localidad: string;
  provincia: string;
}

const BOTON =
  'flex h-14 items-center justify-center gap-2 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro disabled:bg-linea disabled:text-gris disabled:shadow-none';
const BOTON_SEC = 'flex h-14 items-center justify-center gap-2 rounded-2xl border border-linea bg-white text-lg font-semibold active:bg-fondo';

/** Lista con buscador; al tocar una fila se abre para editarla, compartirla o borrarla. */
function Lista({
  elementos,
  icono,
  vacia,
  onAbrir,
}: {
  elementos: Elemento[];
  icono: NombreIcono;
  vacia: string;
  onAbrir: (e: Elemento) => void;
}) {
  const [texto, setTexto] = useState('');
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
          <li key={e.id}>
            <button type="button" onClick={() => onAbrir(e)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-fondo">
              <Icono nombre={icono} className="h-6 w-6 shrink-0 text-marca" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-lg font-semibold">{e.nombre}</span>
                <span className={`truncate text-sm text-gris ${/^ES\d/.test(e.detalle) ? 'font-mono' : ''}`}>{e.detalle}</span>
              </span>
              <Icono nombre="derecha" className="h-5 w-5 shrink-0 text-gris" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ficha de un elemento de la agenda: corregir sus datos, compartirlo (QR / WhatsApp) o borrarlo. */
function EditorElemento({
  elemento,
  ceaObligatorio,
  onGuardar,
  onBorrar,
  onCerrar,
}: {
  elemento: Elemento;
  ceaObligatorio: boolean;
  onGuardar: (d: DatosEditables) => void;
  onBorrar: () => void;
  onCerrar: () => void;
}) {
  const [d, setD] = useState<DatosEditables>(elemento.datos);
  const [modo, setModo] = useState<'EDITAR' | 'COMPARTIR' | 'BORRAR'>('EDITAR');
  const ceaNorm = normalizarCea(d.cea);
  const ceaMal = ceaNorm !== '' && !ceaValido(ceaNorm);
  const valido = d.nombre.trim() !== '' && !ceaMal && (!ceaObligatorio || ceaNorm !== '');
  const cambio = (k: keyof DatosEditables) => (v: string) => setD((x) => ({ ...x, [k]: k === 'cea' ? v.toUpperCase() : v }));

  return (
    <Pantalla>
      <Cabecera titulo={elemento.nombre} subtitulo="Agenda" onVolver={onCerrar} />
      <Cuerpo>
        <Opciones
          columnas={3}
          valor={modo}
          onCambio={setModo}
          opciones={[
            { valor: 'EDITAR', texto: 'Editar' },
            { valor: 'COMPARTIR', texto: 'Compartir' },
            { valor: 'BORRAR', texto: 'Borrar' },
          ]}
        />
        {modo === 'EDITAR' && (
          <>
            <Campo titulo="Nombre">
              <Texto valor={d.nombre} onCambio={cambio('nombre')} placeholder="Nombre" />
            </Campo>
            <Campo titulo={ceaObligatorio ? 'CEA' : 'CEA (opcional)'}>
              <Texto valor={d.cea} onCambio={cambio('cea')} placeholder="ES33..." />
              {ceaMal && <p className="text-sm text-alerta">El CEA es «ES» seguido de 12 cifras.</p>}
            </Campo>
            <div className="grid grid-cols-2 gap-2">
              <Campo titulo="Localidad">
                <Texto valor={d.localidad} onCambio={cambio('localidad')} placeholder="Localidad" />
              </Campo>
              <Campo titulo="Provincia">
                <Texto valor={d.provincia} onCambio={cambio('provincia')} placeholder="Provincia" />
              </Campo>
            </div>
            <button type="button" disabled={!valido} onClick={() => onGuardar({ ...d, nombre: d.nombre.trim(), cea: ceaNorm })} className={BOTON}>
              <Icono nombre="ok" /> Guardar cambios
            </button>
          </>
        )}
        {modo === 'COMPARTIR' && <CompartirFichas fichas={[elemento.ficha]} />}
        {modo === 'BORRAR' && (
          <div className="flex flex-col gap-3 rounded-xl border border-alerta/40 p-4">
            <p className="text-lg font-semibold">¿Quitar «{elemento.nombre}» de tu agenda?</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={onBorrar} className="h-14 rounded-xl bg-alerta text-lg font-bold text-white">
                Sí, quitar
              </button>
              <button type="button" onClick={() => setModo('EDITAR')} className={BOTON_SEC}>
                No
              </button>
            </div>
          </div>
        )}
      </Cuerpo>
    </Pantalla>
  );
}

function NuevoContacto({ onGuardar }: { onGuardar: (c: Omit<Contacto, 'id' | 'usado'>) => void }) {
  const [nombre, setNombre] = useState('');
  const [cea, setCea] = useState('');
  const ceaNorm = normalizarCea(cea);
  const valido = nombre.trim() !== '' && ceaValido(ceaNorm);
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-dashed border-linea p-4">
      <h2 className="text-lg font-bold">Añadir comprador</h2>
      <Texto valor={nombre} onCambio={setNombre} placeholder="Nombre (ej. Casa Pepín)" />
      <Texto valor={cea} onCambio={(v) => setCea(v.toUpperCase())} placeholder="CEA: ES33..." />
      {cea.trim() !== '' && !ceaValido(ceaNorm) && <p className="text-sm text-alerta">El CEA es «ES» seguido de 12 cifras.</p>}
      <button
        type="button"
        className={BOTON}
        disabled={!valido}
        onClick={() => {
          onGuardar({ tipo: 'PARTICULAR', nombre: nombre.trim(), cea: ceaNorm });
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

const datosDe = (x: { nombre: string; cea?: string; localidad?: string; provincia?: string }): DatosEditables => ({
  nombre: x.nombre,
  cea: x.cea ?? '',
  localidad: x.localidad ?? '',
  provincia: x.provincia ?? '',
});

/** Agendas: compradores, mercados, mataderos y transportes. Todo se puede editar, compartir y borrar. */
export function Agendas({
  agenda,
  transportes,
  onGuardarContacto,
  onEditarContacto,
  onBorrarContacto,
  onCambiarTransportistas,
  onVolver,
}: {
  agenda: Contacto[];
  transportes: Transportista[];
  onGuardarContacto: (c: Omit<Contacto, 'id' | 'usado'>) => void;
  onEditarContacto: (id: string, cambios: Partial<Contacto>) => void;
  onBorrarContacto: (id: string) => void;
  onCambiarTransportistas: (l: Transportista[]) => void;
  onVolver: () => void;
}) {
  const [pestana, setPestana] = useState<Pestana>('PARTICULAR');
  const [abierto, setAbierto] = useState<Elemento | null>(null);
  const [ventana, setVentana] = useState(false);
  // Se vuelven a leer los lugares tras cada cambio.
  const [version, setVersion] = useState(0);
  const refrescar = () => setVersion((v) => v + 1);

  const compradores = buscarContactos(agenda, 'PARTICULAR');
  const agendaLugar: AgendaLugares | null = pestana === 'MERCADO' ? 'mercados' : pestana === 'MATADERO' ? 'mataderos' : null;
  void version;
  const mercados = listaLugares('mercados');
  const mataderos = listaLugares('mataderos');
  const guardadosMercado = buscarContactos(agenda, 'MERCADO');
  const ceaMercado = (nombre: string) => guardadosMercado.find((c) => c.nombre === nombre)?.cea;

  const lugares: LugarInfo[] =
    pestana === 'MERCADO' ? mercados.map((l) => ({ ...l, cea: l.cea ?? ceaMercado(l.nombre) })) : pestana === 'MATADERO' ? mataderos : [];
  const elementos: Elemento[] =
    pestana === 'PARTICULAR'
      ? compradores.map((c) => ({
          id: c.id,
          nombre: c.nombre,
          detalle: [c.cea || 'Sin CEA', c.localidad].filter(Boolean).join(' · '),
          datos: datosDe(c),
          ficha: fichaDeContacto(c),
        }))
      : [
          ...lugares.map((l) => ({
            id: l.id,
            nombre: l.nombre,
            detalle: detalleLugar(l),
            datos: datosDe(l),
            ficha: fichaDeLugar(pestana === 'MERCADO' ? 'MERCADO' : 'MATADERO', l),
          })),
          // CEA de mercados guardados que no están en la lista.
          ...(pestana === 'MERCADO'
            ? guardadosMercado
                .filter((c) => !lugares.some((l) => l.nombre === c.nombre))
                .map((c) => ({ id: c.id, nombre: c.nombre, detalle: c.cea || 'Sin CEA', datos: datosDe(c), ficha: fichaDeContacto(c) }))
            : []),
        ];

  if (abierto) {
    const esContacto = agenda.some((c) => c.id === abierto.id);
    const cerrar = () => {
      setAbierto(null);
      refrescar();
    };
    return (
      <EditorElemento
        key={abierto.id}
        elemento={abierto}
        ceaObligatorio={pestana === 'PARTICULAR'}
        onCerrar={cerrar}
        onGuardar={(d) => {
          if (esContacto) onEditarContacto(abierto.id, d);
          else if (agendaLugar) {
            const previo = lugares.find((l) => l.id === abierto.id);
            if (previo) editarLugar(agendaLugar, { ...previo, ...d, cea: d.cea || undefined });
            // El CEA de un mercado también se recuerda en la agenda (para rellenarlo en las ventas).
            if (pestana === 'MERCADO' && d.cea) onGuardarContacto({ tipo: 'MERCADO', nombre: d.nombre, cea: d.cea });
          }
          cerrar();
        }}
        onBorrar={() => {
          if (esContacto) onBorrarContacto(abierto.id);
          else if (agendaLugar) borrarLugar(agendaLugar, abierto.id);
          cerrar();
        }}
      />
    );
  }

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
            { valor: 'MERCADO', texto: `Mercados (${mercados.length})` },
            { valor: 'MATADERO', texto: `Mataderos (${mataderos.length})` },
            { valor: 'TRANSPORTES', texto: `Transportes (${transportes.length})` },
          ]}
        />

        {pestana === 'TRANSPORTES' ? (
          <div className="flex flex-col overflow-hidden rounded-xl border border-linea">
            <PanelTransportistas lista={transportes} onCambiarLista={onCambiarTransportistas} />
          </div>
        ) : (
          <>
            {agendaLugar && (
              <button type="button" onClick={() => setVentana(true)} className={BOTON}>
                <Icono nombre="asturias" className="h-6 w-6" /> Mapa y + Añadir
              </button>
            )}
            <Lista
              key={pestana}
              elementos={elementos}
              icono={pestana === 'PARTICULAR' ? 'particular' : pestana === 'MERCADO' ? 'mercado' : 'matadero'}
              vacia="Aún no hay compradores. Se guardan al vender a un particular, al leer un QR o añadiéndolos aquí."
              onAbrir={setAbierto}
            />
            {pestana === 'PARTICULAR' && <NuevoContacto onGuardar={onGuardarContacto} />}
            <p className="text-sm text-gris">Toca cualquiera para editarlo, compartirlo o quitarlo.</p>
          </>
        )}
      </Cuerpo>
      {ventana && agendaLugar && (
        <VentanaLugares
          config={agendaLugar === 'mercados' ? CONFIG_MERCADO : CONFIG_MATADERO}
          elementos={lugares}
          usos={cargarUsosDe(agendaLugar)}
          seleccionado=""
          onAnadir={(l) => {
            anadirLugar(agendaLugar, l);
            refrescar();
          }}
          onElegir={() => setVentana(false)}
          onCerrar={() => setVentana(false)}
        />
      )}
    </Pantalla>
  );
}
