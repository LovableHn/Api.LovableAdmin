import { Router } from 'express';
import { ZLO0042PController } from '../controllers/zlo0042p.controller';

const router = Router();
const controller = new ZLO0042PController();

// GET /api/zlo0042p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0042p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0042p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0042p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0042p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
