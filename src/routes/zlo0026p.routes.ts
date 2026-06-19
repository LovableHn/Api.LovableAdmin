import { Router } from 'express';
import { ZLO0026PController } from '../controllers/zlo0026p.controller';

const router = Router();
const controller = new ZLO0026PController();

// GET /api/zlo0026p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0026p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0026p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0026p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0026p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
