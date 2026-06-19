import { Router } from 'express';
import { ZLO0054PController } from '../controllers/zlo0054p.controller';

const router = Router();
const controller = new ZLO0054PController();

// GET /api/zlo0054p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0054p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0054p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0054p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0054p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
