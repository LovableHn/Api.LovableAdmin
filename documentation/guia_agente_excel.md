# Guía de Implementación: Generación de Excel en Segundo Plano

Esta guía está diseñada para que otro Agente de IA entienda cómo interactuar con `excel.controller.ts` para implementar la funcionalidad de exportación de reportes a Excel con procesamiento en segundo plano y verificación (polling).

## 1. Interfaz de Usuario (HTML)
En la vista HTML, se requiere únicamente un **botón** para interactuar con el usuario. Este botón desencadenará el proceso de generación del archivo.
No es necesario bloquear toda la pantalla (aunque se recomienda mostrar un indicador de carga o alert de "procesando"), ya que el archivo se generará en el backend sin congelar la pestaña.

```html
<!-- HTML mínimo requerido -->
<button id="btnGenerarExcel" class="btn btn-primary">
  Generar Excel
</button>
<div id="excelStatus"></div>
```

## 2. Parámetros Requeridos para la API
Para iniciar la generación del Excel, el frontend debe hacer una petición `POST` al controlador enviando un JSON en el `body` con los siguientes campos estrictamente obligatorios (validados en la línea 97 del controlador):

*   **`columns`**: Arreglo de objetos definiendo las columnas del Excel (ej. `[{ header: "ID", key: "id", width: 10 }]`).
*   **`queryOrRows`**: La consulta en texto (Query SQL) que el backend utilizará para extraer los datos mediante ejecución de lotes (streams).
*   **`fileName`**: El nombre deseado para el archivo resultante (ej. `"reporte_ventas.xlsx"`). Debe incluir la extensión `.xlsx`.
*   **`excelDir`**: El directorio donde se desea escribir el archivo temporal. Internamente los archivos son consultados y descargados desde `public/excel/`, por lo que el parámetro suele ser `"public/excel"`.

## 3. Flujo Lógico en el Frontend (JavaScript)

El frontend debe coordinar el flujo en exactamente **2 pasos** secuenciales:

### Paso 1: Iniciar la generación en segundo plano
Al hacer clic en el botón, el cliente hará la petición `POST` mencionada (rutas asumiendo `/api/excel/segundo-plano`). El controlador responderá de inmediato con un status `202 Accepted`, indicando que el proceso `generarExcelEnSegundoPlano` comenzó de forma asíncrona.

### Paso 2: Polling (Verificación activa del archivo cada 5s)
Inmediatamente después de recibir la respuesta exitosa del Paso 1, el frontend DEBE iniciar un bucle o intervalo (`setInterval`) para hacer "polling" **cada 5 segundos (5000 ms)** al endpoint de verificación (ruta asumiendo GET `/api/excel/verificar/:fileName`). 

*   Si la respuesta indica `data.available: false`, significa que el archivo aún se está escribiendo. Se debe omitir y volver a preguntar en los próximos 5 segundos.
*   Si la respuesta indica `data.available: true`, el archivo se ha generado al 100%. Se debe detener el polling (`clearInterval`) y proceder con la descarga utilizando la URL expuesta en `data.downloadUrl`.

---

### Código Estándar de Referencia Obligatorio para el Agente Implementador:

```javascript
document.getElementById('btnGenerarExcel').addEventListener('click', async () => {
    // 1. Definir nombre único (importante para evitar colisiones)
    const fileName = `reportes_exportados_${Date.now()}.xlsx`;
    
    // 2. Payload requerido por el controlador de Excel
    const payload = {
        columns: [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Nombre', key: 'nombre', width: 30 }
        ],
        queryOrRows: "SELECT id, nombre FROM mitabla", // Sustituir por la DB real
        fileName: fileName,
        excelDir: "public/excel" // El directorio base que ExcelService usará
    };

    try {
        // PASO 1: Desencadenar la Generación en Segundo Plano
        const response = await fetch('/api/excel/segundo-plano', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.status === 202) {
            console.log("Generación asincrónica iniciada, realizando polling periódico...");
            
            // PASO 2: Iniciar Verificación Periódica (Polling)
            verificarDisponibilidadExcel(fileName);
        } else {
             console.error("Error iniciando proceso: Faltan campos como excelDir o queryOrRows probablemente.");
        }
    } catch (error) {
        console.error("Error de Red al intentar generar", error);
    }
});

function verificarDisponibilidadExcel(fileName) {
    // Intervalo de evaluación cada 5000 ms (5 segundos) como requerido 
    const pollingInterval = setInterval(async () => {
        try {
            // Nota: El Agente IA debe validar el path real de rutas de Excel (ej: /api/excel/verificar)
            const res = await fetch(`/api/excel/verificar/${fileName}`);
            const json = await res.json();

            // Usar la función 'verificarDisponibilidadArchivo' del controlador validando success y data.available
            if (json.success && json.data.available) {
                // ¡El archivo existe y la escritura terminó! Detener el bucle del Polling.
                clearInterval(pollingInterval);
                
                // Disparar la descarga automática
                window.location.href = json.data.downloadUrl;
                console.log("Generación Completada. Descarga iniciada desde", json.data.downloadUrl);
                
            } else {
                // Aún proceso... seguir esperando
                console.log(json.data.message); // Usualmente dice: "El archivo aún se está generando"
            }
        } catch (error) {
            console.error("Excepción en la fase de Verificación", error);
            // Dependiendo del caso, aquí se podría matar el clearInterval si un 404 es persistente
        }
    }, 5000); // <-- Los 5 segundos reglamentarios
}
```
