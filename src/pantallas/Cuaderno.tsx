import { useState, type ReactNode } from 'react';
import {
  avisosAbonado,
  balanceAnual,
  cantidadReal,
  cuadernoCsv,
  LIMITE_N_ORGANICO,
  METODOS,
  NOMBRE_METODO,
  NOMBRE_PRODUCTO,
  NOMBRE_USO,
  nitrogenoDe,
  nuevoIdCuaderno,
  obligaciones,
  UNIDADES,
  type Abonado,
  type Cuaderno as TCuaderno,
  type Parcela,
  type ProductoCatalogo,
  type Producto,
  type Tratamiento,
  type UsoParcela,
} from '../cuaderno';
import { Icono, type NombreIcono } from '../iconos';
import { descargarArchivo } from '../remoweb';
import type { Registro } from '../storage';
import { Aviso, Cabecera, Campo, CampoFecha, Cuerpo, Opciones, Pantalla, Texto } from '../ui';
import { fechaBonita, hoyIso } from '../util';
import { ElegirDelCatalogo, Existencias, FormProducto, MisProductos, productoNuevo } from './Catalogo';
import { LibroCampo } from './LibroCampo';

type Vista =
  | { tipo: 'INICIO' }
  | { tipo: 'PARCELAS' }
  | { tipo: 'PARCELA'; id?: string }
  | { tipo: 'ABONAR'; id?: string }
  | { tipo: 'ABONADOS' }
  | { tipo: 'TRATAMIENTOS' }
  | { tipo: 'TRATAMIENTO'; id?: string }
  | { tipo: 'PLAN' }
  | { tipo: 'GANADO' }
  | { tipo: 'EXPORTAR' }
  | { tipo: 'PRODUCTOS' }
  | { tipo: 'PRODUCTO'; id?: string; foto?: string };

const BOTON =
  'flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-marca px-4 text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro disabled:bg-linea disabled:text-gris disabled:shadow-none';
const BOTON_SEC = 'flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-linea bg-white px-4 text-lg font-semibold active:bg-fondo';

const num = (v: string) => Number(v.replace(',', '.'));
const fmt = (n: number, dec = 0) => n.toLocaleString('es-ES', { maximumFractionDigits: dec });
const anioActual = () => new Date().getFullYear();

/** Número con decimales (hectáreas, cubas, sacos…). */
function Numero({ valor, onCambio, placeholder }: { valor: string; onCambio: (v: string) => void; placeholder?: string }) {
  return (
    <input
      type="text"
      inputMode="decimal"
      value={valor}
      placeholder={placeholder}
      onChange={(e) => onCambio(e.target.value.replace(/[^\d.,]/g, ''))}
      className="h-14 w-full rounded-xl border border-linea bg-white px-4 text-xl outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
    />
  );
}

/** Parcelas como fichas para marcar una o varias. */
function ElegirParcelas({ parcelas, valor, onCambio }: { parcelas: Parcela[]; valor: string[]; onCambio: (v: string[]) => void }) {
  if (!parcelas.length) return <Aviso>Primero da de alta tus parcelas.</Aviso>;
  return (
    <div className="grid grid-cols-2 gap-2">
      {parcelas.map((p) => {
        const on = valor.includes(p.id);
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={on}
            onClick={() => onCambio(on ? valor.filter((x) => x !== p.id) : [...valor, p.id])}
            className={`flex min-h-16 flex-col items-start justify-center rounded-xl border-2 px-3 py-2 text-left ${on ? 'border-marca bg-marca text-amarillo' : 'border-linea bg-white'}`}
          >
            <span className="text-base leading-tight font-bold">{p.nombre}</span>
            <span className={`text-sm ${on ? 'text-white/80' : 'text-gris'}`}>
              {fmt(p.hectareas, 2)} ha · {NOMBRE_USO[p.uso].split(' (')[0]}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Barra de nitrógeno por hectárea frente a la referencia. */
function BarraN({ valor, limite = LIMITE_N_ORGANICO }: { valor: number; limite?: number }) {
  const pct = Math.min(100, (valor / limite) * 100);
  const color = pct >= 100 ? 'bg-alerta' : pct >= 75 ? 'bg-estado-naranja' : 'bg-estado-verde';
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-linea" aria-hidden>
      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function Mosaico({
  icono,
  texto,
  detalle,
  onClick,
  ancho,
}: {
  icono: NombreIcono;
  texto: string;
  detalle: string;
  onClick: () => void;
  ancho?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${ancho ? 'col-span-2 ' : ''}flex min-h-32 flex-col items-center justify-center gap-2 rounded-2xl bg-marca px-2 py-3 text-amarillo shadow-md active:bg-marca-oscuro`}
    >
      <Icono nombre={icono} className="h-10 w-10" />
      <span className="text-center text-lg leading-tight font-bold">{texto}</span>
      <span className="text-center text-xs leading-tight text-white/80">{detalle}</span>
    </button>
  );
}

/**
 * Botón de una conexión que aún no está hecha: se ve y se puede tocar, pero solo explica lo que hará.
 * Solo traerá o enviará los datos del propio ganadero (con su Cl@ve, certificado o permiso).
 */
function BotonProximamente({ icono, texto, detalle, explicacion }: { icono: NombreIcono; texto: string; detalle: string; explicacion: string }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-marca bg-white px-4 py-2 text-left active:bg-marca-claro"
      >
        <Icono nombre={icono} className="h-8 w-8 shrink-0 text-marca" />
        <span className="flex flex-1 flex-col">
          <span className="text-lg leading-tight font-bold text-marca">{texto}</span>
          <span className="text-sm text-gris">{detalle}</span>
        </span>
        <span className="shrink-0 rounded-full bg-amarillo px-2 py-0.5 text-xs font-bold text-marca">Pronto</span>
      </button>
      {abierto && <Aviso>{explicacion}</Aviso>}
    </div>
  );
}

const BOTON_PAC = (
  <BotonProximamente
    icono="parcela"
    texto="Cargar mis parcelas de la PAC"
    detalle="Solo las parcelas de tu explotación"
    explicacion="Muy pronto: entrarás con tu Cl@ve o certificado y se cargarán solo tus parcelas (nombre, hectáreas, uso y SIGPAC). Mientras tanto, añádelas a mano."
  />
);

const BOTON_SGA = (
  <BotonProximamente
    icono="sincronizar"
    texto="Conectar con SGA o Campoastur"
    detalle="Solo los datos de tu explotación"
    explicacion="Muy pronto: con tu permiso, se enviará tu cuaderno a SGA (Principado) y se recibirán los abonos que compres en Campoastur, siempre solo los de tu explotación. Mientras tanto, descarga el Excel."
  />
);

const BOTON_CAMPOASTUR = (
  <BotonProximamente
    icono="sincronizar"
    texto="Sincronizar con Campoastur"
    detalle="Tus compras pasan solas a tu catálogo"
    explicacion="Muy pronto: al sincronizar, los abonos y fitosanitarios que compres en Campoastur se añadirán solos a «Mis productos», con su etiqueta, nº de registro y cantidad. Solo los de tu explotación."
  />
);

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-semibold tracking-wide text-gris uppercase">{titulo}</h2>
      {children}
    </section>
  );
}

/** Portada del cuaderno: los apartados y el nitrógeno de este año. */
function Portada({ c, ganado, ir }: { c: TCuaderno; ganado: number; ir: (v: Vista) => void }) {
  const o = obligaciones(c);
  const balance = balanceAnual(c, anioActual());
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Mosaico icono="parcela" texto="Mis parcelas" detalle={`${c.parcelas.length} · ${fmt(o.hectareas, 1)} ha`} onClick={() => ir({ tipo: 'PARCELAS' })} />
        <Mosaico icono="abono" texto="Abonados" detalle={`${c.abonados.length} anotados`} onClick={() => ir({ tipo: 'ABONADOS' })} />
        <Mosaico icono="fito" texto="Tratamientos" detalle={`${c.tratamientos.length} anotados`} onClick={() => ir({ tipo: 'TRATAMIENTOS' })} />
        <Mosaico icono="camara" texto="Mis productos" detalle={`${c.productos.length} comprados`} onClick={() => ir({ tipo: 'PRODUCTOS' })} />
        <Mosaico icono="vaca" texto="Ganado" detalle={`${ganado} anotaciones`} onClick={() => ir({ tipo: 'GANADO' })} />
        <Mosaico icono="libro" texto="Plan de abonado" detalle={o.plan.obligado ? 'Obligatorio' : 'No obligatorio'} onClick={() => ir({ tipo: 'PLAN' })} />
        <Mosaico icono="descargar" texto="Sacar cuaderno" detalle="Excel, imprimir, SGA" onClick={() => ir({ tipo: 'EXPORTAR' })} ancho />
      </div>

      {BOTON_PAC}
      {BOTON_SGA}

      {balance.length > 0 && (
        <Seccion titulo={`Nitrógeno orgánico ${anioActual()} (kg N/ha)`}>
          <ul className="flex flex-col gap-3 rounded-2xl border border-linea bg-white p-4">
            {balance.map((b) => (
              <li key={b.parcela.id} className="flex flex-col gap-1">
                <span className="flex justify-between text-base">
                  <span className="font-semibold">{b.parcela.nombre}</span>
                  <span className="text-gris">
                    {fmt(b.organicoHa)} / {LIMITE_N_ORGANICO}
                    {b.mineralHa > 0 && ` · +${fmt(b.mineralHa)} mineral`}
                  </span>
                </span>
                <BarraN valor={b.organicoHa} />
              </li>
            ))}
          </ul>
          <p className="text-sm text-gris">Cálculo orientativo con valores medios; el análisis del purín da el dato real.</p>
        </Seccion>
      )}
    </>
  );
}

function FormParcela({ inicial, onGuardar, onBorrar }: { inicial?: Parcela; onGuardar: (p: Parcela) => void; onBorrar?: () => void }) {
  const [nombre, setNombre] = useState(inicial?.nombre ?? '');
  const [ha, setHa] = useState(inicial ? String(inicial.hectareas).replace('.', ',') : '');
  const [uso, setUso] = useState<UsoParcela>(inicial?.uso ?? 'PRADO');
  const [cultivo, setCultivo] = useState(inicial?.cultivo ?? '');
  const [sigpac, setSigpac] = useState(inicial?.sigpac ?? '');
  const [borrar, setBorrar] = useState(false);
  const valido = nombre.trim() !== '' && num(ha) > 0;
  return (
    <>
      <Campo titulo="Nombre (como la llamas)">
        <Texto valor={nombre} onCambio={setNombre} placeholder="Ej.: Prao Grande" />
      </Campo>
      <Campo titulo="Superficie (hectáreas)" ayuda="1 ha = 10.000 m². Viene en tu PAC.">
        <Numero valor={ha} onCambio={setHa} placeholder="Ej.: 2,5" />
      </Campo>
      <Campo titulo="Uso">
        <Opciones
          columnas={3}
          valor={uso}
          onCambio={setUso}
          opciones={[
            { valor: 'PRADO', texto: 'Prado' },
            { valor: 'PASTO', texto: 'Pasto' },
            { valor: 'CULTIVO', texto: 'Cultivo' },
          ]}
        />
      </Campo>
      {uso === 'CULTIVO' && (
        <Campo titulo="¿Qué se siembra?">
          <Texto valor={cultivo} onCambio={setCultivo} placeholder="Ej.: Maíz forrajero" />
        </Campo>
      )}
      <Campo titulo="SIGPAC (opcional)" ayuda="Provincia:municipio:polígono:parcela:recinto. Está en tu PAC.">
        <Texto valor={sigpac} onCambio={setSigpac} placeholder="33:26:12:145:1" />
      </Campo>
      <button
        type="button"
        disabled={!valido}
        onClick={() =>
          onGuardar({
            id: inicial?.id ?? nuevoIdCuaderno(),
            nombre: nombre.trim(),
            hectareas: num(ha),
            uso,
            cultivo: uso === 'CULTIVO' ? cultivo.trim() || undefined : undefined,
            sigpac: sigpac.trim() || undefined,
          })
        }
        className={BOTON}
      >
        <Icono nombre="ok" /> Guardar parcela
      </button>
      {onBorrar &&
        (borrar ? (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onBorrar} className="h-14 rounded-xl bg-alerta text-lg font-bold text-white">
              Sí, borrar
            </button>
            <button type="button" onClick={() => setBorrar(false)} className={BOTON_SEC}>
              No
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setBorrar(true)} className="self-center p-2 text-base font-semibold text-alerta">
            Borrar parcela
          </button>
        ))}
    </>
  );
}

function FormAbonado({
  c,
  inicial,
  onGuardar,
  onBorrar,
  onIrCatalogo,
}: {
  c: TCuaderno;
  inicial?: Abonado;
  onGuardar: (a: Abonado) => void;
  onBorrar?: () => void;
  onIrCatalogo: () => void;
}) {
  const [parcelas, setParcelas] = useState<string[]>(inicial?.parcelas ?? []);
  const [productoId, setProductoId] = useState(inicial?.productoId);
  const [producto, setProductoEstado] = useState<Producto>(inicial?.producto ?? 'PURIN');
  const [cantidad, setCantidad] = useState(inicial ? String(inicial.cantidad).replace('.', ',') : '');
  const [unidad, setUnidad] = useState(inicial?.unidad ?? UNIDADES.PURIN[0]);
  const [metodo, setMetodo] = useState(inicial?.metodo ?? METODOS.PURIN[0]);
  const [nombreProducto, setNombreProducto] = useState(inicial?.nombreProducto ?? '');
  const [riqueza, setRiqueza] = useState(inicial?.riquezaN ? String(inicial.riquezaN) : '');
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());
  const [borrar, setBorrar] = useState(false);
  const setProducto = (p: Producto) => {
    setProductoEstado(p);
    setUnidad(UNIDADES[p][0]);
    setMetodo(METODOS[p][0]);
  };

  const borrador: Abonado = {
    id: inicial?.id ?? nuevoIdCuaderno(),
    fecha,
    parcelas,
    producto,
    productoId: producto === 'MINERAL' ? productoId : undefined,
    nombreProducto: producto === 'MINERAL' || producto === 'OTRO' ? nombreProducto.trim() || undefined : undefined,
    cantidad: num(cantidad),
    unidad,
    metodo,
    riquezaN: producto === 'MINERAL' && riqueza ? num(riqueza) : undefined,
  };
  const n = nitrogenoDe(borrador, c.config);
  const ha = parcelas.reduce((s, id) => s + (c.parcelas.find((p) => p.id === id)?.hectareas ?? 0), 0);
  const avisos = avisosAbonado(borrador, hoyIso());
  const elegido = c.productos.find((p) => p.id === productoId);
  const valido = parcelas.length > 0 && num(cantidad) > 0 && (producto !== 'MINERAL' || Boolean(elegido));
  // Lo que se gasta del producto elegido, en su unidad (sacos).
  const gasto = elegido ? (unidad === 'kg' ? num(cantidad) / (elegido.kgPorSaco || c.config.kgPorSaco) : num(cantidad)) || 0 : 0;
  const textoUnidad: Record<string, string> = { cubas: `Cubas (${fmt(c.config.m3PorCuba)} m³)`, m3: 'm³', t: 'Toneladas', sacos: `Sacos (${c.config.kgPorSaco} kg)`, kg: 'kg' };

  return (
    <>
      <Campo titulo="¿Dónde?">
        <ElegirParcelas parcelas={c.parcelas} valor={parcelas} onCambio={setParcelas} />
      </Campo>
      <Campo titulo="¿Qué echaste?">
        <Opciones
          columnas={2}
          valor={producto}
          onCambio={setProducto}
          opciones={(['PURIN', 'ESTIERCOL', 'MINERAL', 'OTRO'] as Producto[]).map((p) => ({ valor: p, texto: NOMBRE_PRODUCTO[p] }))}
        />
      </Campo>
      {producto === 'MINERAL' && (
        <Campo titulo="¿Cuál? (de tus productos)">
          <ElegirDelCatalogo
            c={c}
            tipo="ABONO"
            valor={productoId}
            sinContar={inicial?.id}
            onIrCatalogo={onIrCatalogo}
            onElegir={(p) => {
              setProductoId(p.id);
              setNombreProducto(p.nombre);
              setRiqueza(p.riquezaN ? String(p.riquezaN) : '');
            }}
          />
          {elegido && !elegido.riquezaN && (
            <Campo titulo="% de nitrógeno (mira el saco)">
              <Numero valor={riqueza} onCambio={setRiqueza} placeholder="27" />
            </Campo>
          )}
        </Campo>
      )}
      {producto === 'OTRO' && (
        <Campo titulo="Producto">
          <Texto valor={nombreProducto} onCambio={setNombreProducto} placeholder="Nombre" />
        </Campo>
      )}
      <Campo titulo="¿Cuánto?">
        <Numero valor={cantidad} onCambio={setCantidad} placeholder="Ej.: 4" />
        <Opciones
          columnas={UNIDADES[producto].length === 3 ? 3 : 2}
          valor={unidad}
          onCambio={setUnidad}
          opciones={UNIDADES[producto].map((u) => ({ valor: u, texto: textoUnidad[u] }))}
        />
      </Campo>
      <Campo titulo="¿Cómo?">
        <Opciones
          columnas={METODOS[producto].length === 3 ? 3 : 2}
          valor={metodo}
          onCambio={setMetodo}
          opciones={METODOS[producto].map((m) => ({ valor: m, texto: NOMBRE_METODO[m] }))}
        />
      </Campo>
      <CampoFecha titulo="¿Cuándo?" valor={fecha} onCambio={setFecha} />

      {valido && (
        <div className="flex flex-col gap-1 rounded-2xl bg-marca-claro px-4 py-3 text-marca-oscuro">
          <span className="text-base">
            {fmt(cantidadReal(borrador, c.config), 1)} {producto === 'PURIN' ? 'm³' : producto === 'ESTIERCOL' ? 't' : 'kg'} en {fmt(ha, 2)} ha
          </span>
          <span className="text-xl font-bold">
            ≈ {fmt(n.organico + n.mineral)} kg de nitrógeno · {fmt((n.organico + n.mineral) / (ha || 1))} kg N/ha
          </span>
        </div>
      )}
      {elegido && gasto > 0 && (
        <div className="rounded-2xl border border-linea bg-white px-4 py-3">
          <span className="text-base font-semibold">Después de esto, de {elegido.nombre}:</span>
          <Existencias c={c} p={elegido} sinContar={inicial?.id} gastar={gasto} />
        </div>
      )}
      {avisos.map((a) => (
        <Aviso key={a} tipo="error">
          {a}
        </Aviso>
      ))}

      <button type="button" disabled={!valido} onClick={() => onGuardar(borrador)} className={BOTON}>
        <Icono nombre="ok" /> Guardar abonado
      </button>
      {onBorrar &&
        (borrar ? (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onBorrar} className="h-14 rounded-xl bg-alerta text-lg font-bold text-white">
              Sí, borrar
            </button>
            <button type="button" onClick={() => setBorrar(false)} className={BOTON_SEC}>
              No
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setBorrar(true)} className="self-center p-2 text-base font-semibold text-alerta">
            Borrar abonado
          </button>
        ))}
    </>
  );
}

function FormTratamiento({
  c,
  inicial,
  onGuardar,
  onBorrar,
  onIrCatalogo,
}: {
  c: TCuaderno;
  inicial?: Tratamiento;
  onGuardar: (t: Tratamiento) => void;
  onBorrar?: () => void;
  onIrCatalogo: () => void;
}) {
  // El carné de aplicador se recuerda del último tratamiento.
  const ultimoAplicador = [...c.tratamientos].sort((a, b) => b.fecha.localeCompare(a.fecha))[0]?.aplicador ?? '';
  const [t, setT] = useState<Tratamiento>(
    inicial ?? { id: nuevoIdCuaderno(), fecha: hoyIso(), parcelas: [], producto: '', registro: '', dosis: '', motivo: '', aplicador: ultimoAplicador },
  );
  const [usado, setUsado] = useState(inicial?.cantidadUsada ? String(inicial.cantidadUsada).replace('.', ',') : '');
  const [aMano, setAMano] = useState(Boolean(inicial && !inicial.productoId));
  const cambio = (k: keyof Tratamiento) => (v: string) => setT((x) => ({ ...x, [k]: v }));
  const elegido = c.productos.find((p) => p.id === t.productoId);
  const ha = t.parcelas.reduce((s, id) => s + (c.parcelas.find((p) => p.id === id)?.hectareas ?? 0), 0);
  // «3 l/ha» × hectáreas = lo que se gasta, como sugerencia.
  const dosisHa = num((elegido?.dosis ?? '').match(/[\d.,]+/)?.[0] ?? '');
  const sugerido = dosisHa > 0 && ha > 0 ? Math.round(dosisHa * ha * 10) / 10 : 0;
  const valido = t.parcelas.length > 0 && t.producto.trim() !== '' && (Boolean(elegido) ? num(usado) > 0 || sugerido > 0 : t.registro.trim() !== '');
  const guardar = () =>
    onGuardar({ ...t, cantidadUsada: elegido ? num(usado) || sugerido : undefined, productoId: elegido ? t.productoId : undefined });
  return (
    <>
      <Campo titulo="¿Dónde?">
        <ElegirParcelas parcelas={c.parcelas} valor={t.parcelas} onCambio={(p) => setT((x) => ({ ...x, parcelas: p }))} />
      </Campo>
      {!aMano ? (
        <Campo titulo="¿Qué producto? (de tus productos)">
          <ElegirDelCatalogo
            c={c}
            tipo="FITO"
            valor={t.productoId}
            sinContar={inicial?.id}
            onIrCatalogo={onIrCatalogo}
            onElegir={(p: ProductoCatalogo) =>
              setT((x) => ({ ...x, productoId: p.id, producto: p.nombre, registro: p.registro ?? '', dosis: p.dosis ?? '' }))
            }
          />
          {elegido && (
            <>
              <p className="text-sm text-gris">
                {[elegido.registro && `Registro ${elegido.registro}`, elegido.dosis && `Dosis ${elegido.dosis}`].filter(Boolean).join(' · ') ||
                  'Sin datos de etiqueta todavía'}
              </p>
              <Campo titulo={`¿Cuánto gastaste? (${elegido.unidad === 'l' ? 'litros' : 'kg'})`}>
                <Numero valor={usado} onCambio={setUsado} placeholder={sugerido ? `${fmt(sugerido, 1)} (según la dosis)` : 'Ej.: 3'} />
              </Campo>
              <Existencias c={c} p={elegido} sinContar={inicial?.id} gastar={num(usado) || sugerido} />
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setAMano(true);
              setT((x) => ({ ...x, productoId: undefined }));
            }}
            className="self-start text-base font-medium text-marca underline"
          >
            Es otro producto: escribirlo
          </button>
        </Campo>
      ) : (
        <>
          <Campo titulo="Producto">
            <Texto valor={t.producto} onCambio={cambio('producto')} placeholder="Nombre comercial" />
          </Campo>
          <div className="grid grid-cols-2 gap-2">
            <Campo titulo="Nº de registro">
              <Texto valor={t.registro} onCambio={cambio('registro')} placeholder="ES-00000" />
            </Campo>
            <Campo titulo="Dosis">
              <Texto valor={t.dosis} onCambio={cambio('dosis')} placeholder="3 l/ha" />
            </Campo>
          </div>
        </>
      )}
      <Campo titulo="¿Para qué?">
        <Texto valor={t.motivo} onCambio={cambio('motivo')} placeholder="Ej.: malas hierbas, ortigas…" />
      </Campo>
      <Campo titulo="Carné de aplicador (ROPO)">
        <Texto valor={t.aplicador} onCambio={cambio('aplicador')} placeholder="Nº de carné o empresa" />
      </Campo>
      <CampoFecha titulo="¿Cuándo?" valor={t.fecha} onCambio={cambio('fecha')} />
      <button type="button" disabled={!valido} onClick={guardar} className={BOTON}>
        <Icono nombre="ok" /> Guardar tratamiento
      </button>
      {onBorrar && (
        <button type="button" onClick={onBorrar} className="self-center p-2 text-base font-semibold text-alerta">
          Borrar tratamiento
        </button>
      )}
    </>
  );
}

/** Fila de lista con icono, título, detalle y flecha. */
function Fila({ icono, titulo, detalle, derecha, onClick }: { icono: NombreIcono; titulo: string; detalle: string; derecha?: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-fondo">
        <Icono nombre={icono} className="h-7 w-7 shrink-0 text-marca" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="line-clamp-2 text-lg leading-tight font-semibold">{titulo}</span>
          <span className="line-clamp-2 text-sm text-gris">{detalle}</span>
        </span>
        {derecha && <span className="shrink-0 text-sm font-semibold text-marca">{derecha}</span>}
        <Icono nombre="derecha" className="h-5 w-5 shrink-0 text-gris" />
      </button>
    </li>
  );
}

/**
 * Cuaderno de explotación (Asturias): portada con los apartados: parcelas, abonados (y dentro «Anotar abonado»),
 * tratamientos, registro del ganado, plan de abonado y sacar el cuaderno (Excel / imprimir / SGA).
 */
export function Cuaderno({
  cuaderno: c,
  onCambiar,
  registros,
  onVerRegistro,
  onVolver,
}: {
  cuaderno: TCuaderno;
  onCambiar: (c: TCuaderno) => void;
  registros: Registro[];
  onVerRegistro: (id: string) => void;
  onVolver: () => void;
}) {
  const [vista, setVista] = useState<Vista>({ tipo: 'INICIO' });
  const ir = (v: Vista) => {
    setVista(v);
    window.scrollTo(0, 0);
  };
  const portada = () => ir({ tipo: 'INICIO' });
  const nombreParcelas = (ids: string[]) => ids.map((id) => c.parcelas.find((p) => p.id === id)?.nombre ?? '¿?').join(', ');

  if (vista.tipo === 'GANADO') {
    return <LibroCampo registros={registros} onVer={onVerRegistro} onVolver={portada} titulo="Registro del ganado" />;
  }

  const pantalla = (titulo: string, contenido: ReactNode, volver = portada, subtitulo?: string) => (
    <Pantalla>
      <Cabecera titulo={titulo} subtitulo={subtitulo} onVolver={volver} />
      <Cuerpo>{contenido}</Cuerpo>
    </Pantalla>
  );

  switch (vista.tipo) {
    case 'PARCELAS':
      return pantalla(
        'Mis parcelas',
        <>
          {BOTON_PAC}
          <ul className="divide-y divide-linea rounded-xl border border-linea bg-white">
            {c.parcelas.map((p) => (
              <Fila
                key={p.id}
                icono="parcela"
                titulo={p.nombre}
                detalle={[NOMBRE_USO[p.uso], p.cultivo, p.sigpac].filter(Boolean).join(' · ')}
                derecha={`${fmt(p.hectareas, 2)} ha`}
                onClick={() => ir({ tipo: 'PARCELA', id: p.id })}
              />
            ))}
          </ul>
          <button type="button" onClick={() => ir({ tipo: 'PARCELA' })} className={BOTON}>
            <Icono nombre="altas" /> Añadir parcela
          </button>
        </>,
      );
    case 'PARCELA': {
      const previa = c.parcelas.find((p) => p.id === vista.id);
      return pantalla(
        previa ? previa.nombre : 'Nueva parcela',
        <FormParcela
          inicial={previa}
          onGuardar={(p) => {
            onCambiar({ ...c, parcelas: previa ? c.parcelas.map((x) => (x.id === p.id ? p : x)) : [...c.parcelas, p] });
            ir({ tipo: 'PARCELAS' });
          }}
          onBorrar={
            previa
              ? () => {
                  onCambiar({ ...c, parcelas: c.parcelas.filter((x) => x.id !== previa.id) });
                  ir({ tipo: 'PARCELAS' });
                }
              : undefined
          }
        />,
        () => ir({ tipo: 'PARCELAS' }),
      );
    }
    case 'ABONAR': {
      const previo = c.abonados.find((a) => a.id === vista.id);
      const volver = () => ir({ tipo: 'ABONADOS' });
      return pantalla(
        previo ? 'Editar abonado' : 'Anotar abonado',
        <FormAbonado
          key={vista.id ?? 'nuevo'}
          c={c}
          inicial={previo}
          onIrCatalogo={() => ir({ tipo: 'PRODUCTOS' })}
          onGuardar={(a) => {
            onCambiar({ ...c, abonados: previo ? c.abonados.map((x) => (x.id === a.id ? a : x)) : [...c.abonados, a] });
            ir({ tipo: 'ABONADOS' });
          }}
          onBorrar={
            previo
              ? () => {
                  onCambiar({ ...c, abonados: c.abonados.filter((x) => x.id !== previo.id) });
                  ir({ tipo: 'ABONADOS' });
                }
              : undefined
          }
        />,
        volver,
        'Registro de fertilización',
      );
    }
    case 'ABONADOS': {
      const lista = [...c.abonados].sort((a, b) => b.fecha.localeCompare(a.fecha));
      return pantalla(
        'Abonados',
        <>
          <button type="button" onClick={() => ir({ tipo: 'ABONAR' })} className={BOTON}>
            <Icono nombre="altas" /> Anotar abonado
          </button>
          {lista.length === 0 ? (
            <p className="rounded-xl border border-linea p-4 text-base text-gris">Aún no hay abonados anotados.</p>
          ) : (
            <ul className="divide-y divide-linea rounded-xl border border-linea bg-white">
              {lista.map((a) => {
                const n = nitrogenoDe(a, c.config);
                return (
                  <Fila
                    key={a.id}
                    icono="abono"
                    titulo={`${a.nombreProducto ?? NOMBRE_PRODUCTO[a.producto]} · ${fmt(a.cantidad, 1)} ${a.unidad}`}
                    detalle={`${fechaBonita(a.fecha)} · ${nombreParcelas(a.parcelas)} · ${NOMBRE_METODO[a.metodo]}`}
                    derecha={`${fmt(n.organico + n.mineral)} kg N`}
                    onClick={() => ir({ tipo: 'ABONAR', id: a.id })}
                  />
                );
              })}
            </ul>
          )}
        </>,
        portada,
        'Registro de fertilización',
      );
    }
    case 'TRATAMIENTOS':
      return pantalla(
        'Tratamientos',
        <>
          <button type="button" onClick={() => ir({ tipo: 'TRATAMIENTO' })} className={BOTON}>
            <Icono nombre="altas" /> Anotar tratamiento
          </button>
          {c.tratamientos.length === 0 ? (
            <p className="rounded-xl border border-linea p-4 text-base text-gris">Sin tratamientos. En prados es lo normal.</p>
          ) : (
            <ul className="divide-y divide-linea rounded-xl border border-linea bg-white">
              {[...c.tratamientos]
                .sort((a, b) => b.fecha.localeCompare(a.fecha))
                .map((t) => (
                  <Fila
                    key={t.id}
                    icono="fito"
                    titulo={t.producto}
                    detalle={`${fechaBonita(t.fecha)} · ${nombreParcelas(t.parcelas)} · ${t.dosis}`}
                    onClick={() => ir({ tipo: 'TRATAMIENTO', id: t.id })}
                  />
                ))}
            </ul>
          )}
          <p className="text-sm text-gris">Desde el 1 de enero de 2027 los tratamientos solo valen anotados en formato electrónico.</p>
        </>,
        portada,
        'Fitosanitarios',
      );
    case 'TRATAMIENTO': {
      const previo = c.tratamientos.find((t) => t.id === vista.id);
      return pantalla(
        previo ? 'Editar tratamiento' : 'Anotar tratamiento',
        <FormTratamiento
          c={c}
          inicial={previo}
          onIrCatalogo={() => ir({ tipo: 'PRODUCTOS' })}
          onGuardar={(t) => {
            onCambiar({ ...c, tratamientos: previo ? c.tratamientos.map((x) => (x.id === t.id ? t : x)) : [...c.tratamientos, t] });
            ir({ tipo: 'TRATAMIENTOS' });
          }}
          onBorrar={
            previo
              ? () => {
                  onCambiar({ ...c, tratamientos: c.tratamientos.filter((x) => x.id !== previo.id) });
                  ir({ tipo: 'TRATAMIENTOS' });
                }
              : undefined
          }
        />,
        () => ir({ tipo: 'TRATAMIENTOS' }),
      );
    }
    case 'PLAN': {
      const o = obligaciones(c);
      const balance = balanceAnual(c, anioActual());
      return pantalla(
        'Plan de abonado',
        <>
          <Aviso tipo={o.plan.obligado ? 'error' : 'info'}>{o.plan.motivo}</Aviso>
          <Seccion titulo="Tu explotación">
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { v: fmt(o.hectareas, 1), t: 'ha en total' },
                { v: fmt(o.hectareasCultivo, 1), t: 'ha de cultivo' },
                { v: String(c.parcelas.length), t: 'parcelas' },
              ].map((x) => (
                <div key={x.t} className="rounded-xl border border-linea bg-white py-3">
                  <div className="text-2xl font-extrabold text-marca">{x.v}</div>
                  <div className="text-xs text-gris">{x.t}</div>
                </div>
              ))}
            </div>
          </Seccion>
          <Seccion titulo={`Borrador ${anioActual()} por parcela`}>
            <ul className="flex flex-col gap-3 rounded-2xl border border-linea bg-white p-4">
              {balance.map((b) => {
                const margen = Math.max(0, LIMITE_N_ORGANICO - b.organicoHa);
                return (
                  <li key={b.parcela.id} className="flex flex-col gap-1">
                    <span className="text-base font-bold">{b.parcela.nombre}</span>
                    <BarraN valor={b.organicoHa} />
                    <span className="text-sm text-gris">
                      Llevas {fmt(b.organicoHa)} kg N/ha de purín o estiércol.{' '}
                      {margen > 0
                        ? `Caben ≈ ${fmt((margen * b.parcela.hectareas) / (c.config.nPurin * c.config.m3PorCuba), 1)} cubas más este año.`
                        : 'No eches más purín este año en esta parcela.'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Seccion>
          <p className="text-sm text-gris">
            El plan definitivo lo firma un técnico (o se hace con un cuaderno digital reconocido). Con «Sacar cuaderno» le pasas
            todos los datos.
          </p>
          <button type="button" onClick={() => ir({ tipo: 'EXPORTAR' })} className={BOTON}>
            <Icono nombre="descargar" /> Pasar los datos al técnico
          </button>
        </>,
      );
    }
    case 'PRODUCTOS':
      return pantalla(
        'Mis productos',
        <MisProductos
          c={c}
          botonCampoastur={BOTON_CAMPOASTUR}
          onAbrir={(p) => ir({ tipo: 'PRODUCTO', id: p.id })}
          onFoto={(foto) => ir({ tipo: 'PRODUCTO', foto })}
          onNuevo={() => ir({ tipo: 'PRODUCTO' })}
        />,
        portada,
        'Abonos y fitosanitarios comprados',
      );
    case 'PRODUCTO': {
      const previo = c.productos.find((p) => p.id === vista.id);
      return pantalla(
        previo ? previo.nombre : vista.foto ? 'Producto de la foto' : 'Nuevo producto',
        <FormProducto
          key={vista.id ?? vista.foto ?? 'nuevo'}
          inicial={previo ?? productoNuevo(vista.foto)}
          onGuardar={(p) => {
            onCambiar({ ...c, productos: previo ? c.productos.map((x) => (x.id === p.id ? p : x)) : [...c.productos, p] });
            ir({ tipo: 'PRODUCTOS' });
          }}
          onBorrar={
            previo
              ? () => {
                  onCambiar({ ...c, productos: c.productos.filter((x) => x.id !== previo.id) });
                  ir({ tipo: 'PRODUCTOS' });
                }
              : undefined
          }
        />,
        () => ir({ tipo: 'PRODUCTOS' }),
      );
    }
    case 'EXPORTAR':
      return pantalla(
        'Sacar el cuaderno',
        <>
          {BOTON_SGA}
          <button
            type="button"
            onClick={() => descargarArchivo(`cuaderno-explotacion-${hoyIso()}.csv`, cuadernoCsv(c), 'text/csv;charset=utf-8')}
            className={BOTON}
          >
            <Icono nombre="descargar" /> Descargar en Excel
          </button>
          <button type="button" onClick={() => window.print()} className={BOTON_SEC}>
            Imprimir / guardar en PDF
          </button>
          <Seccion titulo="Pasarlo a la Administración (SGA)">
            <ol className="flex flex-col gap-2 rounded-2xl border border-linea bg-white p-4 text-base">
              <li>
                <b>1.</b> En Asturias el cuaderno digital va en <b>SGA</b> (la aplicación de la PAC), con Cl@ve o certificado.
              </li>
              <li>
                <b>2.</b> Las parcelas son las de tu PAC: si pones el SIGPAC en cada una, coinciden.
              </li>
              <li>
                <b>3.</b> Pasa los abonados de este Excel o díselo a tu OCA, a tu técnico o a tu cooperativa (por ejemplo, la que te vende el
                abono): pueden hacerlo por ti como entidad colaboradora si les das permiso.
              </li>
            </ol>
          </Seccion>
          <Seccion titulo="Valores para el cálculo">
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['m3PorCuba', 'm³ por cuba'],
                  ['kgPorSaco', 'kg por saco'],
                  ['nPurin', 'kg N por m³ de purín'],
                  ['nEstiercol', 'kg N por t de estiércol'],
                ] as const
              ).map(([k, t]) => (
                <Campo key={k} titulo={t}>
                  <Numero
                    valor={String(c.config[k]).replace('.', ',')}
                    onCambio={(v) => num(v) > 0 && onCambiar({ ...c, config: { ...c.config, [k]: num(v) } })}
                  />
                </Campo>
              ))}
            </div>
            <p className="text-sm text-gris">Si tienes un análisis del purín, pon aquí su nitrógeno para que las cuentas salgan exactas.</p>
          </Seccion>
        </>,
      );
    default:
      return pantalla(
        'Cuaderno de explotación',
        <Portada c={c} ganado={registros.length} ir={ir} />,
        onVolver,
        'Asturias',
      );
  }
}
