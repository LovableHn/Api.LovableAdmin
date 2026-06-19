import { Router } from 'express';
import { ZLO0052PController } from '../controllers/zlo0052p.controller';

const router = Router();
const controller = new ZLO0052PController();

// GET /api/zlo0052p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0052p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0052p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0052p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0052p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
