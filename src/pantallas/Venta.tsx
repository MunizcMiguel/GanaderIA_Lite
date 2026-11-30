import { useState } from 'react';
import { MAX_DIAS_GUIA_ASTURIAS, MAX_DIAS_GUIA_FUERA, MERCADOS } from '../datos';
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
import { useCenso } from '../censo';
import { completarCrotal, crotalValido, diasEntre, hoyIso } from '../util';
import { ElegirModo } from './ElegirModo';
import type { PropsFlujo } from './tipos';

type Modo = 'MERCADO' | 'PARTICULAR';

export function Venta(props: PropsFlujo) {
  const m = props.inicial?.modo;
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
      />
    );
  }
  return <FormularioVenta {...props} modo={modo} onVolver={() => setModo(null)} />;
}

function FormularioVenta({ ajustes, onGuardar, onVolver, modo, inicial }: PropsFlujo & { modo: Modo }) {
  const [crotales, setCrotales] = useState<string[]>(inicial?.crotales.length ? inicial.crotales : ['']);
  const [mercado, setMercado] = useState<string>(inicial?.mercado ?? MERCADOS[0]);
  const [otroMercado, setOtroMercado] = useState('');
  const [destino, setDestino] = useState(inicial?.destino ?? '');
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());
  const censo = useCenso();

  const completos = crotales.map((c) => completarCrotal(c, ajustes.prefijoCrotal, censo));
  const todosValidos = completos.length > 0 && completos.every(crotalValido);
  const destinoNorm = destino.toUpperCase().replace(/\s/g, '');
  const destinoValido = /^ES\d{12}$/.test(destinoNorm);
  const enAsturias = modo === 'MERCADO' || destinoNorm.startsWith('ES33');
  const maxDias = enAsturias ? MAX_DIAS_GUIA_ASTURIAS : MAX_DIAS_GUIA_FUERA;
  const dias = diasEntre(hoyIso(), fecha);
  const fechaOk = dias >= 0 && dias <= maxDias;
  const nombreMercado = mercado === 'OTRO' ? otroMercado.trim() : mercado;

  const falta = !todosValidos
    ? 'crotal'
    : modo === 'MERCADO' && !nombreMercado
      ? 'nombre del mercado'
      : modo === 'PARTICULAR' && !destinoValido
        ? 'código de la ganadería que compra'
        : !fechaOk
          ? 'fecha válida'
          : '';

  return (
    <Pantalla>
      <Cabecera titulo={modo === 'MERCADO' ? 'Venta · Mercado' : 'Venta · Particular'} onVolver={onVolver} />
      <Cuerpo>
        <CampoVariosCrotales valores={crotales} onCambio={setCrotales} prefijo={ajustes.prefijoCrotal} />

        {modo === 'MERCADO' ? (
          <Campo titulo="Mercado">
            <Opciones
              valor={mercado}
              onCambio={setMercado}
              opciones={[...MERCADOS.map((m) => ({ valor: m as string, texto: m })), { valor: 'OTRO', texto: 'Otro' }]}
            />
            {mercado === 'OTRO' && <Texto valor={otroMercado} onCambio={setOtroMercado} placeholder="Nombre del mercado" />}
          </Campo>
        ) : (
          <Campo
            titulo="Ganadería que compra"
            ayuda="Código de explotación (REGA), p. ej. ES330440000123. Te lo da el comprador."
          >
            <Texto valor={destino} onCambio={(v) => setDestino(v.toUpperCase())} placeholder="ES33..." />
          </Campo>
        )}

        <CampoFecha titulo="¿Qué día sale?" valor={fecha} onCambio={setFecha} futuro />
        {!fechaOk && (
          <Aviso tipo="error">
            La guía solo se puede pedir con {maxDias} días de antelación como máximo
            {enAsturias ? ' (destino en Asturias)' : ' (destino fuera de Asturias)'}.
          </Aviso>
        )}
      </Cuerpo>
      <BotonGuardar
        habilitado={!falta}
        falta={falta}
        onGuardar={() =>
          onGuardar({
            tipo: 'VENTA',
            modo,
            fecha,
            crotales: completos,
            datos: modo === 'MERCADO' ? { Mercado: nombreMercado } : { 'Explotación destino': destinoNorm },
          })
        }
      />
    </Pantalla>
  );
}
