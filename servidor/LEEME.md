# Copias de los apoyos firmados en un repositorio privado

La demo es una web pública: si guardara directamente en GitHub tendría que llevar una clave a la vista de cualquiera.
Por eso el envío pasa por un **Worker de Cloudflare** (gratis) que guarda la clave como secreto y escribe en un
repositorio **privado**.

```
Demo (navegador) ──POST──▶ Worker (con la clave secreta) ──API GitHub──▶ repo privado: apoyos/AAAA-MM/<ref>.pdf + .json
```

## Puesta en marcha (una vez, unos 10 minutos)

1. **Repositorio privado**: `MunizcMiguel/GanaderIA_Apoyos` (ya creado y vacío salvo su README).
2. **Clave de GitHub**: en GitHub → Settings → Developer settings → *Fine-grained tokens* → *Generate new token*.
   Repository access: **solo** `GanaderIA_Apoyos`. Permissions → Repository → **Contents: Read and write**. Caducidad:
   la que prefieras. Copia la clave (no la pegues en el código ni en el chat).
3. **Worker**: en [dash.cloudflare.com](https://dash.cloudflare.com) → Workers & Pages → *Create* → *Hello World* →
   *Edit code*: pega `worker-apoyos.js` y despliega. En Settings → Variables añade `REPO` =
   `MunizcMiguel/GanaderIA_Apoyos`, `ORIGEN` = `https://munizcmiguel.github.io` y el **secreto** `GITHUB_TOKEN`.
4. **Conectar la app**: copia la dirección del Worker (`https://….workers.dev`) en `ENVIO_APOYO_URL` de
   `src/apoyo.ts` y publica la app.

Mientras `ENVIO_APOYO_URL` esté vacía, la app solo descarga el PDF al firmante y le avisa de que la copia no se ha
enviado.

**Protección de datos**: se guardan nombre, NIF, firma y entidad. Antes de activarlo, que el delegado de protección
de datos revise el responsable (`RESPONSABLE_DATOS` en `src/apoyo.ts`) y la cláusula del formulario.
