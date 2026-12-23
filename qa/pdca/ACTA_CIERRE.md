# Cierre del ciclo PDCA de categorías

Fecha: 15/10/2026. Responsable: Ricardo Lainez. Commit de referencia: 1382976b11fb8c00f0d042442297ac7b64e7fd00.

## Decisión

Se acepta el resultado del piloto local: las consultas de categorías pasan de 14 operaciones MongoDB a una, sin escrituras. El p95 del escenario principal de diez clientes, expresado como mediana de tres corridas por versión, pasó de 67,00 a 25,95 ms. La reducción medida fue 61,27 %, superior a la meta del 20 %. Con un cliente el p95 no mejoró; no se generaliza la mejora a toda carga.

El experimento conservó 18 corridas JMeter y 2.880 muestras con cero errores HTTP o de aserción. El escenario principal incluye 900 muestras por versión. Las ocho pruebas funcionales del piloto aprobaron después del cambio; antes aprobaron cinco y fallaron tres. No se declara aprobada la suite completa del backend para esta modificación: el control de este piloto corresponde a esos ocho casos específicos.

## Regla documentada

La consulta de categorías debe realizar lectura y validación. La creación de categorías predeterminadas corresponde a registro, restablecimiento y preparación explícita de cuentas antiguas. La prueba C02 debe fallar si se reintroducen escrituras en el listado de una cuenta inicializada.

Se conservan `prepare.mjs`, `verify.test.mjs`, `categorias.jmx`, `profile.mjs`, los ejecutores y los resultados. La orden de regresión es `node --test qa/pdca/verify.test.mjs`, desde la raíz, después de preparar y aplicar el candidato del piloto.

## Alcance y continuidad

La aceptación corresponde a la copia del backend situada en `tmp/pdca-pilot/despues/backend`. El backend principal y Render no se modificaron. Antes de integrar el cambio se deben preparar las cuentas antiguas, revisar que una categoría eliminada ya no reaparezca, incorporar los casos al CI del proyecto, ejecutar su suite y validar el despliegue.

El siguiente ciclo tratará la adopción en el entorno desplegado, incluyendo la migración y la separación de los tiempos de arranque del alojamiento respecto de las consultas normales. La reversión del candidato local consiste en restaurar la llamada que permanece en la copia `antes`.

## Evidencias

Las fuentes se conservan en `outputs/01a14070-2f40-7222-a919-e930e5b34abc/evidencias`: JTL, logs completos, conteos JSON, métricas CSV, dashboards y capturas de los registros. El Word del equipo contiene cinco capturas nuevas para documentar antes, cambio, medición y cierre. La hoja curada por los integrantes registra el 100 % de las 17 actividades del ciclo local y 1,30 horas estimadas, equivalentes a 78 minutos. Esas duraciones no acreditan horas reales ejecutadas.
