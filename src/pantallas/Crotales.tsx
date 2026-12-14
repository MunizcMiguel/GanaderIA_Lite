import { useState, type ReactNode } from 'react';
import { useCenso } from '../censo';
import {
  ESTADO_PERDIDO,
  nuevoIdCrotal,
  PROVEEDORES,
  rangoCrotales,
  registrarLote,
  type GestionCrotales,
  type Oreja,
  type Perdido,
  type Proveedor,
} from '../crotales';
import { soloCifras } from '../ganaderia';
import { Icono } from '../iconos';
import { Aviso, Cabecera, Campo, Cuerpo, Opciones, Pantalla, Texto } from '../ui';
import { crotalValido, fechaBonita, hoyIso } from '../util';
import { CampoAnimal } from './CamposCrotal';

type Pestana = 'PEDIR' | 'PERDIDOS' | 'RECIBIDOS';

const BOTON =
  'flex h-14 items-center justify-center gap-2 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro disabled:bg-linea disabled:text-gris disabled:shadow-none';

function Tarjeta({ children }: { children: ReactNode }) {
  return <section className="flex flex-col gap-4 rounded-xl border border-linea p-4">{children}</section>;
}

/** Ventana que anuncia la futura plataforma de pago (aún no hay enlace ni pago). */
function AvisoPago({ onCerrar }: { onCerrar: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="Pedido online" onClick={onCerrar}>
      <div onClick={(e) => e.stopPropagation()} className="flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-white p-5 text-center shadow-xl">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amarillo text-marca">
          <Icono nombre="crotal" className="h-8 w-8" />
        </span>
        <p className="text-xl font-bold">Pedido online</p>
        <p className="text-base">Aquí habrá una plataforma de pago para realizar el pedido online.</p>
        <button type="button" onClick={onCerrar} className={BOTON}>
          Entendido
        </button>
      </div>
    </div>
  );
}

/** Botón «Pedir online» que abre el aviso de la plataforma de pago. */
function BotonPedirOnline({ texto }: { texto: string }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="flex h-14 items-center justify-center gap-2 rounded-2xl border-2 border-marca bg-white text-lg font-bold text-marca active:bg-marca-claro"
      >
        <Icono nombre="crotal" className="h-6 w-6" /> {texto}
      </button>
      {abierto && <AvisoPago onCerrar={() => setAbierto(false)} />}
    </>
  );
}

function Pedir({
  gestion,
  onGestion,
  libres,
  onIrARecibidos,
}: {
  gestion: GestionCrotales;
  onGestion: (g: GestionCrotales) => void;
  libres: number;
  onIrARecibidos: (cantidad: number, pedidoId: string) => void;
}) {
  const [cantidad, setCantidad] = useState('25');
  const [proveedor, setProveedor] = useState<Proveedor>('AZASA');
  const pendientes = gestion.pedidos.filter((p) => p.estado === 'PEDIDO');

  return (
    <>
      {libres < 10 && (
        <Aviso tipo="error">Te quedan {libres} crotales sin asignar. Conviene pedir más antes de los próximos partos.</Aviso>
      )}
      <Tarjeta>
        <h2 className="text-lg font-bold">Anotar un pedido</h2>
        <Campo titulo="¿Cuántos?">
          <Opciones
            columnas={2}
            valor={cantidad}
            onCambio={setCantidad}
            opciones={['10', '25', '50', '100'].map((c) => ({ valor: c, texto: c }))}
          />
        </Campo>
        <Campo titulo="Proveedor">
          <Opciones valor={proveedor} onCambio={setProveedor} opciones={PROVEEDORES.map((p) => ({ valor: p, texto: p }))} />
        </Campo>
        <button
          type="button"
          className={BOTON}
          onClick={() =>
            onGestion({
              ...gestion,
              pedidos: [
                { id: nuevoIdCrotal(), fecha: hoyIso(), cantidad: Number(cantidad), proveedor, estado: 'PEDIDO' },
                ...gestion.pedidos,
              ],
            })
          }
        >
          <Icono nombre="subir" className="h-6 w-6" />
          Anotar pedido de {cantidad} crotales
        </button>
        <p className="text-sm text-gris">Anota aquí lo que pides a tu proveedor para llevar la cuenta.</p>
        <BotonPedirOnline texto="Pedir crotales online" />
      </Tarjeta>

      {gestion.pedidos.length > 0 && (
        <Campo titulo="Pedidos">
          <ul className="divide-y divide-linea rounded-xl border border-linea">
            {gestion.pedidos.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-lg font-semibold">
                    {p.cantidad} crotales · {p.proveedor}
                  </span>
                  <span className="text-sm text-gris">
                    Pedido el {fechaBonita(p.fecha)}
                    {p.fechaRecibido ? ` · recibido el ${fechaBonita(p.fechaRecibido)}` : ''}
                  </span>
                </span>
                {p.estado === 'PEDIDO' ? (
                  <button
                    type="button"
                    onClick={() => onIrARecibidos(p.cantidad, p.id)}
                    className="rounded-xl bg-marca px-3 py-2 text-sm font-bold text-amarillo"
                  >
                    Ya han llegado
                  </button>
                ) : (
                  <span className="flex items-center gap-1 text-sm font-semibold text-marca">
                    <Icono nombre="ok" className="h-5 w-5" /> Recibido
                  </span>
                )}
              </li>
            ))}
          </ul>
          {pendientes.length > 0 && <p className="text-sm text-gris">{pendientes.length} pedido(s) pendientes de llegar.</p>}
        </Campo>
      )}
    </>
  );
}

function Perdidos({ gestion, onGestion }: { gestion: GestionCrotales; onGestion: (g: GestionCrotales) => void }) {
  const [crotal, setCrotal] = useState('');
  const [oreja, setOreja] = useState<Oreja | ''>('');
  const [clave, setClave] = useState(0);

  const cambiar = (id: string, f: (p: Perdido) => Perdido | null) =>
    onGestion({
      ...gestion,
      perdidos: gestion.perdidos.flatMap((p) => {
        if (p.id !== id) return [p];
        const n = f(p);
        return n ? [n] : [];
      }),
    });

  const siguiente: Record<Perdido['estado'], { estado: Perdido['estado']; texto: string } | null> = {
    PENDIENTE: { estado: 'PEDIDO', texto: 'Duplicado pedido' },
    PEDIDO: { estado: 'REPUESTO', texto: 'Ya está puesto' },
    REPUESTO: null,
  };

  return (
    <>
      <Tarjeta>
        <h2 className="text-lg font-bold">Anotar un crotal perdido</h2>
        <CampoAnimal key={clave} titulo="Animal" valor={crotal} onCambio={setCrotal} />
        <Campo titulo="¿Qué oreja?">
          <Opciones
            columnas={3}
            valor={oreja}
            onCambio={setOreja}
            opciones={[
              { valor: 'IZQUIERDA', texto: 'Izquierda' },
              { valor: 'DERECHA', texto: 'Derecha' },
              { valor: 'LAS DOS', texto: 'Las dos' },
            ]}
          />
        </Campo>
        <button
          type="button"
          className={BOTON}
          disabled={!crotalValido(crotal) || !oreja}
          onClick={() => {
            if (!oreja) return;
            onGestion({
              ...gestion,
              perdidos: [{ id: nuevoIdCrotal(), crotal, oreja, fecha: hoyIso(), estado: 'PENDIENTE' }, ...gestion.perdidos],
            });
            setCrotal('');
            setOreja('');
            setClave((k) => k + 1);
          }}
        >
          Anotar crotal perdido
        </button>
        <p className="text-sm text-gris">El duplicado se pide a tu proveedor (AZASA / Datamars) o en RemoWeb.</p>
        <BotonPedirOnline texto="Pedir duplicados online" />
      </Tarjeta>

      {gestion.perdidos.length > 0 && (
        <Campo titulo="Crotales perdidos">
          <ul className="divide-y divide-linea rounded-xl border border-linea">
            {gestion.perdidos.map((p) => {
              const sig = siguiente[p.estado];
              return (
                <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-mono text-xl font-bold">…{p.crotal.slice(-4)}</span>
                    <span className="text-sm text-gris">
                      Oreja {p.oreja.toLowerCase()} · anotado el {fechaBonita(p.fecha)}
                    </span>
                    <span className={`text-sm font-semibold ${p.estado === 'PENDIENTE' ? 'text-alerta' : 'text-marca'}`}>
                      {ESTADO_PERDIDO[p.estado]}
                    </span>
                  </span>
                  {sig && (
                    <button
                      type="button"
                      onClick={() => cambiar(p.id, (x) => ({ ...x, estado: sig.estado }))}
                      className="rounded-xl bg-marca px-3 py-2 text-sm font-bold text-amarillo"
                    >
                      {sig.texto}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => cambiar(p.id, () => null)}
                    aria-label="Quitar de la lista"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-gris active:bg-fondo"
                  >
                    <Icono nombre="cerrar" className="h-5 w-5" />
                  </button>
                </li>
              );
            })}
          </ul>
        </Campo>
      )}
    </>
  );
}

function Recibidos({
  gestion,
  onGestion,
  onRecibir,
  cantidadInicial,
  pedidoId,
}: {
  gestion: GestionCrotales;
  onGestion: (g: GestionCrotales) => void;
  onRecibir: (crotales: string[]) => void;
  cantidadInicial: string;
  pedidoId: string | null;
}) {
  const { libres } = useCenso();
  const [primero, setPrimero] = useState('');
  const [cantidad, setCantidad] = useState(cantidadInicial);
  const [hecho, setHecho] = useState('');
  const rango = rangoCrotales(primero, Number(soloCifras(cantidad)) || 0);

  return (
    <>
      <Tarjeta>
        <h2 className="text-lg font-bold">Registrar crotales recibidos</h2>
        <Campo titulo="Primer crotal del lote" ayuda="Las 12 cifras, sin «ES».">
          <Texto valor={primero} onCambio={(v) => setPrimero(soloCifras(v).slice(0, 12))} placeholder="030041205501" numerico />
        </Campo>
        <Campo titulo="¿Cuántos son?">
          <Texto valor={cantidad} onCambio={(v) => setCantidad(soloCifras(v).slice(0, 3))} placeholder="25" numerico />
        </Campo>
        {rango.length > 0 && (
          <p className="text-base">
            Del <strong className="font-mono">…{rango[0].slice(-4)}</strong> al{' '}
            <strong className="font-mono">…{rango[rango.length - 1].slice(-4)}</strong> ({rango.length} crotales)
          </p>
        )}
        <button
          type="button"
          className={BOTON}
          disabled={rango.length === 0}
          onClick={() => {
            onRecibir(rango);
            let g = registrarLote(gestion, rango);
            if (pedidoId) {
              g = {
                ...g,
                pedidos: g.pedidos.map((p) => (p.id === pedidoId ? { ...p, estado: 'RECIBIDO', fechaRecibido: hoyIso() } : p)),
              };
            }
            onGestion(g);
            setHecho(`Añadidos ${rango.length} crotales a tus crotales sin asignar.`);
            setPrimero('');
          }}
        >
          <Icono nombre="bajar" className="h-6 w-6" />
          Añadir a mis crotales
        </button>
        {hecho && <p className="text-base font-semibold text-marca">{hecho}</p>}
      </Tarjeta>

      <Campo titulo={`Sin asignar (${libres.length})`} ayuda="Se usan en Nacimiento: el siguiente libre sale el primero.">
        {libres.length === 0 ? (
          <p className="rounded-xl border border-linea p-4 text-base text-gris">No te quedan crotales sin asignar.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {libres.map((c) => (
              <span key={c} className="rounded-lg border border-linea px-2 py-1 font-mono text-base font-semibold">
                …{c.slice(-4)}
              </span>
            ))}
          </div>
        )}
      </Campo>

      {gestion.lotes.length > 0 && (
        <Campo titulo="Lotes recibidos">
          <ul className="divide-y divide-linea rounded-xl border border-linea">
            {gestion.lotes.map((l) => (
              <li key={l.id} className="flex flex-col px-4 py-3">
                <span className="text-base font-semibold">
                  {l.cantidad} crotales · {fechaBonita(l.fecha)}
                </span>
                <span className="font-mono text-sm text-gris">
                  {l.desde} → …{l.hasta.slice(-4)}
                </span>
              </li>
            ))}
          </ul>
        </Campo>
      )}
    </>
  );
}

/** Crotales: pedir nuevos, anotar los perdidos (duplicados) y registrar los recibidos. */
export function Crotales({
  gestion,
  onGestion,
  onRecibir,
  onVolver,
}: {
  gestion: GestionCrotales;
  onGestion: (g: GestionCrotales) => void;
  onRecibir: (crotales: string[]) => void;
  onVolver: () => void;
}) {
  const { libres } = useCenso();
  const [pestana, setPestana] = useState<Pestana>('PEDIR');
  const [desdePedido, setDesdePedido] = useState<{ cantidad: string; id: string | null }>({ cantidad: '25', id: null });
  const perdidosPendientes = gestion.perdidos.filter((p) => p.estado !== 'REPUESTO').length;

  return (
    <Pantalla>
      <Cabecera titulo="Crotales" subtitulo={`${libres.length} sin asignar`} onVolver={onVolver} />
      <Cuerpo>
        <Opciones
          columnas={3}
          valor={pestana}
          onCambio={setPestana}
          opciones={[
            { valor: 'PEDIR', texto: 'Pedir' },
            { valor: 'PERDIDOS', texto: perdidosPendientes ? `Perdidos (${perdidosPendientes})` : 'Perdidos' },
            { valor: 'RECIBIDOS', texto: 'Recibidos' },
          ]}
        />
        {pestana === 'PEDIR' && (
          <Pedir
            gestion={gestion}
            onGestion={onGestion}
            libres={libres.length}
            onIrARecibidos={(cantidad, id) => {
              setDesdePedido({ cantidad: String(cantidad), id });
              setPestana('RECIBIDOS');
            }}
          />
        )}
        {pestana === 'PERDIDOS' && <Perdidos gestion={gestion} onGestion={onGestion} />}
        {pestana === 'RECIBIDOS' && (
          <Recibidos
            key={desdePedido.id ?? 'manual'}
            gestion={gestion}
            onGestion={onGestion}
            onRecibir={onRecibir}
            cantidadInicial={desdePedido.cantidad}
            pedidoId={desdePedido.id}
          />
        )}
      </Cuerpo>
    </Pantalla>
  );
}
