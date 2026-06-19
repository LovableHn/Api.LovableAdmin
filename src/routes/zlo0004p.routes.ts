import { Router } from 'express';
import { ZLO0004PController } from '../controllers/zlo0004p.controller';

const router = Router();
const controller = new ZLO0004PController();

// GET /api/zlo0004p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0004p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0004p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0004p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0004p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
