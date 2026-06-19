import { Request, Response } from 'express';
import { ZLO0060PService } from '../services/Programas-Web/ZAI/ZLO0060P/ZLO0060P.service';

const service = new ZLO0060PService();

export class ZLO0060PController {
    async searchShopify(req: Request, res: Response): Promise<void> {
        try {
            const { query } = req.query;

            if (!query) {
                res.status(400).json({
                    success: false,
                    error: 'El parámetro de búsqueda "query" es requerido.'
                });
                return;
            }

            const result = await service.searchShopifyProducts(query as string);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    error: result.error,
                });
                return;
            }

            res.status(200).json(result);
        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }
}
