import { useEffect, useMemo, useState } from 'react';
import { cargarAgenda, guardarAgenda, guardarContacto, type Contacto } from './agenda';
import { cargarTransportes, guardarTransporte, guardarTransportes, type Transporte } from './transportes';
import { CensoContext, cargarCenso, guardarCenso, type Censo } from './censo';
import { Ajustes } from './pantallas/Ajustes';
import { Desaparicion } from './pantallas/Desaparicion';
import { Dictado } from './pantallas/Dictado';
import { Inicio } from './pantallas/Inicio';
import { Matadero } from './pantallas/Matadero';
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
import { hoyIso, nuevoId, prefijoDe } from './util';
import { avanzarVenta, retrocederVenta } from './ventas';
import type { Interpretacion } from './voz';

type Vista =
  | { tipo: 'INICIO' }
  | { tipo: 'AJUSTES' }
  | { tipo: 'SINCRONIZAR' }
  | { tipo: 'FLUJO'; flujo: TipoRegistro; inicial?: Interpretacion; clave: number }
  | { tipo: 'RESUMEN'; id: string; recien: boolean; preguntarVenta?: boolean; desdeVentas?: boolean };

export default function App() {
  const [vista, setVista] = useState<Vista>({ tipo: 'INICIO' });
  const [dictando, setDictando] = useState(false);
  const [registros, setRegistros] = useState<Registro[]>(cargarRegistros);
  const [ajustes, setAjustes] = useState<TAjustes>(cargarAjustes);
  const [censo, setCenso] = useState<Censo | null>(cargarCenso);
  const [agenda, setAgenda] = useState<Contacto[]>(cargarAgenda);
  const [transportes, setTransportes] = useState<Transporte[]>(cargarTransportes);
  const crotalesCenso = useMemo(() => censo?.animales.map((a) => a.crotal) ?? [], [censo]);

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
    guardarAgenda(agenda);
  }, [agenda]);
  useEffect(() => {
    guardarTransportes(transportes);
  }, [transportes]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [vista]);

  const irInicio = () => setVista({ tipo: 'INICIO' });

  const guardar = (nuevo: NuevoRegistro) => {
    const registro: Registro = {
      ...nuevo,
      id: nuevoId(),
      creado: new Date().toISOString(),
      hechoEnRemoWeb: false,
      // Una venta empieza con la guía enviada y en trámite.
      ...(nuevo.tipo === 'VENTA'
        ? { estadoVenta: 'GUIA_TRAMITE' as const, pasos: [{ estado: 'GUIA_TRAMITE' as const, fecha: hoyIso() }] }
        : {}),
    };
    setRegistros((rs) => [registro, ...rs]);
    setAjustes((a) => ({
      ...a,
      prefijoCrotal: a.prefijoCrotal || prefijoDe(nuevo.crotales[0] ?? ''),
      ultimaRaza: nuevo.datos.Raza ?? a.ultimaRaza,
      concejo: a.concejo || nuevo.datos.Concejo || '',
    }));
    setVista({ tipo: 'RESUMEN', id: registro.id, recien: true, preguntarVenta: nuevo.tipo === 'NACIMIENTO' });
  };

  const actuarSegunVoz = (r: Interpretacion) => {
    setDictando(false);
    if (r.tipo) setVista({ tipo: 'FLUJO', flujo: r.tipo, inicial: r, clave: Date.now() });
    else if (r.comando === 'SINCRONIZAR') setVista({ tipo: 'SINCRONIZAR' });
    else if (r.comando === 'AJUSTES') setVista({ tipo: 'AJUSTES' });
  };

  const pantalla = (() => {
    switch (vista.tipo) {
      case 'AJUSTES':
        return (
          <Ajustes
            ajustes={ajustes}
            agenda={agenda}
            onBorrarContacto={(id) => setAgenda((a) => a.filter((c) => c.id !== id))}
            transportes={transportes}
            onBorrarTransporte={(id) => setTransportes((l) => l.filter((t) => t.id !== id))}
            onVolver={irInicio}
            onGuardar={(a) => {
              setAjustes(a);
              irInicio();
            }}
          />
        );
      case 'SINCRONIZAR':
        return (
          <Sincronizar
            registros={registros}
            concejo={ajustes.concejo}
            censo={censo}
            onCenso={setCenso}
            // Las ventas siguen su propio trámite (guía → envío → baja), no se marcan de golpe.
            onMarcarTodos={() =>
              setRegistros((rs) => rs.map((x) => (x.tipo === 'VENTA' ? x : { ...x, hechoEnRemoWeb: true })))
            }
            onVolver={irInicio}
          />
        );
      case 'FLUJO': {
        // `key` fuerza un formulario nuevo cada vez que llega un dictado distinto.
        const props = {
          ajustes,
          onGuardar: guardar,
          onVolver: irInicio,
          inicial: vista.inicial,
          registros,
          agenda,
          transportes,
          onGuardarTransporte: (t: Parameters<typeof guardarTransporte>[1]) => setTransportes((l) => guardarTransporte(l, t)),
          onGuardarContacto: (c: Omit<Contacto, 'id' | 'usado'>) => setAgenda((a) => guardarContacto(a, c)),
          onVerRegistro: (id: string) => setVista({ tipo: 'RESUMEN', id, recien: false, desdeVentas: true }),
        };
        const k = vista.clave;
        if (vista.flujo === 'NACIMIENTO') return <Nacimiento key={k} {...props} />;
        if (vista.flujo === 'VENTA') return <Venta key={k} {...props} />;
        if (vista.flujo === 'MATADERO') return <Matadero key={k} {...props} />;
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
              vista.desdeVentas ? () => setVista({ tipo: 'FLUJO', flujo: 'VENTA', clave: Date.now() }) : irInicio
            }
            onAvanzarVenta={() => setRegistros((rs) => rs.map((x) => (x.id === r.id ? avanzarVenta(x) : x)))}
            onRetrocederVenta={() => setRegistros((rs) => rs.map((x) => (x.id === r.id ? retrocederVenta(x) : x)))}
            onMarcarHecho={() =>
              setRegistros((rs) => rs.map((x) => (x.id === r.id ? { ...x, hechoEnRemoWeb: true } : x)))
            }
            onBorrar={() => {
              setRegistros((rs) => rs.filter((x) => x.id !== r.id));
              irInicio();
            }}
          />
        );
      }
      default:
        return (
          <Inicio
            registros={registros}
            onAbrir={(flujo) => setVista({ tipo: 'FLUJO', flujo, clave: Date.now() })}
            onVerRegistro={(id) => setVista({ tipo: 'RESUMEN', id, recien: false })}
            onAjustes={() => setVista({ tipo: 'AJUSTES' })}
            onDictar={() => setDictando(true)}
            onSincronizar={() => setVista({ tipo: 'SINCRONIZAR' })}
          />
        );
    }
  })();

  return (
    <CensoContext.Provider value={crotalesCenso}>
      {pantalla}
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
      {dictando && <Dictado onCerrar={() => setDictando(false)} onContinuar={actuarSegunVoz} />}
    </CensoContext.Provider>
  );
}
