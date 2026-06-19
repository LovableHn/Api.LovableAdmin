# Guía de Uso: Servicio AS400 (`as400.service.ts`)

Este documento describe la funcionalidad de la clase `DatosService` expuesta en el archivo `src/services/as400.service.ts`. 

Este servicio funciona como la capa principal de infraestructura encargada de ejecutar interacciones directas con la base de datos AS400 mediante la instancia central de conexión. Es altamente reusable en cualquier módulo de la API.

---

## 1. Método: `ejecutarQuery(offset, limit, filtros)`

Se encarga de ejecutar sentencias SQL preparadas inyectándoles automáticamente **paginación a nivel de motor de base de datos**, lo cual es miles de veces más eficiente que traer toda la tabla y paginar en JavaScript. Su uso principal es suplir de datos a librerías cliente como DataTables.

### ✅ Parámetros
*   **`offset`** (`number`): Punto de inicio de la lectura (equivalente a `start` en peticiones regulares). Determina cuántos registros ignorar antes de empezar a leer.
*   **`limit`** (`number`): Cuántos registros leer a partir del `offset` (equivalente a `length` o tamaño de página).
*   **`filtros`** (`any`): Objeto contenedor. Lo más importante de este contenedor es la propiedad `filtros.query`: un *string* conteniendo el SQL de la consulta completa (`SELECT ... FROM ... WHERE ...`). 
    *   *Importante*: El query proporcionado **no debe contener instrucciones de `OFFSET` ni `FETCH` previas**, ya que la función se encarga de concatenarlo detrás de escena.

### 🔄 Funcionamiento Interno
El método inyectará las variables de paginación construyendo un string dinámico como:
```sql
-- Tu filtros.query aquí...
OFFSET X ROWS FETCH NEXT Y ROWS ONLY
```

### 📤 Formato de Retorno
Si la consulta es exitosa devuelve el data crudo; en caso contrario devuelve error false previniendo crasheos de la app:
```javascript
// Éxito:
{ success: true, data: [ /* ... registros arrojados ... */ ] }

// Error (por ejemplo, timeout o sintaxis malformada)
{ success: false }  
```

---

## 2. Método: `getFactor()`

Un método especializado y autocontenido que resuelve una necesidad global de la aplicación: Obtener el Factor Cambiario activo (dólares al tipo de cambio o viceversa).

### ✅ Parámetros
No requiere ningún parámetro.

### 🔄 Funcionamiento Interno
Abre petición a la tabla global de cambios.
*   Query estricto: `SELECT CAMFAC AS FACTOR FROM LBPRDDAT/CAMARC WHERE CAMCOD=1 AND CAMTIP='D'`
*   Se asegura de inicializar los datos sin error en caso de que lleguen nulos.
*   Formatea automáticamente el resultado, forzando la conversión a `String` y asegurándose de eliminar espacios en blanco redundantes usando `.trim()` (heredado del viejo formato `utf8_encode` en versiones nativas de PHP).

### 📤 Formato de Retorno
Emula de manera 1:1 la respuesta estandarizada que se usaba en el módulo nativo clásico de PHP para mantener máxima compatibilidad con el front.

```javascript
// Éxito:
{ 
  code: 200, 
  data: [ { FACTOR: "24.50" } ] 
}

// Errores (Conexión fallida / Sintaxis / Tablas bloqueadas)
{ 
  code: 500, 
  message: "Error de consulta. Verifique los parametros enviados..." 
}
```

---

## 💡 Recomendaciones de Mantenimiento Arquitectural
Cualquier otro parámetro global de la compañía o del sistema AS400 que deba cruzarse con varios modelos (como se hace con `getFactor()`) debe escribirse aquí agregando un **nuevo método a la clase `.DatosService`**. Esto evitará código duplicado, re-conexiones innecesarias, y mantendrá los repositorios de tus Controladores bastante cortos y limpios.
