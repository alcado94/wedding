# A&A · Especificación de diseño de la invitación digital

Guía de referencia para reproducir y revisar **la web actual** de [loquepasaesquetequiero.com](https://loquepasaesquetequiero.com). Las medidas y los estilos provienen del código del repositorio. Para el objetivo, el alcance y las reglas de negocio, consulta [PRODUCT.md](PRODUCT.md).

## 1. Dirección visual

La web traslada al navegador la estética de la papelería de boda: monograma caligráfico, retratos a tinta, motivos dibujados a mano y acuarela. La composición alterna el fondo granate de la portada y del RSVP con piezas sobre papel, a ancho de pantalla. La jerarquía se construye con el contraste entre fondos, el espacio en blanco y el cambio de escala; las piezas visuales no llevan titulares visibles ni controles.

- **Identidad:** el monograma A&A es un dibujo vectorial, no una tipografía ni texto editable. En la portada aparece solo sobre granate; el marco doble se reserva para el formulario.
- **Composición:** una columna centrada, con ilustraciones a sangre en sus secciones y contenido funcional con márgenes laterales. El orden es cajetín metálico → monograma → tira de fotomatón → lámina → cajetín ilustrado → acuarela → RSVP.
- **Jerarquía de acciones:** se llega al RSVP desplazándose por la página. En el formulario, el botón de relleno marfil señala la acción principal; las acciones de añadir y eliminar tienen menos peso visual.
- **Tono:** español, cercano y directo. Las instrucciones aparecen donde hacen falta (obligatoriedad, ejemplo de menú, límite de acompañantes, confirmación y reintento).

## 2. Color y superficies

| Uso | Valor implementado |
| --- | --- |
| Fondo base, color del navegador y texto del botón principal | `#5c0016` |
| Fondo de portada y RSVP | Gradiente radial elíptico centrado en `50% 42%`: `#710d27` al `0%`, `#5c0016` al `55%` y `#420010` al `100%` |
| Marfil principal (`--ivory`) | `#fff4e8`: texto, monograma, radios y relleno del botón principal |
| Texto secundario (`--muted`) | `#dfc4c5`: ayudas, notas de obligatoriedad y subtítulo del RSVP |
| Marco exterior (`--border`) | `rgb(255 244 232 / 65%)` |
| Marco interior, tarjetas y separadores del resumen | `rgb(255 244 232 / 25%)` |
| Foco, mensajes de error y borde de texto inválido | `#ffe0ad` |
| Superficie y borde de campos de texto | Fondo `rgb(28 0 7 / 20%)`; borde `rgb(255 244 232 / 45%)` |
| Opciones de radio | Borde al `35%` de marfil; selección con borde marfil y fondo marfil al `10%` |
| Botón en hover / deshabilitado | Halo de `3 px` de marfil al `15%` / opacidad `0.5` |
| Fotomatón | Papel `#e4dcd1`; tinta `#861b20` |
| Lámina de boda y cajetín ilustrado | Papel `#f7f6f3`; tinta `#842e24`. La lámina añade brillos `#9baafc` y `#f9dea0` y destellos `#a9bbff` y `#f6dea4`. |
| Acuarela | Papel `#fdfaf7`; el color del dibujo viene del WebP original |

Al trasladar los marfiles translúcidos a Figma u otra herramienta, conserva el alfa y superpón cada color sobre su fondo real. La interfaz declara `color-scheme: dark`; el cajetín ilustrado y la acuarela declaran `light`. No hay selector de tema.

## 3. Tipografía

**Editorial:** Cormorant Garamond Medium (`500`), en un único [WOFF2 latino de Google Fonts](public/fonts/cormorant-garamond-latin-500.woff2) servido desde el propio sitio bajo la [SIL Open Font License](public/fonts/OFL-cormorant-garamond.txt). La tipografía de respaldo es `Georgia, 'Times New Roman', serif`. **Funcional:** `system-ui, sans-serif`, con interlineado de cuerpo `1.6`. Los `rem` se refieren al tamaño raíz del navegador; las equivalencias de esta tabla suponen una raíz de 16 px.

| Rol | Familia | Tamaño y tratamiento |
| --- | --- | --- |
| Chapa de bienvenida | Editorial | `clamp(.875rem, 13cqi, 1.625rem)` (14–26 px), relativo al ancho de la chapa, con líneas equilibradas |
| Título principal del RSVP (`h1`) | Editorial | `clamp(2.4rem, 1.5rem + 4vw, 4rem)` (38.4–64 px), interlineado `1.02`, líneas equilibradas |
| Confirmación (`h2`) | Editorial | `clamp(2rem, 1.5rem + 2vw, 2.75rem)` (32–44 px), interlineado `1.02`, líneas equilibradas |
| Leyendas de tarjeta y acompañantes | Editorial | `1.6rem` (25.6 px), interlineado `1.2` |
| Antetítulo del formulario | Funcional | `.75rem` (12 px), mayúsculas y espaciado `.14em` |
| Párrafos, botones y valores introducidos | Funcional | Tamaño del cuerpo; los botones y campos heredan la tipografía |
| Etiquetas y preguntas de opción | Funcional | `.95rem` (15.2 px), interlineado `1.6` |
| Notas de obligatoriedad / ayudas | Funcional | `.8rem` (12.8 px) / `.85rem` (13.6 px) |
| Errores / acción de eliminar | Funcional | `.875rem` (14 px); errores con interlineado `1.5`, eliminar subrayado con desplazamiento de `4 px` |
| Nombre en el resumen (`h3`) | Funcional | `1rem` (16 px); texto de detalle con interlineado `1.6` y saltos de línea conservados |

## 4. Composición, medidas y adaptación

| Zona | Medidas y comportamiento |
| --- | --- |
| Márgenes de página | Espacio arriba y abajo de al menos `24 px`, respetando los *safe-area insets*. Portada y RSVP tienen márgenes laterales de `24 px`, o `12 px` hasta `480 px`, también sujetos a la zona segura. |
| Cajetín | Escena de hasta `736 px` con altura ajustada al conjunto. La chapa queda centrada sobre la bandeja y mide el `75%` de su ancho. |
| Portada | Contenedor flex centrado en ambos ejes, altura mínima `calc(100svh - 48px)` y `24 px` de relleno inferior. Monograma con ancho `min(100%, 640px)`, altura natural y máximo `calc(100svh - 120px)`. |
| Fotomatón y lámina | La superficie de papel ocupa todo el ancho. Cada SVG se centra con ancho `min(100%, 736px)` y altura proporcional. La tira tiene márgenes ligeramente más estrechos que el original para aumentar el tamaño del dibujo. |
| Acuarela | Ancho del escenario `min(calc(100% - clamp(1rem, 6vw, 6rem)), 1586px)`. Relleno superior `clamp(2.5rem, 6vw, 5.75rem)`, inferior `clamp(2rem, 5vw, 4rem)` y margen vertical `clamp(1.75rem, 5vw, 4.5rem)`. Imagen completa, sin recorte. |
| RSVP | Sección centrada de hasta `760 px`, con `32 px` arriba y `64 px` abajo. Marco de `1 px`, radio `30 px` y relleno `clamp(24px, 6vw, 56px)`; marco interior a `7 px` del exterior y radio `24 px`. Cabecera centrada y separada del contenido por `28 px`. |
| Tarjetas del formulario | Borde de `1 px`, radio `16 px`, relleno `20 px`, margen vertical `24 px`; separación inferior de campos y grupos `24 px`, y separación de etiqueta a entrada `8 px`. |
| Ajustes a `≤ 480 px` | Marco RSVP con relleno `28 px 16 px`; las tarjetas conservan solo el borde superior, sin radios y con relleno vertical `16 px`. Las opciones de radio se apilan y los botones principal y secundario ocupan el ancho disponible. |

La página no cambia el orden de lectura por dispositivo. El ancho del RSVP y el ajuste de los textos largos evitan que los nombres o la referencia obliguen a hacer desplazamiento horizontal.

## 5. Patrones de interfaz y estados

| Patrón | Especificación |
| --- | --- |
| Entrada de texto y área de menú | Ancho completo, borde `1 px`, radio `8 px` y relleno `12 px`; el área de texto tiene mínimo `100 px` y permite redimensionar en vertical. Las etiquetas están fuera de la entrada, con nota explícita de obligatoriedad cuando corresponde. |
| Opción de radio | Control nativo de `18 × 18 px`, dentro de una etiqueta pulsable de altura mínima `46 px`, radio `8 px`, relleno `10 px 16 px` y separación `10 px`. Las opciones usan flex y admiten salto de línea antes del apilado móvil. |
| Botón principal y secundario | Altura mínima `48 px`, relleno `12 px 22 px`, borde marfil de `1 px` y radio `999 px`. Principal en marfil con texto granate; secundario transparente con texto marfil. |
| Acción de eliminar | Botón sin borde ni fondo, texto subrayado y altura mínima de `44 px`. |
| Foco y error | Contorno global de `2 px` con separación de `5 px` para `:focus-visible`. El error de campo aparece junto al control; el aviso general indica que hay que revisar los campos y el foco pasa al primero inválido. El resumen tiene foco programático sin contorno decorativo. |

**Estados para un prototipo o una entrega:**

1. **Inicial / declina:** solo nombre y asistencia; al declinar no aparecen campos adicionales. Si se vuelve a seleccionar asistencia, se recuperan los valores que estaban en los campos ocultos durante esa sesión.
2. **Asiste / con acompañantes:** aparecen menú, bus y pregunta de compañía. Al elegir que sí, aparece la primera tarjeta. **«+ Añadir acompañante»** añade y enfoca el nombre de la tarjeta nueva; al eliminar, el foco va a la tarjeta cercana o a la opción de ir sin compañía si era la última. El contador visible llega a 10 y deshabilita la acción de añadir.
3. **Inválido:** mensaje general y mensajes específicos junto a los controles; los campos comunican el estado con `aria-invalid`, además del tratamiento visual.
4. **Enviando:** se bloquean los controles y el botón muestra **«Enviando…»**. Si no se confirma el guardado, se muestra un error y el botón cambia a **«Reintentar envío»**; los demás controles siguen bloqueados.
5. **Confirmado:** **«¡Respuesta recibida!»** sustituye al formulario. Si se confirmó asistencia, muestra total y un bloque por persona, separados por una línea; si se declinó, ofrece un agradecimiento breve. En ambos casos se muestra la referencia.

El formulario usa `label`, `fieldset`, `legend` y descripciones ligadas a los campos. Una región `aria-live` anuncia cambios como añadir o eliminar acompañantes y recibir la confirmación. Sin JavaScript se conserva la página y se indica que hay que activarlo para responder.

## 6. Arte, animación y renderizado

Los tamaños de SVG indicados abajo son **unidades del `viewBox`**, no dimensiones obligatorias en pantalla. El arte base ya está completo en el HTML; los scripts añaden la entrada animada. Con movimiento reducido se ve la composición final de cada pieza sin esperar a la animación. El desplazamiento es libre durante toda la secuencia.

| Pieza | Construcción | Comportamiento |
| --- | --- | --- |
| Cajetín | Imagen original del metal optimizada a WebP. La tira impresa usa tres fotos en ventanas de `207 × 216`, papel marfil satinado y un corazón al pie. El labio proyecta una sombra fija sobre el papel; la tira proyecta su propia silueta sobre el metal y refleja una luz cálida de arriba a la izquierda. | Al verse al menos el `62%` de la bandeja y estar listas las imágenes, GSAP ejecuta una secuencia de unos `3.5 s`: el borde asoma, los rodillos avanzan por impulsos y la tira se balancea en profundidad con un vaivén que se amortigua. Al levantarse la punta, el reflejo recorre el papel y la sombra proyectada se abre y difumina. Con movimiento reducido o sin JS, la tira ya está en la bandeja. |
| Monograma | SVG `1080 × 1498`; caligrafía en curvas Bézier con tres trazos de grosor `10` (iniciales), `7` (travesaño) y `3` (remate), y sombra `0 12px 32px rgb(28 0 7 / 18%)`. | GSAP simula escritura con `stroke-dasharray` y `stroke-dashoffset`: retraso inicial de `0.3 s`, iniciales `3 s`, travesaño `.9 s` tras una pausa de `.12 s`, y remate `.35 s` más `.2 s` de relleno tras una pausa de `.1 s`. |
| Fotomatón | SVG con `viewBox` de `672 × 1194` centrado en el plano original, trazo exterior `3.65`, tres ventanas de borde irregular y corazón. Las ventanas son de `184 × 194`, `183 × 193` y `185 × 191` unidades de arriba abajo. Los retratos usan siluetas de tinta y trazos claros de textura. | GSAP dibuja el contorno en `1.05 s`; las ventanas se revelan de arriba abajo en `.55 s` cada una, escalonadas `.35 s`. El corazón aparece entre `1.55` y `1.95 s` desde el inicio. La entrada se activa una vez al cruzar el umbral del observador; si la pieza ya está cerca de la vista inicial (`top < 90%` del alto) se conserva completa. |
| Lámina | SVG `736 × 981`: 14 motivos en una sola composición, con remates redondos, tinta heredada y pequeños rellenos sólidos. Grano monocromo por `feTurbulence`, en patrón de `128 × 128` al `14%` de opacidad, sobre el papel con destellos y brillos radiales. | Un `IntersectionObserver` activa cada motivo de forma independiente y una sola vez. GSAP dibuja los trazos con `power1.inOut`, tiempos por longitud con tope de `.72 s` por trazo y escalonado de hasta `.085 s`; los rellenos aparecen al final. Los motivos ya en pantalla al entrar se mantienen completos. |
| Cajetín ilustrado | La chapa y la bandeja son SVG con contornos irregulares, sombreado a rayas y rellenos en tonos cálidos. Conserva la proporción de la bandeja metálica y la misma tira de tres fotos en blanco y negro. | Comparte la secuencia de impresión con el cajetín metálico y se activa de forma independiente al entrar en pantalla. |
| Acuarela | WebP de `1586 × 992 px` y Canvas 2D de la misma resolución superpuesto a la imagen. Se extrae una máscara de lápiz del contraste local del original y se combinan dos máscaras de progreso de `396 × 248`. | Cuando se ve al menos el `24%` del escenario después de cargar la imagen, un ciclo de `requestAnimationFrame` reproduce unos `2.5 s`: lápiz primero y veladuras solapadas después. Las máscaras cambian la opacidad sin mover ni recolorear píxeles. Al terminar (o al activar movimiento reducido), vuelve a mostrarse el `<img>` original. |

**Recursos editables:** los 14 motivos viven en [su carpeta de componentes](src/components/wedding-illustrations/) y se posicionan en un único plano SVG. El fotomatón usa tres retratos vectoriales; si se sustituyen, cada ventana admite una foto o `null`, mantiene el recorte centrado sin deformación (`xMidYMid slice`) y conserva el marco y el corazón. Se debe actualizar la descripción accesible al cambiar los retratos. La [acuarela original](public/acuarela-castillo.webp) se carga de forma diferida; la ubicación de las veladuras está vinculada a esa imagen y necesita revisarse si se cambia la composición. Los SVG tienen título y descripción accesible; el lienzo es decorativo para lectores de pantalla y la imagen tiene texto alternativo.

**Fotos de los cajetines:** los [WebP de impresión](public/fotomaton/) están en orden de arriba abajo: salida con confeti, abrazo con ramo y beso en el andén. Cada archivo se prepara a `414 × 432 px` con un recorte propio, sin los indicadores de las capturas, y las tres fotos se muestran en blanco y negro. Las rutas y la descripción accesible se editan en [la página principal](src/pages/index.astro).

**Chapa del cajetín:** [la textura WebP](public/fotomaton/chapa.webp) conserva el metal de la referencia `4.png`. El mensaje se muestra como texto HTML y se edita con `plaqueText` en [la página principal](src/pages/index.astro). Si cambias de idioma, ajusta también `plaqueLanguage`.

## 7. Herramientas, fuentes y renders de referencia

**Fuentes de diseño:** el repositorio contiene Astro para el HTML estático, CSS nativo para tipografía y composición, SVG para el arte vectorial, GSAP para los trazos animados y TypeScript/Canvas 2D para el comportamiento. No hay un archivo de Figma ni una biblioteca de componentes documentados en el repositorio: para calcar el diseño, usa el render del navegador y los SVG de los componentes como referencia.

| Qué revisar o editar | Fuente |
| --- | --- |
| Orden de secciones y márgenes | [Página principal](src/pages/index.astro) |
| Colores base, tipografías y foco | [Estilos globales](src/styles/global.css) |
| Marcos, controles y estados del RSVP | [Formulario](src/components/RsvpForm.astro), [campos compartidos](src/components/GuestFields.astro), [CSS de campos](src/styles/rsvp-fields.css) y [controlador](src/scripts/rsvp.ts) |
| Monograma y tira de fotomatón | [Portada](src/components/InvitationArtwork.astro), [tira](src/components/PhotoStripArtwork.astro) y [retratos](src/components/PhotoStripPortrait.astro) |
| Cajetines de fotomatón | [Escena](src/components/PhotoCollectionHero.astro), [bandeja ilustrada](src/components/PhotoTrayIllustration.astro), [tira compartida](src/components/PhotoStripPrint.astro) y [secuencia GSAP](src/scripts/photo-printer.ts) |
| Composición y animación de la lámina | [Lámina](src/components/WeddingIllustrations.astro) y [animación por motivo](src/scripts/wedding-illustrations.ts) |
| Render de la acuarela | [Escenario](src/components/WatercolorArtwork.astro) y [motor de revelado](src/scripts/watercolor.ts) |

### Cómo obtener renders comparables

1. Ejecuta `npm install` y `npm run dev`, siguiendo el [README](README.md), y abre `http://localhost:4321/`. Para revisar la compilación, usa `npm run build` y `npm run preview`.
2. En las herramientas del navegador usa vistas de **1280 × 800** y **320 × 700 CSS px**, las mismas que las [pruebas de navegador](playwright.config.ts). Captura la primera pantalla y una vista de página completa con movimiento reducido y la acuarela ya cargada. Prueba también `480 px` y `481 px` para revisar el salto de diseño móvil.
3. Para el *storyboard*, desactiva la emulación de movimiento reducido, recarga arriba y baja sección por sección. Captura el antes, el inicio del dibujo y el resultado final. Una captura de página completa no demuestra por sí sola el comportamiento al entrar en pantalla.
4. Para la entrega de interfaz, captura por separado formulario inicial, asistencia con compañía, errores, envío, reintento y confirmación. Usa el [recorrido RSVP de Playwright](tests/rsvp.spec.ts) como referencia para simular el servicio sin escribir en la hoja real. Revisa foco con teclado, ancho de controles en móvil y cortes de línea con nombres largos.

Para un control automatizado, los recorridos de [fotomatón](tests/photo-strip.spec.ts), [lámina](tests/wedding-illustrations.spec.ts), [acuarela](tests/watercolor.spec.ts) y [RSVP](tests/rsvp.spec.ts) comprueban composición, movimiento y estados en Chromium. No son pruebas de comparación de capturas de toda la página; para validar el aspecto final, contrasta los renders en el navegador.
