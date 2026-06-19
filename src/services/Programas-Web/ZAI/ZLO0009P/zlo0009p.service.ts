import { connection } from '../../../../config/database';
import ExcelJS from 'exceljs';

export class ZLO0009PService {
    private cleanString(val: any): string {
        if (val === null || val === undefined) return '';
        return String(val).trim();
    }

    private formatPercentage(num: number): number {
        return Number(num.toFixed(4));
    }

    async list(ano: string, agrup: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            const sql = `SELECT T4.CODIGO, T4.DESCRI NOMCIA, T1.ANOPRO, T1.MESPRO,
                         SUM(T1.SIDESC) SIDESC, SUM(T1.POR10) UNI10, SUM(T1.POR20) UNI20, SUM(T1.POR30) UNI30,
                         SUM(T1.POR40) UNI40, SUM(T1.POR50) UNI50, SUM(T1.POR60) UNI60,
                         SUM(T1.POR70) UNI70, SUM(T1.POR80) UNI80,
                         SUM(T1.PORZ1) UNIZ1, SUM(T1.PORZ2) UNIZ2, SUM(T1.PORTOT) UNITOT
                         FROM LBPRDDAT/LO2255 AS T1
                         INNER JOIN LBPRDDAT/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA
                         INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
                         INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
                         WHERE T4.CODIGO = ${agrup} AND T1.ANOPRO = ${ano}
                         GROUP BY T4.CODIGO, T4.DESCRI, T1.ANOPRO, T1.MESPRO
                         ORDER BY T1.MESPRO`;

            const result = await connection.query(sql);
            const arrayResult = Array.from(result as any).map((row: any) => {
                const unitot = Number(row.UNITOT || 0);
                return {
                    CODIGO: this.cleanString(row.CODIGO),
                    NOMCIA: this.cleanString(row.NOMCIA),
                    ANOPRO: this.cleanString(row.ANOPRO),
                    MESPRO: Number(row.MESPRO),
                    UNITOT: unitot,
                    SIDESC: Number(row.SIDESC || 0),
                    PORDESC: unitot !== 0 ? this.formatPercentage((Number(row.SIDESC || 0) / unitot) * 100) : 0,
                    UNI10: Number(row.UNI10 || 0),
                    POR10: unitot !== 0 ? this.formatPercentage((Number(row.UNI10 || 0) / unitot) * 100) : 0,
                    UNI20: Number(row.UNI20 || 0),
                    POR20: unitot !== 0 ? this.formatPercentage((Number(row.UNI20 || 0) / unitot) * 100) : 0,
                    UNI30: Number(row.UNI30 || 0),
                    POR30: unitot !== 0 ? this.formatPercentage((Number(row.UNI30 || 0) / unitot) * 100) : 0,
                    UNI40: Number(row.UNI40 || 0),
                    POR40: unitot !== 0 ? this.formatPercentage((Number(row.UNI40 || 0) / unitot) * 100) : 0,
                    UNI50: Number(row.UNI50 || 0),
                    POR50: unitot !== 0 ? this.formatPercentage((Number(row.UNI50 || 0) / unitot) * 100) : 0,
                    UNI60: Number(row.UNI60 || 0),
                    POR60: unitot !== 0 ? this.formatPercentage((Number(row.UNI60 || 0) / unitot) * 100) : 0,
                    UNI70: Number(row.UNI70 || 0),
                    POR70: unitot !== 0 ? this.formatPercentage((Number(row.UNI70 || 0) / unitot) * 100) : 0,
                    UNI80: Number(row.UNI80 || 0),
                    POR80: unitot !== 0 ? this.formatPercentage((Number(row.UNI80 || 0) / unitot) * 100) : 0,
                    UNIZ1: Number(row.UNIZ1 || 0),
                    PORZ1: unitot !== 0 ? this.formatPercentage((Number(row.UNIZ1 || 0) / unitot) * 100) : 0,
                    UNIZ2: Number(row.UNIZ2 || 0),
                    PORZ2: unitot !== 0 ? this.formatPercentage((Number(row.UNIZ2 || 0) / unitot) * 100) : 0,
                };
            });

            const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
            
            // Map index/months
            const currentMonths = arrayResult.map(r => r.MESPRO);
            
            for (let j = 0; j < meses.length; j++) {
                const mesNum = j + 1;
                if (!currentMonths.includes(mesNum)) {
                    arrayResult.push({
                        CODIGO: agrup,
                        NOMCIA: agrup,
                        ANOPRO: String(ano),
                        MESPRO: mesNum,
                        UNITOT: 0,
                        SIDESC: 0,
                        PORDESC: 0,
                        UNI10: 0,
                        POR10: 0,
                        UNI20: 0,
                        POR20: 0,
                        UNI30: 0,
                        POR30: 0,
                        UNI40: 0,
                        POR40: 0,
                        UNI50: 0,
                        POR50: 0,
                        UNI60: 0,
                        POR60: 0,
                        UNI70: 0,
                        POR70: 0,
                        UNI80: 0,
                        POR80: 0,
                        UNIZ1: 0,
                        PORZ1: 0,
                        UNIZ2: 0,
                        PORZ2: 0,
                    });
                }
            }

            arrayResult.sort((a, b) => a.MESPRO - b.MESPRO);
            
            // Add MESDES string description to each row
            const finalResult = arrayResult.map(row => ({
                ...row,
                MESDES: meses[row.MESPRO - 1]
            }));

            return { success: true, data: finalResult };
        } catch (error) {
            console.error('Error en ZLO0009PService.list:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async listHistorico(ano: string, agrup: string): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            const anosAnterior = Number(ano) - 10;
            const sql = `SELECT T4.CODIGO, T4.DESCRI NOMCIA, T1.ANOPRO, T1.MESPRO,
                         SUM(T1.SIDESC) SIDESC, SUM(T1.POR10) UNI10, SUM(T1.POR20) UNI20, SUM(T1.POR30) UNI30,
                         SUM(T1.POR40) UNI40, SUM(T1.POR50) UNI50, SUM(T1.POR60) UNI60,
                         SUM(T1.POR70) UNI70, SUM(T1.POR80) UNI80,
                         SUM(T1.PORZ1) UNIZ1, SUM(T1.PORZ2) UNIZ2, SUM(T1.PORTOT) UNITOT
                         FROM LBPRDDAT/LO2255 AS T1
                         INNER JOIN LBPRDDAT/LO0705 AS T2 ON T1.CODCIA = T2.CODCIA
                         INNER JOIN LBPRDDAT/LO0703 AS T3 ON T2.CODCIA = T3.CODCIA
                         INNER JOIN LBPRDDAT/LO0702 AS T4 ON T3.CODIGO = T4.CODIGO
                         WHERE T4.CODIGO = ${agrup} AND T1.ANOPRO BETWEEN ${anosAnterior} AND ${ano}
                         GROUP BY T4.CODIGO, T4.DESCRI, T1.ANOPRO, T1.MESPRO
                         ORDER BY T1.ANOPRO DESC, T1.MESPRO ASC`;

            const result = await connection.query(sql);
            const arrayResult = Array.from(result as any).map((row: any) => {
                const unitot = Number(row.UNITOT || 0);
                return {
                    CODIGO: this.cleanString(row.CODIGO),
                    NOMCIA: this.cleanString(row.NOMCIA),
                    ANOPRO: this.cleanString(row.ANOPRO),
                    MESPRO: Number(row.MESPRO),
                    UNITOT: unitot,
                    SIDESC: Number(row.SIDESC || 0),
                    PORDESC: unitot !== 0 ? this.formatPercentage((Number(row.SIDESC || 0) / unitot) * 100) : 0,
                    UNI10: Number(row.UNI10 || 0),
                    POR10: unitot !== 0 ? this.formatPercentage((Number(row.UNI10 || 0) / unitot) * 100) : 0,
                    UNI20: Number(row.UNI20 || 0),
                    POR20: unitot !== 0 ? this.formatPercentage((Number(row.UNI20 || 0) / unitot) * 100) : 0,
                    UNI30: Number(row.UNI30 || 0),
                    POR30: unitot !== 0 ? this.formatPercentage((Number(row.UNI30 || 0) / unitot) * 100) : 0,
                    UNI40: Number(row.UNI40 || 0),
                    POR40: unitot !== 0 ? this.formatPercentage((Number(row.UNI40 || 0) / unitot) * 100) : 0,
                    UNI50: Number(row.UNI50 || 0),
                    POR50: unitot !== 0 ? this.formatPercentage((Number(row.UNI50 || 0) / unitot) * 100) : 0,
                    UNI60: Number(row.UNI60 || 0),
                    POR60: unitot !== 0 ? this.formatPercentage((Number(row.UNI60 || 0) / unitot) * 100) : 0,
                    UNI70: Number(row.UNI70 || 0),
                    POR70: unitot !== 0 ? this.formatPercentage((Number(row.UNI70 || 0) / unitot) * 100) : 0,
                    UNI80: Number(row.UNI80 || 0),
                    POR80: unitot !== 0 ? this.formatPercentage((Number(row.UNI80 || 0) / unitot) * 100) : 0,
                    UNIZ1: Number(row.UNIZ1 || 0),
                    PORZ1: unitot !== 0 ? this.formatPercentage((Number(row.UNIZ1 || 0) / unitot) * 100) : 0,
                    UNIZ2: Number(row.UNIZ2 || 0),
                    PORZ2: unitot !== 0 ? this.formatPercentage((Number(row.UNIZ2 || 0) / unitot) * 100) : 0,
                };
            });

            const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
            
            // To match PHP behavior exactly, check missing months for the input year $ano
            const currentMonthsForAno = arrayResult.filter(r => r.ANOPRO === String(ano)).map(r => r.MESPRO);
            
            for (let j = 0; j < meses.length; j++) {
                const mesNum = j + 1;
                if (!currentMonthsForAno.includes(mesNum)) {
                    arrayResult.push({
                        CODIGO: agrup,
                        NOMCIA: agrup,
                        ANOPRO: String(ano),
                        MESPRO: mesNum,
                        UNITOT: 0,
                        SIDESC: 0,
                        PORDESC: 0,
                        UNI10: 0,
                        POR10: 0,
                        UNI20: 0,
                        POR20: 0,
                        UNI30: 0,
                        POR30: 0,
                        UNI40: 0,
                        POR40: 0,
                        UNI50: 0,
                        POR50: 0,
                        UNI60: 0,
                        POR60: 0,
                        UNI70: 0,
                        POR70: 0,
                        UNI80: 0,
                        POR80: 0,
                        UNIZ1: 0,
                        PORZ1: 0,
                        UNIZ2: 0,
                        PORZ2: 0,
                    });
                }
            }

            arrayResult.sort((a, b) => {
                if (b.ANOPRO === a.ANOPRO) {
                    return a.MESPRO - b.MESPRO;
                }
                return Number(b.ANOPRO) - Number(a.ANOPRO);
            });

            const finalResult = arrayResult.map(row => ({
                ...row,
                MESDES: meses[row.MESPRO - 1]
            }));

            return { success: true, data: finalResult };
        } catch (error) {
            console.error('Error en ZLO0009PService.listHistorico:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }

    async exportExcel(ano: string, agrup: string, cia: string): Promise<Buffer> {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Inventario');

        const styleHeader = (cell: ExcelJS.Cell, bgColor: string, fontSize: number = 13, align: 'left' | 'center' | 'right' = 'center') => {
            cell.font = { name: 'Arial', size: fontSize, bold: true };
            cell.alignment = { horizontal: align, vertical: 'middle' };
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF' + bgColor }
            };
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            };
        };

        const styleCell = (cell: ExcelJS.Cell, bgColor: string, fontColor: string = '000000', align: 'left' | 'center' | 'right' = 'center', numFmt?: string) => {
            cell.font = { name: 'Arial', size: 12, color: { argb: 'FF' + fontColor } };
            cell.alignment = { horizontal: align, vertical: 'middle' };
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF' + bgColor }
            };
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            };
            if (numFmt) {
                cell.numFmt = numFmt;
            }
        };

        // Write Table 1 (Current Year) and Table 2 (Previous Year) helper
        const buildTable = async (targetAno: string, rowOffset: number) => {
            // Main Titles
            worksheet.mergeCells(`C${rowOffset}:V${rowOffset}`);
            worksheet.getCell(`C${rowOffset}`).value = 'Inventario de Productos por Clasificación';
            styleHeader(worksheet.getCell(`C${rowOffset}`), '9FA6B2', 18);
            worksheet.getRow(rowOffset).height = 30;

            worksheet.mergeCells(`C${rowOffset + 1}:V${rowOffset + 2}`);
            worksheet.getCell(`C${rowOffset + 1}`).value = `${cia} año ${targetAno}`;
            styleHeader(worksheet.getCell(`C${rowOffset + 1}`), '9FA6B2', 18);
            
            // Merged Section Header Titles
            worksheet.mergeCells(`C${rowOffset + 3}:D${rowOffset + 4}`);
            worksheet.getCell(`C${rowOffset + 3}`).value = 'Inventario Precio Regular';
            styleHeader(worksheet.getCell(`C${rowOffset + 3}`), '9FA6B2', 13);

            worksheet.mergeCells(`E${rowOffset + 3}:R${rowOffset + 4}`);
            worksheet.getCell(`E${rowOffset + 3}`).value = 'Inventario Con Descuento';
            styleHeader(worksheet.getCell(`E${rowOffset + 3}`), '9FA6B2', 13);

            worksheet.mergeCells(`S${rowOffset + 3}:V${rowOffset + 4}`);
            worksheet.getCell(`S${rowOffset + 3}`).value = 'Segundas';
            styleHeader(worksheet.getCell(`S${rowOffset + 3}`), '9FA6B2', 13);

            worksheet.mergeCells(`A${rowOffset}:B${rowOffset + 6}`);
            styleHeader(worksheet.getCell(`A${rowOffset}`), '9FA6B2');

            // Category Headers
            const bgColors = ['BDD7EE', 'FFD966', '2F75B5', 'A9D08E', 'FF0000', 'F5F5DC', '607D8B', '9B59B6', 'FF9933', 'FFFF00'];
            const labels = ['Sin Descuento', '20%', '30%', '40%', '50%', '60%', '70%', '>70%', 'Segunda Nivel 1', 'Segunda Nivel 2'];
            const colStartIdx = 3; // Col C

            for (let idx = 0; idx < bgColors.length; idx++) {
                const c1 = colStartIdx + idx * 2;
                const c2 = c1 + 1;
                worksheet.mergeCells(rowOffset + 5, c1, rowOffset + 6, c2);
                const cell = worksheet.getCell(rowOffset + 5, c1);
                cell.value = labels[idx];
                styleHeader(cell, bgColors[idx], 13);
            }

            // Month and Total headers
            worksheet.getCell(`A${rowOffset + 7}`).value = 'Mes';
            styleHeader(worksheet.getCell(`A${rowOffset + 7}`), '9FA6B2', 13);
            worksheet.getCell(`B${rowOffset + 7}`).value = 'Total';
            styleHeader(worksheet.getCell(`B${rowOffset + 7}`), '9FA6B2', 13);

            for (let idx = 0; idx < bgColors.length; idx++) {
                const c1 = colStartIdx + idx * 2;
                const c2 = c1 + 1;
                const uCell = worksheet.getCell(rowOffset + 7, c1);
                uCell.value = 'Und.';
                styleHeader(uCell, bgColors[idx], 13);

                const pCell = worksheet.getCell(rowOffset + 7, c2);
                pCell.value = 'Porce.';
                styleHeader(pCell, bgColors[idx], 13);
            }

            // Fetch and Write Data
            const response = await this.list(targetAno, agrup);
            const data = response.data || [];
            
            const columnsConfig: { [key: string]: { col: string; bg: string; type: 'S' | 'N' | 'P'; totalSum: number } } = {
                MESDES: { col: 'A', bg: 'CFD2D8', type: 'S', totalSum: 0 },
                UNITOT: { col: 'B', bg: 'CFD2D8', type: 'N', totalSum: 0 },
                SIDESC: { col: 'C', bg: 'DEEBF6', type: 'N', totalSum: 0 },
                PORDESC: { col: 'D', bg: 'DEEBF6', type: 'P', totalSum: 0 },
                UNI20: { col: 'E', bg: 'FFECB2', type: 'N', totalSum: 0 },
                POR20: { col: 'F', bg: 'FFECB2', type: 'P', totalSum: 0 },
                UNI30: { col: 'G', bg: '97BADA', type: 'N', totalSum: 0 },
                POR30: { col: 'H', bg: '97BADA', type: 'P', totalSum: 0 },
                UNI40: { col: 'I', bg: 'D4E7C6', type: 'N', totalSum: 0 },
                POR40: { col: 'J', bg: 'D4E7C6', type: 'P', totalSum: 0 },
                UNI50: { col: 'K', bg: 'FF7F7F', type: 'N', totalSum: 0 },
                POR50: { col: 'L', bg: 'FF7F7F', type: 'P', totalSum: 0 },
                UNI60: { col: 'M', bg: 'FAFAED', type: 'N', totalSum: 0 },
                POR60: { col: 'N', bg: 'FAFAED', type: 'P', totalSum: 0 },
                UNI70: { col: 'O', bg: 'AFBEC5', type: 'N', totalSum: 0 },
                POR70: { col: 'P', bg: 'AFBEC5', type: 'P', totalSum: 0 },
                UNI80: { col: 'Q', bg: 'CDACDA', type: 'N', totalSum: 0 },
                POR80: { col: 'R', bg: 'CDACDA', type: 'P', totalSum: 0 },
                UNIZ1: { col: 'S', bg: 'FFCC99', type: 'N', totalSum: 0 },
                PORZ1: { col: 'T', bg: 'FFCC99', type: 'P', totalSum: 0 },
                UNIZ2: { col: 'U', bg: 'FFFF7F', type: 'N', totalSum: 0 },
                PORZ2: { col: 'V', bg: 'FFFF7F', type: 'P', totalSum: 0 }
            };

            let activeMonths = 0;
            const dataRowStart = rowOffset + 8;
            
            data.forEach((rowData: any, rIndex: number) => {
                if (Number(rowData.UNITOT || 0) !== 0) {
                    activeMonths++;
                }

                Object.keys(columnsConfig).forEach((key) => {
                    const cfg = columnsConfig[key];
                    const val = rowData[key];
                    const currentCellRow = dataRowStart + rIndex;
                    const cell = worksheet.getCell(`${cfg.col}${currentCellRow}`);

                    if (key !== 'MESDES') {
                        cfg.totalSum += Number(val || 0);
                    }

                    if (cfg.type === 'N') {
                        const cellVal = Number(val || 0);
                        if (cellVal === 0) {
                            cell.value = '';
                        } else {
                            cell.value = cellVal;
                        }
                        styleCell(cell, cfg.bg, '000000', 'center', '#,##0');
                    } else if (cfg.type === 'P') {
                        const cellVal = Number(val || 0);
                        if (cellVal === 0) {
                            cell.value = '';
                        } else {
                            cell.value = cellVal / 100;
                        }
                        styleCell(cell, cfg.bg, '000000', 'center', '0.00%');
                    } else {
                        cell.value = String(val || '');
                        styleCell(cell, cfg.bg);
                    }
                });
            });

            // Write Promedios Row (rowOffset + 20)
            const promRow = rowOffset + 20;
            worksheet.getCell(`A${promRow}`).value = 'Promedio:';
            styleHeader(worksheet.getCell(`A${promRow}`), '9FA6B2', 12);

            const monthsDivisor = activeMonths || 12;

            Object.keys(columnsConfig).forEach((key) => {
                const cfg = columnsConfig[key];
                if (key === 'MESDES') return;

                const promCell = worksheet.getCell(`${cfg.col}${promRow}`);
                const promedio = Number((cfg.totalSum / monthsDivisor).toFixed(2));

                if (cfg.type === 'N') {
                    if (promedio === 0) {
                        promCell.value = '';
                    } else {
                        promCell.value = promedio;
                    }
                    styleHeader(promCell, '9FA6B2', 12);
                    promCell.numFmt = '#,##0';
                } else if (cfg.type === 'P') {
                    if (promedio === 0) {
                        promCell.value = '';
                    } else {
                        promCell.value = promedio / 100;
                    }
                    styleHeader(promCell, '9FA6B2', 12);
                    promCell.numFmt = '0.00%';
                }
            });
        };

        // Table 1 (Current Year) starting at row 1
        await buildTable(ano, 1);

        // Table 2 (Previous Year) starting at row 24
        await buildTable(String(Number(ano) - 1), 24);

        // Set column dimensions auto size
        worksheet.columns.forEach((col) => {
            col.width = 16; // default size for all columns
        });
        worksheet.getColumn('A').width = 18;
        worksheet.getColumn('B').width = 18;

        const buffer = await workbook.xlsx.writeBuffer();
        return buffer as unknown as Buffer;
    }
}
