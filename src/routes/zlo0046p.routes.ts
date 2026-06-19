import { Router } from 'express';
import { ZLO0046PController } from '../controllers/zlo0046p.controller';

const router = Router();
const controller = new ZLO0046PController();

// GET /api/zlo0046p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0046p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0046p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0046p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0046p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
