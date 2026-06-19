# Análisis Técnico de ZLO0010PController

Este controlador procesa consultas y genera reportes de inventario mensual categorizado por porcentajes de descuento, pero a nivel de una sola compañía (a diferencia de `ZLO0009PController` que lo hace a nivel de grupo).

## Tablas Utilizadas
- `LBPRDDAT/LO2256` (Inventario mensual consolidado por porcentajes de descuento, por compañía individual, año y mes)
- `LBPRDDAT/LO0705` (Compañías - Catálogo de nombres)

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
- **Objetivo**: Obtiene el inventario mensual clasificado del año solicitado para una compañía específica (`$agrup` que corresponde a `LO2256.CODCIA`).
- **Query SQL**:
  ```sql
  SELECT T1.CODCIA, T2.NOMCIA, T1.ANOPRO, T1.MESPRO,
         SUM(T1.SIDESC) SIDESC, SUM(T1.POR10) UNI10, SUM(T1.POR20) UNI20, SUM(T1.POR30) UNI30,
         SUM(T1.POR40) UNI40, SUM(T1.POR50) UNI50, SUM(T1.POR60) UNI60,
         SUM(T1.POR70) UNI70, SUM(T1.POR80) UNI80,
         SUM(T1.PORZ1) UNIZ1, SUM(T1.PORZ2) UNIZ2, SUM(T1.PORTOT) UNITOT
  FROM LBPRDDAT/LO2256 AS T1
  INNER JOIN LBPRDDAT/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA
  WHERE T1.ANOPRO = $ano AND T1.CODCIA = '$agrup'
  GROUP BY T1.CODCIA, T2.NOMCIA, T1.ANOPRO, T1.MESPRO
  ORDER BY T1.MESPRO
  ```
- **Lógica de Completar Meses**:
  Igual que en ZLO0009P, si algún mes del año no tiene datos en el resultado, se rellena con un registro en blanco (`UNITOT = 0`, etc.) de forma que siempre se completen los 12 meses.
- **Cálculo de Porcentajes**:
  Se calcula la fracción del inventario correspondiente a cada rango de descuento (`PORDESC`, `POR10`, `POR20`, ..., `PORZ2`) con base en `UNITOT`.

### 2. `ListHistorico`
- **Objetivo**: Retorna el histórico de los últimos 10 años para la compañía seleccionada.
- **Query SQL**: Utiliza la tabla `LO2256` filtrando por `ANOPRO BETWEEN $anosAnterior AND $ano` y `CODCIA = '$agrup'`.
- **Ordenación**: Ordena descendentemente por año (`ANOPRO DESC`) y ascendentemente por mes (`MESPRO ASC`).

### 3. `Export` (Exportación a Excel)
- **Lógica**: Genera un archivo Excel estructurado para la compañía seleccionada usando `PhpSpreadsheet`.
- **Diferencia con ZLO0009P**: La consulta de origen de datos para construir las dos tablas (Año Actual y Año Anterior) se realiza sobre la tabla de compañía individual `LO2256` en lugar de la tabla de agrupaciones `LO2255`.
- **Estilos y Formatos**:
  Mantiene el mismo diseño visual de columnas (Unidades y Porcentajes por cada rango de descuento), código de colores por sección, y cálculo automático de la fila final de **Promedio**.
- **Descarga**: Escribe directamente a la salida HTTP con las cabeceras correspondientes para la descarga del archivo Excel.
