import { Router } from 'express';
import { ZLO0023PController } from '../controllers/zlo0023p.controller';

const router = Router();
const controller = new ZLO0023PController();

// GET /api/zlo0023p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0023p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0023p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0023p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0023p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
