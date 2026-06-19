import { Router } from 'express';
import { ZLO0062PController } from '../controllers/zlo0062p.controller';

const router = Router();
const controller = new ZLO0062PController();

// GET /api/zlo0062p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0062p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0062p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0062p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0062p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
