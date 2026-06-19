import { Router } from 'express';
import { ZLO0030PController } from '../controllers/zlo0030p.controller';

const router = Router();
const controller = new ZLO0030PController();

// GET /api/zlo0030p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0030p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0030p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0030p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0030p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
