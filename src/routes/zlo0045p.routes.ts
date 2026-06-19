import { Router } from 'express';
import { ZLO0045PController } from '../controllers/zlo0045p.controller';

const router = Router();
const controller = new ZLO0045PController();

// GET /api/zlo0045p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0045p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0045p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0045p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0045p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
