# Revisión de FinanceApp y selección de un problema para PDCA

Fecha: 15 de octubre de 2026. Código revisado: rama `main`, commit `1382976`.

## Conclusión

FinanceApp sirve como proyecto previo para el trabajo de aseguramiento de la calidad. La opción recomendada, si el equipo quiere usar JMeter, es **reducir las operaciones innecesarias de MongoDB al consultar categorías**. Existe evidencia del comportamiento actual y una causa concreta en el código. La mejora y la comparación de tiempos todavía están por ejecutar.

El despliegue en Render y Vercel no impide este trabajo. Se puede medir la API de Render directamente. Para controlar las condiciones del experimento se recomienda ejecutar la misma versión del backend y una base de pruebas local, manteniendo Render/Vercel como contexto de despliegue. El resultado local demuestra una mejora del software bajo las condiciones descritas, no la capacidad del servicio desplegado.

## Alcance de la revisión

Se contrastaron README, arquitectura, estructura, guía de desarrollo, API, documentación de pruebas y evidencias existentes con el código. Se revisaron modelos, servicios, rutas, validadores y controladores del backend; páginas, servicios, hooks y cola offline de React; contenedores Electron/Capacitor; configuración y perfiles de QA; dependencias y estado de Git. También se leyó la plantilla Excel suministrada.

La aplicación implementa autenticación, ingresos, gastos, categorías, presupuestos, reportes, exportación, perfil, idiomas y creaciones offline. Web, Electron y Android reutilizan React y consumen una API Express/MongoDB. `agents.md` contiene información antigua sobre Android y módulos presuntamente pendientes.

## Verificaciones ejecutadas en esta revisión

| Comprobación | Resultado y alcance |
|---|---|
| Backend completo con cobertura | 438/438 casos, 16 archivos. Líneas: 82,59 %. Ramas: 74,05 %. Funciones: 80,55 %. Sentencias: 82,57 %. |
| Unitarias web | 28/28 casos. |
| Framework QA | 20/20 casos. |
| Pruebas Node de Electron/protocolo/configuración/evidencias | 14/14 casos. |
| Smoke Electron QA y ejecutable existente | 2/2, usando el servidor Vite de revisión y configuración temporal para reutilizarlo. No se reconstruyó el instalador. |
| Cypress | 78/78 casos en 10 especificaciones, incluidos 3 de accesibilidad. El comando completo terminó con código 1 al cerrar procesos: `spawn wmic.exe ENOENT`. |
| Build web | Aprobado, con salida temporal. Archivo JS principal: 1.468,27 kB sin comprimir; 457,06 kB gzip. |
| Android `assembleDebug` | Aprobado. Se compilaron los recursos web previamente sincronizados. No se realizó una nueva sincronización ni prueba funcional en dispositivo. |

Los Cypress revisados interceptan solicitudes y usan respuestas simuladas. Su aprobación verifica comportamientos de interfaz, pero no demuestra por sí sola la integración con Render, MongoDB o Vercel. No había dispositivo Android conectado en la revisión.

## Hallazgos relevantes

| Prioridad | Hallazgo | Evidencia y consecuencia |
|---|---|---|
| Alta | Cola offline compartida entre cuentas | Reproducción en navegador: una operación creada por A permanece después de cerrar sesión, se muestra a B y se envía con el token de B. `offlineQueueService.js` no guarda propietario; `useOfflineQueue.js` filtra por tipo, no por usuario. |
| Alta | Gastos y presupuestos aceptan categorías ajenas | Reproducción con rutas reales y MongoDB temporal: ambas creaciones devolvieron HTTP 201 y el nombre de una categoría de otra cuenta. También se aceptaron gastos con categoría inexistente o de tipo ingreso. Ingresos sí rechazó una categoría ajena con HTTP 400. |
| Media | Restricciones de sesión incompletas | Tras cambiar contraseña, el token previo siguió funcionando. Al desactivar al usuario en la base temporal, gastos respondió 200 y perfil 404. El middleware comprueba la firma del JWT, sin consultar actividad ni versión de sesión. |
| Media | Presupuestos duplicados mediante edición | Dos presupuestos quedaron con la misma cuenta, categoría, mes y año tras un PUT. No existe índice único para esa combinación. |
| Media | Integridad de categorías y presupuestos | Borrar una categoría sin movimientos, pero con presupuesto, dejó el presupuesto con `category: null`. También se pudo cambiar el tipo de una categoría con gastos asociados. |
| Media | Inicialización repetida al consultar categorías | Diez GET posteriores al calentamiento ejecutaron 13 `updateOne` y 1 `find` cada uno. Una categoría por defecto borrada reapareció en la siguiente consulta. |
| Media | Dependencias con alertas | `npm audit`: backend 17 paquetes afectados; web 17; installer 18; mobile 5. Estos totales incluyen dependencias de desarrollo y alertas heredadas. No equivalen a ese número de fallos explotables en la aplicación. Capacitor Android instalado: 6.2.1, incluido en un aviso crítico del fabricante. |
| Media | Reproducibilidad y automatización | Backend, web e installer tienen lockfiles locales ignorados; solo mobile versiona el suyo. No se encontró un flujo CI versionado en `.github/workflows`. README anuncia Node 18+, pero las dependencias instaladas de pruebas del backend requieren Node 20 o superior. |
| Baja | Separación de responsabilidades incompleta | Los reportes funcionan desde `reportController.js`, que contiene consultas y agregaciones. `reportService.js` conserva métodos vacíos. No significa que los reportes estén sin implementar. |

No se implementaron correcciones funcionales durante la revisión. Los escenarios de diagnóstico utilizaron datos sintéticos y bases temporales. Los cambios locales iniciales eran un APK y `presentacion/`, sin seguimiento en Git.

## Tema PDCA recomendado

**Título:** Optimización de la consulta de categorías en FinanceApp mediante la eliminación de operaciones redundantes en MongoDB.

**Problema comprobado:** `getUserCategories()` llama a `ensureDefaultCategoriesForUser()` antes de cada lectura. Esa función lanza 13 `updateOne` con `upsert` y `$setOnInsert`, uno por categoría base. Después se realiza el `find` solicitado. Cuando las categorías existen, estas actualizaciones normalmente no cambian documentos, pero siguen siendo operaciones enviadas a MongoDB.

Ubicaciones:

- `backend/src/services/categoryService.js:81`: inicialización de categorías.
- `backend/src/services/categoryService.js:116`: consulta que vuelve a inicializarlas.
- `backend/src/services/authService.js:60`: el registro ya inicializa categorías.
- `backend/src/services/userDataService.js:17`: el restablecimiento también las inicializa.

**Diagnóstico medido:** después de un calentamiento, 10 GET a `/api/categories?type=expense` devolvieron HTTP 200 y 8 categorías, con 13 actualizaciones y una búsqueda por petición: 140 operaciones en total. Se utilizó el callback de depuración de Mongoose y la ruta HTTP real, con una instancia temporal de MongoDB. Esto es un diagnóstico del trabajo de base de datos, no una prueba de carga JMeter ni una medición del rendimiento de Render.

### Métricas propuestas

| Métrica | Estado actual comprobado | Objetivo propuesto |
|---|---|---|
| `updateOne` por GET de una cuenta ya inicializada | 13 | 0 |
| Operaciones observadas por GET después del calentamiento | 14 | 1 búsqueda |
| p95 del tiempo HTTP | Pendiente de medir con JMeter | Buscar una reducción de al menos 20 %, evaluada con repeticiones comparables |
| Error funcional/HTTP | 0/10 en el diagnóstico | 0 % en las muestras del experimento |
| Contenido de la respuesta | 8 categorías de gasto en el caso usado | Mismo contenido y orden para una cuenta previamente inicializada |

Pasar de 14 operaciones a 1 supondría una reducción del 92,86 % de operaciones. Esa cifra es una meta de trabajo de base de datos y no predice el porcentaje de mejora de la latencia. Si los tiempos no mejoran lo suficiente, CHECK debe registrarlo y ACT debe decidir el ajuste o el siguiente ciclo.

### Desarrollo del ciclo

**PLAN.** Delimitar el endpoint, el entorno y las cuentas de prueba. Conservar el código anterior, registrar la línea base de operaciones y medir tiempos. Analizar la causa con cinco porqués. Fijar las metas antes de aplicar la corrección.

**DO.** Separar la consulta de categorías de su inicialización, aprovechando los flujos de registro y restablecimiento existentes. Resolver explícitamente la compatibilidad con cuentas antiguas antes de retirar la inicialización desde el GET. Mantener la autorización y el contrato de respuesta. Añadir pruebas focalizadas que demuestren que una lectura normal no escribe y que las categorías se crean cuando corresponde.

**CHECK.** Repetir el mismo plan JMeter sobre el código corregido, con las mismas cuentas, datos, equipo, base, concurrencia y calentamiento. Comparar mediana, p95, errores y operaciones de MongoDB. Verificar que registro, restablecimiento y listado siguen funcionando. Exportar las mediciones a Excel y generar una comparación antes/después.

**ACT.** Si las metas se cumplen, incorporar la regla «la consulta de categorías no inicializa datos», conservar las pruebas y actualizar la documentación. Si alguna meta falla, explicar el resultado y definir un ajuste o un nuevo ciclo. No basta con escribir «se recomienda mejorar» sin una decisión sustentada.

### Protocolo sugerido para JMeter

1. Ejecutar backend y MongoDB con datos de prueba locales. Usar una copia aislada o configuración temporal; no reutilizar datos personales.
2. Preparar cuentas inicializadas y sus JWT antes de la medición. No incluir registro ni cálculo bcrypt del login dentro del tiempo del GET.
3. Usar HTTP Request para `GET /api/categories?type=expense`, con `Authorization: Bearer <token>` y aserciones de estado y contenido JSON.
4. Probar escenarios pequeños de 1, 5 y 10 clientes virtuales, manteniendo las mismas cuentas y distribución de peticiones entre versiones. Documentar si representan sesiones de una misma cuenta o cuentas distintas.
5. Hacer calentamiento y tres repeticiones por escenario. Como configuración inicial del escenario de 10 clientes: 30 iteraciones por cliente y subida gradual de 5 segundos. Ajustar el tamaño si la línea base no resulta estable.
6. Diseñar el plan en la GUI y ejecutar las mediciones en modo CLI, con archivos JTL y reporte HTML. Medir las operaciones de MongoDB en una corrida de diagnóstico separada o con instrumentación idéntica en ambas versiones.
7. Si cliente, API y base están en la misma laptop, documentar sus recursos compartidos y mantener estable el resto de procesos. Las conclusiones serán relativas a ese entorno.

Si se prefiere medir Render, mantener el mismo plan y datos entre versiones y registrar las condiciones del servicio. Si la instancia es Free, separar el arranque tras inactividad de las muestras normales: Render documenta suspensión después de 15 minutos sin tráfico y reactivación que puede tardar alrededor de un minuto.

JMeter solicita recursos HTTP; una prueba de la API no mide el renderizado de React ni la experiencia visual del frontend Vercel. Para este problema basta medir el backend. No hace falta introducir herramientas de todas las categorías de la consigna.

## Alternativas para una entrega más sencilla

| Tema | Métrica clara | Herramienta principal | Valor para la tarea |
|---|---|---|---|
| Impedir categorías ajenas en gastos y presupuestos | Solicitudes inválidas rechazadas / casos inválidos probados | Postman y Supertest | Fallo real y antes/después muy determinista. |
| Impedir presupuestos duplicados al editar | Cantidad de presupuestos por cuenta/categoría/mes/año | Postman y Vitest | Alcance pequeño y resultado visible. |
| Aumentar pruebas del restablecimiento de datos | Cobertura del servicio y casos de aislamiento/restauración | Vitest | El servicio mostró 20 % de sentencias y 0/1 funciones cubiertas. Encaja con un ejemplo de la consigna. |
| Aislar la cola offline por cuenta | Operaciones de A visibles o sincronizables por B | Cypress/Playwright | Evidencia visual fuerte, con más trabajo de estado persistente. |

## Plantilla y evidencias de entrega

La hoja principal de la plantilla es un registro de acciones: identificación del proyecto, proceso, responsables, número de ciclo, fecha, duración, avance, estado y conclusiones. Incluye fórmulas y paneles automáticos. El ejemplo contiene nombres y estados de demostración que no representan el avance del equipo.

Para el tema recomendado, el informe PDF/Word deberá desarrollar las cuatro fases. La plantilla deberá registrar las acciones realmente realizadas, responsables y fechas reales. Evidencias mínimas: comportamiento/código anterior, plan JMeter, resultados anteriores, cambio aplicado, resultados posteriores con idénticas condiciones, comparación en Excel y pruebas de regresión. CHECK y ACT no deben figurar como completados hasta ejecutar y evaluar el cambio.

## Fuentes externas consultadas

- Apache JMeter, diseño de pruebas HTTP: https://jmeter.apache.org/usermanual/build-web-test-plan.html
- Apache JMeter, buenas prácticas y ejecución CLI: https://jmeter.apache.org/usermanual/best-practices.html
- Render, limitaciones de servicios gratuitos: https://render.com/docs/free
- Capacitor, aviso del fabricante y versiones corregidas: https://github.com/ionic-team/capacitor/security/advisories/GHSA-rvm3-566m-v7fv

Las recomendaciones de cambio y los objetivos de rendimiento son propuestas. Los únicos resultados del candidato PDCA obtenidos en esta revisión son los del diagnóstico anterior a la mejora.
