import { Router } from 'express';
import { ZLO0005PController } from '../controllers/zlo0005p.controller';

const router = Router();
const controller = new ZLO0005PController();

router.post('/list-his', (req, res) => controller.listHis(req, res));

export default router;

