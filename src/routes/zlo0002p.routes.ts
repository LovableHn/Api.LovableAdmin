import { Router } from 'express';
import { ZLO0002PController } from '../controllers/zlo0002p.controller';

const router = Router();
const controller = new ZLO0002PController();

router.post('/list-pov', (req, res) => controller.listPOV(req, res));
router.post('/list-pais', (req, res) => controller.listPais(req, res));
router.post('/list-fabrica', (req, res) => controller.listFabrica(req, res));

router.post('/list-pov-2', (req, res) => controller.listPOV2(req, res));
router.post('/list-pais-2', (req, res) => controller.listPais2(req, res));
router.post('/list-fabrica-2', (req, res) => controller.listFabrica2(req, res));

export default router;

