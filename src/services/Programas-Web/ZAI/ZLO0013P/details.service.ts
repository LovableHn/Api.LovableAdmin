import { ColorTotal, DetalleRow } from '../../../../types/ZLO0013P/Listado/total.types';
import { DetailProcessedRowData } from '../../../../types/ZLO0013P/Detalles/detailRowData.types';
import { unidadesADocenas, parseDocenasConDecimales } from '../../../../utilities/numberFormat';
import { DetailSQLConditions } from '../../../../types/ZLO0013P/Detalles/detailConditios.types';

export class ZLO0013PDetailsService {

    /**
     * Construye las condiciones SQL para el filtro de marca
     */
    buildMarcaCondition(marca: string): { marcaCondition: string; marca2: string; numar2: string; numar3: string; nunmar: string } {
        if (marca !== '0' && marca !== '') {
            return {
                marcaCondition: ` PL.MARCA='${marca}'`,
                marca2: ` AND PL.MARCA='${marca}'`,
                numar2: marca,
                numar3: ` AND DE0MA1='${marca}'`,
                nunmar: `AND HISM10 = ${marca}`
            };
        }
        return {
            marcaCondition: ` PL.MARCA>0`,
            marca2: ` AND PL.MARCA>0`,
            numar2: '',
            numar3: '',
            nunmar: ''
        };
    }

    /**
     * Construye la condición SQL para el filtro de inventarios
     */
    buildInventariosCondition(inventarios: string): string {
        if (inventarios === '1') {
            return ` AND PL.TIPINV=1`;
        } else if (inventarios === '2') {
            return ` AND PL.TIPINV=2`;
        }
        return '';
    }

    /**
     * Construye la condición SQL para el filtro de clasificación
     */
    buildClasificacionCondition(clasificacion: string): string {
        if (clasificacion === '1') {
            return ` AND NOT EXISTS (SELECT 1 FROM LBPRDDAT/LO0124 AS CLA WHERE CLA.CIA = PL.CODCIA AND CLA.MARCA = PL.MARCA AND CLA.ESTILO = PL.ESTILO AND CLA.COLOR = PL.COLOR )`;
        } else if (clasificacion === '2') {
            return ` AND EXISTS (SELECT 1 FROM LBPRDDAT/LO0124 AS CLA WHERE CLA.CIA = PL.CODCIA AND CLA.MARCA = PL.MARCA AND CLA.ESTILO = PL.ESTILO AND CLA.COLOR = PL.COLOR)`;
        }
        return '';
    }

    /**
     * Construye las condiciones SQL para el filtro de repro
     */
    buildReproCondition(repro: string): { nrsql: string; sqlr2: string } {
        if (repro === '1') {
            return { nrsql: 'INNER', sqlr2: '' };
        } else if (repro === '2') {
            return {
                nrsql: 'LEFT',
                sqlr2: `AND NOT EXISTS (SELECT * FROM LBPRDDAT/LO1046 AS PR WHERE PR.CODCIA = PL.CODCIA AND PR.ESTILO = PL.ESTILO AND PR.COLOR = PL.COLOR AND PR.TALLA = PL.TALLA)`
            };
        }
        return { nrsql: 'LEFT', sqlr2: '' };
    }

    /**
     * Construye la condición SQL para el filtro
     */
    buildFiltroCondition(filtro: string): { filtrado: string; sqlr2: string } {
        if (filtro === '1') {
            return { filtrado: `AND PL.LEATIE<=7`, sqlr2: '' };
        } else if (filtro === '2') {
            return { filtrado: `AND PL.LEATIE>7`, sqlr2: '' };
        }
        return { filtrado: '', sqlr2: '' };
    }

    /**
     * Construye las condiciones SQL para el filtro de plan
     */
    buildPlanCondition(
        plan: string,
        numar2: string,
        marca2: string,
        marcaCondition: string
    ): { planeacion: string; adicion: string; marcaCondition: string; marca2: string } | null {
        if (plan === '1') {
            if (!numar2 || numar2 === '') {
                return null; // Error: marca requerida
            }
            const now = new Date();
            const year = now.getFullYear();
            const month = now.getMonth() + 1;
            const adicion = `INNER JOIN (SELECT CIA, ANOPRO, MESPRO, MARCA, ESTILO, COLOR, TALLA, LOGO, TIPINV, UPRMEN, PRIORI, LEATIM, BULTOT FROM lbprddat/lo0377 WHERE MARCA=${numar2} AND PRIORI=1 AND ANOPRO=${year} AND MESPRO=${month}) AS PV ON PV.CIA = PL.CODCIA AND PV.ESTILO = PL.ESTILO AND PV.COLOR = PL.COLOR AND PV.TALLA = PL.TALLA AND PV.MARCA = PL.MARCA`;
            const planeacion = `AND PV.PRIORI=1 AND PV.ANOPRO=${year} AND PV.MESPRO=${month}${marca2}`;
            return { planeacion, adicion, marcaCondition, marca2 };
        } else if (plan === '2' || plan === '3') {
            return {
                planeacion: '',
                adicion: '',
                marcaCondition: `PL.MARCA=0`,
                marca2: ''
            };
        }
        return { planeacion: '', adicion: '', marcaCondition, marca2: '' };
    }

    /**
     * Construye las cláusulas ORDER BY
     */
    buildOrderByClause(orden: string): { orderByClause: string; rowNumberOrderBy: string } {
        if (orden === '1') {
            return {
                orderByClause: ` ORDER BY MARCA,ESTILO,COLOR,TALLA`,
                rowNumberOrderBy: `ORDER BY P.MARCA,P.ESTILO,P.COLOR,P.TALLA`
            };
        }
        return {
            orderByClause: ` ORDER BY MARCA,ESTILO,TALLA`,
            rowNumberOrderBy: `ORDER BY P.MARCA,P.ESTILO,P.TALLA`
        };
    }

    /**
     * Construye la consulta SQL completa
     */
    buildSQLQuery(
        conditions: DetailSQLConditions,
        searchValPadded: string,
        anoactual: string,
        cadenaCodcia: string,
        compania: string
    ): string {
        const nunmarCondition = conditions.nunmar ? ` ${conditions.nunmar}` : '';
        // Determinar qué tabla usar según searchValPadded
        const usarMAEAR2 = compania !== '4';
        const tablaPlaneacion = usarMAEAR2 ? 'LBPRDDAT/MAEAR2' : 'LBPRDDAT/LO0164';

        // Mapeo de columnas según la tabla usada
        const colCODCIA = usarMAEAR2 ? 'PL.MAEC12' : 'PL.CODCIA';
        const colESTILO = usarMAEAR2 ? 'PL.MAECOD' : 'PL.ESTILO';
        const colCOLOR = usarMAEAR2 ? 'PL.MAECOL' : 'PL.COLOR';
        const colTALLA = usarMAEAR2 ? 'PL.MAETA1' : 'PL.TALLA';
        const colTIPINV = usarMAEAR2 ? 'PL.MAEENE' : 'PL.TIPINV';

        // Columnas que no existen en MAEAR2 se ponen como 0
        const colUNIVAA = usarMAEAR2 ? '0' : 'PL.UNIVAA';
        const colUPRMAC = usarMAEAR2 ? '0' : 'PL.UPRMAC';
        const colNUMMES = usarMAEAR2 ? '0' : 'PL.NUMMES';
        const colUVENRE = usarMAEAR2 ? '0' : 'PL.UVENRE';
        const colUVNRPR = usarMAEAR2 ? '0' : 'PL.UVNRPR';
        const colINVAPA = usarMAEAR2 ? '0' : 'PL.INVAPA';
        const colINVPTE = usarMAEAR2 ? '0' : 'PL.INVPTE';

        // Para MARCA, asumimos que existe en ambas tablas con el mismo nombre
        // Si no existe en MAEAR2, necesitaríamos mapearlo también
        const colMARCA = usarMAEAR2 ? 'PL.MAEMAR' : 'PL.MARCA';

        // Construir condición de inventarios con los nombres correctos de columnas
        let inventariosCondition = '';
        if (conditions.inventariosCondition) {
            inventariosCondition = conditions.inventariosCondition.replace('PL.TIPINV', colTIPINV);
        }

        // Construir condición de clasificación con los nombres correctos de columnas
        let clasificacionCondition = '';
        if (conditions.clasificacionCondition) {
            if (conditions.clasificacionCondition.includes('NOT EXISTS')) {
                clasificacionCondition = ` AND NOT EXISTS (SELECT 1 FROM LBPRDDAT/LO0124 AS CLA WHERE CLA.CIA = ${colCODCIA} AND CLA.MARCA = ${colMARCA} AND CLA.ESTILO = ${colESTILO} AND CLA.COLOR = ${colCOLOR} )`;
            } else if (conditions.clasificacionCondition.includes('EXISTS')) {
                clasificacionCondition = ` AND EXISTS (SELECT 1 FROM LBPRDDAT/LO0124 AS CLA WHERE CLA.CIA = ${colCODCIA} AND CLA.MARCA = ${colMARCA} AND CLA.ESTILO = ${colESTILO} AND CLA.COLOR = ${colCOLOR})`;
            }
        }

        // Construir condición sqlr2 (repro) con los nombres correctos de columnas
        let sqlr2Condition = '';
        if (conditions.sqlr2 && conditions.sqlr2.includes('NOT EXISTS')) {
            sqlr2Condition = ` AND NOT EXISTS (SELECT * FROM LBPRDDAT/LO1046 AS PR WHERE PR.CODCIA = ${colCODCIA} AND PR.ESTILO = ${colESTILO} AND PR.COLOR = ${colCOLOR} AND PR.TALLA = ${colTALLA})`;
        }

        const sql = `WITH Informacion_Planeacion AS (
            SELECT 
                ${colCODCIA} AS CODCIA, 
                ${colMARCA} AS MARCA, 
                ${colESTILO} AS ESTILO, 
                ${colCOLOR} AS COLOR, 
                ${colTALLA} AS TALLA,
                COALESCE(
                    CASE WHEN PR.ESTILO IS NOT NULL THEN 'NR' END,
                    CASE ${colTIPINV} WHEN 1 THEN 'L' WHEN 2 THEN 'D' ELSE 'O' END
                ) AS TIPINV,
                ${colUNIVAA} AS UNIVAA, 
                ${colUPRMAC} AS UPRMAC, 
                ${colNUMMES} AS NUMMES, 
                ${colUVENRE} AS UVENRE, 
                ${colUVNRPR} AS UVNRPR,
                ${colINVAPA} AS INVAPA, 
                ${colINVPTE} AS INVPTE
            FROM ${tablaPlaneacion} PL
            ${conditions.nrsql} JOIN LBPRDDAT/LO1046 PR 
            ON PR.CODCIA = ${colCODCIA}
            AND PR.ESTILO = ${colESTILO}
            AND PR.COLOR = ${colCOLOR}
            AND PR.TALLA = ${colTALLA}
            WHERE ${colESTILO} = '${searchValPadded}'
            ${inventariosCondition}
        ),

        Estilo_Marca AS (
            SELECT 
                HISM10 AS MARCA,
                HIS034 AS ESTILO,
                HIS036 AS COLOR,
                HISTA4 AS TALLA,
                SUM(CASE WHEN HISME9 = 1  THEN HISCA6 ELSE 0 END) AS M1,
                SUM(CASE WHEN HISME9 = 2  THEN HISCA6 ELSE 0 END) AS M2,
                SUM(CASE WHEN HISME9 = 3  THEN HISCA6 ELSE 0 END) AS M3,
                SUM(CASE WHEN HISME9 = 4  THEN HISCA6 ELSE 0 END) AS M4,
                SUM(CASE WHEN HISME9 = 5  THEN HISCA6 ELSE 0 END) AS M5,
                SUM(CASE WHEN HISME9 = 6  THEN HISCA6 ELSE 0 END) AS M6,
                SUM(CASE WHEN HISME9 = 7  THEN HISCA6 ELSE 0 END) AS M7,
                SUM(CASE WHEN HISME9 = 8  THEN HISCA6 ELSE 0 END) AS M8,
                SUM(CASE WHEN HISME9 = 9  THEN HISCA6 ELSE 0 END) AS M9,
                SUM(CASE WHEN HISME9 = 10 THEN HISCA6 ELSE 0 END) AS M10,
                SUM(CASE WHEN HISME9 = 11 THEN HISCA6 ELSE 0 END) AS M11,
                SUM(CASE WHEN HISME9 = 12 THEN HISCA6 ELSE 0 END) AS M12
            FROM LBPRDDAT/HISA3296
            WHERE HIS034 = '${searchValPadded}'
            ${nunmarCondition}
            AND HISA50 = ${anoactual}
            AND HIS037 = 1
            GROUP BY HISM10, HIS034, HIS036, HISTA4, HIS037, HISA50
        ),

        Estilo_PV AS (
            SELECT 
                DE0MA1 AS MARCA,
                DE0C50 AS ESTILO,
                DE0C75 AS COLOR,
                DE0TA7 AS TALLA,
                SUM(PV1) AS PV1,
                SUM(PV2) AS PV2,
                SUM(PV3) AS PV3,
                SUM(PV4) AS PV4,
                SUM(PV5) AS PV5,
                SUM(PV6) AS PV6,
                SUM(PV7) AS PV7,
                SUM(PV8) AS PV8,
                SUM(PV9) AS PV9,
                SUM(PV10) AS PV10,
                SUM(PV11) AS PV11,
                SUM(PV12) AS PV12
            FROM (
                SELECT 
                    DE0MA1, DE0C50, DE0C75, DE0TA7,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}01%' THEN DE0CA7 END AS PV1,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}02%' THEN DE0CA7 END AS PV2,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}03%' THEN DE0CA7 END AS PV3,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}04%' THEN DE0CA7 END AS PV4,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}05%' THEN DE0CA7 END AS PV5,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}06%' THEN DE0CA7 END AS PV6,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}07%' THEN DE0CA7 END AS PV7,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}08%' THEN DE0CA7 END AS PV8,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}09%' THEN DE0CA7 END AS PV9,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}10%' THEN DE0CA7 END AS PV10,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}11%' THEN DE0CA7 END AS PV11,
                    CASE WHEN DE0FE8 LIKE '%${anoactual}12%' THEN DE0CA7 END AS PV12
                FROM LBPRDDAT/DE006898
                WHERE DE0FE8 LIKE '%${anoactual}%'
                ${conditions.numar3}
                AND DE0C50 = '${searchValPadded}'
                AND DE0C49 = 1
            ) sub
            GROUP BY DE0MA1, DE0C50, DE0C75, DE0TA7
        )

        SELECT *
        FROM (
            SELECT 
                ROW_NUMBER() OVER (${conditions.rowNumberOrderBy}) AS RowNum,
                P.*,
                M.M1 AS M1,
                M.M2 AS M2,
                M.M3 AS M3,
                M.M4 AS M4,
                M.M5 AS M5,
                M.M6 AS M6,
                M.M7 AS M7,
                M.M8 AS M8,
                M.M9 AS M9,
                M.M10 AS M10,
                M.M11 AS M11,
                M.M12 AS M12,
                PV.PV1 AS PV1,
                PV.PV2 AS PV2,
                PV.PV3 AS PV3,
                PV.PV4 AS PV4,
                PV.PV5 AS PV5,
                PV.PV6 AS PV6,
                PV.PV7 AS PV7,
                PV.PV8 AS PV8,
                PV.PV9 AS PV9,
                PV.PV10 AS PV10,
                PV.PV11 AS PV11,
                PV.PV12 AS PV12
            FROM Informacion_Planeacion P
            LEFT JOIN Estilo_Marca M 
                ON M.MARCA = P.MARCA 
                AND M.ESTILO = P.ESTILO 
                AND M.COLOR  = P.COLOR 
                AND M.TALLA  = P.TALLA
            LEFT JOIN Estilo_PV PV
                ON PV.MARCA = P.MARCA 
                AND PV.ESTILO = P.ESTILO 
                AND PV.COLOR  = P.COLOR 
                AND PV.TALLA  = P.TALLA
            WHERE P.ESTILO = '${searchValPadded}'
            
            ${clasificacionCondition} ${conditions.filtrado ? conditions.filtrado : ''}
            ${sqlr2Condition} ${conditions.marca2} ${conditions.planeacion}
            
            GROUP BY P.CODCIA, P.MARCA, P.ESTILO, PR.ESTILO, P.COLOR, P.TALLA, P.TIPINV, UNIVAA, UPRMAC, NUMMES, UVENRE, UVNRPR, INVAPA, UPRMAC, NUMMES, INVAPA, INVPTE,
            M1,M2,M3,M4,M5,M6,M7,M8,M9,M10,M11,M12,
            PV.PV1,PV.PV2,PV.PV3,PV.PV4,PV.PV5,PV.PV6,PV.PV7,PV.PV8,PV.PV9,PV.PV10,PV.PV11,PV.PV12
        ) T
        ${conditions.orderByClause}`;

        return sql;
    }

    /**
     * 
     */
    formatValue(value: number): number | string {
        return value === 0 ? '' : value;
    }

    /**
     * Procesa una fila de datos y la formatea
     */
    processRow(row: DetalleRow): DetailProcessedRowData {
        // Calcular valores numéricos una sola vez
        // Aplicar conversión de unidades a docenas antes de dividir por 100
        const univaa = unidadesADocenas(parseFloat(String(row.UNIVAA || 0)));
        const uprmac = unidadesADocenas(parseFloat(String(row.UPRMAC || 0)));
        const nummes = parseFloat(String(row.NUMMES || 0));
        const uvenre = unidadesADocenas(parseFloat(String(row.UVENRE || 0)));
        const uvnrpr = unidadesADocenas(parseFloat(String(row.UVNRPR || 0)));
        const invapa = unidadesADocenas(parseFloat(String(row.INVAPA || 0)));
        const invpte = unidadesADocenas(parseFloat(String(row.INVPTE || 0)));

        const v1 = parseDocenasConDecimales(parseFloat(String(row.V1 || 0)));
        const v2 = parseDocenasConDecimales(parseFloat(String(row.V2 || 0)));
        const v3 = parseDocenasConDecimales(parseFloat(String(row.V3 || 0)));
        const v4 = parseDocenasConDecimales(parseFloat(String(row.V4 || 0)));
        const v5 = parseDocenasConDecimales(parseFloat(String(row.V5 || 0)));
        const v6 = parseDocenasConDecimales(parseFloat(String(row.V6 || 0)));
        const v7 = parseDocenasConDecimales(parseFloat(String(row.V7 || 0)));
        const v8 = parseDocenasConDecimales(parseFloat(String(row.V8 || 0)));
        const v9 = parseDocenasConDecimales(parseFloat(String(row.V9 || 0)));
        const v10 = parseDocenasConDecimales(parseFloat(String(row.V10 || 0)));
        const v11 = parseDocenasConDecimales(parseFloat(String(row.V11 || 0)));
        const v12 = parseDocenasConDecimales(parseFloat(String(row.V12 || 0)));

        const pv1 = parseDocenasConDecimales(parseFloat(String(row.PV1 || 0)));
        const pv2 = parseDocenasConDecimales(parseFloat(String(row.PV2 || 0)));
        const pv3 = parseDocenasConDecimales(parseFloat(String(row.PV3 || 0)));
        const pv4 = parseDocenasConDecimales(parseFloat(String(row.PV4 || 0)));
        const pv5 = parseDocenasConDecimales(parseFloat(String(row.PV5 || 0)));
        const pv6 = parseDocenasConDecimales(parseFloat(String(row.PV6 || 0)));
        const pv7 = parseDocenasConDecimales(parseFloat(String(row.PV7 || 0)));
        const pv8 = parseDocenasConDecimales(parseFloat(String(row.PV8 || 0)));
        const pv9 = parseDocenasConDecimales(parseFloat(String(row.PV9 || 0)));
        const pv10 = parseDocenasConDecimales(parseFloat(String(row.PV10 || 0)));
        const pv11 = parseDocenasConDecimales(parseFloat(String(row.PV11 || 0)));
        const pv12 = parseDocenasConDecimales(parseFloat(String(row.PV12 || 0)));

        // Valores para totales (parseados con parseDocenasConDecimales)
        const v1Total = parseDocenasConDecimales(parseFloat(String(row.V1 || 0)));
        const v2Total = parseDocenasConDecimales(parseFloat(String(row.V2 || 0)));
        const v3Total = parseDocenasConDecimales(parseFloat(String(row.V3 || 0)));
        const v4Total = parseDocenasConDecimales(parseFloat(String(row.V4 || 0)));
        const v5Total = parseDocenasConDecimales(parseFloat(String(row.V5 || 0)));
        const v6Total = parseDocenasConDecimales(parseFloat(String(row.V6 || 0)));
        const v7Total = parseDocenasConDecimales(parseFloat(String(row.V7 || 0)));
        const v8Total = parseDocenasConDecimales(parseFloat(String(row.V8 || 0)));
        const v9Total = parseDocenasConDecimales(parseFloat(String(row.V9 || 0)));
        const v10Total = parseDocenasConDecimales(parseFloat(String(row.V10 || 0)));
        const v11Total = parseDocenasConDecimales(parseFloat(String(row.V11 || 0)));
        const v12Total = parseDocenasConDecimales(parseFloat(String(row.V12 || 0)));
        const pv1Total = parseDocenasConDecimales(parseFloat(String(row.PV1 || 0)));
        const pv2Total = parseDocenasConDecimales(parseFloat(String(row.PV2 || 0)));
        const pv3Total = parseDocenasConDecimales(parseFloat(String(row.PV3 || 0)));
        const pv4Total = parseDocenasConDecimales(parseFloat(String(row.PV4 || 0)));
        const pv5Total = parseDocenasConDecimales(parseFloat(String(row.PV5 || 0)));
        const pv6Total = parseDocenasConDecimales(parseFloat(String(row.PV6 || 0)));
        const pv7Total = parseDocenasConDecimales(parseFloat(String(row.PV7 || 0)));
        const pv8Total = parseDocenasConDecimales(parseFloat(String(row.PV8 || 0)));
        const pv9Total = parseDocenasConDecimales(parseFloat(String(row.PV9 || 0)));
        const pv10Total = parseDocenasConDecimales(parseFloat(String(row.PV10 || 0)));
        const pv11Total = parseDocenasConDecimales(parseFloat(String(row.PV11 || 0)));
        const pv12Total = parseDocenasConDecimales(parseFloat(String(row.PV12 || 0)));

        // Limpiar y formatear campos
        const processedRow: any = {
            CODCIA: String(row.CODCIA || '').trim(),
            MARCA: String(row.MARCA || '').trim(),
            ESTILO: String(row.ESTILO || '').trim(),
            COLOR: String(row.COLOR || '').trim(),
            TALLA: String(row.TALLA || '').trim(),
            TIPINV: String(row.TIPINV || '').trim(),
            UNIVAA: this.formatValue(univaa),
            UPRMAC: this.formatValue(uprmac),
            NUMMES: nummes === 0 ? '' : nummes,
            UVENRE: this.formatValue(uvenre),
            UVNRPR: this.formatValue(uvnrpr),
            INVAPA: this.formatValue(invapa),
            INVPTE: this.formatValue(invpte),
            V1: this.formatValue(v1),
            V2: this.formatValue(v2),
            V3: this.formatValue(v3),
            V4: this.formatValue(v4),
            V5: this.formatValue(v5),
            V6: this.formatValue(v6),
            V7: this.formatValue(v7),
            V8: this.formatValue(v8),
            V9: this.formatValue(v9),
            V10: this.formatValue(v10),
            V11: this.formatValue(v11),
            V12: this.formatValue(v12),
            PV1: this.formatValue(pv1),
            PV2: this.formatValue(pv2),
            PV3: this.formatValue(pv3),
            PV4: this.formatValue(pv4),
            PV5: this.formatValue(pv5),
            PV6: this.formatValue(pv6),
            PV7: this.formatValue(pv7),
            PV8: this.formatValue(pv8),
            PV9: this.formatValue(pv9),
            PV10: this.formatValue(pv10),
            PV11: this.formatValue(pv11),
            PV12: this.formatValue(pv12),
            ROWNUM: parseInt(String(row.ROWNUM || 0)),
        };

        return {
            processedRow,
            color: processedRow.COLOR,
            rowCount: processedRow.ROWNUM,
            univaa,
            uprmac,
            uvenre,
            uvnrpr,
            invapa,
            invpte,
            v1Total,
            v2Total,
            v3Total,
            v4Total,
            v5Total,
            v6Total,
            v7Total,
            v8Total,
            v9Total,
            v10Total,
            v11Total,
            v12Total,
            pv1Total,
            pv2Total,
            pv3Total,
            pv4Total,
            pv5Total,
            pv6Total,
            pv7Total,
            pv8Total,
            pv9Total,
            pv10Total,
            pv11Total,
            pv12Total,
        };
    }

    /**
     * Formatea los totales de color aplicando subcon
     */
    formatColorTotal(colorTotal: ColorTotal): void {
        colorTotal.UNIVAA = parseFloat(colorTotal.UNIVAA.toString());
        colorTotal.UPRMAC = parseFloat(colorTotal.UPRMAC.toString());
        colorTotal.UVENRE = parseFloat(colorTotal.UVENRE.toString());
        colorTotal.INVAPA = parseFloat(colorTotal.INVAPA.toString());
        colorTotal.INVPTE = parseFloat(colorTotal.INVPTE.toString());
        colorTotal.V1 = parseFloat(colorTotal.V1.toString());
        colorTotal.V2 = parseFloat(colorTotal.V2.toString());
        colorTotal.V3 = parseFloat(colorTotal.V3.toString());
        colorTotal.V4 = parseFloat(colorTotal.V4.toString());
        colorTotal.V5 = parseFloat(colorTotal.V5.toString());
        colorTotal.V6 = parseFloat(colorTotal.V6.toString());
        colorTotal.V7 = parseFloat(colorTotal.V7.toString());
        colorTotal.V8 = parseFloat(colorTotal.V8.toString());
        colorTotal.V9 = parseFloat(colorTotal.V9.toString());
        colorTotal.V10 = parseFloat(colorTotal.V10.toString());
        colorTotal.V11 = parseFloat(colorTotal.V11.toString());
        colorTotal.V12 = parseFloat(colorTotal.V12.toString());
        colorTotal.PV1 = parseFloat(colorTotal.PV1.toString());
        colorTotal.PV2 = parseFloat(colorTotal.PV2.toString());
        colorTotal.PV3 = parseFloat(colorTotal.PV3.toString());
        colorTotal.PV4 = parseFloat(colorTotal.PV4.toString());
        colorTotal.PV5 = parseFloat(colorTotal.PV5.toString());
        colorTotal.PV6 = parseFloat(colorTotal.PV6.toString());
        colorTotal.PV7 = parseFloat(colorTotal.PV7.toString());
        colorTotal.PV8 = parseFloat(colorTotal.PV8.toString());
        colorTotal.PV9 = parseFloat(colorTotal.PV9.toString());
        colorTotal.PV10 = parseFloat(colorTotal.PV10.toString());
        colorTotal.PV11 = parseFloat(colorTotal.PV11.toString());
        colorTotal.PV12 = parseFloat(colorTotal.PV12.toString());
    }

    /**
     * Acumula los valores de una fila en el total del color
     */
    accumulateColorTotal(
        colorTotal: ColorTotal,
        rowData: DetailProcessedRowData
    ): void {
        colorTotal.ROWNUM = rowData.rowCount;
        colorTotal.UNIVAA += rowData.univaa;
        colorTotal.UPRMAC += rowData.uprmac;
        colorTotal.UVENRE += rowData.uvenre;
        colorTotal.UVNRPR += rowData.uvnrpr;
        colorTotal.INVAPA += rowData.invapa;
        colorTotal.INVPTE += rowData.invpte;
        colorTotal.V1 += rowData.v1Total;
        colorTotal.V2 += rowData.v2Total;
        colorTotal.V3 += rowData.v3Total;
        colorTotal.V4 += rowData.v4Total;
        colorTotal.V5 += rowData.v5Total;
        colorTotal.V6 += rowData.v6Total;
        colorTotal.V7 += rowData.v7Total;
        colorTotal.V8 += rowData.v8Total;
        colorTotal.V9 += rowData.v9Total;
        colorTotal.V10 += rowData.v10Total;
        colorTotal.V11 += rowData.v11Total;
        colorTotal.V12 += rowData.v12Total;
        colorTotal.PV1 += rowData.pv1Total;
        colorTotal.PV2 += rowData.pv2Total;
        colorTotal.PV3 += rowData.pv3Total;
        colorTotal.PV4 += rowData.pv4Total;
        colorTotal.PV5 += rowData.pv5Total;
        colorTotal.PV6 += rowData.pv6Total;
        colorTotal.PV7 += rowData.pv7Total;
        colorTotal.PV8 += rowData.pv8Total;
        colorTotal.PV9 += rowData.pv9Total;
        colorTotal.PV10 += rowData.pv10Total;
        colorTotal.PV11 += rowData.pv11Total;
        colorTotal.PV12 += rowData.pv12Total;
    }

    /**
     * Crea un nuevo total de color inicializado con los valores de la fila
     */
    private createInitialColorTotal(
        processedRow: any,
        color: string,
        rowData: DetailProcessedRowData
    ): ColorTotal {
        return {
            ROWNUM: rowData.rowCount,
            MARCA: processedRow.MARCA,
            ESTILO: processedRow.ESTILO,
            COLOR: color,
            TALLA: '',
            TIPINV: 'TOTALC',
            CODCAT: '',
            UNIVAA: rowData.univaa,
            UPRMAC: rowData.uprmac,
            NUMMES: '',
            UVENRE: rowData.uvenre,
            UVNRPR: rowData.uvnrpr,
            INVAPA: rowData.invapa,
            INVPTE: rowData.invpte,
            V1: rowData.v1Total,
            V2: rowData.v2Total,
            V3: rowData.v3Total,
            V4: rowData.v4Total,
            V5: rowData.v5Total,
            V6: rowData.v6Total,
            V7: rowData.v7Total,
            V8: rowData.v8Total,
            V9: rowData.v9Total,
            V10: rowData.v10Total,
            V11: rowData.v11Total,
            V12: rowData.v12Total,
            PV1: rowData.pv1Total,
            PV2: rowData.pv2Total,
            PV3: rowData.pv3Total,
            PV4: rowData.pv4Total,
            PV5: rowData.pv5Total,
            PV6: rowData.pv6Total,
            PV7: rowData.pv7Total,
            PV8: rowData.pv8Total,
            PV9: rowData.pv9Total,
            PV10: rowData.pv10Total,
            PV11: rowData.pv11Total,
            PV12: rowData.pv12Total,
        };
    }

    /**
     * Crea una fila de total a partir de un total de color
     */
    private createTotalRow(colorTotal: ColorTotal, color: string): any {
        return {
            ROWNUM: colorTotal.ROWNUM,
            MARCA: colorTotal.MARCA,
            ESTILO: colorTotal.ESTILO,
            COLOR: color,
            TALLA: '',
            TIPINV: 'TOTALC',
            CODCAT: '',
            UNIVAA: colorTotal.UNIVAA,
            UPRMAC: colorTotal.UPRMAC,
            NUMMES: '',
            UVENRE: colorTotal.UVENRE,
            UVNRPR: colorTotal.UVNRPR,
            INVAPA: colorTotal.INVAPA,
            INVPTE: colorTotal.INVPTE,
            V1: colorTotal.V1,
            V2: colorTotal.V2,
            V3: colorTotal.V3,
            V4: colorTotal.V4,
            V5: colorTotal.V5,
            V6: colorTotal.V6,
            V7: colorTotal.V7,
            V8: colorTotal.V8,
            V9: colorTotal.V9,
            V10: colorTotal.V10,
            V11: colorTotal.V11,
            V12: colorTotal.V12,
            PV1: colorTotal.PV1,
            PV2: colorTotal.PV2,
            PV3: colorTotal.PV3,
            PV4: colorTotal.PV4,
            PV5: colorTotal.PV5,
            PV6: colorTotal.PV6,
            PV7: colorTotal.PV7,
            PV8: colorTotal.PV8,
            PV9: colorTotal.PV9,
            PV10: colorTotal.PV10,
            PV11: colorTotal.PV11,
            PV12: colorTotal.PV12,
        };
    }

    /**
     * Procesa los resultados y calcula totales por color
     */
    processResults(rows: DetalleRow[]): any[] {
        const arrayResult: any[] = [];
        const colorTotal: Record<string, ColorTotal> = {};
        let prevColor: string | null = null;
        let i = 0;

        for (const row of rows) {
            const rowData = this.processRow(row);
            arrayResult[i] = rowData.processedRow;

            // Si cambió el color y hay un color previo, agregar total del color anterior
            if (rowData.color !== prevColor && prevColor !== null) {
                i++;
                const prevColorTotal = colorTotal[prevColor];
                this.formatColorTotal(prevColorTotal);
                arrayResult[i] = prevColorTotal;
            }

            // Acumular totales por color
            if (colorTotal[rowData.color]) {
                this.accumulateColorTotal(colorTotal[rowData.color], rowData);
            } else {
                colorTotal[rowData.color] = this.createInitialColorTotal(
                    rowData.processedRow,
                    rowData.color,
                    rowData
                );
            }

            prevColor = rowData.color;
            i++;
        }

        // Agregar el último total de color si existe
        if (prevColor !== null) {
            const prevColorTotal = colorTotal[prevColor];
            this.formatColorTotal(prevColorTotal);
            const totalRow = this.createTotalRow(prevColorTotal, prevColor);
            arrayResult.push(totalRow);
        }

        // Ordenar por ROWNUM
        arrayResult.sort((a, b) => (a.ROWNUM || 0) - (b.ROWNUM || 0));

        return arrayResult;
    }
}