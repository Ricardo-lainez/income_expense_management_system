# Validación de la presentación de FinanceApp

- Archivo validado: `presentacion/FinanceApp_Pruebas_Software.pptx`
- Generador: `presentacion/generar_presentacion.mjs` (Node + pptxgenjs)
- Fecha de control: 14 de julio de 2026
- Formato: PowerPoint 16:9 (13.333 × 7.5 in), totalmente editable.

## Entregables producidos

| Entregable | Ruta |
|---|---|
| Presentación PPTX | `presentacion/FinanceApp_Pruebas_Software.pptx` |
| Código fuente | `presentacion/generar_presentacion.mjs` |
| Previews por diapositiva (23 PNG) | `presentacion/previews/01-portada.png … 23-respaldo-fuentes.png` |
| Montaje general | `presentacion/vista_general.png` |
| Este informe | `presentacion/VALIDACION_PRESENTACION.md` |

No se crearon videos. No se modificó el código de la aplicación ni se sobrescribieron
las evidencias fuente (las capturas se leyeron y se ajustaron por proporción, nunca
se editaron los archivos originales). No se realizó commit ni push.

## Estructura verificada

- **20 diapositivas principales** (1–20) + **3 de respaldo** (21–23) = **23 en total**.
- Comprobado programáticamente sobre el `.pptx`: 23 `slideN.xml`, 0 XML inválidos.
- Contenido editable confirmado: 684 formas nativas (`p:sp`) y 418 ejecuciones de
  texto (`a:t`); ninguna diapositiva es una imagen plana.
- 14 imágenes embebidas; ningún marcador de imagen vacío.

### Mapa de diapositivas

| # | Tipo | Título / contenido | Captura principal |
|---:|---|---|---|
| 1 | Principal | Portada: ESPE · Pruebas de Software · integrantes | — |
| 2 | Principal | «Demostraremos una sola fuente de datos en tres clientes» | — |
| 3 | Principal | «El mismo control financiero debe mantenerse en cualquier dispositivo» | — |
| 4 | Principal | «React se reutiliza; la API y MongoDB concentran el estado» (diagrama) | — |
| 5 | Principal | «La integración se demuestra escribiendo y leyendo…» | `capturas-presentacion/10-integracion-real-web-android-electron.png` |
| 6 | Principal | «El framework propio coordina herramientas existentes…» | — |
| 7 | Principal | «Cada riesgo se verifica en la capa adecuada» | — |
| 8 | Principal | «Los resultados son trazables y separan lo automático de lo manual» | `capturas-presentacion/08-resultados-pruebas.png` |
| 9 | Principal | «La evaluación inicial dejó diez observaciones por corregir» (20/10/10/50%) | — |
| 10 | Corrección 1/9 · CP-05 | Nombre solo con símbolos rechazado | `capturas-rubrica/01-nombre-solo-simbolos-rechazado.png` |
| 11 | Corrección 2/9 · CP-09 | Edición de ingreso con datos precargados | `capturas-rubrica/02-edicion-ingreso-datos-precargados.png` |
| 12 | Corrección 3/9 · CP-10 | Fecha sin desfase | `capturas-rubrica/03-fecha-ingreso-sin-desfase.png` |
| 13 | Corrección 4/9 · CP-12 | Filtros de categoría y mes aplicados | `capturas-rubrica/04-filtros-categoria-y-mes-aplicados.png` |
| 14 | Corrección 5/9 · CP-13 | Marzo presente en resultados | `capturas-rubrica/05-marzo-presente-en-resultados.png` |
| 15 | Corrección 6/9 · CP-14 | Un solo selector de categoría | `capturas-rubrica/06-selector-categoria-unico.png` |
| 16 | Corrección 7/9 · CP-16 | Montos altos representados | `capturas-rubrica/07-montos-altos-representados.png` |
| 17 | Corrección 8/9 · CP-17 | Montos altos sin desbordamiento | `capturas-rubrica/08-montos-altos-sin-desbordamiento.png` |
| 18 | Corrección 9/9 · CP-20 | Icono de categoría seleccionado | `capturas-rubrica/10-icono-categoria-seleccionado.png` |
| 19 | Principal | «El sistema comunica el fallo y recupera los datos sin bloquearse» (9/10 = 90%) | `04-error-comunicacion.png` + `05-comunicacion-recuperada.png` |
| 20 | Principal | «FinanceApp demuestra consistencia, correcciones verificadas y límites honestos» | — |
| 21 | Respaldo | Matriz completa de las diez observaciones (9 corregidas + CP-18 pendiente) | — |
| 22 | Respaldo | Comandos y herramientas de prueba por módulo | — |
| 23 | Respaldo | Fuentes documentales y rutas de evidencias | — |

## Controles visuales ejecutados

1. **Renderizado a PNG de las 23 diapositivas** con LibreOffice (PPTX → PDF → PNG a 130 dpi).
2. **Inspección individual a tamaño completo** de portada, arquitectura (4), integración (5),
   resultados (8), punto de partida (9), las nueve correcciones (10–18), robustez (19),
   conclusiones (20) y las tres de respaldo (21–23).
3. **Vista general (montaje 4×6)** revisada para comprobar ritmo, coherencia y variedad;
   las diapositivas 10–18 comparten familia visual pero varían encuadre, recorte y llamada.
4. **Corrección de llamadas visuales:** en una primera versión los recuadros de las
   correcciones cubrían zonas incorrectas. Se recalcularon las coordenadas de cada
   captura (mediante una malla de referencia sobre los originales) para que el recuadro
   rodee exactamente el elemento demostrado y la etiqueta caiga en una zona vacía, sin
   tapar información relevante.
5. **Proporción de capturas:** todas se insertan con ajuste «contain» (sin deformar);
   las dimensiones se leen del propio PNG. No se recortó ni se sobrescribió ningún original.
6. **Recuento estructural:** 20 principales + 3 de respaldo confirmado.
7. **Rutas de imagen:** el generador aborta si falta cualquier captura; las 14 imágenes
   quedaron embebidas y ninguna aparece como marcador vacío.
8. **Integridad del PPTX:** el archivo descomprime correctamente, sus XML son válidos y
   los textos y formas permanecen como objetos nativos editables (no imágenes aplanadas).

## Cumplimiento de restricciones de contenido

- Cifras conservadas exactamente como se autorizó: 28/28 web unitario, 78/78 Cypress
  (Gastos 16/16), 14 Node + 2 smoke Electron, 436/436 backend (no 438/438), 20/20
  framework QA, correcciones 9/10 = 90%.
- CP-18 «Actividad reciente» aparece **solo** como pendiente en el resumen (19) y en la
  matriz de respaldo (21); no tiene diapositiva de corrección ni captura inventada.
- No se afirma prueba de carga, estrés ni rendimiento; no se menciona Appium; Android se
  presenta como integración/funcionamiento verificado manualmente en Pixel 8 Pro, no como
  prueba instrumentada automática.
- Los revisores del informe (Andrade, Santi, Tufiño) **no** figuran como integrantes; la
  portada lista solo a Julio Blacio, Ricardo Lainez y Ariel Llumiquinga.
- No se muestran contraseñas, tokens, URI de MongoDB ni archivos `.env`.
- Sin notas del expositor, tiempos ni instrucciones de producción dentro de las diapositivas.

## Limitaciones reales encontradas

- **Renderizado con LibreOffice:** los PNG de control se generaron con LibreOffice, cuyo
  motor tipográfico puede diferir levemente de PowerPoint en interletraje. La composición,
  márgenes y contraste se verificaron sobre ese render; al abrir en PowerPoint el texto
  podría reajustarse mínimamente. No se detectó texto cortado ni desbordes en la revisión.
- **Fuente:** se usó Calibri (y Consolas para rutas/comandos), fuentes estándar de Office.
  En equipos sin ellas, PowerPoint sustituirá la tipografía y podría variar el ancho de línea.
- **Etiquetas de llamada en las correcciones 7 y 8:** la etiqueta se ubica junto a las
  tarjetas de montos altos; roza el borde inferior de la tarjeta pero no oculta las cifras.
- El generador requiere `node_modules/` (pptxgenjs) presente en `presentacion/` para
  reejecutarse; se conserva junto al código fuente.
