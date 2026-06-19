import { Request, Response } from 'express';
import { OrdenesService } from '../services/Ordenes/ordenes.service';

const service = new OrdenesService();

export class OrdenesController {
    async getLineaOrdenes(req: Request, res: Response): Promise<void> {
        try {
            const { pais } = req.query as { pais: string };
            const result = await service.getLineaOrdenes(pais);
            if (!result.success) {
                res.status(500).json({
                    success: false,
                    error: result.error,
                });
                return;
            }
            res.status(200).json({
                success: true,
                data: result.data,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Error en el controlador al obtener las ordenes.',
            });
        }
    }

    async getOrdenesClientes(req: Request, res: Response): Promise<void> {
        try {
            const result = await service.getOrdenesClientes();
            if (!result.success) {
                res.status(500).json({
                    success: false,
                    error: result.error,
                });
                return;
            }
            res.status(200).json({
                success: true,
                data: result.data,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Error en el controlador al obtener las ordenes con clientes.',
            });
        }
    }
}
