import { Router } from 'express';
import { ZLO0031PController } from '../controllers/zlo0031p.controller';

const router = Router();
const controller = new ZLO0031PController();

// GET /api/zlo0031p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0031p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0031p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0031p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0031p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
