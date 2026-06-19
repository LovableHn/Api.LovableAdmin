import { connection } from '../../../../config/database';

export class ZLO0002PService {
    
    cleanString(val: any): string {
        if (val === null || val === undefined) return '';
        return String(val).trim();
    }

    subcon(campo: number): string {
        const valor1 = Math.floor(campo);
        if (campo !== 0) {
            const valor2 = (campo - valor1) * 100;
            const unidades = (valor1 * 12) + valor2;
            const docenas = Math.floor(unidades / 12);
            const diferencia = (docenas * 12 - unidades) * -1 / 100;
            const total1 = docenas + diferencia;
            return String(Number(total1.toFixed(2)));
        }
        return '0';
    }

    subcon2(campo: number): string {
        const unidades = campo;
        const docenas = Math.floor(unidades / 12);
        const diferencia = (docenas * 12 - unidades) * -1 / 100;
        const total = docenas + diferencia;
        return total === 0 ? '0' : String(total);
    }

    async listPOV(orden: string, filtro: string, otros: string, ano: string, mes: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            let productosM = 'WHERE MAEMAR < 996';
            let productosL = 'AND MARCA < 996';
            let sqlOrden = '';

            if (otros === '1') {
                productosL = '';
                productosM = '';
            }

            if (orden === '1') {
                sqlOrden = 'T5.CODSEC';
            } else if (orden === '2') {
                sqlOrden = 'M.MAESA2 DESC';
            } else {
                sqlOrden = 'M.MAESA2 ASC';
            }

            const now = new Date();
            const mm = now.getMonth() + 1;
            const aa = now.getFullYear();

            let mesval = Number(mes) - 1;
            let anoval = Number(ano);
            if (mesval === 0) {
                mesval = 12;
                anoval = Number(ano) - 1;
            }
            const ano2 = Number(ano) - 1;

            let sql = '';
            if (aa === Number(ano) && mm === Number(mes)) {
                sql = `SELECT T5.CODSEC, M.CODCIA, T2.NOMCIA, M.MAESA2, M.SACDOC1, M.SACDOC2 FROM (
                        SELECT M1.CODCIA, (COALESCE(M1.Enteros,0)+COALESCE(M1.Decimales,0)) MAESA2,
                        (COALESCE(M2.Enteros,0)+COALESCE(M2.Decimales,0)) SACDOC1,
                        (COALESCE(M3.Enteros,0)+COALESCE(M3.Decimales,0)) SACDOC2
                        FROM (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT MAEC12 AS CODCIA, FLOOR(MAESA2)*12 AS Ent,
                            (MAESA2 - FLOOR(MAESA2))*100 AS Dec
                            FROM LBPRDDAT/MAEAR280 ${productosM ? productosM + ' AND MAEC12 NOT IN(1,6)' : 'WHERE MAEC12 NOT IN(1,6)'}
                        ) AS T GROUP BY CODCIA) AS M1
                        LEFT JOIN (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent,
                            (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO = ${anoval} AND MESPRO = ${mesval} ${productosL}
                            AND CODCIA NOT IN(1,6)
                        ) AS T GROUP BY CODCIA) AS M2 ON M1.CODCIA = M2.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent,
                            (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO = ${ano2} AND MESPRO = ${mes} ${productosL}
                            AND CODCIA NOT IN(1,6)
                        ) AS T GROUP BY CODCIA) AS M3 ON M1.CODCIA = M3.CODCIA
                      ) AS M
                      INNER JOIN LBPRDDAT/LO0705 AS T2 ON M.CODCIA = T2.CODCIA
                      INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
                      INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
                      INNER JOIN LBPRDDAT/LO0686 AS T5 ON T5.CODCIA = M.CODCIA
                      WHERE T4.CODIGO = ${filtro}
                      ORDER BY ${sqlOrden}`;
            } else {
                sql = `SELECT T5.CODSEC, M.CODCIA, T2.NOMCIA, M.MAESA2, M.SACDOC1, M.SACDOC2 FROM (
                        SELECT M1.CODCIA, (COALESCE(M1.Enteros,0)+COALESCE(M1.Decimales,0)) MAESA2,
                        (COALESCE(M2.Enteros,0)+COALESCE(M2.Decimales,0)) SACDOC1,
                        (COALESCE(M3.Enteros,0)+COALESCE(M3.Decimales,0)) SACDOC2
                        FROM (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent,
                            (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO = ${ano} AND MESPRO = ${mes} ${productosL ? productosL : ''}
                            AND CODCIA NOT IN(1,6)
                        ) AS T GROUP BY CODCIA) AS M1
                        LEFT JOIN (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent,
                            (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO = ${anoval} AND MESPRO = ${mesval} ${productosL}
                            AND CODCIA NOT IN(1,6)
                        ) AS T GROUP BY CODCIA) AS M2 ON M1.CODCIA = M2.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent,
                            (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO = ${ano2} AND MESPRO = ${mes} ${productosL}
                            AND CODCIA NOT IN(1,6)
                        ) AS T GROUP BY CODCIA) AS M3 ON M1.CODCIA = M3.CODCIA
                      ) AS M
                      INNER JOIN LBPRDDAT/LO0705 AS T2 ON M.CODCIA = T2.CODCIA
                      INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
                      INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
                      INNER JOIN LBPRDDAT/LO0686 AS T5 ON T5.CODCIA = M.CODCIA
                      WHERE T4.CODIGO = ${filtro}
                      ORDER BY ${sqlOrden}`;
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                NOMCIA: this.cleanString(row.NOMCIA),
                MAESA2: this.subcon2(Number(row.MAESA2 || 0)),
                SACDOC1: this.subcon2(Number(row.SACDOC1 || 0)),
                SACDOC2: this.subcon2(Number(row.SACDOC2 || 0))
            }));

            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0002PService.listPOV:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listPais(orden: string, otros: string, ano: string, mes: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            let productosM = 'WHERE MAEMAR < 996';
            let productosL = 'AND MARCA < 996';

            if (otros === '1') {
                productosL = '';
                productosM = '';
            }

            const now = new Date();
            const mm = now.getMonth() + 1;
            const aa = now.getFullYear();

            let mesval = Number(mes) - 1;
            let anoval = Number(ano);
            if (mesval === 0) {
                mesval = 12;
                anoval = Number(ano) - 1;
            }
            const ano2 = Number(ano) - 1;

            let sql = '';
            if (aa === Number(ano) && mm === Number(mes)) {
                sql = `SELECT T4.CODIGO, SUM(M.MAESA2) MAESA2,
                       SUM(M.SACDOC1) SACDOC1, SUM(M.SACDOC2) SACDOC2 FROM (
                        SELECT M1.CODCIA, (COALESCE(M1.Enteros,0)+COALESCE(M1.Decimales,0)) MAESA2,
                        (COALESCE(M2.Enteros,0)+COALESCE(M2.Decimales,0)) SACDOC1,
                        (COALESCE(M3.Enteros,0)+COALESCE(M3.Decimales,0)) SACDOC2
                        FROM (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT MAEC12 AS CODCIA, FLOOR(MAESA2)*12 AS Ent,
                            (MAESA2 - FLOOR(MAESA2))*100 AS Dec
                            FROM LBPRDDAT/MAEAR280 ${productosM ? productosM + ' AND MAEC12 NOT IN(1,6)' : 'WHERE MAEC12 NOT IN(1,6)'}
                        ) AS T GROUP BY CODCIA) AS M1
                        LEFT JOIN (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent,
                            (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO = ${anoval} AND MESPRO = ${mesval} ${productosL}
                            AND CODCIA NOT IN(1,6)
                        ) AS T GROUP BY CODCIA) AS M2 ON M1.CODCIA = M2.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent,
                            (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO = ${ano2} AND MESPRO = ${mes} ${productosL}
                            AND CODCIA NOT IN(1,6)
                        ) AS T GROUP BY CODCIA) AS M3 ON M1.CODCIA = M3.CODCIA
                      ) AS M
                      INNER JOIN LBPRDDAT/LO0705 AS T2 ON M.CODCIA = T2.CODCIA
                      INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
                      INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
                      WHERE T4.CODIGO IN (11,9,10,12,13,16,15)
                      GROUP BY T4.CODIGO`;
            } else {
                sql = `SELECT T4.CODIGO, SUM(M.MAESA2) MAESA2,
                       SUM(M.SACDOC1) SACDOC1, SUM(M.SACDOC2) SACDOC2 FROM (
                        SELECT M1.CODCIA, (COALESCE(M1.Enteros,0)+COALESCE(M1.Decimales,0)) MAESA2,
                        (COALESCE(M2.Enteros,0)+COALESCE(M2.Decimales,0)) SACDOC1,
                        (COALESCE(M3.Enteros,0)+COALESCE(M3.Decimales,0)) SACDOC2
                        FROM (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent,
                            (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO = ${ano} AND MESPRO = ${mes} ${productosL ? productosL : ''}
                            AND CODCIA NOT IN(1,6)
                        ) AS T GROUP BY CODCIA) AS M1
                        LEFT JOIN (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent,
                            (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO = ${anoval} AND MESPRO = ${mesval} ${productosL}
                            AND CODCIA NOT IN(1,6)
                        ) AS T GROUP BY CODCIA) AS M2 ON M1.CODCIA = M2.CODCIA
                        LEFT JOIN (SELECT CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent,
                            (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO = ${ano2} AND MESPRO = ${mes} ${productosL}
                            AND CODCIA NOT IN(1,6)
                        ) AS T GROUP BY CODCIA) AS M3 ON M1.CODCIA = M3.CODCIA
                      ) AS M
                      INNER JOIN LBPRDDAT/LO0705 AS T2 ON M.CODCIA = T2.CODCIA
                      INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
                      INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
                      WHERE T4.CODIGO IN (11,9,10,12,13,16,15)
                      GROUP BY T4.CODIGO`;
            }

            const result = await connection.query(sql);
            let arrayResult = Array.from(result as any).map((row: any) => {
                const cod = String(row.CODIGO).trim();
                let nomcia = '';
                let codsec = 99;
                
                switch (cod) {
                    case '11':
                        nomcia = 'Honduras (Lov. Ecommerce)';
                        codsec = 1;
                        break;
                    case '9':
                        nomcia = 'Honduras (Mod. Íntima)';
                        codsec = 2;
                        break;
                    case '10':
                        nomcia = 'Guatemala';
                        codsec = 3;
                        break;
                    case '12':
                        nomcia = 'El Salvador';
                        codsec = 4;
                        break;
                    case '13':
                        nomcia = 'Costa Rica';
                        codsec = 5;
                        break;
                    case '16':
                        nomcia = 'Nicaragua';
                        codsec = 6;
                        break;
                    case '15':
                        nomcia = 'Republica Dominicana';
                        codsec = 7;
                        break;
                }

                return {
                    ...row,
                    NOMCIA: nomcia,
                    CODSEC: codsec,
                    MAESA2: this.subcon2(Number(row.MAESA2 || 0)),
                    SACDOC1: this.subcon2(Number(row.SACDOC1 || 0)),
                    SACDOC2: this.subcon2(Number(row.SACDOC2 || 0))
                };
            });

            // Sorting logic
            if (orden === '2') {
                arrayResult.sort((a: any, b: any) => Number(b.MAESA2) - Number(a.MAESA2));
            } else if (orden === '3') {
                arrayResult.sort((a: any, b: any) => Number(a.MAESA2) - Number(b.MAESA2));
            } else {
                arrayResult.sort((a: any, b: any) => a.CODSEC - b.CODSEC);
            }

            return { success: true, data: arrayResult };
        } catch (error) {
            console.error('Error en ZLO0002PService.listPais:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listFabrica(orden: string, otros: string, ano: string, mes: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            let productosM = 'WHERE MAEMAR < 996';
            let productosL = 'AND MARCA < 996';

            if (otros === '1') {
                productosL = '';
                productosM = '';
            }

            const now = new Date();
            const mm = now.getMonth() + 1;
            const aa = now.getFullYear();

            let mesval = Number(mes) - 1;
            let anoval = Number(ano);
            if (mesval === 0) {
                mesval = 12;
                anoval = Number(ano) - 1;
            }
            const ano2 = Number(ano) - 1;

            let sql = '';
            if (aa === Number(ano) && mm === Number(mes)) {
                sql = `SELECT 1 CODIGO, (M1.Enteros+M1.Decimales) MAESA2,
                       (M2.Enteros+M2.Decimales) SACDOC1, (M3.Enteros+M3.Decimales) SACDOC2
                       FROM (SELECT 1 CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT FLOOR(MAESA2)*12 AS Ent, (MAESA2 - FLOOR(MAESA2))*100 AS Dec
                            FROM LBPRDDAT/MAEAR280
                            ${productosM ? productosM + ' AND' : 'WHERE'}
                            ((MAEC12=1) OR (MAEC12=6 AND MAECOD LIKE 'Z%'))) AS T) AS M1
                       INNER JOIN (SELECT 1 CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent, (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO=${anoval} AND MESPRO=${mesval} ${productosL} AND
                            ((CODCIA=1) OR (CODCIA=6 AND ESTILO LIKE 'Z%'))) AS T) AS M2 ON M1.CODCIA = M2.CODCIA
                       INNER JOIN (SELECT 1 CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent, (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO=${ano2} AND MESPRO=${mes} ${productosL} AND
                            ((CODCIA=1) OR (CODCIA=6 AND ESTILO LIKE 'Z%'))) AS T) AS M3 ON M1.CODCIA = M3.CODCIA`;
            } else {
                sql = `SELECT 1 CODIGO, (M1.Enteros+M1.Decimales) MAESA2,
                       (M2.Enteros+M2.Decimales) SACDOC1, (M3.Enteros+M3.Decimales) SACDOC2
                       FROM (SELECT 1 CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent, (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO=${ano} AND MESPRO=${mes} ${productosL} AND
                            ((CODCIA=1) OR (CODCIA=6 AND ESTILO LIKE 'Z%'))) AS T) AS M1
                       INNER JOIN (SELECT 1 CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent, (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO=${anoval} AND MESPRO=${mesval} ${productosL} AND
                            ((CODCIA=1) OR (CODCIA=6 AND ESTILO LIKE 'Z%'))) AS T) AS M2 ON M1.CODCIA = M2.CODCIA
                       INNER JOIN (SELECT 1 CODCIA, SUM(Ent) Enteros, SUM(Dec) Decimales FROM (
                            SELECT CODCIA, FLOOR(SACDOC)*12 AS Ent, (SACDOC - FLOOR(SACDOC))*100 AS Dec
                            FROM LBPRDDAT/LO0449
                            WHERE ANOPRO=${ano2} AND MESPRO=${mes} ${productosL} AND
                            ((CODCIA=1) OR (CODCIA=6 AND ESTILO LIKE 'Z%'))) AS T) AS M3 ON M1.CODCIA = M3.CODCIA`;
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                NOMCIA: 'Lovable de Honduras',
                CODSEC: 1,
                MAESA2: this.subcon2(Number(row.MAESA2 || 0)),
                SACDOC1: this.subcon2(Number(row.SACDOC1 || 0)),
                SACDOC2: this.subcon2(Number(row.SACDOC2 || 0))
            }));

            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0002PService.listFabrica:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listPOV2(orden: string, filtro: string, otros: string, ano: string, mes: string): Promise<any> {
        try {
            // Replicating the static interest calculation in PHP
            const capital_inicial = 90000;
            const tasa_interes_anual_efectiva = 0.0459;
            const tasa_efectiva_90_dias = Math.pow(1 + tasa_interes_anual_efectiva, 90 / 365) - 1;
            const monto_final = capital_inicial * (1 + tasa_efectiva_90_dias);

            const message = `La tasa de interés efectiva para 90 días es: ${(tasa_efectiva_90_dias * 100).toFixed(13)}%\n` + 
                            `El monto final después de 90 días será de: L ${monto_final.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

            // Return calculation details and empty data (as PHP did by outputting text and returning empty array or not returning)
            return {
                success: true,
                data: [],
                message,
                interestCalculation: {
                    capitalInicial: capital_inicial,
                    tasaInteresAnualEfectiva: tasa_interes_anual_efectiva,
                    tasaEfectiva90Dias: tasa_efectiva_90_dias,
                    montoFinal: Number(monto_final.toFixed(2))
                }
            };
        } catch (error) {
            console.error('Error en ZLO0002PService.listPOV2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listPais2(orden: string, otros: string, ano: string, mes: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            let productosM = 'WHERE MAEMAR < 995';
            let productosL = 'AND MARCA < 995';

            if (otros === '1') {
                productosL = '';
                productosM = '';
            }

            const now = new Date();
            const mm = now.getMonth() + 1;
            const aa = now.getFullYear();

            let mesval = Number(mes) - 1;
            let anoval = Number(ano);
            if (mesval === 0) {
                mesval = 12;
                anoval = Number(ano) - 1;
            }

            let sql = '';
            if (aa === Number(ano) && mm === Number(mes)) {
                sql = `SELECT T4.CODIGO, SUM(M.MAESA2) MAESA2,
                       SUM(L.SACDOC) SACDOC FROM (
                       SELECT MAEC12 CODCIA, SUM(MAESA2) MAESA2
                       FROM LBPRDDAT/MAEAR280
                       ${productosM} GROUP BY MAEC12) AS M
                       INNER JOIN (SELECT T1.CODCIA, SUM(T1.SACDOC) SACDOC
                       FROM LBPRDDAT/LO044908 AS T1
                       WHERE T1.ANOPRO=${anoval} AND T1.MESPRO=${mesval} ${productosL}
                       GROUP BY T1.CODCIA) AS L ON M.CODCIA = L.CODCIA
                       INNER JOIN LBPRDDAT/LO0705 AS T2 ON M.CODCIA = T2.CODCIA
                       INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
                       INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
                       WHERE T4.CODIGO IN (11,9,10,12,13,16,15) GROUP BY T4.CODIGO`;
            } else {
                sql = `SELECT T4.CODIGO, SUM(M.MAESA2) MAESA2,
                       SUM(L.SACDOC) SACDOC FROM (
                       SELECT CODCIA, SUM(SACDOC) MAESA2
                       FROM LBPRDDAT/LO044908
                       WHERE ANOPRO=${ano} AND MESPRO=${mes} ${productosL}
                       GROUP BY CODCIA) AS M
                       INNER JOIN (SELECT T1.CODCIA, SUM(T1.SACDOC) SACDOC
                       FROM LBPRDDAT/LO044908 AS T1
                       WHERE T1.ANOPRO=${anoval} AND T1.MESPRO=${mesval} ${productosL}
                       GROUP BY T1.CODCIA) AS L ON M.CODCIA = L.CODCIA
                       INNER JOIN LBPRDDAT/LO0705 AS T2 ON M.CODCIA = T2.CODCIA
                       INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
                       INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
                       WHERE T4.CODIGO IN (11,9,10,12,13,16,15) GROUP BY T4.CODIGO`;
            }

            const result = await connection.query(sql);
            let arrayResult = Array.from(result as any).map((row: any) => {
                const cod = String(row.CODIGO).trim();
                let nomcia = '';
                let codsec = 99;
                
                switch (cod) {
                    case '11':
                        nomcia = 'Honduras (Lov. Ecommerce)';
                        codsec = 1;
                        break;
                    case '9':
                        nomcia = 'Honduras (Mod. Íntima)';
                        codsec = 2;
                        break;
                    case '10':
                        nomcia = 'Guatemala';
                        codsec = 3;
                        break;
                    case '12':
                        nomcia = 'El Salvador';
                        codsec = 4;
                        break;
                    case '13':
                        nomcia = 'Costa Rica';
                        codsec = 5;
                        break;
                    case '16':
                        nomcia = 'Nicaragua';
                        codsec = 6;
                        break;
                    case '15':
                        nomcia = 'Republica Dominicana';
                        codsec = 7;
                        break;
                }

                return {
                    ...row,
                    NOMCIA: nomcia,
                    CODSEC: codsec,
                    MAESA2: Number(row.MAESA2 || 0),
                    SACDOC: Number(row.SACDOC || 0)
                };
            });

            // Sorting logic
            if (orden === '2') {
                arrayResult.sort((a: any, b: any) => b.MAESA2 - a.MAESA2);
            } else if (orden === '3') {
                arrayResult.sort((a: any, b: any) => a.MAESA2 - b.MAESA2);
            } else {
                arrayResult.sort((a: any, b: any) => a.CODSEC - b.CODSEC);
            }

            return { success: true, data: arrayResult };
        } catch (error) {
            console.error('Error en ZLO0002PService.listPais2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listFabrica2(orden: string, otros: string, ano: string, mes: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            let productosM = 'WHERE MAEMAR < 995';
            let productosL = 'AND MARCA < 995';

            if (otros === '1') {
                productosL = '';
                productosM = '';
            }

            const now = new Date();
            const mm = now.getMonth() + 1;
            const aa = now.getFullYear();

            let mesval = Number(mes) - 1;
            let anoval = Number(ano);
            if (mesval === 0) {
                mesval = 12;
                anoval = Number(ano) - 1;
            }

            let sql = '';
            if (aa === Number(ano) && mm === Number(mes)) {
                sql = `SELECT T4.CODIGO, SUM(M.MAESA2) MAESA2,
                       SUM(L.SACDOC) SACDOC FROM (
                       SELECT MAEC12 CODCIA, SUM(MAESA2) MAESA2
                       FROM LBPRDDAT/MAEAR280
                       ${productosM} GROUP BY MAEC12) AS M
                       INNER JOIN (SELECT T1.CODCIA, SUM(T1.SACDOC) SACDOC
                       FROM LBPRDDAT/LO044908 AS T1
                       WHERE T1.ANOPRO=${anoval} AND T1.MESPRO=${mesval} ${productosL}
                       GROUP BY T1.CODCIA) AS L ON M.CODCIA = L.CODCIA
                       INNER JOIN LBPRDDAT/LO0705 AS T2 ON M.CODCIA = T2.CODCIA
                       INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
                       INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
                       WHERE T4.CODIGO IN (4,6) GROUP BY T4.CODIGO`;
            } else {
                sql = `SELECT T4.CODIGO, SUM(M.MAESA2) MAESA2,
                       SUM(L.SACDOC) SACDOC FROM (
                       SELECT CODCIA, SUM(SACDOC) MAESA2
                       FROM LBPRDDAT/LO044908
                       WHERE ANOPRO=${ano} AND MESPRO=${mes} ${productosL}
                       GROUP BY CODCIA) AS M
                       INNER JOIN (SELECT T1.CODCIA, SUM(T1.SACDOC) SACDOC
                       FROM LBPRDDAT/LO044908 AS T1
                       WHERE T1.ANOPRO=${anoval} AND T1.MESPRO=${mesval} ${productosL}
                       GROUP BY T1.CODCIA) AS L ON M.CODCIA = L.CODCIA
                       INNER JOIN LBPRDDAT/LO0705 AS T2 ON M.CODCIA = T2.CODCIA
                       INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
                       INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
                       WHERE T4.CODIGO IN (4,6) GROUP BY T4.CODIGO`;
            }

            const result = await connection.query(sql);
            const data = Array.from(result as any).map((row: any) => ({
                ...row,
                NOMCIA: 'Lovable de Honduras',
                CODSEC: 1,
                MAESA2: Number(row.MAESA2 || 0),
                SACDOC: Number(row.SACDOC || 0)
            }));

            return { success: true, data };
        } catch (error) {
            console.error('Error en ZLO0002PService.listFabrica2:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }
}
