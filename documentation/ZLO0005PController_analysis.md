# Análisis Técnico de ZLO0005PController

Este controlador gestiona consultas del historial mensual de inventario y ventas acumuladas de una compañía en los últimos 12 meses anteriores a una fecha dada.

## Tablas Utilizadas
- `LBPRDDAT/LO2238` (Histórico consolidado mensual de compras, ventas y existencias físicas de inventario por compañía)

---

## Firma del Método Principal (Punto de Entrada)
```php
public function processRequest(string $request): void
```
- **Nota**: Este controlador lee su input desde el cuerpo JSON del request (`php://input`):
  ```json
  {
    "cia": 1,
    "ano": "2026",
    "mes": "06"
  }
  ```

---

## Detalle de Endpoints / Métodos Internos

### 1. `ListHis`
- **Objetivo**: Obtener el histórico mensual detallado de los últimos 12 meses finalizando en el mes y año provistos.
- **Lógica de Generación de Filtros de Fecha**:
  El backend utiliza la fecha de inicio (`$ano-$mes-01`) y retrocede mes a mes 12 veces usando `DateTime::modify('-1 month')`.
  Construye una cadena de filtros SQL con la estructura:
  `(ANOPRO = $anio_actual AND MESPRO = $mes_actual) OR (ANOPRO = $anio_anterior AND MESPRO = $mes_anterior) ...`
- **Query Ejecutado**:
  ```sql
  SELECT CODCIA, ANOPRO, MESPRO, UNICOM, UNIVEN, UNIEXI, PRV12M, PRV06M, MIN12M, MIN06M
  FROM LBPRDDAT/LO2238
  WHERE CODCIA = $cia
  AND ($fechas_sql)
  ORDER BY ANOPRO ASC, MESPRO ASC
  ```
- **Campos devueltos**:
  - `CODCIA` (Compañía)
  - `ANOPRO` (Año del registro)
  - `MESPRO` (Mes del registro, 1 al 12)
  - `UNICOM` (Unidades compradas/producidas - convertidas con `subcon2`)
  - `UNIVEN` (Unidades vendidas - convertidas con `subcon2`)
  - `UNIEXI` (Existencia física final - convertida con `subcon2`)
  - `PRV12M` (Promedio ventas 12 meses)
  - `PRV06M` (Promedio ventas 6 meses)
  - `MIN12M` (Mínimo de inventario 12 meses)
  - `MIN06M` (Mínimo de inventario 6 meses)

---

## Lógica de Conversión de Unidades (`subcon2`)
El controlador utiliza la función `subcon2` para formatear los valores de unidades físicas (`UNICOM`, `UNIVEN`, `UNIEXI`):
- Convierte unidades sueltas a la representación en formato docena (ej. 12 unidades -> 1.00 docenas).
- **Fórmula**:
  1. `docenas = floor(unidades / 12)`
  2. `diferencia = (docenas * 12 - unidades) * -1 / 100`
  3. Si `docenas + diferencia == 0` retorna `0`, de lo contrario retorna el valor float de `docenas + diferencia`.
- **Implementación recomendada en TypeScript**:
  ```typescript
  function subcon2(unidades: number): number {
    const docenas = Math.floor(unidades / 12);
    const diferencia = (docenas * 12 - unidades) * -1 / 100;
    const total = docenas + diferencia;
    return total === 0 ? 0 : parseFloat(total.toFixed(4));
  }
  ```
