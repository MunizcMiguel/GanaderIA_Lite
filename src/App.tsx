import { useEffect, useState } from 'react';
import { Ajustes } from './pantallas/Ajustes';
import { Desaparicion } from './pantallas/Desaparicion';
import { Inicio } from './pantallas/Inicio';
import { Matadero } from './pantallas/Matadero';
import { Nacimiento } from './pantallas/Nacimiento';
import { Resumen } from './pantallas/Resumen';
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
import { nuevoId, prefijoDe } from './util';

type Vista =
  | { tipo: 'INICIO' }
  | { tipo: 'AJUSTES' }
  | { tipo: 'FLUJO'; flujo: TipoRegistro }
  | { tipo: 'RESUMEN'; id: string; recien: boolean };

export default function App() {
  const [vista, setVista] = useState<Vista>({ tipo: 'INICIO' });
  const [registros, setRegistros] = useState<Registro[]>(cargarRegistros);
  const [ajustes, setAjustes] = useState<TAjustes>(cargarAjustes);

  useEffect(() => {
    guardarRegistros(registros);
  }, [registros]);
  useEffect(() => {
    guardarAjustes(ajustes);
  }, [ajustes]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [vista]);

  const irInicio = () => setVista({ tipo: 'INICIO' });

  const guardar = (nuevo: NuevoRegistro) => {
    const registro: Registro = { ...nuevo, id: nuevoId(), creado: new Date().toISOString(), hechoEnRemoWeb: false };
    setRegistros((rs) => [registro, ...rs]);
    setAjustes((a) => ({
      ...a,
      prefijoCrotal: a.prefijoCrotal || prefijoDe(nuevo.crotales[0] ?? ''),
      ultimaRaza: nuevo.datos.Raza ?? a.ultimaRaza,
      concejo: a.concejo || nuevo.datos.Concejo || '',
    }));
    setVista({ tipo: 'RESUMEN', id: registro.id, recien: true });
  };

  const props = { ajustes, onGuardar: guardar, onVolver: irInicio };

  switch (vista.tipo) {
    case 'AJUSTES':
      return (
        <Ajustes
          ajustes={ajustes}
          onVolver={irInicio}
          onGuardar={(a) => {
            setAjustes(a);
            irInicio();
          }}
        />
      );
    case 'FLUJO':
      if (vista.flujo === 'NACIMIENTO') return <Nacimiento {...props} />;
      if (vista.flujo === 'VENTA') return <Venta {...props} />;
      if (vista.flujo === 'MATADERO') return <Matadero {...props} />;
      return <Desaparicion {...props} />;
    case 'RESUMEN': {
      const r = registros.find((x) => x.id === vista.id);
      if (!r) return null;
      return (
        <Resumen
          registro={r}
          recienGuardado={vista.recien}
          onVolver={irInicio}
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
          onAbrir={(flujo) => setVista({ tipo: 'FLUJO', flujo })}
          onVerRegistro={(id) => setVista({ tipo: 'RESUMEN', id, recien: false })}
          onAjustes={() => setVista({ tipo: 'AJUSTES' })}
        />
      );
  }
}
