import { Router } from 'express';
import { OrdenesController } from '../controllers/ordenes.controller';

const router = Router();
const controller = new OrdenesController();

router.get('/linea', (req, res) => {
    return controller.getLineaOrdenes(req, res);
});

router.get('/clientes', (req, res) => {
    return controller.getOrdenesClientes(req, res);
});

export default router;
