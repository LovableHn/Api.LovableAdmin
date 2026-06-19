
/**
 * Convierte unidades a docenas
 * @param campo - Valor en unidades
 * @returns Valor convertido a docenas
 */
export function unidadesADocenas(campo: number): number {
    const unidades = campo;
    const docenas = Math.floor(unidades / 12);
    const diferencia = ((docenas * 12 - unidades) * -1) / 100;
    const total = docenas + diferencia;
    return total === 0 ? 0 : total;
}

/**
 * Parsea un valor de docenas con decimales a unidades y luego a docenas con diferencia
 * @param campo - Valor en formato docenas.decimales
 * @returns Valor parseado y convertido
 */
export function parseDocenasConDecimales(campo: number): number {
    const valor1 = Math.floor(campo); 

    if (campo !== 0) {
        const valor2 = (campo - valor1) * 100;
        const unidades = (valor1 * 12) + valor2;
        const docenas = Math.floor(unidades / 12);
        const diferencia = ((docenas * 12 - unidades) * -1) 
        const total1 = docenas + diferencia;
        return total1 === 0 ? 0 : total1;
    } else {
        return 0;
    }
}

/**
 * Convierte valores BigInt a Number para permitir la serialización JSON
 * @param obj - Objeto, array o valor primitivo que puede contener BigInt
 * @returns Objeto con BigInt convertidos a Number
 */
export function serializeBigInt<T>(obj: T): T {
    if (obj === null || obj === undefined) {
        return obj;
    }

    // Si es un BigInt, convertirlo a Number
    if (typeof obj === 'bigint') {
        // Verificar si el BigInt puede ser convertido a Number sin perder precisión
        if (obj > Number.MAX_SAFE_INTEGER || obj < Number.MIN_SAFE_INTEGER) {
            // Si es muy grande, convertirlo a string
            return String(obj) as unknown as T;
        }
        return Number(obj) as unknown as T;
    }

    // Si es un array, procesar cada elemento
    if (Array.isArray(obj)) {
        return obj.map(item => serializeBigInt(item)) as unknown as T;
    }

    // Si es un objeto, procesar cada propiedad
    if (typeof obj === 'object') {
        const result: any = {};
        for (const key in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, key)) {
                result[key] = serializeBigInt(obj[key]);
            }
        }
        return result as T;
    }

    // Para otros tipos primitivos, devolver tal cual
    return obj;
}
