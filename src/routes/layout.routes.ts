import { Router } from 'express';
import { LayoutController } from '../controllers/layout.controller';

const router = Router();

router.get('/', (req, res) => {
    const controller = new LayoutController();
    return controller.getLayout(req, res);
});

export default router;

