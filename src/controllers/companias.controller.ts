import { Request, Response } from 'express';
import { CompaniasService } from '../services/Companias/companias.service';

const service = new CompaniasService();

export class CompaniasController {
    async getAllCompanias(req: Request, res: Response): Promise<void> {
    try {
        const result = await service.getAllCompanias();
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
            error: 'Error al obtener las companias.',
        });
    }
  }
  async getCompaniasAgrupacion(req: Request, res: Response): Promise<void> {
    try {
        const result = await service.getCompaniasAgrupacion();
        res.status(200).json({
            success: true,
            data: result.data,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Error al obtener las companias agrupacion.',
        });
    }
  }
}