# Especificaciones del Endpoint ZLO0058P (Para Agente Frontend / UI)

Este documento detalla la estructura del Endpoint de **Listado de Productos (ZLO0058P)** para que construyas la pantalla, tabla de datos y los filtros correspondientes en el Frontend.

---

## 🔗 Información de la Ruta
- **URL del Endpoint:** `/api/zlo0058P/list`
- **Múltiples Métodos Soportados:** `GET`, `POST` (Ideal para usar con DataTables u otra librería de tablas con carga Server-Side).

---

## 📤 Payload Request (Lo que debes enviar)
El endpoint espera recibir un JSON (o Query Params en el caso de GET) con la siguiente interfaz basada en Paginación Server-Side (estilo DataTables):

```json
{
  "draw": 1,
  "start": 0,         // Registro desde el que se empieza a tomar (Ej: para página 2 con límite 10, start = 10)
  "length": 10,       // Límite de resultados por página
  "viewType": 1,      // Tipo de vista o agrupamiento (1, 2, o 3)
  "factor": 24.5,     // (Opcional) Factor de conversión para dólares. Default: 24.5
  
  "columns": [
    {},               // La posición 0 generalmente es vacía o para otra cosa
    {
      "search": {
        "value": "12345" // Si envías algo aquí (columns[1].search.value), filtrará exactamente por el Código LISCOD
      }
    }
  ],
  
  "order": [
    {
      "column": 4,    // Índice de la columna a ordenar
      "dir": "asc"    // "asc" o "desc"
    }
  ]
}
```

### Notas sobre el Ordenamiento (Campos mapeados):
Si configuras el sort en el frontend, el backend mapea índices numéricos con campos específicos:
- `1` : ESTILO
- `4` : PRECIO1 (Precio Base)
- `5` : PRECOMP
- `6` : PRECIO2
- `7` : DIFERENCIA
- `8` : TOTCOS (Costo LPS)
- `9` : TOTCOSCOMP (Costo USD)
- `10` : PORCE1
- `11` : PORCE2

---

## 📥 Estructura de la Respuesta (Lo que vas a recibir)
En caso de éxito (HTTP 200), recibirás el envoltorio estándar de DataTables:

```json
{
  "draw": 1,
  "recordsTotal": 5400,
  "recordsFiltered": 5400,
  "data": [
    {
      "ESTILO": "M-PRO-100",
      "COLOR": "ROJO",
      "TALLA": "M",
      "MARCA": "LOVABLE",
      "MARCADES": "Lovable Femenino",
      "ESTDSC": "Ropa Interior",
      
      "SALDO": 140,
      "DESCUENTO": 0,
      
      "INVDESC": "Inventario Local",
      "TIPINV": "L",
      
      "CLSIF1": "Clasificación Principal",
      "CLSIF2": "Sub-Clasificación",
      "CMPCDC1": "Algodón",
      "CMPCDC2": "Poliéster",
      "CMPCDC3": "Spandex",
      
      "PRECIO1": 250.00,       // Precio en LPS
      "TOTCOS": 120.00,        // Costo en LPS
      "MARANTL": 52.00,        // Margen Antes de ISR LPS
      "MARDESL": 50.00,        // Margen Después de ISR LPS
      
      "PRECIO2": 10.20,        // Precio en USD
      "TOTCOSCOMP": 4.89,      // Costo en USD
      "PRECOMP": 10.20,
      "DIFERENCIA": 0.00,
      "PORCE1": 108.33,
      "PORCE2": 108.58,
      "MARANTD": 52.00,        // Margen Antes de ISR USD
      "MARDESD": 50.00         // Margen Después de ISR USD
    }
  ]
}
```

---

## 🎨 Requerimientos para la Pantalla (Sugerencias)
Por favor, asegúrate de añadir las siguientes interacciones y componentes:
1. **Tabla de Resultados Paginada:** Debe leer de `data` y manejar la paginación con `start` y `length`.
2. **Columnas de la Tabla sugeridas:** Estilo, Color, Talla, Saldo, Costo LPS (`TOTCOS`), Precio LPS (`PRECIO1`), Margen LPS (`MARDESL`), Costo USD (`TOTCOSCOMP`), Precio USD (`PRECIO2`), Margen USD (`MARDESD`). 
3. **Filtros Adicionales Arriba:** 
    - Input para Código (`columns[1].search.value`).
    - Input de `factor` de conversión, que pase al backend.
    - Selector/Dropdown de `viewType` (Opciones sugeridas: 1, 2, 3 según niveles de agrupamiento deseado).
4. **Formateo Monetario:** Usa filtros de moneda y limitación a 2 decimales para las columnas que representen precios o costos.

**Contexto del Proyecto para el Agente Frontend:**
Es probable que estés trabajando con Angular o React. Si es con Angular/PrimeNG, ajusta el Datatable/Grid o el componente nativo para utilizar Server-Side Rendering mediante `onLazyLoad()` o equivalente conectando el JSON descrito.
