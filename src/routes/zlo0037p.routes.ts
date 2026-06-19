import { Router } from 'express';
import { ZLO0037PController } from '../controllers/zlo0037p.controller';

const router = Router();
const controller = new ZLO0037PController();

// GET /api/zlo0037p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0037p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0037p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0037p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0037p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
