# A&A · Diseño de la invitación digital

Guía de referencia de [loquepasaesquetequiero.com](https://loquepasaesquetequiero.com). Para fechas, contenido y reglas del RSVP, consulta [PRODUCT.md](PRODUCT.md).

## 1. Dirección visual

La web traslada al navegador la papelería de boda: monograma caligráfico, retratos a tinta, acuarela y papel texturizado. La portada y el RSVP en granate enmarcan el programa y la guía sobre marfil. El hilo conductor es **«Lo que pasa es que te quiero»**.

| Sección | Composición |
| --- | --- |
| Portada | Nombres, fecha, lugar y CTA junto al cajetín del fotomatón. El arco con doble filete y luz cálida da profundidad sin interferir con la impresión de la tira. En móvil el texto va encima. |
| La invitación | Carta breve con monograma dibujado, firma y postal ligeramente girada con retratos a tinta. |
| La celebración | Preboda en una tarjeta con aspecto de entrada y copas a tinta. La boda ocupa una tarjeta más amplia: anillos, nombre del Parador, hora y acuarela completa. |
| Guía de invitados | Dos fichas para alojamiento y bus, con ilustraciones a tinta; las peluquerías se despliegan en un acordeón nativo. |
| RSVP | Cabecera en marfil sobre granate y tarjeta de respuesta con tinta granate, doble filete y controles de alto contraste. |

La acción principal, **«Confirma tu asistencia»**, está en la primera pantalla y enlaza al formulario al final de la página. Los enlaces de navegación, acciones y contenido no esperan a las animaciones.

## 2. Paleta y tipografía

- **Granate:** `#5c0016` como tinta principal y color del navegador; fondos oscuros con matices cálidos en la portada y en el RSVP.
- **Marfil:** `#fff4e8` para texto sobre granate y CTA de portada; papel `#fcf4e9` y tarjeta del formulario `#fff7ec`.
- **Rosa:** `#efb6ad` para detalles sobre granate; `#f3e2dd` para el billete de la preboda y las opciones seleccionadas del formulario.
- **Texto secundario:** `#64474a` sobre claro y `#dfc4c5` sobre granate. **Filetes sobre papel:** `#d7bcb4`.
- **Editorial:** Cormorant Garamond Medium (`500`), [servida localmente](public/fonts/cormorant-garamond-latin-500.woff2) bajo [licencia OFL](public/fonts/OFL-cormorant-garamond.txt). Titulares con escala fluida y antetítulos en mayúsculas para numerar los capítulos. **Funcional:** `system-ui`, interlineado `1.6`.
- **Textura:** grano SVG decorativo de baja opacidad. Las secciones en papel y la tarjeta del formulario declaran `color-scheme: light` para los controles nativos.

## 3. Ilustraciones y movimiento

| Pieza | Comportamiento |
| --- | --- |
| Cajetín y tira impresa | GSAP conserva el avance por impulsos, la sombra proyectada y el balanceo del papel. Se activa cuando la bandeja entra en vista y las imágenes están listas. La tira en blanco y negro y el mensaje de la chapa se editan en `src/pages/index.astro`. |
| Monograma | Curvas Bézier enmarcadas con un `viewBox` ceñido. Los trazos se escriben cuando entra en vista; si ya está visible al abrir la página, aparece completo. |
| Tira de retratos | Se dibuja el contorno, aparecen los tres retratos de arriba abajo y, al final, el corazón. El SVG mantiene su proporción dentro de la postal. |
| Dibujos a tinta | Se seleccionan de los motivos originales: copas para la preboda, anillos para la boda, mesa para alojamiento y coche para transporte. Los trazos de cada motivo se activan al entrar en pantalla. El resto de los dibujos se conserva en `src/components/wedding-illustrations/`. |
| Acuarela | Lienzo superpuesto al WebP original (`1586 × 992`) dentro de la tarjeta del Parador. El revelado muestra primero el lápiz y después las veladuras. Al terminar se muestra el WebP completo, sin recorte. |

El arte base permanece en el HTML y se muestra completo con movimiento reducido o sin JavaScript. No se animan ni se ocultan titulares, enlaces o instrucciones.

## 4. Formulario y adaptación

La cuadrícula de escritorio coloca la presentación junto a la tarjeta; en móvil la presentación precede a la tarjeta en una columna. Los radios siguen siendo nativos dentro de etiquetas pulsables. El texto y el foco son granate sobre papel; los errores aparecen junto a sus controles y no se comunican solo por color. Los acompañantes tienen fichas propias, contador, eliminación y foco gestionado. El botón principal y el de añadir ocupan el ancho disponible en pantallas estrechas.

El estado inicial y la negativa solo muestran nombre y asistencia. Al confirmar aparecen menú, bus y acompañantes según corresponda. Enviando y reintentando se mantienen el bloqueo y las indicaciones del formulario. Cuando llega la confirmación del servicio, la misma tarjeta muestra el resumen y la referencia. Sin JavaScript se muestra un aviso y el envío permanece desactivado.

## 5. Fuentes y comprobación

| Qué revisar o editar | Fuente |
| --- | --- |
| Orden y contenido | [Página principal](src/pages/index.astro) |
| Paleta, tipografía y composición | [Estilos globales](src/styles/global.css), [invitación](src/styles/invitation.css) |
| Formulario y estados | [Formulario](src/components/RsvpForm.astro), [campos compartidos](src/components/GuestFields.astro), [CSS de campos](src/styles/rsvp-fields.css), [controlador](src/scripts/rsvp.ts) |
| Fotomatón, postal y caligrafía | [Cajetín](src/components/PhotoCollectionHero.astro), [impresión](src/scripts/photo-printer.ts), [tira](src/components/PhotoStripArtwork.astro), [monograma](src/components/InvitationArtwork.astro) |
| Tinta y acuarela | [Motivos](src/components/WeddingMotif.astro), [animación de trazos](src/scripts/wedding-illustrations.ts), [acuarela](src/components/WatercolorArtwork.astro), [motor de revelado](src/scripts/watercolor.ts) |

Revisa la portada y el recorrido completo en `1280 × 800` y `320 × 700`, las vistas de [Playwright](playwright.config.ts). Captura cada pieza ya visible con movimiento reducido para comparar composición, y recorre las secciones con animación para verificar la entrada. Para el RSVP, prueba navegación por teclado, errores, compañía, reintento y confirmación. Usa `npm run test:e2e` para simular el servicio sin escribir en la hoja real.
