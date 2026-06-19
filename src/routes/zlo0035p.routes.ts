import { Router } from 'express';
import { ZLO0035PController } from '../controllers/zlo0035p.controller';

const router = Router();
const controller = new ZLO0035PController();

// GET /api/zlo0035p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0035p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0035p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0035p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0035p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
