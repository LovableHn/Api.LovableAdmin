import { Router } from 'express';
import { ZLO0001PController } from '../controllers/zlo0001p.controller';

const router = Router();
const controller = new ZLO0001PController();

// Compañías e Identificación
router.post('/list-comarc', (req, res) => controller.listComarc(req, res));
router.post('/list-comarc-2', (req, res) => controller.listComarc2(req, res));
router.post('/find-comarc', (req, res) => controller.findComarc(req, res));
router.post('/find-comarc-2', (req, res) => controller.findComarc2(req, res));

// Ventas de Unidades
router.post('/list-unidades-1', (req, res) => controller.listUnidades1(req, res));
router.post('/list-unidades-2', (req, res) => controller.listUnidades2(req, res));
router.post('/list-unidades-3', (req, res) => controller.listUnidades3(req, res));

// Conteo de Transacciones
router.post('/list-transacciones-1', (req, res) => controller.listTransacciones1(req, res));
router.post('/list-transacciones-2', (req, res) => controller.listTransacciones2(req, res));

// Valores Monetarios
router.post('/list-valores-1', (req, res) => controller.listValores1(req, res));
router.post('/list-valores-1b', (req, res) => controller.listValores1B(req, res));
router.post('/list-valores-2', (req, res) => controller.listValores2(req, res));
router.post('/list-valores-3', (req, res) => controller.listValores3(req, res));

// Facturación
router.post('/list-facturas', (req, res) => controller.listFacturas(req, res));
router.post('/list-dias', (req, res) => controller.listDias(req, res));
router.post('/list-corre', (req, res) => controller.listCorre(req, res));
router.post('/list-enca', (req, res) => controller.listEnca(req, res));
router.post('/list-enca-2', (req, res) => controller.listEnca2(req, res));
router.post('/list-deta', (req, res) => controller.listDeta(req, res));
router.post('/list-deta-2', (req, res) => controller.listDeta2(req, res));

// Históricos e Investigaciones
router.get('/sql-pruebas', (req, res) => controller.sqlpruebas(req, res));
router.post('/list-historico-anual', (req, res) => controller.listHistoricoAnual(req, res));
router.post('/list-historico-mensual', (req, res) => controller.listHistoricoMensual(req, res));

export default router;

