import { useState } from 'react';
import { MATADEROS_ASTURIAS, MAX_DIAS_GUIA_ASTURIAS, MAX_DIAS_GUIA_FUERA } from '../datos';
import {
  Aviso,
  BotonGuardar,
  Cabecera,
  Campo,
  CampoFecha,
  CampoVariosCrotales,
  Cuerpo,
  Opciones,
  Pantalla,
  Texto,
} from '../ui';
import { completarCrotal, crotalValido, diasEntre, hoyIso } from '../util';
import { ElegirModo } from './ElegirModo';
import type { PropsFlujo } from './tipos';

type Modo = 'ASTURIAS' | 'FUERA';

export function Matadero(props: PropsFlujo) {
  const [modo, setModo] = useState<Modo | null>(null);
  if (!modo) {
    return (
      <ElegirModo<Modo>
        titulo="Matadero"
        pregunta="¿Dónde está el matadero?"
        color="rojo"
        onVolver={props.onVolver}
        onElegir={setModo}
        opciones={[
          { valor: 'ASTURIAS', texto: 'Asturias', detalle: 'Matadero dentro del Principado', icono: '🏔️' },
          { valor: 'FUERA', texto: 'Fuera de Asturias', detalle: 'Otra comunidad autónoma', icono: '🚚' },
        ]}
      />
    );
  }
  return <FormularioMatadero {...props} modo={modo} onVolver={() => setModo(null)} />;
}

function FormularioMatadero({ ajustes, onGuardar, onVolver, modo }: PropsFlujo & { modo: Modo }) {
  const [crotales, setCrotales] = useState<string[]>(['']);
  const [matadero, setMatadero] = useState<string>(modo === 'ASTURIAS' ? MATADEROS_ASTURIAS[0] : 'OTRO');
  const [otro, setOtro] = useState('');
  const [fecha, setFecha] = useState(hoyIso());

  const completos = crotales.map((c) => completarCrotal(c, ajustes.prefijoCrotal));
  const todosValidos = completos.length > 0 && completos.every(crotalValido);
  const nombre = matadero === 'OTRO' ? otro.trim() : matadero;
  const maxDias = modo === 'ASTURIAS' ? MAX_DIAS_GUIA_ASTURIAS : MAX_DIAS_GUIA_FUERA;
  const dias = diasEntre(hoyIso(), fecha);
  const fechaOk = dias >= 0 && dias <= maxDias;

  const falta = !todosValidos ? 'crotal' : !nombre ? 'matadero' : !fechaOk ? 'fecha válida' : '';

  return (
    <Pantalla>
      <Cabecera
        titulo={modo === 'ASTURIAS' ? 'Matadero · Asturias' : 'Matadero · Fuera'}
        color="rojo"
        onVolver={onVolver}
      />
      <Cuerpo>
        <CampoVariosCrotales valores={crotales} onCambio={setCrotales} prefijo={ajustes.prefijoCrotal} />

        <Campo titulo="Matadero" ayuda={modo === 'FUERA' ? 'Nombre o código del matadero.' : undefined}>
          {modo === 'ASTURIAS' && (
            <Opciones
              color="rojo"
              columnas={1}
              valor={matadero}
              onCambio={setMatadero}
              opciones={[
                ...MATADEROS_ASTURIAS.map((m) => ({ valor: m as string, texto: m })),
                { valor: 'OTRO', texto: 'Otro matadero' },
              ]}
            />
          )}
          {matadero === 'OTRO' && (
            <Texto valor={otro} onCambio={setOtro} placeholder={modo === 'FUERA' ? 'Ej: Matadero de León' : 'Nombre'} />
          )}
        </Campo>

        <CampoFecha titulo="¿Qué día sale?" valor={fecha} onCambio={setFecha} color="rojo" futuro />
        {!fechaOk && (
          <Aviso tipo="error">La guía solo se puede pedir con {maxDias} días de antelación como máximo.</Aviso>
        )}
        <Aviso>Antes de cargar, comprueba que ningún animal está en periodo de supresión por medicamentos.</Aviso>
      </Cuerpo>
      <BotonGuardar
        color="rojo"
        habilitado={!falta}
        falta={falta}
        onGuardar={() => onGuardar({ tipo: 'MATADERO', modo, fecha, crotales: completos, datos: { Matadero: nombre } })}
      />
    </Pantalla>
  );
}
