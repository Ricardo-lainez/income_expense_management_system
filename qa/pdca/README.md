# Ciclo PDCA de la consulta de categorías

Piloto local reproducible. No consulta Render, Vercel ni una base de datos real. Usa el código existente de las rutas, autenticación y servicios, con MongoDB temporal y diez cuentas sintéticas.

## Dónde ejecutar

En **PowerShell o la terminal integrada de VS Code**, desde la raíz del repositorio:

```powershell
Set-Location 'C:\Users\jcbla\Documents\GitHub\income_expense_management_system'
```

Requiere las dependencias ya instaladas en `backend/node_modules`, Java y Apache JMeter 5.6.3. Si faltan dependencias: `npm ci --prefix backend`. MongoMemoryServer utiliza el binario local almacenado en caché; si no existe lo descarga. No se necesita MongoDB Atlas ni archivos `.env`.

## Comandos del ciclo

Ejecutar en el orden indicado. `init` reemplaza solamente las copias de código del piloto; conservar primero los resultados anteriores si se desea repetir el ciclo.

```powershell
node qa/pdca/prepare.mjs init
node qa/pdca/profile.mjs antes
node --test qa/pdca/verify.test.mjs
```

En la última orden se esperan **3 fallos y 5 casos aprobados**, porque la copia `despues` aún contiene la versión anterior. Es la evidencia del problema antes de corregirlo.

```powershell
node qa/pdca/prepare.mjs apply
node --test qa/pdca/verify.test.mjs
node qa/pdca/profile.mjs despues
```

Ahora se esperan **8 casos aprobados**, cero fallos, y 10 operaciones para 10 consultas. El parche se aplica solamente a `tmp/pdca-pilot/despues/backend/src/services/categoryService.js`.

Para ejecutar JMeter con ambas versiones:

```powershell
$env:PDCA_JAVA='C:\Program Files\Eclipse Adoptium\jdk-17.0.17.10-hotspot\bin\java.exe'
$env:PDCA_JMETER_JAR='C:\Users\jcbla\Documents\GitHub\income_expense_management_system\tmp\pdca-tools\apache-jmeter-5.6.3\bin\ApacheJMeter.jar'
node qa/pdca/run-jmeter.mjs
node qa/pdca/summarize.mjs
```

El ejecutor inicia y cierra la API local en `127.0.0.1:5055`, prepara las cuentas y JWT de prueba, realiza 30 segundos de calentamiento HTTP por escenario y ejecuta tres repeticiones con 1, 5 y 10 clientes. No usar el puerto 5055 para otro proceso durante la prueba. Los tokens del piloto solo sirven para la base temporal de esa ejecución.

La ejecución de JMeter tarda varios minutos. Se conservan los comandos Java exactos en `*_comando.log`. Los JTL existentes impiden repetir accidentalmente una medición con el mismo nombre: mover la carpeta `evidencias` a otra ubicación antes de repetir. Los resultados nuevos no tienen por qué coincidir exactamente con los del informe; la carga de la máquina influye en los tiempos.

## Dónde insertar las evidencias en Word

| Sección | Evidencia | Qué demuestra |
|---|---|---|
| PLAN, después del diagnóstico | Salida de `profile.mjs antes` | 13 updateOne y 1 find por consulta, 140 operaciones en diez GET |
| DO, después del cambio | Diferencia del servicio y pruebas antes/después | Retirada de la llamada redundante y transición de 5/8 a 8/8 casos |
| CHECK, después de la tabla de resultados | Resumen de JMeter y `profile.mjs despues` | Tiempos medidos, cero errores y una sola lectura por GET |
| ACT, después de la decisión | Pruebas aprobadas y registro de estandarización | Cierre local y control de regresión conservado |

El Word ya contiene capturas legibles de los registros reales y de los resultados. Para capturas propias, ejecutar las órdenes, mostrar la orden y la salida en PowerShell y usar `Win + Shift + S`; mantener visible el nombre de la versión y el resumen. No capturar credenciales ni JWT.

## Resultados y alcance

Los archivos están en `outputs/01a14070-2f40-7222-a919-e930e5b34abc/evidencias`. Los PNG son capturas de una vista de los registros reales; no simulan una ventana nativa de PowerShell. Los `.log`, `.jtl`, `.json` y `.csv` permiten revisar los datos originales. El piloto no cambia el backend principal ni publica en Render. Antes de adoptar en producción, preparar las cuentas antiguas, revisar el cambio de comportamiento de categorías eliminadas e incorporar la regresión al flujo de integración del proyecto.
