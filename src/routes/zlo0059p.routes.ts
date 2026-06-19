import { Router } from 'express';
import { ZLO0059PController } from '../controllers/zlo0059p.controller';

const router = Router();
const controller = new ZLO0059PController();

// GET /api/zlo0059p/list
router.post('/list', (req, res) => controller.getList(req, res));

// GET /api/zlo0059p/:id
router.get('/:id', (req, res) => controller.getById(req, res));

// POST /api/zlo0059p/create
router.post('/create', (req, res) => controller.create(req, res));

// PUT /api/zlo0059p/update/:id
router.put('/update/:id', (req, res) => controller.update(req, res));

// DELETE /api/zlo0059p/delete/:id
router.delete('/delete/:id', (req, res) => controller.delete(req, res));

export default router;
