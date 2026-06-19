import { Request, Response } from 'express';
import { LayoutService } from '../services/layout.service';

const service = new LayoutService();

export class LayoutController {
    async getLayout(req: Request, res: Response): Promise<void> {
    try {
      const result = await service.getLayout();

      if (!result.success) {
        res.status(500).json({
          success: false,
          message: 'Error al obtener el layout',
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

}