import { useState } from 'react';
import { buscarContactos, ceaValido, contactoEnFrase, normalizarCea, type Contacto } from '../agenda';
import { useCenso } from '../censo';
import { MAX_DIAS_GUIA_ASTURIAS, MAX_DIAS_GUIA_FUERA, MERCADOS } from '../datos';
import { Icono } from '../iconos';
import {
  Aviso,
  BotonGuardar,
  Cabecera,
  Campo,
  CampoFecha,
  Cuerpo,
  Pantalla,
  Texto,
} from '../ui';
import { limpiarTransporte, transporteGuardado, transporteVacio, type DatosTransporte } from '../transportes';
import { activos, resolverCrotal } from '../ganaderia';
import { crotalValido, diasEntre, hoyIso } from '../util';
import { CampoVariosAnimales } from './CamposCrotal';
import { BuscarAgenda } from './BuscarAgenda';
import { CampoTransporte, sirentraMal, TRANSPORTE_VACIO } from './CampoTransporte';
import { ElegirModo } from './ElegirModo';
import { SelectorMercado } from './SelectorMercado';
import { VentasEnMarcha } from './VentasEnMarcha';
import type { PropsFlujo } from './tipos';

type Modo = 'MERCADO' | 'PARTICULAR';

export function Venta(props: PropsFlujo) {
  const agenda = props.agenda ?? [];
  // «Vendo la 3901 a Casa Pepín»: si el nombre está en la agenda, es una venta a particular.
  const contactoVoz = props.inicial?.texto ? contactoEnFrase(agenda, props.inicial.texto) : undefined;
  const m = props.inicial?.modo ?? contactoVoz?.tipo;
  const [modo, setModo] = useState<Modo | null>(m === 'MERCADO' || m === 'PARTICULAR' ? m : null);
  if (!modo) {
    return (
      <ElegirModo<Modo>
        titulo="Venta"
        pregunta="¿A dónde va?"
        onVolver={props.onVolver}
        onElegir={setModo}
        opciones={[
          { valor: 'MERCADO', texto: 'Mercado', detalle: 'Pola de Siero u otro mercado', icono: 'mercado' },
          { valor: 'PARTICULAR', texto: 'Particular', detalle: 'A otra ganadería', icono: 'particular' },
        ]}
      >
        <VentasEnMarcha registros={props.registros ?? []} onVer={(id) => props.onVerRegistro?.(id)} />
      </ElegirModo>
    );
  }
  return (
    <FormularioVenta
      {...props}
      modo={modo}
      contactoVoz={contactoVoz?.tipo === modo ? contactoVoz : undefined}
      onVolver={() => setModo(null)}
    />
  );
}

function BotonAgenda({ total, onClick }: { total: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro"
    >
      <Icono nombre="agenda" className="h-6 w-6" />
      Buscar en la agenda ({total})
    </button>
  );
}

function CasillaAgenda({
  marcada,
  onCambio,
  texto = 'Guardar en la agenda para la próxima vez',
}: {
  marcada: boolean;
  onCambio: (v: boolean) => void;
  texto?: string;
}) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-linea px-4 py-2 text-lg">
      <input
        type="checkbox"
        checked={marcada}
        onChange={(e) => onCambio(e.target.checked)}
        className="h-6 w-6 shrink-0 accent-[#0f3d2e]"
      />
      {texto}
    </label>
  );
}

function FormularioVenta({
  onGuardar,
  onGuardarContacto,
  onGuardarTransporte,
  transportes = [],
  onVolver,
  modo,
  inicial,
  agenda = [],
  contactoVoz,
}: PropsFlujo & { modo: Modo; contactoVoz?: Contacto }) {
  const ceaGuardadoDe = (nombre: string) =>
    agenda.find((c) => c.tipo === 'MERCADO' && c.nombre === nombre)?.cea ?? '';

  const { animales } = useCenso();
  // Las cifras dictadas se buscan entre los animales activos de la ganadería.
  const [crotales, setCrotales] = useState<string[]>(() =>
    inicial?.crotales.length
      ? inicial.crotales.map((c) => resolverCrotal(c, activos(animales).map((a) => a.crotal)))
      : [''],
  );
  const [mercado, setMercadoEstado] = useState<string>(inicial?.mercado ?? MERCADOS[0].nombre);
  const [ceaMercado, setCeaMercado] = useState(() => ceaGuardadoDe(inicial?.mercado ?? MERCADOS[0].nombre));
  const [nombreComprador, setNombreComprador] = useState(contactoVoz?.nombre ?? '');
  const [destino, setDestino] = useState(inicial?.destino ?? contactoVoz?.cea ?? '');
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());
  const [guardarEnAgenda, setGuardarEnAgenda] = useState(true);
  const [transporte, setTransporte] = useState<DatosTransporte>(TRANSPORTE_VACIO);
  const [guardarTransporte, setGuardarTransporte] = useState(true);
  const [verAgenda, setVerAgenda] = useState(false);

  // Al cambiar de mercado, se rellena su CEA si ya está en la agenda.
  const setMercado = (nombre: string) => {
    setMercadoEstado(nombre);
    setCeaMercado(ceaGuardadoDe(nombre));
  };

  const enAgenda = buscarContactos(agenda, modo);
  const completos = crotales;
  const todosValidos = completos.length > 0 && completos.every(crotalValido);
  const destinoNorm = normalizarCea(destino);
  const destinoValido = ceaValido(destinoNorm);
  const ceaMercadoNorm = normalizarCea(ceaMercado);
  const ceaMercadoMal = ceaMercadoNorm !== '' && !ceaValido(ceaMercadoNorm);
  // Un mercado que no está en la lista se trata como de fuera (plazo más corto, por prudencia).
  const enAsturias =
    modo === 'MERCADO'
      ? MERCADOS.find((m) => m.nombre === mercado)?.provincia === 'Asturias' || ceaMercadoNorm.startsWith('ES33')
      : destinoNorm.startsWith('ES33');
  const maxDias = enAsturias ? MAX_DIAS_GUIA_ASTURIAS : MAX_DIAS_GUIA_FUERA;
  const dias = diasEntre(hoyIso(), fecha);
  const fechaOk = dias >= 0 && dias <= maxDias;
  const nombreMercado = mercado.trim();

  // ¿Hay algo nuevo que guardar en la agenda?
  const yaGuardado =
    modo === 'PARTICULAR'
      ? agenda.some(
          (c) => c.tipo === 'PARTICULAR' && c.cea === destinoNorm && c.nombre === (nombreComprador.trim() || c.nombre),
        )
      : !ceaMercadoNorm || agenda.some((c) => c.tipo === 'MERCADO' && c.nombre === nombreMercado && c.cea === ceaMercadoNorm);
  const puedeGuardarContacto = !yaGuardado && (modo === 'PARTICULAR' ? destinoValido : ceaValido(ceaMercadoNorm));

  const hayTransporte = !transporteVacio(transporte);
  const puedeGuardarTransporte = hayTransporte && !sirentraMal(transporte) && !transporteGuardado(transportes, transporte);

  const falta = !todosValidos
    ? 'crotal'
    : modo === 'MERCADO' && !nombreMercado
      ? 'nombre del mercado'
      : modo === 'MERCADO' && ceaMercadoMal
        ? 'CEA del mercado correcto (o déjalo vacío)'
        : modo === 'PARTICULAR' && !destinoValido
          ? 'CEA de la ganadería que compra'
          : sirentraMal(transporte)
            ? 'SIRENTRA correcto (o déjalo vacío)'
            : !fechaOk
              ? 'fecha válida'
              : '';

  const guardar = () => {
    if (hayTransporte && (guardarTransporte || !puedeGuardarTransporte)) {
      // Nuevo y con la casilla marcada, o ya guardado (sube arriba como último usado).
      onGuardarTransporte?.(transporte);
    }
    const t = limpiarTransporte(transporte);
    const datosTransporte: Record<string, string> = {
      ...(t.nombre ? { Transporte: t.nombre } : {}),
      ...(t.sirentra ? { SIRENTRA: t.sirentra } : {}),
      ...(t.matricula ? { Matrícula: t.matricula } : {}),
      ...(t.bastidor ? { Bastidor: t.bastidor } : {}),
    };
    if (puedeGuardarContacto && guardarEnAgenda) {
      onGuardarContacto?.(
        modo === 'PARTICULAR'
          ? { tipo: 'PARTICULAR', nombre: nombreComprador, cea: destinoNorm }
          : { tipo: 'MERCADO', nombre: nombreMercado, cea: ceaMercadoNorm },
      );
    } else if (modo === 'PARTICULAR' && yaGuardado) {
      // Ya estaba: solo se sube arriba en la agenda (último usado).
      onGuardarContacto?.({ tipo: 'PARTICULAR', nombre: nombreComprador, cea: destinoNorm });
    }
    onGuardar({
      tipo: 'VENTA',
      modo,
      fecha,
      crotales: completos,
      datos:
        modo === 'MERCADO'
          ? { Mercado: nombreMercado, ...(ceaMercadoNorm ? { 'CEA mercado': ceaMercadoNorm } : {}), ...datosTransporte }
          : {
              ...(nombreComprador.trim() ? { Comprador: nombreComprador.trim() } : {}),
              'Explotación destino': destinoNorm,
              ...datosTransporte,
            },
    });
  };

  return (
    <Pantalla>
      <Cabecera titulo={modo === 'MERCADO' ? 'Venta · Mercado' : 'Venta · Particular'} onVolver={onVolver} />
      <Cuerpo>
        <CampoVariosAnimales valores={crotales} onCambio={setCrotales} />

        {modo === 'MERCADO' ? (
          <>
            {enAgenda.length > 0 && <BotonAgenda total={enAgenda.length} onClick={() => setVerAgenda(true)} />}
            <SelectorMercado valor={mercado} onCambio={setMercado} />
            <Campo titulo="CEA del mercado (opcional)" ayuda="Si lo guardas en la agenda, ya no tendrás que escribirlo.">
              <Texto valor={ceaMercado} onCambio={(v) => setCeaMercado(v.toUpperCase())} placeholder="ES33..." />
            </Campo>
          </>
        ) : (
          <Campo titulo="Ganadería que compra">
            {enAgenda.length > 0 && <BotonAgenda total={enAgenda.length} onClick={() => setVerAgenda(true)} />}
            <Texto valor={nombreComprador} onCambio={setNombreComprador} placeholder="Nombre (ej. Casa Pepín)" />
            <Texto valor={destino} onCambio={(v) => setDestino(v.toUpperCase())} placeholder="CEA: ES33..." />
            <p className="text-sm text-gris">Código de explotación (CEA/REGA), p. ej. ES330440000123. Te lo da el comprador.</p>
          </Campo>
        )}

        {puedeGuardarContacto && <CasillaAgenda marcada={guardarEnAgenda} onCambio={setGuardarEnAgenda} />}

        <CampoTransporte valor={transporte} onCambio={setTransporte} guardados={transportes} />
        {puedeGuardarTransporte && (
          <CasillaAgenda
            marcada={guardarTransporte}
            onCambio={setGuardarTransporte}
            texto="Guardar este transporte para la próxima vez"
          />
        )}

        <CampoFecha titulo="¿Qué día sale?" valor={fecha} onCambio={setFecha} futuro />
        {!fechaOk && (
          <Aviso tipo="error">
            La guía solo se puede pedir con {maxDias} días de antelación como máximo
            {enAsturias ? ' (destino en Asturias)' : ' (destino fuera de Asturias)'}.
          </Aviso>
        )}
      </Cuerpo>
      <BotonGuardar habilitado={!falta} falta={falta} onGuardar={guardar} />

      {verAgenda && (
        <BuscarAgenda
          agenda={agenda}
          tipo={modo}
          onCerrar={() => setVerAgenda(false)}
          onElegir={(c) => {
            if (modo === 'PARTICULAR') {
              setNombreComprador(c.nombre);
              setDestino(c.cea);
            } else {
              setMercadoEstado(c.nombre);
              setCeaMercado(c.cea);
            }
            setVerAgenda(false);
          }}
        />
      )}
    </Pantalla>
  );
}
