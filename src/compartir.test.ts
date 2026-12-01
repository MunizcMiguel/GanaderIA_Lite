import { describe, expect, it } from 'vitest';
import { enlaceCompartir, importarFichas, leerEnlace, type Ficha } from './compartir';

const ganaderia: Ficha = { tipo: 'GANADERIA', nombre: 'Casa Xuacu', cea: 'ES330440009999', localidad: 'Grado', provincia: 'Asturias' };
const transportista: Ficha = {
  tipo: 'TRANSPORTISTA',
  nombre: 'Transportes Peña',
  sirentra: 'ATES03330000099',
  telefono: '600000000',
  tipoCamion: 'trailer',
  camiones: [{ matricula: '1234ABC', bastidor: 'VF1', descripcion: 'Grande' }],
};

describe('compartir por enlace o QR', () => {
  it('el enlace lleva las fichas (con tildes) y se vuelven a leer igual', () => {
    const enlace = enlaceCompartir([ganaderia, transportista], 'https://ejemplo.test/app/');
    expect(enlace.startsWith('https://ejemplo.test/app/#importar=')).toBe(true);
    expect(leerEnlace(enlace)).toEqual([ganaderia, transportista]);
  });

  it('un texto que no es de la app no importa nada', () => {
    expect(leerEnlace('https://otra.web/#hola')).toEqual([]);
    expect(leerEnlace('https://x.test/#importar=basura')).toEqual([]);
  });

  it('la ganadería va a compradores y el transportista a transportes, sin duplicar', () => {
    const una = importarFichas([ganaderia, transportista], { agenda: [], transportes: [] });
    expect(una.agenda).toMatchObject([{ tipo: 'PARTICULAR', nombre: 'Casa Xuacu', cea: 'ES330440009999', localidad: 'Grado' }]);
    expect(una.transportes).toHaveLength(1);
    expect(una.transportes[0]).toMatchObject({ nombre: 'Transportes Peña', tipo: 'trailer' });
    const otra = importarFichas([ganaderia, transportista], una);
    expect(otra.agenda).toHaveLength(1);
    expect(otra.transportes).toHaveLength(1);
  });
});

describe('el QR lleva el enlace', () => {
  it('lo que se pinta con qrcode se vuelve a leer con jsQR', async () => {
    const QR = await import('qrcode');
    const jsQR = (await import('jsqr')).default;
    const enlace = enlaceCompartir([ganaderia, transportista], 'https://munizcmiguel.github.io/GanaderIA_Lite/');
    const { modules } = QR.create(enlace, { errorCorrectionLevel: 'L' });
    // Se pinta a 4 píxeles por módulo con margen blanco, como una imagen.
    const escala = 4;
    const margen = 4;
    const lado = (modules.size + margen * 2) * escala;
    const px = new Uint8ClampedArray(lado * lado * 4).fill(255);
    for (let y = 0; y < modules.size; y++)
      for (let x = 0; x < modules.size; x++)
        if (modules.get(y, x))
          for (let dy = 0; dy < escala; dy++)
            for (let dx = 0; dx < escala; dx++) {
              const i = (((y + margen) * escala + dy) * lado + (x + margen) * escala + dx) * 4;
              px[i] = px[i + 1] = px[i + 2] = 0;
            }
    const leido = jsQR(px, lado, lado);
    expect(leido?.data).toBe(enlace);
    expect(leerEnlace(leido!.data)).toEqual([ganaderia, transportista]);
  });
});
