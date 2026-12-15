import { useState } from 'react';
import { MAX_DIAS_GUIA_ASTURIAS, MAX_DIAS_GUIA_FUERA } from '../datos';
import type { MataderoInfo } from '../mataderos';
import {
  Aviso,
  BotonGuardar,
  Cabecera,
  CampoFecha,
  Cuerpo,
  Pantalla,
} from '../ui';
import { useCenso } from '../censo';
import { activos, resolverCrotal } from '../ganaderia';
import { crotalValido, diasEntre, hoyIso } from '../util';
import { CampoVariosAnimales } from './CamposCrotal';
import { useTransporte } from './CampoTransporte';
import { ElegirModo } from './ElegirModo';
import { VentasEnMarcha } from './VentasEnMarcha';
import { enModo, SelectorMatadero, todosLosMataderos } from './SelectorMatadero';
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
      >
        <VentasEnMarcha
          tipo="MATADERO"
          registros={props.registros ?? []}
          acciones={
            props.accionesVenta ?? {
              onVer: (id) => props.onVerRegistro?.(id),
              onAvanzar: () => {},
              onRetroceder: () => {},
              onBorrar: () => {},
              onArchivar: () => {},
            }
          }
        />
      </ElegirModo>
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
  onCambiarTransportistas,
}: PropsFlujo & { modo: Modo }) {
  const { animales } = useCenso();
  // Las cifras dictadas se buscan entre los animales activos de la ganadería.
  const [crotales, setCrotales] = useState<string[]>(() =>
    inicial?.crotales.length
      ? inicial.crotales.map((c) => resolverCrotal(c, activos(animales).map((a) => a.crotal)))
      : [''],
  );
  // Si se dictó el matadero, viene ya elegido.
  const [matadero, setMatadero] = useState<MataderoInfo | null>(
    () => todosLosMataderos().find((m) => m.nombre === inicial?.matadero && enModo(m, modo)) ?? null,
  );
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());

  const completos = crotales;
  const todosValidos = completos.length > 0 && completos.every(crotalValido);
  const nombre = matadero?.nombre ?? '';
  const maxDias = modo === 'ASTURIAS' ? MAX_DIAS_GUIA_ASTURIAS : MAX_DIAS_GUIA_FUERA;
  const dias = diasEntre(hoyIso(), fecha);
  const fechaOk = dias >= 0 && dias <= maxDias;

  // Al matadero se pide el código de movimiento (obligatorio); el transporte es opcional.
  const salida = useTransporte({ guardados: transportes, onCambiarTransportistas, pedirMovimiento: true, frase: inicial?.texto });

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

        <SelectorMatadero modo={modo} valor={matadero} onCambio={setMatadero} />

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
          onGuardar({ tipo: 'MATADERO', modo, fecha, crotales: completos, datos: {
              Matadero: nombre,
              ...(matadero?.cea ? { 'CEA matadero': matadero.cea } : {}),
              ...(matadero?.rgseaa ? { 'Nº RGSEAA matadero': matadero.rgseaa } : {}),
              ...(matadero ? { 'Localidad matadero': `${matadero.localidad} (${matadero.provincia})` } : {}),
              ...salida.confirmar(),
            },
          })
        }
      />
    </Pantalla>
  );
}
