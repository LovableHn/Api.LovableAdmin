import { Router } from 'express';
import { ZLO0011PController } from '../controllers/zlo0011p.controller';

const router = Router();
const controller = new ZLO0011PController();

// GET /api/zlo0011p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0011p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0011p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0011p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0011p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
