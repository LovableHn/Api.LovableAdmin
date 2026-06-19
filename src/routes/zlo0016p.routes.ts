import { Router } from 'express';
import { ZLO0016PController } from '../controllers/zlo0016p.controller';

const router = Router();
const controller = new ZLO0016PController();

// GET /api/zlo0016p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0016p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0016p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0016p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0016p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
