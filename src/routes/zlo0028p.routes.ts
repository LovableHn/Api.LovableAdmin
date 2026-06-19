import { Router } from 'express';
import { ZLO0028PController } from '../controllers/zlo0028p.controller';

const router = Router();
const controller = new ZLO0028PController();

// GET /api/zlo0028p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0028p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0028p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0028p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0028p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
