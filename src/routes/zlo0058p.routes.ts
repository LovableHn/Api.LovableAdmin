import { Router } from 'express';
import { ZLO0058PController } from '../controllers/zlo0058p.controller';

const router = Router();
const controller = new ZLO0058PController();

// Ruta normal (POST u GET según requiera el frontend DataTables)
router.post('/list', (req, res) => {
    return controller.getProducts(req, res);
});

router.post('/filtered-products-query', (req, res) => {
    return controller.getFilteredProductsQuery(req, res);
});

export default router;
