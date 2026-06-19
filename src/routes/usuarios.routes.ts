import { Router } from 'express';
import { UsuariosController } from '../controllers/usuarios.controller';

const router = Router();

router.get('/administrador-casos', (req, res) => {
    const controller = new UsuariosController();
    return controller.getUsuariosAdministradorCasos(req, res);
});


export default router;

