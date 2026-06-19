import { Router } from 'express';
import { ZLO0018PController } from '../controllers/zlo0018p.controller';

const router = Router();
const controller = new ZLO0018PController();

// GET /api/zlo0018p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0018p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0018p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0018p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0018p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
