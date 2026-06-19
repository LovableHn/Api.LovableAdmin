import { Router } from 'express';
import { ZLO0050PController } from '../controllers/zlo0050p.controller';

const router = Router();
const controller = new ZLO0050PController();

// GET /api/zlo0050p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0050p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0050p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0050p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0050p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
