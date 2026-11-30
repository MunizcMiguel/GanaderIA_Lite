import { useState } from 'react';
import { CONCEJOS_ASTURIAS } from '../datos';
import { BotonGuardar, Cabecera, Campo, CampoCrotal, CampoFecha, Cuerpo, Opciones, Pantalla, Selector, Texto } from '../ui';
import { completarCrotal, crotalValido, hoyIso } from '../util';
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

export function Desaparicion({ ajustes, onGuardar, onVolver }: PropsFlujo) {
  const [crotal, setCrotal] = useState('');
  const [fecha, setFecha] = useState(hoyIso());
  const [concejo, setConcejo] = useState(ajustes.concejo);
  const [lugarTipo, setLugarTipo] = useState<Lugar | ''>('');
  const [lugarTexto, setLugarTexto] = useState('');
  const [denuncia, setDenuncia] = useState<'SI' | 'NO' | ''>('');
  const [numDenuncia, setNumDenuncia] = useState('');

  const crotalCompleto = completarCrotal(crotal, ajustes.prefijoCrotal);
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
        <CampoCrotal titulo="Crotal" valor={crotal} onCambio={setCrotal} prefijo={ajustes.prefijoCrotal} />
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
