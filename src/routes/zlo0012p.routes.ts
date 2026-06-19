import { Router } from 'express';
import { ZLO0012PController } from '../controllers/zlo0012p.controller';

const router = Router();
const controller = new ZLO0012PController();

// GET /api/zlo0012p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0012p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0012p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0012p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0012p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
