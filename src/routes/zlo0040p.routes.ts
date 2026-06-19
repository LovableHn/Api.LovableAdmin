import { Router } from 'express';
import { ZLO0040PController } from '../controllers/zlo0040p.controller';

const router = Router();
const controller = new ZLO0040PController();

// GET /api/zlo0040p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0040p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0040p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0040p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0040p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
