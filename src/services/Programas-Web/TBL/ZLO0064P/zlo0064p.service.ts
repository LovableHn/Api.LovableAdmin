import { connection } from '../../../../config/database';
import { Proyecto } from '../../../../types/ZLO0064P/proyecto.type';
import { Tarea } from '../../../../types/ZLO0064P/tarea.type';
import { Estado } from '../../../../types/estados.types';
import { convertirFecha } from '../../../../utilities/dateFormat';


export class ZLO0064PService {
    async getAllProyectos(): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const query = `
                SELECT 
                    P.PROYID,
                    TRIM(P.NOMBRE) AS NOMBRE,
                    TRIM(P.DESCRP) AS DESCRP,
                    TRIM(P.PRODAD) AS PRODAD,
                    P.FECINC,
                    P.FECFIE,
                    P.FECFIN,
                    TRIM(P.USUASI) AS USUASI,
                    TRIM(P.USUGRA) AS USUGRA,
                    P.FECGRA,
                    P.HORGRA,
                    TRIM(P.ESTADO) AS ESTADO
                FROM LBDESDAT/LO2523 P
                ORDER BY P.PROYID
            `;
            const proyectosRaw = await connection.query(query);
            const proyectos: Proyecto[] = proyectosRaw.map((proyecto: any) => ({
                proyectoId: proyecto.PROYID,
                nombre: proyecto.NOMBRE,
                descripcion: proyecto.DESCRP,
                prioridad: proyecto.PRODAD,
                fechaInicio: convertirFecha(proyecto.FECINC, true),
                fechaFinEstimada: convertirFecha(proyecto.FECFIE, true),
                fechaFin: convertirFecha(proyecto.FECFIN, true),
                usuarioAsignado: proyecto.USUASI,
                usuarioGrabacion: proyecto.USUGRA,
                fechaGrabacion: convertirFecha(proyecto.FECGRA, true),
                horaGrabacion: proyecto.HORGRA,
                estado: proyecto.ESTADO,
            }));
            // Obtener tareas para cada proyecto
            const proyectosConTareas = await Promise.all(
                proyectos.map(async (proyecto: Proyecto) => {
                    const tareasQuery = `
                        SELECT 
                            T.TAREID,
                            T.PROYID,
                            TRIM(T.TAREAN) AS TAREAN,
                            TRIM(T.DCRTAR) AS DCRTAR,
                            TRIM(T.PRODAD) AS PRODAD,
                            T.FECINC,
                            T.FECFIE,
                            T.FECFIN,
                            T.PRCNTJ,
                            TRIM(T.USUGRA) AS USUGRA,
                            T.FECGRA,
                            T.HORGRA,
                            TRIM(T.ESTADO) AS ESTADO
                        FROM LBDESDAT/LO2524 T
                        WHERE T.PROYID = '${proyecto.proyectoId}'
                        ORDER BY T.TAREID
                    `;
                    const tareasRaw = await connection!.query(tareasQuery);
                    const tareasData: Tarea[] = tareasRaw.map((tarea: any) => ({
                        tareaId: tarea.TAREID,
                        proyectoId: tarea.PROYID,
                        nombreTarea: tarea.TAREAN,
                        descripcion: tarea.DCRTAR,
                        prioridad: tarea.PRODAD,
                        fechaInicio: convertirFecha(tarea.FECINC, true),
                        fechaFinEstimada: convertirFecha(tarea.FECFIE, true),
                        fechaFin: convertirFecha(tarea.FECFIN, true),
                        porcentajeCompletado: tarea.PRCNTJ,
                        usuarioGrabacion: tarea.USUGRA,
                        fechaGrabacion: convertirFecha(tarea.FECGRA, true),
                        horaGrabacion: tarea.HORGRA,
                        estado: tarea.ESTADO,
                    }));
                    proyecto.tareas = tareasData;
                    return proyecto;
                })
            );

            return {
                success: true,
                data: proyectosConTareas,
            };
        } catch (error: any) {
            console.error('Error al obtener proyectos:', error);
            return {
                success: false,
                message: error.message,
                error: 'Error al obtener los proyectos.',
            };
        }
    }

    /**
     * Obtiene un proyecto por ID con sus tareas
     */
    async getProyectoById(proyid: string): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const query = `
                SELECT 
                    P.PROYID,
                    TRIM(P.NOMBRE) AS NOMBRE,
                    TRIM(P.DESCRP) AS DESCRP,
                    TRIM(P.PRODAD) AS PRODAD,
                    P.FECINC,
                    P.FECFIE,
                    P.FECFIN,
                    TRIM(P.USUASI) AS USUASI,
                    TRIM(P.USUGRA) AS USUGRA,
                    P.FECGRA,
                    P.HORGRA,
                    TRIM(P.ESTADO) AS ESTADO
                FROM LBDESDAT/LO2523 P
                WHERE P.PROYID = '${proyid}'
            `;

            const proyectoResult = await connection.query(query);
            const proyectos = Array.from(proyectoResult);

            if (proyectos.length === 0) {
                return {
                    success: false,
                    error: 'Proyecto no encontrado.',
                };
            }

            const proyecto = proyectos[0] as any;

            // Obtener tareas del proyecto
            const tareasQuery = `
                SELECT 
                    T.TAREID,
                    T.PROYID,
                    TRIM(T.TAREAN) AS TAREAN,
                    TRIM(T.DCRTAR) AS DCRTAR,
                    TRIM(T.PRODAD) AS PRODAD,
                    T.FECINC,
                    T.FECFIE,
                    T.FECFIN,
                    T.PRCNTJ,
                    TRIM(T.USUGRA) AS USUGRA,
                    T.FECGRA,
                    T.HORGRA,
                    TRIM(T.ESTADO) AS ESTADO
                FROM LBDESDAT/LO2524 T
                WHERE T.PROYID = '${proyid}'
                ORDER BY T.TAREID
            `;
            const tareasResult = await connection.query(tareasQuery);
            const tareas = Array.from(tareasResult);

            return {
                success: true,
                data: {
                    ...proyecto,
                    tareas,
                },
            };
        } catch (error) {
            console.error('Error al obtener proyecto:', error);
            return {
                success: false,
                error: 'Error al obtener el proyecto.',
            };
        }
    }

    /**
     * Crea un nuevo proyecto con sus tareas
     */
    async createProyecto(proyectoData: Proyecto, tareas: Partial<Tarea>[] = []): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const now = new Date();
            const fechaActual = now.toISOString().split('T')[0].replace(/-/g, '');
            const horaActual = now.toTimeString().split(' ')[0].replace(/:/g, '').substring(0, 6);
            // Validar campos requeridos
            if (!proyectoData.nombre) {
                return {
                    success: false,
                    error: 'proyectoId y nombre son campos requeridos.',
                };
            }

            // Verificar si el proyecto ya existe
            const lastProyectIdQuery = `SELECT PROYID FROM LBDESDAT/LO2523 ORDER BY PROYID DESC LIMIT 1`;
            const lastProyectId = await connection.query(lastProyectIdQuery);
            const lastProyectIdNumber = parseInt((lastProyectId[0] as any).PROYID);
            const newProyectId = lastProyectIdNumber + 1;

            // Insertar proyecto 
            const insertProyectoQuery = `
                INSERT INTO LBDESDAT/LO2523 (
                    PROYID, NOMBRE, DESCRP, PRODAD, FECINC, FECFIE, FECFIN,
                    USUASI, USUGRA, FECGRA, HORGRA, ESTADO
                ) VALUES (
                    '${newProyectId}',
                    '${(proyectoData.nombre || '').substring(0, 100)}',
                    '${(proyectoData.descripcion || '').substring(0, 500)}',
                    '${proyectoData.prioridad.toUpperCase() || 'MEDIA'}',
                    ${proyectoData.fechaInicio || 0},
                    ${proyectoData.fechaFinEstimada || ''},
                    ${proyectoData.fechaFin || 0},
                    '${proyectoData.usuarioAsignado || ''}',
                    '${proyectoData.usuarioGrabacion || ''}',
                    ${proyectoData.fechaGrabacion || 0},
                    ${proyectoData.horaGrabacion || 0},
                    '${proyectoData.estado.toUpperCase() || 'PENDIENTE'}'     
                )
            `;

            await connection.query(insertProyectoQuery);

            // Insertar tareas si existen
            if (tareas && tareas.length > 0) {
                for (const tarea of tareas) {
                    if (!tarea.tareaId) {
                        continue;
                    }

                    const insertTareaQuery = `
                        INSERT INTO LBDESDAT/LO2524 (
                            TAREID, PROYID, TAREAN, DCRTAR, PRODAD, FECINC, FECFIE,
                            FECFIN, PRCNTJ, USUGRA, FECGRA, HORGRA, ESTADO
                        ) VALUES (
                            '${tarea.tareaId}',
                            '${proyectoData.proyectoId}',
                            '${(tarea.nombreTarea || '').substring(0, 100)}',
                            '${(tarea.descripcion || '').substring(0, 500)}',
                            '${tarea.prioridad || 'MEDIA'}',
                            '${tarea.fechaInicio || fechaActual}',
                            '${tarea.fechaFinEstimada || ''}',
                            '${tarea.fechaFin || ''}',
                            ${tarea.porcentajeCompletado || 0},
                            '${tarea.usuarioGrabacion || ''}',
                            '${tarea.fechaGrabacion || fechaActual}',
                            '${tarea.horaGrabacion || horaActual}',
                            '${tarea.estado || 'PENDIENTE'}'
                        )
                    `;
                    await connection.query(insertTareaQuery);
                }
            }

            // Obtener el proyecto creado con sus tareas
            return await this.getProyectoById(newProyectId.toString());
        } catch (error) {
            console.error('Error al crear proyecto:', error);
            return {
                success: false,
                error: 'Error al crear el proyecto.',
            };
        }
    }

    /**
     * Actualiza un proyecto y sus tareas
     */
    async updateProyecto(proyid: string, proyectoData: Proyecto): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            // Verificar si el proyecto existe
            const checkQuery = `SELECT PROYID FROM LBDESDAT/LO2523 WHERE PROYID = '${proyid}'`;
            const existing = await connection.query(checkQuery);
            if (Array.from(existing).length === 0) {
                return {
                    success: false,
                    error: 'El proyecto no existe.',
                };
            }

            const now = new Date();
            const fechaActual = now.toISOString().split('T')[0].replace(/-/g, '');
            const horaActual = now.toTimeString().split(' ')[0].replace(/:/g, '').substring(0, 6);

            // Construir query de actualización
            const updateFields: string[] = [];
            if (proyectoData.nombre !== undefined) updateFields.push(`NOMBRE = '${(proyectoData.nombre || '').substring(0, 100)}'`);
            if (proyectoData.descripcion !== undefined) updateFields.push(`DESCRP = '${(proyectoData.descripcion || '').substring(0, 500)}'`);
            if (proyectoData.prioridad !== undefined) updateFields.push(`PRODAD = '${proyectoData.prioridad}'`);
            if (proyectoData.fechaInicio !== undefined) updateFields.push(`FECINC = ${proyectoData.fechaInicio}`);
            if (proyectoData.fechaFinEstimada !== undefined) updateFields.push(`FECFIE = ${proyectoData.fechaFinEstimada ?? 0}`);
            if (proyectoData.fechaFin !== undefined) updateFields.push(`FECFIN = 0`);

            if (proyectoData.usuarioAsignado !== undefined) updateFields.push(`USUASI = '${proyectoData.usuarioAsignado}'`);
            if (proyectoData.estado !== undefined) updateFields.push(`ESTADO = '${proyectoData.estado}'`);

            // Actualizar campos de auditoría
            updateFields.push(`USUGRA = '${proyectoData.usuarioGrabacion || ''}'`);
            updateFields.push(`FECGRA = ${fechaActual}`);
            updateFields.push(`HORGRA = 0`);

            if (updateFields.length > 0) {
                const updateQuery = `
                    UPDATE LBDESDAT/LO2523
                    SET ${updateFields.join(', ')}
                    WHERE PROYID = ${proyid}
                `;
                await connection.query(updateQuery);
            }

            // Obtener el proyecto actualizado
            return await this.getProyectoById(proyid);
        } catch (error) {
            console.error('Error al actualizar proyecto:', error);
            return {
                success: false,
                error: 'Error al actualizar el proyecto.',
            };
        }
    }

    /**
     * Cambia el estado de un proyecto
     */
    async changeEstadoProyecto(proyid: string, nuevoEstado: Estado, usuario: string = ''): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            // Validar estado
            const estadosValidos: Estado[] = ['Pendiente', 'En proceso', 'Bloqueada', 'Terminada'];
            if (!estadosValidos.includes(nuevoEstado)) {
                return {
                    success: false,
                    error: 'Estado inválido. Estados válidos: Pendiente, En proceso, Bloqueada, Terminada',
                };
            }

            const now = new Date();
            const fechaActual = now.toISOString().split('T')[0].replace(/-/g, '');
            const horaActual = now.toTimeString().split(' ')[0].replace(/:/g, '').substring(0, 6);

            const updateQuery = `
                UPDATE LBDESDAT/LO2523
                SET ESTADO = '${nuevoEstado}',
                    USUGRA = '${usuario}',
                    FECGRA = '${fechaActual}',
                    HORGRA = '${horaActual}'
                WHERE PROYID = '${proyid}'
            `;

            await connection.query(updateQuery);

            return await this.getProyectoById(proyid);
        } catch (error) {
            console.error('Error al cambiar estado del proyecto:', error);
            return {
                success: false,
                error: 'Error al cambiar el estado del proyecto.',
            };
        }
    }

    /**
     * Cambia el estado de una tarea
     */
    async changeEstadoTarea(proyid: string, tareid: string, nuevoEstado: Estado, usuario: string = ''): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            // Validar estado
            const estadosValidos: Estado[] = ['Pendiente', 'En proceso', 'Bloqueada', 'Terminada'];
            if (!estadosValidos.includes(nuevoEstado)) {
                return {
                    success: false,
                    error: 'Estado inválido. Estados válidos: PENDIENTE, EN_PROCESO, BLOQUEADA, TERMINADA',
                };
            }

            const now = new Date();
            const fechaActual = now.toISOString().split('T')[0].replace(/-/g, '');
            const horaActual = now.toTimeString().split(' ')[0].replace(/:/g, '').substring(0, 6);

            const updateQuery = `
                UPDATE LBDESDAT/LO2524
                SET ESTADO = '${nuevoEstado}',
                    USUGRA = '${usuario}',
                    FECGRA = '${fechaActual}',
                    HORGRA = '${horaActual}'
                WHERE PROYID = '${proyid}' AND TAREID = '${tareid}'
            `;

            await connection.query(updateQuery);

            return {
                success: true,
                message: 'Estado de la tarea actualizado correctamente.',
            };
        } catch (error) {
            console.error('Error al cambiar estado de la tarea:', error);
            return {
                success: false,
                error: 'Error al cambiar el estado de la tarea.',
            };
        }
    }

    /**
     * Elimina un proyecto y todas sus tareas
     */
    async deleteProyecto(proyid: string): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            // Verificar si el proyecto existe
            const checkQuery = `SELECT PROYID FROM LBDESDAT/LO2523 WHERE PROYID = '${proyid}'`;
            const existing = await connection.query(checkQuery);
            if (Array.from(existing).length === 0) {
                return {
                    success: false,
                    error: 'El proyecto no existe.',
                };
            }

            // Eliminar tareas primero (por integridad referencial)
            const deleteTareasQuery = `DELETE FROM LBDESDAT/LO2524 WHERE PROYID = '${proyid}'`;
            await connection.query(deleteTareasQuery);

            // Eliminar proyecto
            const deleteProyectoQuery = `DELETE FROM LBDESDAT/LO2523 WHERE PROYID = '${proyid}'`;
            await connection.query(deleteProyectoQuery);

            return {
                success: true,
                message: 'Proyecto eliminado correctamente.',
            };
        } catch (error) {
            console.error('Error al eliminar proyecto:', error);
            return {
                success: false,
                error: 'Error al eliminar el proyecto.',
            };
        }
    }

    /**
     * Elimina una tarea específica
     */
    async deleteTarea(proyid: string, tareid: string): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const deleteQuery = `DELETE FROM LBDESDAT/LO2524 WHERE PROYID = '${proyid}' AND TAREID = '${tareid}'`;
            await connection.query(deleteQuery);

            return {
                success: true,
                message: 'Tarea eliminada correctamente.',
            };
        } catch (error) {
            console.error('Error al eliminar tarea:', error);
            return {
                success: false,
                error: 'Error al eliminar la tarea.',
            };
        }
    }

    /**
     * Crea una nueva tarea en un proyecto existente
     */
    async createTarea(proyid: string, tareaData: Tarea): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            // Validar campos requeridos
            if (!tareaData.nombreTarea) {
                return {
                    success: false,
                    error: 'tareaId y nombreTarea son campos requeridos.',
                };
            }
            // Verificar que el proyecto existe
            const lastTareaIdQuery = `SELECT TAREID FROM LBDESDAT/LO2524 ORDER BY TAREID DESC LIMIT 1`;
            const lastTareaId = await connection.query(lastTareaIdQuery);
            if (Array.from(lastTareaId).length === 0) {
                return {
                    success: false,
                    error: 'El proyecto no existe.',
                };
            }
            const now = new Date();
            const fechaActual = now.toISOString().split('T')[0].replace(/-/g, '');
            const horaActual = now.toTimeString().split(' ')[0].replace(/:/g, '').substring(0, 6);
            // Insertar tarea
            const insertTareaQuery = `
                INSERT INTO LBDESDAT/LO2524 (
                    TAREID, PROYID, TAREAN, DCRTAR, PRODAD, FECINC, FECFIE,
                    FECFIN, PRCNTJ, USUGRA, FECGRA, HORGRA, ESTADO
                ) VALUES (
                    ${lastTareaId},
                    ${proyid},
                    '${(tareaData.nombreTarea || '').substring(0, 100)}',
                    '${(tareaData.descripcion || '').substring(0, 500)}',
                    '${tareaData.prioridad || 'MEDIA'}',
                    ${tareaData.fechaInicio || fechaActual},
                    ${tareaData.fechaFinEstimada || ''},
                    ${tareaData.fechaFin || ''},
                    ${tareaData.porcentajeCompletado || 0},
                    '${tareaData.usuarioGrabacion || ''}',
                    ${tareaData.fechaGrabacion || fechaActual},
                    ${tareaData.horaGrabacion || horaActual},
                    ${tareaData.estado ? 1 : 0}
                )
            `;
            console.log(insertTareaQuery)
            await connection.query(insertTareaQuery);

            // Obtener la tarea creada
            const getTareaQuery = `
                SELECT 
                    T.TAREID,
                    T.PROYID,
                    TRIM(T.TAREAN) AS TAREAN,
                    TRIM(T.DCRTAR) AS DCRTAR,
                    TRIM(T.PRODAD) AS PRODAD,
                    T.FECINC,
                    T.FECFIE,
                    T.FECFIN,
                    T.PRCNTJ,
                    TRIM(T.USUGRA) AS USUGRA,
                    T.FECGRA,
                    T.HORGRA,
                    TRIM(T.ESTADO) AS ESTADO
                FROM LBDESDAT/LO2524 T
                WHERE T.PROYID = ${proyid} AND T.TAREID = ${lastTareaId}
            `;
            const tareaCreada = await connection.query(getTareaQuery);

            return {
                success: true,
                data: Array.from(tareaCreada)[0],
            };
        } catch (error) {
            console.error('Error al crear tarea:', error);
            return {
                success: false,
                error: 'Error al crear la tarea.',
            };
        }
    }

    /**
     * Actualiza una tarea existente
     */
    async updateTarea(proyid: string, tareid: string, tareaData: Partial<Tarea>): Promise<any> {
        try {
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            // Verificar que la tarea existe
            const checkQuery = `SELECT TAREID FROM LBDESDAT/LO2524 WHERE PROYID = '${proyid}' AND TAREID = '${tareid}'`;
            const existing = await connection.query(checkQuery);
            if (Array.from(existing).length === 0) {
                return {
                    success: false,
                    error: 'La tarea no existe.',
                };
            }

            const now = new Date();
            const fechaActual = now.toISOString().split('T')[0].replace(/-/g, '');
            const horaActual = now.toTimeString().split(' ')[0].replace(/:/g, '').substring(0, 6);

            // Construir query de actualización dinámicamente
            const updates: string[] = [];

            if (tareaData.nombreTarea !== undefined) {
                updates.push(`TAREAN = '${(tareaData.nombreTarea || '').substring(0, 100)}'`);
            }
            if (tareaData.descripcion !== undefined) {
                updates.push(`DCRTAR = '${(tareaData.descripcion || '').substring(0, 500)}'`);
            }
            if (tareaData.prioridad !== undefined) {
                updates.push(`PRODAD = '${tareaData.prioridad}'`);
            }
            if (tareaData.fechaInicio !== undefined) {
                updates.push(`FECINC = '${tareaData.fechaInicio}'`);
            }
            if (tareaData.fechaFinEstimada !== undefined) {
                updates.push(`FECFIE = '${tareaData.fechaFinEstimada}'`);
            }
            if (tareaData.fechaFin !== undefined) {
                updates.push(`FECFIN = '${tareaData.fechaFin}'`);
            }
            if (tareaData.porcentajeCompletado !== undefined) {
                updates.push(`PRCNTJ = ${tareaData.porcentajeCompletado}`);
            }
            if (tareaData.estado !== undefined) {
                updates.push(`ESTADO = '${tareaData.estado}'`);
            }

            // Siempre actualizar usuario y fecha/hora de grabación
            updates.push(`USUGRA = '${tareaData.usuarioGrabacion || ''}'`);
            updates.push(`FECGRA = '${fechaActual}'`);
            updates.push(`HORGRA = '${horaActual}'`);

            if (updates.length === 0) {
                return {
                    success: false,
                    error: 'No hay campos para actualizar.',
                };
            }

            const updateQuery = `
                UPDATE LBDESDAT/LO2524
                SET ${updates.join(', ')}
                WHERE PROYID = '${proyid}' AND TAREID = '${tareid}'
            `;

            await connection.query(updateQuery);

            // Obtener la tarea actualizada
            const getTareaQuery = `
                SELECT 
                    T.TAREID,
                    T.PROYID,
                    TRIM(T.TAREAN) AS TAREAN,
                    TRIM(T.DCRTAR) AS DCRTAR,
                    TRIM(T.PRODAD) AS PRODAD,
                    T.FECINC,
                    T.FECFIE,
                    T.FECFIN,
                    T.PRCNTJ,
                    TRIM(T.USUGRA) AS USUGRA,
                    T.FECGRA,
                    T.HORGRA,
                    TRIM(T.ESTADO) AS ESTADO
                FROM LBDESDAT/LO2524 T
                WHERE T.PROYID = '${proyid}' AND T.TAREID = '${tareid}'
            `;
            const tareaActualizada = await connection.query(getTareaQuery);

            return {
                success: true,
                data: Array.from(tareaActualizada)[0],
            };
        } catch (error) {
            console.error('Error al actualizar tarea:', error);
            return {
                success: false,
                error: 'Error al actualizar la tarea.',
            };
        }
    }
}