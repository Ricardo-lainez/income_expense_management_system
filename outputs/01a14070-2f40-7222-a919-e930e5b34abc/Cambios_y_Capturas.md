# Cambios y ubicación de las capturas

Se revisó el Word proporcionado por el equipo y se conservaron la portada ESPE, el escudo, los cuatro integrantes, la fecha y el formato de Times New Roman. Se corrigió un marco verde duplicado que salía de la página y se añadió el título del informe. Los originales de Downloads no se modificaron.

## Cambios de contenido ya aplicados

- Introducción y cuatro fases redactadas como actividades ejecutadas en el piloto local.
- PLAN: problema, causa, metas y diagnóstico antes del cambio.
- DO: cambio exacto en una copia del backend, ocho casos de regresión y protocolo JMeter realmente utilizado.
- CHECK: resultados completos, fórmula, tres repeticiones, 61,27 % de mejora del p95 con diez clientes y cero errores en 2.880 muestras.
- ACT: aceptación del piloto local, regla de desarrollo, prueba conservada y siguiente ciclo. No se declara publicado el cambio en Render.
- Tabla de seguimiento corregida para que sus filas y fases coincidan con el Excel curado. Se mantienen sus 17 acciones y 1,30 horas estimadas.

## Capturas colocadas en Word

| Imagen | Sección y página | Archivo PNG |
|---|---|---|
| Figura 1 | PLAN, página 4, después del diagnóstico | E01_operaciones_antes.png |
| Figura 2 | DO, página 5, después de la modificación | E02_cambio.png |
| Figura 3 | CHECK, página 10, junto a los resultados JMeter | E04_jmeter.png |
| Figura 4 | CHECK, página 10, después de la evaluación | E05_operaciones_despues.png |
| Figura 5 | ACT, página 11, después de la decisión | E03_pruebas.png |

La figura 6 del anexo, página 14, es el gráfico que ya tenía el documento. La guía de comandos está en la página 15. Las dos capturas E06_dashboard_antes.png y E06_dashboard_despues.png muestran los dashboards HTML reales de JMeter para la primera repetición de diez clientes; se adjuntan como evidencia adicional.

Las cinco capturas nuevas insertadas son vistas de los archivos de salida reales guardados. No simulan una consola nativa de PowerShell. Los logs y JTL completos acompañan las imágenes. Para pantallazos propios de consola, ejecutar las órdenes desde la raíz del repositorio, dejar visibles la orden y el resultado y usar Win + Shift + S.

## Dos observaciones sobre el Excel curado

El Excel del equipo se adjunta sin cambios. En I11 e I12 permanecen notas del ejemplo sobre gravedad y categorización de errores. Conviene sustituirlas por conclusiones del caso real:

- I11: Diez GET de categorías ejecutaron 130 updateOne y diez búsquedas, aunque las cuentas ya estaban inicializadas.
- I12: La causa fue la llamada incondicional a ensureDefaultCategoriesForUser desde el listado de categorías.

La unidad de duración es horas decimales. 1,30 horas equivale a 78 minutos, no a una hora y treinta minutos. Si se pretendía registrar una hora y treinta minutos, el total tendría que ser 1,50 horas. El informe respeta el total numérico actual y lo identifica como estimado.

## Reproducir el experimento

Abrir PowerShell en C:\Users\jcbla\Documents\GitHub\income_expense_management_system. La carpeta qa/pdca ya está preparada en el proyecto. Consultar qa/pdca/README.md o la página 15 del Word para los comandos en orden.

El ZIP reúne documentos y evidencia; no es una distribución completa de la aplicación. Para ejecutar los scripts se necesita el repositorio con las dependencias del backend, Java y JMeter. No incluye node_modules, MongoDB ni el binario de JMeter.
