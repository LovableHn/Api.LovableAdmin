import { Request, Response } from 'express';
import { Zlo0013PService } from '../services/Programas-Web/ZAI/ZLO0013P/zlo0013P.service';
import { serializeBigInt } from '../utilities/numberFormat';

const service = new Zlo0013PService();

export class Zlo0013PController {
  async getList(req: Request, res: Response): Promise<void> {
    try {
      const result = await service.listPlaneacion(req.body);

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
  async getResumen(req: Request, res: Response): Promise<void> {
    try {
      const result = await service.listResumen();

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
  async getDetalles(req: Request, res: Response): Promise<void> {
    try {
      const result = await service.listDetalles(req.body);
      if (!result.success) {
        res.status(500).json({
          success: false,
          message: 'Error al obtener los detalles',
          error: result.error,
        });
        return;
      }

      const serializedData = serializeBigInt(result.data);
      res.status(200).json({
        success: true,
        data: serializedData,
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

  async getDetallesSimple(req: Request, res: Response): Promise<void> {
    try {
      const result = await service.listDetallesSimple(req.body);
      if (!result.success) {
        res.status(500).json({
          success: false,
          message: 'Error al obtener los detalles',
          error: result.error,
        });
        return;
      }

      const serializedData = serializeBigInt(result.data);

      res.status(200).json({
        success: true,
        count: serializedData.length,
        data: serializedData
      });
    } catch (error) {
      console.error('Error en getDetallesSimple:', error);
      res.status(500).json({
        success: false,
        message: 'Error inesperado al procesar la solicitud',
        error: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  }

}

