import { Router } from 'express';
import { ExcelController } from '../controllers/excel.controller';

const router = Router();
const controller = new ExcelController();

router.post('/', (req, res) => controller.createExcel(req, res));
router.post('/por-lotes', (req, res) => controller.createExcelPorLotes(req, res));
router.post('/segundo-plano', (req, res) => controller.generarExcelEnSegundoPlano(req, res));
router.get('/verificar-archivo/:fileName', (req, res) => controller.verificarDisponibilidadArchivo(req, res));
export default router;

