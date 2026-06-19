import { Router } from 'express';
import { CompaniasController } from '../controllers/companias.controller';

const router = Router();

router.get('/', (req, res) => {
    const controller = new CompaniasController();
    return controller.getAllCompanias(req, res);
});
router.get('/agrupacion', (req, res) => {
    const controller = new CompaniasController();
    return controller.getCompaniasAgrupacion(req, res);
});
export default router;

