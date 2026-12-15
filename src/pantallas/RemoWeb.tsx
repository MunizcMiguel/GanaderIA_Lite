import { Icono, type NombreIcono } from '../iconos';
import { Cabecera, Cuerpo, Pantalla } from '../ui';

/** RemoWeb: entrada única a los archivos (expedientes) y al contacto con atención al ganadero. */
export function RemoWeb({
  expedientes,
  onArchivos,
  onContacto,
  onVolver,
}: {
  expedientes: number;
  onArchivos: () => void;
  onContacto: () => void;
  onVolver: () => void;
}) {
  const Opcion = ({ icono, titulo, texto, onClick }: { icono: NombreIcono; titulo: string; texto: string; onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-4 rounded-2xl border border-linea bg-white p-4 text-left shadow-sm active:bg-marca-claro"
    >
      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-marca text-amarillo">
        <Icono nombre={icono} className="h-9 w-9" />
      </span>
      <span className="flex flex-1 flex-col leading-tight">
        <span className="text-xl font-extrabold text-tinta">{titulo}</span>
        <span className="text-base text-gris">{texto}</span>
      </span>
      <Icono nombre="atras" className="h-6 w-6 rotate-180 text-gris" />
    </button>
  );
  return (
    <Pantalla>
      <Cabecera titulo="RemoWeb" subtitulo="Archivos y contacto" onVolver={onVolver} />
      <Cuerpo>
        <div className="flex flex-col gap-4">
          <Opcion icono="carpeta" titulo="Archivos" texto={`${expedientes} expedientes y sus documentos`} onClick={onArchivos} />
          <Opcion icono="telefono" titulo="Contacto" texto="Atención al ganadero: llamar o escribir" onClick={onContacto} />
        </div>
      </Cuerpo>
    </Pantalla>
  );
}
