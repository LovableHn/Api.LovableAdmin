# Análisis Técnico de ZLO0001PController

Este controlador maneja consultas de ventas de unidades, transacciones, montos monetarios, detalles de facturación y reportes históricos. Los datos se consultan de una base de datos AS400 (DB2) a través de ODBC.

## Tablas Utilizadas
- `LBPRDDAT/LO0705` (Compañías/Tiendas - Catálogo)
- `LBPRDDAT/LO0686` (Secuencias/Orden de Compañías)
- `LBPRDDAT/DETA16` y `LBPRDDAT/DETA1699` (Permisos de usuario por compañía y programa)
- `LBPRDDAT/LO0912` (Ventas diarias de unidades por compañía)
- `LBPRDDAT/LO0913` (Ventas mensuales de unidades por compañía - históricos)
- `LBPRDDAT/RELAR4` (Relaciones y tipos de moneda por compañía)
- `LBPRDDAT/LO1517` (Catálogo de vendedores por compañía)
- `LBPRDDAT/LO1617` (Ventas de unidades/valores diarias por vendedor)
- `LBPRDDAT/LO161602` (Venta de unidades/valores mensuales por vendedor - históricos)
- `LBPRDDAT/MAEA01` (Nombres y descripción de vendedores)
- `LBPRDDAT/LO0849` (Transacciones y montos diarios por compañía)
- `LBPRDDAT/LO0850` (Transacciones y montos mensuales por compañía)
- `LBPRDDAT/LO2132` (Facturación diaria - montos de ventas rápidos)
- `LBPRDDAT/COMARC` (Compañías - Catálogo alterno)
- `LBPRDDAT/LO042902` y `LBPRDDAT/FACAR213` (Encabezados de facturas)
- `LBPRDDAT/LO145101` (Facturas anuladas/excluidas)
- `LBPRDDAT/LO076804` (Notas de crédito asociadas a facturas)
- `LBPRDDAT/FACAR3` y `LBPRDDAT/LO043004` (Detalle de artículos en facturas)
- `LBPRDDAT/LO042903` (Encabezados de facturas alternas)
- `LBPRDDAT/LO1621` (Vencimientos/Créditos de facturas)
- `LBPRDDAT/LO0430` (Detalle de artículos en facturas alternas)
- `LBPRDDAT/MAEAR201` (Catálogo general de estilos)
- `LBPRDDAT/LO0704` (Inventario/Estadísticas de rotación)
- `LBPRDDAT/LO222601` y `LBPRDDAT/lo2228` (Unidades en tránsito / pedidos agrupados)
- `LBPRDDAT/DESARC` (Marcas y descripciones)
- `LBPRDDAT/ARCA08` (Géneros de productos)

---

## Firma del Método Principal (Punto de Entrada)
```php
public function processRequest(
    string $request, 
    string $fechaFiltro, 
    string $compFiltro, 
    string $usuario, 
    string $case, 
    string $ck1, 
    string $ck2, 
    string $noFiltro, 
    string $noFiltro2, 
    string $mes, 
    string $anio, 
    string $fac, 
    string $vendedores, 
    string $rango1 = '', 
    string $rango2 = ''
): void
```

---

## Detalle de Endpoints / Métodos Internos

### 1. Compañías e Identificación
#### `ListComarc` / `ListComarc2`
- **Objetivo**: Listar las compañías a las que tiene acceso el usuario para el programa `LO1512P` ordenadas por secuencia.
- **Diferencia**: `ListComarc` usa `LO0705` (catálogo principal), mientras que `ListComarc2` usa `COMARC` (catálogo alterno).
- **Parámetros**: `$usuario` (string)
- **Campos de Retorno**: `CODSEC` (Secuencia), `COMCOD`/`COMCOD` (Código Compañía), `COMDES` (Nombre Compañía).

#### `FindComarc` / `FindComarc2`
- **Objetivo**: Obtener el nombre de una compañía específica a partir de su código `$compFiltro`.
- **Diferencia**: `FindComarc` usa `LO0705`, `FindComarc2` usa `COMARC`.
- **Parámetros**: `$compFiltro` (string)

---

### 2. Ventas de Unidades
#### `ListUnidades1` (Diario y Mensual)
- **Objetivo**: Obtener las unidades vendidas en el día (filtrado por `$fechaFiltro` o rango `$rango1` a `$rango2`).
- **Lógica de Vendedores (`$vendedores == 1`)**:
  - Divide las ventas en 3 categorías (`VENDEDOR`):
    - `0`: Ventas totales de la compañía (de `LO0912`).
    - `2`: Ventas desglosadas por vendedor con nombre de vendedor (de `LO1517` / `LO1617` / `MAEA01`). Excluye compañías `77` y `54`.
    - `1`: "VENTAS NORMALES" que representan la diferencia entre el total (`0`) y la suma de las ventas de los vendedores (`2`).
- **Lógica Normal (`$vendedores != 1`)**:
  - Retorna directamente las ventas totales agrupadas por compañía.

#### `ListUnidades2` (Anual y Comparativo)
- **Objetivo**: Comparar las unidades acumuladas del año actual (hasta la `$fechaFiltro` o rango) contra el año anterior en el mismo periodo.
- **Tablas de Históricos**: Si no hay rango, busca en `LO0913` (año anterior o meses pasados) y `LO0912` (mes actual). Si es por vendedores, busca en `LO161602` y `LO1617`.
- **Campos de Retorno**: `ANO1` (Año Actual), `ANO2` (Año Anterior), `VARIA` (Varianza: `ANO1 - ANO2`).

#### `ListUnidades3` (Promedios por Transacción)
- **Objetivo**: Calcular el promedio de unidades por transacción (`Unidades / Cantidad de Transacciones`).
- **Tablas**: Transacciones de `LO0849` (campo `NUMTRA` o `DIATRA` / `MESTRA`).
- **Fórmula**: `PROMES = SUBMES / MESTRA` (donde MESTRA es el número de transacciones en el periodo).

---

### 3. Conteo de Transacciones
#### `ListTransacciones1` (Diario y Mensual)
- **Objetivo**: Contar la cantidad de transacciones en el día o periodo.
- **Tablas**: `LO0849` (para totales), `LO1617` (campo `CANTRA` para vendedores).

#### `ListTransacciones2` (Anual y Comparativo)
- **Objetivo**: Comparar la cantidad de transacciones acumuladas de este año contra el anterior.

---

### 4. Valores Monetarios (Moneda Local / Dólares)
#### `ListValores1` y `ListValores1B`
- **Objetivo**: Consultar montos monetarios vendidos.
- **Parámetro `$case`**:
  - `3`: Ventas de Producto Terminado (tablas `LO0710`, `LO0711`, `LO1617`, `LO161602`).
  - `4`: Ventas de Materia Prima / Otras (tablas `LO0849`, `LO0850`, `LO1518`, `LO161501`).
- **Lógica**: Soporta filtro de rango y desglose por vendedores. Incluye la venta diaria rápida desde `LO2132`.
- **Campos de Retorno**: `SUBDIA` (Diario), `SUBMES` (Mensual Actual), `SUBMES2` (Mensual Mes Anterior en fecha equivalente), `SUBMES2VARIA`, `SUBMES3` (Mensual Año Anterior en fecha equivalente), `SUBMES3VARIA`.
- **Diferencia entre `1` y `1B`**: Retornan estructuras similares pero formatean/nombran algunos campos de manera distinta para la UI.

#### `ListValores2`
- **Objetivo**: Comparativo anual monetario (`ANO1` vs `ANO2` y su varianza `VARIA`).

#### `ListValores3`
- **Objetivo**: Promedio de valor monetario por transacción (`Monto / Transacciones`).

---

### 5. Detalle de Facturación e Impresión de Facturas
#### `ListFacturas`
- **Objetivo**: Listar facturas de una fecha (`$fechaFiltro`) o mes (`$mes` e `$anio`) para una compañía (`$compFiltro`).
- **Filtro de Descuentos/Notas de Crédito**:
  - Si `$noFiltro != '0'`, resta el valor de las notas de crédito de `LO076804` a los totales de la factura (`TOTDES`, `TOTCDE`, `VALIMP`, `TOTFIN`).
  - Si `$noFiltro == '0'`, calcula el valor restando productos con marca `>= 996` (cargos especiales/fletes) consultados en `FACAR3`/`LO043004`.
- **Campos**: `FACCO4` (Cia), `FACNU3` (Factura), `FACFE1` (Fecha), `FACTI3` (Moneda), `FACTO2` (Descuento), `FACSU3` (Subtotal), `FACIM1` (Impuesto), `FACTO3` (Total).

#### `ListDias`
- **Objetivo**: Obtener totales de facturación agrupados por día para un mes y año específicos.

#### `ListCorre`
- **Objetivo**: Buscar el número de correlativo físico/Duca de una factura (`LO1070`, `LO1925`, `LO1404`).

#### `ListEnca` / `ListEnca2`
- **Objetivo**: Obtener los datos del encabezado para la impresión de una factura (`FACAR215` + `LO0401` o `LO042903` alterno). Trae cliente, dirección, fecha vencimiento, vendedor, subtotal, impuesto, total.

#### `ListDeta` / `ListDeta2`
- **Objetivo**: Obtener el detalle de productos de una factura (`FACAR3` o `LO0430` alterno) excluyendo fletes/cargos (marca `<= 995`).
- **Conversión de precio**: Si `FACPR5 == 0`, se calcula el precio unitario como `FACPR1 / 12` (conversión de docenas a unidades).

---

### 6. Históricos y Estadísticas
#### `SqlPruebas`
- **Objetivo**: Query paginado de estadísticas de estilos (ventas totales, ventas del mes, existencia actual, rotación de inventario, días de antigüedad).
- **Rango**: Retorna los registros del 1 al 20 (`RowNum BETWEEN 1 AND 20`).

#### `ListHistoricoAnual`
- **Objetivo**: Sumar totales anuales agrupados por año para los últimos `$anios` años.
- **Tablas**: Dinámicas según el caso (Unidades = `LO0913`, Transacciones = `LO0849`, Valores = `LO0711` o `LO0850`).

#### `ListHistoricoMensual`
- **Objetivo**: Obtener la distribución mensual de las ventas de los últimos `$anios` años para graficar tendencias.
