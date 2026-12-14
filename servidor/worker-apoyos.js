/**
 * GanaderIA · Recepción de declaraciones de apoyo (Cloudflare Worker).
 *
 * La app (pública) no puede guardar en un repositorio privado sin exponer una clave. Este Worker guarda la clave
 * como secreto y es el único que escribe: recibe el apoyo firmado y lo sube al repositorio PRIVADO
 * (apoyos/AAAA-MM/<referencia>.pdf y .json) mediante la API de contenidos de GitHub.
 *
 * Variables del Worker (Settings → Variables):
 *   GITHUB_TOKEN   (secreto) token «fine-grained» con permiso Contents: Read and write SOLO en el repositorio privado
 *   REPO           p. ej. MunizcMiguel/GanaderIA_Apoyos
 *   ORIGEN         p. ej. https://munizcmiguel.github.io  (desde dónde se acepta el envío)
 */

const MAX_BYTES = 2_500_000; // un PDF con firma ocupa ~100-300 kB

function respuesta(cuerpo, estado, origen) {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': origen,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

async function subir(env, ruta, base64, mensaje) {
  const r = await fetch(`https://api.github.com/repos/${env.REPO}/contents/${ruta}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'ganaderia-apoyos-worker',
    },
    body: JSON.stringify({ message: mensaje, content: base64 }),
  });
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
}

const aBase64 = (texto) => btoa(String.fromCharCode(...new TextEncoder().encode(texto)));

export default {
  async fetch(request, env) {
    const origen = env.ORIGEN || '*';
    if (request.method === 'OPTIONS') return respuesta({}, 204, origen);
    if (request.method !== 'POST') return respuesta({ ok: false, error: 'Solo POST' }, 405, origen);
    const quien = request.headers.get('Origin');
    if (env.ORIGEN && quien && quien !== env.ORIGEN) return respuesta({ ok: false, error: 'Origen no permitido' }, 403, origen);

    const texto = await request.text();
    if (texto.length > MAX_BYTES) return respuesta({ ok: false, error: 'Demasiado grande' }, 413, origen);
    let d;
    try {
      d = JSON.parse(texto);
    } catch {
      return respuesta({ ok: false, error: 'JSON no válido' }, 400, origen);
    }
    for (const k of ['nombre', 'nif', 'tipo', 'referencia', 'fechaUtc', 'pdfBase64']) {
      if (!d[k] || typeof d[k] !== 'string') return respuesta({ ok: false, error: `Falta ${k}` }, 400, origen);
    }
    if (!/^GIA-APOYO-\d{8}-[A-Z0-9]{5}$/.test(d.referencia)) return respuesta({ ok: false, error: 'Referencia no válida' }, 400, origen);

    const carpeta = `apoyos/${d.fechaUtc.slice(0, 7)}`;
    const ficha = {
      referencia: d.referencia,
      fechaUtc: d.fechaUtc,
      nombre: d.nombre,
      nif: d.nif,
      tipo: d.tipo,
      cea: d.cea || '',
      entidad: d.entidad || '',
    };
    try {
      await subir(env, `${carpeta}/${d.referencia}.pdf`, d.pdfBase64, `Apoyo ${d.referencia}`);
      await subir(env, `${carpeta}/${d.referencia}.json`, aBase64(JSON.stringify(ficha, null, 2)), `Datos ${d.referencia}`);
      return respuesta({ ok: true, referencia: d.referencia }, 200, origen);
    } catch (e) {
      return respuesta({ ok: false, error: String(e.message || e) }, 502, origen);
    }
  },
};
