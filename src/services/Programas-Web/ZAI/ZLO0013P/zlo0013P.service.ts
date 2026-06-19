import { connection } from '../../../../config/database';
import { ListDetallesParams } from '../../../../types/ZLO0013P/Listado/params.types';
import { DetalleRow } from '../../../../types/ZLO0013P/Listado/total.types';
import { DetailSQLConditions } from '../../../../types/ZLO0013P/Detalles/detailConditios.types';
import { ZLO0013PDetailsService } from './details.service';

export class Zlo0013PService {
    private detailsService: ZLO0013PDetailsService;

    constructor() {
        this.detailsService = new ZLO0013PDetailsService();
    }

    listPlaneacion(body: any): Promise<any> {
        return Promise.resolve(null);
    }
    listResumen(): Promise<any> {
        return Promise.resolve(null);
    }

    async listDetalles(body: ListDetallesParams): Promise<any> {
        let sql = '';
        try {
            const {
                Marca = '0',
                Plan = '0',
                Estado = '0',
                Inventarios = '3',
                Clasificacion = '0',
                Orden = '1',
                Filtro = '0',
                Repro = '0',
                Btnor = '0',
                Formato = '0',
                SearchVal = '',
                Anoactual = '',
                GrupoCompania = ''
            } = body;



            if (!Anoactual || Anoactual.trim() === '') {
                return {
                    success: false,
                    error: 'El parámetro anoactual es requerido',
                };
            }

            // Construir condiciones SQL
            const marcaConditions = this.detailsService.buildMarcaCondition(Marca);
            const inventariosCondition = this.detailsService.buildInventariosCondition(Inventarios);
            const clasificacionCondition = this.detailsService.buildClasificacionCondition(Clasificacion);
            const reproConditions = this.detailsService.buildReproCondition(Repro);
            const filtroConditions = this.detailsService.buildFiltroCondition(Filtro);

            let sqlr2 = reproConditions.sqlr2;
            if (filtroConditions.sqlr2) {
                sqlr2 = filtroConditions.sqlr2;
            }

            const planResult = this.detailsService.buildPlanCondition(
                Plan,
                marcaConditions.numar2,
                marcaConditions.marca2,
                marcaConditions.marcaCondition
            );

            if (planResult === null) {
                return {
                    success: false,
                    error: 'El parámetro marca es requerido cuando plan=1',
                };
            }

            const orderBy = this.detailsService.buildOrderByClause(Orden);

            // Construir objeto de condiciones
            const conditions: DetailSQLConditions = {
                marcaCondition: planResult.marcaCondition,
                marca2: planResult.marca2,
                numar2: marcaConditions.numar2,
                numar3: marcaConditions.numar3,
                nunmar: marcaConditions.nunmar,
                inventariosCondition,
                clasificacionCondition,
                nrsql: reproConditions.nrsql,
                sqlr2,
                filtrado: filtroConditions.filtrado,
                planeacion: planResult.planeacion,
                adicion: planResult.adicion,
                orderByClause: orderBy.orderByClause,
                rowNumberOrderBy: orderBy.rowNumberOrderBy,
            };

            // Obtener lista de CODCIA desde la tabla lo0703
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const codciaQuery = `SELECT codcia FROM LBPRDDAT/lo0703 WHERE codigo = '${GrupoCompania}'`;
            const codciaResult = await connection.query(codciaQuery);
            const codciaRows: any[] = Array.from(codciaResult);

            // Construir cadena de CODCIA separada por comas
            const cadenaCodcia = codciaRows.length > 0
                ? codciaRows.map(row => String(row.codcia || row.CODCIA || '').trim()).filter(cod => cod !== '').join(',')
                : '0'; // Si no hay resultados, usar 0 como fallback

            // Construir consulta SQL
            const searchValPadded = SearchVal.padStart(6, ' ');
            sql = this.detailsService.buildSQLQuery(conditions, searchValPadded, Anoactual, cadenaCodcia, GrupoCompania);

            const result = await connection.query(sql);

            const rows = this.detailsService.processResults(Array.from(result) as DetalleRow[]);

            return {
                success: true,
                data: rows,
                count: rows.length,
                sql: sql.toString(),
            };
        } catch (error) {
            console.error('Error en listDetalles:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Error desconocido al ejecutar el query',
                sql: sql.toString(),
            };
        }
    }

    /**
     * Lista detalles simplificados filtrados solo por SearchVal y Marca
     */
    async listDetallesSimple(body: { SearchVal: string; Marca: string; Anoactual: string; GrupoCompania: string }): Promise<any> {
        let sql = '';
        try {
            const {
                SearchVal = '',
                Marca = '0',
                Anoactual = '',
                GrupoCompania = ''
            } = body;

            if (!SearchVal || SearchVal.trim() === '') {
                return {
                    success: false,
                    error: 'El parámetro SearchVal es requerido',
                };
            }

            if (!Anoactual || Anoactual.trim() === '') {
                return {
                    success: false,
                    error: 'El parámetro Anoactual es requerido',
                };
            }

            if (!GrupoCompania || GrupoCompania.trim() === '') {
                return {
                    success: false,
                    error: 'El parámetro GrupoCompania es requerido',
                };
            }


            // Construir condiciones SQL simplificadas (solo Marca)
            const marcaConditions = this.detailsService.buildMarcaCondition(Marca);

            // Construir condiciones mínimas para la consulta
            const conditions: DetailSQLConditions = {
                marcaCondition: marcaConditions.marcaCondition,
                marca2: marcaConditions.marca2,
                numar2: marcaConditions.numar2,
                numar3: marcaConditions.numar3,
                nunmar: marcaConditions.nunmar,
                inventariosCondition: '', // Sin filtro de inventarios
                clasificacionCondition: '', // Sin filtro de clasificación
                nrsql: 'LEFT', // LEFT JOIN por defecto
                sqlr2: '', // Sin condiciones adicionales de repro
                filtrado: '', // Sin filtro
                planeacion: '', // Sin filtro de plan
                adicion: '', // Sin JOIN adicional de plan
                orderByClause: ' ORDER BY MARCA,ESTILO,COLOR,TALLA', // Orden por defecto
                rowNumberOrderBy: 'ORDER BY MARCA,ESTILO,COLOR,TALLA',
            };

            // Obtener lista de CODCIA desde la tabla lo0703
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const codciaQuery = `SELECT codcia FROM LBPRDDAT/lo0703 WHERE codigo = '${GrupoCompania}'`;
            const codciaResult = await connection.query(codciaQuery);
            const codciaRows: any[] = Array.from(codciaResult);

            // Construir cadena de CODCIA separada por comas
            const cadenaCodcia = codciaRows.length > 0
                ? codciaRows.map(row => String(row.codcia || row.CODCIA || '').trim()).filter(cod => cod !== '').join(',')
                : '0'; // Si no hay resultados, usar 0 como fallback

            // Construir consulta SQL
            const searchValPadded = SearchVal.padStart(6, ' ');
            const arrayResult: any[] = [];

            sql = this.detailsService.buildSQLQuery(conditions, searchValPadded, Anoactual, cadenaCodcia, GrupoCompania);

            const result = await connection.query(sql);
            const rows = this.detailsService.processResults(Array.from(result) as DetalleRow[]);
            arrayResult.push(rows);

            return {
                success: true,
                data: arrayResult,
            };
        } catch (error) {
            console.error('Error en listDetallesSimple:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Error desconocido al ejecutar el query',
                sql: sql.toString(),
            };
        }
    }
}
