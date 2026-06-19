import { connection } from '../../config/database';

export class CompaniasService {
    async getAllCompanias(): Promise<any> {
        try {
            const query = 'SELECT CODIGO, TRIM(DESCRI) AS DESCRI FROM lbprddat/lo0702 ORDER BY CODIGO';

            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }
            const result = await connection.query(query);
            return {
                success: true,
                data: result,
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,

                error: 'Error al obtener las companias.',
            };
        }
    }

    async getCompaniasAgrupacion(): Promise<any> {
        try {
            let query = `SELECT Grupos.CODIGO, Companias.CODIGO, TRIM(Companias.DESCRI) AS DESCRI FROM LBPRDDAT/lo0702 AS Companias
            INNER JOIN LBPRDDAT/LO0703 AS Grupos ON Companias.CODIGO = Grupos.CODCIA`;
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }
            const result = await connection.query(query);
            return {
                success: true,
                data: result,
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: 'Error al obtener las companias agrupacion.',
            };
        }
    }

    async getCompaniasByGrupo(grupo: string): Promise<any> {
        try {
            const query = `SELECT CODIGO, CODCIA FROM LBPRDDAT/LO0703 WHERE CODIGO = '${grupo}'`;
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }
            const result = await connection.query(query);
            return {
                success: true,
                data: result,
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: 'Error al obtener las companias por grupo.',
            };
        }
    }
}