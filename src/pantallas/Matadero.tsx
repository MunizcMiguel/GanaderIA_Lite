import { useState } from 'react';
import { MATADEROS_ASTURIAS, MAX_DIAS_GUIA_ASTURIAS, MAX_DIAS_GUIA_FUERA } from '../datos';
import {
  Aviso,
  BotonGuardar,
  Cabecera,
  Campo,
  CampoFecha,
  Cuerpo,
  Opciones,
  Pantalla,
  Texto,
} from '../ui';
import { useCenso } from '../censo';
import { activos, resolverCrotal } from '../ganaderia';
import { crotalValido, diasEntre, hoyIso } from '../util';
import { CampoVariosAnimales } from './CamposCrotal';
import { useTransporte } from './CampoTransporte';
import { ElegirModo } from './ElegirModo';
import type { PropsFlujo } from './tipos';

type Modo = 'ASTURIAS' | 'FUERA';

export function Matadero(props: PropsFlujo) {
  const m = props.inicial?.modo;
  const [modo, setModo] = useState<Modo | null>(m === 'ASTURIAS' || m === 'FUERA' ? m : null);
  if (!modo) {
    return (
      <ElegirModo<Modo>
        titulo="Matadero"
        pregunta="¿Dónde está el matadero?"
        onVolver={props.onVolver}
        onElegir={setModo}
        opciones={[
          { valor: 'ASTURIAS', texto: 'Asturias', detalle: 'Matadero dentro del Principado', icono: 'asturias' },
          { valor: 'FUERA', texto: 'Fuera de Asturias', detalle: 'Otra comunidad autónoma', icono: 'fuera' },
        ]}
      />
    );
  }
  return <FormularioMatadero {...props} modo={modo} onVolver={() => setModo(null)} />;
}

function FormularioMatadero({
  onGuardar,
  onVolver,
  modo,
  inicial,
  transportes = [],
  onGuardarTransporte,
}: PropsFlujo & { modo: Modo }) {
  const { animales } = useCenso();
  // Las cifras dictadas se buscan entre los animales activos de la ganadería.
  const [crotales, setCrotales] = useState<string[]>(() =>
    inicial?.crotales.length
      ? inicial.crotales.map((c) => resolverCrotal(c, activos(animales).map((a) => a.crotal)))
      : [''],
  );
  const [matadero, setMatadero] = useState<string>(modo === 'ASTURIAS' ? (inicial?.matadero ?? MATADEROS_ASTURIAS[0]) : 'OTRO');
  const [otro, setOtro] = useState('');
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());

  const completos = crotales;
  const todosValidos = completos.length > 0 && completos.every(crotalValido);
  const nombre = matadero === 'OTRO' ? otro.trim() : matadero;
  const maxDias = modo === 'ASTURIAS' ? MAX_DIAS_GUIA_ASTURIAS : MAX_DIAS_GUIA_FUERA;
  const dias = diasEntre(hoyIso(), fecha);
  const fechaOk = dias >= 0 && dias <= maxDias;

  // Al matadero se pide el código de movimiento (obligatorio); el transporte es opcional.
  const salida = useTransporte({ guardados: transportes, onGuardarTransporte, pedirMovimiento: true });

  const falta = !todosValidos
    ? 'crotal'
    : !nombre
      ? 'matadero'
      : salida.falta
        ? salida.falta
        : !fechaOk
          ? 'fecha válida'
          : '';

  return (
    <Pantalla>
      <Cabecera
        titulo={modo === 'ASTURIAS' ? 'Matadero · Asturias' : 'Matadero · Fuera'}
        onVolver={onVolver}
      />
      <Cuerpo>
        <CampoVariosAnimales valores={crotales} onCambio={setCrotales} />

        <Campo titulo="Matadero" ayuda={modo === 'FUERA' ? 'Nombre o código del matadero.' : undefined}>
          {modo === 'ASTURIAS' && (
            <Opciones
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

        {salida.vista}

        <CampoFecha titulo="¿Qué día sale?" valor={fecha} onCambio={setFecha} futuro />
        {!fechaOk && (
          <Aviso tipo="error">La guía solo se puede pedir con {maxDias} días de antelación como máximo.</Aviso>
        )}
        <Aviso>Antes de cargar, comprueba que ningún animal está en periodo de supresión por medicamentos.</Aviso>
      </Cuerpo>
      <BotonGuardar
        habilitado={!falta}
        falta={falta}
        onGuardar={() =>
          onGuardar({ tipo: 'MATADERO', modo, fecha, crotales: completos, datos: { Matadero: nombre, ...salida.confirmar() } })
        }
      />
    </Pantalla>
  );
}
