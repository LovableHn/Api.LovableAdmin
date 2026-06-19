import { Router } from 'express';
import { MaterialesController } from '../controllers/materiales.controller';

const router = Router();
const controller = new MaterialesController();

router.get('/reporte-ubicacion/:usuario/:programa', (req, res) => {
    return controller.reporteUbicacionMaterialesPorLocalidad(req, res);
});

router.get('/excel-ubicacion/:usuario/:programa', (req, res) => {
    return controller.excelUbicacionMaterialesPorLocalidad(req, res);
});


export default router;

