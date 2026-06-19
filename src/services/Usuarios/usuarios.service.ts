import { connection } from '../../config/database';

export class UsuariosService {
    async getUsuariosAdministradorCasos(): Promise<any> {
        try {
            const query = 'SELECT CODCIA, USUARI, CODARE, CODSER, NIVUSR, FECGRA, HORGRA, USUGRA, ESTADO FROM LBPRDDAT/LO1487';
            if (!connection) {
                return {
                    success: false,
                    error: 'No se pudo establecer conexión con la base de datos.',
                };
            }

            const result = await connection.query(query);

            const usuarios = result.map((usuario: any) => ({
                codcia: usuario.CODCIA,
                usuario: usuario.USUARI.trim(),
                codigoArea: usuario.CODARE,
                codigoServicio: usuario.CODSER,
                nivelUsuario: usuario.NIVUSR,
                fechaGrabacion: usuario.FECGRA,
                horaGrabacion: usuario.HORGRA,
                usuarioGrabacion: usuario.USUGRA,
                estado: usuario.ESTADO,
            }));

            return {
                success: true,
                data: usuarios,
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