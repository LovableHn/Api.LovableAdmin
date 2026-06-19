import { ProductListRequest } from '../../../../types/ZLO0058P/ZLO0058P.type';
import { DatosService } from '../../../as400.service';

const datosService = new DatosService();

export class ZLO0058PService {

  public async getProductList(requestData: ProductListRequest, responseFactor: number = 24.5) {
    try {
      const { sql, draw } = this.getFilteredProductsQuery(requestData, responseFactor);

      // El query ya incluye la paginación con ROWNUMBER, por lo que podemos usar 0, 0 en offset y limit
      const limitQuery = Number(requestData.length) || 10;
      const result = await datosService.ejecutarQuery(0, limitQuery, { query: sql });

      if (!result.success) {
        return { success: false, error: result.error || 'Error ejecutando query en la base de datos', status: 500 };
      }

      const rows: any[] = result.data || [];
      const formattedData = this.formatProductRecords(rows);

      const totalRecords = rows.length > 0 ? Number(rows[0].TOTALROWS) || 0 : 0;

      return {
        success: true,
        data: {
          draw: draw,
          recordsTotal: totalRecords,
          recordsFiltered: totalRecords,
          data: formattedData
        }
      };
    } catch (error) {
      console.error("Error en getProductList:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido',
        status: 500
      };
    }
  }

  // 1. FUNCIÓN QUE CONSTRUYE EL QUERY SQL
  public getFilteredProductsQuery(data: ProductListRequest, responseFactor: number, isExport: boolean = false) {
    console.log(1);
    // Manejo de Paginación
    const draw = Number(data.draw) || 1;
    const start = Number(data.start) || 0;
    const limit = Number(data.length) || 1;

    const currentPage = Math.floor(start / limit) + 1;
    const offset = (currentPage - 1) * limit;

    // Simplificando Configuración de Segmentación y Agrupamiento
    const viewType = Number(data.viewType);

    // --- Filtro de existencia / en línea (equivalente PHP: $filtroExistenciaLinea) ---
    // selLinea: 1=Línea, 2=Descontinuado, '3,4'=Obsoletos, 5=Todos
    const enLineaInput = data.enLinea ?? '1';
    // selExistencia: 0=Con existencia, 1=Sin existencia, 2=Todos
    const esExistenteInput = data.esExistente ?? '0';

    let filtroExistenciaLinea = '';

    // Filtro MAEENE
    if (enLineaInput !== '5') {
      if (typeof enLineaInput === 'string' && enLineaInput.includes(',')) {
        const values = enLineaInput.split(',').map(v => parseInt(v.trim(), 10)).filter(v => !isNaN(v));
        if (values.length > 0) {
          filtroExistenciaLinea += ` AND MAEENE IN (${values.join(', ')})`;
        }
      } else {
        const val = parseInt(String(enLineaInput), 10);
        if (!isNaN(val)) {
          filtroExistenciaLinea += ` AND MAEENE = ${val}`;
        }
      }
    }

    // Filtro MAESA2
    const esExistenteVal = parseInt(String(esExistenteInput), 10);
    if (esExistenteVal === 0) {
      filtroExistenciaLinea += ' AND MAESA2 > 0';
    } else if (esExistenteVal === 1) {
      filtroExistenciaLinea += ' AND MAESA2 = 0';
    }

    // Condicional Base: Aplica para `viewType == 1` y casos por defecto (default)
    const config = {
      orderSearch: 'ORDER BY dt.ESTILO, dt.COLOR, dt.TALLA',
      preciosBases: 'LISCOL AS COLOR, LISTAL AS TALLA,',
      preciosBasesOrder: ', LISCOL, LISTAL',
      productosSaldo: 'MAECOL AS COLOR, MAETA1 AS TALLA,',
      productosSaldoOrder: 'MAECOL, MAETA1,',
      filtrara: 'COLOR, TALLA,',
      tipoInventario: 'AND t1.COLOR = ps.COLOR AND t1.TALLA = ps.TALLA',
      precioCostoA: 'AND pb.COLOR = ps.COLOR AND pb.TALLA = ps.TALLA',
      precioCostoB: 'AND pb.COLOR = c.COLOR AND pb.TALLA = c.TALLA',
      saldoSelect: 'MAX(MAESA2) AS SALDO',
      maeeneSelect: 'MAEENE',
      maeeneGroupBy: ', MAEENE',
      caseInv: `CASE 
            WHEN ps.MAEENE = 1 THEN
              CASE WHEN (SELECT COUNT(*) FROM LBPRDDAT/lo1046 as t1 WHERE t1.ESTILO = ps.ESTILO AND t1.CODCIA = ps.MAEC12 AND t1.COLOR = ps.COLOR AND t1.TALLA = ps.TALLA LIMIT 1) > 0 THEN 'NR' ELSE 'L' END 
            WHEN ps.MAEENE = 2 THEN 'D' ELSE 'O'
          END AS TIPINV`,
    };

    // Re-escribiendo los otros 2 comportamientos
    if (viewType === 2) {
      Object.assign(config, {
        orderSearch: 'ORDER BY dt.ESTILO, dt.COLOR',
        preciosBases: 'LISCOL AS COLOR,', preciosBasesOrder: ', LISCOL',
        productosSaldo: 'MAECOL AS COLOR,', productosSaldoOrder: 'MAECOL,',
        filtrara: 'COLOR,', tipoInventario: 'AND t1.COLOR = ps.COLOR',
        precioCostoA: 'AND pb.COLOR = ps.COLOR', precioCostoB: 'AND pb.COLOR = c.COLOR',
        saldoSelect: 'MAX(MAESA2) AS SALDO',
        maeeneSelect: 'MAEENE',
        maeeneGroupBy: ', MAEENE',
        caseInv: `CASE 
            WHEN ps.MAEENE = 1 THEN
              CASE WHEN (SELECT COUNT(*) FROM LBPRDDAT/lo1046 as t1 WHERE t1.ESTILO = ps.ESTILO AND t1.CODCIA = ps.MAEC12 AND t1.COLOR = ps.COLOR LIMIT 1) > 0 THEN 'NR' ELSE 'L' END 
            WHEN ps.MAEENE = 2 THEN 'D' ELSE 'O'
          END AS TIPINV`,
      });
    } else if (viewType === 3) {
      Object.assign(config, {
        orderSearch: 'ORDER BY dt.ESTILO',
        preciosBases: '', preciosBasesOrder: '',
        productosSaldo: '', productosSaldoOrder: '',
        filtrara: '', tipoInventario: '',
        precioCostoA: '', precioCostoB: '',
        saldoSelect: 'SUM(MAESA2) AS SALDO',
        maeeneSelect: '1 AS MAEENE',
        maeeneGroupBy: '',
        caseInv: `
          CASE WHEN (SELECT COUNT(*) FROM LBPRDDAT/MAEAR2 as s WHERE s.MAECOD = ps.ESTILO AND s.MAEC12 = ps.MAEC12 AND s.MAEENE = 2 AND s.MAESA2 <> 0) > 0 THEN 'D, ' ELSE '' END ||
          CASE WHEN (SELECT COUNT(*) FROM LBPRDDAT/MAEAR2 as s WHERE s.MAECOD = ps.ESTILO AND s.MAEC12 = ps.MAEC12 AND s.MAEENE = 1) > 0 THEN
            CASE WHEN (SELECT COUNT(*) FROM LBPRDDAT/lo1046 as t1 WHERE t1.ESTILO = ps.ESTILO AND t1.CODCIA = ps.MAEC12) > 0 THEN 'NR, ' ELSE 'L, ' END
            ELSE '' END ||
          CASE WHEN (SELECT COUNT(*) FROM LBPRDDAT/MAEAR2 as s WHERE s.MAECOD = ps.ESTILO AND s.MAEC12 = ps.MAEC12 AND s.MAEENE NOT IN (1, 2) AND s.MAESA2 <> 0) > 0 THEN 'O, ' ELSE '' END
          AS TIPINV`,
      });
    }

    // Creación de Búsqueda Condicional (precios_base filtra LISCOD, productos_con_saldo filtra MAECOD)
    let whereSearch = "";
    let whereSearchProductoConSaldo = "";
    if (data.columns && data.columns[1]?.search?.value?.trim()) {
      const searchValue = data.columns[1].search.value.trim();
      whereSearch = `AND TRIM(LISCOD)='${searchValue}'`;
      whereSearchProductoConSaldo = `AND TRIM(MAECOD)='${searchValue}'`;
    }

    // Remplazo Múltiples Switches por un Diccionario más de un 80% más corto
    const orderMap: Record<number, string> = {
      1: 'dt.ESTILO', 4: 'dt.PRECIO1', 5: 'dt.PRECOMP',
      6: 'dt.PRECIO2', 7: 'dt.DIFERENCIA', 8: 'dt.TOTCOS',
      9: 'dt.TOTCOSCOMP', 10: 'dt.PORCE1', 11: 'dt.PORCE2'
    };

    if (data.order?.length) {
      const { column, dir } = data.order[0];
      const field = orderMap[column];
      if (field) {
        config.orderSearch = `ORDER BY ${field} ${dir} ${column !== 1 ? ', dt.ESTILO ASC' : ''}`;
      }
    }

    // Generación Única usando Template Literals para mayor legibilidad
    const sql = `
      WITH precios_base AS (
        SELECT LISCO2, LISMAR, LISCOD AS ESTILO, ${config.preciosBases}
        MAX(CASE WHEN LISN18 = 1 THEN LISPR2 ELSE 0 END) AS PRECIO1,
        MAX(CASE WHEN LISN18 = 41 THEN LISPR2 ELSE 0 END) AS PRECIO2
        FROM LBPRDDAT/LISAR3
        WHERE LISCO2=1 AND LISN18 IN (1,41) ${whereSearch}
        GROUP BY LISCO2, LISMAR, LISCOD ${config.preciosBasesOrder}
      ),
      productos_con_saldo AS (
        SELECT MAEC12, MAEMAR AS MARCA, MAECOD AS ESTILO, ${config.productosSaldo}
        ${config.saldoSelect}, MAETIP, ${config.maeeneSelect}
        FROM LBPRDDAT/MAEAR2
        WHERE MAEC12=1 ${filtroExistenciaLinea} ${whereSearchProductoConSaldo}
        GROUP BY MAETIP, MAEMAR, MAECOD, ${config.productosSaldoOrder} MAEC12${config.maeeneGroupBy}
      ),
      marca AS (
        SELECT DESCOD, DESCO1, TRIM(DESDES) AS MARCADES FROM LBPRDDAT/desarc
      ),
      genero AS (
        SELECT ARCTI2, TRIM(ARCD07) AS ESTDSC FROM LBPRDDAT/arca08 
      ),
      composicion AS (
        SELECT c.ESTC25, c.ESTM07, c.ESTC26, c.ESTE06, 
          TRIM(cn.COND35) AS CMPCDC1, TRIM(cn.COND36) AS CMPCDC2, TRIM(cn.COND37) AS CMPCDC3
        FROM LBPRDDAT/esta2001 c
        INNER JOIN LBPRDDAT/con589 cn
          ON cn.CON682 = c.ESTC26 AND cn.CON681 = c.ESTC25 AND cn.CONM41 = c.ESTM07
        LEFT JOIN LBPRDDAT/esta2001 b
          ON c.ESTE06 = b.ESTE06 AND c.ESTM07 = b.ESTM07 AND b.ESTC26 < c.ESTC26
        WHERE b.ESTE06 IS NULL
      ),
      clasificacion AS ( 
        SELECT e.CODCIA AS CCODCIA, e.ESTILO AS CESTILO, e.CODCL1, e.CODCL2,
          TRIM(c1.DESCLA) AS CLSIF1, TRIM(c2.DESCLA) AS CLSIF2 
        FROM LBPRDDAT/LO1979 e
        INNER JOIN LBPRDDAT/LO1978 c1 ON c1.CODCLA = e.CODCL1 AND c1.CODCIA = e.CODCIA
        LEFT JOIN LBPRDDAT/LO1978 c2 ON c2.CODCLA = e.CODCL2 AND c2.CODCIA = e.CODCIA
      ),     
      tipoInventario AS (
        SELECT TIPC28, TIPC29, TRIM(TIPD31) AS INVDESC FROM LBPRDDAT/tipa39
      ), 
      descuento AS (
        SELECT CODCIA, ESTILO, PORDES FROM LBPRDDAT/lo0299 WHERE CODCL1 = 99 AND CODCL2 = 9999
      ),
      productos AS (
        SELECT 
          ps.MAEC12 AS CODCIA, ps.MARCA, m.MARCADES, ps.ESTILO, 
          ${config.filtrara} ps.SALDO, d.PORDES AS DESCUENTO, ps.MAETIP, g.ESTDSC,
          cm.ESTC26, cm.CMPCDC1, cm.CMPCDC2, cm.CMPCDC3,
          cl.CODCL1, cl.CODCL2, cl.CLSIF1, cl.CLSIF2, ps.MAEENE, ti.INVDESC,
          ${config.caseInv}
        FROM productos_con_saldo ps 
        LEFT JOIN genero g ON g.ARCTI2 = ps.MAETIP 
        LEFT JOIN marca m ON m.DESCOD = ps.MAEC12 AND m.DESCO1 = ps.MARCA 
        LEFT JOIN composicion cm ON cm.ESTC25 = ps.MAEC12 AND cm.ESTM07 = ps.MARCA AND cm.ESTE06 = ps.ESTILO 
        LEFT JOIN clasificacion cl ON cl.CCODCIA = ps.MAEC12 AND cl.CESTILO = ps.ESTILO 
        LEFT JOIN tipoInventario ti ON ti.TIPC28 = ps.MAEC12 AND ti.TIPC29 = ps.MAEENE 
        LEFT JOIN descuento d ON ps.MAEC12 = d.CODCIA AND ps.ESTILO = d.ESTILO
      ),
      costos AS ( 
        SELECT CODCIA, MARCA, ESTILO, ${config.filtrara} AVG(FLOAT(COSTOT)) AS COSTOT
        FROM LBPRDDAT/LO2477 GROUP BY CODCIA, MARCA, ${config.filtrara} ESTILO
          ),
          precios_costos AS (
            SELECT ps.*, c.COSTOT, pb.PRECIO1, pb.PRECIO2,
              ROUND((pb.PRECIO1 / ${responseFactor}), 4) AS PRECOMP,
              (c.COSTOT / 12) AS TOTCOS,
              ROUND(FLOAT((c.COSTOT / 12)) / FLOAT(${responseFactor}), 4) AS TOTCOSCOMP
            FROM precios_base pb
            JOIN productos ps ON pb.ESTILO = ps.ESTILO ${config.precioCostoA}
            JOIN costos c ON pb.ESTILO = c.ESTILO ${config.precioCostoB}
            WHERE pb.PRECIO1 > 0 AND pb.PRECIO2 > 0
          ),
      datos_calculados AS (
        SELECT pc.*,
          (PRECIO2 - PRECOMP) AS DIFERENCIA,
          ROUND(((PRECIO1 - TOTCOS) / CAST(TOTCOS AS DECIMAL(15,4))) * 100, 4) AS PORCE1,
          ROUND(((PRECIO2 - TOTCOSCOMP) / CAST(TOTCOSCOMP AS DECIMAL(15,4))) * 100, 4) AS PORCE2,
          (PRECIO2 - TOTCOSCOMP) AS UTILIDAD_ANTES_ISR,
          ROUND((PRECIO2 * 0.02), 4) AS ISR,
          ROUND((PRECIO2 - TOTCOSCOMP) - (PRECIO2 * 0.02), 4) AS UTILIDAD_DESPUES_ISR,
          ROUND(((PRECIO2 - TOTCOSCOMP) / PRECIO2) * 100, 4) AS MARGEN_ANTES_ISR,
          ROUND((((PRECIO2 - TOTCOSCOMP) - (PRECIO2 * 0.02)) / PRECIO2) * 100, 4) AS MARGEN_DESPUES_ISR
        FROM precios_costos as pc
      )
      SELECT * FROM (
        SELECT dt.*, ROW_NUMBER() OVER (${config.orderSearch}) AS ROWNUMBER, COUNT(*) OVER() AS TOTALROWS
        FROM datos_calculados dt
      ) sub
      
    `;

    return { sql, draw };
  }

  // 2. FUNCIÓN PARA FORMATEAR LOS DATOS 
  public formatProductRecords(rows: any[]) {
    return rows.map((row) => {
      // Prevenir TypeError: Do not know how to serialize a BigInt
      for (const key in row) {
        if (typeof row[key] === 'bigint') {
          row[key] = Number(row[key]);
        }
      }

      // Calculando los márgenes
      const precio1 = Number(row.PRECIO1) || 0;
      const precio2 = Number(row.PRECIO2) || 0;
      const totcos = Number(row.TOTCOS) || 0;
      const totcoscomp = Number(row.TOTCOSCOMP) || 0;

      // Lógica para MARANTL y MARDESL (L)
      const ganancia1 = precio1 - totcos;
      const isr1 = precio1 * 0.02;
      const gananciaReal1 = ganancia1 - isr1;
      const marantl = precio1 !== 0 ? (ganancia1 / precio1) * 100 : 0;
      const mardesl = precio1 !== 0 ? (gananciaReal1 / precio1) * 100 : 0;

      // Lógica para MARANTD y MARDESD (USD)
      const ganancia2 = precio2 - totcoscomp;
      const isr2 = precio2 * 0.02;
      const gananciaReal2 = ganancia2 - isr2;
      const marantd = precio2 !== 0 ? (ganancia2 / precio2) * 100 : 0;
      const mardesd = precio2 !== 0 ? (gananciaReal2 / precio2) * 100 : 0;

      return {
        ...row,
        ESTILO: row.ESTILO?.trim() || '',
        COLOR: row.COLOR?.trim() || '',
        TALLA: row.TALLA?.trim() || '',
        CLSIF1: row.CLSIF1?.trim() || '',
        CLSIF2: row.CLSIF2?.trim() || '',
        ESTDSC: row.ESTDSC?.trim() || '',
        CMPCDC1: row.CMPCDC1?.trim() || '',
        CMPCDC2: row.CMPCDC2?.trim() || '',
        CMPCDC3: row.CMPCDC3?.trim() || '',

        PRECIO1: Number(precio1.toFixed(2)),
        PRECOMP: Number(parseFloat(row.PRECOMP || 0).toFixed(2)),
        PRECIO2: Number(precio2.toFixed(2)),
        DIFERENCIA: Number(parseFloat(row.DIFERENCIA || 0).toFixed(2)),
        TOTCOS: Number(totcos.toFixed(2)),
        TOTCOSCOMP: Number(totcoscomp.toFixed(2)),
        PORCE1: Number(parseFloat(row.PORCE1 || 0).toFixed(2)),
        PORCE2: Number(parseFloat(row.PORCE2 || 0).toFixed(2)),

        MARANTL: Number(marantl.toFixed(2)),
        MARDESL: Number(mardesl.toFixed(2)),
        MARANTD: Number(marantd.toFixed(2)),
        MARDESD: Number(mardesd.toFixed(2)),
      };
    });
  }
}
