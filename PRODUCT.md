# A&A · Invitación digital de boda

**Dominio configurado:** [loquepasaesquetequiero.com](https://loquepasaesquetequiero.com) · **Idioma:** español

## Objetivo (Goal)

Dar la bienvenida a las personas invitadas con una invitación que refleje la identidad de A&A y permitirles confirmar o declinar su asistencia desde el mismo enlace, sin crear una cuenta. Para la pareja, el objetivo es reunir en un solo sitio los datos que necesita para planificar la asistencia, los menús y el bus.

La acción principal es **«Confirma tu asistencia»**. El formulario está al final de la página y se puede llegar a él desplazándose sin esperar a que terminen las animaciones. Una respuesta cuenta como registrada cuando el servicio confirma el guardado, no cuando se pulsa el botón de envío.

## Para quién (Who)

- **Persona invitada:** puede confirmar o declinar su asistencia y, si viene acompañada, registrar al grupo en una sola respuesta.
- **A&A y quienes organizan la boda:** consultan en una hoja privada quién asiste, qué necesidades de menú hay y cuántas personas necesitan bus.

## Contenido y experiencia (What)

La web es una sola página. Desde la portada se baja por las ilustraciones hasta el formulario.

| Sección | Qué muestra |
| --- | --- |
| Recogida de fotos | Una chapa de bienvenida y un cajetín metálico que imprime tres fotos en blanco y negro. |
| Portada | Monograma caligráfico de A&A en marfil sobre fondo granate. |
| Fotomatón | Tira con tres retratos ilustrados y un corazón al pie. El componente admite sustituir los retratos por fotos, pero la página actual usa los dibujos. |
| Ilustraciones | Lámina con 14 motivos de boda dibujados a tinta rojiza sobre papel. |
| Fotomatón ilustrado | Una versión a tinta del cajetín de bienvenida, con la misma tira de fotos y animación de impresión. |
| Acuarela | Castillo junto al mar, presentado como acuarela del parador. Los trazos y el color revelan la imagen original. |
| RSVP | Formulario, estado de envío y, tras el guardado, resumen de la respuesta con su referencia. |

El diseño toma como referencia la papelería de boda: trazo a mano, textura de papel y una paleta granate y marfil. Las piezas visuales se adaptan al ancho de pantalla y se muestran completas con movimiento reducido o sin JavaScript. El formulario está en español, se puede recorrer con teclado y usa etiquetas, mensajes de error junto a los campos y avisos para lectores de pantalla. El envío requiere JavaScript y conexión con el servicio de guardado.

## Información que se recoge (Info)

| Situación | Datos solicitados |
| --- | --- |
| No asiste | Nombre completo y confirmación de que no asistirá. |
| Asiste sin compañía | Nombre completo, confirmación de asistencia y si necesita bus. Puede indicar intolerancias, alergias o un menú especial. |
| Asiste con compañía | Los mismos datos de la persona principal y, por cada acompañante, nombre completo, necesidad de bus e indicaciones de menú opcionales. |

- El nombre completo admite hasta **120 caracteres**; el campo opcional de menú, hasta **1.000**.
- Si la persona indica que viene acompañada, se registra entre **1 y 10 acompañantes**: hasta **11 personas** en total. Puede añadir o eliminar acompañantes antes de enviar.
- La necesidad de bus se recoge **por persona** y es obligatoria para quienes asisten. Al declinar, los detalles de asistencia y acompañantes no se incluyen en el envío.

## Cómo funciona (How)

1. La persona abre el enlace, se desplaza hasta **«Confirma tu asistencia»** e indica si asistirá. El formulario muestra solo los campos que corresponden a su elección.
2. Al pulsar **«Enviar respuesta»**, se validan los campos, se bloquea el formulario y se envían los datos con una referencia única.
3. Google Apps Script valida y guarda la respuesta en la pestaña `Respuestas` de Google Sheets. Registra una fila por persona y agrupa las de un mismo envío por referencia.
4. Solo cuando el servicio confirma esa misma referencia se muestra **«¡Respuesta recibida!»**, con el resumen y la referencia. Para corregir una respuesta registrada hay que contactar con A&A: la web no permite editarla.
5. Si no se puede confirmar el guardado, **«Reintentar envío»** reutiliza la misma referencia y los mismos datos, de modo que no se añaden filas si el primer intento ya se guardó. El envío pendiente se conserva solo en memoria: si se recarga o se cierra la página, se pierde. Un nuevo formulario genera otra referencia y no identifica si esa persona ya había respondido.

La página se genera con **Astro** y se publica en **GitHub Pages**. Las ilustraciones usan SVG y animaciones con GSAP; la acuarela usa un lienzo para revelar el WebP original. La web y el receptor se despliegan por separado: GitHub Actions comprueba y publica la web, mientras que Apps Script se actualiza manualmente. El receptor admite envíos sin cuenta y no ofrece lectura ni edición públicas; la hoja sigue siendo privada.

## Alcance actual

- La web muestra una invitación visual y recoge el RSVP. No publica fecha, horarios, dirección, mapa ni detalles del servicio de bus. La acuarela es una ilustración, no una indicación de cómo llegar.
- Indicar que se necesita bus sirve para planificar plazas; no reserva un trayecto. Las notas de menú recogen necesidades, sin asignar un menú desde la web.
- La organización consulta las respuestas en Google Sheets; la web no incluye un panel de administración ni un sistema de cuentas.

## Datos de la boda para una futura actualización

Información de referencia para incorporar a la web cuando Alba y Alex lo indiquen.

### Boda y preboda

- **Boda de Alba y Alex:** sábado **11 de septiembre de 2027** en el Parador de Baiona. La ceremonia empieza a las **13:00**.
- **Preboda:** viernes **10 de septiembre de 2027** a las **18:00** en [Faro Pequeno](https://faropequeno.com/), en Cabo Silleiro (Baiona).

### Alojamiento y transporte

- **Alojamiento:** hay habitaciones disponibles en el Parador de Baiona. Para reservar, los invitados deben llamar al **+34 986 355 000** e indicar que la reserva es para la **boda de Alba y Alex**. El teléfono figura en la [ficha de Turismo de Galicia](https://www.turismo.gal/recurso/-/detalle/311/parador-de-baiona?langId=es_ES&tp=22&ctre=129).
- **Autobuses:** habrá servicio desde la **zona de Vigo hasta Baiona**. Quedan por concretar los horarios y puntos de recogida.

### Formulario de asistencia

- Pedir el **nombre completo** y si la persona **asistirá**.
- Si asiste, preguntar si **necesita plaza en el autobús**, si tiene **alergias, intolerancias o una dieta especial** y si **viene con acompañantes**.
- Por cada acompañante, solicitar el **nombre completo**, las **alergias, intolerancias o dieta especial** e indicar si es **menor de edad**.

### Peluquerías en Baiona

| Peluquería | Dirección | Teléfono |
| --- | --- | --- |
| [Estefanía](https://peluqueriaestefania.com/contacta/) | Rúa Carabela A Pinta, 5, Baiona | 986 355 033 |
| [Corto y Cambio](https://www.paxinasgalegas.es/corto-y-cambio-638656em.html) | Marqués de Quintanar, 27, Baiona | 986 126 092 |
| [Tutto Estilismo](https://www.paxinasgalegas.es/tutto-estilismo-232584em.html) | Porta do Sol, 30, Sabarís (Baiona) | 986 353 751 |

Recomendar a los invitados que reserven cita con antelación si quieren peinarse el día de la boda.

## Criterios de éxito

- Una persona invitada puede responder desde móvil o escritorio, también usando solo el teclado, sin esperar a que terminen las animaciones.
- Declinar requiere solo nombre y asistencia; al confirmar, la organización puede distinguir a cada persona del grupo y consultar su necesidad de bus y de menú.
- La web solo da por guardada una respuesta cuando recibe confirmación. Si la confirmación se pierde, reintentar el mismo envío no duplica filas.
- La invitación conserva su contenido visual con movimiento reducido, y el mensaje de confirmación muestra una referencia útil para localizar la respuesta.

Las pruebas unitarias y de navegador cubren las reglas del formulario y del receptor, los reintentos, el uso con teclado, la pantalla de 320 px y el comportamiento de las ilustraciones. Las pruebas automatizadas no escriben en la hoja real. La verificación de extremo a extremo en producción consiste en enviar una respuesta controlada desde la web publicada y comprobar sus filas en Sheets.

## Referencias del repositorio

- [Desarrollo, pruebas y despliegue de la web](README.md)
- [Instalación, actualización y contrato del receptor RSVP](apps-script/README.md)
- [Estructura y orden de la página](src/pages/index.astro) · [Reglas del formulario](src/lib/rsvp.ts)
