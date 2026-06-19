import { Request, Response } from 'express';
import { LealtadService } from "../services/Lealtad/lealtad.service";

const service = new LealtadService();

export class LealtadController {
    async formulario(req: Request, res: Response): Promise<void> {
        try { 
            const payload = req.body;
            const result = await service.formulario(payload);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    message: 'Error al guardar el formulario',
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
}