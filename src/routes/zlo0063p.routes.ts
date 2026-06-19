import { Router } from 'express';
import { ZLO0063PController } from '../controllers/zlo0063p.controller';

const router = Router();
const controller = new ZLO0063PController();

// GET /api/zlo0063p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0063p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0063p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0063p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0063p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
