import { Router } from 'express';
import { ZLO0044PController } from '../controllers/zlo0044p.controller';

const router = Router();
const controller = new ZLO0044PController();

// GET /api/zlo0044p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0044p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0044p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0044p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0044p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
