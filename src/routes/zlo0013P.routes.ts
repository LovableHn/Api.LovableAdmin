import { Router } from 'express';
import { Zlo0013PController } from '../controllers/zlo0013P.controller';

const router = Router();
const controller = new Zlo0013PController();

router.post('/list', (req, res) => controller.getList(req, res));   
router.get('/resumen', (req, res) => controller.getResumen(req, res));
router.post('/detalles', (req, res) => controller.getDetalles(req, res));
router.post('/detalles-simple', (req, res) => controller.getDetallesSimple(req, res));

export default router;

