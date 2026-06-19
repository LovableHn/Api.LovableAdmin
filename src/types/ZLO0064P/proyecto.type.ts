import { Prioridad } from "../prioridad.types";
import { Estado } from "../estados.types";
import { Tarea } from "./tarea.type";
export type Proyecto = {
    proyectoId: string;
    nombre: string;
    descripcion: string;
    prioridad: Prioridad;
    fechaInicio: string;
    fechaFinEstimada: string;
    fechaFin: string;
    usuarioAsignado: string;
    usuarioGrabacion: string;
    fechaGrabacion: string;
    horaGrabacion: string;
    estado: Estado;
    tareas?: Tarea[];
}
