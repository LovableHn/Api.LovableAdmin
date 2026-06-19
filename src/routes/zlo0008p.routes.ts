import { Router } from 'express';
import { ZLO0008PController } from '../controllers/zlo0008p.controller';

const router = Router();
const controller = new ZLO0008PController();

// GET /api/zlo0008p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0008p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0008p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0008p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0008p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
