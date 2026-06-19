# Análisis Técnico de ZLO0002PController

Este controlador gestiona consultas del inventario de producto terminado por Puntos de Venta (POV), Países y Totales de Fábrica. Convierte unidades sueltas a formato de docenas y unidades utilizando una lógica particular de punto decimal.

## Tablas Utilizadas
- `LBPRDDAT/MAEAR280` (Inventario actual de productos en el sistema)
- `LBPRDDAT/LO0449` (Inventario histórico por mes/año - Tabla antigua)
- `LBPRDDAT/LO044908` (Inventario histórico por mes/año - Reestructuración/Nueva tabla)
- `LBPRDDAT/LO0705` (Compañías - Catálogo)
- `LBPRDDAT/LO0703` (Agrupación de Compañías)
- `LBPRDDAT/LO0702` (Tipos de Puntos de Venta / Regiones)
- `LBPRDDAT/LO0686` (Secuencias/Orden de Compañías)

---

## Firma del Método Principal (Punto de Entrada)
```php
public function processRequest(
    string $request, 
    string $orden, 
    string $otros, 
    string $filtro, 
    string $ano, 
    string $mes
): void
```

---

## Detalle de Endpoints / Métodos Internos

### 1. Consultas de Inventario (Tabla Histórica `LO0449`)
#### `ListPOV`
- **Objetivo**: Retorna el inventario actual o histórico detallado por compañía para un tipo de filtro (`$filtro` que equivale al código de Punto de Venta `LO0702.CODIGO`).
- **Lógica Temporal**:
  - Si el `$mes` y `$ano` solicitados coinciden con el mes y año actuales, el inventario actual se lee desde `MAEAR280` (campo `MAESA2`). Los históricos comparativos (`SACDOC1` = mes anterior, `SACDOC2` = año anterior en el mismo mes) se leen de `LO0449`.
  - Si se solicita un mes/año pasado, el inventario principal `MAESA2` también se lee desde `LO0449` para ese mes/año específico.
- **Filtro de Productos Especiales (`$otros`)**:
  - Si `$otros != 1`, se excluyen productos especiales con marca `>= 996` (`MAEMAR < 996` en inventario actual y `MARCA < 996` en histórico).
- **Ordenación (`$orden`)**:
  - `1`: Ordena por `T5.CODSEC` (Secuencia de compañía).
  - `2`: Ordena por `MAESA2 DESC` (Mayor inventario primero).
  - `3`: Ordena por `MAESA2 ASC` (Menor inventario primero).

#### `ListPais`
- **Objetivo**: Agrupa el inventario por país/región. Realiza un mapeo manual de códigos fijos (`LO0702.CODIGO`) a nombres de regiones:
  - `11` -> `Honduras (Lov. Ecommerce)` (Orden `CODSEC` = 1)
  - `9` -> `Honduras (Mod. Íntima)` (Orden `CODSEC` = 2)
  - `10` -> `Guatemala` (Orden `CODSEC` = 3)
  - `12` -> `El Salvador` (Orden `CODSEC` = 4)
  - `13` -> `Costa Rica` (Orden `CODSEC` = 5)
  - `16` -> `Nicaragua` (Orden `CODSEC` = 6)
  - `15` -> `Republica Dominicana` (Orden `CODSEC` = 7)

#### `ListFabrica`
- **Objetivo**: Retorna el inventario consolidado de la fábrica de Honduras (Compañías `1` y `6` cuando el estilo comienza con `'Z%'`).
- **Nombre Fijo**: `'Lovable de Honduras'`.

---

### 2. Consultas de Inventario Reestructuradas (Nueva Tabla `LO044908`)
*Nota: Estos endpoints tienen el sufijo `2` en el request.*
#### `ListPOV2`
- **¡Importante!**: En la versión actual de la API PHP, este endpoint tiene su bloque de código principal comentado y en su lugar ejecuta un cálculo estático de interés financiero para 90 días sobre un capital de 90,000 lempiras. Al migrar a TypeScript, se debe revisar si se desea restaurar la lógica comentada o mantener esta sección.

#### `ListPais2`
- **Objetivo**: Similar a `ListPais` pero utiliza la tabla histórica `LO044908` y filtra marcas `< 995` (`$otros` flag).

#### `ListFabrica2`
- **Objetivo**: Consolidado de inventario de fábrica utilizando `LO044908` y filtrando regiones `4` y `6`.

---

## Lógica Crítica de Conversión de Unidades (`subcon` / `subcon2`)

La base de datos almacena cantidades físicas en docenas como enteros y unidades sueltas como decimales.
*Ejemplo: El valor `10.05` representa 10 docenas y 5 unidades. El total de unidades físicas reales es `(10 * 12) + 5 = 125` unidades.*

El controlador cuenta con dos helpers de conversión que deben replicarse con exactitud en TypeScript:

### 1. `subcon(float $campo): string`
Convierte unidades físicas a este formato de visualización (docenas + unidades/100).
- **Fórmula**:
  1. Extrae docenas: `valor1 = floor(campo)`
  2. Extrae unidades del decimal: `valor2 = (campo - valor1) * 100`
  3. Total unidades físicas: `unidades = (valor1 * 12) + valor2`
  4. Recalcula docenas completas: `docenas = floor(unidades / 12)`
  5. Diferencia de unidades sobrantes: `diferencia = (docenas * 12 - unidades) * -1 / 100`
  6. Retorna: `docenas + diferencia` redondeado a 2 decimales.

### 2. `subcon2(float $campo): string`
Convierte una cantidad plana de unidades en su representación formateada de docenas.decimas.
- **Fórmula**:
  1. `docenas = floor(campo / 12)`
  2. `diferencia = (docenas * 12 - campo) * -1 / 100`
  3. Si el resultado es `0`, retorna `'0'`. De lo contrario retorna `docenas + diferencia`.
