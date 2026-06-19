

import { Router } from 'express';
import { ClientesController } from '../controllers/clientes.controller';

const router = Router();
// GET /api/clientes/comparar — diferencias entre producción y respaldo
// parametros: codcli, sitweb
router.get('/comparar/:codcli', (req, res) => {
    const controller = new ClientesController();
    return controller.compareClientesProduccionRespaldo(req, res);
});

// post /api/clientes/recuperar-respaldo — actualiza producción desde respaldo
// Body: { clienteProduccion: any, clienteRespaldo: any }
router.post('/recuperar-respaldo', (req, res) => {
    const controller = new ClientesController();
    return controller.recuperarRespaldo(req, res);
});

router.post('/crear-backup', (req, res) => {
    const controller = new ClientesController();
    return controller.crearClienteDatosBackup(req, res);
});


router.get('/agrupados', (req, res) => {
    const controller = new ClientesController();
    return controller.getClientesAgrupados(req, res);
});

router.get('/repetidos/:codcli', (req, res) => {
    const controller = new ClientesController();
    return controller.getClientesRepetidos(req, res);
});

router.post('/eliminar-direccion-vacia', (req, res) => {
    const controller = new ClientesController();
    return controller.eliminarPorDireccionVacia(req, res);
});

export default router;
