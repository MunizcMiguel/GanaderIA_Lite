import { useState } from 'react';
import { buscarContactos, ceaValido, normalizarCea } from '../agenda';
import { useCenso } from '../censo';
import { MERCADOS, RAZAS } from '../datos';
import { activos, soloCifras } from '../ganaderia';
import { Icono } from '../iconos';
import { BotonGuardar, Cabecera, Campo, CampoCalendario, Cuerpo, Opciones, Pantalla, Texto } from '../ui';
import { crotalValido, hoyIso } from '../util';
import { BuscarAgenda } from './BuscarAgenda';
import { CasillaGuardar } from './CampoTransporte';
import { SelectorMercado } from './SelectorMercado';
import type { PropsFlujo } from './tipos';
import { ComprasEnTramite } from './ComprasEnTramite';

type Origen = 'MERCADO' | 'PARTICULAR';

/** Crotales de los animales comprados: vienen de fuera, así que se escriben las 12 cifras. */
function CrotalesNuevos({ valores, onCambio }: { valores: string[]; onCambio: (v: string[]) => void }) {
  const { animales } = useCenso();
  const enGanaderia = new Set(activos(animales).map((a) => a.crotal));
  return (
    <Campo titulo="Crotales de los animales comprados" ayuda="Las 12 cifras del crotal, sin «ES».">
      {valores.map((v, i) => {
        const cifras = soloCifras(v);
        const crotal = cifras.length === 12 ? 'ES' + cifras : '';
        return (
          <div key={i} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xl font-bold text-gris">ES</span>
              <input
                type="text"
                inputMode="numeric"
                value={cifras}
                onChange={(e) => onCambio(valores.map((x, j) => (j === i ? soloCifras(e.target.value).slice(0, 12) : x)))}
                placeholder="030041209999"
                aria-label={`Crotal ${i + 1}`}
                className="h-14 min-w-0 flex-1 rounded-lg border border-linea bg-white px-3 font-mono text-xl tracking-wider outline-none focus:border-marca focus:ring-2 focus:ring-marca/25"
              />
              {valores.length > 1 && (
                <button
                  type="button"
                  onClick={() => onCambio(valores.filter((_, j) => j !== i))}
                  aria-label="Quitar este crotal"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-gris active:bg-fondo"
                >
                  <Icono nombre="cerrar" />
                </button>
              )}
            </div>
            {crotal && enGanaderia.has(crotal) && <p className="text-sm text-alerta">Este crotal ya está en tu ganadería.</p>}
            {cifras.length > 0 && cifras.length < 12 && <p className="text-sm text-gris">{12 - cifras.length} cifras más.</p>}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => onCambio([...valores, ''])}
        className="h-12 rounded-lg border border-dashed border-marca text-base font-medium text-marca active:bg-marca-claro"
      >
        + Añadir otro animal
      </button>
    </Campo>
  );
}

/**
 * Compras: primero las «Compras en trámite» (guías que el vendedor ya registró en origen, para confirmar una,
 * varias o todas) y debajo «Registrar compra manualmente» para lo que no aparezca.
 */
export function Compra(props: PropsFlujo) {
  const [manual, setManual] = useState(Boolean(props.inicial));
  if (manual) return <FormularioCompra {...props} onVolver={props.inicial ? props.onVolver : () => setManual(false)} />;
  return (
    <ComprasEnTramite
      guias={props.guiasEntrada ?? []}
      onConfirmar={(sel) => props.onConfirmarGuias?.(sel)}
      onRechazar={(sel) => props.onRechazarGuia?.(sel)}
      onManual={() => setManual(true)}
      onVolver={props.onVolver}
    />
  );
}

/** Alta por compra a mano: animales que llegan de un mercado o de otra ganadería. */
function FormularioCompra({ onGuardar, onVolver, inicial, agenda = [], onGuardarContacto }: PropsFlujo) {
  const [crotales, setCrotales] = useState<string[]>(() =>
    inicial?.crotales.filter((c) => soloCifras(c).length >= 12).map((c) => soloCifras(c).slice(-12)) ?? [''],
  );
  const [origen, setOrigen] = useState<Origen | ''>(inicial?.mercado ? 'MERCADO' : '');
  const [mercado, setMercado] = useState(inicial?.mercado ?? MERCADOS[0].nombre);
  const [vendedor, setVendedor] = useState('');
  const [cea, setCea] = useState('');
  const [guardarEnAgenda, setGuardarEnAgenda] = useState(true);
  const [verAgenda, setVerAgenda] = useState(false);
  const [sexo, setSexo] = useState<'Hembra' | 'Macho' | ''>(
    inicial?.sexo === 'HEMBRA' ? 'Hembra' : inicial?.sexo === 'MACHO' ? 'Macho' : '',
  );
  const [raza, setRaza] = useState(inicial?.raza ?? '');
  const [movimiento, setMovimiento] = useState('');
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyIso());

  const completos = crotales.map((c) => (soloCifras(c).length === 12 ? 'ES' + soloCifras(c) : ''));
  const ceaNorm = normalizarCea(cea);
  const vendedores = buscarContactos(agenda, 'PARTICULAR');
  const puedeGuardarContacto =
    origen === 'PARTICULAR' &&
    ceaValido(ceaNorm) &&
    !agenda.some((c) => c.tipo === 'PARTICULAR' && c.cea === ceaNorm);

  const falta = !completos.length || !completos.every(crotalValido)
    ? 'crotal completo (12 cifras)'
    : !origen
      ? 'de dónde viene'
      : origen === 'MERCADO' && !mercado.trim()
        ? 'mercado'
        : origen === 'PARTICULAR' && !ceaValido(ceaNorm)
          ? 'CEA de la ganadería que vende'
          : '';

  const guardar = () => {
    if (origen === 'PARTICULAR' && (puedeGuardarContacto ? guardarEnAgenda : true)) {
      onGuardarContacto?.({ tipo: 'PARTICULAR', nombre: vendedor, cea: ceaNorm });
    }
    onGuardar({
      tipo: 'COMPRA',
      modo: origen || undefined,
      fecha,
      crotales: completos,
      datos: {
        ...(origen === 'MERCADO' ? { Procedencia: mercado.trim() } : {}),
        ...(origen === 'PARTICULAR'
          ? { ...(vendedor.trim() ? { Procedencia: vendedor.trim() } : {}), 'Explotación origen': ceaNorm }
          : {}),
        ...(movimiento.trim() ? { 'Código de movimiento': movimiento.trim().toUpperCase() } : {}),
        ...(sexo ? { Sexo: sexo } : {}),
        ...(raza ? { Raza: raza } : {}),
      },
    });
  };

  return (
    <Pantalla>
      <Cabecera titulo="Compra" subtitulo="Alta de animales comprados" onVolver={onVolver} />
      <Cuerpo>
        <CrotalesNuevos valores={crotales} onCambio={setCrotales} />

        <Campo titulo="¿De dónde viene?">
          <Opciones
            valor={origen}
            onCambio={setOrigen}
            opciones={[
              { valor: 'MERCADO', texto: 'Mercado' },
              { valor: 'PARTICULAR', texto: 'Otra ganadería' },
            ]}
          />
        </Campo>

        {origen === 'MERCADO' && <SelectorMercado valor={mercado} onCambio={setMercado} />}
        {origen === 'PARTICULAR' && (
          <Campo titulo="Ganadería que vende">
            {vendedores.length > 0 && (
              <button
                type="button"
                onClick={() => setVerAgenda(true)}
                className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-marca text-lg font-bold text-amarillo shadow-md active:bg-marca-oscuro"
              >
                <Icono nombre="agenda" className="h-6 w-6" />
                Buscar en la agenda ({vendedores.length})
              </button>
            )}
            <Texto valor={vendedor} onCambio={setVendedor} placeholder="Nombre (ej. Casa Pepín)" />
            <Texto valor={cea} onCambio={(v) => setCea(v.toUpperCase())} placeholder="CEA: ES33..." />
          </Campo>
        )}
        {puedeGuardarContacto && (
          <CasillaGuardar marcada={guardarEnAgenda} onCambio={setGuardarEnAgenda} texto="Guardar en la agenda para la próxima vez" />
        )}

        <CampoCalendario titulo="¿Qué día llegó?" valor={fecha} onCambio={setFecha} />

        <Campo titulo="Código de movimiento / guía (opcional)">
          <Texto valor={movimiento} onCambio={(v) => setMovimiento(v.toUpperCase())} placeholder="Código de la guía" />
        </Campo>

        <Campo titulo="Sexo (opcional)">
          <Opciones
            valor={sexo}
            onCambio={(v) => setSexo(v === sexo ? '' : v)}
            opciones={[
              { valor: 'Hembra', texto: 'Hembra' },
              { valor: 'Macho', texto: 'Macho' },
            ]}
          />
        </Campo>
        <Campo titulo="Raza (opcional)">
          <Opciones
            valor={raza}
            onCambio={(v) => setRaza(v === raza ? '' : v)}
            opciones={RAZAS.map((r) => ({ valor: r as string, texto: r }))}
          />
        </Campo>
      </Cuerpo>
      <BotonGuardar habilitado={!falta} falta={falta} onGuardar={guardar} />

      {verAgenda && (
        <BuscarAgenda
          agenda={agenda}
          tipo="PARTICULAR"
          onCerrar={() => setVerAgenda(false)}
          onElegir={(c) => {
            setVendedor(c.nombre);
            setCea(c.cea);
            setVerAgenda(false);
          }}
        />
      )}
    </Pantalla>
  );
}
