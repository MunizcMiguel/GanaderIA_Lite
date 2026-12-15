/**
 * GanaderIA · Recepción de declaraciones de apoyo en Google Drive (Google Apps Script).
 *
 * Cada apoyo firmado en GanaderIA Lite llega aquí y se guarda en TU Drive, en una carpeta privada:
 *   GanaderIA_Apoyos/AAAA-MM/<referencia>.pdf
 * y se apunta una fila en la hoja «Registro de apoyos» (dentro de la misma carpeta).
 *
 * No hay claves: el script se ejecuta con tu cuenta y solo escribe en esa carpeta.
 * Instrucciones: ver servidor/LEEME.md
 */

const CARPETA = 'GanaderIA_Apoyos';
const HOJA = 'Registro de apoyos';
const MAX_CARACTERES = 2500000; // un PDF con firma ocupa ~100-300 kB
const CAMPOS = ['nombre', 'tipo', 'referencia', 'fechaUtc', 'pdfBase64'];
const CABECERA = ['Fecha (UTC)', 'Referencia', 'Nombre', 'Tipo', 'Ganadería / entidad', 'Concejo', 'PDF'];
const NOMBRE_TIPO = {
  GANADERIA: 'Ganadería',
  ADMINISTRACION: 'Administración',
  TRANSPORTISTA: 'Transportista',
  MATADERO: 'Matadero',
  MERCADO: 'Mercado',
  OTRO: 'Otro',
};

function doPost(e) {
  try {
    const texto = e && e.postData ? e.postData.contents : '';
    if (!texto) return responder({ ok: false, error: 'Sin datos' });
    if (texto.length > MAX_CARACTERES) return responder({ ok: false, error: 'Demasiado grande' });

    const d = JSON.parse(texto);
    for (const k of CAMPOS) {
      if (!d[k] || typeof d[k] !== 'string') return responder({ ok: false, error: 'Falta ' + k });
    }
    if (!/^GIA-APOYO-\d{8}-[A-Z0-9]{5}$/.test(d.referencia)) return responder({ ok: false, error: 'Referencia no válida' });
    if (!/^\d{4}-\d{2}/.test(d.fechaUtc)) return responder({ ok: false, error: 'Fecha no válida' });

    const bytes = Utilities.base64Decode(d.pdfBase64);
    // Un PDF de verdad empieza por «%PDF».
    if (bytes.length < 5 || String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== '%PDF') {
      return responder({ ok: false, error: 'El archivo no es un PDF' });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const raiz = carpetaRaiz();
      const mes = subcarpeta(raiz, d.fechaUtc.slice(0, 7));
      const nombreArchivo = d.referencia + '.pdf';
      if (mes.getFilesByName(nombreArchivo).hasNext()) {
        return responder({ ok: true, referencia: d.referencia, repetido: true });
      }
      const pdf = mes.createFile(Utilities.newBlob(bytes, 'application/pdf', nombreArchivo));
      hojaRegistro(raiz).appendRow([
        d.fechaUtc,
        d.referencia,
        limpiar(d.nombre),
        NOMBRE_TIPO[d.tipo] || limpiar(d.tipo),
        limpiar(d.ganaderia || d.entidad || ''),
        limpiar(d.concejo || ''),
        pdf.getUrl(),
      ]);
    } finally {
      lock.releaseLock();
    }
    return responder({ ok: true, referencia: d.referencia });
  } catch (err) {
    return responder({ ok: false, error: String((err && err.message) || err) });
  }
}

/** Abrir la dirección en el navegador solo dice que funciona (no muestra datos). */
function doGet() {
  return responder({ ok: true, servicio: 'GanaderIA · apoyos' });
}

/** Ejecútala UNA vez desde el editor: pide los permisos y crea la carpeta y la hoja. */
function prepararCarpeta() {
  const raiz = carpetaRaiz();
  hojaRegistro(raiz);
  Logger.log('Listo. Carpeta: ' + raiz.getUrl());
}

function carpetaRaiz() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('CARPETA_ID');
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (e) {
      // la carpeta se borró: se crea otra
    }
  }
  const carpeta = DriveApp.createFolder(CARPETA);
  props.setProperty('CARPETA_ID', carpeta.getId());
  return carpeta;
}

function subcarpeta(padre, nombre) {
  const it = padre.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : padre.createFolder(nombre);
}

function hojaRegistro(raiz) {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('HOJA_ID');
  if (id) {
    try {
      const hoja = SpreadsheetApp.openById(id).getSheets()[0];
      // Si la hoja se creó con la versión anterior (con NIF y CEA), se pone la cabecera nueva.
      if (hoja.getRange(1, 4).getValue() !== 'Tipo') {
        hoja.getRange(1, 1, 1, 8).clearContent();
        hoja.getRange(1, 1, 1, CABECERA.length).setValues([CABECERA]).setFontWeight('bold');
      }
      return hoja;
    } catch (e) {
      // la hoja se borró: se crea otra
    }
  }
  const libro = SpreadsheetApp.create(HOJA);
  DriveApp.getFileById(libro.getId()).moveTo(raiz);
  const hoja = libro.getSheets()[0];
  hoja.appendRow(CABECERA);
  hoja.setFrozenRows(1);
  hoja.getRange(1, 1, 1, CABECERA.length).setFontWeight('bold');
  props.setProperty('HOJA_ID', libro.getId());
  return hoja;
}

/** Evita que un texto empiece por = + - @ (la hoja lo tomaría como fórmula). */
function limpiar(v) {
  const s = String(v).slice(0, 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
