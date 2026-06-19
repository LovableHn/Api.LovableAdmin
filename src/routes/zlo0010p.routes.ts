import { Router } from 'express';
import { ZLO0010PController } from '../controllers/zlo0010p.controller';

const router = Router();
const controller = new ZLO0010PController();

router.post('/list', (req, res) => controller.list(req, res));
router.post('/list-historico', (req, res) => controller.listHistorico(req, res));
router.post('/export', (req, res) => controller.export(req, res));
router.get('/export', (req, res) => controller.export(req, res));

export default router;

