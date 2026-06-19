# Análisis Técnico de ZLO0009PController

Este controlador procesa consultas y generación de reportes del inventario mensual categorizado por porcentajes de descuento a nivel de agrupación de compañías.

## Tablas Utilizadas
- `LBPRDDAT/LO2255` (Inventario mensual consolidado por porcentajes de descuento, compañía, año y mes)
- `LBPRDDAT/LO0705` (Compañías - Catálogo)
- `LBPRDDAT/LO0703` (Agrupación de Compañías/Tiendas por código de Punto de Venta)
- `LBPRDDAT/LO0702` (Catálogo de Puntos de Venta/Regiones)

---

## Firma del Método Principal (Punto de Entrada)
```php
public function processRequest(
    string $request, 
    string $ano, 
    string $agrup, 
    string $cia
): void
```

---

## Detalle de Endpoints / Métodos Internos

### 1. `List`
- **Objetivo**: Listar las unidades físicas del inventario agrupadas por mes para un año y Punto de Venta (`$agrup` que corresponde a `LO0702.CODIGO`).
- **Query SQL**:
  ```sql
  SELECT T4.CODIGO, T4.DESCRI NOMCIA, T1.ANOPRO, T1.MESPRO,
         SUM(T1.SIDESC) SIDESC, SUM(T1.POR10) UNI10, SUM(T1.POR20) UNI20, SUM(T1.POR30) UNI30,
         SUM(T1.POR40) UNI40, SUM(T1.POR50) UNI50, SUM(T1.POR60) UNI60,
         SUM(T1.POR70) UNI70, SUM(T1.POR80) UNI80,
         SUM(T1.PORZ1) UNIZ1, SUM(T1.PORZ2) UNIZ2, SUM(T1.PORTOT) UNITOT
  FROM LBPRDDAT/LO2255 AS T1
  INNER JOIN LBPRDDAT/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA
  INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
  INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
  WHERE T4.CODIGO = $agrup AND T1.ANOPRO = $ano
  GROUP BY T4.CODIGO, T4.DESCRI, T1.ANOPRO, T1.MESPRO
  ORDER BY T1.MESPRO
  ```
- **Lógica de Completar Meses**:
  Si un mes del año no tiene registros en la base de datos, el controlador agrega manualmente un objeto para ese mes con valores en `0` para garantizar que el reporte muestre siempre los 12 meses del año (de Enero a Diciembre).
- **Cálculo de Porcentajes**:
  Para cada mes calcula el porcentaje que representa cada rango de descuento sobre el total del inventario (`UNITOT`):
  `PORDESC = (SIDESC / UNITOT) * 100` (y correspondientemente `POR10`, `POR20`, etc.).

### 2. `ListHistorico`
- **Objetivo**: Retorna el histórico de los últimos 10 años anteriores o iguales a `$ano` para la agrupación de tiendas.
- **Query SQL**: Similar a `List` pero la condición de año cambia a `T1.ANOPRO BETWEEN $anosAnterior AND $ano`.
- **Ordenación**: Ordena descendente por año (`ANOPRO DESC`) y ascendente por mes (`MESPRO ASC`).

### 3. `Export` (Exportación a Excel)
- **Lógica**: Genera un archivo Excel estructurado utilizando la librería PHP `PhpSpreadsheet`.
- **Estructura del Excel**:
  - **Tabla 1**: Reporte del año actual (`$ano`).
  - **Tabla 2**: Reporte del año anterior (`$ano - 1`) posicionado debajo de la primera tabla (inicia en la fila 24).
  - **Columnas**:
    - `Mes` (A) y `Total` (B).
    - Agrupado en categorías:
      - **Sin Descuento**: Und (C) y Porce (D).
      - **Con Descuento**: 20%, 30%, 40%, 50%, 60%, 70%, >70% (columnas E a R).
      - **Segundas**: Nivel 1, Nivel 2 (columnas S a V).
  - **Alineación y Estilos**: Aplica paletas de colores específicas (`BDD7EE` para Sin Descuento, `FFD966` para 20%, etc.), formatos numéricos (`#,##0` para unidades y `0.00%` para porcentajes), y calcula una fila final de **Promedio** para los meses reportados.
  - **Descarga**: Envía el archivo como binario XLSX en la respuesta HTTP:
    `Content-Disposition: attachment; filename="InventarioProductos-Fabrica.xlsx"`
