import { useState, type ReactNode } from 'react';
import { Icono } from '../iconos';
import {
  buscarTransportistas,
  datosDe,
  detalleCamion,
  marcarUsado,
  NOMBRE_TIPO_CAMION,
  normalizarMatricula,
  normalizarSirentra,
  nuevoIdTransporte,
  sirentraValido,
  TIPOS_CAMION,
  type Camion,
  type Transportista,
  type TipoCamion,
} from '../transportes';
import { Campo, Texto } from '../ui';
import { normalizar } from '../voz';
import { LogoCamion } from './LogoCamion';
import { fichaDeTransportista } from '../compartir';
import { CompartirFichas } from './Tarjeta';

/** Casilla «Guardar … para la próxima vez». */
export function CasillaGuardar({ marcada, onCambio, texto }: { marcada: boolean; onCambio: (v: boolean) => void; texto: string }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-linea px-4 py-2 text-lg">
      <input
        type="checkbox"
        checked={marcada}
        onChange={(e) => onCambio(e.target.checked)}
        className="h-6 w-6 shrink-0 accent-[#0f3d2e]"
      />
      {texto}
    </label>
  );
}

const BOTON =
  'flex h-14 items-center justify-center gap-2 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro disabled:bg-linea disabled:text-gris disabled:shadow-none';
const BOTON_SEC = 'flex h-14 items-center justify-center gap-2 rounded-2xl border border-linea text-lg font-medium active:bg-fondo';

function Cabecera({ titulo, subtitulo, onAtras, onCerrar, derecha }: { titulo: string; subtitulo?: string; onAtras?: () => void; onCerrar?: () => void; derecha?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 border-b border-linea px-3 py-3">
      {onAtras && (
        <button type="button" onClick={onAtras} aria-label="Atrás" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-marca text-amarillo">
          <Icono nombre="atras" />
        </button>
      )}
      <div className="flex min-w-0 flex-1 flex-col leading-tight">
        <h2 className="truncate text-lg font-bold">{titulo}</h2>
        {subtitulo && <span className="truncate text-sm text-gris">{subtitulo}</span>}
      </div>
      {derecha}
      {onCerrar && (
        <button type="button" onClick={onCerrar} aria-label="Cerrar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gris active:bg-fondo">
          <Icono nombre="cerrar" />
        </button>
      )}
    </div>
  );
}

function BotonAnadir({ texto, onClick }: { texto: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex h-11 shrink-0 items-center gap-1 rounded-xl bg-marca px-3 text-base font-bold text-amarillo shadow-sm">
      <Icono nombre="altas" className="h-5 w-5" /> {texto}
    </button>
  );
}

function FormTransportista({
  numero,
  inicial,
  onGuardar,
  onCancelar,
}: {
  numero: number;
  /** Al editar: el transportista que se corrige (conserva sus camiones). */
  inicial?: Transportista;
  onGuardar: (t: Transportista) => void;
  onCancelar: () => void;
}) {
  const [nombre, setNombre] = useState(inicial?.nombre ?? '');
  const [sirentra, setSirentra] = useState(inicial?.sirentra ?? '');
  const [telefono, setTelefono] = useState(inicial?.telefono ?? '');
  const [tipo, setTipo] = useState<TipoCamion>(inicial?.tipo ?? TIPOS_CAMION[numero % TIPOS_CAMION.length]);
  const [matricula, setMatricula] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const sirentraMal = sirentra.trim() !== '' && !sirentraValido(sirentra);

  return (
    <div className="flex flex-col gap-4">
      <Campo titulo="Nombre del transportista">
        <Texto valor={nombre} onCambio={setNombre} placeholder="Ej. Transportes Ramón" />
      </Campo>
      <Campo titulo="Código SIRENTRA (opcional)">
        <Texto valor={sirentra} onCambio={(v) => setSirentra(v.toUpperCase())} placeholder="ATES03330000026" />
        {sirentraMal && <p className="text-sm text-alerta">El SIRENTRA es «ATES» seguido de 11 cifras.</p>}
      </Campo>
      <Campo titulo="Teléfono (opcional)">
        <Texto valor={telefono} onCambio={setTelefono} placeholder="6.. .. .. .." numerico />
      </Campo>
      <Campo titulo="Logo">
        <div className="grid grid-cols-3 gap-2">
          {TIPOS_CAMION.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTipo(t)}
              aria-pressed={t === tipo}
              className={`flex flex-col items-center gap-1 rounded-xl border-2 p-1 ${t === tipo ? 'border-marca bg-marca-claro' : 'border-linea'}`}
            >
              <LogoCamion tipo={t} className="h-12 w-full" />
              <span className="text-[0.7rem] leading-tight font-semibold">{NOMBRE_TIPO_CAMION[t]}</span>
            </button>
          ))}
        </div>
      </Campo>
      {!inicial && <Campo titulo="Primer camión (opcional)">
        <div className="grid grid-cols-2 gap-2">
          <Texto valor={matricula} onCambio={(v) => setMatricula(v.toUpperCase())} placeholder="Matrícula" />
          <Texto valor={descripcion} onCambio={setDescripcion} placeholder="Ej. 2 pisos" />
        </div>
      </Campo>}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onCancelar} className={BOTON_SEC}>
          Cancelar
        </button>
        <button
          type="button"
          disabled={!nombre.trim() || sirentraMal}
          onClick={() =>
            onGuardar({
              id: inicial?.id ?? nuevoIdTransporte(),
              nombre: nombre.trim(),
              sirentra: normalizarSirentra(sirentra),
              telefono: telefono.trim(),
              tipo,
              camiones: inicial
                ? inicial.camiones
                : matricula.trim()
                ? [{ id: nuevoIdTransporte(), matricula: normalizarMatricula(matricula), bastidor: '', descripcion: descripcion.trim() }]
                : [],
              usado: inicial?.usado ?? new Date().toISOString(),
            })
          }
          className={BOTON}
        >
          Guardar
        </button>
      </div>
    </div>
  );
}

function FormCamion({ inicial, onGuardar, onCancelar }: { inicial?: Camion; onGuardar: (c: Camion) => void; onCancelar: () => void }) {
  const [matricula, setMatricula] = useState(inicial?.matricula ?? '');
  const [bastidor, setBastidor] = useState(inicial?.bastidor ?? '');
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? '');
  return (
    <div className="flex flex-col gap-4">
      <Campo titulo="Matrícula">
        <Texto valor={matricula} onCambio={(v) => setMatricula(v.toUpperCase())} placeholder="1234ABC" />
      </Campo>
      <Campo titulo="Nº de bastidor (opcional)">
        <Texto valor={bastidor} onCambio={(v) => setBastidor(v.toUpperCase())} placeholder="VF1…" />
      </Campo>
      <Campo titulo="Descripción (opcional)" ayuda="Para reconocerlo: «el de 2 pisos», «el pequeño»…">
        <Texto valor={descripcion} onCambio={setDescripcion} placeholder="Ej. Rígido de 2 pisos" />
      </Campo>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onCancelar} className={BOTON_SEC}>
          Cancelar
        </button>
        <button
          type="button"
          disabled={!matricula.trim()}
          onClick={() =>
            onGuardar({
              id: inicial?.id ?? nuevoIdTransporte(),
              matricula: normalizarMatricula(matricula),
              bastidor: bastidor.replace(/\s/g, ''),
              descripcion: descripcion.trim(),
            })
          }
          className={BOTON}
        >
          Guardar
        </button>
      </div>
    </div>
  );
}

type Vista =
  | { tipo: 'LISTA' }
  | { tipo: 'NUEVO' }
  | { tipo: 'FICHA'; id: string }
  | { tipo: 'EDITAR'; id: string }
  | { tipo: 'COMPARTIR'; id: string }
  | { tipo: 'CAMION'; id: string; camion?: string };

/**
 * Agenda de transportistas: matriz de 3 columnas con el logo (tipo de camión) y el nombre;
 * al tocar uno, sus camiones. Con «+ Añadir» se dan de alta transportistas y camiones.
 * Si se pasa `onElegir`, al tocar un camión se elige para la salida.
 */
export function PanelTransportistas({
  lista,
  onCambiarLista,
  onElegir,
  onCerrar,
}: {
  lista: Transportista[];
  onCambiarLista: (l: Transportista[]) => void;
  onElegir?: (t: Transportista, c: Camion | null) => void;
  onCerrar?: () => void;
}) {
  const [vista, setVista] = useState<Vista>({ tipo: 'LISTA' });
  const [texto, setTexto] = useState('');
  const [confirmarBorrar, setConfirmarBorrar] = useState(false);

  if (vista.tipo === 'NUEVO') {
    return (
      <>
        <Cabecera titulo="Nuevo transportista" onAtras={() => setVista({ tipo: 'LISTA' })} onCerrar={onCerrar} />
        <div className="overflow-y-auto px-4 py-4">
          <FormTransportista
            numero={lista.length}
            onCancelar={() => setVista({ tipo: 'LISTA' })}
            onGuardar={(t) => {
              onCambiarLista([...lista, t]);
              setVista({ tipo: 'FICHA', id: t.id });
            }}
          />
        </div>
      </>
    );
  }

  // Si el transportista ya no existe (borrado), se vuelve a la lista.
  const t = vista.tipo !== 'LISTA' ? lista.find((x) => x.id === vista.id) : undefined;
  if (t) {
    const volverFicha = () => setVista({ tipo: 'FICHA', id: t.id });
    if (vista.tipo === 'EDITAR') {
      return (
        <>
          <Cabecera titulo={`Editar · ${t.nombre}`} onAtras={volverFicha} onCerrar={onCerrar} />
          <div className="overflow-y-auto px-4 py-4">
            <FormTransportista
              numero={0}
              inicial={t}
              onCancelar={volverFicha}
              onGuardar={(n) => {
                onCambiarLista(lista.map((x) => (x.id === t.id ? n : x)));
                volverFicha();
              }}
            />
          </div>
        </>
      );
    }
    if (vista.tipo === 'COMPARTIR') {
      return (
        <>
          <Cabecera titulo={`Compartir · ${t.nombre}`} onAtras={volverFicha} onCerrar={onCerrar} />
          <div className="overflow-y-auto px-4 py-4">
            <CompartirFichas fichas={[fichaDeTransportista(t)]} />
          </div>
        </>
      );
    }
    if (vista.tipo === 'CAMION') {
      const previo = t.camiones.find((c) => c.id === vista.camion);
      return (
        <>
          <Cabecera titulo={`${previo ? 'Editar camión' : 'Nuevo camión'} · ${t.nombre}`} onAtras={volverFicha} onCerrar={onCerrar} />
          <div className="overflow-y-auto px-4 py-4">
            <FormCamion
              inicial={previo}
              onCancelar={volverFicha}
              onGuardar={(c) => {
                onCambiarLista(
                  lista.map((x) =>
                    x.id === t.id
                      ? { ...x, camiones: previo ? x.camiones.map((y) => (y.id === c.id ? c : y)) : [...x.camiones, c] }
                      : x,
                  ),
                );
                if (onElegir && !previo) onElegir(t, c);
                else volverFicha();
              }}
            />
          </div>
        </>
      );
    }
    return (
      <>
        <Cabecera
          titulo={t.nombre}
          subtitulo={[t.sirentra, t.telefono].filter(Boolean).join(' · ') || NOMBRE_TIPO_CAMION[t.tipo]}
          onAtras={() => setVista({ tipo: 'LISTA' })}
          onCerrar={onCerrar}
        />
        <div className="flex flex-col gap-3 overflow-y-auto px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-3">
            <span className="w-28 shrink-0 rounded-2xl border border-linea bg-white p-1">
              <LogoCamion tipo={t.tipo} className="h-16 w-full" />
            </span>
            {t.telefono && (
              <a href={`tel:${t.telefono.replace(/[^\d+]/g, '')}`} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-marca text-base font-semibold text-marca">
                <Icono nombre="telefono" className="h-5 w-5" /> Llamar
              </a>
            )}
          </div>
          <h3 className="text-sm font-semibold tracking-wide text-gris uppercase">
            Camiones ({t.camiones.length}){onElegir ? ' · toca el que va a venir' : ''}
          </h3>
          {t.camiones.length === 0 ? (
            <p className="rounded-xl border border-linea p-4 text-base text-gris">Aún no tiene camiones. Añade uno.</p>
          ) : (
            <ul className="divide-y divide-linea rounded-xl border border-linea">
              {t.camiones.map((c) => (
                <li key={c.id} className="flex items-center">
                  <button
                    type="button"
                    onClick={() => (onElegir ? onElegir(t, c) : setVista({ tipo: 'CAMION', id: t.id, camion: c.id }))}
                    className="flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-left active:bg-marca-claro disabled:active:bg-transparent"
                  >
                    <LogoCamion tipo={t.tipo} className="h-10 w-16 shrink-0" />
                    <span className="flex min-w-0 flex-col">
                      <span className="font-mono text-xl font-bold">{c.matricula}</span>
                      <span className="truncate text-sm text-gris">{[c.descripcion, c.bastidor && `bastidor ${c.bastidor}`].filter(Boolean).join(' · ') || 'Camión'}</span>
                    </span>
                  </button>
                  {!onElegir && (
                    <button
                      type="button"
                      onClick={() => onCambiarLista(lista.map((x) => (x.id === t.id ? { ...x, camiones: x.camiones.filter((y) => y.id !== c.id) } : x)))}
                      aria-label={`Borrar el camión ${c.matricula}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center text-gris"
                    >
                      <Icono nombre="cerrar" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          <button type="button" onClick={() => setVista({ tipo: 'CAMION', id: t.id })} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-dashed border-marca text-base font-semibold text-marca">
            <Icono nombre="altas" className="h-5 w-5" /> Añadir camión
          </button>
          {onElegir && (
            <button type="button" onClick={() => onElegir(t, null)} className={BOTON_SEC}>
              Sin indicar el camión
            </button>
          )}
          {!onElegir && (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setVista({ tipo: 'EDITAR', id: t.id })} className={BOTON_SEC}>
                Editar datos
              </button>
              <button type="button" onClick={() => setVista({ tipo: 'COMPARTIR', id: t.id })} className={BOTON_SEC}>
                Compartir
              </button>
            </div>
          )}
          {!onElegir &&
            (confirmarBorrar ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onCambiarLista(lista.filter((x) => x.id !== t.id));
                    setConfirmarBorrar(false);
                    setVista({ tipo: 'LISTA' });
                  }}
                  className="h-12 rounded-xl bg-alerta text-base font-bold text-white"
                >
                  Sí, borrar
                </button>
                <button type="button" onClick={() => setConfirmarBorrar(false)} className="h-12 rounded-xl border border-linea text-base">
                  No
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmarBorrar(true)} className="self-center p-2 text-base font-semibold text-alerta">
                Borrar transportista
              </button>
            ))}
        </div>
      </>
    );
  }

  const filtrados = buscarTransportistas(lista, texto);
  return (
    <>
      <Cabecera
        titulo="Transportistas"
        subtitulo={`${lista.length} en tu agenda · toca uno para ver sus camiones`}
        onCerrar={onCerrar}
        derecha={<BotonAnadir texto="Añadir" onClick={() => setVista({ tipo: 'NUEVO' })} />}
      />
      <div className="flex flex-col gap-3 overflow-y-auto px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {lista.length > 3 && (
          <div className="relative">
            <Icono nombre="desaparicion" className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gris" />
            <input
              type="text"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Buscar por nombre o matrícula"
              aria-label="Buscar transportista"
              className="h-12 w-full rounded-lg border border-linea pr-3 pl-10 text-lg outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
            />
          </div>
        )}
        {filtrados.length === 0 ? (
          <p className="py-4 text-center text-base text-gris">
            {lista.length === 0 ? 'Aún no hay transportistas. Añade el primero con «+ Añadir».' : 'Ninguno con esa búsqueda.'}
          </p>
        ) : (
          <ul className="grid grid-cols-3 gap-x-2 gap-y-3">
            {filtrados.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setVista({ tipo: 'FICHA', id: t.id })}
                  className="flex w-full flex-col items-center gap-1 rounded-2xl border border-linea bg-white p-1.5 text-center shadow-sm active:bg-marca-claro"
                >
                  <LogoCamion tipo={t.tipo} className="h-14 w-full" />
                  <span className="line-clamp-2 text-sm leading-tight font-bold">{t.nombre}</span>
                  <span className="text-[0.7rem] text-gris">
                    {t.camiones.length} {t.camiones.length === 1 ? 'camión' : 'camiones'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

/**
 * Sección de transporte de una salida: código de movimiento (si se pide, obligatorio)
 * + transportista y camión elegidos en la agenda (opcional).
 */
export function useTransporte({
  guardados,
  onCambiarTransportistas,
  pedirMovimiento,
  frase,
}: {
  guardados: Transportista[];
  onCambiarTransportistas?: (l: Transportista[]) => void;
  pedirMovimiento: boolean;
  /** Frase dictada: si nombra a un transportista de la agenda (y la matrícula de su camión), viene ya elegido. */
  frase?: string;
}) {
  const [elegido, setElegido] = useState<{ tId: string; cId: string | null } | null>(() => {
    if (!frase) return null;
    const n = normalizar(frase);
    const sinEsp = frase.toUpperCase().replace(/\s+/g, '');
    const tr = guardados.find((x) => normalizar(x.nombre).length >= 4 && n.includes(normalizar(x.nombre)));
    if (!tr) return null;
    const cam = tr.camiones.find((k) => k.matricula && sinEsp.includes(k.matricula.toUpperCase().replace(/\s+/g, ''))) ?? (tr.camiones.length === 1 ? tr.camiones[0] : null);
    return { tId: tr.id, cId: cam?.id ?? null };
  });
  const [abierto, setAbierto] = useState(false);
  const [movimiento, setMovimiento] = useState('');

  const t = elegido ? (guardados.find((x) => x.id === elegido.tId) ?? null) : null;
  const c = t && elegido?.cId ? (t.camiones.find((x) => x.id === elegido.cId) ?? null) : null;
  const codigoMovimiento = movimiento.trim().toUpperCase().replace(/\s+/g, '');
  const falta = pedirMovimiento && !codigoMovimiento ? 'código de movimiento' : '';

  /** Al guardar la salida: el transportista sube arriba en la agenda y se devuelven los datos para el registro. */
  const confirmar = (): Record<string, string> => {
    if (t) onCambiarTransportistas?.(marcarUsado(guardados, t.id));
    const d = datosDe(t, c);
    return {
      ...(pedirMovimiento ? { 'Código de movimiento': codigoMovimiento } : {}),
      ...(d.nombre ? { Transporte: d.nombre } : {}),
      ...(d.sirentra ? { SIRENTRA: d.sirentra } : {}),
      ...(d.matricula ? { Matrícula: d.matricula } : {}),
      ...(d.bastidor ? { Bastidor: d.bastidor } : {}),
    };
  };

  const vista = (
    <>
      {pedirMovimiento && (
        <Campo titulo="Código de movimiento (obligatorio)" ayuda="El código del movimiento / guía en RemoWeb.">
          <Texto valor={movimiento} onCambio={(v) => setMovimiento(v.toUpperCase())} placeholder="Código de movimiento" />
        </Campo>
      )}
      <Campo titulo="Transporte (opcional)">
        {t ? (
          <div className="flex items-center gap-3 rounded-2xl border-2 border-marca bg-marca-claro p-3">
            <span className="w-24 shrink-0 rounded-xl border border-linea bg-white p-1">
              <LogoCamion tipo={t.tipo} className="h-14 w-full" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="flex flex-col leading-tight">
                <span className="truncate text-lg font-bold">{t.nombre}</span>
                <span className="truncate font-mono text-sm">{c ? detalleCamion(c) : 'Camión sin indicar'}</span>
                {t.sirentra && <span className="truncate font-mono text-xs text-gris">{t.sirentra}</span>}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setAbierto(true)} className="h-10 rounded-xl border border-marca text-sm font-semibold text-marca">
                  Cambiar
                </button>
                <button type="button" onClick={() => setElegido(null)} className="h-10 rounded-xl border border-linea text-sm font-medium text-gris">
                  Quitar
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-linea bg-white p-3 text-left active:bg-marca-claro"
          >
            <span className="w-24 shrink-0 opacity-40">
              <LogoCamion tipo="rigido" className="h-14 w-full" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="text-base text-gris">Sin elegir</span>
              <span className="flex h-12 items-center justify-center gap-2 rounded-xl bg-marca text-base font-bold text-amarillo shadow-sm">
                <Icono nombre="agenda" className="h-5 w-5" /> Elegir transportista
              </span>
            </span>
          </button>
        )}
      </Campo>
      {abierto && (
        <div className="fixed inset-0 z-30 flex flex-col bg-black/40" role="dialog" aria-modal="true" aria-label="Transportistas">
          <div className="mt-auto flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white sm:mx-auto sm:max-w-xl">
            <PanelTransportistas
              lista={guardados}
              onCambiarLista={(l) => onCambiarTransportistas?.(l)}
              onCerrar={() => setAbierto(false)}
              onElegir={(tr, cam) => {
                setElegido({ tId: tr.id, cId: cam?.id ?? null });
                setAbierto(false);
              }}
            />
          </div>
        </div>
      )}
    </>
  );

  return { falta, confirmar, vista };
}

