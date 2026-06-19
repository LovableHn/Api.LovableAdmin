import { Router } from 'express';
import { ZLO0053PController } from '../controllers/zlo0053p.controller';

const router = Router();
const controller = new ZLO0053PController();

// GET /api/zlo0053p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0053p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0053p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0053p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0053p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
