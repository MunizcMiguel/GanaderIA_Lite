import { useState } from 'react';
import { CONCEJOS_ASTURIAS } from '../datos';
import { BotonGuardar, Cabecera, Campo, CampoFecha, Cuerpo, Opciones, Pantalla, Selector, Texto } from '../ui';
import { useCenso } from '../censo';
import { activos, resolverCrotal } from '../ganaderia';
import { crotalValido, hoyIso } from '../util';
import { CampoAnimal } from './CamposCrotal';
import type { PropsFlujo } from './tipos';

/**
 * Campos del trámite oficial "Comunicación de animales desaparecidos"
 * (Manual RemoWeb Asturias, apdo. 5.2.1.4.7):
 *  - Crotal (animal en la explotación o en un pasto llevado desde ella)
 *  - Fecha de desaparición (no posterior a hoy)
 *  - Concejo de la desaparición (desplegable)
 *  - Lugar de la desaparición (texto libre)
 *  - ¿Presenta denuncia? Sí/No + Nº de denuncia (obligatorio solo si Sí)
 */
const LUGARES = ['En la explotación', 'En el pasto / monte', 'Otro sitio'] as const;
type Lugar = (typeof LUGARES)[number];

export function Desaparicion({ ajustes, onGuardar, onVolver, inicial }: PropsFlujo) {
  const { animales } = useCenso();
  const [crotal, setCrotal] = useState(() =>
    resolverCrotal(inicial?.crotales[0] ?? '', activos(animales).map((a) => a.crotal)),
  );
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());
  const [concejo, setConcejo] = useState(inicial?.concejo ?? ajustes.concejo);
  const [lugarTipo, setLugarTipo] = useState<Lugar | ''>(inicial?.lugarTipo ?? (inicial?.lugarTexto ? 'Otro sitio' : ''));
  const [lugarTexto, setLugarTexto] = useState(inicial?.lugarTexto ?? '');
  const [denuncia, setDenuncia] = useState<'SI' | 'NO' | ''>(inicial?.denuncia ?? '');
  const [numDenuncia, setNumDenuncia] = useState(inicial?.numDenuncia ?? '');

  const crotalCompleto = crotal;
  const lugar = [lugarTipo === 'Otro sitio' ? '' : lugarTipo, lugarTexto.trim()].filter(Boolean).join(' · ');

  const falta = !crotalValido(crotalCompleto)
    ? 'crotal'
    : !concejo
      ? 'concejo'
      : !lugar
        ? 'lugar'
        : !denuncia
          ? '¿hay denuncia?'
          : denuncia === 'SI' && !numDenuncia.trim()
            ? 'número de denuncia'
            : '';

  return (
    <Pantalla>
      <Cabecera titulo="Desaparición" onVolver={onVolver} />
      <Cuerpo>
        <CampoAnimal titulo="Animal" valor={crotal} onCambio={setCrotal} />
        <CampoFecha titulo="¿Cuándo desapareció?" valor={fecha} onCambio={setFecha} />

        <Campo titulo="Concejo">
          <Selector valor={concejo} onCambio={setConcejo} opciones={CONCEJOS_ASTURIAS} vacio="Elige concejo…" />
        </Campo>

        <Campo titulo="¿Dónde?" ayuda={lugarTipo && lugarTipo !== 'Otro sitio' ? 'Nombre del sitio: opcional.' : undefined}>
          <Opciones
            columnas={1}
            valor={lugarTipo}
            onCambio={setLugarTipo}
            opciones={LUGARES.map((l) => ({ valor: l, texto: l }))}
          />
          {lugarTipo && (
            <Texto
              valor={lugarTexto}
              onCambio={setLugarTexto}
              placeholder={lugarTipo === 'Otro sitio' ? 'Escribe el sitio' : 'Ej: Braña de Valdecuélebre'}
            />
          )}
        </Campo>

        <Campo titulo="¿Has puesto denuncia?">
          <Opciones
            valor={denuncia}
            onCambio={setDenuncia}
            opciones={[
              { valor: 'SI', texto: 'Sí' },
              { valor: 'NO', texto: 'No' },
            ]}
          />
          {denuncia === 'SI' && <Texto valor={numDenuncia} onCambio={setNumDenuncia} placeholder="Nº de denuncia" />}
        </Campo>
      </Cuerpo>
      <BotonGuardar
        habilitado={!falta}
        falta={falta}
        onGuardar={() =>
          onGuardar({
            tipo: 'DESAPARICION',
            fecha,
            crotales: [crotalCompleto],
            datos: {
              Concejo: concejo,
              Lugar: lugar,
              Denuncia: denuncia === 'SI' ? `Sí (nº ${numDenuncia.trim()})` : 'No',
            },
          })
        }
      />
    </Pantalla>
  );
}
