import { CampoAnimal } from './CrotalLibre';

export { CampoAnimal, CampoCrotalLibre } from './CrotalLibre';

/** Varios animales (ventas y matadero): cada uno se elige en la vista de crotales de la ganadería. */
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
