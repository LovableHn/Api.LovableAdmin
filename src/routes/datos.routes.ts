import { Router } from 'express';
import { DatosController } from '../controllers/datos.controller';

const router = Router();

router.post('/lotes', (req, res) => {
    const controller = new DatosController();
    return controller.obtenerLoteAS400(req, res);
});

router.get('/factor', (req, res) => {
    const controller = new DatosController();
    return controller.getFactor(req, res);
});
  
export default router;

