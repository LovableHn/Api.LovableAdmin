import ExcelJS from 'exceljs';
import { hexToArgb } from '../utilities/colorsFormat';
import { DatosService } from './as400.service';
import { HeaderStyleOptions } from '../types/Excel/headerStyleOptions.type';
import { ExcelOptions } from '../types/Excel/options.type';
import fs from 'fs';
import path from 'path';

const datosService = new DatosService();


export class ExcelService {
    private normalizarColumnas(columns: any[]): any[] {
        return columns.map((col: any) => {
            if (typeof col === 'string') {
                const normalizedKey = col.replace(/\s+/g, '_');
                return { header: col, key: normalizedKey, width: 20 };
            }

            // Propiedades de estilo para las celdas de datos de esta columna
            const style: any = {};

            // Color de fuente (Negro por defecto)
            const fontColorHex = col.fontColor || col.color || '#000000';
            style.font = { color: { argb: hexToArgb(fontColorHex) } };

            // Alineación u ordenamiento visual (si no se provee, Excel usa izq para texto y der para nums)
            const align = col.align || col.alignment || col.posicion;
            if (align) {
                style.alignment = { horizontal: align };
            }

            // Opción para resaltar números negativos en rojo (boolean)
            if (col.negativo === true || col.negativo === 'true') {
                // Formato numérico de Excel: {Positivos} ; {Negativos}
                style.numFmt = '#,##0.00;[Red]-#,##0.00';
            }

            return {
                header: col.header || col.field || '',
                key: col.field || col.key || col.header?.replace(/\s+/g, '_') || '',
                width: col.width || 20,
                style: style // Se asigna el estilo mapeado a la columna
            };
        });
    }

    private obtenerEstiloHeader(headerStyle?: HeaderStyleOptions): HeaderStyleOptions {
        return {
            bold: headerStyle?.bold !== undefined ? headerStyle.bold : true,
            backgroundColor: headerStyle?.backgroundColor || undefined,
            fontColor: headerStyle?.fontColor || undefined,
            alignment: (headerStyle?.alignment as 'left' | 'center' | 'right') || 'center',
            fontSize: headerStyle?.fontSize || undefined,
        };
    }

    private aplicarEstiloHeaderACelda(cell: any, style: HeaderStyleOptions): void {
        const fontOptions: any = {};
        if (style.bold) fontOptions.bold = true;
        if (style.fontColor) fontOptions.color = { argb: hexToArgb(style.fontColor) };
        if (style.fontSize) fontOptions.size = style.fontSize;
        if (Object.keys(fontOptions).length > 0) cell.font = fontOptions;
        cell.alignment = {
            horizontal: style.alignment as 'left' | 'center' | 'right',
            vertical: 'middle'
        };
        if (style.backgroundColor) {
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: hexToArgb(style.backgroundColor) }
            };
        }
    }

    /** Obtiene el valor de una fila para una columna (búsqueda flexible por key/header) */
    private valorParaColumna(row: any, col: { header: string; key: string }): any {
        const possibleKeys = [
            col.key,
            col.header,
            col.header?.replace(/\s+/g, '_'),
            col.header?.replace(/\s+/g, ''),
            col.key?.replace(/_/g, ''),
        ].filter(Boolean);
        for (const key of possibleKeys) {
            if (row.hasOwnProperty(key)) return row[key];
        }
        const rowKeys = Object.keys(row);
        const matchingKey = rowKeys.find(rk =>
            rk.toLowerCase() === col.key?.toLowerCase() ||
            rk.toLowerCase() === col.header?.toLowerCase() ||
            rk.replace(/\s+/g, '_').toLowerCase() === col.key?.toLowerCase()
        );
        return matchingKey ? row[matchingKey] : '';
    }

    /**
     * Única función que construye el Excel: columnas, filas, opciones → buffer.
     */
    private async buildExcel(
        columns: any[],
        rows: any[],
        options?: ExcelOptions
    ): Promise<{ data: Buffer; success: true } | { data: null; success: false; error: string }> {
        try {
            const excelOptions = options || {};
            const normalizedColumns = this.normalizarColumnas(columns);
            const defaultHeaderStyle = this.obtenerEstiloHeader(excelOptions.headerStyle);

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet(excelOptions.sheetName || 'Reporte');
            worksheet.columns = normalizedColumns;

            let count = 0;
            rows.forEach((row: any) => {
                count++;
                if (count % 500 === 0) {
                    console.log(`Generación de Excel: ${count} registros procesados...`);
                }
                const normalizedRow: any = {};
                normalizedColumns.forEach((col) => {
                    normalizedRow[col.key] = this.valorParaColumna(row, col) ?? '';
                });
                worksheet.addRow(normalizedRow);
            });
            console.log(`Generación de Excel completada. Total de registros procesados: ${count}`);

            if (rows.length > 0) {
                worksheet.getRow(1).eachCell((cell: any) => {
                    this.aplicarEstiloHeaderACelda(cell, defaultHeaderStyle);
                });
            }

            const buffer = await workbook.xlsx.writeBuffer();
            return { data: buffer as unknown as Buffer, success: true as const };
        } catch (error) {
            console.error(error);
            return {
                data: null,
                success: false,
                error: error instanceof Error ? error.message : 'No se pudo generar el Excel'
            };
        }
    }

    /** Maneja los datos como objeto (columnas + filas). Devuelve el buffer del Excel. */
    async createExcel(
        columns: any[],
        rows: any[],
        options?: ExcelOptions
    ): Promise<{ data: Buffer; success: true } | { data: null; success: false; error: string }> {
        if (!columns || !rows) {
            return { data: null, success: false, error: 'Faltan columnas o datos' };
        }
        return this.buildExcel(columns, rows, options);
    }

    /** Maneja los datos por query (streaming por lotes). Escribe en archivo y devuelve la ruta. */
    async createExcelFromQuery(
        columns: any[],
        query: string,
        options?: ExcelOptions
    ): Promise<{ success: true; file: string } | { success: false; error: string }> {
        try {
            if (!columns || !query) {
                return { success: false, error: 'Faltan columnas o query' };
            }

            const excelOptions = options || {};
            const normalizedColumns = this.normalizarColumnas(columns);
            const defaultHeaderStyle = this.obtenerEstiloHeader(excelOptions.headerStyle);
            const filePath = `./src/public/excel/${excelOptions.sheetName || 'Reporte'}.xlsx`;

            const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({
                filename: filePath,
                useStyles: true
            });
            const worksheet = workbook.addWorksheet(excelOptions.sheetName || 'Reporte');
            worksheet.columns = normalizedColumns;

            const headerRow = worksheet.getRow(1);
            headerRow.eachCell((cell: any) => this.aplicarEstiloHeaderACelda(cell, defaultHeaderStyle));
            headerRow.commit();

            let count = 0;
            let offset = 0;
            const limit = 1000;
            console.time('Tiempo de ejecución');
            while (true) {
                const result = await datosService.ejecutarQuery(offset, limit, { query });

                if (!result.success) return { success: false, error: result.error || 'Error en query' };
                const rows = result.data;
                if (!rows || rows.length === 0) break;

                rows.forEach((row: any) => {
                    count++;
                    if (count % 500 === 0) {
                        console.log(`Generación de Excel (por lotes): ${count} registros procesados...`);
                    }
                    const excelRow = worksheet.addRow(row);
                    excelRow.commit();
                });
                if (rows.length < limit) break;

                offset += limit;
            }

            console.log(`Generación de Excel (por lotes) completada. Total de registros procesados: ${count}`);
            console.timeEnd('Tiempo de ejecución');
            await workbook.commit();
            return { success: true, file: filePath };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Error generando Excel'
            };
        }
    }

    async generarExcelEnSegundoPlano(
        queryOrRows: string | any[] | null,
        columns: any[],
        fileName: string,
        excelDir: string
    ): Promise<void> {
        try {
            const excelOptions: ExcelOptions = {
                sheetName: fileName,
                headerStyle: {
                    bold: true,
                    backgroundColor: '#C0C0C0',
                    alignment: 'center'
                }
            };

            let excelResult: { success: boolean; file?: string; error?: any };

            // Si vienen filas explícitas => usar createExcel (en memoria) y luego guardar el archivo
            if (Array.isArray(queryOrRows)) {
                const rows = queryOrRows;
                const result = await this.createExcel(columns, rows, excelOptions);

                if (!result.success || !result.data) {
                    console.error('Error al generar el archivo Excel desde rows:', result.error);
                    return;
                }

                const excelPath = `./src/public/excel/${fileName}.xlsx`;
                // Guardar el buffer en disco para mantener el mismo flujo que createExcelFromQuery
                fs.writeFileSync(excelPath, result.data);

                excelResult = {
                    success: true,
                    file: excelPath
                };
            }
            // Si viene un string (query) => usar createExcelFromQuery
            else if (typeof queryOrRows === 'string' && queryOrRows.trim() !== '') {
                excelResult = await this.createExcelFromQuery(columns, queryOrRows, excelOptions);
            } else {
                console.error('Debe proporcionar un query (string) o un arreglo de rows para generar el Excel.');
                return;
            }

            if (!excelResult.success || !excelResult.file) {
                console.error('Error al generar el archivo Excel:', excelResult.error);
                return;
            }

            // El servicio guarda el archivo en ./public/excel/ con el nombre del sheetName
            const oldPath = path.join(process.cwd(), excelResult.file);
            const newPath = path.join(excelDir, fileName);

            // Esperar un momento para asegurar que el archivo esté completamente escrito
            await new Promise(resolve => setTimeout(resolve, 500));

            if (fs.existsSync(oldPath)) {
                // Si el archivo nuevo ya existe, eliminarlo primero
                if (fs.existsSync(newPath)) {
                    fs.unlinkSync(newPath);
                }
                fs.renameSync(oldPath, newPath);
                console.log(`Archivo Excel guardado exitosamente: ${fileName}`);
            } else {
                console.error(`No se encontró el archivo generado en: ${oldPath}`);
            }
        } catch (error) {
            console.error('Error en la generación asíncrona del Excel:', error);
        }
    }

}