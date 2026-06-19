import { Prioridad } from "../prioridad.types";
import { Estado } from "../estados.types";
export type Tarea = {
    tareaId: string;
    proyectoId: string;
    nombreTarea: string;
    descripcion: string;
    prioridad: Prioridad;
    fechaInicio: string;
    fechaFinEstimada: string;
    fechaFin: string;
    porcentajeCompletado: number;
    usuarioGrabacion: string;
    fechaGrabacion: string;
    horaGrabacion: string;
    estado: Estado;
}