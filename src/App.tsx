import { useCallback, useEffect, useMemo, useState } from 'react';
import { ejemplosDictado, proponerVenta, tipoDe } from './tipoGanaderia';
import { importarFichas, leerEnlace, type Ficha } from './compartir';
import {
  cargarGuiasEntrada,
  compraDeGuia,
  guardarGuiasEntrada,
  quitarDeGuias,
  soloAnimales,
  type GuiaEntrada,
  type SeleccionGuia,
} from './entradas';
import { cargarCuaderno, guardarCuaderno, type Cuaderno as TCuaderno } from './cuaderno';
import { Cuaderno } from './pantallas/Cuaderno';
import { ApoyarProyecto, BienvenidaDemo, BotonApoyarFlotante } from './pantallas/Apoyo';
import { reintentarPendientes } from './apoyo';
import { ArchivosRemoweb } from './pantallas/ArchivosRemoweb';
import { Mensajes } from './pantallas/Mensajes';
import { Pac } from './pantallas/Pac';
import { avisoPlazo, cargarEstadoPac, guardarEstadoPac } from './pac';
import { cargarEstadoMensajes, guardarEstadoMensajes, mensajesEjemplo, noLeidos, type DestinoMensaje } from './mensajes';
import { ImportarFichas, LeerTarjeta, MostrarMiTarjeta } from './pantallas/Tarjeta';
import { cargarAgenda, guardarAgenda, guardarContacto, type Contacto } from './agenda';
import { cargarTransportistas, guardarTransportistas, type Transportista } from './transportes';
import { CensoContext, cargarCenso, guardarCenso, type Censo } from './censo';
import { Ajustes } from './pantallas/Ajustes';
import { Desaparicion } from './pantallas/Desaparicion';
import { Dictado } from './pantallas/Dictado';
import { Inicio } from './pantallas/Inicio';
import { cargarGestion, guardarGestion, type GestionCrotales } from './crotales';
import { calcularAvisos } from './avisos';
import { registrarUso, registrarUsoMatadero } from './mataderos';
import { Agendas } from './pantallas/Agendas';
import { Avisos } from './pantallas/Avisos';
import { ContactarRemoweb } from './pantallas/ContactarRemoweb';
import { RemoWeb } from './pantallas/RemoWeb';
import { buscarExpedientes } from './archivos';
import { Compra } from './pantallas/Compra';
import { Crotales } from './pantallas/Crotales';
import { ElegirModo } from './pantallas/ElegirModo';
import { LibroCampo } from './pantallas/LibroCampo';
import { Matadero } from './pantallas/Matadero';
import { Sacrificio } from './pantallas/Sacrificio';
import { MiGanaderia } from './pantallas/MiGanaderia';
import { Nacimiento } from './pantallas/Nacimiento';
import { PreguntaVenta } from './pantallas/PreguntaVenta';
import { Resumen } from './pantallas/Resumen';
import { Sincronizar } from './pantallas/Sincronizar';
import type { NuevoRegistro } from './pantallas/tipos';
import { Venta } from './pantallas/Venta';
import {
  cargarAjustes,
  cargarRegistros,
  guardarAjustes,
  guardarRegistros,
  type Ajustes as TAjustes,
  type Registro,
  type TipoRegistro,
} from './storage';
import {
  cargarCrotalesLibres,
  censoVacio,
  efectoAlBorrar,
  efectoAlGuardar,
  efectoVentaConfirmada,
  guardarCrotalesLibres,
  type EstadoGanaderia,
} from './ganaderia';
import { hoyIso, nuevoId, prefijoDe } from './util';
import { archivarVenta, avanzarVenta, conTramite, estadoDe, retrocederVenta } from './ventas';
import type { Interpretacion } from './voz';

type Vista =
  | { tipo: 'INICIO' }
  | { tipo: 'AJUSTES' }
  | { tipo: 'GANADERIA' }
  | { tipo: 'MENU'; grupo: 'ALTAS' | 'BAJAS' }
  | { tipo: 'LIBRO' }
  | { tipo: 'RECIENTES' }
  | { tipo: 'CROTALES' }
  | { tipo: 'AGENDAS' }
  | { tipo: 'AVISOS' }
  | { tipo: 'CONTACTO' }
  | { tipo: 'ARCHIVOS' }
  | { tipo: 'REMOWEB' }
  | { tipo: 'APOYO' }
  | { tipo: 'MENSAJES' }
  | { tipo: 'PAC' }
  | { tipo: 'LEER_TARJETA' }
  | { tipo: 'MI_TARJETA' }
  | { tipo: 'IMPORTAR'; fichas: Ficha[] }
  | { tipo: 'SINCRONIZAR' }
  | { tipo: 'FLUJO'; flujo: TipoRegistro; inicial?: Interpretacion; clave: number; desde?: 'ALTAS' | 'BAJAS' }
  | { tipo: 'RESUMEN'; id: string; recien: boolean; preguntarVenta?: boolean; desdeFlujo?: 'VENTA' | 'MATADERO'; desdeArchivos?: boolean; desdeLibro?: boolean };

export default function App() {
  const [vista, setVista] = useState<Vista>({ tipo: 'INICIO' });
  const [dictando, setDictando] = useState(false);
  const [registros, setRegistros] = useState<Registro[]>(cargarRegistros);
  const [ajustes, setAjustes] = useState<TAjustes>(cargarAjustes);
  const [censo, setCenso] = useState<Censo | null>(cargarCenso);
  const [agenda, setAgenda] = useState<Contacto[]>(cargarAgenda);
  const [transportes, setTransportes] = useState<Transportista[]>(cargarTransportistas);
  const [cuaderno, setCuaderno] = useState<TCuaderno>(cargarCuaderno);
  // Cada vez que se entra: ventana que explica la demo y pide apoyo (salvo si se llega con datos para importar).
  const [bienvenida, setBienvenida] = useState(() => !location.hash.includes('importar='));
  const cerrarBienvenida = (apoyar: boolean) => {
    setBienvenida(false);
    if (apoyar) setVista({ tipo: 'APOYO' });
  };
  // Apoyos firmados que no llegaron (sin cobertura, app cerrada a medias…): se reenvían solos al abrir y al recuperar la conexión.
  useEffect(() => {
    void reintentarPendientes();
    const alVolver = () => void reintentarPendientes();
    window.addEventListener('online', alVolver);
    return () => window.removeEventListener('online', alVolver);
  }, []);
  const [guiasEntrada, setGuiasEntrada] = useState<GuiaEntrada[]>(cargarGuiasEntrada);
  useEffect(() => guardarGuiasEntrada(guiasEntrada), [guiasEntrada]);
  useEffect(() => guardarCuaderno(cuaderno), [cuaderno]);

  // Un enlace compartido (WhatsApp o QR leído con la cámara del móvil) abre la app con datos para la agenda.
  useEffect(() => {
    const revisar = () => {
      const fichas = leerEnlace(location.hash);
      if (!fichas.length) return;
      history.replaceState(null, '', location.pathname + location.search);
      setVista({ tipo: 'IMPORTAR', fichas });
    };
    revisar();
    window.addEventListener('hashchange', revisar);
    return () => window.removeEventListener('hashchange', revisar);
  }, []);
  const [libres, setLibres] = useState<string[]>(cargarCrotalesLibres);
  const [gestion, setGestion] = useState<GestionCrotales>(cargarGestion);
  const datosGanaderia = useMemo(() => ({ animales: censo?.animales ?? [], libres }), [censo, libres]);

  /** Aplica un cambio a la ganadería (animales + crotales libres) a partir del estado actual. */
  const cambiarGanaderia = (f: (g: EstadoGanaderia) => EstadoGanaderia) => {
    const g = f({ censo: censo ?? censoVacio(), libres });
    setCenso(g.censo);
    setLibres(g.libres);
  };

  useEffect(() => {
    guardarRegistros(registros);
  }, [registros]);
  useEffect(() => {
    guardarAjustes(ajustes);
  }, [ajustes]);
  useEffect(() => {
    guardarCenso(censo);
  }, [censo]);
  useEffect(() => {
    guardarCrotalesLibres(libres);
  }, [libres]);
  useEffect(() => {
    guardarGestion(gestion);
  }, [gestion]);
  useEffect(() => {
    guardarAgenda(agenda);
  }, [agenda]);
  useEffect(() => {
    guardarTransportistas(transportes);
  }, [transportes]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [vista]);

  const irInicio = () => setVista({ tipo: 'INICIO' });
  // Estable para que la cámara no se reinicie en cada pintado.
  const leidoTarjeta = useCallback((fichas: Ficha[]) => setVista({ tipo: 'IMPORTAR', fichas }), []);
  const avisos = useMemo(() => calcularAvisos(registros, gestion, libres.length), [registros, gestion, libres]);
  // Mensajes de la Administración (sobre de la cabecera)
  const mensajes = useMemo(() => mensajesEjemplo(), []);
  const [estadoMensajes, setEstadoMensajes] = useState(cargarEstadoMensajes);
  useEffect(() => guardarEstadoMensajes(estadoMensajes), [estadoMensajes]);
  const [estadoPac, setEstadoPac] = useState(cargarEstadoPac);
  useEffect(() => guardarEstadoPac(estadoPac), [estadoPac]);
  const irDesdeMensaje = (d: DestinoMensaje) => {
    if (d === 'ALTAS' || d === 'BAJAS') setVista({ tipo: 'MENU', grupo: d });
    else if (d === 'MOVIMIENTOS') setVista({ tipo: 'FLUJO', flujo: 'VENTA', clave: Date.now() });
    else setVista({ tipo: d });
  };

  const guardar = (nuevo: NuevoRegistro) => {
    const registro: Registro = {
      ...nuevo,
      id: nuevoId(),
      creado: new Date().toISOString(),
      hechoEnRemoWeb: false,
      // Una venta o una baja a matadero empieza con la guía enviada y en trámite.
      ...(conTramite(nuevo)
        ? { estadoVenta: 'GUIA_TRAMITE' as const, pasos: [{ estado: 'GUIA_TRAMITE' as const, fecha: hoyIso() }] }
        : {}),
    };
    setRegistros((rs) => [registro, ...rs]);
    cambiarGanaderia((g) => efectoAlGuardar(g, registro));
    // Los mataderos más usados salen arriba la próxima vez.
    if (nuevo.tipo === 'MATADERO') registrarUsoMatadero(nuevo.datos.Matadero ?? '');
    if (nuevo.tipo === 'VENTA' && nuevo.modo === 'MERCADO') registrarUso('mercados', nuevo.datos.Mercado ?? '');
    if (nuevo.tipo === 'VENTA' && nuevo.modo === 'PARTICULAR') registrarUso('compradores', nuevo.datos.Comprador ?? '');
    setAjustes((a) => ({
      ...a,
      prefijoCrotal: a.prefijoCrotal || prefijoDe(nuevo.crotales[0] ?? ''),
      ultimaRaza: nuevo.datos.Raza ?? a.ultimaRaza,
      concejo: a.concejo || nuevo.datos.Concejo || '',
    }));
    const razaMadre = (censo?.animales ?? []).find((a) => a.crotal === nuevo.datos.Madre)?.raza;
    setVista({
      tipo: 'RESUMEN',
      id: registro.id,
      recien: true,
      preguntarVenta: nuevo.tipo === 'NACIMIENTO' && proponerVenta(tipoDe(ajustes), { sexo: nuevo.datos.Sexo, raza: nuevo.datos.Raza }, razaMadre),
    });
  };

  // Acciones sobre una venta (desde su ficha o tocando la vaca en «Ventas en marcha»).
  const avanzarVentaId = (id: string) => {
    const r = registros.find((x) => x.id === id);
    if (!r) return;
    const nueva = avanzarVenta(r);
    setRegistros((rs) => rs.map((x) => (x.id === id ? nueva : x)));
    // Baja confirmada por el Principado: los animales salen de la ganadería.
    if (estadoDe(nueva) === 'BAJA_CONFIRMADA')
      cambiarGanaderia((g) => efectoVentaConfirmada(g, r.crotales, true, r.tipo === 'MATADERO' ? 'MATADERO' : 'VENTA'));
  };
  const retrocederVentaId = (id: string) => {
    const r = registros.find((x) => x.id === id);
    if (!r) return;
    if (estadoDe(r) === 'BAJA_CONFIRMADA')
      cambiarGanaderia((g) => efectoVentaConfirmada(g, r.crotales, false, r.tipo === 'MATADERO' ? 'MATADERO' : 'VENTA'));
    setRegistros((rs) => rs.map((x) => (x.id === id ? retrocederVenta(x) : x)));
  };
  // Casos cerrados (baja tramitada) que el ganadero archiva: pasan a «Históricos».
  const archivarVentas = (ids: string[]) =>
    setRegistros((rs) => rs.map((x) => (ids.includes(x.id) ? archivarVenta(x) : x)));
  // Confirmar compras con guía en origen: cada guía es un alta por compra con los datos del vendedor.
  const confirmarGuias = (sel: SeleccionGuia[]) => {
    const guias = sel
      .map((s) => {
        const g = guiasEntrada.find((x) => x.id === s.id);
        return g ? soloAnimales(g, s.crotales) : null;
      })
      .filter((g): g is GuiaEntrada => Boolean(g && g.animales.length));
    if (!guias.length) return;
    const creado = new Date().toISOString();
    const nuevos: Registro[] = guias.map((g) => ({ ...compraDeGuia(g), id: nuevoId(), creado, hechoEnRemoWeb: false }));
    // Sexo y raza de cada animal, tal como vienen en la guía.
    const porCrotal = new Map(guias.flatMap((g) => g.animales.map((a) => [a.crotal, a] as const)));
    setRegistros((rs) => [...nuevos, ...rs]);
    cambiarGanaderia((g) => {
      const n = nuevos.reduce(efectoAlGuardar, g);
      return {
        ...n,
        censo: {
          ...n.censo,
          animales: n.censo.animales.map((a) => {
            const de = porCrotal.get(a.crotal);
            return de ? { ...a, sexo: de.sexo ?? a.sexo, raza: de.raza ?? a.raza } : a;
          }),
        },
      };
    });
    setGuiasEntrada((gs) => quitarDeGuias(gs, sel));
  };
  // Rechazar una guía entera o solo algunas vacas: no entran en la ganadería.
  const rechazarGuia = (sel: SeleccionGuia) => setGuiasEntrada((gs) => quitarDeGuias(gs, [sel]));
  // Anular la guía de una vaca concreta en una venta o baja a matadero de varias vacas.
  const anularAnimal = (id: string, crotal: string) =>
    setRegistros((rs) => rs.map((x) => (x.id === id && x.crotales.length > 1 ? { ...x, crotales: x.crotales.filter((c) => c !== crotal) } : x)));
  const borrarRegistro = (id: string) => {
    const r = registros.find((x) => x.id === id);
    if (!r) return;
    setRegistros((rs) => rs.filter((x) => x.id !== id));
    cambiarGanaderia((g) => efectoAlBorrar(g, r));
  };

  const actuarSegunVoz = (r: Interpretacion) => {
    setDictando(false);
    if (r.tipo) setVista({ tipo: 'FLUJO', flujo: r.tipo, inicial: r, clave: Date.now() });
    else if (r.comando === 'SINCRONIZAR') setVista({ tipo: 'SINCRONIZAR' });
    else if (r.comando === 'AJUSTES') setVista({ tipo: 'AJUSTES' });
  };

  const pantalla = (() => {
    switch (vista.tipo) {
      case 'MENU': {
        // Submenús de inicio: Altas (nacimiento, compra) y Bajas (matadero, desaparición, sacrificio de urgencia).
        const altas = vista.grupo === 'ALTAS';
        const grupo = vista.grupo;
        return (
          <ElegirModo<TipoRegistro>
            titulo={altas ? 'Altas' : 'Bajas'}
            pregunta={altas ? '¿Qué alta quieres registrar?' : '¿Qué baja quieres registrar?'}
            onVolver={irInicio}
            onElegir={(flujo) => setVista({ tipo: 'FLUJO', flujo, clave: Date.now(), desde: grupo })}
            opciones={
              altas
                ? [
                    { valor: 'NACIMIENTO', texto: 'Nacimiento', detalle: 'Ternero nacido en la ganadería', icono: 'nacimiento' },
                    { valor: 'COMPRA', texto: 'Compra', detalle: 'Animales que llegan de fuera', icono: 'compra' },
                  ]
                : [
                    { valor: 'MATADERO', texto: 'Matadero', detalle: 'En Asturias o fuera', icono: 'matadero' },
                    { valor: 'DESAPARICION', texto: 'Desaparición', detalle: 'Animal perdido o robado', icono: 'desaparicion' },
                    { valor: 'SACRIFICIO', texto: 'Sacrificio de urgencia', detalle: 'Accidente o enfermedad', icono: 'urgencia' },
                  ]
            }
          />
        );
      }
      case 'LIBRO':
        return (
          <Cuaderno
            cuaderno={cuaderno}
            onCambiar={setCuaderno}
            registros={registros}
            onVerRegistro={(id) => setVista({ tipo: 'RESUMEN', id, recien: false, desdeLibro: true })}
            onVolver={irInicio}
          />
        );
      case 'GANADERIA':
        return (
          <MiGanaderia
            registros={registros}
            origenCenso={
              censo
                ? `${censo.archivo}, ${new Date(censo.actualizado).toLocaleDateString('es-ES')}`
                : 'sin censo cargado'
            }
            onVerRegistro={(id) => setVista({ tipo: 'RESUMEN', id, recien: false })}
            onUbicacion={() => setVista({ tipo: 'AJUSTES' })}
            tipoElegido={!!ajustes.tipoGanaderia}
            onElegirTipo={(t) => setAjustes((a) => ({ ...a, tipoGanaderia: t }))}
            onVolver={irInicio}
          />
        );
      case 'REMOWEB':
        return (
          <RemoWeb
            expedientes={buscarExpedientes(registros, '').length}
            onArchivos={() => setVista({ tipo: 'ARCHIVOS' })}
            onContacto={() => setVista({ tipo: 'CONTACTO' })}
            onVolver={irInicio}
          />
        );
      case 'RECIENTES':
        return (
          <LibroCampo
            titulo="Últimos movimientos"
            limite={20}
            registros={registros}
            onVer={(id) => setVista({ tipo: 'RESUMEN', id, recien: false })}
            onVolver={irInicio}
          />
        );
      case 'AVISOS':
        return (
          <Avisos
            avisos={avisos}
            onAbrir={(a) =>
              a.destino.tipo === 'CROTALES'
                ? setVista({ tipo: 'CROTALES' })
                : setVista({ tipo: 'RESUMEN', id: a.destino.id, recien: false })
            }
            onVolver={irInicio}
          />
        );
      case 'LEER_TARJETA':
        return <LeerTarjeta onLeido={leidoTarjeta} onVolver={irInicio} />;
      case 'MI_TARJETA':
        return <MostrarMiTarjeta ajustes={ajustes} onGuardarAjustes={setAjustes} onVolver={irInicio} />;
      case 'IMPORTAR':
        return (
          <ImportarFichas
            fichas={vista.fichas}
            onVolver={irInicio}
            onGuardar={() => {
              const r = importarFichas(vista.fichas, { agenda, transportes });
              setAgenda(r.agenda);
              setTransportes(r.transportes);
              setVista({ tipo: 'AGENDAS' });
            }}
          />
        );
      case 'APOYO':
        return <ApoyarProyecto onVolver={irInicio} onVerDemo={irInicio} />;
      case 'PAC':
        return (
          <Pac
            animales={censo?.animales ?? []}
            parcelas={cuaderno.parcelas}
            registros={registros}
            ajustes={ajustes}
            estado={estadoPac}
            onCambiarEstado={setEstadoPac}
            onVerCuaderno={() => setVista({ tipo: 'LIBRO' })}
            onIr={(d) => (d === 'BAJAS' ? irDesdeMensaje('BAJAS') : setVista({ tipo: 'MENSAJES' }))}
            tipo={tipoDe(ajustes)}
            onVolver={irInicio}
          />
        );
      case 'MENSAJES':
        return (
          <Mensajes
            mensajes={mensajes}
            estado={estadoMensajes}
            onCambiarEstado={setEstadoMensajes}
            onIr={irDesdeMensaje}
            tipo={tipoDe(ajustes)}
            onVolver={irInicio}
          />
        );
      case 'ARCHIVOS':
        return (
          <ArchivosRemoweb
            registros={registros}
            onVer={(id) => setVista({ tipo: 'RESUMEN', id, recien: false, desdeArchivos: true })}
            onVolver={() => setVista({ tipo: 'REMOWEB' })}
          />
        );
      case 'CONTACTO':
        return (
          <ContactarRemoweb
            telefonoOca={ajustes.telefonoOca ?? ''}
            onTelefonoOca={(t) => setAjustes((a) => ({ ...a, telefonoOca: t }))}
            onVolver={() => setVista({ tipo: 'REMOWEB' })}
          />
        );
      case 'CROTALES':
        return (
          <Crotales
            gestion={gestion}
            onGestion={setGestion}
            // Los crotales recibidos pasan a «sin asignar» (sin repetir los que ya tiene un animal).
            onRecibir={(nuevos) => {
              const usados = new Set((censo?.animales ?? []).map((a) => a.crotal));
              setLibres((l) => [...new Set([...l, ...nuevos.filter((c) => !usados.has(c))])].sort());
            }}
            onVolver={irInicio}
          />
        );
      case 'AGENDAS':
        return (
          <Agendas
            agenda={agenda}
            transportes={transportes}
            onGuardarContacto={(c) => setAgenda((a) => guardarContacto(a, c))}
            onBorrarContacto={(id) => setAgenda((a) => a.filter((c) => c.id !== id))}
            onEditarContacto={(id, cambios) => setAgenda((a) => a.map((c) => (c.id === id ? { ...c, ...cambios } : c)))}
            onCambiarTransportistas={setTransportes}
            onVolver={irInicio}
          />
        );
      case 'AJUSTES':
        return (
          <Ajustes
            ajustes={ajustes}
            onVolver={() => setVista({ tipo: 'GANADERIA' })}
            onGuardar={(a) => {
              setAjustes(a);
              setVista({ tipo: 'GANADERIA' });
            }}
          />
        );
      case 'SINCRONIZAR':
        return (
          <Sincronizar
            registros={registros}
            concejo={ajustes.concejo}
            censo={censo}
            // El censo de RemoWeb sustituye a la ganadería, pero se conservan los nombres puestos en la app.
            onCenso={(c) =>
              setCenso(
                c && censo
                  ? {
                      ...c,
                      animales: c.animales.map((a) => {
                        const antes = censo.animales.find((x) => x.crotal === a.crotal);
                        return { ...a, nombre: antes?.nombre, madre: a.madre ?? antes?.madre, estado: 'ACTIVO' as const };
                      }),
                    }
                  : c,
              )
            }
            // Las ventas siguen su propio trámite (guía → envío → baja), no se marcan de golpe.
            onMarcarTodos={() =>
              setRegistros((rs) => rs.map((x) => (conTramite(x) ? x : { ...x, hechoEnRemoWeb: true })))
            }
            onVolver={irInicio}
          />
        );
      case 'FLUJO': {
        // `key` fuerza un formulario nuevo cada vez que llega un dictado distinto.
        const props = {
          ajustes,
          onGuardar: guardar,
          // Se vuelve al submenú del que se vino (Altas o Bajas) o al inicio.
          onVolver: vista.desde ? () => setVista({ tipo: 'MENU', grupo: vista.desde! }) : irInicio,
          inicial: vista.inicial,
          registros,
          agenda,
          transportes,
          onCambiarTransportistas: setTransportes,
          onGuardarContacto: (c: Omit<Contacto, 'id' | 'usado'>) => setAgenda((a) => guardarContacto(a, c)),
          onVerRegistro: (id: string) => setVista({ tipo: 'RESUMEN', id, recien: false, desdeFlujo: vista.flujo === 'MATADERO' ? 'MATADERO' : 'VENTA' }),
          accionesVenta: {
            onVer: (id: string) => setVista({ tipo: 'RESUMEN', id, recien: false, desdeFlujo: vista.flujo === 'MATADERO' ? 'MATADERO' : 'VENTA' }),
            onAvanzar: avanzarVentaId,
            onRetroceder: retrocederVentaId,
            onBorrar: borrarRegistro,
            onArchivar: archivarVentas,
          },
          guiasEntrada,
          onConfirmarGuias: confirmarGuias,
          onRechazarGuia: rechazarGuia,
        };
        const k = vista.clave;
        if (vista.flujo === 'NACIMIENTO') return <Nacimiento key={k} {...props} />;
        if (vista.flujo === 'VENTA') return <Venta key={k} {...props} />;
        if (vista.flujo === 'MATADERO') return <Matadero key={k} {...props} />;
        if (vista.flujo === 'COMPRA') return <Compra key={k} {...props} />;
        if (vista.flujo === 'SACRIFICIO') return <Sacrificio key={k} {...props} />;
        return <Desaparicion key={k} {...props} />;
      }
      case 'RESUMEN': {
        const r = registros.find((x) => x.id === vista.id);
        if (!r) return null;
        return (
          <Resumen
            registro={r}
            recienGuardado={vista.recien}
            onVolver={
              vista.desdeArchivos
                ? () => setVista({ tipo: 'ARCHIVOS' })
                : vista.desdeFlujo
                ? () => setVista({ tipo: 'FLUJO', flujo: vista.desdeFlujo!, clave: Date.now() })
                : vista.desdeLibro
                  ? () => setVista({ tipo: 'LIBRO' })
                  : irInicio
            }
            onAvanzarVenta={() => avanzarVentaId(r.id)}
            onRetrocederVenta={() => retrocederVentaId(r.id)}
            onArchivarVenta={() => archivarVentas([r.id])}
            onAnularAnimal={(crotal) => anularAnimal(r.id, crotal)}
            onTramitarVenta={r.tipo === 'NACIMIENTO' && vista.recien && !vista.preguntarVenta && r.crotales[0] ? () => setVista({ ...vista, preguntarVenta: true }) : undefined}
            onMarcarHecho={() =>
              setRegistros((rs) => rs.map((x) => (x.id === r.id ? { ...x, hechoEnRemoWeb: true } : x)))
            }
            onBorrar={() => {
              borrarRegistro(r.id);
              if (vista.desdeFlujo) setVista({ tipo: 'FLUJO', flujo: vista.desdeFlujo, clave: Date.now() });
              else irInicio();
            }}
          />
        );
      }
      default:
        return (
          <Inicio
            registros={registros}
            onAbrir={(b) =>
              b === 'MOVIMIENTOS'
                ? setVista({ tipo: 'FLUJO', flujo: 'VENTA', clave: Date.now() })
                : b === 'LIBRO'
                  ? setVista({ tipo: 'LIBRO' })
                  : setVista({ tipo: 'MENU', grupo: b })
            }
            onMenu={(m) => setVista({ tipo: m })}
            onLeerTarjeta={() => setVista({ tipo: 'LEER_TARJETA' })}
            mensajesSinLeer={noLeidos(mensajes, estadoMensajes)}
            avisoPac={estadoPac.tarjetaOculta ? null : avisoPlazo()}
            onOcultarPac={() => setEstadoPac((e) => ({ ...e, tarjetaOculta: true }))}
            onMensajes={() => setVista({ tipo: 'MENSAJES' })}
            onMostrarTarjeta={() => setVista({ tipo: 'MI_TARJETA' })}
            onDictar={() => setDictando(true)}
            onSincronizar={() => setVista({ tipo: 'SINCRONIZAR' })}
            accionesTramite={{
              onVer: (id) => setVista({ tipo: 'RESUMEN', id, recien: false }),
              onAvanzar: avanzarVentaId,
              onRetroceder: retrocederVentaId,
              onBorrar: borrarRegistro,
              onArchivar: archivarVentas,
            }}
          />
        );
    }
  })();

  return (
    <CensoContext.Provider value={datosGanaderia}>
      {bienvenida && <BienvenidaDemo onApoyar={() => cerrarBienvenida(true)} onVerDemo={() => cerrarBienvenida(false)} />}
      {pantalla}
      {!bienvenida && vista.tipo !== 'APOYO' && <BotonApoyarFlotante onClick={() => setVista({ tipo: 'APOYO' })} />}
      {vista.tipo === 'RESUMEN' && vista.preguntarVenta && (
        <PreguntaVenta
          crotal={registros.find((x) => x.id === vista.id)?.crotales[0] ?? ''}
          onAhoraNo={() => setVista({ ...vista, preguntarVenta: false })}
          onElegir={(modo) =>
            setVista({
              tipo: 'FLUJO',
              flujo: 'VENTA',
              clave: Date.now(),
              inicial: {
                texto: '',
                tipo: 'VENTA',
                modo,
                crotales: registros.find((x) => x.id === vista.id)?.crotales ?? [],
              },
            })
          }
        />
      )}
      {dictando && <Dictado ejemplos={ejemplosDictado(tipoDe(ajustes))} onCerrar={() => setDictando(false)} onContinuar={actuarSegunVoz} />}
    </CensoContext.Provider>
  );
}
