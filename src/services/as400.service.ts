import { connection } from "../config/database";

export class DatosService {
    async ejecutarQuery(offset: number, limit: number, filtros: any) {
        if (!connection) {
            return {
                success: false,
                error: 'No se pudo establecer conexión con la base de datos.',
            };
        }

        const finalQuery = `
            ${filtros.query}
            OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY
        `;
        try {
            const result = await connection.query(finalQuery);
            return {
                success: true,
                data: result,
            };
        } catch (error) {
            console.error(error);
            return {
                success: false
            }
        }

    }

    async getFactor() {
        if (!connection) {
            return {
                code: 500,
                message: 'No se pudo establecer conexión con la base de datos.'
            };
        }

        const sql = "SELECT CAMFAC AS FACTOR FROM LBPRDDAT/CAMARC WHERE CAMCOD=1 AND CAMTIP='D'";
        
        try {
            const result = await connection.query(sql);
            const arrayResult = Array.isArray(result) ? result : [];
            
            if (arrayResult.length !== 0) {
                // Formatting factor according to PHP utf8_encode and trim
                const formattedData = arrayResult.map((row: any) => ({
                    FACTOR: String(row.FACTOR || '').trim()
                }));
                
                return {
                    code: 200,
                    data: formattedData
                };
            } else {
                return {
                    code: 500,
                    message: "Error de consulta. Verifique los parametros enviados..."
                };
            }
        } catch (error) {
            console.error('Error fetching factor:', error);
            return {
                code: 500,
                message: "Error de consulta. Verifique los parametros enviados..."
            };
        }
    }
}