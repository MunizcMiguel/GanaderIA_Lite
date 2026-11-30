import { useMemo, useState } from 'react';
import { buscarContactos, ceaValido, contactoEnFrase, normalizarCea, type Contacto } from '../agenda';
import { useCenso } from '../censo';
import { MAX_DIAS_GUIA_ASTURIAS, MAX_DIAS_GUIA_FUERA, MERCADOS } from '../datos';
import { cargarUsosDe } from '../mataderos';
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
import { activos, resolverCrotal } from '../ganaderia';
import { crotalValido, diasEntre, hoyIso } from '../util';
import { CampoVariosAnimales } from './CamposCrotal';
import { CasillaGuardar, useTransporte } from './CampoTransporte';
import { ElegirModo } from './ElegirModo';
import { SelectorLugar, type ConfigLugar, type LugarInfo } from './SelectorLugar';
import { SelectorMercado, todosLosMercados } from './SelectorMercado';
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
        titulo="Movimientos"
        pregunta="¿A dónde va la venta?"
        onVolver={props.onVolver}
        onElegir={setModo}
        opciones={[
          { valor: 'MERCADO', texto: 'Mercado', detalle: 'Pola de Siero u otro mercado', icono: 'mercado' },
          { valor: 'PARTICULAR', texto: 'Particular', detalle: 'A otra ganadería', icono: 'particular' },
        ]}
      >
        <VentasEnMarcha
          registros={props.registros ?? []}
          acciones={
            props.accionesVenta ?? {
              onVer: (id) => props.onVerRegistro?.(id),
              onAvanzar: () => {},
              onRetroceder: () => {},
              onBorrar: () => {},
            }
          }
        />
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

/** Ganaderías compradoras de la agenda en el formato del selector común. */
const comoLugar = (c: Contacto): LugarInfo => ({
  id: c.id,
  nombre: c.nombre,
  localidad: c.localidad ?? '',
  provincia: c.provincia ?? '',
  cea: c.cea,
  lat: c.lat,
  lon: c.lon,
  logo: c.logo,
});

const CONFIG_COMPRADOR: ConfigLugar = {
  campo: 'Ganadería que compra',
  tituloVentana: 'Compradores de tu agenda',
  textoElegir: 'Elegir ganadería',
  nombre: 'ganadería',
  iconoVacio: 'particular',
  placeholderNombre: 'Nombre (ej. Casa Pepín)',
  pedirProvincia: false,
  provinciaPorDefecto: 'Asturias',
  localidadObligatoria: false,
  ceaObligatorio: true,
};

function FormularioVenta({
  onGuardar,
  onGuardarContacto,
  onCambiarTransportistas,
  transportes = [],
  onVolver,
  modo,
  inicial,
  agenda = [],
  contactoVoz,
}: PropsFlujo & { modo: Modo; contactoVoz?: Contacto }) {
  const ceaGuardadoDe = (nombre: string) =>
    todosLosMercados().find((m) => m.nombre === nombre)?.cea ??
    agenda.find((c) => c.tipo === 'MERCADO' && c.nombre === nombre)?.cea ??
    '';

  const { animales } = useCenso();
  // Las cifras dictadas se buscan entre los animales activos de la ganadería.
  const [crotales, setCrotales] = useState<string[]>(() =>
    inicial?.crotales.length
      ? inicial.crotales.map((c) => resolverCrotal(c, activos(animales).map((a) => a.crotal)))
      : [''],
  );
  const [mercado, setMercadoEstado] = useState<string>(inicial?.mercado ?? MERCADOS[0].nombre);
  const [ceaMercado, setCeaMercado] = useState(() => ceaGuardadoDe(inicial?.mercado ?? MERCADOS[0].nombre));
  const compradores = buscarContactos(agenda, 'PARTICULAR').map(comoLugar);
  const usosCompradores = useMemo(() => cargarUsosDe('compradores'), []);
  // Comprador: el dictado («a Casa Pepín») o el CEA dictado, si están en la agenda.
  const [comprador, setComprador] = useState<LugarInfo | null>(() => {
    if (contactoVoz) return comoLugar(contactoVoz);
    const cea = normalizarCea(inicial?.destino ?? '');
    if (!cea) return null;
    return compradores.find((c) => c.cea === cea) ?? { id: 'dictado', nombre: `Ganadería ${cea}`, localidad: '', provincia: '', cea };
  });
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());
  const [guardarCeaMercado, setGuardarCeaMercado] = useState(true);

  // Al cambiar de mercado, se rellena su CEA si ya se conoce.
  const setMercado = (nombre: string) => {
    setMercadoEstado(nombre);
    setCeaMercado(ceaGuardadoDe(nombre));
  };

  const completos = crotales;
  const todosValidos = completos.length > 0 && completos.every(crotalValido);
  const destinoNorm = normalizarCea(comprador?.cea ?? '');
  const destinoValido = ceaValido(destinoNorm);
  const ceaMercadoNorm = normalizarCea(ceaMercado);
  const ceaMercadoMal = ceaMercadoNorm !== '' && !ceaValido(ceaMercadoNorm);
  // Un mercado que no está en la lista se trata como de fuera (plazo más corto, por prudencia).
  const enAsturias =
    modo === 'MERCADO'
      ? todosLosMercados().find((m) => m.nombre === mercado)?.provincia === 'Asturias' || ceaMercadoNorm.startsWith('ES33')
      : destinoNorm.startsWith('ES33');
  const maxDias = enAsturias ? MAX_DIAS_GUIA_ASTURIAS : MAX_DIAS_GUIA_FUERA;
  const dias = diasEntre(hoyIso(), fecha);
  const fechaOk = dias >= 0 && dias <= maxDias;
  const nombreMercado = mercado.trim();
  // ¿El CEA del mercado es nuevo? Entonces se ofrece guardarlo para la próxima vez.
  const ceaMercadoNuevo = modo === 'MERCADO' && ceaValido(ceaMercadoNorm) && ceaMercadoNorm !== ceaGuardadoDe(nombreMercado);

  // A mercado el transporte es opcional; a particular se pide además el código de movimiento (obligatorio).
  const salida = useTransporte({ guardados: transportes, onCambiarTransportistas, pedirMovimiento: modo === 'PARTICULAR' });

  const falta = !todosValidos
    ? 'crotal'
    : modo === 'MERCADO' && !nombreMercado
      ? 'mercado'
      : modo === 'MERCADO' && ceaMercadoMal
        ? 'CEA del mercado correcto (o déjalo vacío)'
        : modo === 'PARTICULAR' && !comprador
          ? 'ganadería que compra'
          : modo === 'PARTICULAR' && !destinoValido
            ? 'CEA de la ganadería que compra'
            : salida.falta
              ? salida.falta
              : !fechaOk
                ? 'fecha válida'
                : '';

  const guardar = () => {
    const datosTransporte = salida.confirmar();
    if (ceaMercadoNuevo && guardarCeaMercado) {
      onGuardarContacto?.({ tipo: 'MERCADO', nombre: nombreMercado, cea: ceaMercadoNorm });
    }
    if (modo === 'PARTICULAR' && comprador) {
      // El comprador sube arriba en la agenda (último usado).
      onGuardarContacto?.({ tipo: 'PARTICULAR', nombre: comprador.nombre, cea: destinoNorm });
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
              Comprador: comprador?.nombre ?? '',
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
            <SelectorMercado valor={mercado} onCambio={setMercado} />
            <Campo titulo="CEA del mercado (opcional)">
              <Texto valor={ceaMercado} onCambio={(v) => setCeaMercado(v.toUpperCase())} placeholder="ES33..." />
            </Campo>
            {ceaMercadoNuevo && (
              <CasillaGuardar marcada={guardarCeaMercado} onCambio={setGuardarCeaMercado} texto="Recordar este CEA para la próxima vez" />
            )}
          </>
        ) : (
          <SelectorLugar
            config={CONFIG_COMPRADOR}
            elementos={compradores}
            usos={usosCompradores}
            valor={comprador}
            onCambio={setComprador}
            onAnadir={(l) =>
              onGuardarContacto?.({
                tipo: 'PARTICULAR',
                nombre: l.nombre,
                cea: l.cea ?? '',
                localidad: l.localidad || undefined,
                provincia: l.provincia || undefined,
                lat: l.lat,
                lon: l.lon,
                logo: l.logo,
              })
            }
          />
        )}

        {salida.vista}

        <CampoFecha titulo="¿Qué día sale?" valor={fecha} onCambio={setFecha} futuro />
        {!fechaOk && (
          <Aviso tipo="error">
            La guía solo se puede pedir con {maxDias} días de antelación como máximo
            {enAsturias ? ' (destino en Asturias)' : ' (destino fuera de Asturias)'}.
          </Aviso>
        )}
      </Cuerpo>
      <BotonGuardar habilitado={!falta} falta={falta} onGuardar={guardar} />
    </Pantalla>
  );
}
