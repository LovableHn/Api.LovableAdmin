import { Router } from 'express';
import { ZLO0003PController } from '../controllers/zlo0003p.controller';

const router = Router();
const controller = new ZLO0003PController();

router.get('/list-comarc', (req, res) => controller.listComarc(req, res));
router.post('/list-comarc', (req, res) => controller.listComarc(req, res));
router.post('/list-marcas', (req, res) => controller.listMarcas(req, res));
router.post('/list-marcas-tiendas', (req, res) => controller.listMarcasTiendas(req, res));
router.post('/list-marcas-tiendas-2', (req, res) => controller.listMarcasTiendas2(req, res));
router.post('/list-marcas-all-tiendas', (req, res) => controller.listMarcasAllTiendas(req, res));

export default router;

