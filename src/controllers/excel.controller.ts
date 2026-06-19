import { Request, Response } from 'express';
import path from 'path';
import { ExcelService } from '../services/excel.service';
import { ExcelOptions } from '../types/Excel/options.type';
import fs from 'fs';

const service = new ExcelService();

export class ExcelController {
  /** POST /api/excel - Body: { columns, rows, options? }; devuelve el archivo Excel como descarga */
  async createExcel(req: Request, res: Response): Promise<void> {
    try {
      const { columns, rows, options } = req.body;
      if (!columns || !rows) {
        res.status(400).json({
          success: false,
          message: 'Faltan columnas o datos (columns, rows)',
        });
        return;
      }
      const result = await service.createExcel(columns, rows, options);

      if (!result.success) {
        res.status(500).json({
          success: false,
          message: 'Error al generar el Excel',
          error: result.error,
        });
        return;
      }

      const fileName = (options?.sheetName || 'Reporte').replace(/[^a-z0-9]/gi, '-').toLowerCase();
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fullFileName = `${fileName}-${timestamp}.xlsx`;

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${fullFileName}"`);
      res.setHeader('Content-Length', result.data.length);
      res.status(200).send(Buffer.from(result.data));
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error inesperado al procesar la solicitud',
        error: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  }

  /** POST /api/excel/por-lotes - Genera Excel por lotes desde un query; devuelve ruta/descarga */
  async createExcelPorLotes(req: Request, res: Response): Promise<void> {
    try {
      const { columns, query, options } = req.body;
      if (!columns || !query) {
        res.status(400).json({
          success: false,
          message: 'Faltan columnas o query (columns, query)',
        });
        return;
      }
      const result = await service.createExcelFromQuery(columns, query, options);

      if (!result.success) {
        res.status(500).json({
          success: false,
          message: 'Error al generar el Excel por lotes',
          error: result.error,
        });
        return;
      }

      const asDownload = req.query.download === 'true' || req.query.download === '1';
      if (asDownload && result.file) {
        const fullPath = path.join(process.cwd(), result.file);
        res.download(fullPath, path.basename(result.file));
      } else {
        res.status(200).json({
          success: true,
          data: {
            file: result.file,
            downloadUrl: result.file ? `/excel/${path.basename(result.file)}` : null,
          },
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error inesperado al procesar la solicitud',
        error: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  }

  /** POST /api/excel/segundo-plano - Genera Excel en segundo plano (query o rows); responde 202 y genera en background */
  async generarExcelEnSegundoPlano(req: Request, res: Response): Promise<void> {
    try {
      const { queryOrRows, columns, fileName, excelDir } = req.body;
      if (!columns || !fileName || !excelDir) {
        res.status(400).json({
          success: false,
          message: 'Faltan queryOrRows, columns, fileName o excelDir',
        });
        return;
      }
      if (queryOrRows !== undefined && queryOrRows !== null) {
        service.generarExcelEnSegundoPlano(queryOrRows, columns, fileName, excelDir);
      } else {
        res.status(400).json({
          success: false,
          message: 'queryOrRows debe ser un query (string) o un array de rows',
        });
        return;
      }
      res.status(202).json({
        success: true,
        message: 'Generación de Excel iniciada en segundo plano',
        data: { fileName, excelDir },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error inesperado al procesar la solicitud',
        error: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  }
  async verificarDisponibilidadArchivo(req: Request, res: Response): Promise<void> {
    try {
      // Establecer cabeceras sólidas para prevenir cacheo del Polling HTTP
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('Surrogate-Control', 'no-store');

      const { fileName } = req.params;

      if (!fileName) {
        res.status(400).json({
          success: false,
          message: 'El nombre del archivo es requerido',
        });
        return;
      }

      // Verificar si el archivo existe en la carpeta public/excel
      const filePath = path.join(process.cwd(), 'src', 'public', 'excel', fileName);
      console.log(filePath);
      const fileExists = fs.existsSync(filePath);

      if (fileExists) {
        // Obtener información del archivo
        const stats = fs.statSync(filePath);
        res.status(200).json({
          success: true,
          data: {
            available: true,
            fileName,
            downloadUrl: `/excel/${fileName}`,
            size: stats.size,
            filePath,
            createdAt: stats.birthtime,
            modifiedAt: stats.mtime,
          },
        });
      } else {
        res.status(200).json({
          success: true,
          data: {
            available: false,
            fileName,
            filePath,
            message: 'El archivo aún se está generando',
          },
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error inesperado al verificar la disponibilidad del archivo',
        error: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  }
}

