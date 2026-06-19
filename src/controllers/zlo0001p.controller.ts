import { Request, Response } from 'express';
import { ZLO0001PService } from '../services/Programas-Web/ZAI/ZLO0001P/zlo0001p.service';

const service = new ZLO0001PService();

export class ZLO0001PController {
    private handleResponse(res: Response, result: any) {
        if (!result.success) {
            res.status(500).json({
                success: false,
                message: 'Error al procesar la solicitud',
                error: result.error,
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: result.data,
            count: result.data ? result.data.length : 0,
        });
    }

    private handleError(res: Response, error: any) {
        res.status(500).json({
            success: false,
            message: 'Error inesperado al procesar la solicitud',
            error: error instanceof Error ? error.message : 'Error desconocido',
        });
    }

    async listComarc(req: Request, res: Response): Promise<void> {
        try {
            const usuario = (req.body.usuario || req.query.usuario || '') as string;
            const result = await service.listComarc(usuario);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listComarc2(req: Request, res: Response): Promise<void> {
        try {
            const usuario = (req.body.usuario || req.query.usuario || '') as string;
            const result = await service.listComarc2(usuario);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async findComarc(req: Request, res: Response): Promise<void> {
        try {
            const compFiltro = (req.body.compFiltro || req.query.compFiltro || '') as string;
            const result = await service.findComarc(compFiltro);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async findComarc2(req: Request, res: Response): Promise<void> {
        try {
            const compFiltro = (req.body.compFiltro || req.query.compFiltro || '') as string;
            const result = await service.findComarc2(compFiltro);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listUnidades1(req: Request, res: Response): Promise<void> {
        try {
            const { fechaFiltro = '', compFiltro = '', usuario = '', vendedores = '', rango1 = '', rango2 = '' } = { ...req.query, ...req.body };
            const result = await service.listUnidades1(fechaFiltro, compFiltro, usuario, vendedores, rango1, rango2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listUnidades2(req: Request, res: Response): Promise<void> {
        try {
            const { fechaFiltro = '', compFiltro = '', usuario = '', vendedores = '', rango1 = '', rango2 = '' } = { ...req.query, ...req.body };
            const result = await service.listUnidades2(fechaFiltro, compFiltro, usuario, vendedores, rango1, rango2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listUnidades3(req: Request, res: Response): Promise<void> {
        try {
            const { fechaFiltro = '', compFiltro = '', usuario = '', vendedores = '', rango1 = '', rango2 = '' } = { ...req.query, ...req.body };
            const result = await service.listUnidades3(fechaFiltro, compFiltro, usuario, vendedores, rango1, rango2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listTransacciones1(req: Request, res: Response): Promise<void> {
        try {
            const { fechaFiltro = '', compFiltro = '', usuario = '', vendedores = '', rango1 = '', rango2 = '' } = { ...req.query, ...req.body };
            const result = await service.listTransacciones1(fechaFiltro, compFiltro, usuario, vendedores, rango1, rango2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listTransacciones2(req: Request, res: Response): Promise<void> {
        try {
            const { fechaFiltro = '', compFiltro = '', usuario = '', vendedores = '', rango1 = '', rango2 = '' } = { ...req.query, ...req.body };
            const result = await service.listTransacciones2(fechaFiltro, compFiltro, usuario, vendedores, rango1, rango2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listValores1(req: Request, res: Response): Promise<void> {
        try {
            const { fechaFiltro = '', compFiltro = '', usuario = '', vendedores = '', rango1 = '', rango2 = '' } = { ...req.query, ...req.body };
            const caseVal = (req.body.caseVal || req.query.caseVal || req.body.case || req.query.case || '') as string;
            const result = await service.listValores1(fechaFiltro, compFiltro, usuario, caseVal, vendedores, rango1, rango2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listValores1B(req: Request, res: Response): Promise<void> {
        try {
            const { fechaFiltro = '', compFiltro = '', usuario = '', vendedores = '', rango1 = '', rango2 = '' } = { ...req.query, ...req.body };
            const caseVal = (req.body.caseVal || req.query.caseVal || req.body.case || req.query.case || '') as string;
            const result = await service.listValores1B(fechaFiltro, compFiltro, usuario, caseVal, vendedores, rango1, rango2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listValores2(req: Request, res: Response): Promise<void> {
        try {
            const { fechaFiltro = '', compFiltro = '', usuario = '', vendedores = '', rango1 = '', rango2 = '' } = { ...req.query, ...req.body };
            const caseVal = (req.body.caseVal || req.query.caseVal || req.body.case || req.query.case || '') as string;
            const result = await service.listValores2(fechaFiltro, compFiltro, usuario, caseVal, vendedores, rango1, rango2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listValores3(req: Request, res: Response): Promise<void> {
        try {
            const { fechaFiltro = '', compFiltro = '', usuario = '', vendedores = '', rango1 = '', rango2 = '' } = { ...req.query, ...req.body };
            const caseVal = (req.body.caseVal || req.query.caseVal || req.body.case || req.query.case || '') as string;
            const result = await service.listValores3(fechaFiltro, compFiltro, usuario, caseVal, vendedores, rango1, rango2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listFacturas(req: Request, res: Response): Promise<void> {
        try {
            const { fechaFiltro = '', compFiltro = '', ck1 = '', noFiltro = '' } = { ...req.query, ...req.body };
            const result = await service.listFacturas(fechaFiltro, compFiltro, ck1, noFiltro);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listDias(req: Request, res: Response): Promise<void> {
        try {
            const { mes = '', anio = '', compFiltro = '', ck2 = '', noFiltro2 = '' } = { ...req.query, ...req.body };
            const result = await service.listDias(mes, anio, compFiltro, ck2, noFiltro2);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listCorre(req: Request, res: Response): Promise<void> {
        try {
            const { fac = '', compFiltro = '' } = { ...req.query, ...req.body };
            const result = await service.listCorre(fac, compFiltro);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listEnca(req: Request, res: Response): Promise<void> {
        try {
            const { fac = '', compFiltro = '' } = { ...req.query, ...req.body };
            const result = await service.listEnca(fac, compFiltro);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listEnca2(req: Request, res: Response): Promise<void> {
        try {
            const { fac = '', compFiltro = '' } = { ...req.query, ...req.body };
            const result = await service.listEnca2(fac, compFiltro);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listDeta(req: Request, res: Response): Promise<void> {
        try {
            const { fac = '', compFiltro = '' } = { ...req.query, ...req.body };
            const result = await service.listDeta(fac, compFiltro);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listDeta2(req: Request, res: Response): Promise<void> {
        try {
            const { fac = '', compFiltro = '' } = { ...req.query, ...req.body };
            const result = await service.listDeta2(fac, compFiltro);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async sqlpruebas(req: Request, res: Response): Promise<void> {
        try {
            const result = await service.sqlpruebas();
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listHistoricoAnual(req: Request, res: Response): Promise<void> {
        try {
            const { compFiltro = '', usuario = '' } = { ...req.query, ...req.body };
            const caseVal = (req.body.caseVal || req.query.caseVal || req.body.case || req.query.case || '') as string;
            const anios = Number(req.body.anios || req.query.anios || 5);
            const result = await service.listHistoricoAnual(compFiltro, usuario, caseVal, anios);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }

    async listHistoricoMensual(req: Request, res: Response): Promise<void> {
        try {
            const { compFiltro = '', usuario = '' } = { ...req.query, ...req.body };
            const caseVal = (req.body.caseVal || req.query.caseVal || req.body.case || req.query.case || '') as string;
            const anios = Number(req.body.anios || req.query.anios || 5);
            const result = await service.listHistoricoMensual(compFiltro, usuario, caseVal, anios);
            this.handleResponse(res, result);
        } catch (error) {
            this.handleError(res, error);
        }
    }
}

