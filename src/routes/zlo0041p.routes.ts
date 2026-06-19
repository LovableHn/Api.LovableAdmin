import { Router } from 'express';
import { ZLO0041PController } from '../controllers/zlo0041p.controller';

const router = Router();
const controller = new ZLO0041PController();

// GET /api/zlo0041p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0041p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0041p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0041p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0041p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
