import { Request, Response } from 'express';
import { ZLO0003PService } from '../services/Programas-Web/ZAI/ZLO0003P/zlo0003p.service';

const service = new ZLO0003PService();

export class ZLO0003PController {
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

    async listComarc(req: Request, res: Response): Promise<void> {
        try {
            const result = await service.listComarc();
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listMarcas(req: Request, res: Response): Promise<void> {
        try {
            const { ano = '', mes = '', mes2 = '', marca = '' } = { ...req.query, ...req.body };
            const result = await service.listMarcas(ano, mes, mes2, marca);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listMarcasTiendas(req: Request, res: Response): Promise<void> {
        try {
            const { ano = '', mes = '', mes2 = '', marca = '' } = { ...req.query, ...req.body };
            const result = await service.listMarcasTiendas(ano, mes, mes2, marca);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listMarcasTiendas2(req: Request, res: Response): Promise<void> {
        try {
            const { ano = '', mes = '', mes2 = '', marca = '' } = { ...req.query, ...req.body };
            const result = await service.listMarcasTiendas2(ano, mes, mes2, marca);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listMarcasAllTiendas(req: Request, res: Response): Promise<void> {
        try {
            const { ano = '', mes = '', mes2 = '' } = { ...req.query, ...req.body };
            const result = await service.listMarcasAllTiendas(ano, mes, mes2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }
}

