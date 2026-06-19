import { Router } from 'express';
import { ZLO0064PController } from '../controllers/zlo0064P.controller';

const router = Router();
const controller = new ZLO0064PController();

// Obtener todos los proyectos
router.get('/get', (req, res) => {
    return controller.getAllProyectos(req, res);
});

// Crear un nuevo proyecto
router.post('/create', (req, res) => {
    return controller.createProyecto(req, res);
});

// Actualizar un proyecto
router.put('/update/:proyid', (req, res) => {
    return controller.updateProyecto(req, res);
});

// Cambiar estado de un proyecto
router.patch('/:proyid/estado', (req, res) => {
    return controller.changeEstadoProyecto(req, res);
});

// Cambiar estado de una tarea
router.patch('/:proyid/tareas/:tareid/estado', (req, res) => {
    return controller.changeEstadoTarea(req, res);
});

// Crear una nueva tarea
router.post('/create/tarea/:proyid', (req, res) => {
    return controller.createTarea(req, res);
});

// Actualizar una tarea
router.put('/update/tarea/:proyid/:tareid', (req, res) => {
    return controller.updateTarea(req, res);
});

// Eliminar un proyecto
router.delete('/:proyid', (req, res) => {
    return controller.deleteProyecto(req, res);
});

// Eliminar una tarea
router.delete('/:proyid/tareas/:tareid', (req, res) => {
    return controller.deleteTarea(req, res);
});

export default router;

