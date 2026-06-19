import { Request, Response } from 'express';
import { ZLO0002PService } from '../services/Programas-Web/ZAI/ZLO0002P/zlo0002p.service';

const service = new ZLO0002PService();

export class ZLO0002PController {
    private handleResponse(res: Response, result: any) {
        if (!result.success) {
            res.status(500).json({
                success: false,
                message: result.message || 'Error al procesar la solicitud',
                error: result.error,
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: result.data,
            message: result.message,
            count: result.data ? result.data.length : 0,
            interestCalculation: result.interestCalculation
        });
    }

    private handleError(res: Response, error: any) {
        res.status(500).json({
            success: false,
            message: 'Error inesperado al procesar la solicitud',
            error: error instanceof Error ? error.message : 'Error desconocido',
        });
    }

    async listPOV(req: Request, res: Response): Promise<void> {
        try {
            const { orden = '1', filtro = '', otros = '', ano = '', mes = '' } = { ...req.query, ...req.body };
            const result = await service.listPOV(orden, filtro, otros, ano, mes);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listPais(req: Request, res: Response): Promise<void> {
        try {
            const { orden = '1', otros = '', ano = '', mes = '' } = { ...req.query, ...req.body };
            const result = await service.listPais(orden, otros, ano, mes);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listFabrica(req: Request, res: Response): Promise<void> {
        try {
            const { orden = '1', otros = '', ano = '', mes = '' } = { ...req.query, ...req.body };
            const result = await service.listFabrica(orden, otros, ano, mes);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listPOV2(req: Request, res: Response): Promise<void> {
        try {
            const { orden = '1', filtro = '', otros = '', ano = '', mes = '' } = { ...req.query, ...req.body };
            const result = await service.listPOV2(orden, filtro, otros, ano, mes);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listPais2(req: Request, res: Response): Promise<void> {
        try {
            const { orden = '1', otros = '', ano = '', mes = '' } = { ...req.query, ...req.body };
            const result = await service.listPais2(orden, otros, ano, mes);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listFabrica2(req: Request, res: Response): Promise<void> {
        try {
            const { orden = '1', otros = '', ano = '', mes = '' } = { ...req.query, ...req.body };
            const result = await service.listFabrica2(orden, otros, ano, mes);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }
}

