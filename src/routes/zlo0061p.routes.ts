import { Router } from 'express';
import { ZLO0061PController } from '../controllers/zlo0061p.controller';

const router = Router();
const controller = new ZLO0061PController();

// GET /api/zlo0061p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0061p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0061p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0061p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0061p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
