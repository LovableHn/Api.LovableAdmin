import { Router } from 'express';
import { ZLO0014PController } from '../controllers/zlo0014p.controller';

const router = Router();
const controller = new ZLO0014PController();

// GET /api/zlo0014p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0014p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0014p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0014p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0014p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
