import { connection } from '../../config/database';
import { dateToNumber } from '../../utilities/dateFormat';
import axios from 'axios';

export class LealtadService {
    async formulario(payload: any): Promise<any> {
        const response = await axios.post(
            'https://www.google.com/recaptcha/api/siteverify',
            null,
            {
                params: {
                secret: process.env.CAPTCHA_SECRET_KEY,
                response: payload.captcha
                }
            }
        );


        if (response.data.score < 0.5) {
            return {
                success: false,
                error: 'Captcha inválido.',
            };
        }
        const query = `INSERT INTO LBDESDAT/lo1945 (CODCIA, NOMCLI, IDENTI, FECNAC, CORREO, NUMTEL, USUPRO, FECPRO, HORPRO, ESTADO)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`

        const values = [
            payload.compania,
            payload.nombreCliente,
            payload.identidad,
            payload.fechaNacimiento,    
            payload.correo,
            payload.telefono,
            payload.usuarioProceso || "", 
            dateToNumber(new Date()),
            0,
            "R"
        ];

        if (!connection) {
            return {
                success: false,
                error: 'No se pudo establecer conexión con la base de datos.',
            };
        }

        try {
            console.log('Ejecutando consulta:', query);
            const result = await connection.query(query, values);
            return {
                success: true,
                message: 'Formulario guardado exitosamente',
                data: result
            };
        } catch (error) {
            console.error(error);
            return {
                success: false,
                error: error,
            };            
        }
    }
}