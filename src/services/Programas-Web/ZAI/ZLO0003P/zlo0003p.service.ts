import { connection } from '../../../../config/database';

export class ZLO0003PService {
    private cleanString(val: any): string {
        if (val === null || val === undefined) return '';
        return String(val).trim();
    }

    async listComarc(): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            const sql = 'SELECT * FROM LBPRDDAT/DESARC WHERE DESCOD=01';
            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                DESDES: this.cleanString(row.DESDES)
            }));

            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0003PService.listComarc:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listMarcasTiendas2(ano: string, mes: string, mes2: string, marca: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            let marcaFiltro = marca;
            if (marcaFiltro === '999') {
                marcaFiltro = '35,47,50,52,56,57,59,63,64,65,68,70,72,73,74,75,76,78,82,85,88,90,49,66,69,71,86,89,48,53,61,62,77,54,60,80,83,87,81,91';
            }

            const anoNum = Number(ano);
            const sql = `SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANVEN AS HONCANANO1, ANO1.VALVEN AS HONVALANO1,
                         ANO2.CANVEN AS HONCANANO2, ANO2.VALVEN AS HONVALANO2
                         FROM (
                             SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN
                             FROM (
                                 SELECT DESCO1, DESDES,
                                 COALESCE(FLOOR(((FLOOR(CANVEN)*12) + ROUND((CANVEN - FLOOR(CANVEN)) * 100))),0) AS CANVEN,
                                 COALESCE(VALVEN,0) AS VALVEN
                                 FROM LBPRDDAT/DESARC AS DESTABLA
                                 LEFT JOIN (
                                     SELECT CODCIA, ANOPRO, MESPRO, MARCA, CANVEN, VALVEN
                                     FROM LBPRDDAT/LO2234
                                     WHERE CODCIA IN (${marcaFiltro}) AND ANOPRO=${anoNum} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                 ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                 WHERE DESCOD=1 AND DESCO1<=950
                             ) AS T GROUP BY DESCO1, DESDES
                         ) AS ANO1
                         INNER JOIN (
                             SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN
                             FROM (
                                 SELECT DESCO1, DESDES,
                                 COALESCE(FLOOR(((FLOOR(CANVEN)*12) + ROUND((CANVEN - FLOOR(CANVEN)) * 100))),0) AS CANVEN,
                                 COALESCE(VALVEN,0) AS VALVEN
                                 FROM LBPRDDAT/DESARC AS DESTABLA
                                 LEFT JOIN (
                                     SELECT CODCIA, ANOPRO, MESPRO, MARCA, CANVEN, VALVEN
                                     FROM LBPRDDAT/LO2234
                                     WHERE CODCIA IN (${marcaFiltro}) AND ANOPRO=${anoNum - 1} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                 ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                 WHERE DESCOD=1 AND DESCO1<=950
                             ) AS T GROUP BY DESCO1, DESDES
                         ) AS ANO2 ON ANO1.MARCA = ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ORDER BY MARCA`;

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                MARCA: this.cleanString(row.MARCA),
                DESDES: this.cleanString(row.DESDES),
                HONCANANO1: this.cleanString(row.HONCANANO1),
                HONVALANO1: this.cleanString(row.HONVALANO1),
                HONCANANO2: this.cleanString(row.HONCANANO2),
                HONVALANO2: this.cleanString(row.HONVALANO2)
            }));

            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0003PService.listMarcasTiendas2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listMarcasTiendas(ano: string, mes: string, mes2: string, marca: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            const anoNum = Number(ano);
            const marcaFiltro = marca;

            const sql = `SELECT CODSEC.CODSEC, T1.CODCIA, COMARC.NOMCIA, MARCA, DESDES, HONCANANO1, HONVALANO1, HONCANANO2, HONVALANO2
                         FROM (
                             SELECT ANO1.CODCIA, ANO1.MARCA, ANO1.DESDES, ANO1.CANANO1 HONCANANO1, ANO1.VALANO1 HONVALANO1,
                             COALESCE(ANO2.CANANO1, 0) HONCANANO2, COALESCE(ANO2.VALANO1, 0) HONVALANO2
                             FROM (
                                 SELECT ANO1.CODCIA, ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                 FROM (
                                     SELECT CODCIA, MARCA, DESDES,
                                     FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                     FROM (
                                         SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/LO2234
                                             WHERE ANOPRO=${anoNum} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                             AND CODCIA IN (35,47,50,52,56,57,59,63,64,65,68,70,72,73,74,75,76,78,82,85,88,90,49,66,69,71,86,89,48,53,61,62,77,54,60,80,83,87,81,91)
                                         ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                         GROUP BY CODCIA, MARCA
                                     )
                                 ) ANO1
                             ) ANO1
                             LEFT JOIN (
                                 SELECT ANO1.CODCIA, ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                 FROM (
                                     SELECT CODCIA, MARCA, DESDES,
                                     FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                     FROM (
                                         SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/LO2234
                                             WHERE ANOPRO=${anoNum - 1} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                             AND CODCIA IN (35,47,50,52,56,57,59,63,64,65,68,70,72,73,74,75,76,78,82,85,88,90,49,66,69,71,86,89,48,53,61,62,77,54,60,80,83,87,81,91)
                                         ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                         GROUP BY CODCIA, MARCA
                                     )
                                 ) ANO1
                             ) ANO2 ON ANO1.CODCIA=ANO2.CODCIA AND ANO1.MARCA=ANO2.MARCA
                             WHERE ANO1.MARCA=${marcaFiltro}
                             ORDER BY CODCIA, MARCA
                         ) AS T1
                         INNER JOIN LBPRDDAT/LO0705 AS COMARC ON COMARC.CODCIA=T1.CODCIA
                         INNER JOIN LBPRDDAT/LO0686 AS CODSEC ON CODSEC.CODCIA=T1.CODCIA
                         ORDER BY CODSEC.CODSEC`;

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                CODSEC: row.CODSEC,
                CODCIA: this.cleanString(row.CODCIA),
                NOMCIA: this.cleanString(row.NOMCIA),
                MARCA: this.cleanString(row.MARCA),
                DESDES: this.cleanString(row.DESDES),
                HONCANANO1: this.cleanString(row.HONCANANO1),
                HONVALANO1: this.cleanString(row.HONVALANO1),
                HONCANANO2: this.cleanString(row.HONCANANO2),
                HONVALANO2: this.cleanString(row.HONVALANO2)
            }));

            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0003PService.listMarcasTiendas:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listMarcas(ano: string, mes: string, mes2: string, marca: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            const anoNum = Number(ano);
            const marcaFiltro = marca;

            const sql = `SELECT HON.MARCA MARCA, HON.DESDES DESDES,
                                HON.CANANO1 HONCANANO1, HON.VALANO1 HONVALANO1, HON.CANANO2 HONCANANO2, HON.VALANO2 HONVALANO2,
                                GUA.CANANO1 GUACANANO1, GUA.VALANO1 GUAVALANO1, GUA.CANANO2 GUACANANO2, GUA.VALANO2 GUAVALANO2,
                                SAL.CANANO1 SALCANANO1, SAL.VALANO1 SALVALANO1, SAL.CANANO2 SALCANANO2, SAL.VALANO2 SALVALANO2,
                                COS.CANANO1 COSCANANO1, COS.VALANO1 COSVALANO1, COS.CANANO2 COSCANANO2, COS.VALANO2 COSVALANO2,
                                REP.CANANO1 REPCANANO1, REP.VALANO1 REPVALANO1, REP.CANANO2 REPCANANO2, REP.VALANO2 REPVALANO2,
                                NIC.CANANO1 NICCANANO1, NIC.VALANO1 NICVALANO1, NIC.CANANO2 NICCANANO2, NIC.VALANO2 NICVALANO2
                         FROM (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANANO1 CANANO1, ANO1.VALANO1 VALANO1, ANO2.VALANO1 VALANO2, ANO2.CANANO1 CANANO2
                             FROM (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (35,47,50,52,56,57,59,63,64,65,68,70,72,73,74,75,76,78,82,85,88,90)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum - 1} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (35,47,50,52,56,57,59,63,64,65,68,70,72,73,74,75,76,78,82,85,88,90)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO2 ON ANO1.MARCA=ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) HON
                         LEFT JOIN (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANANO1 CANANO1, ANO1.VALANO1 VALANO1, ANO2.VALANO1 VALANO2, ANO2.CANANO1 CANANO2
                             FROM (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (49,66,69,71,86,89)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum - 1} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (49,66,69,71,86,89)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO2 ON ANO1.MARCA=ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) GUA ON HON.MARCA=GUA.MARCA
                         LEFT JOIN (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANANO1 CANANO1, ANO1.VALANO1 VALANO1, ANO2.VALANO1 VALANO2, ANO2.CANANO1 CANANO2
                             FROM (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (48,53,61,62,77)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum - 1} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (48,53,61,62,77)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO2 ON ANO1.MARCA=ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) SAL ON HON.MARCA=SAL.MARCA
                         LEFT JOIN (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANANO1 CANANO1, ANO1.VALANO1 VALANO1, ANO2.VALANO1 VALANO2, ANO2.CANANO1 CANANO2
                             FROM (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (54,60,80)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum - 1} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (54,60,80)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO2 ON ANO1.MARCA=ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) COS ON HON.MARCA=COS.MARCA
                         LEFT JOIN (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANANO1 CANANO1, ANO1.VALANO1 VALANO1, ANO2.VALANO1 VALANO2, ANO2.CANANO1 CANANO2
                             FROM (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (83,87)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum - 1} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (83,87)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO2 ON ANO1.MARCA=ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) NIC ON HON.MARCA=NIC.MARCA
                         LEFT JOIN (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANANO1 CANANO1, ANO1.VALANO1 VALANO1, ANO2.VALANO1 VALANO2, ANO2.CANANO1 CANANO2
                             FROM (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (81,91)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT MARCA, DESDES, SUM(CANANO1) CANANO1, SUM(VALANO1) VALANO1 FROM (
                                     SELECT ANO1.MARCA MARCA, ANO1.DESDES, ANO1.CANTIDAD CANANO1, ANO1.VALOR VALANO1
                                     FROM (
                                         SELECT CODCIA, MARCA, DESDES, FLOOR(((FLOOR(CANTIDAD)*12) + ROUND((CANTIDAD - FLOOR(CANTIDAD)) * 100))) CANTIDAD, VALOR
                                         FROM (
                                             SELECT CODCIA, MARCA, MAX(DESDES) as DESDES, SUM(CANVEN) CANTIDAD, SUM(VALVEN) VALOR
                                             FROM (
                                                 SELECT CODCIA, MARCA, CANVEN, VALVEN FROM LBPRDDAT/lo2234
                                                 WHERE ANOPRO=${anoNum - 1} AND MESPRO BETWEEN ${mes} AND ${mes2}
                                                 AND CODCIA IN (81,91)
                                             ) T1 INNER JOIN LBPRDDAT/DESARC T2 ON T1.MARCA=T2.DESCO1 AND T2.DESCOD=1
                                             GROUP BY CODCIA, MARCA
                                         )
                                     ) ANO1 WHERE ANO1.MARCA=${marcaFiltro}
                                 ) GROUP BY MARCA, DESDES
                             ) AS ANO2 ON ANO1.MARCA=ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) REP ON HON.MARCA=REP.MARCA`;

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => {
                const mappedRow: any = {};
                for (const key of Object.keys(row)) {
                    mappedRow[key] = this.cleanString(row[key]);
                }
                return mappedRow;
            });

            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0003PService.listMarcas:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listMarcasAllTiendas(ano: string, mes: string, mes2: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            const anoNum = Number(ano);

            // Replaces 2024 and 2023 with dynamic years, and month ranges
            const sql = `SELECT HON.MARCA MARCA, HON.DESDES DESDES,
                                HON.CANANO1 CANHON, HON.VALANO1 VALHON, HON.CANANO2 CANHON2, HON.VALANO2 VALHON2,
                                GUA.CANANO1 CANGUA, GUA.VALANO1 VALGUA, GUA.CANANO2 CANGUA2, GUA.VALANO2 VALGUA2,
                                SAL.CANANO1 CANSAL, SAL.VALANO1 VALSAL, SAL.CANANO2 CANSAL2, SAL.VALANO2 VALSAL2,
                                COS.CANANO1 CANCOS, COS.VALANO1 VALCOS, COS.CANANO2 CANCOS2, COS.VALANO2 VALCOS2,
                                REP.CANANO1 CANREP, REP.VALANO1 VALREP, REP.CANANO2 CANREP2, REP.VALANO2 VALREP2,
                                NIC.CANANO1 CANNIC, NIC.VALANO1 VALNIC, NIC.CANANO2 CANNIC2, NIC.VALANO2 VALNIC2
                         FROM (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANVEN AS CANANO1, ANO1.VALVEN AS VALANO1, ANO2.CANVEN AS CANANO2, ANO2.VALVEN AS VALANO2
                             FROM (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=11 AND T2.ANOPRO=${anoNum} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=11 AND T2.ANOPRO=${anoNum - 1} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO2 ON ANO1.MARCA = ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) AS HON
                         INNER JOIN (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANVEN AS CANANO1, ANO1.VALVEN AS VALANO1, ANO2.CANVEN AS CANANO2, ANO2.VALVEN AS VALANO2
                             FROM (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=10 AND T2.ANOPRO=${anoNum} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=10 AND T2.ANOPRO=${anoNum - 1} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO2 ON ANO1.MARCA = ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) AS GUA ON HON.MARCA = GUA.MARCA
                         INNER JOIN (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANVEN AS CANANO1, ANO1.VALVEN AS VALANO1, ANO2.CANVEN AS CANANO2, ANO2.VALVEN AS VALANO2
                             FROM (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=12 AND T2.ANOPRO=${anoNum} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=12 AND T2.ANOPRO=${anoNum - 1} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO2 ON ANO1.MARCA = ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) AS SAL ON HON.MARCA = SAL.MARCA
                         INNER JOIN (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANVEN AS CANANO1, ANO1.VALVEN AS VALANO1, ANO2.CANVEN AS CANANO2, ANO2.VALVEN AS VALANO2
                             FROM (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=13 AND T2.ANOPRO=${anoNum} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=13 AND T2.ANOPRO=${anoNum - 1} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO2 ON ANO1.MARCA = ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) AS COS ON HON.MARCA = COS.MARCA
                         INNER JOIN (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANVEN AS CANANO1, ANO1.VALVEN AS VALANO1, ANO2.CANVEN AS CANANO2, ANO2.VALVEN AS VALANO2
                             FROM (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=15 AND T2.ANOPRO=${anoNum} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=15 AND T2.ANOPRO=${anoNum - 1} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO2 ON ANO1.MARCA = ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) AS REP ON HON.MARCA = REP.MARCA
                         INNER JOIN (
                             SELECT ANO1.MARCA, ANO1.DESDES, ANO1.CANVEN AS CANANO1, ANO1.VALVEN AS VALANO1, ANO2.CANVEN AS CANANO2, ANO2.VALVEN AS VALANO2
                             FROM (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=16 AND T2.ANOPRO=${anoNum} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO1
                             INNER JOIN (
                                 SELECT DESCO1 AS MARCA, DESDES, SUM(CANVEN) AS CANVEN, SUM(VALVEN) AS VALVEN FROM (
                                     SELECT DESCO1, DESDES, COALESCE(CANVEN,0) AS CANVEN, COALESCE(VALVEN,0) AS VALVEN
                                     FROM LBPRDDAT/DESARC AS DESTABLA
                                     LEFT JOIN (
                                         SELECT T2.CODCIA, T2.ANOPRO, T2.MESPRO, T2.MARCA, T2.CANVEN, T2.VALVEN
                                         FROM LBPRDDAT/LO0703 AS T1
                                         INNER JOIN LBPRDDAT/LO2234 AS T2 ON T1.CODCIA=T2.CODCIA
                                         WHERE T1.CODIGO=16 AND T2.ANOPRO=${anoNum - 1} AND T2.MESPRO BETWEEN ${mes} AND ${mes2}
                                     ) AS VENTABLA ON DESTABLA.DESCO1=VENTABLA.MARCA
                                     WHERE DESCOD=1 AND DESCO1<=950
                                 ) AS T GROUP BY DESCO1, DESDES
                             ) AS ANO2 ON ANO1.MARCA = ANO2.MARCA AND ANO1.DESDES = ANO2.DESDES
                         ) AS NIC ON HON.MARCA = NIC.MARCA`;

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => {
                const mappedRow: any = {};
                for (const key of Object.keys(row)) {
                    mappedRow[key] = this.cleanString(row[key]);
                }
                return mappedRow;
            });

            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0003PService.listMarcasAllTiendas:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }
}
