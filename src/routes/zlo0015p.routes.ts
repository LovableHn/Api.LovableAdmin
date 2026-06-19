import { Router } from 'express';
import { ZLO0015PController } from '../controllers/zlo0015p.controller';

const router = Router();
const controller = new ZLO0015PController();

// GET /api/zlo0015p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0015p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0015p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0015p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0015p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
