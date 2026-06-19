import { Router } from 'express';
import { ZLO0048PController } from '../controllers/zlo0048p.controller';

const router = Router();
const controller = new ZLO0048PController();

// GET /api/zlo0048p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0048p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0048p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0048p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0048p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
