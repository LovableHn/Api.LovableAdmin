import { Router } from 'express';
import { ZLO0021PController } from '../controllers/zlo0021p.controller';

const router = Router();
const controller = new ZLO0021PController();

// GET /api/zlo0021p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0021p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0021p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0021p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0021p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
