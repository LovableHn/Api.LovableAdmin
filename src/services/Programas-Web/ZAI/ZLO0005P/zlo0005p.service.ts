import { connection } from '../../../../config/database';

export class ZLO0005PService {
    private cleanString(val: any): string {
        if (val === null || val === undefined) return '';
        return String(val).trim();
    }

    subcon2(campo: number): number {
        const unidades = campo;
        const docenas = Math.floor(unidades / 12);
        const diferencia = (docenas * 12 - unidades) * -1 / 100;
        const total = docenas + diferencia;
        return total === 0 ? 0 : Number(total.toFixed(4));
    }

    async listHis(data: { cia: string | number; ano: string | number; mes: string | number }): Promise<any> {
        try {
            if (!connection) {
                return { success: false, error: 'No se pudo establecer conexión con la base de datos.' };
            }

            const cia = Number(data.cia);
            const ano = Number(data.ano);
            const mes = Number(data.mes);

            // Array to store the year and month query conditions of the last 12 months
            const fechas: string[] = [];

            // We start from the provided month/year and iterate backwards 12 times
            let currentYear = ano;
            let currentMonth = mes;

            for (let i = 0; i < 12; i++) {
                fechas.push(` (ANOPRO = ${currentYear} AND MESPRO = ${currentMonth}) `);

                currentMonth--;
                if (currentMonth === 0) {
                    currentMonth = 12;
                    currentYear--;
                }
            }

            const fechasSql = fechas.join(' OR ');

            const sql = `
                SELECT CODCIA, ANOPRO, MESPRO, UNICOM, UNIVEN, UNIEXI, PRV12M, PRV06M, MIN12M, MIN06M
                FROM LBPRDDAT/LO2238
                WHERE CODCIA = ${cia}
                AND (${fechasSql})
                ORDER BY ANOPRO ASC, MESPRO ASC
            `;

            const result = await connection.query(sql);
            const listData = Array.from(result as any).map((row: any) => ({
                CODCIA: this.cleanString(row.CODCIA),
                ANOPRO: this.cleanString(row.ANOPRO),
                MESPRO: this.cleanString(row.MESPRO),
                UNICOM: this.subcon2(Number(row.UNICOM || 0)),
                UNIVEN: this.subcon2(Number(row.UNIVEN || 0)),
                UNIEXI: this.subcon2(Number(row.UNIEXI || 0)),
                PRV12M: this.cleanString(row.PRV12M),
                PRV06M: this.cleanString(row.PRV06M),
                MIN12M: this.cleanString(row.MIN12M),
                MIN06M: this.cleanString(row.MIN06M)
            }));

            return { success: true, data: listData, sql };
        } catch (error) {
            console.error('Error en ZLO0005PService.listHis:', error);
            return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
        }
    }
}
