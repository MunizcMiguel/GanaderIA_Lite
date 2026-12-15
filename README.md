# GanaderIA Lite

Versión mínima de GanaderIA: **4 botones grandes** y el menor número de campos posible.
Es una app independiente; no toca nada de la app principal (carpeta superior).

## Cómo abrirla

Doble clic en **`Abrir GanaderIA Lite.bat`** (la primera vez instala lo necesario).
También: `npm install` y luego `npm run dev` dentro de esta carpeta (puerto 5180).

## Qué hace cada botón

| Botón | Dentro | Campos principales |
| --- | --- | --- |
| **Altas** | Nacimiento | Macho/Hembra · crotal libre · madre · raza · fecha (calendario) |
|  | Compra | **Compras en trámite**: las guías que el vendedor ya registró en origen aparecen solas; al tocar una guía o una vaca se abre la **ficha de la guía** (nº de guía, salida, procedencia, CEA de origen, código de movimiento y animales) con su botón **Aprobar**; se aprueban o rechazan **vaca a vaca**, por guía, las seleccionadas o todas, y al aprobar se hace el alta por compra con los datos de la guía (procedencia, CEA, código de movimiento, sexo y raza de cada animal). Debajo, **Registrar compra manualmente** (crotales de 12 cifras, mercado o ganadería con CEA, fecha, guía, sexo y raza) para lo que no aparezca. Trae 3 compras de ejemplo |
| **Bajas** | Matadero (Asturias / fuera) | Animal(es) · matadero · código de movimiento · transporte opcional · día de salida |
|  | Desaparición | Animal · fecha · concejo · lugar · ¿denuncia? |
|  | Sacrificio de urgencia | Animal · fecha · C.E.A. del matadero · motivo opcional |
| **Movimientos** | Venta a mercado / particular | Animal(es) · mercado o comprador · (código de movimiento a particular) · transporte · día de salida |
| **Cuaderno de explotación** | — | Todo lo anotado por fecha, con filtro Altas/Bajas/Movimientos y descarga para Excel |

En **Nacimiento**, el botón **Gemelos** permite meter dos terneros (cada uno con su crotal libre y su sexo) de la
misma madre.

### Menú (botón ☰ arriba a la derecha)

| Botón | Qué tiene |
| --- | --- |
| **Últimos movimientos** | Las 20 anotaciones más recientes |
| **Mi ganadería** | Animales activos, bajas y crotales libres. Al tocar una vaca: su ficha con los datos del censo de RemoWeb, madre, crías e historial |
| **Crotales** | **Pedir** (anotar pedidos a AZASA/Datamars), **Perdidos** (duplicados: pendiente → pedido → repuesto) y **Recibidos** (registrar un lote: primer crotal + cantidad → pasan a «sin asignar») Los crotales perdidos se anotan sin fecha de «cuándo se vio». «Pedir crotales online» y «Pedir duplicados online» avisan de que ahí irá la plataforma de pago |
| **Agendas** | Compradores, **mercados** (37: los 9 nacionales y ferias de vacuno), **mataderos** (182 oficiales) y transportes. Al tocar cualquiera se puede **editar, compartir (QR o WhatsApp) o quitar**, también los de las listas oficiales |
| **RemoWeb → Archivos** | Histórico de expedientes (uno por trámite, con su nº RW-año-código) agrupados por trámite y filtrables por estado. Un buscador general encuentra por crotal o sus 4 últimas cifras, nº de expediente, CEA, mercado, comprador, matadero o código de movimiento, y marca dónde coincide. Cada expediente lista sus documentos (comunicación, solicitud de guía, guía aprobada, salida, justificante de baja), descargables como resumen mientras no se descarguen los oficiales |
| **RemoWeb → Contacto** | Llamar al 012 / 985 279 100 (Atención Ciudadana del Principado) o a tu OCA, o escribir una consulta que se copia al formulario oficial de contacto |
| **Mi ganadería → GPS** | Ubicación de la ganadería, concejo e inicio de crotales (ya no hay «Ajustes» en el menú; «Apoyar» tiene su botón propio) |

Junto al logo, el botón **⚠** muestra con un círculo rojo cuántas cosas hay pendientes (trámites sin comunicar o
fuera de plazo, ventas en marcha, crotales perdidos sin duplicado, pocos crotales libres). Al tocarlo, la lista con lo
más urgente primero.

Los campos de **Desaparición** son los del trámite oficial de RemoWeb
*"Comunicación de animales desaparecidos"* (manual RemoWeb Asturias, apdo. 5.2.1.4.7):
crotal, fecha de desaparición, concejo (desplegable con los 78 concejos), lugar (texto libre),
presenta denuncia Sí/No y nº de denuncia solo si es Sí.

## Botones inferiores

### Micrófono (rojo): dictar
Se habla con normalidad y la app abre el formulario que toca **ya relleno**; solo hay que revisar y pulsar Guardar.

- «Ha parido la 4521 una ternera frisona, crotal 0892»
- «Vendo la 3901 y la 3902 mañana en Pola de Siero»
- «Llevo la 4521 al matadero de Noreña»
- «Desapareció la 7788 en el puerto de Somiedo, sin denuncia»
- «Sincroniza con RemoWeb»

Entiende el trámite, los crotales (también dictados cifra a cifra), la madre, el sexo, la raza, hoy/ayer/mañana,
mercado o particular, Asturias o fuera, el concejo, el lugar, la denuncia y, en ventas y matadero, el transportista de tu agenda y la matrícula («con Transportes Ramón, matrícula 1234 ABC»: vienen ya elegidos). La interpretación se hace en el propio
móvil (`src/voz.ts`). El reconocimiento de voz es el del navegador: funciona en Chrome, Edge y Safari; si no está
disponible, se puede escribir la frase.

### Sincronizar con RemoWeb
Se abre desde el menú ☰ (botón rojo al final). El micrófono de dictado flota abajo a la derecha de la pantalla de inicio.

RemoWeb no admite conexión directa de otras aplicaciones (se entra con Cl@ve o certificado), así que:

- **Enviar a RemoWeb**: genera un paquete con los trámites pendientes (formato `ganaderia-remoweb-v2`, el mismo de la
  app principal) para pegarlo en la extensión `extension-remoweb` y que rellene los formularios. También se puede
  descargar como archivo y abrir Agroficina Virtual.
- **Traer de RemoWeb**: se carga el Excel de *Consultas → Censo → Buscar → Exportar*. Con el censo cargado basta con
  las últimas cifras del crotal y la app avisa si un animal no figura en la explotación.

## Demo y apoyo al proyecto

Cada vez que se entra sale una ventana con el **reel de presentación** (`public/reel-demo.mp4`, ~100 s, con voz en off y el móvil a pantalla completa: RemoWeb hoy, nacimiento y baja dictados, guía, agenda, ternero de leche, cuaderno, entidad colaboradora, avisos y petición de apoyo; empieza solo y con sonido si el navegador lo permite; si no, el primer toque lo activa; los botones salen al tocar el vídeo): es una **DEMO** para enseñar a ganaderos, transportistas, mataderos, mercados y
Administración el alcance de la aplicación; si se financia a través de «IA en el Territorio» de la Cátedra Caja Rural,
un grupo de investigación de la Universidad de Oviedo la hará realidad, y para eso importa el apoyo de sus futuros
usuarios. Botones **Apoyar el proyecto** y **Ver la demo**. Dentro de la app, un botón flotante **«Apoyar»** (y la
opción del menú ☰) lleva siempre al formulario.

**Formulario de apoyo**: nombre, quién es (Ganadería por defecto, Administración,
Transportista, Matadero, Mercado u Otro), nombre de la ganadería o empresa/entidad y concejo (opcionales, sin DNI ni CEA); un texto corto de apoyo; casilla de
consentimiento con la cláusula de protección de datos; **Firmar** abre un recuadro para firmar con el dedo y, al aceptar,
se descarga un **PDF** con el texto, los datos, la firma y una referencia con fecha y hora UTC.

**Copia para el equipo**: se envía a un repositorio **privado** (`MunizcMiguel/GanaderIA_Apoyos`) a través de un Worker de
Cloudflare que guarda la clave; ver `servidor/LEEME.md`. Mientras `ENVIO_APOYO_URL` (en `src/apoyo.ts`) esté vacía, solo
se descarga el PDF y se avisa de que la copia no se ha enviado.

## Cuaderno de explotación (Asturias)

El 4.º botón del inicio. Portada con
seis apartados (el botón «Anotar abonado» está dentro de Abonados):

- **Mis parcelas**: nombre de uso diario, hectáreas, uso (prado, pasto o cultivo) y SIGPAC opcional.
- **Abonados** (registro de fertilización): dónde, qué (purín, estiércol, abono de saco), cuánto en cubas, toneladas
  o sacos, cómo y cuándo. La app calcula los **kg de nitrógeno por hectárea** y avisa del purín con abanico y de anotar
  con más de un mes de retraso.
- **Tratamientos** fitosanitarios: producto, nº de registro, dosis, motivo y carné de aplicador.
- **Mis productos**: catálogo de abonos de saco y fitosanitarios comprados, con lo que **queda** de cada uno
  («Quedan 8 de 20 sacos»). Se llenará solo al **sincronizar con Campoastur** (pronto); mientras, basta con **sacar una
  foto** al saco o a la etiqueta y decir cuánto se compró (los datos de la etiqueta son opcionales). Al anotar un abonado
  de saco o un tratamiento se **elige del catálogo** (nombre, riqueza, nº de registro y dosis se rellenan solos) y se
  **descuenta** lo gastado; si se edita o borra el uso, vuelve al catálogo.
- **Ganado**: el registro de altas, bajas y movimientos de siempre.
- **Plan de abonado**: si te toca, y un borrador por parcela con lo que llevas y cuántas cubas caben.
- **Sacar cuaderno**: Excel para la OCA o el técnico, imprimir o PDF, cómo pasarlo a SGA y los valores de cálculo
  (m³ por cuba, kg por saco, nitrógeno del purín y del estiércol).

Normativa: RD 1051/2022 de nutrición sostenible (registro de abonados desde el 1/1/2026 y plan de abonado desde el
1/9/2026, con excepciones para explotaciones pequeñas y de pastos) y RD 1054/2022 (cuaderno digital; en Asturias, por
SGA). Los umbrales y valores de nitrógeno son orientativos y hay que confirmarlos con la Consejería.
La app trae 4 parcelas, 6 abonados y 1 tratamiento de ejemplo.

Botones preparados para más adelante (por ahora solo explican lo que harán, marcados «Pronto»):
**Cargar mis parcelas de la PAC** (solo las del usuario, con su Cl@ve o certificado) y **Conectar con SGA o
Campoastur** (enviar el cuaderno a SGA y recibir los abonos comprados, solo los datos de su explotación).

## Tarjeta: compartir datos con QR o WhatsApp

Arriba, junto al nombre, el botón con forma de **tarjeta** tiene dos opciones:

- **Leer**: abre la cámara y lee el QR de otro ganadero, matadero, transportista… y lo guarda en la agenda
  (una ganadería va a compradores; un mercado, matadero o transportista, a su agenda). Si no hay cámara, se puede
  pegar el enlace.
- **Mostrar**: el QR con los datos de tu ganadería (nombre, CEA, teléfono, concejo y ubicación), y los botones
  **Enviar por WhatsApp**, compartir por otra app o copiar el enlace.

El QR lleva un **enlace** a la app con los datos dentro (`…#importar=…`): quien lo toque en WhatsApp, o lo lea con
la cámara normal del móvil, abre GanaderIA Lite y ve «Guardar en mi agenda». Los datos van en el propio enlace;
no pasan por ningún servidor. Cada elemento de la agenda también se puede compartir así.

## Mercados y compradores

La lista de mercados trae los **9 mercados nacionales** de ASEMGA, los **26 lugares de Asturias con ferias o subastas
de vacuno** del calendario oficial «Certámenes ganaderos 2026» de la Consejería de Medio Rural, y las ferias de
Ciudad Rodrigo y Cantavieja. Medina del Campo y Talavera llevan un aviso porque podrían no tener actividad.

**Elegir mercado** y **Ganadería que compra** funcionan igual que la ventana de mataderos: matriz de 3 columnas con
los más usados arriba y luego los más cercanos, buscador (nombre, localidad o CEA), **Mapa** y **+ Añadir**. Los
compradores salen de la agenda de compradores; la app trae 3 de ejemplo (Casa Pepín, Ganadería La Braña y SAT Valle
del Nalón, datos inventados). El CEA de un mercado se puede recordar para la próxima vez, y por voz se reconoce el
nombre del comprador («vendo la 3901 a Casa Pepín»). La agenda se revisa y se borra en ☰ → Agendas.

## Transportistas (agenda aparte)

En las ventas y el matadero, **Transporte (opcional)** → «Elegir transportista» abre la agenda de transportistas en
una **matriz de 3 columnas**: cada uno con un **logo de tipo de camión de ganado** (rígido, tráiler, 2 pisos, furgoneta,
todoterreno o tractor con remolque, cada uno de un color) y su nombre debajo. Al tocar uno salen **sus camiones**
(matrícula, descripción, bastidor) para elegir el que va a venir. Con **+ Añadir** se dan de alta transportistas
(nombre, SIRENTRA, teléfono, logo y primer camión) y, dentro de cada uno, **+ Añadir camión**. También se gestionan en
el menú ☰ → Agendas → Transportes. La app trae 6 transportistas de ejemplo (uno por tipo de camión, datos inventados), que también se añaden una vez
a quien ya tuviera la app, y pasa la agenda antigua al nuevo formato.

En la **venta a particular** y en el **matadero** se pide además el **código de movimiento**, que es obligatorio.
En la venta a mercado no se pide.

## Ventas en curso

En la ficha de una venta o baja a matadero de **varias vacas**, «Vacas de esta guía» permite **anular la guía de una sola vaca** (con confirmación) sin tocar las demás.

Bajo Mercado / Particular, cada venta en curso es **una fila**: vaca (o 2 vacas superpuestas si la guía lleva
varias) en el color de su estado, operación y destino, crotal o «N vacas», transportista si lo hay, estado del trámite y,
si toca, el botón del siguiente paso. Al tocar la fila se abre su ficha completa. Colores:
🔴 **Guía enviada a RemoWeb (en espera)** · 🟠 **Guía aprobada en RemoWeb (puede moverse el animal)** ·
🟢 **Animal ya salió de la ganadería** · verde oscuro **Baja tramitada en RemoWeb**.

El ganadero solo hace dos cosas: con la guía aprobada, **«Confirmar salida»** (el animal fue recogido por el
transporte), y con la baja tramitada, **«Archivar trámite»**, que la pasa a **Históricos**. Los otros dos pasos los da
RemoWeb / la Consejería, así que ahí la app solo muestra que se está esperando. **«Archivar todos los casos cerrados»**
archiva de una vez todas las ventas con la baja tramitada. La app trae 8 ventas de ejemplo, 2 en cada estado.

Las **bajas a matadero** siguen el mismo trámite (guía enviada → guía aprobada → animal ya salió → baja tramitada),
con sus vacas en curso bajo Asturias / Fuera de Asturias, «Confirmar salida», «Archivar trámite» y «Archivar todos los
casos cerrados». La vaca sigue en la ganadería hasta que se tramita la baja.

En la **pantalla de inicio**, «En curso» da la visión general: los 4 bloques de las **bajas a matadero** y los de las
**ventas**. Una guía con varias vacas a la vez se ve como **2 círculos superpuestos** con «N vacas»; al tocarla se
abre su estado y la lista de vacas. Hay 8 bajas a matadero de ejemplo, 2 en cada estado (también se añaden una vez a quien ya usaba la app).

## Mataderos

En **Bajas → Matadero**, «Elegir matadero» abre una ventana con los mataderos en una **matriz de 3 columnas**: arriba los
**más usados** y, después, los **más cercanos** a la ganadería (ubicación guardada con el botón GPS de Mi ganadería o con el botón de la
ventana). Cada uno se muestra con el **nombre de su ciudad** o con su **logo** si se le puso. Hay **buscador** por nombre
o ciudad, botón **Mapa** y **+ Añadir** (nombre, localidad, provincia, CEA, ubicación y logo), que se guarda en el móvil.
De base viene la **lista oficial de mataderos autorizados para vacuno en España** (182, de ellos 8 en Asturias),
sacada del buscador de establecimientos UE de la AESAN (sección I, categoría «Matadero - SH», especie B). Bajo cada uno
se ve su número sanitario (RGSEAA), que no es el CEA. Su posición en el mapa es la del municipio (OpenStreetMap), aproximada.

## Tipo de ganadería: leche, carne o mixta

Se elige en **Mi ganadería → GPS y datos** (junto al concejo y el inicio de los crotales). La primera vez que se entra en
«Mi ganadería» se pregunta una sola vez, con tres botones grandes; si no se ha elegido, la app funciona como **Mixta**.
La lógica está en `src/tipoGanaderia.ts` (funciones puras, con tests):

- **Propuesta de venta del ternero** tras registrar un nacimiento: en **leche** sale siempre; en **carne** no sale y queda
  el enlace «Tramitar la venta de este ternero» debajo del registro guardado; en **mixta** sale si la madre es de raza de
  leche (Frisona, Parda, Jersey…) o si el ternero es macho de raza de leche.
- **Ayudas de la PAC**: en **carne**, primero la vaca nodriza, las razas autóctonas, el ecorrégimen de pastoreo y los
  pastos comunales; en **leche** se añade la ayuda asociada al vacuno de leche, la nodriza y los comunales van al final como
  «No aplica» y no se suponen hectáreas de comunales (hay un enlace por si sube ganado); en **mixta** salen todas, primero
  las que cumple, luego las que hay que revisar y al final las que no aplican.
- **Ejemplos del dictado**: en leche, un ternero frisón y una venta en el mercado; en carne, una ternera asturiana y una
  baja a matadero.
- **Mensajes**: en leche, «Pastos y montes» baja al final (sin quitar ningún mensaje).

## Mi ganadería y crotales

La app lleva un **registro de todos los animales** (menú ☰ → Mi ganadería). Viene con **100 animales de
ejemplo** y **30 crotales sin asignar** (ES030041205401 … 5430) para probarla; se sustituyen cargando el censo de
RemoWeb en «Sincronizar».

- **Elegir una vaca** (venta, matadero, desaparición, sacrificio de urgencia, crotal perdido y madre de un nacimiento):
  siempre igual, con **«Buscar la vaca»**, que abre la vista de crotales de los animales activos (matriz de 3 columnas
  con su nombre) y un buscador por **las 4 últimas cifras o el nombre**. En la madre solo salen hembras.
- **Nacimiento:** en el hueco del crotal se propone el **siguiente crotal del cajón** (sin asignar), dibujado como un
  crotal amarillo con sus 4 últimas cifras; se pulsa **Validar** o **Buscar otro**, que abre todos los crotales sin
  asignar en una matriz de 3 columnas para elegir uno de un toque.
- **Madre:** el mismo hueco, con **Buscar la madre**: matriz de crotales de las hembras de la ganadería con su nombre
  debajo. En las dos ventanas hay un buscador por **las 4 últimas cifras o por el nombre** de la vaca.
- Al guardar, el registro se actualiza solo: el ternero entra y su crotal deja de estar libre; matadero y desaparición
  dan de baja; la venta da de baja cuando el Principado confirma la baja. Borrar un registro lo deshace.

## Para escribir menos

- **Crotal**: tras guardar el primer crotal completo (12 cifras), la app recuerda el inicio y
  después basta con las **4 últimas cifras**. Se puede cambiar en Mi ganadería → GPS.
- **Fecha**: botones *Hoy / Ayer* (o *Hoy / Mañana* en salidas).
- **Raza** y **concejo**: se recuerdan para la próxima vez.

## Reglas que comprueba

- Nacimiento y desaparición: aviso de los **7 días** para comunicarlo.
- Guías (venta y matadero): como mucho **8 días** de antelación con destino en Asturias y
  **5 días** fuera de Asturias (manual RemoWeb, solicitud de guía).

## Después de guardar

Cada registro queda en **"Por pasar a RemoWeb"** en la pantalla de inicio, con los días que quedan.
Desde ahí se pueden copiar los datos y marcarlo como *"Ya lo he pasado a RemoWeb"*.
Los datos se guardan solo en el navegador del dispositivo.

## Mensajes de la Administración (sobre de la cabecera)

El sobre verde junto a la tarjeta abre una bandeja con un **chat por temática** (Trámites y RemoWeb, Sanidad animal,
Ayudas y PAC, Pastos y montes, Daños por fauna, Tu concejo), para que los avisos no dependan de carteles en las farolas.
El contador rojo indica los mensajes sin leer. Arriba se agrupa **«Te piden hacer algo»**: trámites que faltan (un
nacimiento sin comunicar, una baja sin cerrar…), con un botón que lleva directamente a la pantalla del trámite, y
avisos con respuestas rápidas (confirmar la fecha del saneamiento, inscribirse para subir a puertos…). Los mensajes de
la demo son inventados (`src/mensajes.ts`) y se fechan respecto a hoy; lo leído y contestado se guarda en el móvil.

## PAC y ayudas

Menú ☰ → **PAC y ayudas** (también desde el mensaje del plazo en el chat «Ayudas y PAC» y desde una tarjeta en el
inicio que solo aparece desde 60 días antes de abrirse el plazo, el 1 de febrero, hasta que se cierra, el 30 de abril).
La app **prepara** la Solicitud Única con lo que ya sabe; la tramita **tu entidad colaboradora**, entidad colaboradora autorizada. Todo es **orientativo**
y sin importes (`src/pac.ts`):

- **Mi solicitud**: estado (sin empezar, preparada, presentada, cobrada) y días de plazo.
- **Canal con los técnicos PAC de tu entidad colaboradora**: sus mensajes (de ejemplo), la cita que proponen (confirmar o pedir otra fecha), mensajes escritos por el ganadero y documentos adjuntos.
- **Lo que la app ya sabe**: animales, UGM, posibles vacas nodrizas (hembras de carne de 2 años o más; con parto
  registrado en los últimos 20 meses), parcelas del cuaderno + pastos comunales asignados y carga ganadera.
- **Ayudas que podrías pedir**: básica, ecorrégimen de pastoreo, vaca nodriza, razas autóctonas, agroambientales y
  jóvenes, cada una con «Cumples», «Revisa» o «No aplica».
- **Avisos de monitorización** por satélite con botón para hacer la foto (guarda fecha, hora y posición GPS).
- **Documentación para tu entidad colaboradora**: cada documento con «Adjuntar» (foto o PDF) y su fecha de envío; el
  resumen de GanaderIA en PDF se envía con un botón o se descarga. En la demo los archivos no salen del móvil.
- **Calendario** de la campaña.
- La tarjeta del inicio tiene una **papelera**: avisa de que se quita y de cómo recuperarla (menú ☰ → Mi entidad colaboradora → PAC →
  «Mostrar el aviso de la PAC en el inicio»).


## Mi entidad colaboradora

Menú ☰ → **Mi entidad colaboradora**, con tres pestañas:

- **💬 Técnicos**: chat con los técnicos de la entidad colaboradora autorizada (banco, cooperativa u organización agraria): mensajes, cita y documentos.
- **€ PAC**: la preparación de la Solicitud Única.
- **📋 Trámites**: fichas de otros trámites con los que suelen ayudar (cesión de derechos, alegaciones SIGPAC, subsanaciones, desarrollo rural, LEADER, ayudas extraordinarias, gasóleo agrícola, seguros, domiciliaciones). Cada una dice qué suele hacer falta y tiene «Pedir ayuda a un técnico», que abre el chat con el trámite indicado. Al final, lo que **no** lleva la entidad (movimientos de ganado, saneamiento).

No nombra ninguna entidad concreta; en una versión real podría vincularse por defecto a las entidades que presten el servicio. En la demo nada sale del móvil.
