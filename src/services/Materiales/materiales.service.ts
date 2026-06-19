import { connection } from '../../config/database';
import { ExcelService } from '../excel.service';
import { convertirFecha } from '../../utilities/dateFormat';
import fs from 'fs';
import path from 'path';

const excelService = new ExcelService();


export class MaterialesService {

    private buildQuery(usuario: string, programa: string, limit: string = ""): string {
        return `SELECT DESCRI AS "Descripcion Producto", 
        MATERI AS "Material", 
        ANCHO1 AS "Ancho",
        ANCHO2 AS "Ancho 2", ANCHO3 AS "Ancho 3", 
        MATCOL AS "Color Material", 
        CODUNI AS "Unidad Medida", 
        PROVE1 AS "Proveedor Codigo", 
        PROVE2 AS "Proveedor Codigo 2", 
        DESPRO AS "Proveedor",
        EXIREA AS "Existencia Real",
        APARTA AS "Apartado", 
        TRANSI AS Transito, 
        PRECIO AS "Precio Total", 
        BOD AS "Bodega", 
        AREA AS "Estante", 
        NIV AS "Nivel", 
        CAS AS "Casilla", 
        COL AS "Columna", 
        CANTID AS "Cantidad", 
        FECULT AS "Ultima fecha Movimiento",
        ESTILO AS "Estilo Lovable", 
        COLOR AS "Color",  
        TALLA AS "Talla", 
        PRODUC AS "Producto", 
        MATORD AS "Material Orden Prod", 
        MATTI1 AS "Docenas Material Tipo 1", 
        INVPRO AS "Inventario Prceso", 
        IVCORT AS "Inventario Cortado",
        IVCOR AS "Inventario Corte", 
        IVMTP AS "Inventario MTP", 
        IVMPG1 AS "Inventario Programacion 1", 
        IVMPG2 AS "Inventario Programacion 2", 
        IVMPG3 AS "Inventario Programacion 3" 
        FROM LBPRDDAT/lo2521 WHERE USUARI = '${usuario}' AND PROGRA = '${programa}'
        ${limit}
        `;
    }

    async ubicacionMaterialesPorLocalidad(usuario: string, programa: string, limit?: string): Promise<any> {
        try {
            const query = this.buildQuery(usuario, programa, limit);
            
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }
            const result = await connection.query(query);
            
            // Convertir el campo FECULT de formato numérico a fecha legible
            const data = result.map((row: any) => {
                if (row['Ultima fecha Movimiento']) {
                    row['Ultima fecha Movimiento'] = convertirFecha(row['Ultima fecha Movimiento']);
                }
                return row;
            });
            
            return {
                success: true,
                data: data,
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,

                error: error,
            };
        }
    }

    async excelUbicacionMaterialesPorLocalidad(usuario: string, programa: string): Promise<any> {
        try {
            // Verificar que hay datos antes de iniciar
            const result = await this.ubicacionMaterialesPorLocalidad(usuario, programa, "LIMIT 1");
            if (!result.success) {
                return {
                    success: false,
                    error: result.error,
                };
            }

            const data = result.data;
            if (!data || !Array.isArray(data) || data.length === 0) {
                return {
                    success: false,
                    error: 'No hay datos para generar el Excel',
                };
            }

            const firstRow = data[0];
            const columns = Object.keys(firstRow).map((key) => ({
                header: key,
                field: key,
                width: 20,
            }));

            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const fileName = `ubicacion-materiales-${usuario}-${programa}-${timestamp}.xlsx`;

            const excelDir = path.join(process.cwd(), 'public', 'excel');
            if (!fs.existsSync(excelDir)) {
                fs.mkdirSync(excelDir, { recursive: true });
            }

            // Devolver true inmediatamente antes de generar el Excel
            // Generar el Excel de forma asíncrona en segundo plano
            const query = this.buildQuery(usuario, programa);
            excelService.generarExcelEnSegundoPlano(query, columns, fileName, excelDir).catch((error: any) => {
                console.error('Error al generar Excel en segundo plano:', error);
            });

            return {
                success: true,
                data: {
                    fileName,
                    message: 'El archivo se está generando. Puedes descargarlo cuando esté listo.',
                },
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Error desconocido al generar el Excel',
            };
        }
    }
}