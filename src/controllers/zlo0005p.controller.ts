import { Request, Response } from 'express';
import { ZLO0005PService } from '../services/Programas-Web/ZAI/ZLO0005P/zlo0005p.service';

const service = new ZLO0005PService();

export class ZLO0005PController {
    private handleResponse(res: Response, result: any) {
        if (!result.success) {
            res.status(500).json({
                success: false,
                message: 'Error al procesar la solicitud',
                error: result.error,
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: result.data,
            count: result.data ? result.data.length : 0,
            sql: result.sql
        });
    }

    private handleError(res: Response, error: any) {
        res.status(500).json({
            success: false,
            message: 'Error inesperado al procesar la solicitud',
            error: error instanceof Error ? error.message : 'Error desconocido',
        });
    }

    async listHis(req: Request, res: Response): Promise<void> {
        try {
            const { cia = '', ano = '', mes = '' } = { ...req.query, ...req.body };
            if (!cia || !ano || !mes) {
                res.status(400).json({
                    success: false,
                    message: 'Faltan parámetros obligatorios (cia, ano, mes)'
                });
                return;
            }
            const result = await service.listHis({ cia, ano, mes });
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }
}

