# Análisis Técnico de ZLO0003PController

Este controlador gestiona reportes comparativos anuales de ventas por marcas, consolidados por tiendas y países.

## Tablas Utilizadas
- `LBPRDDAT/LO2234` (Historial de ventas de unidades y montos por mes, compañía y marca)
- `LBPRDDAT/DESARC` (Catálogo de marcas con descripciones - campo `DESCOD = 1` y marcas `<= 950`)
- `LBPRDDAT/LO0705` (Compañías - Catálogo de nombres)
- `LBPRDDAT/LO0703` (Agrupación de Compañías/Tiendas por código de Punto de Venta/Región)
- `LBPRDDAT/LO0686` (Secuencias de Compañías)

---

## Firma del Método Principal (Punto de Entrada)
```php
public function processRequest(
    string $request, 
    string $ano, 
    string $mes, 
    string $mes2, 
    string $marca
): void
```

---

## Detalle de Endpoints / Métodos Internos

### 1. `ListComarc`
- **Objetivo**: Obtener la lista general de marcas registradas.
- **Query**: `SELECT * FROM LBPRDDAT/DESARC WHERE DESCOD=01`

### 2. `ListMarcas`
- **Objetivo**: Comparar ventas (unidades físicas y valor monetario) del año actual vs el año anterior para un rango de meses (`$mes` a `$mes2`) y una marca específica (`$marca`).
- **Segmentación por Región (Hardcoded)**:
  El backend agrupa las compañías (`CODCIA`) en las consultas SQL según reglas fijas de pertenencia a cada país/región:
  - **Honduras**: `CODCIA IN (35,47,50,52,56,57,59,63,64,65,68,70,72,73,74,75,76,78,82,85,88,90)`
  - **Guatemala**: `CODCIA IN (49,66,69,71,86,89)`
  - **El Salvador**: `CODCIA IN (48,53,61,62,77)`
  - **Costa Rica**: `CODCIA IN (54,60,80)`
  - **Nicaragua**: `CODCIA IN (83,87)`
  - **República Dominicana**: `CODCIA IN (81,91)`
- **Campos devueltos**:
  Retorna un registro para la marca con los siguientes campos calculados tanto para el Año 1 (`$ano`) como para el Año 2 (`$ano - 1`):
  - `HONCANANO1` / `HONVALANO1` (Honduras Unidades y Valores Año 1)
  - `HONCANANO2` / `HONVALANO2` (Honduras Unidades y Valores Año 2)
  - Repite el prefijo para los demás países: `GUA`, `SAL`, `COS`, `REP`, `NIC`.
- **Conversión de Unidades en SQL**:
  La cantidad física de la tabla `LO2234` se convierte de docenas a unidades individuales en el mismo query usando:
  `FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100)))`

### 3. `ListMarcasTiendas`
- **Objetivo**: Obtener el desglose de ventas detallado por tienda/compañía individual para una sola marca (`$marca`).
- **Filtro**: Utiliza la lista consolidada de todas las tiendas mencionadas anteriormente.
- **Campos de Retorno**: `CODCIA`, `NOMCIA` (Nombre Tienda), `MARCA`, `DESDES` (Nombre Marca), `HONCANANO1`/`HONVALANO1` (Año 1), `HONCANANO2`/`HONVALANO2` (Año 2).

### 4. `ListMarcasTiendas2`
- **Objetivo**: Obtener el consolidado global de marcas agrupadas por marca (para una marca específica o todas si `$marcaFiltro == 999`) y sumadas a nivel corporativo (todas las tiendas).
- **Parámetro Especial**: Si `$marca` es `'999'`, realiza la sumatoria de las ventas para todas las compañías listadas.

### 5. `ListMarcasAllTiendas`
- **Objetivo**: Reporte matricial completo de ventas por marca para todas las regiones (Honduras, Guatemala, El Salvador, Costa Rica, Rep. Dominicana, Nicaragua) comparando el año actual vs anterior en el periodo seleccionado.
- **Lógica**: Agrupa las tiendas usando la relación `LO0703.CODIGO` (código de Punto de Venta):
  - `11` -> Honduras
  - `10` -> Guatemala
  - `12` -> El Salvador
  - `13` -> Costa Rica
  - `15` -> República Dominicana
  - `16` -> Nicaragua
