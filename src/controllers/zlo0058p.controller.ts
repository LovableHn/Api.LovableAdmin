import { Request, Response } from 'express';
import { ZLO0058PService } from '../services/Programas-Web/ZAI/ZLO0058P/ZLO0058P.service';
import { ProductListRequest } from '../types/ZLO0058P/ZLO0058P.type';
import { DatosService } from '../services/as400.service';

const service = new ZLO0058PService();
const as400Service = new DatosService();

export class ZLO0058PController {
    async getProducts(req: Request, res: Response): Promise<void> {
        try {
            const requestData: ProductListRequest = req.body; // usually DataTables sends via POST

            // Obtener factor desde la BD global
            const factorRes = await as400Service.getFactor();
            const responseFactorNumber = (factorRes.code === 200 && factorRes.data && factorRes.data.length > 0)
                ? Number(factorRes.data[0].FACTOR)
                : 24.5;

            // if method is GET, parse req.query instead
            const queryData = Object.keys(req.body).length === 0 ? req.query as unknown as ProductListRequest : requestData;

            const result = await service.getProductList(queryData, responseFactorNumber);

            if (!result.success) {
                res.status(result.status || 500).json({
                    success: false,
                    error: result.error,
                });
                return;
            }

            res.status(200).json(result.data);
        } catch (error) {
            console.error(error)
            res.status(500).json({
                success: false,
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }
    async getFilteredProductsQuery(req: Request, res: Response): Promise<void> {
        try {
            const isExport = req.body.isExport || req.query.isExport === 'true';

            // Obtener factor desde la BD global
            const factorRes = await as400Service.getFactor();
            const responseFactorNumber = (factorRes.code === 200 && factorRes.data && factorRes.data.length > 0)
                ? Number(factorRes.data[0].FACTOR)
                : 26.5;

            const result = await service.getFilteredProductsQuery(req.body, responseFactorNumber, isExport);
            res.status(200).json(result);
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error inesperado al procesar la solicitud',
                error: error instanceof Error ? error.message : 'Error desconocido',
            });
        }
    }
}
