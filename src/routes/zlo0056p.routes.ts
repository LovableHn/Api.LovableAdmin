import { Router } from 'express';
import { ZLO0056PController } from '../controllers/zlo0056p.controller';

const router = Router();
const controller = new ZLO0056PController();

// GET /api/zlo0056p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0056p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0056p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0056p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0056p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
