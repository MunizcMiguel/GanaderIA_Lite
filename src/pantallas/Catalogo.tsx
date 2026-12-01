import { useRef, useState } from 'react';
import { nuevoIdCuaderno, queda, type Cuaderno, type ProductoCatalogo } from '../cuaderno';
import { Icono } from '../iconos';
import { logoReducido } from '../mataderos';
import { Aviso, Campo, Opciones, Texto } from '../ui';
import { hoyIso } from '../util';

const BOTON =
  'flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-marca px-4 text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro disabled:bg-linea disabled:text-gris disabled:shadow-none';
const BOTON_SEC = 'flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-linea bg-white px-4 text-lg font-semibold active:bg-fondo';

const fmt = (n: number, dec = 1) => n.toLocaleString('es-ES', { maximumFractionDigits: dec });
const num = (v: string) => Number(v.replace(',', '.'));
const NOMBRE_UNIDAD: Record<ProductoCatalogo['unidad'], string> = { sacos: 'sacos', l: 'litros', kg: 'kg' };

/** Foto del producto o, si no hay, su icono. */
function Miniatura({ p, className = 'h-14 w-14' }: { p: ProductoCatalogo; className?: string }) {
  return p.foto ? (
    <img src={p.foto} alt="" className={`${className} shrink-0 rounded-xl border border-linea bg-white object-contain`} />
  ) : (
    <span className={`${className} flex shrink-0 items-center justify-center rounded-xl bg-marca-claro text-marca`}>
      <Icono nombre={p.tipo === 'ABONO' ? 'abono' : 'fito'} className="h-8 w-8" />
    </span>
  );
}

function Origen({ p }: { p: ProductoCatalogo }) {
  const t = { CAMPOASTUR: 'Campoastur', FOTO: 'Foto', MANUAL: 'A mano' }[p.origen];
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-bold ${p.origen === 'CAMPOASTUR' ? 'bg-amarillo text-marca' : 'bg-linea text-tinta'}`}
    >
      {t}
    </span>
  );
}

/** «Quedan 12 de 20 sacos» con una barra. */
export function Existencias({ c, p, sinContar, gastar = 0 }: { c: Cuaderno; p: ProductoCatalogo; sinContar?: string; gastar?: number }) {
  const q = queda(c, p, sinContar) - gastar;
  const pct = p.comprado > 0 ? Math.max(0, Math.min(100, (q / p.comprado) * 100)) : 0;
  return (
    <span className="flex flex-col gap-1">
      <span className={`text-sm ${q < 0 ? 'font-bold text-alerta' : 'text-gris'}`}>
        {q < 0 ? `Faltan ${fmt(-q)} ${NOMBRE_UNIDAD[p.unidad]}` : `Quedan ${fmt(q)} de ${fmt(p.comprado)} ${NOMBRE_UNIDAD[p.unidad]}`}
      </span>
      <span className="h-2 w-full overflow-hidden rounded-full bg-linea" aria-hidden>
        <span className={`block h-full rounded-full ${pct < 20 ? 'bg-alerta' : 'bg-estado-verde'}`} style={{ width: `${pct}%` }} />
      </span>
    </span>
  );
}

/** Elegir un producto del catálogo (abonos o fitosanitarios) tocando su ficha. */
export function ElegirDelCatalogo({
  c,
  tipo,
  valor,
  sinContar,
  onElegir,
  onIrCatalogo,
}: {
  c: Cuaderno;
  tipo: ProductoCatalogo['tipo'];
  valor?: string;
  sinContar?: string;
  onElegir: (p: ProductoCatalogo) => void;
  onIrCatalogo: () => void;
}) {
  const lista = c.productos.filter((p) => p.tipo === tipo);
  if (!lista.length) {
    return (
      <div className="flex flex-col gap-2">
        <Aviso>Aún no tienes {tipo === 'ABONO' ? 'abonos' : 'fitosanitarios'} en «Mis productos».</Aviso>
        <button type="button" onClick={onIrCatalogo} className={BOTON_SEC}>
          <Icono nombre="camara" className="h-6 w-6" /> Añadir con una foto
        </button>
      </div>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {lista.map((p) => {
        const on = p.id === valor;
        return (
          <li key={p.id}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onElegir(p)}
              className={`flex w-full items-center gap-3 rounded-xl border-2 p-2 text-left ${on ? 'border-marca bg-marca-claro' : 'border-linea bg-white'}`}
            >
              <Miniatura p={p} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="line-clamp-2 text-base leading-tight font-bold">{p.nombre}</span>
                <Existencias c={c} p={p} sinContar={sinContar} />
              </span>
              {on && <Icono nombre="ok" className="h-6 w-6 shrink-0 text-marca" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Ficha de un producto: lo mínimo (qué es y cuánto compraste); lo de la etiqueta, opcional. */
export function FormProducto({
  inicial,
  onGuardar,
  onBorrar,
}: {
  inicial: ProductoCatalogo;
  onGuardar: (p: ProductoCatalogo) => void;
  onBorrar?: () => void;
}) {
  const [p, setP] = useState(inicial);
  const [comprado, setComprado] = useState(inicial.comprado ? String(inicial.comprado).replace('.', ',') : '');
  const [compra, setCompra] = useState('');
  const [riqueza, setRiqueza] = useState(inicial.riquezaN ? String(inicial.riquezaN) : '');
  const [verEtiqueta, setVerEtiqueta] = useState(Boolean(inicial.riquezaN || inicial.registro));
  const [borrar, setBorrar] = useState(false);
  const nuevo = !onBorrar;
  const total = num(comprado) + (num(compra) || 0);
  const valido = total > 0;
  const nombre = p.nombre.trim() || (p.foto ? `Producto de la foto (${new Date().toLocaleDateString('es-ES')})` : '');

  return (
    <>
      {p.foto && <img src={p.foto} alt="Foto del producto" className="mx-auto h-40 w-40 rounded-2xl border border-linea bg-white object-contain" />}
      <Campo titulo="¿Qué es?">
        <Opciones
          columnas={2}
          valor={p.tipo}
          onCambio={(t) => setP((x) => ({ ...x, tipo: t, unidad: t === 'ABONO' ? 'sacos' : 'l' }))}
          opciones={[
            { valor: 'ABONO', texto: 'Abono de saco' },
            { valor: 'FITO', texto: 'Fitosanitario' },
          ]}
        />
      </Campo>
      <Campo titulo={nuevo ? '¿Cuánto compraste?' : 'Comprado en total'}>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <input
            type="text"
            inputMode="decimal"
            value={comprado}
            onChange={(e) => setComprado(e.target.value.replace(/[^\d.,]/g, ''))}
            placeholder="Ej.: 20"
            className="h-14 w-full rounded-xl border border-linea bg-white px-4 text-xl outline-none focus:border-marca"
          />
          <span className="flex items-center px-2 text-lg font-semibold text-gris">{NOMBRE_UNIDAD[p.unidad]}</span>
        </div>
        {p.tipo === 'FITO' && (
          <Opciones
            columnas={2}
            valor={p.unidad}
            onCambio={(u) => setP((x) => ({ ...x, unidad: u }))}
            opciones={[
              { valor: 'l', texto: 'Litros' },
              { valor: 'kg', texto: 'Kilos' },
            ]}
          />
        )}
      </Campo>
      {!nuevo && (
        <Campo titulo="He comprado más (opcional)">
          <input
            type="text"
            inputMode="decimal"
            value={compra}
            onChange={(e) => setCompra(e.target.value.replace(/[^\d.,]/g, ''))}
            placeholder={`+ ${NOMBRE_UNIDAD[p.unidad]}`}
            className="h-14 w-full rounded-xl border border-linea bg-white px-4 text-xl outline-none focus:border-marca"
          />
        </Campo>
      )}
      <Campo titulo={p.foto ? 'Nombre (opcional)' : 'Nombre'}>
        <Texto valor={p.nombre} onCambio={(v) => setP((x) => ({ ...x, nombre: v }))} placeholder={p.tipo === 'ABONO' ? 'Ej.: NAC 27 %' : 'Nombre comercial'} />
      </Campo>
      {p.foto && !verEtiqueta && (
        <p className="text-sm text-gris">Con la foto basta: más adelante la app leerá la etiqueta sola. Si quieres, añade los datos ahora.</p>
      )}
      {verEtiqueta ? (
        p.tipo === 'ABONO' ? (
          <Campo titulo="% de nitrógeno (en el saco)">
            <Texto valor={riqueza} onCambio={setRiqueza} placeholder="27" numerico />
          </Campo>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Campo titulo="Nº de registro">
              <Texto valor={p.registro ?? ''} onCambio={(v) => setP((x) => ({ ...x, registro: v }))} placeholder="ES-00000" />
            </Campo>
            <Campo titulo="Dosis">
              <Texto valor={p.dosis ?? ''} onCambio={(v) => setP((x) => ({ ...x, dosis: v }))} placeholder="3 l/ha" />
            </Campo>
          </div>
        )
      ) : (
        <button type="button" onClick={() => setVerEtiqueta(true)} className="self-start text-base font-medium text-marca underline">
          Añadir datos de la etiqueta
        </button>
      )}
      <button
        type="button"
        disabled={!valido || !nombre}
        onClick={() =>
          onGuardar({
            ...p,
            nombre,
            comprado: total,
            riquezaN: p.tipo === 'ABONO' && riqueza ? num(riqueza) : undefined,
            kgPorSaco: p.tipo === 'ABONO' ? (p.kgPorSaco ?? 50) : undefined,
            registro: p.tipo === 'FITO' ? p.registro?.trim() || undefined : undefined,
            dosis: p.tipo === 'FITO' ? p.dosis?.trim() || undefined : undefined,
            fechaCompra: num(compra) > 0 ? hoyIso() : p.fechaCompra,
          })
        }
        className={BOTON}
      >
        <Icono nombre="ok" /> Guardar en mis productos
      </button>
      {onBorrar &&
        (borrar ? (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onBorrar} className="h-14 rounded-xl bg-alerta text-lg font-bold text-white">
              Sí, quitar
            </button>
            <button type="button" onClick={() => setBorrar(false)} className={BOTON_SEC}>
              No
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setBorrar(true)} className="self-center p-2 text-base font-semibold text-alerta">
            Quitar de mis productos
          </button>
        ))}
    </>
  );
}

/** Producto nuevo (vacío o con la foto recién hecha). */
export const productoNuevo = (foto?: string): ProductoCatalogo => ({
  id: nuevoIdCuaderno(),
  tipo: 'ABONO',
  nombre: '',
  unidad: 'sacos',
  comprado: 0,
  origen: foto ? 'FOTO' : 'MANUAL',
  foto,
  fechaCompra: hoyIso(),
});

/**
 * «Mis productos»: lo comprado (abonos y fitosanitarios) con lo que queda. Se llena sincronizando con
 * Campoastur (pronto), con una foto de la etiqueta o a mano; al usarlos en un abonado o tratamiento se descuentan.
 */
export function MisProductos({
  c,
  onAbrir,
  onFoto,
  onNuevo,
  botonCampoastur,
}: {
  c: Cuaderno;
  onAbrir: (p: ProductoCatalogo) => void;
  onFoto: (foto: string) => void;
  onNuevo: () => void;
  botonCampoastur: React.ReactNode;
}) {
  const archivo = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const grupos: { tipo: ProductoCatalogo['tipo']; titulo: string }[] = [
    { tipo: 'ABONO', titulo: 'Abonos' },
    { tipo: 'FITO', titulo: 'Fitosanitarios' },
  ];
  return (
    <>
      <button type="button" onClick={() => archivo.current?.click()} className={BOTON}>
        <Icono nombre="camara" className="h-7 w-7" /> Sacar foto al producto
      </button>
      <input
        ref={archivo}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          try {
            onFoto(await logoReducido(f, 240));
          } catch {
            setError('No se pudo leer la foto. Prueba otra vez.');
          }
        }}
      />
      {error && <Aviso tipo="error">{error}</Aviso>}
      {botonCampoastur}
      {grupos.map((g) => {
        const lista = c.productos.filter((p) => p.tipo === g.tipo);
        return (
          <section key={g.tipo} className="flex flex-col gap-2">
            <h2 className="text-base font-semibold tracking-wide text-gris uppercase">
              {g.titulo} ({lista.length})
            </h2>
            {lista.length === 0 ? (
              <p className="rounded-xl border border-linea p-4 text-base text-gris">Ninguno todavía.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {lista.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => onAbrir(p)}
                      className="flex w-full items-center gap-3 rounded-xl border border-linea bg-white p-2 text-left active:bg-fondo"
                    >
                      <Miniatura p={p} />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="line-clamp-2 text-base leading-tight font-bold">{p.nombre}</span>
                        <span>
                          <Origen p={p} />
                        </span>
                        <Existencias c={c} p={p} />
                      </span>
                      <Icono nombre="derecha" className="h-5 w-5 shrink-0 text-gris" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
      <button type="button" onClick={onNuevo} className="self-center p-2 text-base font-medium text-marca underline">
        Añadir a mano, sin foto
      </button>
    </>
  );
}
