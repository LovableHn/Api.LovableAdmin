import { Request, Response } from 'express';
import { ZLO0031PService } from '../services/Programas-Web/ZAI/ZLO0031P/zlo0031p.service';

const service = new ZLO0031PService();

export class ZLO0031PController {
    async getList(req: Request, res: Response): Promise<void> {
        try {
            const result = await service.getList(req.body);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al obtener la lista',
                    error: result.error,
                });
                return;
            }

            res.status(200).json({
                success: true,
                data: result.data,
                count: result.count,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }

    async getById(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const result = await service.getById(id);

            if (!result.success) {
                res.status(404).json({
                    success: false,
                    message: 'Registro no encontrado',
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
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }

    async create(req: Request, res: Response): Promise<void> {
        try {
            const data = req.body;
            const result = await service.create(data);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al crear el registro',
                    error: result.error,
                });
                return;
            }

            res.status(201).json({
                success: true,
                data: result.data,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }

    async update(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const data = req.body;
            const result = await service.update(id, data);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al actualizar el registro',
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
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }

    async delete(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const result = await service.delete(id);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al eliminar el registro',
                    error: result.error,
                });
                return;
            }

            res.status(200).json({
                success: true,
                message: result.message || 'Registro eliminado exitosamente',
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }
}
