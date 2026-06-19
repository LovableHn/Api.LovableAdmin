import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { MaterialesService } from '../services/Materiales/materiales.service';

const service = new MaterialesService();

export class MaterialesController {
    async reporteUbicacionMaterialesPorLocalidad(req: Request, res: Response): Promise<void> {
        try {
            const { usuario, programa } = req.params;
            const result = await service.ubicacionMaterialesPorLocalidad(usuario, programa);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al obtener la planeacion',
                    error: result.error,
                });
                return;
            }

            res.status(200).json({
                success: true,
                data: result.data
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }

    async excelUbicacionMaterialesPorLocalidad(req: Request, res: Response): Promise<void> {
        try {
            const { usuario, programa } = req.params;

            const result = await service.excelUbicacionMaterialesPorLocalidad(usuario, programa);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al generar el archivo Excel',
                    error: result.error,
                });
                return;
            }

            // Devolver el nombre del archivo para descarga
            res.status(200).json({
                success: true,
                data: {
                    fileName: result.data.fileName,
                    message: result.data.message,
                },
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

