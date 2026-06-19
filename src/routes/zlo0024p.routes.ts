import { Router } from 'express';
import { ZLO0024PController } from '../controllers/zlo0024p.controller';

const router = Router();
const controller = new ZLO0024PController();

// GET /api/zlo0024p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0024p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0024p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0024p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0024p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
