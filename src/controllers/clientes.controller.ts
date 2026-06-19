import { Request, Response } from 'express';
import { ClientesService } from '../services/Clientes/clientes.service';

const service = new ClientesService();

export class ClientesController {

    /**
     * GET /clientes
     * Retorna todos los clientes de la tabla de producción.
     */
    async getAllClientesProduccion(req: Request, res: Response): Promise<void> {
        try {
            const { pais, codcli } = req.query as { pais?: string, codcli?: string };
            const codcliNumber = codcli ? parseInt(codcli, 10) : undefined;
            const result = await service.getAllClientesProduccion(pais, codcliNumber);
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
                error: 'Error al obtener los clientes de producción.',
            });
        }
    }

    async getMaxCodcliId(req: Request, res: Response): Promise<void> {
        try {
            const result = await service.getMaxCodcli();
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
                error: 'Error al obtener el maximo CODCLI.',
            });
        }
    }

    /**
     * GET /clientes/comparar
     * Retorna las diferencias entre producción y respaldo (NOMCLI, EMAIL, TELNUM).
     */
    async compareClientesProduccionRespaldo(req: Request, res: Response): Promise<void> {
        try {
            const { codcli } = req.params as { codcli: string; sitweb: string };
            const result = await service.compareClientesProduccionRespaldo(codcli);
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
                pais: result.pais,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Error al comparar los clientes.',
            });
        }
    }

    /**
     * PUT /clientes/cambiar-respaldo
     * Body: { clienteProduccion: any, clienteRespaldo: any }
     * Busca el cliente en respaldo (ESTADO = 'E') y actualiza producción.
     */
    async recuperarRespaldo(req: Request, res: Response): Promise<void> {
        try {
            const { clienteProduccion, clienteRespaldo, crearNuevo } = req.body as { clienteProduccion: any; clienteRespaldo: any; crearNuevo: boolean };
            if (!clienteProduccion || !clienteRespaldo) {
                res.status(400).json({
                    success: false,
                    error: 'Se requieren los campos clienteProduccion y clienteRespaldo.',
                });
                return;
            }

            const result = await service.recuperarRespaldo(clienteProduccion, clienteRespaldo, crearNuevo);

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
                error: 'Error al actualizar el cliente en producción desde respaldo.',
            });
        }
    }

    /**
     * POST /clientes/crear-backup
     * Body: { codcli: number }
     * Busca los datos de un cliente en MARVIN/LO1145 por su codcli y los crea en LBPRDDAT/LO1145.
     */
    async crearClienteDatosBackup(req: Request, res: Response): Promise<void> {
        try {
            const { codcli } = req.body as { codcli: number };
            if (!codcli) {
                res.status(400).json({
                    success: false,
                    error: 'Se requiere el campo codcli.',
                });
                return;
            }

            const result = await service.crearClienteDatosBackup(codcli);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    error: result.error,
                });
                return;
            }

            res.status(200).json({
                success: true,
                message: result.message,
                data: result.data,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Error al intentar crear el cliente con datos de backup.',
            });
        }
    }

    /**
     * GET /clientes/agrupados
     * Retorna el conteo de clientes agrupados por codcli en la tabla de LBPRDDAT/LO1145.
     */
    async getClientesAgrupados(req: Request, res: Response): Promise<void> {
        try {
            const result = await service.getClientesAgrupados();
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
                error: 'Error al obtener los clientes agrupados.',
            });
        }
    }

    /**
     * GET /clientes/por-email/:codcli
     * Busca los clientes que comparten el correo o correos ligados a un codcli.
     */
    async getClientesRepetidos(req: Request, res: Response): Promise<void> {
        try {
            const { codcli } = req.params as { codcli: string };

            const result = await service.getClientesRepetidos(codcli);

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
                error: 'Error al obtener los clientes por email en el controlador.',
            });
        }
    }

    /**
     * DELETE /clientes/eliminar-direccion-vacia
     * Elimina registros de cliente que tengan la dirección vacía, pasando codcli y email.
     */
    async eliminarPorDireccionVacia(req: Request, res: Response): Promise<void> {
        try {
            const { codcli, email, rrn } = req.body as { codcli: number, email: string, rrn: number };

            if (!codcli || !email || !rrn) {
                res.status(400).json({
                    success: false,
                    error: 'Se requieren codcli, email y rrn.',
                });
                return;
            }

            const result = await service.eliminarPorDireccionVacia(codcli, email, rrn);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    error: result.error,
                });
                return;
            }

            res.status(200).json({
                success: true,
                message: result.message,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Error en el controlador al eliminar cliente por dirección vacía.',
            });
        }
    }

    /**
     * PUT /clientes/actualizar-codcli-email
     * Body: { codcli: number, email: string, nuevoCodcli: number }
     * Actualiza el CODCLI de los registros que coincidan con email y codcli en LBPRDDAT/LO1145.
     */
    async actualizarCodcliPorEmail(req: Request, res: Response): Promise<void> {
        try {
            const { codcli, email, nuevoCodcli } = req.body as { codcli: number; email: string; nuevoCodcli: number };

            if (!codcli || !email || !nuevoCodcli) {
                res.status(400).json({
                    success: false,
                    error: 'Se requieren los campos codcli, email y nuevoCodcli.',
                });
                return;
            }

            const result = await service.actualizarCodcliPorEmail(codcli, email, nuevoCodcli);

            if (!result.success) {
                res.status(500).json({
                    success: false,
                    error: result.error,
                });
                return;
            }

            res.status(200).json({
                success: true,
                message: result.message,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Error en el controlador al actualizar el CODCLI por email.',
            });
        }
    }
}
