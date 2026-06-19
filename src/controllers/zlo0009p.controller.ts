import { Request, Response } from 'express';
import { ZLO0009PService } from '../services/Programas-Web/ZAI/ZLO0009P/zlo0009p.service';

const service = new ZLO0009PService();

export class ZLO0009PController {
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
        });
    }

    private handleError(res: Response, error: any) {
        res.status(500).json({
            success: false,
            message: 'Error inesperado al procesar la solicitud',
            error: error instanceof Error ? error.message : 'Error desconocido',
        });
    }

    async list(req: Request, res: Response): Promise<void> {
        try {
            const { ano = '', agrup = '' } = { ...req.query, ...req.body };
            if (!ano || !agrup) {
                res.status(400).json({
                    success: false,
                    message: 'Faltan parámetros obligatorios (ano, agrup)'
                });
                return;
            }
            const result = await service.list(ano, agrup);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listHistorico(req: Request, res: Response): Promise<void> {
        try {
            const { ano = '', agrup = '' } = { ...req.query, ...req.body };
            if (!ano || !agrup) {
                res.status(400).json({
                    success: false,
                    message: 'Faltan parámetros obligatorios (ano, agrup)'
                });
                return;
            }
            const result = await service.listHistorico(ano, agrup);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async export(req: Request, res: Response): Promise<void> {
        try {
            const { ano = '', agrup = '', cia = '' } = { ...req.query, ...req.body };
            if (!ano || !agrup || !cia) {
                res.status(400).json({
                    success: false,
                    message: 'Faltan parámetros obligatorios (ano, agrup, cia)'
                });
                return;
            }

            const buffer = await service.exportExcel(ano, agrup, cia);

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename="InventarioProductos-Fabrica.xlsx"');
            res.setHeader('Cache-Control', 'max-age=0');
            res.send(buffer);
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error inesperado al generar el archivo Excel',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }
}

