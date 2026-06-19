import { Router } from 'express';
import { ZLO0043PController } from '../controllers/zlo0043p.controller';

const router = Router();
const controller = new ZLO0043PController();

// GET /api/zlo0043p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0043p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0043p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0043p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0043p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
