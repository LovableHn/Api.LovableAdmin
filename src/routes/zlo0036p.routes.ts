import { Router } from 'express';
import { ZLO0036PController } from '../controllers/zlo0036p.controller';

const router = Router();
const controller = new ZLO0036PController();

// GET /api/zlo0036p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0036p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0036p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0036p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0036p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
