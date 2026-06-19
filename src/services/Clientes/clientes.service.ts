import { connection } from '../../config/database';
import { Cliente } from '../../types/Clientes/clientes.type';

export class ClientesService {

    /**
     * Retorna todos los clientes de la tabla de producción.
     */
    async getAllClientesProduccion(pais?: string, codcli?: number): Promise<any> {
        try {
            const query = `
            SELECT
                TRIM(SITWEB) AS SITWEB, 
                CODCLI, 
                TRIM(NOMCLI) AS NOMCLI, 
                TRIM(RTNCLI) AS RTNCLI, 
                TRIM(IDECLI) AS IDECLI, 
                TRIM(EMAIL) AS EMAIL, 
                TRIM(DIRECC) AS DIRECC,       
                TRIM(TELNUM) AS TELNUM, 
                TRIM(FECHAS) AS FECHAS, 
                ESTADO, 
                CTRSIN, 
                CODCL1, 
                CODCL2, 
                CODASE, 
                ASI400,     
                TRIM(GRUCLI) AS GRUCLI, 
                FECINS, 
                FECREA, 
                CLICRE, 
                LICRDI, 
                DIAPLA, 
                NIPEMA, 
                REFERI 
            FROM LBPRDDAT/LO1145 
            WHERE 1=1
            ${pais ? `AND SITWEB = 'Venta en Linea ${pais.toUpperCase()}'` : ''}
            ${codcli ? `AND CODCLI = ${codcli}` : ''}`;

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
                error: 'Error al obtener los clientes de producción.',
            };
        }
    }

    async getMaxCodcli(): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }
            const query = 'SELECT MAX(CODCLI) + 1 AS maxCodcli FROM LBPRDDAT/LO1145 WHERE CODCLI <> 9999999999';
            const result = await connection.query(query);
            return {
                success: true,
                data: result,
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: 'Error al obtener el maximo CODCLI.',
            };
        }
    }

    /**
     * Compara los clientes entre la tabla de producción y la de respaldo.
     * Retorna los registros que difieren en NOMCLI, EMAIL o TELNUM.
     */
    async compareClientesProduccionRespaldo(codcli: string): Promise<any> {
        try {

            const query = `
                WITH Respaldos AS (
                    SELECT 
                        TRIM(SITWEB) AS SITWEB,
                        CODCLI,
                        TRIM(NOMCLI) AS nombre,
                        TRIM(EMAIL) AS email,
                        TRIM(TELNUM) AS telefono,
                        TRIM(DIRECC) AS direccion
                    FROM MARVIN/LO1145
                    WHERE CODCLI IN (${codcli})
                )
                SELECT 
                    'produccion' AS tabla,
                    TRIM(p.SITWEB) AS SITWEB,
                    p.CODCLI,
                    TRIM(p.NOMCLI) AS nombre,
                    TRIM(p.EMAIL) AS email,
                    TRIM(p.TELNUM) AS telefono,
                    TRIM(p.DIRECC) AS direccion
                FROM LBPRDDAT/LO1145 p
                INNER JOIN Respaldos r 
                    ON p.CODCLI = r.CODCLI OR p.EMAIL = r.email
                WHERE r.email != '' OR p.CODCLI IN (${codcli})
                GROUP BY p.CODCLI, p.SITWEB, p.NOMCLI, p.EMAIL, p.TELNUM, p.DIRECC

                UNION ALL

                SELECT 
                    'respaldo' AS tabla,
                    SITWEB,
                    CODCLI,
                    nombre,
                    email,
                    telefono,
                    direccion
                FROM Respaldos
            `;

            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const result: any = await connection.query(query);

            return {
                success: true,
                data: result,
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: 'Error al comparar los clientes entre producción y respaldo.',
            };
        }
    }

    /**
     * Recupera el respaldo de un cliente ejecutando dos pasos:
     *
     * Paso 1: Obtiene MAX(CODCLI) de LBPRDDAT/LO1145 (excluyendo 9999999999)
     *         y actualiza el CODCLI del registro con SITWEB = 'Venta en Linea {sitweb}'
     *         al nuevo CODCLI máximo.
     *
     * Paso 2: Actualiza NOMCLI, EMAIL y TELNUM en LBPRDDAT/LO1145
     *         para el registro con SITWEB LIKE '%Catalogo%',
     *         usando los datos que vienen del respaldo MARVIN/LO1145.
     */
    async recuperarRespaldo(clienteProduccion: any, clienteRespaldo: any, crearNuevo: boolean): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }
            const maxCodcli = await this.getMaxCodcli().then((res) => res.data);
            const maxCodcliValue = maxCodcli[0].MAXCODCLI + 1;
            const pais = clienteProduccion.SITWEB.split(' ').pop();
            if (crearNuevo) {
                const selectQuery = `SELECT TRIM(SITWEB) AS SITWEB, TRIM(NOMCLI) AS NOMCLI, TRIM(RTNCLI) AS RTNCLI, TRIM(IDECLI) AS IDECLI, TRIM(EMAIL) AS EMAIL, TRIM(DIRECC) AS DIRECC, TRIM(TELNUM) AS TELNUM, TRIM(FECHAS) AS FECHAS, ESTADO, CTRSIN, CODCL1, CODCL2, CODASE, ASI400, TRIM(GRUCLI) AS GRUCLI, FECINS, FECREA, CLICRE, LICRDI, DIAPLA, NIPEMA, REFERI  FROM LBPRDDAT/LO1145 WHERE CODCLI = ${clienteProduccion.CODCLI} AND SITWEB = '${clienteProduccion.SITWEB}' AND EMAIL = '${clienteProduccion.EMAIL}'`;
                const result = await connection.query(selectQuery);
                const cliente: Cliente = result[0] as Cliente;
                const insertQuery = `
                    INSERT INTO LBPRDDAT/LO1145 (CODCLI, SITWEB, NOMCLI, RTNCLI, IDECLI, EMAIL, DIRECC, TELNUM, FECHAS, ESTADO, CTRSIN, CODCL1, CODCL2, CODASE, ASI400, GRUCLI, FECINS, FECREA, CLICRE, LICRDI, DIAPLA, NIPEMA, REFERI)
                    VALUES (${maxCodcliValue}, '${cliente.SITWEB}', '${cliente.NOMCLI}', '${cliente.RTNCLI}', '${cliente.IDECLI}', '${cliente.EMAIL}', '', '${cliente.TELNUM}', '${cliente.FECHAS}', '${cliente.ESTADO}', '${cliente.CTRSIN}', 0, 0, 0, '', '', ${cliente.FECINS}, ${cliente.FECREA}, '${cliente.CLICRE}', ${cliente.LICRDI}, ${cliente.DIAPLA}, ${cliente.NIPEMA}, ${cliente.REFERI})
                `;
                console.log(insertQuery);
                await connection.query(insertQuery);
            }

            const updateDatosQuery = `
                UPDATE LBPRDDAT/LO1145
                SET
                    NOMCLI = '${clienteRespaldo.NOMBRE}',
                    EMAIL = '${clienteRespaldo.EMAIL}',
                    TELNUM = '${clienteRespaldo.TELEFONO}'
                WHERE CODCLI = ${clienteProduccion.CODCLI}
                AND EMAIL = '${clienteProduccion.EMAIL}'
                AND SITWEB = '${clienteProduccion.SITWEB}'
                AND NOMCLI = '${clienteProduccion.NOMBRE}'
            `;
            console.log(updateDatosQuery);
            await connection.query(updateDatosQuery);

            return {
                success: true,
                message: `cliente ${clienteRespaldo.CODCLI} con email ${clienteRespaldo.EMAIL} recuperado correctamente`,
                data: {
                    pais,
                    newCodcli: maxCodcliValue,
                    email: clienteProduccion.EMAIL
                }
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: 'Error al recuperar el cliente desde respaldo.',
            };
        }
    }

    async crearClienteDatosBackup(codcli: number): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const selectQuery = `
                SELECT 
                    TRIM(SITWEB) AS SITWEB, CODCLI, TRIM(NOMCLI) AS NOMCLI, TRIM(RTNCLI) AS RTNCLI, 
                    TRIM(IDECLI) AS IDECLI, TRIM(EMAIL) AS EMAIL, TRIM(DIRECC) AS DIRECC, TRIM(TELNUM) AS TELNUM, 
                    TRIM(FECHAS) AS FECHAS, ESTADO, CTRSIN, CODCL1, CODCL2, CODASE, ASI400, 
                    TRIM(GRUCLI) AS GRUCLI, FECINS, FECREA, CLICRE, LICRDI, DIAPLA, NIPEMA, REFERI  
                FROM MARVIN/LO1145 
                WHERE CODCLI = ${codcli} AND DIRECC <> ''
            `;

            const result = await connection.query(selectQuery);

            if (!result || result.length === 0) {
                return {
                    success: false,
                    error: `No se encontró el cliente ${codcli} en respaldo (MARVIN/LO1145).`,
                };
            }
            // const maxCodcli = await this.getMaxCodcli().then((res) => res.data);
            // const maxCodcliValue = maxCodcli[0].MAXCODCLI;
            // Iterate over all results in case there are multiple matching rows (different SITWEB etc.)
            for (let i = 0; i < result.length; i++) {
                const cliente: Cliente = result[i] as Cliente;
                const insertQuery = `
                    INSERT INTO LBPRDDAT/LO1145 (
                        CODCLI, SITWEB, NOMCLI, RTNCLI, IDECLI, EMAIL, DIRECC, TELNUM, FECHAS, 
                        ESTADO, CTRSIN, CODCL1, CODCL2, CODASE, ASI400, GRUCLI, FECINS, FECREA, 
                        CLICRE, LICRDI, DIAPLA, NIPEMA, REFERI
                    ) VALUES (
                        ${cliente.CODCLI}, '${cliente.SITWEB}', '${cliente.NOMCLI}', '${cliente.RTNCLI}', 
                        '${cliente.IDECLI}', '${cliente.EMAIL}', '${cliente.DIRECC}', '${cliente.TELNUM}', 
                        '${cliente.FECHAS}', '${cliente.ESTADO}', '${cliente.CTRSIN}', ${cliente.CODCL1}, 
                        ${cliente.CODCL2}, ${cliente.CODASE}, '${cliente.ASI400}', '${cliente.GRUCLI}', 
                        ${cliente.FECINS}, ${cliente.FECREA}, '${cliente.CLICRE}', ${cliente.LICRDI}, 
                        ${cliente.DIAPLA}, ${cliente.NIPEMA}, ${cliente.REFERI}
                    )
                `;
                await connection.query(insertQuery);
            }

            return {
                success: true,
                message: `Datos del cliente ${codcli} copiados de MARVIN/LO1145 a LBPRDDAT/LO1145 correctamente.`,
                data: result
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: 'Error al crear el cliente con datos del backup.',
            };
        }
    }

    async getClientesAgrupados(): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const query = `
                SELECT COUNT( *) CONTEO , email  FROM LBPRDDAT/LO1145 
                WHERE ESTADO = '' 
                GROUP BY email, sitweb 
                HAVING COUNT(*) > 1 
                ORDER BY CONTEO DESC 
            `;

            const result = await connection.query(query);

            return {
                success: true,
                data: result,
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: 'Error al obtener los clientes agrupados.',
            };
        }
    }

    async getClientesRepetidos(email: string): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const query = `
                WITH from_codcli AS (
                    SELECT EMAIL, CODCLI
                    FROM LBPRDDAT/LO1145
                    WHERE EMAIL = '${email}'
                )
                SELECT c.*, 
                        rrn(c) AS RRN,
                       CASE WHEN (SELECT COUNT(*) FROM LBPRDDAT/LO1143 o WHERE o.CODCLI = c.CODCLI AND o.SITWEB LIKE 'Venta en Linea%') > 0 THEN 1 ELSE 0 END AS CON_PEDIDO
                       FROM LBPRDDAT/LO1145 c WHERE CODCLI IN
                (SELECT CODCLI FROM from_codcli )
                ORDER BY RRN DESC

            `;
            console.log(query);
            const result = await connection.query(query);

            return {
                success: true,
                data: result,
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: 'codcli',
            };
        }
    }

    /**
     * Actualiza el CODCLI de un registro en LBPRDDAT/LO1145
     * filtrando por EMAIL y CODCLI actual.
     * Equivalente a: UPDATE LBPRDDAT/LO1145 SET CODCLI = :nuevoCodcli WHERE EMAIL = :email AND CODCLI = :codcli
     */
    async actualizarCodcliPorEmail(codcli: number, email: string, nuevoCodcli: number): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const selectQuery = `
                SELECT * FROM LBPRDDAT/LO1145 
                WHERE CODCLI = ${codcli} 
                  AND EMAIL = '${email}' 
            `;
            const result: any = await connection.query(selectQuery);

            const updateQuery = `
                UPDATE LBPRDDAT/LO1145
                SET CODCLI = ${nuevoCodcli}
                WHERE EMAIL = '${email}'
                AND CODCLI = ${codcli}
                AND SITWEB LIKE '%Venta en Linea%'
            `;

            console.log(updateQuery);
            await connection.query(updateQuery);

            return {
                success: true,

                message: `${result.length} registro actualizado a ${nuevoCodcli} para el email '${email}' (CODCLI anterior: ${codcli}).`,
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: 'Error al actualizar el CODCLI por email.',
            };
        }
    }

    async eliminarPorDireccionVacia(codcli: number, email: string, rrn: number): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const selectQuery = `
                SELECT * FROM LBPRDDAT/LO1145 t
                WHERE rrn(t) = ${rrn}
            `;
            const result: any = await connection.query(selectQuery);

            if (!result || result.length === 0) {
                return {
                    success: false,
                    error: `No se encontró el cliente ${codcli} con email ${email} y dirección vacía en LBPRDDAT/LO1145.`,
                };
            }
            //INSERT EN DESAROLLO POR CUALQUIER INCONVENIENTE
            const insertQuery = `
                INSERT INTO LBDESDAT/LO1145 (
                    CODCLI, SITWEB, NOMCLI, RTNCLI, IDECLI, EMAIL, DIRECC, TELNUM, FECHAS, 
                    ESTADO, CTRSIN, CODCL1, CODCL2, CODASE, ASI400, GRUCLI, FECINS, FECREA, 
                    CLICRE, LICRDI, DIAPLA, NIPEMA, REFERI
                ) VALUES (
                    ${result[0].CODCLI}, '${result[0].SITWEB}', '${result[0].NOMCLI}', '${result[0].RTNCLI}', 
                    '${result[0].IDECLI}', '${result[0].EMAIL}', '${result[0].DIRECC}', '${result[0].TELFUN}', 
                    '${result[0].FECHAS}', '${result[0].ESTADO}', '${result[0].CTRSIN}', ${result[0].CODCL1}, 
                    ${result[0].CODCL2}, ${result[0].CODASE}, '${result[0].ASI400}', '${result[0].GRUCLI}', 
                    ${result[0].FECINS}, ${result[0].FECREA}, '${result[0].CLICRE}', ${result[0].LICRDI}, 
                    ${result[0].DIAPLA}, ${result[0].NIPEMA}, ${result[0].REFERI}
                )
            `;
            await connection.query(insertQuery);

            const deleteQuery = `
                DELETE FROM LBPRDDAT/LO1145 t 
                WHERE  rrn(t) = ${rrn}
            `;
            await connection.query(deleteQuery);

            return {
                success: true,
                message: `Registros con CODCLI ${codcli}, EMAIL '${email}' y DIRECC vacía eliminados correctamente.`
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: 'Error al eliminar cliente por dirección vacía.',
            };
        }
    }
}

