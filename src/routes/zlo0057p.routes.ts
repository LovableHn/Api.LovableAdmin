import { Router } from 'express';
import { ZLO0057PController } from '../controllers/zlo0057p.controller';

const router = Router();
const controller = new ZLO0057PController();

// GET /api/zlo0057p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0057p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0057p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0057p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0057p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
