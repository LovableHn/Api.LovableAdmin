import { Router } from 'express';
import { ZLO0022PController } from '../controllers/zlo0022p.controller';

const router = Router();
const controller = new ZLO0022PController();

// GET /api/zlo0022p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0022p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0022p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0022p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0022p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
