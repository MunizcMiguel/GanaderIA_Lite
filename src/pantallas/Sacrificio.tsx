import { useState } from 'react';
import { ceaValido, normalizarCea } from '../agenda';
import { useCenso } from '../censo';
import { activos, resolverCrotal } from '../ganaderia';
import { Aviso, BotonGuardar, Cabecera, Campo, CampoFecha, Cuerpo, Opciones, Pantalla, Texto } from '../ui';
import { crotalValido, hoyIso } from '../util';
import { CampoAnimal } from './CamposCrotal';
import type { PropsFlujo } from './tipos';

const MOTIVOS = ['Accidente o fractura', 'Parto complicado', 'Enfermedad', 'Otro'] as const;

/**
 * Baja por sacrificio de urgencia (RemoWeb: Confirmación de baja por muerte → Sacrificio de urgencia).
 * El dato oficial imprescindible es el C.E.A. del matadero donde se sacrifica.
 */
export function Sacrificio({ onGuardar, onVolver, inicial }: PropsFlujo) {
  const { animales } = useCenso();
  const [crotal, setCrotal] = useState(() =>
    resolverCrotal(inicial?.crotales[0] ?? '', activos(animales).map((a) => a.crotal)),
  );
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());
  const [cea, setCea] = useState('');
  const [motivo, setMotivo] = useState<(typeof MOTIVOS)[number] | ''>('');

  const ceaNorm = normalizarCea(cea);
  const falta = !crotalValido(crotal) ? 'animal' : !ceaValido(ceaNorm) ? 'C.E.A. del matadero' : '';

  return (
    <Pantalla>
      <Cabecera titulo="Sacrificio de urgencia" onVolver={onVolver} />
      <Cuerpo>
        <CampoAnimal titulo="Animal" valor={crotal} onCambio={setCrotal} />
        <CampoFecha titulo="¿Cuándo se sacrificó?" valor={fecha} onCambio={setFecha} />
        <Campo titulo="C.E.A. del matadero" ayuda="Código del matadero que hace el sacrificio (ES + 12 cifras, ES33… en Asturias).">
          <Texto valor={cea} onCambio={(v) => setCea(v.toUpperCase())} placeholder="ES330440000123" />
        </Campo>
        {cea.trim() !== '' && !ceaValido(ceaNorm) && (
          <p className="text-sm text-alerta">El C.E.A. es «ES» seguido de 12 cifras.</p>
        )}
        <Campo titulo="Motivo (opcional)">
          <Opciones
            valor={motivo}
            onCambio={(v) => setMotivo(v === motivo ? '' : v)}
            opciones={MOTIVOS.map((m) => ({ valor: m, texto: m }))}
          />
        </Campo>
        <Aviso>Hay 7 días para comunicar la baja en RemoWeb.</Aviso>
      </Cuerpo>
      <BotonGuardar
        habilitado={!falta}
        falta={falta}
        onGuardar={() =>
          onGuardar({
            tipo: 'SACRIFICIO',
            fecha,
            crotales: [crotal],
            datos: { 'CEA matadero': ceaNorm, ...(motivo ? { Motivo: motivo } : {}) },
          })
        }
      />
    </Pantalla>
  );
}
