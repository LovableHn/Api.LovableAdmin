import { connection } from '../../config/database';

export class OrdenesService {
    async getLineaOrdenes(pais?: string): Promise<any> {
        try {
            const queryOrdenes = `
                SELECT TRIM(SITWEB) AS SITWEB, TRIM(NUMORD) AS NUMORD, CODCLI, TRIM(NOMCLI) AS NOMCLI, TRIM(DIRENV) AS DIRENV, 
                TRIM(METPAG) AS METPAG, TOTUNI,  SUBTOT, DESCUE, TRIM(TIPDES) AS TIPDES, TRIM(NOMDES) AS NOMDES, 
                TRIM(COSENV) AS COSENV, IMPUES, TOTORD, TRIM(FECHAS) AS FECHAS, 
                TRIM(ORDSTS) AS ORDSTS, TRIM(OBSERV) AS OBSERV, CTRSIN, CODCIA, NUMPRE 
                FROM LBPRDDAT/LO1143 
                WHERE SITWEB LIKE 'Venta en Linea%' ${pais ? `AND SITWEB = 'Venta en Linea ${pais.toUpperCase()}'` : ''}
                ORDER BY FECHAS DESC
            `;

            const queryDetalles = `
                SELECT TRIM(SITWEB) AS SITWEB, TRIM(NUMORD) AS NUMORD, TRIM(SKU) AS SKU, UNIDAD, NIVPRE, PRECIO, SUBTOT, DESCUE, 
                TRIM(TIPDES) AS TIPDES, TRIM(NOMDES) AS NOMDES, IMPUES, TOTAL 
                FROM LBPRDDAT/LO1144 
                WHERE SITWEB LIKE 'Venta en Linea%' ${pais ? `AND SITWEB = 'Venta en Linea ${pais.toUpperCase()}'` : ''}
            `;

            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const [resultOrdenes, resultDetalles] = await Promise.all([
                connection.query(queryOrdenes),
                connection.query(queryDetalles)
            ]);

            // Map details by SITWEB and NUMORD for efficient lookup
            const detallesMap = new Map<string, any[]>();
            resultDetalles.forEach((detalle: any) => {
                const key = `${detalle.SITWEB}-${detalle.NUMORD}`;
                if (!detallesMap.has(key)) {
                    detallesMap.set(key, []);
                }
                detallesMap.get(key)!.push(detalle);
            });

            // Attach details to each order
            const ordersMapped = resultOrdenes.map((orden: any) => {
                const key = `${orden.SITWEB}-${orden.NUMORD}`;
                return {
                    ...orden,
                    detalles: detallesMap.get(key) || []
                };
            });

            return {
                success: true,
                data: ordersMapped,
            };
        } catch (error) {
            console.error('Error in OrdenesService.getLineaOrdenes:', error);
            return {
                success: false,
                error: 'Error al obtener las ordenes.',
            };
        }
    }

    async getOrdenesClientes(): Promise<any> {
        try {
            const query = `
                SELECT 
                    TRIM(ORD.SITWEB) AS SITWEB_ORD, 
                    ORD.CODCLI, 
                    TRIM(ORD.NOMCLI) AS NOMBRE_ORD,
                    TRIM(CLI.SITWEB) AS SITWEB_CLI, 
                    TRIM(CLI.NOMCLI) AS NOMBRE_CLI                   
                FROM LBPRDDAT/LO1143 ORD                                           
                INNER JOIN LBPRDDAT/LO1145 CLI ON ORD.CODCLI = CLI.CODCLI          
                WHERE ORD.SITWEB LIKE 'Venta en Linea%'
                ORDER BY ORD.FECHAS DESC
            `;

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
            console.error('Error in OrdenesService.getOrdenesClientes:', error);
            return {
                success: false,
                error: 'Error al obtener la relación de ordenes y clientes.',
            };
        }
    }
}
