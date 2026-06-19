import { Request, Response } from 'express';
import { UsuariosService } from '../services/Usuarios/usuarios.service';
const service = new UsuariosService();
export class UsuariosController {
    async getUsuariosAdministradorCasos(req: Request, res: Response): Promise<void> {
        try {
            const result = await service.getUsuariosAdministradorCasos();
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
                error: error,
            });
        }
    }
}
