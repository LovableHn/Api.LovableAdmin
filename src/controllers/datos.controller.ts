import { Request, Response } from 'express';
import { DatosService } from '../services/as400.service';

const service = new DatosService();

export class DatosController {
  async obtenerLoteAS400(req: Request, res: Response): Promise<void> {
    try { 
      const { offset, limit, filtros } = req.body;
      const result = await service.ejecutarQuery(offset, limit, filtros);
      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error inesperado al procesar la solicitud',
        error: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  }
  
  async getFactor(req: Request, res: Response): Promise<void> {
    try {
      const result = await service.getFactor();
      
      if (result.code === 200) {
        res.status(200).json(result);
      } else {
        res.status(500).json(result);
      }
    } catch (error) {
      res.status(500).json({
        code: 500,
        message: 'Error inesperado al procesar la solicitud',
        error: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  }
}