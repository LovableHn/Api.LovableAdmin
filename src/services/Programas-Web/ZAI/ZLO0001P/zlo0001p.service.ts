import { connection } from '../../../../config/database';

export class ZLO0001PService {
    private formatCompFiltro(compFiltro: string | number | undefined, columnName: string = 'CODCIA'): string {
        if (!compFiltro) return '';
        const str = String(compFiltro).trim();
        if (str.toUpperCase().startsWith('AND') || str.toUpperCase().startsWith('OR')) {
            return ' ' + str;
        }
        if (/^[0-9,\s\(\)]+$/.test(str)) {
            if (str.includes(',')) {
                return ` AND ${columnName} IN (${str}) `;
            }
            return ` AND ${columnName} = ${str} `;
        }
        return ' ' + str;
    }

    private cleanString(val: any): string {
        if (val === null || val === undefined) return '';
        return String(val).trim();
    }

    private formatBoolean(val: any): string {
        if (val === undefined || val === null) return 'false';
        const str = String(val).trim().toLowerCase();
        return (str === 'true' || str === '1' || val === true) ? 'true' : 'false';
    }

    async listComarc(usuario: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const sql = `SELECT T2.CODSEC, LO0705.CODCIA COMCOD, LO0705.NOMCIA COMDES
                         FROM LBPRDDAT/LO0705
                         INNER JOIN LBPRDDAT/DETA16 ON DETA16.DETC90 = LO0705.CODCIA
                         INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = LO0705.CODCIA
                         WHERE DETA16.DETUSU ='${usuario}' AND DETA16.DETPR1 = 'LO1512P'
                         ORDER BY T2.CODSEC`;
            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listComarc:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listComarc2(usuario: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const sql = `SELECT T2.CODSEC, COMARC.COMCOD, COMARC.COMDES
                         FROM LBPRDDAT/COMARC
                         INNER JOIN LBPRDDAT/DETA16 ON DETA16.DETC90 = COMARC.COMCOD
                         INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = COMARC.COMCOD
                         WHERE DETA16.DETUSU ='${usuario}' AND DETA16.DETPR1 = 'LO1512P'
                         ORDER BY T2.CODSEC`;
            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listComarc2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async findComarc(compFiltro: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const sql = `SELECT LO0705.CODCIA COMCOD, LO0705.NOMCIA COMDES
                         FROM LBPRDDAT/LO0705
                         WHERE LO0705.CODCIA ='${compFiltro}'`;
            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.findComarc:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async findComarc2(compFiltro: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const sql = `SELECT COMARC.COMCOD, COMARC.COMDES
                         FROM LBPRDDAT/COMARC
                         WHERE COMARC.COMCOD ='${compFiltro}'`;
            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.findComarc2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listUnidades1(fechaFiltro: string, compFiltro: string, usuario: string, vendedores: string, rango1: string, rango2: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            let sql = '';
            const fComp1 = this.formatCompFiltro(compFiltro, 'T1.CODCIA');
            const fComp2 = this.formatCompFiltro(compFiltro, 'A1.CODCIA');
            const fComp3 = this.formatCompFiltro(compFiltro, 'T1.CODCIA');

            if (rango1 && rango2 && Number(rango1) > 0 && Number(rango2) > 0) {
                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (
                        SELECT T2.CODSEC, T1.CODCIA AS ID, T1.NOMCIA AS COMDES, T6.RELUS7 AS MON,
                        COALESCE(T5.SUBTOT, 0) AS SUBMES, '0' AS VENDEDOR
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT FROM (
                            SELECT CODCIA, CANUNI AS SUBTOT FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${rango1} AND ${rango2}
                        ) AS Total GROUP BY CODCIA) AS T5 ON T5.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2 = T1.CODCIA
                        WHERE T3.DETUSU = '${usuario}' AND T3.DETPR1 = 'LO1512P' ${fComp1}
                        ORDER BY T2.CODSEC),
                    CTET2 AS (
                        SELECT T2.CODSEC, T1.CODCIA ID, COALESCE(T3.MAENO3,'VENTAS NORMAL') COMDES,
                        T6.RELUS7 AS MON, COALESCE(T1.SUBMES,0) SUBMES, '2' AS VENDEDOR
                        FROM (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTID,0)) SUBMES
                        FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/LO1617 AS A2
                        ON A2.CODCIA=A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO BETWEEN ${rango1} AND ${rango2}
                        GROUP BY A1.CODCIA,A1.CODVEN) AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        LEFT JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC,ID)
                    SELECT CODSEC,ID,COMDES,MON,0 AS SUBDIA,SUBMES,VENDEDOR, COUNT(*) OVER() AS TOTALROWS FROM(
                        (SELECT CODSEC,ID,COMDES,MON,SUBMES,VENDEDOR FROM CTET1)
                        UNION ALL (SELECT CODSEC,ID,COMDES,MON,SUBMES,VENDEDOR FROM CTET2)
                        UNION ALL (SELECT CTET1.CODSEC,CTET1.ID,'VENTAS NORMALES' COMDES,CTET1.MON,
                        (CTET1.SUBMES-COALESCE(CTET2.SUBMES,0)) SUBMES,'1' AS VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(SUBMES) SUBMES FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID=CTET2.ID)
                        ORDER BY CODSEC,ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T.ID
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P'
                    GROUP BY CODSEC,ID,COMDES,MON,SUBMES,VENDEDOR ORDER BY CODSEC,ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC,ID,COMDES,MON,0 AS SUBDIA,SUBMES,'0' VENDEDOR,COUNT(*) OVER() TOTALROWS FROM(
                        SELECT T2.CODSEC,T1.CODCIA AS ID,T1.NOMCIA AS COMDES,T6.RELUS7 AS MON,
                        COALESCE(T5.SUBTOT,0) AS SUBMES,'0' AS VENDEDOR
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT FROM (
                            SELECT CODCIA, CANUNI AS SUBTOT FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${rango1} AND ${rango2}
                        ) AS Total GROUP BY CODCIA) AS T5 ON T5.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P' ${fComp1} ORDER BY T2.CODSEC
                        )GROUP BY CODSEC,ID,COMDES,MON,SUBMES,VENDEDOR ORDER BY CODSEC`;
                }
            } else {
                const anoFiltro = fechaFiltro.substring(0, 4);
                const mesFiltro = fechaFiltro.substring(4, 6);
                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (SELECT COD.CODSEC CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA,DES.NOMCIA COMDES, ' ' AS MON,
                    T1.CANUNI AS SUBMES, COALESCE(DIA.CANUNI, 0) AS SUBDIA,'0' AS VENDEDOR
                    FROM (SELECT CODCIA, SUM(CANUNI) AS CANUNI FROM lbprddat/LO0912 WHERE FECPRO BETWEEN ${anoFiltro}${mesFiltro}01 AND ${fechaFiltro} GROUP BY CODCIA) AS T1 LEFT JOIN lbprddat/LO0912 AS DIA
                    ON DIA.CODCIA = T1.CODCIA AND DIA.FECPRO=${fechaFiltro}
                    INNER JOIN LBPRDDAT/LO0686 AS COD ON COD.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/LO0705 AS DES ON DES.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/DETA16 ON DETA16.DETC90 = T1.CODCIA
                    WHERE 1=1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} AND DETA16.DETUSU ='MARVIN' AND DETA16.DETPR1 = 'LO1512P'),
                    CTET2 AS (SELECT T2.CODSEC,T1.CODCIA ID,COALESCE (T3.MAENO3,'VENTAS NORMAL') COMDES,
                    ' 'AS MON,COALESCE(T1.SUBDIA,0) SUBDIA, COALESCE(T1.SUBMES,0) SUBMES,'2' AS VENDEDOR
                    FROM  (SELECT DIA.CODCIA,DIA.CODVEN,(FLOOR(DIA.CANTID) * 12) + ROUND((DIA.CANTID - FLOOR(DIA.CANTID)) * 100) SUBDIA,
                    (FLOOR(MES.CANTID) * 12) + ROUND((MES.CANTID - FLOOR(MES.CANTID)) * 100) SUBMES FROM (
                    SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTID,0)) CANTID
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/LO1617 AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO=  ${fechaFiltro}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS DIA
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN,
                    SUM(COALESCE(A2.CANTID,0)) CANTID FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/LO1617 AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO BETWEEN ${anoFiltro}${mesFiltro}01 AND ${fechaFiltro}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS MES
                    ON DIA.CODCIA = MES.CODCIA AND DIA.CODVEN=MES.CODVEN) AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    LEFT JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                    WHERE  T1.CODCIA NOT IN(77,54)  ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC,ID)
                    SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR, COUNT(*) OVER() AS TOTALROWS FROM(
                    (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR FROM CTET1)
                    UNION ALL
                    (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR FROM CTET2)
                    UNION ALL
                    (SELECT CTET1.CODSEC,CTET1.ID,'VENTAS NORMALES' AS COMDES,CTET1.MON,(CTET1.SUBDIA - COALESCE(CTET2.SUBDIA,0)) AS SUBDIA,
                    (CTET1.SUBMES - COALESCE(CTET2.SUBMES,0)) AS SUBMES,'1' AS VENDEDOR FROM CTET1 INNER JOIN
                    (SELECT ID,SUM(SUBDIA) SUBDIA,SUM(SUBMES) SUBMES FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID= CTET2.ID
                    )
                    ORDER BY CODSEC, ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T.ID
                    WHERE T3.DETUSU = '${usuario}' AND T3.DETPR1 = 'LO1512P'
                    GROUP BY  CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR ORDER BY CODSEC, ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT COD.CODSEC CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA,DES.NOMCIA COMDES, ' ' AS MON,
                    T1.CANUNI AS SUBMES, COALESCE(DIA.CANUNI, 0) AS SUBDIA
                    FROM (SELECT CODCIA, SUM(CANUNI) AS CANUNI FROM lbprddat/LO0912 WHERE FECPRO BETWEEN ${anoFiltro}${mesFiltro}01 AND ${fechaFiltro} GROUP BY CODCIA) AS T1
                    LEFT JOIN lbprddat/LO0912 AS DIA
                    ON DIA.CODCIA = T1.CODCIA AND DIA.FECPRO=${fechaFiltro}
                    INNER JOIN LBPRDDAT/LO0686 AS COD ON COD.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/LO0705 AS DES ON DES.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/DETA16 ON DETA16.DETC90 = T1.CODCIA
                    WHERE 1=1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} AND DETA16.DETUSU ='${usuario}' AND DETA16.DETPR1 = 'LO1512P'
                    ORDER BY COD.CODSEC`;
                }
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES),
                SUBMES: Number(row.SUBMES || 0),
                SUBDIA: Number(row.SUBDIA || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listUnidades1:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listUnidades2(fechaFiltro: string, compFiltro: string, usuario: string, vendedores: string, rango1: string, rango2: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            let sql = '';
            const fComp = this.formatCompFiltro(compFiltro, 'T2.CODCIA');

            if (rango1 && rango2 && Number(rango1) > 0 && Number(rango2) > 0) {
                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (
                        SELECT T2.CODSEC, T1.CODCIA ID, T1.CODCIA CODCIA, T3.NOMCIA COMDES, T4.RELUS7 MON,
                        COALESCE(T1.ANO1,0) ANO1, COALESCE(T1.ANO2,0) ANO2, (COALESCE(T1.ANO1,0)-COALESCE(T1.ANO2,0)) VARIA, '0' VENDEDOR
                        FROM (SELECT T3.CODSEC, T2.CODCIA,
                            COALESCE((SELECT SUM(CANUNI) FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} AND CODCIA=T2.CODCIA),0) AS ANO1, 0 AS ANO2
                        FROM LBPRDDAT/LO0705 AS T2
                        LEFT JOIN LBPRDDAT/LO0686 AS T3 ON T2.CODCIA=T3.CODCIA
                        GROUP BY T2.CODCIA,T3.CODSEC) AS T1
                        INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T4 ON T4.RELCO2=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T5 ON T5.DETC90=T1.CODCIA
                        WHERE T5.DETUSU='${usuario}' AND T5.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC),
                    CTET2 AS (
                        SELECT T2.CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA,T3.MAENO3 COMDES,T6.RELUS7 MON,
                        COALESCE(T1.ANO1,0) ANO1, 0 ANO2,(COALESCE(T1.ANO1,0)) VARIA,'2' VENDEDOR
                        FROM (SELECT A1.CODCIA,A1.CODVEN,SUM(COALESCE(A2.CANTID,0)) ANO1
                        FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/LO1617 AS A2
                        ON A2.CODCIA=A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO BETWEEN ${rango1} AND ${rango2}
                        GROUP BY A1.CODCIA,A1.CODVEN) AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC,T1.CODCIA)
                    SELECT CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR,COUNT(*) OVER() TOTALROWS
                    FROM(
                        (SELECT CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR FROM CTET1 ORDER BY CODSEC,ID)
                        UNION ALL (SELECT CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR FROM CTET2 ORDER BY CODSEC,ID)
                        UNION ALL (SELECT CTET1.CODSEC,CTET1.ID,CTET1.ID CODCIA,'VENTAS NORMALES' COMDES,CTET1.MON,
                        (CTET1.ANO1-COALESCE(CTET2.ANO1,0)) ANO1,(CTET1.ANO2-COALESCE(CTET2.ANO2,0)) ANO2,
                        (CTET1.VARIA-COALESCE(CTET2.VARIA,0)) VARIA,'1' VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(ANO1) ANO1,SUM(ANO2) ANO2,SUM(VARIA) VARIA FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID=CTET2.ID
                        ORDER BY CTET1.CODSEC,CTET1.ID)
                        ORDER BY CODSEC,ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T.ID
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P'
                    GROUP BY CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR ORDER BY CODSEC,ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC,ID,COMDES,ANO1,0 ANO2,(ANO1-0) VARIA,' ' AS MON FROM(
                        SELECT T2.CODSEC,T1.CODCIA ID,T3.NOMCIA COMDES,
                        COALESCE((SELECT SUM(CANUNI) FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} AND CODCIA=T1.CODCIA),0) AS ANO1
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA16 ON DETA16.DETC90=T1.CODCIA
                        WHERE DETA16.DETUSU='${usuario}' AND DETA16.DETPR1='LO1512P') AS T1 WHERE 1=1  ${this.formatCompFiltro(compFiltro, 'ID')}  ORDER BY CODSEC`;
                }
            } else {
                const anoFiltroActual = Number(fechaFiltro.substring(0, 4));
                const mesFiltroActual = Number(fechaFiltro.substring(4, 6));
                const anoFiltroAnterior = anoFiltroActual - 1;
                const mesFiltroAnterior = mesFiltroActual - 1;
                const diaFiltro = fechaFiltro.substring(6, 8);

                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (SELECT T2.CODSEC CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA, T3.NOMCIA COMDES, T1.ANO1 ANO1, T1.ANO2 ANO2,(T1.ANO1 - T1.ANO2) AS VARIA,' ' AS MON,'0' AS VENDEDOR
                    FROM (SELECT ANO1.CODCIA, COALESCE(SUM(ANO1.CANUNI), 0) AS ANO1, COALESCE(ANO2.CANUNI, 0) AS ANO2
                          FROM (
                            SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0913 WHERE ANOPRO = ${anoFiltroActual} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                            UNION ALL SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro}
                          ) AS ANO1
                          LEFT JOIN (SELECT CODCIA, SUM(CANUNI) AS CANUNI
                         FROM (
                            SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0913 WHERE ANOPRO=${anoFiltroAnterior} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                            UNION ALL SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}01 AND ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}${diaFiltro}
                         ) AS ANO2_UNION
                         GROUP BY CODCIA) AS ANO2
                          ON ANO1.CODCIA = ANO2.CODCIA
                          GROUP BY ANO1.CODCIA, ANO2.CANUNI) AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/DETA16 ON DETA16.DETC90 = T1.CODCIA
                    WHERE 1=1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}  AND DETA16.DETUSU ='${usuario}' AND DETA16.DETPR1 = 'LO1512P'
                    ORDER BY CODSEC),
                    CTET2 AS (SELECT T2.CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA,T3.MAENO3 COMDES,
                    T6.RELUS7 AS MON, COALESCE(T1.ANO1,0) ANO1,COALESCE(T1.ANO2,0) ANO2,(T1.ANO1 - T1.ANO2) AS VARIA,'2' AS VENDEDOR
                    FROM (SELECT ANO1.CODCIA,ANO1.CODVEN,(FLOOR(ANO1.CANTID) * 12) + ROUND((ANO1.CANTID - FLOOR(ANO1.CANTID)) * 100)  AS ANO1,
                    (FLOOR(ANO2.CANTID) * 12) + ROUND((ANO2.CANTID - FLOOR(ANO2.CANTID)) * 100) AS ANO2
                    FROM (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTID,0)) CANTID
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN (
                        SELECT CODCIA, CODVEN, CANTID FROM LBPRDDAT/LO161602 WHERE ANOPRO=${anoFiltroActual} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                        UNION ALL SELECT CODCIA, CODVEN, CANTID FROM LBPRDDAT/LO1617 WHERE FECPRO BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro}
                    ) AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS ANO1
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTID,0)) CANTID
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN (
                        SELECT CODCIA, CODVEN, CANTID FROM LBPRDDAT/LO161602 WHERE ANOPRO=${anoFiltroAnterior} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                        UNION ALL SELECT CODCIA, CODVEN, CANTID FROM LBPRDDAT/LO1617 WHERE FECPRO BETWEEN ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}01 AND ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}${diaFiltro}
                    ) AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS ANO2
                    ON ANO1.CODCIA = ANO2.CODCIA AND ANO1.CODVEN = ANO2.CODVEN) AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                    INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2 = T1.CODCIA
                    WHERE  T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}
                    ORDER BY T2.CODSEC,T1.CODCIA)
                    SELECT CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR, COUNT(*) OVER() AS TOTALROWS
                    FROM(
                    (SELECT CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR FROM CTET1 ORDER BY CODSEC, ID)
                    UNION ALL (
                    (SELECT CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR FROM CTET2 ORDER BY CODSEC, ID)
                     UNION ALL
                        (
                        SELECT CTET1.CODSEC,CTET1.ID,CTET1.ID AS CODCIA,'VENTAS NORMALES' AS COMDES,CTET1.MON,(CTET1.ANO1 - COALESCE(CTET2.ANO1,0)) AS ANO1,
                        (CTET1.ANO2 - COALESCE(CTET2.ANO2,0)) AS ANO2, (CTET1.VARIA - COALESCE(CTET2.VARIA,0)) AS VARIA,'1' AS VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(ANO1) ANO1,SUM(ANO2) ANO2,SUM(VARIA) VARIA
                         FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID= CTET2.ID
                         ORDER BY CTET1.CODSEC, CTET1.ID
                        )
                    ) ORDER BY CODSEC, ID)AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T.ID
                    WHERE T3.DETUSU = '${usuario}' AND T3.DETPR1 = 'LO1512P'
                    GROUP BY CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR ORDER BY CODSEC, ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT T2.CODSEC CODSEC,T1.CODCIA ID, T3.NOMCIA COMDES, T1.ANO1 ANO1, T1.ANO2 ANO2,
                    (T1.ANO1-T1.ANO2) VARIA, ' ' AS MON FROM(SELECT ANO1.CODCIA, COALESCE(SUM(ANO1.CANUNI), 0) AS ANO1,
                    COALESCE(ANO2.CANUNI, 0) AS ANO2
                          FROM (
                            SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0913 WHERE ANOPRO = ${anoFiltroActual} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                            UNION ALL SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro}
                          ) AS ANO1
                          LEFT JOIN (SELECT CODCIA, SUM(CANUNI) AS CANUNI
                         FROM (
                            SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0913 WHERE ANOPRO=${anoFiltroAnterior} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                            UNION ALL SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}01 AND ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}${diaFiltro}
                         ) AS ANO2_UNION
                         GROUP BY CODCIA) AS ANO2
                          ON ANO1.CODCIA = ANO2.CODCIA
                          GROUP BY ANO1.CODCIA, ANO2.CANUNI) AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/DETA16 ON DETA16.DETC90 = T1.CODCIA
                    WHERE 1=1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}  AND DETA16.DETUSU ='${usuario}' AND DETA16.DETPR1 = 'LO1512P'
                    ORDER BY CODSEC`;
                }
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES),
                ANO1: Number(row.ANO1 || 0),
                ANO2: Number(row.ANO2 || 0),
                VARIA: Number(row.VARIA || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listUnidades2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listUnidades3(fechaFiltro: string, compFiltro: string, usuario: string, vendedores: string, rango1: string, rango2: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            let sql = '';
            const fComp = this.formatCompFiltro(compFiltro, 'T1.CODCIA');

            if (rango1 && rango2 && Number(rango1) > 0 && Number(rango2) > 0) {
                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (
                        SELECT T2.CODSEC, T1.CODCIA AS ID, T1.NOMCIA AS COMDES, T6.RELUS7 AS MON,
                        COALESCE(U.SUBTOT,0) AS SUBMES, COALESCE(TRA.NUMTRA,0) AS MESTRA, '0' AS VENDEDOR
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(CANUNI) AS SUBTOT FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA) AS U ON U.CODCIA=T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(NUMTRA) AS NUMTRA FROM LBPRDDAT/LO0849 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA) AS TRA ON TRA.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC),
                    CTET2 AS (
                        SELECT T2.CODSEC,T1.CODCIA ID,T3.MAENO3 COMDES,T6.RELUS7 MON,
                        COALESCE(U.SUBMES,0) SUBMES,COALESCE(TRA.MESTRA,0) MESTRA,'2' VENDEDOR
                        FROM LBPRDDAT/LO1517 AS T1
                        LEFT JOIN (SELECT CODCIA,CODVEN,SUM(COALESCE(CANTID,0)) SUBMES FROM LBPRDDAT/LO1617 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA,CODVEN) AS U ON U.CODCIA=T1.CODCIA AND U.CODVEN=T1.CODVEN
                        LEFT JOIN (SELECT CODCIA,CODVEN,SUM(COALESCE(CANTRA,0)) MESTRA FROM LBPRDDAT/LO1617 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA,CODVEN) AS TRA ON TRA.CODCIA=T1.CODCIA AND TRA.CODVEN=T1.CODVEN
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        LEFT JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC,ID)
                    SELECT CODSEC,ID,COMDES,MON,SUBMES,MESTRA,
                    CASE WHEN MESTRA>0 THEN (SUBMES/MESTRA) ELSE 0 END AS PROMES,
                    VENDEDOR, COUNT(*) OVER() AS TOTALROWS
                    FROM(
                        (SELECT CODSEC,ID,COMDES,MON,SUBMES,MESTRA,VENDEDOR FROM CTET1)
                        UNION ALL (SELECT CODSEC,ID,COMDES,MON,SUBMES,MESTRA,VENDEDOR FROM CTET2)
                        UNION ALL (SELECT CTET1.CODSEC,CTET1.ID,'VENTAS NORMALES' COMDES,CTET1.MON,
                        (CTET1.SUBMES-COALESCE(CTET2.SUBMES,0)) SUBMES,
                        (CTET1.MESTRA-COALESCE(CTET2.MESTRA,0)) MESTRA,'1' VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(SUBMES) SUBMES,SUM(MESTRA) MESTRA FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID=CTET2.ID)
                        ORDER BY CODSEC,ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T.ID
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P'
                    GROUP BY CODSEC,ID,COMDES,MON,SUBMES,MESTRA,VENDEDOR ORDER BY CODSEC,ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC,ID,COMDES,MON,SUBMES,NUMTRA AS MESTRA,
                    CASE WHEN NUMTRA>0 THEN (SUBMES/NUMTRA) ELSE 0 END AS PROMES FROM(
                    SELECT T2.CODSEC,T1.CODCIA ID,T1.NOMCIA COMDES,T6.RELUS7 MON,
                    COALESCE(U.SUBTOT,0) SUBMES,COALESCE(TRA.NUMTRA,0) NUMTRA
                    FROM LBPRDDAT/LO0705 AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                    INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T1.CODCIA
                    LEFT JOIN (SELECT CODCIA, SUM(CANUNI) AS SUBTOT FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA) AS U ON U.CODCIA=T1.CODCIA
                    LEFT JOIN (SELECT CODCIA, SUM(NUMTRA) AS NUMTRA FROM LBPRDDAT/LO0849 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA) AS TRA ON TRA.CODCIA=T1.CODCIA
                    INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC
                    ) ORDER BY CODSEC`;
                }
            } else {
                const anoFiltroActual = Number(fechaFiltro.substring(0, 4));
                const mesFiltroActual = Number(fechaFiltro.substring(4, 6));
                const anoFiltroAnterior = anoFiltroActual - 1;
                const mesFiltroAnterior = mesFiltroActual - 1;
                const diaFiltro = fechaFiltro.substring(6, 8);

                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (SELECT CODSEC, ID,CODCIA, COMDES, MON, PRODIA, PROMES, PROANO, PROANO2, DIATRA, MESTRA, ANOTRA, ANO2TRA, SUBDIA, SUBMES, ANO1, ANO2,'0' AS VENDEDOR
                    FROM(SELECT TRA.CODSEC,TRA.ID ID,TRA.ID CODCIA,TRA.COMDES COMDES,' ' AS MON, (UNIDM.SUBDIA/TRA.DIATRA) PRODIA,
                  (UNIDM.SUBMES/TRA.MESTRA) PROMES, (UNIANO.ANO1/TRA.ANOTRA) PROANO,(UNIANO.ANO2/TRA.ANO2TRA) PROANO2,
                  TRA.DIATRA DIATRA, TRA.MESTRA MESTRA, TRA.ANOTRA ANOTRA, TRA.ANO2TRA ANO2TRA,
                  UNIDM.SUBDIA SUBDIA, UNIDM.SUBMES SUBMES, UNIANO.ANO1 ANO1, UNIANO.ANO2
                  FROM(SELECT CODSEC,ID,COMDES,MON, COALESCE(TRA.NUMTRA, 0) DIATRA, MESTRA, ANOTRA, ANO2TRA
                  FROM (
                      SELECT T7.CODSEC CODSEC, T1.CODCIA ID, T4.NOMCIA COMDES, T5.RELUS7 MON, MESTRA, ANOTRA, ANO2TRA
                      FROM (
                          SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS MESTRA
                          FROM lbprddat/LO0849 AS T1
                          RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01' AND '${fechaFiltro}'
                          GROUP BY T2.CODCIA
                      ) AS T1
                      INNER JOIN (
                          SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANOTRA
                          FROM lbprddat/LO0849 AS T1
                          RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroActual}0101' AND '${fechaFiltro}'
                          GROUP BY T2.CODCIA
                      ) AS T2 ON T1.CODCIA =T2.CODCIA
                      INNER JOIN (
                          SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANO2TRA
                          FROM lbprddat/LO0849 AS T1
                          RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroAnterior}0101' AND '${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}${diaFiltro}'
                          GROUP BY T2.CODCIA
                      ) AS T3 ON T1.CODCIA=T3.CODCIA
                      INNER JOIN LBPRDDAT/LO0705 AS T4 ON T4.CODCIA=T1.CODCIA
                      INNER JOIN LBPRDDAT/RELAR4 AS T5 ON T5.RELCO2=T1.CODCIA
                      INNER JOIN LBPRDDAT/DETA1699 AS T6 ON T6.DETC90=T1.CODCIA
                      INNER JOIN LBPRDDAT/LO0686 AS T7 ON T7.CODCIA=T1.CODCIA
                      WHERE T6.DETUSU='${usuario}' AND T6.DETPR1 = 'LO1512P'
                      ORDER BY T7.CODSEC
                  ) AS TF
                  LEFT OUTER JOIN lbprddat/LO0849 AS TRA
                  ON TF.ID = TRA.CODCIA AND TRA.FECPRO=${fechaFiltro} ORDER BY CODSEC)AS TRA
                  INNER JOIN
                  (SELECT COD.CODSEC CODSEC,MES.CODCIA ID,DES.NOMCIA COMDES, ' ' AS MON,
                  MES.CANUNI AS SUBMES, COALESCE(DIA.CANUNI, 0) AS SUBDIA
                  FROM (SELECT CODCIA, SUM(CANUNI) AS CANUNI FROM lbprddat/LO0912 WHERE FECPRO BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro} GROUP BY CODCIA) AS MES
                  LEFT JOIN lbprddat/LO0912 AS DIA
                  ON DIA.CODCIA = MES.CODCIA AND DIA.FECPRO=${fechaFiltro}
                  INNER JOIN LBPRDDAT/LO0686 AS COD ON COD.CODCIA = MES.CODCIA
                  INNER JOIN LBPRDDAT/LO0705 AS DES ON DES.CODCIA = MES.CODCIA
                  ORDER BY COD.CODSEC) AS UNIDM ON UNIDM.ID=TRA.ID
                  INNER JOIN
                   (SELECT T2.CODSEC CODSEC,T1.CODCIA ID, T3.NOMCIA COMDES, T1.ANO1, T1.ANO2,
                    (T1.ANO1-T1.ANO2) VARIA, ' ' AS MON FROM(SELECT ANO1.CODCIA, COALESCE(SUM(ANO1.CANUNI), 0) AS ANO1,
                  COALESCE(ANO2.CANUNI, 0) AS ANO2
                        FROM (
                            SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0913 WHERE ANOPRO = ${anoFiltroActual} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                            UNION ALL SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro}
                        ) AS ANO1
                        LEFT JOIN (SELECT CODCIA, SUM(CANUNI) AS CANUNI
                       FROM (
                            SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0913 WHERE ANOPRO=${anoFiltroAnterior} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                            UNION ALL SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}01 AND ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}${diaFiltro}
                       ) AS ANO2_UNION
                       GROUP BY CODCIA) AS ANO2
                        ON ANO1.CODCIA = ANO2.CODCIA
                        GROUP BY ANO1.CODCIA, ANO2.CANUNI) AS T1
                  INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                  INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA = T1.CODCIA
                  ORDER BY T2.CODSEC)AS UNIANO ON UNIANO.ID=TRA.ID)AS T1  INNER JOIN LBPRDDAT/DETA16 ON DETA16.DETC90 = T1.CODCIA
                   WHERE 1=1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} AND DETA16.DETUSU ='${usuario}' AND DETA16.DETPR1 = 'LO1512P' ORDER BY CODSEC),
                CTET2 AS (SELECT CODSEC,ID,CODCIA,COMDES,MON,COALESCE((SUBDIA/NULLIF(DIATRA,0)),0) PRODIA,COALESCE((SUBMES/NULLIF(MESTRA,0)),0) PROMES,
                COALESCE((ANO1/NULLIF(ANOTRA,0)),0) PROANO,COALESCE((ANO2/NULLIF(ANO2TRA,0)),0) PROANO2,
                DIATRA,MESTRA,ANOTRA,ANO2TRA,SUBDIA,SUBMES,ANO1,ANO2,'2' AS VENDEDOR
                 FROM (SELECT T2.CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA,T3.MAENO3 COMDES,
                ' ' AS MON, COALESCE(T1.DIATRA,0) DIATRA,COALESCE(T1.MESTRA,0) MESTRA,COALESCE(T1.ANO1TRA,0) ANOTRA,COALESCE(T1.ANO2TRA,0) ANO2TRA,
                T1.SUBDIA,T1.SUBMES,COALESCE(T1.ANO1,0) ANO1,COALESCE(T1.ANO2,0) ANO2
                FROM (SELECT ANO1.CODCIA,ANO1.CODVEN,DIAS.DIATRA, DIAS.MESTRA,ANO1.CANTRA AS ANO1TRA,ANO2.CANTRA AS ANO2TRA,
                 (FLOOR(ANO1.CANTID) * 12) + ROUND((ANO1.CANTID - FLOOR(ANO1.CANTID)) * 100)  AS ANO1,
                (FLOOR(ANO2.CANTID) * 12) + ROUND((ANO2.CANTID - FLOOR(ANO2.CANTID)) * 100) AS ANO2, DIAS.SUBDIA SUBDIA, DIAS.SUBMES SUBMES
                FROM (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTID,0)) CANTID, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/LO161602 AS A2
                ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.ANOPRO=${anoFiltroActual} AND A2.MESPRO BETWEEN 1 AND ${mesFiltroActual}
                GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS ANO1
                INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTID,0)) CANTID, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/LO161602 AS A2
                ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.ANOPRO=${anoFiltroAnterior} AND A2.MESPRO BETWEEN 1 AND ${mesFiltroActual}
                GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS ANO2
                ON ANO1.CODCIA = ANO2.CODCIA AND ANO1.CODVEN = ANO2.CODVEN
                INNER JOIN (SELECT DIA.CODCIA,DIA.CODVEN,(FLOOR(DIA.CANTID) * 12) + ROUND((DIA.CANTID - FLOOR(DIA.CANTID)) * 100) SUBDIA,
                (FLOOR(MES.CANTID) * 12) + ROUND((MES.CANTID - FLOOR(MES.CANTID)) * 100) SUBMES,DIA.CANTRA AS DIATRA, MES.CANTRA AS MESTRA FROM (
                SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTID,0)) CANTID, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/LO1617 AS A2
                ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO=${fechaFiltro}
                GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS DIA
                INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTID,0)) CANTID, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/lo161602 AS A2
                ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.ANOPRO=${anoFiltroActual}
                AND A2.MESPRO=${mesFiltroActual} GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS MES
                ON DIA.CODCIA = MES.CODCIA AND DIA.CODVEN=MES.CODVEN) AS DIAS
                ON DIAS.CODCIA=ANO1.CODCIA AND DIAS.CODVEN=ANO1.CODVEN) AS T1
                INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                LEFT JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                WHERE  T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}
                ORDER BY T2.CODSEC,T1.CODCIA) AS T
                ORDER BY CODSEC, ID)
                SELECT CODSEC,ID,ID AS CODCIA,COMDES,MON,PRODIA,PROMES,PROANO,PROANO2,DIATRA,MESTRA,ANOTRA,ANO2TRA,SUBDIA,SUBMES,ANO1,ANO2, VENDEDOR, COUNT(*) OVER() AS TOTALROWS FROM (
                    SELECT CODSEC,ID,COMDES,MON,COALESCE((SUBDIA/NULLIF(DIATRA,0)),0) PRODIA,COALESCE((SUBMES/NULLIF(MESTRA,0)),0) PROMES,COALESCE((ANO1/NULLIF(ANOTRA,0)),0) PROANO,COALESCE((ANO2/NULLIF(ANO2TRA,0)),0) PROANO2,DIATRA,MESTRA,ANOTRA,ANO2TRA,SUBDIA,SUBMES,ANO1,ANO2,VENDEDOR
                    FROM (
                            (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,ANO1,ANO2,DIATRA,MESTRA,ANOTRA,ANO2TRA,VENDEDOR FROM CTET1 ORDER BY CODSEC,ID)
                             UNION ALL
                            (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,ANO1,ANO2,DIATRA,MESTRA,ANOTRA,ANO2TRA,VENDEDOR FROM CTET2 ORDER BY CODSEC,ID)
                            UNION ALL
                            (
                            SELECT CTET1.CODSEC,CTET1.ID,'VENTAS NORMALES' AS COMDES,CTET1.MON,
                            (CTET1.SUBDIA - COALESCE(CTET2.SUBDIA,0)) AS SUBDIA,
                            (CTET1.SUBMES - COALESCE(CTET2.SUBMES,0)) AS SUBMES,
                            (CTET1.ANO1 - COALESCE(CTET2.ANO1,0)) AS ANO1,
                            (CTET1.ANO2 - COALESCE(CTET2.ANO2,0)) AS ANO2,
                            (CTET1.DIATRA - COALESCE(CTET2.DIATRA,0)) AS DIATRA,
                            (CTET1.MESTRA - COALESCE(CTET2.MESTRA,0)) AS MESTRA,
                            (CTET1.ANOTRA - COALESCE(CTET2.ANOTRA,0)) AS ANOTRA,
                            (CTET1.ANO2TRA - COALESCE(CTET2.ANO2TRA,0)) AS ANO2TRA,
                             '1' AS VENDEDOR FROM CTET1 INNER JOIN
                            (SELECT ID,SUM(ANO1) ANO1,SUM(ANO2) ANO2,SUM(SUBDIA) SUBDIA,SUM(SUBMES) SUBMES,SUM(DIATRA) DIATRA,SUM(MESTRA) MESTRA,SUM(ANOTRA) ANOTRA,SUM(ANO2TRA) ANO2TRA
                             FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID= CTET2.ID
                             ORDER BY CTET1.CODSEC, CTET1.ID
                            )
                    )) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T.ID
                    WHERE T3.DETUSU = '${usuario}' AND T3.DETPR1 = 'LO1512P'
                    ORDER BY CODSEC, ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT T2.CODSEC CODSEC,T1.CODCIA ID, T3.NOMCIA COMDES, T1.ANO1 ANO1, T1.ANO2 ANO2,
                    (T1.ANO1-T1.ANO2) VARIA, ' ' AS MON FROM(SELECT ANO1.CODCIA, COALESCE(SUM(ANO1.CANUNI), 0) AS ANO1,
                    COALESCE(ANO2.CANUNI, 0) AS ANO2
                          FROM (
                            SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0913 WHERE ANOPRO = ${anoFiltroActual} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                            UNION ALL SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro}
                          ) AS ANO1
                          LEFT JOIN (SELECT CODCIA, SUM(CANUNI) AS CANUNI
                         FROM (
                            SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0913 WHERE ANOPRO=${anoFiltroAnterior} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                            UNION ALL SELECT CODCIA, CANUNI FROM LBPRDDAT/LO0912 WHERE FECPRO BETWEEN ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}01 AND ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}${diaFiltro}
                         ) AS ANO2_UNION
                         GROUP BY CODCIA) AS ANO2
                          ON ANO1.CODCIA = ANO2.CODCIA
                          GROUP BY ANO1.CODCIA, ANO2.CANUNI) AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/DETA16 ON DETA16.DETC90 = T1.CODCIA
                    WHERE 1=1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}  AND DETA16.DETUSU ='${usuario}' AND DETA16.DETPR1 = 'LO1512P'
                    ORDER BY CODSEC`;
                }
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES),
                PRODIA: Number(row.PRODIA || 0),
                PROMES: Number(row.PROMES || 0),
                PROANO: Number(row.PROANO || 0),
                PROANO2: Number(row.PROANO2 || 0),
                DIATRA: Number(row.DIATRA || 0),
                MESTRA: Number(row.MESTRA || 0),
                ANOTRA: Number(row.ANOTRA || 0),
                ANO2TRA: Number(row.ANO2TRA || 0),
                SUBDIA: Number(row.SUBDIA || 0),
                SUBMES: Number(row.SUBMES || 0),
                ANO1: Number(row.ANO1 || 0),
                ANO2: Number(row.ANO2 || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listUnidades3:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listTransacciones1(fechaFiltro: string, compFiltro: string, usuario: string, vendedores: string, rango1: string, rango2: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            let sql = '';
            const fComp = this.formatCompFiltro(compFiltro, 'T1.CODCIA');

            if (rango1 && rango2 && Number(rango1) > 0 && Number(rango2) > 0) {
                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (
                        SELECT T2.CODSEC, T1.CODCIA AS ID, T1.NOMCIA AS COMDES, T6.RELUS7 AS MON,
                        COALESCE(T5.SUBTOT, 0) AS SUBMES, 0 AS SUBDIA, '0' AS VENDEDOR
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(NUMTRA) AS SUBTOT FROM LBPRDDAT/LO0849 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA) AS T5 ON T5.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2 = T1.CODCIA
                        WHERE T3.DETUSU = '${usuario}' AND T3.DETPR1 = 'LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}
                        ORDER BY T2.CODSEC),
                    CTET2 AS (
                        SELECT T2.CODSEC, T1.CODCIA ID, COALESCE(T3.MAENO3,'VENTAS NORMAL') COMDES,
                        T6.RELUS7 AS MON, 0 AS SUBDIA, COALESCE(T1.SUBMES,0) SUBMES, '2' AS VENDEDOR
                        FROM (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTRA,0)) SUBMES
                        FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/LO1617 AS A2
                        ON A2.CODCIA=A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO BETWEEN ${rango1} AND ${rango2}
                        GROUP BY A1.CODCIA,A1.CODVEN) AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        LEFT JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC,ID)
                    SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR, COUNT(*) OVER() AS TOTALROWS FROM(
                        (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR FROM CTET1)
                        UNION ALL (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR FROM CTET2)
                        UNION ALL (SELECT CTET1.CODSEC,CTET1.ID,'VENTAS NORMALES' COMDES,CTET1.MON,
                        0 AS SUBDIA,
                        (CTET1.SUBMES-COALESCE(CTET2.SUBMES,0)) SUBMES,'1' AS VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(SUBMES) SUBMES FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID=CTET2.ID)
                        ORDER BY CODSEC,ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T.ID
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P'
                    GROUP BY CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR ORDER BY CODSEC,ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC,ID,ID AS CODCIA,COMDES,MON,0 AS SUBDIA,SUBMES FROM(
                        SELECT T2.CODSEC,T1.CODCIA AS ID,T1.NOMCIA AS COMDES,T6.RELUS7 AS MON,
                        COALESCE(T5.SUBTOT,0) AS SUBMES
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(NUMTRA) AS SUBTOT FROM LBPRDDAT/LO0849 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA) AS T5 ON T5.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC
                        ) AS T1 ORDER BY CODSEC`;
                }
            } else {
                const anoFiltroActual = fechaFiltro.substring(0, 4);
                const mesFiltroActual = fechaFiltro.substring(4, 6);
                const anoFiltroAnterior = String(Number(anoFiltroActual) - 1);
                const mesFiltroAnterior = String(Number(mesFiltroActual) - 1);
                const diaFiltro = fechaFiltro.substring(6, 8);

                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (SELECT CODSEC,ID,CODCIA,COMDES,MON,SUBDIA,SUBMES,'0' AS VENDEDOR FROM(SELECT CODSEC,ID, ID CODCIA, COMDES,' ' AS MON, COALESCE(TRA.NUMTRA, 0) SUBDIA, MESTRA SUBMES
                    FROM (SELECT T7.CODSEC CODSEC, T1.CODCIA ID, T1.CODCIA, T4.NOMCIA COMDES, T5.RELUS7 MON, MESTRA
                        FROM (SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS MESTRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroActual}${mesFiltroActual}01' AND '${fechaFiltro}'
                            GROUP BY T2.CODCIA
                        ) AS T1
                        INNER JOIN (
                            SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANOTRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroActual}0101' AND '${fechaFiltro}'
                            GROUP BY T2.CODCIA
                        ) AS T2 ON T1.CODCIA =T2.CODCIA
                        INNER JOIN (
                            SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANO2TRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroAnterior}0101' AND '${anoFiltroAnterior}${mesFiltroActual}${diaFiltro}'
                            GROUP BY T2.CODCIA) AS T3 ON T1.CODCIA=T3.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T4 ON T4.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T5 ON T5.RELCO2=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T6 ON T6.DETC90=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0686 AS T7 ON T7.CODCIA=T1.CODCIA
                        WHERE T6.DETUSU='${usuario}' AND T6.DETPR1 = 'LO1512P'
                        ORDER BY T7.CODSEC
                    ) AS TF
                    LEFT OUTER JOIN lbprddat/LO0849 AS TRA
                    ON TF.ID = TRA.CODCIA AND TRA.FECPRO=${fechaFiltro}  ORDER BY CODSEC)AS T1 WHERE 1=1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC),
                    CTET2 AS (SELECT T2.CODSEC,T1.CODCIA ID,COALESCE (T3.MAENO3,'VENTAS NORMAL') COMDES,
                    ' 'AS MON,COALESCE(T1.SUBDIA,0) SUBDIA, COALESCE(T1.SUBMES,0) SUBMES,'2' AS VENDEDOR
                    FROM  (SELECT DIA.CODCIA,DIA.CODVEN,DIA.CANTRA SUBDIA,MES.CANTRA SUBMES FROM (
                    SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/LO1617 AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO=  ${fechaFiltro}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS DIA
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN (
                        SELECT CODCIA, CODVEN, CANTRA FROM LBPRDDAT/LO161602 WHERE ANOPRO=${anoFiltroActual} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                        UNION ALL SELECT CODCIA, CODVEN, CANTRA FROM LBPRDDAT/LO1617 WHERE FECPRO BETWEEN ${anoFiltroActual}${mesFiltroActual}01 AND ${fechaFiltro}
                    ) AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS MES
                    ON DIA.CODCIA = MES.CODCIA AND DIA.CODVEN=MES.CODVEN) AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    LEFT JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                    WHERE  T1.CODCIA NOT IN(77,54)  ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC,ID)
                    SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR, COUNT(*) OVER() AS TOTALROWS FROM(
                    (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR FROM CTET1)
                    UNION ALL
                    (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR FROM CTET2)
                    UNION ALL
                    (SELECT CTET1.CODSEC,CTET1.ID,'VENTAS NORMALES' AS COMDES,CTET1.MON,(CTET1.SUBDIA - COALESCE(CTET2.SUBDIA,0)) AS SUBDIA,
                    (CTET1.SUBMES - COALESCE(CTET2.SUBMES,0)) AS SUBMES,'1' AS VENDEDOR FROM CTET1 INNER JOIN
                    (SELECT ID,SUM(SUBDIA) SUBDIA,SUM(SUBMES) SUBMES FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID= CTET2.ID
                    )
                    ORDER BY CODSEC, ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T.ID
                    WHERE T3.DETUSU = '${usuario}' AND T3.DETPR1 = 'LO1512P'
                    GROUP BY  CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,VENDEDOR ORDER BY CODSEC, ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC,ID,CODCIA,COMDES,MON,SUBDIA,SUBMES FROM(SELECT CODSEC,ID, ID CODCIA, COMDES,' ' AS MON, COALESCE(TRA.NUMTRA, 0) SUBDIA, MESTRA SUBMES
                    FROM (SELECT T7.CODSEC CODSEC, T1.CODCIA ID, T1.CODCIA, T4.NOMCIA COMDES, T5.RELUS7 MON, MESTRA
                        FROM (SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS MESTRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroActual}${mesFiltroActual}01' AND '${fechaFiltro}'
                            GROUP BY T2.CODCIA
                        ) AS T1
                        INNER JOIN (
                            SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANOTRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroActual}0101' AND '${fechaFiltro}'
                            GROUP BY T2.CODCIA
                        ) AS T2 ON T1.CODCIA =T2.CODCIA
                        INNER JOIN (
                            SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANO2TRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroAnterior}0101' AND '${anoFiltroAnterior}${mesFiltroActual}${diaFiltro}'
                            GROUP BY T2.CODCIA) AS T3 ON T1.CODCIA=T3.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T4 ON T4.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T5 ON T5.RELCO2=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T6 ON T6.DETC90=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0686 AS T7 ON T7.CODCIA=T1.CODCIA
                        WHERE T6.DETUSU='${usuario}' AND T6.DETPR1 = 'LO1512P'
                        ORDER BY T7.CODSEC
                    ) AS TF
                    LEFT OUTER JOIN lbprddat/LO0849 AS TRA
                    ON TF.ID = TRA.CODCIA AND TRA.FECPRO=${fechaFiltro}  ORDER BY CODSEC)AS T1 WHERE 1=1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC`;
                }
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES),
                SUBDIA: Number(row.SUBDIA || 0),
                SUBMES: Number(row.SUBMES || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listTransacciones1:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listTransacciones2(fechaFiltro: string, compFiltro: string, usuario: string, vendedores: string, rango1: string, rango2: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            let sql = '';
            const fComp = this.formatCompFiltro(compFiltro, 'T3.CODCIA');

            if (rango1 && rango2 && Number(rango1) > 0 && Number(rango2) > 0) {
                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (
                        SELECT T2.CODSEC, T1.CODCIA ID, T1.CODCIA CODCIA, T3.NOMCIA COMDES, T4.RELUS7 MON,
                        COALESCE(T1.ANO1,0) ANO1, COALESCE(T1.ANO2,0) ANO2, (COALESCE(T1.ANO1,0)-COALESCE(T1.ANO2,0)) VARIA, '0' VENDEDOR
                        FROM (SELECT T3.CODSEC, T2.CODCIA,
                            COALESCE((SELECT SUM(NUMTRA) FROM LBPRDDAT/LO0849 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} AND CODCIA=T2.CODCIA),0) AS ANO1, 0 AS ANO2
                        FROM LBPRDDAT/LO0705 AS T2
                        LEFT JOIN LBPRDDAT/LO0686 AS T3 ON T2.CODCIA=T3.CODCIA
                        GROUP BY T2.CODCIA,T3.CODSEC) AS T1
                        INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T4 ON T4.RELCO2=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T5 ON T5.DETC90=T1.CODCIA
                        WHERE T5.DETUSU='${usuario}' AND T5.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC),
                    CTET2 AS (
                        SELECT T2.CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA,T3.MAENO3 COMDES,T6.RELUS7 MON,
                        COALESCE(T1.ANO1,0) ANO1, 0 ANO2,(COALESCE(T1.ANO1,0)) VARIA,'2' VENDEDOR
                        FROM (SELECT A1.CODCIA,A1.CODVEN,SUM(COALESCE(A2.CANTRA,0)) ANO1
                        FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/LO1617 AS A2
                        ON A2.CODCIA=A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO BETWEEN ${rango1} AND ${rango2}
                        GROUP BY A1.CODCIA,A1.CODVEN) AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC,T1.CODCIA)
                    SELECT CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR,COUNT(*) OVER() TOTALROWS
                    FROM(
                        (SELECT CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR FROM CTET1 ORDER BY CODSEC,ID)
                        UNION ALL (SELECT CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR FROM CTET2 ORDER BY CODSEC,ID)
                        UNION ALL (SELECT CTET1.CODSEC,CTET1.ID,CTET1.ID CODCIA,'VENTAS NORMALES' COMDES,CTET1.MON,
                        (CTET1.ANO1-COALESCE(CTET2.ANO1,0)) ANO1,(CTET1.ANO2-COALESCE(CTET2.ANO2,0)) ANO2,
                        (CTET1.VARIA-COALESCE(CTET2.VARIA,0)) VARIA,'1' VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(ANO1) ANO1,SUM(ANO2) ANO2,SUM(VARIA) VARIA FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID=CTET2.ID
                        ORDER BY CTET1.CODSEC,CTET1.ID)
                        ORDER BY CODSEC,ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T.ID
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P'
                    GROUP BY CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR ORDER BY CODSEC,ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC,ID,ID CODCIA,COMDES,MON,ANO1,0 ANO2,(ANO1-0) VARIA FROM(
                        SELECT T2.CODSEC,T1.CODCIA ID,T3.NOMCIA COMDES,T4.RELUS7 MON,
                        COALESCE((SELECT SUM(NUMTRA) FROM LBPRDDAT/LO0849 WHERE FECPRO BETWEEN ${rango1} AND ${rango2} AND CODCIA=T1.CODCIA),0) AS ANO1
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T4 ON T4.RELCO2=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T5 ON T5.DETC90=T1.CODCIA
                        WHERE T5.DETUSU='${usuario}' AND T5.DETPR1='LO1512P') AS T1 WHERE 1=1  ${this.formatCompFiltro(compFiltro, 'ID')}  ORDER BY CODSEC`;
                }
            } else {
                const anoFiltroActual = fechaFiltro.substring(0, 4);
                const mesFiltroActual = fechaFiltro.substring(4, 6);
                const anoFiltroAnterior = String(Number(anoFiltroActual) - 1);
                const mesFiltroAnterior = String(Number(mesFiltroActual) - 1);
                const diaFiltro = fechaFiltro.substring(6, 8);

                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (SELECT CODSEC, ID, CODCIA, COMDES, MON, ANO1,ANO2,VARIA,'0' AS VENDEDOR FROM(SELECT CODSEC,ID, ID CODCIA, COMDES,' ' AS MON, ANOTRA ANO1, ANO2TRA ANO2, (ANOTRA - ANO2TRA) VARIA
                    FROM (SELECT T7.CODSEC CODSEC, T1.CODCIA ID, T4.NOMCIA COMDES, T5.RELUS7 MON, MESTRA, ANOTRA, ANO2TRA
                    FROM (SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS MESTRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroActual}${mesFiltroActual}01' AND '${fechaFiltro}'
                            GROUP BY T2.CODCIA
                        ) AS T1
                        INNER JOIN (
                            SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANOTRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroActual}0101' AND '${fechaFiltro}'
                            GROUP BY T2.CODCIA
                        ) AS T2 ON T1.CODCIA =T2.CODCIA
                        INNER JOIN (
                            SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANO2TRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroAnterior}0101' AND '${anoFiltroAnterior}${mesFiltroActual}${diaFiltro}'
                            GROUP BY T2.CODCIA
                        ) AS T3 ON T1.CODCIA=T3.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T4 ON T4.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T5 ON T5.RELCO2=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T6 ON T6.DETC90=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0686 AS T7 ON T7.CODCIA=T1.CODCIA
                        WHERE T6.DETUSU='${usuario}' AND T6.DETPR1 = 'LO1512P'  ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}
                        ORDER BY T7.CODSEC
                    ) AS TF
                    LEFT OUTER JOIN lbprddat/LO0849 AS TRA
                    ON TF.ID = TRA.CODCIA AND TRA.FECPRO=${fechaFiltro} ORDER BY CODSEC)AS T1 WHERE 1=1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC),
                    CTET2 AS (SELECT T2.CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA,T3.MAENO3 COMDES,
                    T6.RELUS7 AS MON, COALESCE(T1.ANO1,0) ANO1,COALESCE(T1.ANO2,0) ANO2,(T1.ANO1 - T1.ANO2) AS VARIA,'2' AS VENDEDOR
                    FROM (SELECT ANO1.CODCIA,ANO1.CODVEN,ANO1.CANTRA AS ANO1,ANO2.CANTRA AS ANO2
                    FROM (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN (
                        SELECT CODCIA, CODVEN, CANTRA FROM LBPRDDAT/LO161602 WHERE ANOPRO=${anoFiltroActual} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                        UNION ALL SELECT CODCIA, CODVEN, CANTRA FROM LBPRDDAT/LO1617 WHERE FECPRO BETWEEN ${anoFiltroActual}${mesFiltroActual}01 AND ${fechaFiltro}
                    ) AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS ANO1
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN (
                        SELECT CODCIA, CODVEN, CANTRA FROM LBPRDDAT/LO161602 WHERE ANOPRO=${anoFiltroAnterior} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                        UNION ALL SELECT CODCIA, CODVEN, CANTRA FROM LBPRDDAT/LO1617 WHERE FECPRO BETWEEN ${anoFiltroAnterior}${mesFiltroActual}01 AND ${anoFiltroAnterior}${mesFiltroActual}${diaFiltro}
                    ) AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS ANO2
                    ON ANO1.CODCIA = ANO2.CODCIA AND ANO1.CODVEN = ANO2.CODVEN) AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                    INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2 = T1.CODCIA
                    WHERE  T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}
                    ORDER BY T2.CODSEC,T1.CODCIA)
                    SELECT CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR, COUNT(*) OVER() AS TOTALROWS
                    FROM(
                    (SELECT CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR FROM CTET1 ORDER BY CODSEC, ID)
                    UNION ALL (
                    (SELECT CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR FROM CTET2 ORDER BY CODSEC, ID)
                     UNION ALL
                        (
                        SELECT CTET1.CODSEC,CTET1.ID,CTET1.ID AS CODCIA,'VENTAS NORMALES' AS COMDES,CTET1.MON,(CTET1.ANO1 - COALESCE(CTET2.ANO1,0)) AS ANO1,
                        (CTET1.ANO2 - COALESCE(CTET2.ANO2,0)) AS ANO2, (CTET1.VARIA - COALESCE(CTET2.VARIA,0)) AS VARIA,'1' AS VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(ANO1) ANO1,SUM(ANO2) ANO2,SUM(VARIA) VARIA
                         FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID= CTET2.ID
                         ORDER BY CTET1.CODSEC, CTET1.ID
                        )
                    ) ORDER BY CODSEC, ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T.ID
                    WHERE T3.DETUSU = '${usuario}' AND T3.DETPR1 = 'LO1512P'
                    GROUP BY CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR ORDER BY CODSEC, ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC, ID, CODCIA, COMDES, MON, ANO1,ANO2,VARIA FROM(SELECT CODSEC,ID, ID CODCIA, COMDES,' ' AS MON, ANOTRA ANO1, ANO2TRA ANO2, (ANOTRA - ANO2TRA) VARIA
                    FROM (SELECT T7.CODSEC CODSEC, T1.CODCIA ID, T4.NOMCIA COMDES, T5.RELUS7 MON, MESTRA, ANOTRA, ANO2TRA
                    FROM (SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS MESTRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroActual}${mesFiltroActual}01' AND '${fechaFiltro}'
                            GROUP BY T2.CODCIA
                        ) AS T1
                        INNER JOIN (
                            SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANOTRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroActual}0101' AND '${fechaFiltro}'
                            GROUP BY T2.CODCIA
                        ) AS T2 ON T1.CODCIA =T2.CODCIA
                        INNER JOIN (
                            SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANO2TRA
                            FROM lbprddat/LO0849 AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA AND T1.FECPRO BETWEEN '${anoFiltroAnterior}0101' AND '${anoFiltroAnterior}${mesFiltroActual}${diaFiltro}'
                            GROUP BY T2.CODCIA
                        ) AS T3 ON T1.CODCIA=T3.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T4 ON T4.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T5 ON T5.RELCO2=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T6 ON T6.DETC90=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0686 AS T7 ON T7.CODCIA=T1.CODCIA
                        WHERE T6.DETUSU='${usuario}' AND T6.DETPR1 = 'LO1512P'
                        ORDER BY T7.CODSEC
                    ) AS TF
                    LEFT OUTER JOIN lbprddat/LO0849 AS TRA
                    ON TF.ID = TRA.CODCIA AND TRA.FECPRO=${fechaFiltro} ORDER BY CODSEC)AS T1 WHERE 1=1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC`;
                }
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                ANO1: Number(row.ANO1 || 0),
                ANO2: Number(row.ANO2 || 0),
                VARIA: Number(row.VARIA || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listTransacciones2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listValores1(fechaFiltro: string, compFiltro: string, usuario: string, caseVal: string, vendedores: string, rango1: string, rango2: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            let tablaDIA = '';
            let tablaDIAV = '';
            if (caseVal === '3') {
                tablaDIA = 'LO0710';
                tablaDIAV = 'LO1617';
            } else {
                tablaDIA = 'LO0849';
                tablaDIAV = 'LO1518';
            }

            let sql = '';
            if (rango1 && rango2 && Number(rango1) > 0 && Number(rango2) > 0) {
                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (
                        SELECT T2.CODSEC, T1.CODCIA AS ID, T1.NOMCIA AS COMDES, T6.RELUS7 AS MON,
                        COALESCE(T5.SUBTOT, 0) AS SUBMES, 0 AS SUBDIA, 0 AS SUBMES2, 0 AS SUBMES3, '0' AS VENDEDOR
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA) AS T5 ON T5.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2 = T1.CODCIA
                        WHERE T3.DETUSU = '${usuario}' AND T3.DETPR1 = 'LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}
                        ORDER BY T2.CODSEC),
                    CTET2 AS (
                        SELECT T2.CODSEC, T1.CODCIA ID, COALESCE(T3.MAENO3,'VENTAS NORMAL') COMDES,
                        T6.RELUS7 AS MON, 0 AS SUBDIA, COALESCE(T1.SUBMES,0) SUBMES, 0 AS SUBMES2, 0 AS SUBMES3, '2' AS VENDEDOR
                        FROM (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0)) SUBMES
                        FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/${tablaDIAV} AS A2
                        ON A2.CODCIA=A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO BETWEEN ${rango1} AND ${rango2}
                        GROUP BY A1.CODCIA,A1.CODVEN) AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        LEFT JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC,ID)
                    SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,(SUBMES-SUBMES2) AS SUBMES2VARIA,SUBMES3,(SUBMES-SUBMES3) AS SUBMES3VARIA,VENDEDOR, COUNT(*) OVER() AS TOTALROWS FROM(
                        (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,SUBMES3,VENDEDOR FROM CTET1)
                        UNION ALL (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,SUBMES3,VENDEDOR FROM CTET2)
                        UNION ALL (SELECT CTET1.CODSEC,CTET1.ID,'VENTAS NORMALES' COMDES,CTET1.MON,
                        0 AS SUBDIA,
                        (CTET1.SUBMES-COALESCE(CTET2.SUBMES,0)) SUBMES, 0 AS SUBMES2, 0 AS SUBMES3, '1' AS VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(SUBMES) SUBMES FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID=CTET2.ID)
                        ORDER BY CODSEC,ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T.ID
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P'
                    GROUP BY CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,SUBMES3,VENDEDOR ORDER BY CODSEC,ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,(SUBMES - SUBMES2) AS SUBMES2VARIA,SUBMES3,(SUBMES - SUBMES3) AS SUBMES3VARIA,VENDEDOR,COUNT(*) OVER() TOTALROWS FROM(
                        SELECT T2.CODSEC,T1.CODCIA AS ID,T1.NOMCIA AS COMDES,T6.RELUS7 AS MON,
                        0 AS SUBDIA, COALESCE(T5.SUBTOT,0) AS SUBMES, 0 AS SUBMES2, 0 AS SUBMES3, '0' AS VENDEDOR
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA) AS T5 ON T5.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC
                        ) AS T1 GROUP BY CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,SUBMES3,VENDEDOR ORDER BY CODSEC`;
                }
            } else {
                const anoFiltroActual = fechaFiltro.substring(0, 4);
                const mesFiltroActual = fechaFiltro.substring(4, 6);
                const anoFiltroAnterior = String(Number(anoFiltroActual) - 1);
                let mesFiltroAnterior = Number(mesFiltroActual) - 1;
                let anoFiltroComodin = Number(anoFiltroActual);
                if (mesFiltroAnterior === 0) {
                    mesFiltroAnterior = 12;
                    anoFiltroComodin = Number(anoFiltroActual) - 1;
                }
                const diaFiltro = fechaFiltro.substring(6, 8);
                const mesFiltroAnteriorPad = String(mesFiltroAnterior).padStart(2, '0');

                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,SUBMES3,VENDEDOR FROM (
                        SELECT T2.CODSEC,T1.CODCIA AS ID,T1.NOMCIA AS COMDES,T6.RELUS7 AS MON,
                        COALESCE(T4.SUBTOT, 0) AS SUBDIA,COALESCE(T5.SUBTOT, 0) AS SUBMES,
                        COALESCE(T7.SUBTOT, 0) AS SUBMES2,COALESCE(T8.SUBTOT, 0) AS SUBMES3,'0' AS VENDEDOR
                        FROM LBPRDDAT/LO0705 AS T1 INNER JOIN LBPRDDAT/LO0686 AS T2
                        ON T2.CODCIA = T1.CODCIA INNER JOIN LBPRDDAT/DETA1699 AS T3
                        ON T3.DETC90 = T1.CODCIA LEFT JOIN (SELECT CODCIA, SUM(total) AS SUBTOT
                        FROM (SELECT CODCIA,VENDIA AS total FROM LBPRDDAT/LO2132 WHERE FECFAC = ${fechaFiltro}
                        UNION ALL SELECT CODCIA,SUBTOT AS total FROM LBPRDDAT/${tablaDIA} WHERE FECPRO = ${fechaFiltro}
                        UNION ALL SELECT codcia,0 AS total FROM LBPRDDAT/${tablaDIA} WHERE NOT EXISTS (
                        SELECT 1 FROM LBPRDDAT/${tablaDIA} WHERE fecpro = ${fechaFiltro})) AS Total  GROUP BY CODCIA) AS T4
                        ON T4.CODCIA = T1.CODCIA LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT FROM (
                            SELECT CODCIA, VENDIA AS SUBTOT FROM LBPRDDAT/LO2132 WHERE FECFAC BETWEEN ${anoFiltroActual}${mesFiltroActual}01 AND ${fechaFiltro}
                            UNION ALL 
                            SELECT CODCIA, SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${anoFiltroActual}${mesFiltroActual}01 AND ${fechaFiltro}
                        ) GROUP BY CODCIA) AS T5
                        ON T5.CODCIA = T1.CODCIA LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT FROM LBPRDDAT/${tablaDIA}
                        WHERE FECPRO BETWEEN ${anoFiltroComodin}${mesFiltroAnteriorPad}01 AND ${anoFiltroComodin}${mesFiltroAnteriorPad}${diaFiltro}
                        GROUP BY CODCIA) AS T7 ON T7.CODCIA = T1.CODCIA LEFT JOIN
                        (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT FROM LBPRDDAT/${tablaDIA}
                        WHERE FECPRO BETWEEN ${anoFiltroAnterior}${mesFiltroActual}01 AND ${anoFiltroAnterior}${mesFiltroActual}${diaFiltro}
                        GROUP BY CODCIA) AS T8 ON T8.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2 = T1.CODCIA WHERE T3.DETUSU = '${usuario}'
                        AND T3.DETPR1 = 'LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC)
                        ORDER BY CODSEC,ID),
                    CTET2 AS (SELECT T2.CODSEC,T1.CODCIA ID,COALESCE(T3.MAENO3,'VENTAS NORMAL') COMDES,
                    T6.RELUS7 AS MON,COALESCE(T1.SUBDIA,0) SUBDIA, COALESCE(T1.SUBMES,0) SUBMES,
                    T1.SUBMES2 SUBMES2, COALESCE(T1.SUBMES3,0) SUBMES3,'2' AS VENDEDOR
                    FROM (SELECT DIA.CODCIA,DIA.CODVEN,DIA.VALOR SUBDIA,MES.VALOR SUBMES,MES2.VALOR SUBMES2,MES3.VALOR SUBMES3 FROM (
                    SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0)) VALOR
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/${tablaDIAV} AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO= ${fechaFiltro}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS DIA
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0)) VALOR
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/${tablaDIAV} AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO BETWEEN ${anoFiltroActual}${mesFiltroActual}01 AND ${fechaFiltro}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS MES
                    ON DIA.CODCIA = MES.CODCIA AND DIA.CODVEN=MES.CODVEN
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0)) VALOR
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/${tablaDIAV} AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO BETWEEN ${anoFiltroComodin}${mesFiltroAnteriorPad}01 AND ${anoFiltroComodin}${mesFiltroAnteriorPad}${diaFiltro}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS MES2
                    ON DIA.CODCIA = MES2.CODCIA AND DIA.CODVEN=MES2.CODVEN
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0)) VALOR
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/${tablaDIAV} AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO BETWEEN ${anoFiltroAnterior}${mesFiltroActual}01 AND ${anoFiltroAnterior}${mesFiltroActual}${diaFiltro}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS MES3
                    ON DIA.CODCIA = MES3.CODCIA AND DIA.CODVEN=MES3.CODVEN) AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    LEFT JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                    INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2 = T1.CODCIA
                    WHERE T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC,ID)
                    SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,(SUBMES-SUBMES2) AS SUBMES2VARIA,SUBMES3,(SUBMES-SUBMES3) AS SUBMES3VARIA,VENDEDOR, COUNT(*) OVER() AS TOTALROWS FROM(
                        (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,SUBMES3,VENDEDOR FROM CTET1)
                        UNION ALL (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,SUBMES3,VENDEDOR FROM CTET2)
                        UNION ALL (SELECT CTET1.CODSEC,CTET1.ID,'VENTAS NORMALES' COMDES,CTET1.MON,
                        (CTET1.SUBDIA-COALESCE(CTET2.SUBDIA,0)) SUBDIA,
                        (CTET1.SUBMES-COALESCE(CTET2.SUBMES,0)) SUBMES,
                        (CTET1.SUBMES2-COALESCE(CTET2.SUBMES2,0)) SUBMES2,
                        (CTET1.SUBMES3-COALESCE(CTET2.SUBMES3,0)) SUBMES3,'1' AS VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(SUBDIA) SUBDIA,SUM(SUBMES) SUBMES,SUM(SUBMES2) SUBMES2,SUM(SUBMES3) SUBMES3 FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID=CTET2.ID)
                        ORDER BY CODSEC,ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T.ID
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P'
                    GROUP BY CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,SUBMES3,VENDEDOR ORDER BY CODSEC,ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,(SUBMES - SUBMES2) AS SUBMES2VARIA,SUBMES3,(SUBMES - SUBMES3) AS SUBMES3VARIA,VENDEDOR,COUNT(*) OVER() TOTALROWS FROM(
                        SELECT T2.CODSEC,T1.CODCIA AS ID,T1.NOMCIA AS COMDES,T6.RELUS7 AS MON,
                        COALESCE(T4.SUBTOT,0) AS SUBDIA, COALESCE(T5.SUBTOT,0) AS SUBMES, COALESCE(T7.SUBTOT,0) AS SUBMES2, COALESCE(T8.SUBTOT,0) AS SUBMES3, '0' AS VENDEDOR
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(total) AS SUBTOT FROM (
                            SELECT CODCIA, VENDIA AS total FROM LBPRDDAT/LO2132 WHERE FECFAC = ${fechaFiltro}
                            UNION ALL 
                            SELECT CODCIA, SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO = ${fechaFiltro}
                        ) AS Total GROUP BY CODCIA) AS T4 ON T4.CODCIA=T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT FROM (
                            SELECT CODCIA, VENDIA AS SUBTOT FROM LBPRDDAT/LO2132 WHERE FECFAC BETWEEN ${anoFiltroActual}${mesFiltroActual}01 AND ${fechaFiltro}
                            UNION ALL 
                            SELECT CODCIA, SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${anoFiltroActual}${mesFiltroActual}01 AND ${fechaFiltro}
                        ) AS Total GROUP BY CODCIA) AS T5 ON T5.CODCIA=T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${anoFiltroComodin}${mesFiltroAnteriorPad}01 AND ${anoFiltroComodin}${mesFiltroAnteriorPad}${diaFiltro} GROUP BY CODCIA) AS T7 ON T7.CODCIA=T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${anoFiltroAnterior}${mesFiltroActual}01 AND ${anoFiltroAnterior}${mesFiltroActual}${diaFiltro} GROUP BY CODCIA) AS T8 ON T8.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC
                        ) AS T1 GROUP BY CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,SUBMES2,SUBMES3,VENDEDOR ORDER BY CODSEC`;
                }
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES),
                SUBDIA: Number(row.SUBDIA || 0),
                SUBMES: Number(row.SUBMES || 0),
                SUBMES2: Number(row.SUBMES2 || 0),
                SUBMES2VARIA: Number(row.SUBMES2VARIA || 0),
                SUBMES3: Number(row.SUBMES3 || 0),
                SUBMES3VARIA: Number(row.SUBMES3VARIA || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listValores1:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listValores2(fechaFiltro: string, compFiltro: string, usuario: string, caseVal: string, vendedores: string, rango1: string, rango2: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            let tablaDIA = '';
            let tablaMES = '';
            let tablaDIAV = '';
            let tablaMESV = '';
            if (caseVal === '3') {
                tablaDIA = 'LO0710';
                tablaMES = 'LO0711';
                tablaDIAV = 'LO1617';
                tablaMESV = 'LO161602';
            } else {
                tablaDIA = 'LO0849';
                tablaMES = 'LO0850';
                tablaDIAV = 'LO1518';
                tablaMESV = 'LO161501';
            }

            let sql = '';
            if (rango1 && rango2 && Number(rango1) > 0 && Number(rango2) > 0) {
                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (
                        SELECT T2.CODSEC, T1.CODCIA ID, T1.CODCIA CODCIA, T3.NOMCIA COMDES, T4.RELUS7 MON,
                        COALESCE(T1.ANO1,0) ANO1, COALESCE(T1.ANO2,0) ANO2, (COALESCE(T1.ANO1,0)-COALESCE(T1.ANO2,0)) VARIA, '0' VENDEDOR
                        FROM (SELECT T3.CODSEC, T2.CODCIA,
                            COALESCE((SELECT SUM(SUBTOT) FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${rango1} AND ${rango2} AND CODCIA=T2.CODCIA),0) AS ANO1, 0 AS ANO2
                        FROM LBPRDDAT/LO0705 AS T2
                        LEFT JOIN LBPRDDAT/LO0686 AS T3 ON T2.CODCIA=T3.CODCIA
                        GROUP BY T2.CODCIA,T3.CODSEC) AS T1
                        INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T4 ON T4.RELCO2=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T5 ON T5.DETC90=T1.CODCIA
                        WHERE T5.DETUSU='${usuario}' AND T5.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC),
                    CTET2 AS (
                        SELECT T2.CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA,T3.MAENO3 COMDES,T6.RELUS7 MON,
                        COALESCE(T1.ANO1,0) ANO1, 0 ANO2,(COALESCE(T1.ANO1,0)) VARIA,'2' VENDEDOR
                        FROM (SELECT A1.CODCIA,A1.CODVEN,SUM(COALESCE(A2.VALOR,0)) ANO1
                        FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/${tablaDIAV} AS A2
                        ON A2.CODCIA=A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO BETWEEN ${rango1} AND ${rango2}
                        GROUP BY A1.CODCIA,A1.CODVEN) AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC,T1.CODCIA)
                    SELECT CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR,COUNT(*) OVER() TOTALROWS
                    FROM(
                        (SELECT CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR FROM CTET1 ORDER BY CODSEC,ID)
                        UNION ALL (SELECT CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR FROM CTET2 ORDER BY CODSEC,ID)
                        UNION ALL (SELECT CTET1.CODSEC,CTET1.ID,CTET1.ID CODCIA,'VENTAS NORMALES' COMDES,CTET1.MON,
                        (CTET1.ANO1-COALESCE(CTET2.ANO1,0)) ANO1,(CTET1.ANO2-COALESCE(CTET2.ANO2,0)) ANO2,
                        (CTET1.VARIA-COALESCE(CTET2.VARIA,0)) VARIA,'1' VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(ANO1) ANO1,SUM(ANO2) ANO2,SUM(VARIA) VARIA FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID=CTET2.ID
                        ORDER BY CTET1.CODSEC,CTET1.ID)
                        ORDER BY CODSEC,ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T.ID
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P'
                    GROUP BY CODSEC,ID,CODCIA,COMDES,MON,ANO1,ANO2,VARIA,VENDEDOR ORDER BY CODSEC,ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC, ID, CODCIA, COMDES, MON, ANO1, ANO2, VARIA FROM (
                        SELECT T2.CODSEC, T1.CODCIA ID, T3.NOMCIA COMDES, T4.RELUS7 MON,
                        COALESCE((SELECT SUM(SUBTOT) FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${rango1} AND ${rango2} AND CODCIA=T1.CODCIA),0) AS ANO1, 0 AS ANO2,
                        COALESCE((SELECT SUM(SUBTOT) FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${rango1} AND ${rango2} AND CODCIA=T1.CODCIA),0) AS VARIA
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T4 ON T4.RELCO2=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T5 ON T5.DETC90=T1.CODCIA
                        WHERE T5.DETUSU='${usuario}' AND T5.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}) AS T ORDER BY CODSEC`;
                }
            } else {
                const anoFiltroActual = Number(fechaFiltro.substring(0, 4));
                const mesFiltroActual = Number(fechaFiltro.substring(4, 6));
                const anoFiltroAnterior = anoFiltroActual - 1;
                const mesFiltroAnterior = mesFiltroActual - 1;
                const diaFiltro = fechaFiltro.substring(6, 8);

                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (SELECT CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,'0' VENDEDOR
                    FROM (SELECT  T1.CODSEC CODSEC,T1.CODCIA ID,
                    T1.CODCIA CODCIA, T3.NOMCIA COMDES,T4.RELUS7 MON,
                    T1.ANO1 ANO1,COALESCE(T2.ANO2,0) ANO2, (T1.ANO1 - COALESCE(T2.ANO2,0)) VARIA
                    FROM (SELECT T3.CODSEC,T2.CODCIA, COALESCE(SUM(T1.SUBTOT), 0) AS ANO1
                    FROM lbprddat/LO0705 AS T2 LEFT JOIN (
                        SELECT CODCIA, SUBTOT FROM lbprddat/${tablaMES} WHERE ANOPRO = ${anoFiltroActual} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                        UNION ALL SELECT CODCIA, VENDIA AS SUBTOT FROM LBPRDDAT/LO2132 WHERE FECFAC BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro}
                        UNION ALL SELECT CODCIA, SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro}
                    ) AS T1
                    ON T1.CODCIA = T2.CODCIA
                    LEFT JOIN lbprddat/LO0686 AS T3 ON T2.CODCIA = T3.CODCIA
                    GROUP BY T2.CODCIA,T3.CODSEC) AS T1 LEFT JOIN (SELECT T3.CODSEC,T2.CODCIA, COALESCE(SUM(T1.SUBTOT), 0) AS ANO2
                    FROM lbprddat/LO0705 AS T2 LEFT JOIN (
                        SELECT CODCIA, SUBTOT FROM lbprddat/${tablaMES} WHERE ANOPRO = ${anoFiltroAnterior} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                        UNION ALL SELECT CODCIA, SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}01 AND ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}${diaFiltro}
                    ) AS T1
                    ON T1.CODCIA = T2.CODCIA
                    LEFT JOIN lbprddat/LO0686 AS T3 ON T2.CODCIA = T3.CODCIA
                    GROUP BY T2.CODCIA,T3.CODSEC) AS T2 ON T2.CODCIA = T1.CODCIA
                    INNER JOIN lbprddat/LO0705 AS T3 ON T3.CODCIA = T1.CODCIA
                    INNER JOIN lbprddat/RELAR4 AS T4 ON T4.RELCO2 = T1.CODCIA
                    INNER JOIN lbprddat/DETA1699 AS T5 ON T5.DETC90 = T1.CODCIA WHERE
                    T5.DETUSU = '${usuario}' AND T5.DETPR1 = 'LO1512P') AS T1
                    WHERE 1 = 1 ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC),
                    CTET2 AS ( SELECT T2.CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA,T3.MAENO3 COMDES,
                    T6.RELUS7 AS MON, COALESCE(T1.ANO1,0) ANO1,COALESCE(T1.ANO2,0) ANO2,T1.VARIA,'2' AS VENDEDOR
                    FROM (SELECT ANO1.CODCIA,ANO1.CODVEN,ANO1.VALOR AS ANO1, ANO2.VALOR AS ANO2, (ANO1.VALOR - ANO2.VALOR) AS VARIA
                    FROM (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0)) VALOR, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN (
                        SELECT CODCIA, CODVEN, VALOR, CANTRA FROM LBPRDDAT/${tablaMESV} WHERE ANOPRO=${anoFiltroActual} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                        UNION ALL SELECT CODCIA, CODVEN, VALOR, CANTRA FROM LBPRDDAT/${tablaDIAV} WHERE FECPRO BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro}
                    ) AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS ANO1
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0)) VALOR, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN (
                        SELECT CODCIA, CODVEN, VALOR, CANTRA FROM LBPRDDAT/${tablaMESV} WHERE ANOPRO=${anoFiltroAnterior} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                        UNION ALL SELECT CODCIA, CODVEN, VALOR, CANTRA FROM LBPRDDAT/${tablaDIAV} WHERE FECPRO BETWEEN ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}01 AND ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}${diaFiltro}
                    ) AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS ANO2
                    ON ANO1.CODCIA = ANO2.CODCIA AND ANO1.CODVEN = ANO2.CODVEN) AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                    INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2 = T1.CODCIA
                    WHERE  T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')}
                    ORDER BY T2.CODSEC,T1.CODCIA)
                    SELECT CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR, COUNT(*) OVER() AS TOTALROWS
                    FROM(
                    (SELECT CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR FROM CTET1 ORDER BY CODSEC, ID)
                    UNION ALL (
                    (SELECT CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR FROM CTET2 ORDER BY CODSEC, ID)
                     UNION ALL
                        (
                        SELECT CTET1.CODSEC,CTET1.ID,CTET1.ID AS CODCIA,'VENTAS NORMALES' AS COMDES,CTET1.MON,(CTET1.ANO1 - COALESCE(CTET2.ANO1,0)) AS ANO1,
                        (CTET1.ANO2 - COALESCE(CTET2.ANO2,0)) AS ANO2, (CTET1.VARIA - COALESCE(CTET2.VARIA,0)) AS VARIA,'1' AS VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(ANO1) ANO1,SUM(ANO2) ANO2,SUM(VARIA) VARIA
                         FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID= CTET2.ID
                         ORDER BY CTET1.CODSEC, CTET1.ID
                        )
                    ) ORDER BY CODSEC, ID)AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T.ID
                    WHERE T3.DETUSU = '${usuario}' AND T3.DETPR1 = 'LO1512P'
                    GROUP BY CODSEC, ID,CODCIA, COMDES,MON, ANO1, ANO2, VARIA,VENDEDOR ORDER BY CODSEC, ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT T1.CODSEC CODSEC,T1.CODCIA ID,T1.CODCIA CODCIA, T3.NOMCIA COMDES,T4.RELUS7 MON,T1.ANO1 ANO1,T2.ANO2 ANO2,
                  (T1.ANO1 - T2.ANO2) VARIA
                  FROM (SELECT T3.CODSEC,T2.CODCIA, COALESCE(SUM(T1.SUBTOT), 0) AS ANO1
                  FROM (
                    SELECT CODCIA, SUBTOT FROM lbprddat/${tablaMES} WHERE ANOPRO = ${anoFiltroActual} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                    UNION ALL SELECT CODCIA, VENDIA AS SUBTOT FROM LBPRDDAT/LO2132 WHERE FECFAC BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro}
                    UNION ALL SELECT CODCIA, SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01 AND ${fechaFiltro}
                  ) AS T1
                  INNER JOIN LBPRDDAT/LO0686 AS T3 ON T1.CODCIA = T3.CODCIA
                  RIGHT JOIN LBPRDDAT/LO0705 AS T2
                  ON T1.CODCIA = T2.CODCIA
                  GROUP BY T2.CODCIA,T3.CODSEC) AS T1
                  INNER JOIN (SELECT T3.CODSEC,T2.CODCIA, COALESCE(SUM(T1.SUBTOT), 0) AS ANO2
                  FROM (
                    SELECT CODCIA, SUBTOT FROM lbprddat/${tablaMES} WHERE ANOPRO = ${anoFiltroAnterior} AND MESPRO BETWEEN 1 AND ${mesFiltroAnterior}
                    UNION ALL SELECT CODCIA, SUBTOT FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}01 AND ${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}${diaFiltro}
                  ) AS T1
                  INNER JOIN LBPRDDAT/LO0686 AS T3 ON T1.CODCIA = T3.CODCIA
                  RIGHT JOIN LBPRDDAT/LO0705 AS T2
                  ON T1.CODCIA = T2.CODCIA
                  GROUP BY T2.CODCIA,T3.CODSEC) AS T2
                  ON T2.CODCIA=T1.CODCIA INNER JOIN LBPRDDAT/LO0705 AS T3
                  ON T3.CODCIA=T1.CODCIA INNER JOIN LBPRDDAT/RELAR4 AS T4
                  ON T4.RELCO2=T1.CODCIA INNER JOIN LBPRDDAT/DETA1699 AS T5
                  ON T5.DETC90=T1.CODCIA
                  WHERE T5.DETUSU='${usuario}' AND T5.DETPR1 = 'LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T1.CODSEC`;
                }
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES),
                ANO1: Number(row.ANO1 || 0),
                ANO2: Number(row.ANO2 || 0),
                VARIA: Number(row.VARIA || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listValores2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listValores3(fechaFiltro: string, compFiltro: string, usuario: string, caseVal: string, vendedores: string, rango1: string, rango2: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            let tablaDIA = '';
            let tablaDIAV = '';
            let tablaMES = '';
            let tablaMESV = '';
            if (caseVal === '3') {
                tablaDIA = 'LO0710';
                tablaMES = 'LO0711';
                tablaDIAV = 'LO1617';
                tablaMESV = 'LO161602';
            } else {
                tablaDIA = 'LO0849';
                tablaMES = 'LO0850';
                tablaDIAV = 'LO1518';
                tablaMESV = 'LO161501';
            }

            let sql = '';
            if (rango1 && rango2 && Number(rango1) > 0 && Number(rango2) > 0) {
                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (
                        SELECT T2.CODSEC, T1.CODCIA AS ID, T1.NOMCIA AS COMDES, T6.RELUS7 AS MON,
                        COALESCE(U.SUBTOT,0) AS SUBMES, COALESCE(U.NUMTRA,0) AS MESTRA, '0' AS VENDEDOR
                        FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T1.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT, SUM(NUMTRA) AS NUMTRA FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA) AS U ON U.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC),
                    CTET2 AS (
                        SELECT T2.CODSEC,T1.CODCIA ID,T3.MAENO3 COMDES,T6.RELUS7 MON,
                        COALESCE(U.SUBMES,0) SUBMES,COALESCE(U.MESTRA,0) MESTRA,'2' VENDEDOR
                        FROM LBPRDDAT/LO1517 AS T1
                        LEFT JOIN (SELECT CODCIA,CODVEN,SUM(COALESCE(VALOR,0)) SUBMES, SUM(COALESCE(CANTRA,0)) MESTRA FROM LBPRDDAT/${tablaDIAV} WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA,CODVEN) AS U ON U.CODCIA=T1.CODCIA AND U.CODVEN=T1.CODVEN
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                        LEFT JOIN LBPRDDAT/MAEA01 AS T3 ON T1.CODCIA=T3.MAEC14 AND T1.CODVEN=T3.MAEC15
                        INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                        WHERE T1.CODCIA NOT IN(77,54) ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY CODSEC,ID)
                    SELECT CODSEC,ID,COMDES,MON,0 AS PRODIA,
                    CASE WHEN MESTRA>0 THEN (SUBMES/MESTRA) ELSE 0 END AS PROMES,
                    0 AS PROANO, 0 AS PROANO2,
                    VENDEDOR, COUNT(*) OVER() AS TOTALROWS
                    FROM(
                        (SELECT CODSEC,ID,COMDES,MON,SUBMES,MESTRA,VENDEDOR FROM CTET1)
                        UNION ALL (SELECT CODSEC,ID,COMDES,MON,SUBMES,MESTRA,VENDEDOR FROM CTET2)
                        UNION ALL (SELECT CTET1.CODSEC,CTET1.ID,'VENTAS NORMALES' COMDES,CTET1.MON,
                        (CTET1.SUBMES-COALESCE(CTET2.SUBMES,0)) SUBMES,
                        (CTET1.MESTRA-COALESCE(CTET2.MESTRA,0)) MESTRA,'1' VENDEDOR FROM CTET1 INNER JOIN
                        (SELECT ID,SUM(SUBMES) SUBMES,SUM(MESTRA) MESTRA FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID=CTET2.ID)
                        ORDER BY CODSEC,ID) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T.ID
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P'
                    GROUP BY CODSEC,ID,COMDES,MON,SUBMES,MESTRA,VENDEDOR ORDER BY CODSEC,ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC,ID,COMDES,MON,0 AS PRODIA,
                    CASE WHEN NUMTRA>0 THEN (SUBMES/NUMTRA) ELSE 0 END AS PROMES, 0 AS PROANO, 0 AS PROANO2 FROM(
                    SELECT T2.CODSEC,T1.CODCIA ID,T1.NOMCIA COMDES,T6.RELUS7 MON,
                    COALESCE(U.SUBTOT,0) SUBMES,COALESCE(U.NUMTRA,0) NUMTRA
                    FROM LBPRDDAT/LO0705 AS T1
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA=T1.CODCIA
                    INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T1.CODCIA
                    LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) AS SUBTOT, SUM(NUMTRA) AS NUMTRA FROM LBPRDDAT/${tablaDIA} WHERE FECPRO BETWEEN ${rango1} AND ${rango2} GROUP BY CODCIA) AS U ON U.CODCIA=T1.CODCIA
                    INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2=T1.CODCIA
                    WHERE T3.DETUSU='${usuario}' AND T3.DETPR1='LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC
                    ) AS T ORDER BY CODSEC`;
                }
            } else {
                const anoFiltroActual = Number(fechaFiltro.substring(0, 4));
                const mesFiltroActual = Number(fechaFiltro.substring(4, 6));
                const anoFiltroAnterior = anoFiltroActual - 1;
                const diaFiltro = fechaFiltro.substring(6, 8);

                if (vendedores === '1') {
                    sql = `WITH CTET1 AS (SELECT T2.CODSEC,T1.CODCIA AS ID,T1.NOMCIA AS COMDES,T6.RELUS7 AS MON,
                    T4.SUBTOT AS SUBDIA,T4.NUMTRA AS DIATRA, T5.SUBTOT AS SUBMES, T5.NUMTRA AS MESTRA,
                    T7.SUBTOT AS ANO1, T7.NUMTRA AS ANO1TRA,T8.SUBTOT AS ANO2, T8.NUMTRA AS ANO2TRA,
                    ( T7.SUBTOT - T8.SUBTOT) AS VARIA,'0' AS VENDEDOR
                    FROM LBPRDDAT/LO0705 AS T1 INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T1.CODCIA
                    LEFT JOIN (SELECT Total.CODCIA, Total.SUBTOT,COALESCE(TRA.NUMTRA, 0) AS NUMTRA
                    FROM (SELECT CODCIA, SUM(total) AS SUBTOT FROM (
                    SELECT CODCIA, VENDIA AS total, 1 NUMTRA FROM
                    LBPRDDAT/LO2132 WHERE FECFAC = ${fechaFiltro} UNION ALL SELECT
                    CODCIA AS CODCIA, SUBTOT AS total, NUMTRA FROM LBPRDDAT/${tablaDIA}
                    WHERE FECPRO = ${fechaFiltro} UNION ALL SELECT codcia, 0 AS total, NUMTRA
                    FROM LBPRDDAT/${tablaDIA} WHERE NOT EXISTS ( SELECT 1 FROM LBPRDDAT/${tablaDIA}
                    WHERE fecpro = ${fechaFiltro}))GROUP BY CODCIA) AS Total
                    LEFT JOIN LBPRDDAT/${tablaDIA} AS TRA ON TRA.CODCIA = Total.CODCIA AND
                    TRA.FECPRO = ${fechaFiltro}) AS T4 ON T4.CODCIA = T1.CODCIA LEFT JOIN
                    (SELECT CODCIA, SUM(SUBTOT) SUBTOT,NUMTRA  FROM(SELECT codcia, subtot,NUMTRA
                    FROM LBPRDDAT/${tablaMES} WHERE MESPRO = ${mesFiltroActual} AND ANOPRO = ${anoFiltroActual} UNION ALL
                    SELECT codcia, 0 AS subtot,0 AS NUMTRA FROM LBPRDDAT/${tablaMES} WHERE NOT EXISTS (
                    SELECT 1 FROM LBPRDDAT/${tablaMES} WHERE MESPRO = ${mesFiltroActual} AND ANOPRO = ${anoFiltroActual})
                    GROUP BY  CODCIA,NUMTRA)GROUP BY CODCIA,NUMTRA ORDER BY CODCIA ) AS T5 ON T5.CODCIA = T1.CODCIA
                    LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) SUBTOT,SUM(NUMTRA) NUMTRA  FROM(SELECT codcia, subtot,NUMTRA
                    FROM LBPRDDAT/${tablaMES} WHERE MESPRO BETWEEN 1 AND ${mesFiltroActual} AND ANOPRO = ${anoFiltroActual} UNION ALL
                    SELECT codcia, 0 AS subtot,0 AS NUMTRA FROM LBPRDDAT/${tablaMES} WHERE NOT EXISTS (
                    SELECT 1 FROM LBPRDDAT/${tablaMES} WHERE MESPRO BETWEEN 1 AND ${mesFiltroActual} AND ANOPRO = ${anoFiltroActual})
                    GROUP BY  CODCIA)GROUP BY CODCIA ORDER BY CODCIA ) AS T7 ON T7.CODCIA = T1.CODCIA
                    LEFT JOIN (SELECT CODCIA, SUM(SUBTOT) SUBTOT,SUM(NUMTRA) NUMTRA  FROM(SELECT codcia, subtot,NUMTRA
                    FROM LBPRDDAT/${tablaMES} WHERE MESPRO BETWEEN 1 AND ${mesFiltroActual} AND ANOPRO = ${anoFiltroAnterior} UNION ALL
                    SELECT codcia, 0 AS subtot,0 AS NUMTRA FROM LBPRDDAT/${tablaMES} WHERE NOT EXISTS (
                    SELECT 1 FROM LBPRDDAT/${tablaMES} WHERE MESPRO BETWEEN 1 AND ${mesFiltroActual} AND ANOPRO = ${anoFiltroAnterior})
                    GROUP BY  CODCIA)GROUP BY CODCIA ORDER BY CODCIA ) AS T8 ON T8.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2 = T1.CODCIA WHERE T3.DETUSU = '${usuario}'
                    AND T3.DETPR1 = 'LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC, T1.CODCIA),
                    CTET2 AS(SELECT T2.CODSEC CODSEC,T1.CODCIA ID,T4.MAENO3 COMDES,T6.RELUS7 AS MON,
                    DIA.VALOR AS SUBDIA, DIA.CANTRA AS DIATRA, MES.VALOR AS SUBMES, MES.CANTRA AS MESTRA,
                    T1.VALOR AS ANO1, T1.CANTRA AS ANO1TRA,ANO2.VALOR AS ANO2, ANO2.CANTRA AS ANO2TRA, (T1.VALOR - ANO2.VALOR) AS VARIA,'2' AS VENDEDOR
                    FROM (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0)) VALOR, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/${tablaMESV} AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.ANOPRO=${anoFiltroActual} AND A2.MESPRO BETWEEN 1 AND ${mesFiltroActual}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS T1
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0)) VALOR, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/${tablaMESV} AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.ANOPRO=${anoFiltroAnterior} AND A2.MESPRO BETWEEN 1 AND ${mesFiltroActual}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS ANO2
                    ON T1.CODCIA = ANO2.CODCIA AND T1.CODVEN = ANO2.CODVEN
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0))
                    AS VALOR, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/${tablaMESV} AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.ANOPRO=${anoFiltroActual} AND A2.MESPRO= ${mesFiltroActual}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS MES
                    ON T1.CODCIA = MES.CODCIA AND T1.CODVEN = MES.CODVEN
                    INNER JOIN (SELECT A1.CODCIA, A1.CODVEN, SUM(COALESCE(A2.VALOR,0)) VALOR, SUM(COALESCE(A2.CANTRA,0)) CANTRA
                    FROM LBPRDDAT/LO1517 AS A1 LEFT JOIN LBPRDDAT/${tablaDIAV} AS A2
                    ON A2.CODCIA = A1.CODCIA AND A2.CODVEN=A1.CODVEN AND A2.FECPRO=  ${fechaFiltro}
                    GROUP BY A1.CODCIA,A1.CODVEN ORDER BY A1.CODCIA,A1.CODVEN) AS DIA
                    ON T1.CODCIA = DIA.CODCIA AND T1.CODVEN = DIA.CODVEN
                    INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                    INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T1.CODCIA
                    LEFT JOIN LBPRDDAT/MAEA01 AS T4 ON T1.CODCIA=T4.MAEC14 AND T1.CODVEN=T4.MAEC15
                    INNER JOIN LBPRDDAT/RELAR4 AS T6 ON T6.RELCO2 = T1.CODCIA WHERE T3.DETUSU = '${usuario}'
                    AND T3.DETPR1 = 'LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} AND T1.CODCIA NOT IN(77,54)
                    ORDER BY T1.CODCIA, T1.CODVEN)
                    SELECT CODSEC,ID,COMDES,MON,PRODIA,PROMES,PROANO,PROANO2,VENDEDOR, COUNT(*) OVER() AS TOTALROWS FROM (
                    SELECT CODSEC,ID,COMDES,MON,COALESCE((SUBDIA/NULLIF(DIATRA,0)),0) PRODIA,COALESCE((SUBMES/NULLIF(MESTRA,0)),0) PROMES,COALESCE((ANO1/NULLIF(ANO1TRA,0)),0) PROANO,COALESCE((ANO2/NULLIF(ANO2TRA,0)),0) PROANO2,VENDEDOR
                    FROM (
                            (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,ANO1,ANO2,VARIA,DIATRA,MESTRA,ANO1TRA,ANO2TRA,VENDEDOR FROM CTET1 ORDER BY CODSEC,ID)
                             UNION ALL
                            (SELECT CODSEC,ID,COMDES,MON,SUBDIA,SUBMES,ANO1,ANO2,VARIA,DIATRA,MESTRA,ANO1TRA,ANO2TRA,VENDEDOR FROM CTET2 ORDER BY CODSEC,ID)
                            UNION ALL
                            (
                            SELECT CTET1.CODSEC,CTET1.ID,'VENTAS NORMALES' AS COMDES,CTET1.MON,
                            (CTET1.SUBDIA - COALESCE(CTET2.SUBDIA,0)) AS SUBDIA,
                            (CTET1.SUBMES - COALESCE(CTET2.SUBMES,0)) AS SUBMES,
                            (CTET1.ANO1 - COALESCE(CTET2.ANO1,0)) AS ANO1,
                            (CTET1.ANO2 - COALESCE(CTET2.ANO2,0)) AS ANO2,
                            (CTET1.VARIA - COALESCE(CTET2.VARIA,0)) AS VARIA,
                            (CTET1.DIATRA - COALESCE(CTET2.DIATRA,0)) AS DIATRA,
                            (CTET1.MESTRA - COALESCE(CTET2.MESTRA,0)) AS MESTRA,
                            (CTET1.ANO1TRA - COALESCE(CTET2.ANO1TRA,0)) AS ANO1TRA,
                            (CTET1.ANO2TRA - COALESCE(CTET2.ANO2TRA,0)) AS ANO2TRA,
                             '1' AS VENDEDOR FROM CTET1 INNER JOIN
                            (SELECT ID,SUM(ANO1) ANO1,SUM(ANO2) ANO2,SUM(VARIA) VARIA,SUM(SUBDIA) SUBDIA,SUM(SUBMES) SUBMES,SUM(DIATRA) DIATRA,SUM(MESTRA) MESTRA,SUM(ANO1TRA) ANO1TRA,SUM(ANO2TRA) ANO2TRA
                             FROM CTET2 GROUP BY ID) AS CTET2 ON CTET1.ID= CTET2.ID
                             ORDER BY CTET1.CODSEC, CTET1.ID
                            )
                    )) AS T INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90 = T.ID
                    WHERE T3.DETUSU = '${usuario}' AND T3.DETPR1 = 'LO1512P'
                    ORDER BY CODSEC, ID,VENDEDOR,COMDES`;
                } else {
                    sql = `SELECT CODSEC,ID,COMDES,MON,COALESCE((SUBDIA/NULLIF(DIATRA,0)),0) PRODIA,COALESCE((SUBMES/NULLIF(MESTRA,0)),0) PROMES,COALESCE((ANO1/NULLIF(ANOTRA,0)),0) PROANO,COALESCE((ANO2/NULLIF(ANO2TRA,0)),0) PROANO2 FROM(SELECT T1.CODSEC,T1.ID,T1.COMDES,T1.MON, T1.SUBDIA,T1.SUBMES,T2.ANO1,T2.ANO2,T2.VARIA,T1.DIATRA,T3.MESTRA,T3.ANOTRA,T3.ANO2TRA FROM (SELECT T2.CODSEC,T1.CODCIA AS ID,
                        T1.NOMCIA AS COMDES,T6.RELUS7 AS MON, T4.SUBTOT AS SUBDIA,T4.NUMTRA AS DIATRA,
                        T5.SUBTOT AS SUBMES FROM LBPRDDAT/LO0705 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T3 ON T3.DETC90=T1.CODCIA
                        LEFT JOIN (SELECT Total.CODCIA, Total.SUBTOT, COALESCE(TRA.NUMTRA, 0) AS NUMTRA
                    FROM (SELECT CODCIA, SUM(total) AS SUBTOT
                            FROM (SELECT CODCIA, VENDIA AS total, 1 NUMTRA
                            FROM LBPRDDAT/LO2132 WHERE FECFAC = ${fechaFiltro}
                            UNION ALL SELECT CODCIA AS CODCIA, SUBTOT AS total, NUMTRA
                            FROM LBPRDDAT/${tablaDIA} WHERE FECPRO = ${fechaFiltro} UNION ALL
                            SELECT codcia, 0 AS total, NUMTRA FROM LBPRDDAT/${tablaDIA}
                            WHERE NOT EXISTS (SELECT 1 FROM LBPRDDAT/${tablaDIA} WHERE fecpro=${fechaFiltro}
                            ))GROUP BY CODCIA) AS Total LEFT JOIN LBPRDDAT/${tablaDIA} AS TRA
                    ON TRA.CODCIA = Total.CODCIA AND TRA.FECPRO = ${fechaFiltro}) AS T4 ON T4.CODCIA = T1.CODCIA
                        LEFT JOIN ( SELECT CODCIA, SUM(SUBTOT) SUBTOT FROM(
                        SELECT codcia, subtot FROM LBPRDDAT/${tablaMES}
                        WHERE MESPRO = ${mesFiltroActual} AND ANOPRO =${anoFiltroActual} UNION ALL SELECT codcia, 0 AS subtot FROM LBPRDDAT/${tablaMES}
                        WHERE NOT EXISTS (SELECT 1 FROM LBPRDDAT/${tablaMES} WHERE MESPRO= ${mesFiltroActual} AND ANOPRO=${anoFiltroActual} )GROUP BY CODCIA)GROUP BY CODCIA ORDER BY CODCIA) AS T5
                        ON T5.CODCIA = T1.CODCIA INNER JOIN LBPRDDAT/RELAR4 AS T6 ON
                        T6.RELCO2 = T1.CODCIA WHERE T3.DETUSU='${usuario}' AND T3.DETPR1 = 'LO1512P' ${this.formatCompFiltro(compFiltro, 'T1.CODCIA')} ORDER BY T2.CODSEC) AS T1
                        INNER JOIN (
                        SELECT T1.CODSEC CODSEC,T1.CODCIA ID,T3.NOMCIA COMDES,T4.RELUS7 MON,T1.ANO1 ANO1,T2.ANO2 ANO2,
                        (T1.ANO1 - T2.ANO2) VARIA
                        FROM (SELECT T3.CODSEC,T2.CODCIA, COALESCE(SUM(T1.SUBTOT), 0) AS ANO1
                        FROM lbprddat/${tablaMES} AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T3 ON T1.CODCIA = T3.CODCIA
                        RIGHT JOIN LBPRDDAT/LO0705 AS T2
                        ON T1.CODCIA = T2.CODCIA
                        AND T1.ANOPRO = ${anoFiltroActual}
                        AND T1.MESPRO BETWEEN 1 AND ${mesFiltroActual}
                        GROUP BY T2.CODCIA,T3.CODSEC) AS T1
                        INNER JOIN (SELECT T3.CODSEC,T2.CODCIA, COALESCE(SUM(T1.SUBTOT), 0) AS ANO2
                        FROM lbprddat/${tablaMES} AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T3 ON T1.CODCIA = T3.CODCIA
                        RIGHT JOIN LBPRDDAT/LO0705 AS T2
                        ON T1.CODCIA = T2.CODCIA
                        AND T1.ANOPRO = ${anoFiltroAnterior}
                        AND T1.MESPRO BETWEEN 1 AND ${mesFiltroActual}
                        GROUP BY T2.CODCIA,T3.CODSEC) AS T2
                        ON T2.CODCIA=T1.CODCIA INNER JOIN LBPRDDAT/LO0705 AS T3
                        ON T3.CODCIA=T1.CODCIA INNER JOIN LBPRDDAT/RELAR4 AS T4
                        ON T4.RELCO2=T1.CODCIA INNER JOIN LBPRDDAT/DETA1699 AS T5
                        ON T5.DETC90=T1.CODCIA
                        WHERE T5.DETUSU='${usuario}' AND T5.DETPR1 = 'LO1512P' ORDER BY T2.CODSEC) AS T2 ON T1.ID=T2.ID
                        INNER JOIN (
                        SELECT T7.CODSEC CODSEC, T1.CODCIA ID,T4.NOMCIA COMDES,T5.RELUS7 MON,MESTRA,ANOTRA,ANO2TRA FROM(
                            SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS MESTRA
                            FROM lbprddat/${tablaDIA} AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2
                            ON T1.CODCIA = T2.CODCIA
                            AND T1.FECPRO BETWEEN '${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}01' AND '${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}31'
                            GROUP BY T2.CODCIA) AS T1 INNER JOIN (SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANOTRA
                            FROM lbprddat/${tablaDIA} AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2
                            ON T1.CODCIA = T2.CODCIA
                            AND T1.FECPRO BETWEEN '${anoFiltroActual}0101' AND '${anoFiltroActual}${String(mesFiltroActual).padStart(2, '0')}31'
                            GROUP BY T2.CODCIA) AS T2 ON T1.CODCIA =T2.CODCIA
                        INNER JOIN (SELECT T2.CODCIA, COALESCE(SUM(T1.NUMTRA), 0) AS ANO2TRA
                            FROM lbprddat/${tablaDIA} AS T1
                            RIGHT JOIN lbprddat/LO0705 AS T2
                            ON T1.CODCIA = T2.CODCIA
                            AND T1.FECPRO BETWEEN '${anoFiltroAnterior}0101' AND '${anoFiltroAnterior}${String(mesFiltroActual).padStart(2, '0')}31'
                            GROUP BY T2.CODCIA) AS T3 ON T1.CODCIA=T3.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T4 ON T4.CODCIA=T1.CODCIA
                        INNER JOIN LBPRDDAT/RELAR4 AS T5 ON T5.RELCO2=T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA1699 AS T6 ON T6.DETC90=T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0686 AS T7 ON T7.CODCIA=T1.CODCIA
                        WHERE T6.DETUSU='${usuario}' AND T6.DETPR1 = 'LO1512P') AS T3 ON T3.ID = T1.ID) ORDER BY CODSEC ASC`;
                }
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                PRODIA: Number(row.PRODIA || 0),
                PROMES: Number(row.PROMES || 0),
                PROANO: Number(row.PROANO || 0),
                PROANO2: Number(row.PROANO2 || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listValores3:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listValores1B(fechaFiltro: string, compFiltro: string, usuario: string, caseVal: string, vendedores: string, rango1: string, rango2: string): Promise<any> {
        // En PHP, listValores1B tiene exactamente el mismo cuerpo de lógica que listValores1,
        // así que podemos reutilizar listValores1 para evitar código duplicado.
        return this.listValores1(fechaFiltro, compFiltro, usuario, caseVal, vendedores, rango1, rango2);
    }

    async listFacturas(fechaFiltro: string, compFiltro: string, ck1: string, noFiltro: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            let sql = '';
            const formattedCk1 = this.formatBoolean(ck1);

            if (formattedCk1 === 'true') {
                if (noFiltro !== '0') {
                    sql = `SELECT FACCO4,FACNU3,FACAN1,(TM1.FACTO2 * TM1.FACFA3)-COALESCE((TM2.VALDES* TM1.FACFA3), 0) AS FACTO2,(TM1.FACSU3 * TM1.FACFA3)-COALESCE((TM2.VALBRU* TM1.FACFA3), 0) AS FACSU3,(TM1.FACIM1 * TM1.FACFA3)-COALESCE((TM2.VALIMP* TM1.FACFA3), 0) AS FACIM1,(TM1.FACTO3 * TM1.FACFA3)-COALESCE((TM2.VALNET* TM1.FACFA3), 0) AS FACTO3,FACFA3,FACFE1,FACTI3 FROM(
                    SELECT FACCO4,FACNU3,FACAN1,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACFE1,FACTI3 FROM(SELECT CODCIA FACCO4,TOTDES FACTO2, TOTCDE FACSU3, VALIMP FACIM1,TOTFIN FACTO3,FACCAM FACFA3,FECFAC FACFE1,NUMFAC FACNU3,ESTADO FACAN1,TIPFAC FACTI3
                    FROM LBPRDDAT/LO042902 UNION ALL SELECT FACCO4,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACFE1,FACNU3,FACAN1,FACTI3
                    FROM LBPRDDAT/FACAR213)AS T1 LEFT JOIN LBPRDDAT/LO145101 AS T2 ON T1.FACNU3 = T2.NUMFAC WHERE FACCO4=${compFiltro} AND FACFE1=${fechaFiltro} AND FACAN1<>'A' AND T2.NUMFAC IS NULL) AS TM1 LEFT JOIN
                    LBPRDDAT/LO076804 AS TM2 ON TM1.FACNU3 = TM2.FACSIS AND TM1.FACCO4 = TM2.CODCIA`;
                } else {
                    const anoFiltro = fechaFiltro.substring(4, 8);
                    const mesFiltro = fechaFiltro.substring(2, 4);
                    sql = `SELECT FACCO4,FACNU3,FACFE1,FACTI3,FACTO2,FACSU3,FACIM1,FACTO3
                    FROM (SELECT FACCO4,CASE WHEN FACCO4=1 AND FACTI3='USS' THEN 'LPS' ELSE FACTI3 END AS FACTI3,FACNU3,FACANO,FACME1,FACFE1,FACAN1,(TM1.FACTO2 * TM1.FACFA3)-COALESCE((TM2.VALDES* TM1.FACFA3), 0) AS FACTO2,(TM1.FACSU3 * TM1.FACFA3)-COALESCE((TM2.VALBRU* TM1.FACFA3), 0) AS FACSU3,
                    (TM1.FACIM1 * TM1.FACFA3)-COALESCE((TM2.VALIMP* TM1.FACFA3), 0) AS FACIM1,(TM1.FACTO3 * TM1.FACFA3)-COALESCE((TM2.VALNET* TM1.FACFA3), 0) AS FACTO3,FACFA3
                    FROM(SELECT FACCO4,FACNU3,FACAN1,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACANO,FACME1,FACFE1,FACTI3 FROM(SELECT CODCIA FACCO4,TOTDES FACTO2, TOTCDE FACSU3, VALIMP FACIM1,
                    TOTFIN FACTO3,FACCAM FACFA3,ANOPRO FACANO,MESPRO FACME1,FECFAC FACFE1,NUMFAC FACNU3,ESTADO FACAN1,TIPFAC FACTI3
                    FROM LBPRDDAT/LO042902 UNION ALL SELECT FACCO4,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACANO,FACME1,FACFE1,FACNU3,FACAN1,FACTI3
                    FROM LBPRDDAT/FACAR213)AS T1 LEFT JOIN LBPRDDAT/LO145101 AS T2 ON T1.FACNU3 = T2.NUMFAC WHERE FACCO4=${compFiltro} AND FACME1=${mesFiltro} AND FACANO=${anoFiltro} AND FACAN1<>'A' AND T2.NUMFAC IS NULL) AS TM1 LEFT JOIN
                    LBPRDDAT/LO076804 AS TM2 ON TM1.FACNU3 = TM2.FACSIS AND TM1.FACCO4 = TM2.CODCIA )`;
                }
            } else {
                if (noFiltro !== '0') {
                    sql = `SELECT FACCO4,FACNU3,FACTO2,FACFE1,FACSU3-VALTOTR FACSU3,(FACIM1 -(VALTOTR * (VALIMP/FACSU3))) FACIM1,CASE WHEN (FACTO3-VALTOTR-(VALTOTR * (VALIMP/FACSU3)))<0 THEN 0 ELSE FACTO3-VALTOTR-(VALTOTR * (VALIMP/FACSU3)) END FACTO3,FACTI3 FROM (
                        SELECT FACCO4,FACIM1,FACNU3,FACFE1,FACTO2,(FACSU3* FACFA3) FACSU3,COALESCE((VALCDE* FACFA3), 0) AS VALTOTR,(FACIM1* FACFA3) VALIMP, (FACTO3 * FACFA3) FACTO3,FACTI3 FROM(
                        SELECT * FROM(SELECT CODCIA FACCO4,TOTDES FACTO2, TOTCDE FACSU3, VALIMP FACIM1,TOTFIN FACTO3,FACCAM FACFA3, FECFAC FACFE1,ANOPRO FACANO,
                        MESPRO FACME1,NUMP10 FACP10,NUMFAC FACNU3,ESTADO FACAN1,TIPFAC FACTI3
                        FROM LBPRDDAT/LO042902 UNION ALL SELECT FACCO4,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACFE1,FACANO,FACME1,FACP10,FACNU3,FACAN1,FACTI3
                        FROM LBPRDDAT/FACAR213)AS T1 LEFT JOIN LBPRDDAT/LO145101 AS T2 ON T1.FACNU3 = T2.NUMFAC WHERE FACAN1<>'A') AS T3 LEFT JOIN (SELECT CODCIA,NUMFAC,SUM(VALCDE) VALCDE
                        FROM(SELECT FACCO6 CODCIA,FACNU5 NUMFAC,FACMA1 MARCA,FACV02 VALCDE FROM LBPRDDAT/FACAR3
                        UNION ALL SELECT CODCIA,NUMFAC,MARCA,VALCDE FROM LBPRDDAT/LO043004) WHERE MARCA>=996 AND CODCIA=${compFiltro} GROUP BY CODCIA,NUMFAC) AS T4 ON T4.NUMFAC=T3.FACNU3
                        WHERE T3.NUMFAC IS NULL AND T3.FACCO4=${compFiltro} AND T3.FACFE1=${fechaFiltro})`;
                } else {
                    const anoFiltro = fechaFiltro.substring(4, 8);
                    const mesFiltro = fechaFiltro.substring(2, 4);
                    sql = `SELECT FACCO4,FACNU3,FACFE1,FACTI3, FACTO2,FACSU3,FACIM1,FACTO3
                    FROM (SELECT FACCO4,FACNU3,FACFE1,FACTO2,FACSU3-VALTOTR FACSU3,(FACIM1 -(VALTOTR * (VALIMP/FACSU3))) FACIM1,CASE WHEN (FACTO3-VALTOTR-(VALTOTR * (VALIMP/FACSU3)))<0 THEN 0 ELSE FACTO3-VALTOTR-(VALTOTR * (VALIMP/FACSU3)) END FACTO3,
                    CASE WHEN FACCO4=1 AND FACTI3='USS' THEN 'LPS' ELSE FACTI3 END AS FACTI3 FROM (SELECT FACCO4,FACIM1,FACFE1,FACNU3,FACTO2,(FACSU3* FACFA3) FACSU3,COALESCE((VALCDE* FACFA3), 0) AS VALTOTR,(FACIM1* FACFA3) VALIMP, (FACTO3 * FACFA3) FACTO3,FACTI3 FROM(
                    SELECT * FROM(SELECT CODCIA FACCO4,TOTDES FACTO2, TOTCDE FACSU3, VALIMP FACIM1,TOTFIN FACTO3,FACCAM FACFA3, FECFAC FACFE1,ANOPRO FACANO,
                    MESPRO FACME1,NUMP10 FACP10,NUMFAC FACNU3,ESTADO FACAN1,TIPFAC FACTI3
                    FROM LBPRDDAT/LO042902 UNION ALL SELECT FACCO4,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACFE1,FACANO,FACME1,FACP10,FACNU3,FACAN1,FACTI3
                    FROM LBPRDDAT/FACAR213)AS T1 LEFT JOIN LBPRDDAT/LO145101 AS T2 ON T1.FACNU3 = T2.NUMFAC WHERE FACAN1<>'A') AS T3 LEFT JOIN (SELECT CODCIA,NUMFAC,SUM(VALCDE) VALCDE
                    FROM(SELECT FACCO6 CODCIA,FACNU5 NUMFAC,FACMA1 MARCA,FACV02 VALCDE FROM LBPRDDAT/FACAR3
                    UNION ALL SELECT CODCIA,NUMFAC,MARCA,VALCDE FROM LBPRDDAT/LO043004) WHERE MARCA>=996 AND CODCIA=${compFiltro} GROUP BY CODCIA,NUMFAC) AS T4 ON T4.NUMFAC=T3.FACNU3
                    WHERE T3.NUMFAC IS NULL AND T3.FACCO4=${compFiltro} AND T3.FACME1=${mesFiltro} AND T3.FACANO=${anoFiltro}))`;
                }
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                FACSU3: Number(row.FACSU3 || 0),
                FACIM1: Number(row.FACIM1 || 0),
                FACTO3: Number(row.FACTO3 || 0),
                FACTO2: Number(row.FACTO2 || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listFacturas:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listDias(mes: string, anio: string, compFiltro: string, ck2: string, noFiltro2: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            let sql = '';
            const formattedCk2 = this.formatBoolean(ck2);

            if (formattedCk2 === 'true') {
                if (noFiltro2 !== '0') {
                    sql = `SELECT FACCO4,FACFE1,FACTI3,COUNT(*) AS FACTRA, SUM(FACTO2) FACTO2,SUM(FACSU3) FACSU3,SUM(FACIM1) FACIM1,SUM(FACTO3) FACTO3
                FROM (SELECT FACCO4,CASE WHEN FACCO4=1 AND FACTI3='USS' THEN 'LPS' ELSE FACTI3 END AS FACTI3,FACNU3,FACANO,FACME1,FACFE1,FACAN1,(TM1.FACTO2 * TM1.FACFA3)-COALESCE((TM2.VALDES* TM1.FACFA3), 0) AS FACTO2,(TM1.FACSU3 * TM1.FACFA3)-COALESCE((TM2.VALBRU* TM1.FACFA3), 0) AS FACSU3,
                (TM1.FACIM1 * TM1.FACFA3)-COALESCE((TM2.VALIMP* TM1.FACFA3), 0) AS FACIM1,(TM1.FACTO3 * TM1.FACFA3)-COALESCE((TM2.VALNET* TM1.FACFA3), 0) AS FACTO3,FACFA3
                FROM(SELECT FACCO4,FACNU3,FACAN1,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACANO,FACME1,FACFE1,FACTI3 FROM(SELECT CODCIA FACCO4,TOTDES FACTO2, TOTCDE FACSU3, VALIMP FACIM1,
                TOTFIN FACTO3,FACCAM FACFA3,ANOPRO FACANO,MESPRO FACME1,FECFAC FACFE1,NUMFAC FACNU3,ESTADO FACAN1,TIPFAC FACTI3
                FROM LBPRDDAT/LO042902 UNION ALL SELECT FACCO4,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACANO,FACME1,FACFE1,NUMFAC,FACAN1,FACTI3
                FROM LBPRDDAT/FACAR213)AS T1 LEFT JOIN LBPRDDAT/LO145101 AS T2 ON T1.FACNU3 = T2.NUMFAC WHERE FACCO4=${compFiltro} AND FACME1=${mes} AND FACANO=${anio} AND FACAN1<>'A' AND T2.NUMFAC IS NULL) AS TM1 LEFT JOIN
                LBPRDDAT/LO076804 AS TM2 ON TM1.FACNU3 = TM2.FACSIS AND TM1.FACCO4 = TM2.CODCIA )GROUP BY FACCO4,FACFE1,FACTI3 ORDER BY FACFE1`;
                } else {
                    sql = `SELECT FACCO4,FACFE1,FACTI3,COUNT(*) AS FACTRA, SUM(FACTO2) FACTO2,SUM(FACSU3) FACSU3,SUM(FACIM1) FACIM1,SUM(FACTO3) FACTO3
                  FROM (SELECT FACCO4,CASE WHEN FACCO4=1 AND FACTI3='USS' THEN 'LPS' ELSE FACTI3 END AS FACTI3,FACNU3,FACANO,FACME1,FACFE1,FACAN1,(TM1.FACTO2 * TM1.FACFA3)-COALESCE((TM2.VALDES* TM1.FACFA3), 0) AS FACTO2,(TM1.FACSU3 * TM1.FACFA3)-COALESCE((TM2.VALBRU* TM1.FACFA3), 0) AS FACSU3,
                  (TM1.FACIM1 * TM1.FACFA3)-COALESCE((TM2.VALIMP* TM1.FACFA3), 0) AS FACIM1,(TM1.FACTO3 * TM1.FACFA3)-COALESCE((TM2.VALNET* TM1.FACFA3), 0) AS FACTO3,FACFA3
                  FROM(SELECT FACCO4,FACNU3,FACAN1,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACANO,FACME1,FACFE1,FACTI3 FROM(SELECT CODCIA FACCO4,TOTDES FACTO2, TOTCDE FACSU3, VALIMP FACIM1,
                  TOTFIN FACTO3,FACCAM FACFA3,ANOPRO FACANO,MESPRO FACME1,FECFAC FACFE1,NUMFAC FACNU3,ESTADO FACAN1,TIPFAC FACTI3
                  FROM LBPRDDAT/LO042902 UNION ALL SELECT FACCO4,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACANO,FACME1,FACFE1,NUMFAC,FACAN1,FACTI3
                  FROM LBPRDDAT/FACAR213)AS T1 LEFT JOIN LBPRDDAT/LO145101 AS T2 ON T1.FACNU3 = T2.NUMFAC WHERE FACCO4=${compFiltro} AND FACME1=${mes} AND FACANO=${anio} AND FACAN1<>'A' AND T2.NUMFAC IS NULL) AS TM1 LEFT JOIN
                  LBPRDDAT/LO076804 AS TM2 ON TM1.FACNU3 = TM2.FACSIS AND TM1.FACCO4 = TM2.CODCIA )GROUP BY FACCO4,FACFE1,FACTI3 ORDER BY FACFE1`;
                }
            } else {
                if (noFiltro2 !== '0') {
                    sql = `SELECT FACCO4,FACFE1,FACTI3,COUNT(*) AS FACTRA, SUM(FACTO2) FACTO2,SUM(FACSU3) FACSU3,SUM(FACIM1) FACIM1,SUM(FACTO3) FACTO3
                   FROM (SELECT FACCO4,FACNU3,FACFE1,FACTO2,FACSU3-VALTOTR FACSU3,(FACIM1 -(VALTOTR * (VALIMP/FACSU3))) FACIM1,CASE WHEN (FACTO3-VALTOTR-(VALTOTR * (VALIMP/FACSU3)))<0 THEN 0 ELSE FACTO3-VALTOTR-(VALTOTR * (VALIMP/FACSU3)) END FACTO3,
                   CASE WHEN FACCO4=1 AND FACTI3='USS' THEN 'LPS' ELSE FACTI3 END AS FACTI3 FROM (SELECT FACCO4,FACIM1,FACFE1,FACNU3,FACTO2,(FACSU3* FACFA3) FACSU3,COALESCE((VALCDE* FACFA3), 0) AS VALTOTR,(FACIM1* FACFA3) VALIMP, (FACTO3 * FACFA3) FACTO3,FACTI3 FROM(
                   SELECT * FROM(SELECT CODCIA FACCO4,TOTDES FACTO2, TOTCDE FACSU3, VALIMP FACIM1,TOTFIN FACTO3,FACCAM FACFA3, FECFAC FACFE1,ANOPRO FACANO,
                   MESPRO FACME1,NUMP10 FACP10,NUMFAC FACNU3,ESTADO FACAN1,TIPFAC FACTI3
                   FROM LBPRDDAT/LO042902 UNION ALL SELECT FACCO4,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACFE1,FACANO,FACME1,FACP10,FACNU3,FACAN1,FACTI3
                   FROM LBPRDDAT/FACAR213)AS T1 LEFT JOIN LBPRDDAT/LO145101 AS T2 ON T1.FACNU3 = T2.NUMFAC WHERE FACAN1<>'A') AS T3 LEFT JOIN (SELECT CODCIA,NUMFAC,SUM(VALCDE) VALCDE
                   FROM(SELECT FACCO6 CODCIA,FACNU5 NUMFAC,FACMA1 MARCA,FACV02 VALCDE FROM LBPRDDAT/FACAR3
                   UNION ALL SELECT CODCIA,NUMFAC,MARCA,VALCDE FROM LBPRDDAT/LO043004) WHERE MARCA>=996 GROUP BY CODCIA,NUMFAC) AS T4 ON T4.NUMFAC=T3.FACNU3
                   WHERE T3.NUMFAC IS NULL AND T3.FACCO4=${compFiltro} AND T3.FACME1=${mes} AND T3.FACANO=${anio}))GROUP BY FACCO4,FACFE1,FACTI3 ORDER BY FACFE1`;
                } else {
                    sql = `SELECT FACCO4,FACFE1,FACTI3,COUNT(*) AS FACTRA, SUM(FACTO2) FACTO2,SUM(FACSU3) FACSU3,SUM(FACIM1) FACIM1,SUM(FACTO3) FACTO3
                    FROM (SELECT FACCO4,FACNU3,FACFE1,FACTO2,FACSU3-VALTOTR FACSU3,(FACIM1 -(VALTOTR * (VALIMP/FACSU3))) FACIM1,CASE WHEN (FACTO3-VALTOTR-(VALTOTR * (VALIMP/FACSU3)))<0 THEN 0 ELSE FACTO3-VALTOTR-(VALTOTR * (VALIMP/FACSU3)) END FACTO3,
                    CASE WHEN FACCO4=1 AND FACTI3='USS' THEN 'LPS' ELSE FACTI3 END AS FACTI3 FROM (SELECT FACCO4,FACIM1,FACFE1,FACNU3,FACTO2,(FACSU3* FACFA3) FACSU3,COALESCE((VALCDE* FACFA3), 0) AS VALTOTR,(FACIM1* FACFA3) VALIMP, (FACTO3 * FACFA3) FACTO3,FACTI3 FROM(
                    SELECT * FROM(SELECT CODCIA FACCO4,TOTDES FACTO2, TOTCDE FACSU3, VALIMP FACIM1,TOTFIN FACTO3,FACCAM FACFA3, FECFAC FACFE1,ANOPRO FACANO,
                    MESPRO FACME1,NUMP10 FACP10,NUMFAC FACNU3,ESTADO FACAN1,TIPFAC FACTI3
                    FROM LBPRDDAT/LO042902 UNION ALL SELECT FACCO4,FACTO2,FACSU3,FACIM1,FACTO3,FACFA3,FACFE1,FACANO,FACME1,FACP10,FACNU3,FACAN1,FACTI3
                    FROM LBPRDDAT/FACAR213)AS T1 LEFT JOIN LBPRDDAT/LO145101 AS T2 ON T1.FACNU3 = T2.NUMFAC WHERE FACAN1<>'A') AS T3 LEFT JOIN (SELECT CODCIA,NUMFAC,SUM(VALCDE) VALCDE
                    FROM(SELECT FACCO6 CODCIA,FACNU5 NUMFAC,FACMA1 MARCA,FACV02 VALCDE FROM LBPRDDAT/FACAR3
                    UNION ALL SELECT CODCIA,NUMFAC,MARCA,VALCDE FROM LBPRDDAT/LO043004) WHERE MARCA>=996 GROUP BY CODCIA,NUMFAC) AS T4 ON T4.NUMFAC=T3.FACNU3
                    WHERE T3.NUMFAC IS NULL AND T3.FACCO4=${compFiltro} AND T3.FACME1=${mes} AND T3.FACANO=${anio}))GROUP BY FACCO4,FACFE1,FACTI3 ORDER BY FACFE1`;
                }
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any);
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listDias:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listCorre(fac: string, compFiltro: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const sql = `SELECT CODCIA,TIPFAC,NUMFAC,CORRELATIVO FROM(
                SELECT CODCIA,TIPFAC,NUMFAC,FACEXT CORRELATIVO FROM(SELECT CODCIA,TIPFAC,NUMFAC,FACEXT FROM LBPRDDAT/LO1070 UNION ALL
                SELECT CODCIA,TIPDOC,NUMDOC,CONCAT('00000000',CONCAT(REPLACE(SERIE, ' ', ''),LPAD(CAST(CORDOC AS VARCHAR(8)), 8, '0'))) AS FACEXT FROM LBPRDDAT/LO1925) AS T1
                UNION ALL
                SELECT CODCIA,0 AS TIPFAC,NUMFAC,FYDUCA CORRELATIVO FROM LBPRDDAT/LO1404)
                WHERE NUMFAC=${fac} AND CODCIA=${compFiltro}`;
            const result = await connection.query(sql);
            const data = Array.from(result as any);
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listCorre:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listEnca(fac: string, compFiltro: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const sql = `SELECT FACCO4,FACNU3,FACCI2,FACCO5,DESCLI,FACTI2,FACNU4,MAENO3,FACFE1,
               COALESCE(DIAPLN, FACDI1) FACDI1,FACTI3,FACGR2,FACBU2,FACP01,PEDPRE,FACF03,FACLU2,
               FACTR2,FACF02,FACSU2,FACTO2,FACIM1,FACTO3
               FROM LBPRDDAT/FACAR215 INNER JOIN LBPRDDAT/LO0401 ON FACAR215.FACNU3=LO0401.NUMFAC
               LEFT JOIN LBPRDDAT/LO0907 ON LO0907.CODCIA=FACAR215.FACCO4 AND
               LO0907.NUMFAC=FACAR215.FACNU3 INNER JOIN LBPRDDAT/MAEA01 ON MAEA01.MAEC14=FACAR215.FACCO4
               AND MAEA01.MAEC15=FACAR215.FACNU4
               LEFT JOIN LBPRDDAT/LO026101 ON LO026101.PEDFAC=FACAR215.FACP01
               WHERE FACAR215.FACNU3=${fac} AND FACCO4=${compFiltro}`;
            const result = await connection.query(sql);
            const data = Array.from(result as any);
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listEnca:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listEnca2(fac: string, compFiltro: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const sql = `SELECT LO042903.CODCIA FACCO4,LO042903.NUMFAC FACNU3,0 FACCI2,CODCL2
               FACCO5,DESCLI,TIPFAC FACTI2,NUMVEN FACNU4,MAENO3,FECFAC FACFE1,DIAPLA FACDI1,
               TIPMON FACTI3,VALIMP FACGR2,BULNUM FACBU2,NUMP01 FACP01,
               0 PEDPRE,FECVEN FACF03,LUGEMI FACLU2,TRANSP FACTR2,FECEMB FACF02,
              SUBTOT FACSU2,TOTDES FACTO2,TOTCDE,VALIMP FACIM1, TOTFIN FACTO3,RCONCE,RCLANU
              FROM LBPRDDAT/LO042903 INNER JOIN LBPRDDAT/MAEA01 ON MAEA01.MAEC15 =LO042903.NUMVEN
              LEFT JOIN LBPRDDAT/LO1621 ON LO1621.NUMFAC = LO042903.NUMFAC
              WHERE LO042903.NUMFAC=${fac} AND LO042903.CODCIA=${compFiltro}`;
            const result = await connection.query(sql);
            const data = Array.from(result as any);
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listEnca2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listDeta(fac: string, compFiltro: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const sql = `SELECT FACNU5,FACMA1,FACCO7,FACCO8,FACTA1,FACCA1,FACCA2,FACNI1,FACDE1,CASE WHEN FACPR5=0 THEN FACPR1/12 ELSE FACPR5 END FACPR5,FACV01
               FROM LBPRDDAT/FACAR3 WHERE FACNU5=${fac} AND FACCO6=${compFiltro} AND FACMA1<=995 ORDER BY FACMA1`;
            const result = await connection.query(sql);
            const data = Array.from(result as any);
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listDeta:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listDeta2(fac: string, compFiltro: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const sql = `SELECT NUMFAC FACNU5,MARCA FACMA1,ESTILO FACCO7,COLOR FACCO8,TALLA FACTA1,CALIDA FACCA1,CANTID FACCA2,NIVPRE FACNI1,PORDES FACDE1,CASE WHEN PRED02=0 THEN PRED01/12 ELSE PRED02 END FACPR5,VALCDE FACV01
               FROM LBPRDDAT/LO0430 WHERE NUMFAC=${fac} AND CODCIA=${compFiltro} AND MARCA<=995 ORDER BY MARCA`;
            const result = await connection.query(sql);
            const data = Array.from(result as any);
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listDeta2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async sqlpruebas(): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const sql = `SELECT * FROM (SELECT ROW_NUMBER() OVER ( ORDER BY ESTILO ASC) AS RowNum, MAEMAR, MAETIP, ESTILO, TTOT, MESTOT, UNIVEN, PROMEN, EXIACT, ROTINV, MESINV, PORDES, FECING, FECCOM, FECVEN, DIAANT, DIAANC, DIAANV, TIPINV, MARCA, GENERO,COUNT(*) OVER() AS TOTALROWS
            FROM (SELECT T1.maemar, T1.maetip, T1.maecod ESTILO, COALESCE(T3.UNITOT,0) TTOT, COALESCE(T4.UNITOT, 0) MESTOT,
            COALESCE(T2.UNIVEN,0) UNIVEN, COALESCE(T2.PROMEN,0) PROMEN, COALESCE(T2.EXIACT,0) EXIACT, COALESCE(T2.ROTINV,0) ROTINV, COALESCE(T2.MESINV,0) MESINV,
            COALESCE(T2.PORDES,0) PORDES, COALESCE(T2.FECING,0) FECING, COALESCE(T2.FECCOM,0) FECCOM,
            COALESCE(T2.FECVEN,0) FECVEN, COALESCE(T2.DIAANT,0) DIAANT, COALESCE(T2.DIAANC,0) DIAANC, COALESCE(T2.DIAANV,0) DIAANV,
            CASE T2.TIPINV WHEN '1' THEN 'L' WHEN '2' THEN 'D' WHEN '3' THEN 'O' WHEN '89' THEN 'NR' ELSE '*' END TIPINV, COALESCE(T5.DESDES,' ') MARCA, COALESCE(T6.ARCD07,' ') GENERO
            FROM (SELECT maemar, maecod, maetip FROM lbprddat/maear201 WHERE MAEC12=1 GROUP BY maemar, maecod, maetip) AS T1
            LEFT JOIN (SELECT * FROM LBPRDDAT/LO0704 WHERE CODIGO = 1 AND TIPINV='2') AS T2 ON T1.MAECOD = T2.ESTILO
            LEFT JOIN (SELECT estilo, SUM(unitot) unitot FROM lbprddat/lo222601
            WHERE codagr = 1 GROUP BY estilo) AS T3 ON T3.ESTILO = T1.MAECOD
            LEFT JOIN (SELECT ESTILO, UNITOT FROM LBPRDDAT/lo2228 WHERE CODAGR = 1) AS T4 ON T1.MAECOD = T4.ESTILO
            LEFT JOIN LBPRDDAT/desarc AS T5 ON T5.DESCO1 = T1.MAEMAR AND T5.DESCOD=1
            LEFT JOIN LBPRDDAT/ARCA08 AS T6 ON T6.ARCTI2 = T1.MAETIP
            GROUP BY T1.maemar, T1.maetip,T1.maecod, T5.DESDES, T6.ARCD07, T3.UNITOT, T4.UNITOT, T2.UNIVEN, T2.PROMEN, T2.EXIACT, T2.ROTINV, T2.MESINV, T2.PORDES, T2.FECING, T2.FECCOM, T2.FECVEN, T2.DIAANT, T2.DIAANC, T2.DIAANV, T2.TIPINV
            ) AS T) AS T1 WHERE RowNum BETWEEN 1 AND 20`;
            const result = await connection.query(sql);
            const data = Array.from(result as any);
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.sqlpruebas:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listHistoricoAnual(compFiltro: string, usuario: string, caseVal: string, anios: number): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const currentYear = new Date().getFullYear();
            const yearLimit = currentYear - anios;
            let sql = '';
            const fComp = this.formatCompFiltro(compFiltro, 'T1.CODCIA');

            if (caseVal === '2') {
                sql = `SELECT T2.CODSEC, T1.CODCIA AS ID, T3.NOMCIA AS COMDES, FLOOR(T1.FECPRO / 10000) AS ANIO, SUM(T1.NUMTRA) AS TOTAL, ' ' AS MON
                        FROM LBPRDDAT/LO0849 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA16 AS T4 ON T4.DETC90 = T1.CODCIA
                        WHERE T4.DETUSU = '${usuario}' AND T4.DETPR1 = 'LO1512P' ${fComp}
                          AND FLOOR(T1.FECPRO / 10000) >= ${yearLimit}
                        GROUP BY T2.CODSEC, T1.CODCIA, T3.NOMCIA, FLOOR(T1.FECPRO / 10000)
                        ORDER BY T2.CODSEC, FLOOR(T1.FECPRO / 10000)`;
            } else {
                let table = '';
                let col = '';
                if (caseVal === '1') {
                    table = 'LO0913';
                    col = 'CANUNI';
                } else if (caseVal === '3') {
                    table = 'LO0711';
                    col = 'SUBTOT';
                } else {
                    table = 'LO0850';
                    col = 'SUBTOT';
                }
                sql = `SELECT T2.CODSEC, T1.CODCIA AS ID, T3.NOMCIA AS COMDES, T1.ANOPRO AS ANIO, SUM(T1.${col}) AS TOTAL, COALESCE(T5.RELUS7, ' ') AS MON
                        FROM LBPRDDAT/${table} AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA16 AS T4 ON T4.DETC90 = T1.CODCIA
                        LEFT JOIN LBPRDDAT/RELAR4 AS T5 ON T5.RELCO2 = T1.CODCIA
                        WHERE T4.DETUSU = '${usuario}' AND T4.DETPR1 = 'LO1512P' ${fComp}
                          AND T1.ANOPRO >= ${yearLimit}
                        GROUP BY T2.CODSEC, T1.CODCIA, T3.NOMCIA, T1.ANOPRO, T5.RELUS7
                        ORDER BY T2.CODSEC, T1.ANOPRO`;
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES),
                TOTAL: Number(row.TOTAL || 0),
                ANIO: Number(row.ANIO || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listHistoricoAnual:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listHistoricoMensual(compFiltro: string, usuario: string, caseVal: string, anios: number): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }
            const currentYear = new Date().getFullYear();
            const yearLimit = currentYear - anios;
            let sql = '';
            const fComp = this.formatCompFiltro(compFiltro, 'T1.CODCIA');

            if (caseVal === '2') {
                sql = `SELECT T2.CODSEC, T1.CODCIA AS ID, T3.NOMCIA AS COMDES, FLOOR(T1.FECPRO / 10000) AS ANIO, MOD(FLOOR(T1.FECPRO / 100), 100) AS MES, SUM(T1.NUMTRA) AS TOTAL, ' ' AS MON
                        FROM LBPRDDAT/LO0849 AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA16 AS T4 ON T4.DETC90 = T1.CODCIA
                        WHERE T4.DETUSU = '${usuario}' AND T4.DETPR1 = 'LO1512P' ${fComp}
                          AND FLOOR(T1.FECPRO / 10000) >= ${yearLimit}
                        GROUP BY T2.CODSEC, T1.CODCIA, T3.NOMCIA, FLOOR(T1.FECPRO / 10000), MOD(FLOOR(T1.FECPRO / 100), 100)
                        ORDER BY T2.CODSEC, FLOOR(T1.FECPRO / 10000), MOD(FLOOR(T1.FECPRO / 100), 100)`;
            } else {
                let table = '';
                let col = '';
                if (caseVal === '1') {
                    table = 'LO0913';
                    col = 'CANUNI';
                } else if (caseVal === '3') {
                    table = 'LO0711';
                    col = 'SUBTOT';
                } else {
                    table = 'LO0850';
                    col = 'SUBTOT';
                }
                sql = `SELECT T2.CODSEC, T1.CODCIA AS ID, T3.NOMCIA AS COMDES, T1.ANOPRO AS ANIO, T1.MESPRO AS MES, SUM(T1.${col}) AS TOTAL, COALESCE(T5.RELUS7, ' ') AS MON
                        FROM LBPRDDAT/${table} AS T1
                        INNER JOIN LBPRDDAT/LO0686 AS T2 ON T2.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/LO0705 AS T3 ON T3.CODCIA = T1.CODCIA
                        INNER JOIN LBPRDDAT/DETA16 AS T4 ON T4.DETC90 = T1.CODCIA
                        LEFT JOIN LBPRDDAT/RELAR4 AS T5 ON T5.RELCO2 = T1.CODCIA
                        WHERE T4.DETUSU = '${usuario}' AND T4.DETPR1 = 'LO1512P' ${fComp}
                          AND T1.ANOPRO >= ${yearLimit}
                        GROUP BY T2.CODSEC, T1.CODCIA, T3.NOMCIA, T1.ANOPRO, T1.MESPRO, T5.RELUS7
                        ORDER BY T2.CODSEC, T1.ANOPRO, T1.MESPRO`;
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                COMDES: this.cleanString(row.COMDES),
                TOTAL: Number(row.TOTAL || 0),
                ANIO: Number(row.ANIO || 0),
                MES: Number(row.MES || 0)
            }));
            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0001PService.listHistoricoMensual:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }
}
