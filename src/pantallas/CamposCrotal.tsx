import { useCenso, type AnimalCenso } from '../censo';
import { buscarLibres, buscarPorCifras, edadTexto, soloCifras } from '../ganaderia';
import { Icono } from '../iconos';
import { Campo } from '../ui';
import { crotalValido } from '../util';

const CAJA =
  'h-16 w-full rounded-lg border border-linea bg-white px-4 text-center font-mono text-3xl tracking-[0.3em] text-tinta outline-none focus:border-marca focus:ring-2 focus:ring-marca/25';

/** «…4521» grande + crotal completo pequeño. */
function Crotal({ crotal, claro }: { crotal: string; claro?: boolean }) {
  return (
    <span className="flex flex-col leading-tight">
      <span className="font-mono text-2xl font-bold">…{crotal.slice(-4)}</span>
      <span className={`font-mono text-sm ${claro ? 'text-white/75' : 'text-gris'}`}>{crotal}</span>
    </span>
  );
}

function descripcion(a: AnimalCenso) {
  return [a.nombre, a.raza, a.sexo === 'Macho' ? 'macho' : undefined, edadTexto(a.nacimiento)].filter(Boolean).join(' · ');
}

function Elegido({ crotal, detalle, aviso, onCambiar }: { crotal: string; detalle: string; aviso?: string; onCambiar: () => void }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-3 rounded-2xl bg-marca px-4 py-3 text-amarillo shadow-sm">
        <Icono nombre="ok" className="h-7 w-7 shrink-0" />
        <span className="flex min-w-0 flex-1 flex-col">
          <Crotal crotal={crotal} claro />
          {detalle && <span className="truncate text-sm text-white">{detalle}</span>}
        </span>
        <button
          type="button"
          onClick={onCambiar}
          className="rounded-lg border border-amarillo/60 px-3 py-2 text-sm font-semibold active:bg-white/10"
        >
          Cambiar
        </button>
      </div>
      {aviso && <p className="text-sm text-alerta">{aviso}</p>}
    </div>
  );
}

function Opcion({ crotal, detalle, onClick }: { crotal: string; detalle?: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-marca-claro">
        <span className="flex min-w-0 flex-1 flex-col">
          <Crotal crotal={crotal} />
          {detalle && <span className="truncate text-sm text-gris">{detalle}</span>}
        </span>
        <Icono nombre="derecha" className="h-5 w-5 shrink-0 text-gris" />
      </button>
    </li>
  );
}

/**
 * Animal de la ganadería (salidas y madre): se escriben las 4 últimas cifras y se busca en el registro.
 * `valor` es el crotal completo cuando ya está elegido, o las cifras que se van escribiendo.
 */
export function CampoAnimal({
  titulo,
  valor,
  onCambio,
  soloHembras = false,
  excluir = [],
}: {
  titulo: string;
  valor: string;
  onCambio: (v: string) => void;
  soloHembras?: boolean;
  /** Crotales ya elegidos en otras filas. */
  excluir?: string[];
}) {
  const { animales } = useCenso();

  if (crotalValido(valor)) {
    const animal = animales.find((a) => a.crotal === valor);
    return (
      <Campo titulo={titulo}>
        <Elegido
          crotal={valor}
          detalle={animal ? descripcion(animal) : ''}
          aviso={
            !animal
              ? 'Este crotal no está en tu ganadería.'
              : animal.estado === 'BAJA'
                ? `Este animal ya está dado de baja${animal.motivoBaja ? ` (${animal.motivoBaja})` : ''}.`
                : undefined
          }
          onCambiar={() => onCambio('')}
        />
      </Campo>
    );
  }

  const cifras = soloCifras(valor);
  const encontrados = buscarPorCifras(animales, cifras, soloHembras).filter((a) => !excluir.includes(a.crotal));
  const escribir = (v: string) => {
    const c = soloCifras(v).slice(0, 12);
    if (c.length === 12) return onCambio('ES' + c);
    // Con 4 cifras y un único animal, se elige solo.
    const m = buscarPorCifras(animales, c, soloHembras).filter((a) => !excluir.includes(a.crotal));
    onCambio(c.length >= 4 && m.length === 1 ? m[0].crotal : c);
  };

  return (
    <Campo titulo={titulo} ayuda={cifras ? undefined : 'Escribe las 4 últimas cifras del crotal.'}>
      <input
        type="text"
        inputMode="numeric"
        value={cifras}
        onChange={(e) => escribir(e.target.value)}
        placeholder="4521"
        aria-label={`${titulo}: últimas 4 cifras`}
        className={CAJA}
      />
      {cifras.length >= 2 && encontrados.length > 0 && (
        <>
          {encontrados.length > 1 && cifras.length >= 4 && (
            <p className="text-sm font-medium text-tinta">Hay {encontrados.length} animales que acaban en {cifras}. Elige:</p>
          )}
          <ul className="divide-y divide-linea rounded-lg border border-linea">
            {encontrados.slice(0, 6).map((a) => (
              <Opcion key={a.crotal} crotal={a.crotal} detalle={descripcion(a)} onClick={() => onCambio(a.crotal)} />
            ))}
          </ul>
        </>
      )}
      {cifras.length >= 4 && encontrados.length === 0 && (
        <p className="text-sm text-alerta">
          No hay ningún animal{soloHembras ? ' hembra' : ''} en tu ganadería que acabe en {cifras}. Si es de fuera, escribe
          las 12 cifras.
        </p>
      )}
    </Campo>
  );
}

/** Varios animales (ventas y matadero). Cada fila busca por las 4 últimas cifras. */
export function CampoVariosAnimales({ valores, onCambio }: { valores: string[]; onCambio: (v: string[]) => void }) {
  return (
    <section className="flex flex-col gap-4">
      {valores.map((v, i) => (
        <div key={i} className="flex flex-col gap-1">
          <CampoAnimal
            titulo={valores.length > 1 ? `Animal ${i + 1}` : 'Animal'}
            valor={v}
            excluir={valores.filter((_, j) => j !== i)}
            onCambio={(nv) => onCambio(valores.map((x, j) => (j === i ? nv : x)))}
          />
          {valores.length > 1 && (
            <button
              type="button"
              onClick={() => onCambio(valores.filter((_, j) => j !== i))}
              className="self-start py-1 text-sm font-medium text-gris underline"
            >
              Quitar
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => onCambio([...valores, ''])}
        className="h-12 rounded-lg border border-dashed border-marca text-base font-medium text-marca active:bg-marca-claro"
      >
        + Añadir otro animal
      </button>
    </section>
  );
}

/** Crotal del ternero: se elige entre los crotales comprados que aún no se han puesto. */
export function CampoCrotalLibre({
  titulo,
  valor,
  onCambio,
  excluir = [],
}: {
  titulo: string;
  valor: string;
  onCambio: (v: string) => void;
  /** Crotales ya elegidos en otro campo (gemelos). */
  excluir?: string[];
}) {
  const { libres: todosLibres, animales } = useCenso();
  const libres = todosLibres.filter((c) => !excluir.includes(c));

  if (crotalValido(valor)) {
    const libre = libres.includes(valor);
    const usado = animales.some((a) => a.crotal === valor);
    return (
      <Campo titulo={titulo}>
        <Elegido
          crotal={valor}
          detalle={libre ? 'Crotal sin asignar' : ''}
          aviso={usado ? 'Este crotal ya lo tiene otro animal de tu ganadería.' : !libre ? 'Este crotal no está entre tus crotales sin asignar.' : undefined}
          onCambiar={() => onCambio('')}
        />
      </Campo>
    );
  }

  const cifras = soloCifras(valor);
  const encontrados = buscarLibres(libres, cifras);
  const escribir = (v: string) => {
    const c = soloCifras(v).slice(0, 12);
    if (c.length === 12) return onCambio('ES' + c);
    const m = buscarLibres(libres, c);
    onCambio(c.length >= 4 && m.length === 1 ? m[0] : c);
  };

  return (
    <Campo
      titulo={titulo}
      ayuda={
        libres.length === 0
          ? 'No te quedan crotales sin asignar: escribe las 12 cifras del crotal.'
          : `Tienes ${libres.length} crotales sin asignar. Toca el siguiente o escribe sus 4 últimas cifras.`
      }
    >
      {!cifras && libres.length > 0 && (
        <ul className="divide-y divide-linea rounded-lg border border-linea">
          {libres.slice(0, 3).map((c, i) => (
            <Opcion key={c} crotal={c} detalle={i === 0 ? 'Siguiente libre' : undefined} onClick={() => onCambio(c)} />
          ))}
        </ul>
      )}
      <input
        type="text"
        inputMode="numeric"
        value={cifras}
        onChange={(e) => escribir(e.target.value)}
        placeholder="5401"
        aria-label={`${titulo}: últimas 4 cifras`}
        className={CAJA}
      />
      {cifras.length >= 2 && encontrados.length > 0 && (
        <ul className="divide-y divide-linea rounded-lg border border-linea">
          {encontrados.slice(0, 6).map((c) => (
            <Opcion key={c} crotal={c} onClick={() => onCambio(c)} />
          ))}
        </ul>
      )}
      {cifras.length >= 4 && encontrados.length === 0 && (
        <p className="text-sm text-alerta">Ningún crotal sin asignar acaba en {cifras}.</p>
      )}
    </Campo>
  );
}
