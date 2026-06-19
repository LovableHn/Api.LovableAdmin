import { Router } from 'express';
import { LealtadController } from '../controllers/lealtad.controller';

const router = Router();

router.post('/formulario', (req, res) => {
    const controller = new LealtadController();
    return controller.formulario(req, res);
});

export default router;

