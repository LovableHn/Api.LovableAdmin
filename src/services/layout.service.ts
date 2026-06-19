import { connection } from '../config/database';
import type { LayoutResult, RawLayoutRow } from '../types/layout.types';
import { parseLayoutData,  } from '../utilities/Layout/parseLayoutData';

export class LayoutService {
  async getLayout(): Promise<LayoutResult> {
  
  try {
    // ============================================
    // QUERY DE AS400 - Agregar aquí tu query SQL
    // ============================================
    const query: string = `SELECT 
  TRIM(A.MODULO) AS MODULO,
  TRIM(A.DESCRP) AS DESCRP,
  TRIM(A.ABRMOD) AS ABRMOD,
  JSON_ARRAYAGG(
    JSON_OBJECT(
      'Descripcion' : TRIM(B.DESCRP),
      'Opciones' : (
        SELECT JSON_ARRAYAGG(
                 JSON_OBJECT(
                   'Codigo' : C.CODIGO,
                   'Descripcion' : TRIM(C.DESCRP)
                 )
               )
        FROM LBPRDDAT/LO2317 C
        WHERE C.MODULO = A.MODULO
          AND C.OPCION = B.CODIGO
      )
    )
  ) AS SUBMODULOS
  FROM (
    SELECT 
      CODIGO AS MODULO,
      DESCRP,
      ABRMOD,
      ESTADO
    FROM LBPRDDAT/LO2315
    WHERE ESTADO = 1
  ) A
  INNER JOIN (
    SELECT 
      MODULO,
      CODIGO,
      DESCRP,
      ESTMOD
    FROM LBPRDDAT/LO2316
    WHERE ESTMOD = 1
  ) B
  ON A.MODULO = B.MODULO
  GROUP BY A.MODULO, A.DESCRP, A.ABRMOD
  ORDER BY A.MODULO
`;
    // Ejemplo: const query = 'SELECT * FROM LIBRARY.TABLE WHERE CONDITION = ?';
    // ============================================
    if (!query || query.trim() === "") {
      return {
        success: true,
        data: [],
        count: 0,
      };
    }

    if (!connection) {
      return {
        success: false,
        error: 'No se pudo establecer conexión con la base de datos.',
      };
    }

    const result = await connection.query(query);
    const rawData: RawLayoutRow[] = Array.from(result) as RawLayoutRow[];
    
    const parsedData = parseLayoutData(rawData);

    return {
      success: true,
      data: parsedData,
      count: parsedData.length,
    };
  } catch (error) {
    console.error(error)
    if (connection) {
      try {
        await connection.close();
      } catch (closeError) {
        console.error('Error al cerrar la conexión:', closeError);
      }
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido al ejecutar el query',
    };
  }
}
}