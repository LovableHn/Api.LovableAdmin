import { Router } from 'express';
import { ZLO0060PController } from '../controllers/zlo0060p.controller';

const router = Router();
const controller = new ZLO0060PController();

router.get('/search', controller.searchShopify.bind(controller));

export default router;
