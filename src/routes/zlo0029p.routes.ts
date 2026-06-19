import { Router } from 'express';
import { ZLO0029PController } from '../controllers/zlo0029p.controller';

const router = Router();
const controller = new ZLO0029PController();

// GET /api/zlo0029p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0029p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0029p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0029p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0029p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
