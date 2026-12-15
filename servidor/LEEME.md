# Copias de los apoyos firmados

Cuando alguien firma su apoyo en la demo, el PDF se descarga en su móvil. Además, si está configurado, llega una
copia a un sitio privado del equipo. Hay dos formas de hacerlo. **La recomendada es Google Drive**: no hace falta
ninguna clave.

## Opción A · Google Drive (recomendada)

```
Demo (navegador) ──POST──▶ Google Apps Script (tu cuenta) ──▶ tu Drive: GanaderIA_Apoyos/AAAA-MM/<ref>.pdf
                                                               + hoja «Registro de apoyos» con una fila por apoyo
```

### Puesta en marcha (una vez, unos 5 minutos)

1. Abre **https://script.google.com** con la cuenta de Google donde quieres recibir los apoyos y pulsa
   **Nuevo proyecto**. Arriba a la izquierda, cambia el nombre «Proyecto sin título» por `GanaderIA apoyos`.
2. Borra todo lo que aparece en el editor (`function myFunction() {…}`). Pega en su lugar el contenido completo de
   [`apps-script-apoyos.gs`](apps-script-apoyos.gs) y pulsa **Guardar** (el icono del disquete).
3. **Dar permisos y crear la carpeta**: en la barra de arriba, elige la función **`prepararCarpeta`** en el
   desplegable y pulsa **Ejecutar**.
   - Google pide permiso: *Revisar permisos* → elige tu cuenta.
   - Si sale «Google no ha verificado esta aplicación», es normal: el script es tuyo. Pulsa *Configuración
     avanzada* → *Ir a GanaderIA apoyos (no seguro)* → **Permitir**.
   - Al terminar, el registro de abajo dice «Listo. Carpeta: …». En tu Drive aparece la carpeta `GanaderIA_Apoyos`
     con la hoja «Registro de apoyos».
4. **Publicarlo como aplicación web**: arriba a la derecha, **Implementar → Nueva implementación**.
   - Rueda dentada de «Seleccionar tipo» → **Aplicación web**.
   - Descripción: `v1`.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier usuario**. Así la demo puede enviar sin iniciar sesión. Solo se puede *enviar*
     un apoyo: nadie puede leer tu carpeta.
   - Pulsa **Implementar** y copia la **URL de la aplicación web**. Empieza por `https://script.google.com/macros/s/…`
     y termina en `/exec`.
5. **Comprobación rápida**: abre esa URL en el navegador. Debe mostrar `{"ok":true,"servicio":"GanaderIA · apoyos"}`.
6. **Conectar la app**: esa URL va en `ENVIO_APOYO_URL` de `src/apoyo.ts`. Después se publica la app y se hace una
   firma de prueba. El PDF debe aparecer en `GanaderIA_Apoyos/AAAA-MM/` y su fila en la hoja.

La URL no es una clave: solo permite enviar apoyos, no leerlos.

### Si cambias el script más adelante

Usa **Implementar → Gestionar implementaciones** → lápiz → Versión: **Nueva versión** → Implementar. Así se mantiene
la misma URL. Una «Nueva implementación» daría una URL distinta.

### Qué comprueba el script

- Están todos los campos.
- La referencia tiene el formato `GIA-APOYO-AAAAMMDD-XXXXX`.
- El archivo es de verdad un PDF y no pasa de unos 2 MB.
- No guarda dos veces la misma referencia.
- Los textos no pueden colarse como fórmulas en la hoja.

## Opción B · Repositorio privado de GitHub (Cloudflare Worker)

```
Demo (navegador) ──POST──▶ Worker (con la clave secreta) ──API GitHub──▶ repo privado: apoyos/AAAA-MM/<ref>.pdf + .json
```

1. **Repositorio privado**: `MunizcMiguel/GanaderIA_Apoyos` (ya creado).
2. **Clave de GitHub**: GitHub → Settings → Developer settings → *Fine-grained tokens* → *Generate new token*.
   - Repository access: **solo** `GanaderIA_Apoyos`.
   - Permissions → Repository → **Contents: Read and write**.
   - No pegues la clave en el código ni en el chat.
3. **Worker**: [dash.cloudflare.com](https://dash.cloudflare.com) → Workers & Pages → *Create* → *Hello World* →
   *Edit code*. Pega [`worker-apoyos.js`](worker-apoyos.js) y despliega. Después, en Settings → Variables, añade:
   - `REPO` = `MunizcMiguel/GanaderIA_Apoyos`
   - `ORIGEN` = `https://munizcmiguel.github.io`
   - el **secreto** `GITHUB_TOKEN`
4. **Conectar la app**: la dirección del Worker va en `ENVIO_APOYO_URL` de `src/apoyo.ts`.

## En las dos opciones

Mientras `ENVIO_APOYO_URL` esté vacía, la app solo descarga el PDF al firmante y le avisa de que la copia no se ha
enviado.

**Protección de datos**: se guardan nombre, tipo, ganadería o entidad, concejo y firma (sin DNI ni CEA). Antes de difundir la demo, el delegado de
protección de datos debe revisar dos cosas:
- quién figura como responsable (`RESPONSABLE_DATOS` en `src/apoyo.ts`);
- la cláusula del formulario.

Si la universidad tiene Google institucional, conviene usar esa cuenta en lugar de una personal.
