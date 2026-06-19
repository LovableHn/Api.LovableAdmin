import { Router } from 'express';
import { ClientesController } from '../controllers/clientes.controller';

const router = Router();

// GET /api/clientes — todos los clientes de producción
router.get('/', (req, res) => {
    const controller = new ClientesController();
    return controller.getAllClientesProduccion(req, res);
});
router.get('/max-codcli', (req, res) => {
    const controller = new ClientesController();
    return controller.getMaxCodcliId(req, res);
});

router.put('/actualizar-codcli-email', (req, res) => {
    const controller = new ClientesController();
    return controller.actualizarCodcliPorEmail(req, res);
});

export default router;
