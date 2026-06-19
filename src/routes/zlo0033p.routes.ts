import { Router } from 'express';
import { ZLO0033PController } from '../controllers/zlo0033p.controller';

const router = Router();
const controller = new ZLO0033PController();

// GET /api/zlo0033p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0033p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0033p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0033p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0033p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
