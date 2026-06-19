import { Router } from 'express';
import { ZLO0006PController } from '../controllers/zlo0006p.controller';

const router = Router();
const controller = new ZLO0006PController();

// GET /api/zlo0006p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0006p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0006p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0006p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0006p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
