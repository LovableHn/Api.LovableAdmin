import { Request, Response } from 'express';
import { ZLO0064PService } from '../services/Programas-Web/TBL/ZLO0064P/zlo0064p.service';

const service = new ZLO0064PService();

export class ZLO0064PController {
    async getAllProyectos(req: Request, res: Response): Promise<void> {
        try {
            const result = await service.getAllProyectos();

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: result.message,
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

    async createProyecto(req: Request, res: Response): Promise<void> {
        try {
            const proyectoData = req.body;
            const result = await service.createProyecto(proyectoData, []);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al crear el proyecto',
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

    async updateProyecto(req: Request, res: Response): Promise<void> {
        try {
            const { proyid } = req.params;
            const proyectoData = req.body;
            const result = await service.updateProyecto(proyid, proyectoData);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al actualizar el proyecto',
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

    async changeEstadoProyecto(req: Request, res: Response): Promise<void> {
        try {
            const { proyid } = req.params;
            const { nuevoEstado, usuario } = req.body;
            const result = await service.changeEstadoProyecto(proyid, nuevoEstado, usuario);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al cambiar el estado del proyecto',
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

    async changeEstadoTarea(req: Request, res: Response): Promise<void> {
        try {
            const { proyid, tareid } = req.params;
            const { nuevoEstado, usuario } = req.body;
            const result = await service.changeEstadoTarea(proyid, tareid, nuevoEstado, usuario);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al cambiar el estado de la tarea',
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

    async deleteProyecto(req: Request, res: Response): Promise<void> {
        try {
            const { proyid } = req.params;
            const result = await service.deleteProyecto(proyid);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al eliminar el proyecto',
                    error: result.error,
                });
                return;
            }

            res.status(200).json({
                success: true,
                message: 'Proyecto eliminado exitosamente',
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }

    async deleteTarea(req: Request, res: Response): Promise<void> {
        try {
            const { proyid, tareid } = req.params;
            const result = await service.deleteTarea(proyid, tareid);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al eliminar la tarea',
                    error: result.error,
                });
                return;
            }

            res.status(200).json({
                success: true,
                message: 'Tarea eliminada exitosamente',
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }

    async createTarea(req: Request, res: Response): Promise<void> {
        try {
            const { proyid } = req.params;
            const tareaData = req.body;
            const result = await service.createTarea(proyid, tareaData);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al crear la tarea',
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

    async updateTarea(req: Request, res: Response): Promise<void> {
        try {
            const { proyid, tareid } = req.params;
            const tareaData = req.body;
            const result = await service.updateTarea(proyid, tareid, tareaData);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al actualizar la tarea',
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
}

