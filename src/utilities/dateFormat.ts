/**
 * Convierte una fecha numérica en formato DDMMYYYY a formato legible DD/MM/YYYY
 * Maneja fechas de 7 dígitos agregando un 0 al inicio si es necesario
 * @param fechaNum - Fecha en formato numérico (ejemplo: 30102025 20251218 o 6102025)
 * @returns Fecha formateada (ejemplo: "30/10/2025" o "06/10/2025") o el valor original si no es válido
 */
export function     convertirFecha(fechaNum: any, anioMesDia: boolean = false): string {
    if (!fechaNum) return '';
    
    let fechaStr = String(fechaNum).trim();
    
    // Si tiene 7 dígitos, agregar un 0 al inicio
    if (fechaStr.length === 7 && /^\d+$/.test(fechaStr)) {
        fechaStr = '0' + fechaStr;
    }
    
    // Verificar que tenga 8 dígitos
    if (fechaStr.length !== 8 || !/^\d+$/.test(fechaStr)) {
        return String(fechaNum); // Retornar el valor original si no es válido
    }
    let dia = '';
    let mes = '';
    let año = '';
    if (anioMesDia) {   
        año = fechaStr.substring(0, 4);
        mes = fechaStr.substring(4, 6);
        dia = fechaStr.substring(6, 8);
    }
    else{
        dia = fechaStr.substring(0, 2);
        mes = fechaStr.substring(2, 4);
        año = fechaStr.substring(4, 8);
    }
    // Validar que la fecha sea válida
    const diaNum = parseInt(dia, 10);
    const mesNum = parseInt(mes, 10);
    const añoNum = parseInt(año, 10);
    
    if (diaNum < 1 || diaNum > 31 || mesNum < 1 || mesNum > 12 || añoNum < 1900 || añoNum > 2100) {
        return String(fechaNum); // Retornar el valor original si no es válido
    }
    
    return `${dia}/${mes}/${año}`;
}

export function dateToNumber(date: Date | null | undefined): number {
  if (!date) {
    return 0;
  }
  
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  
  return Number(`${year}${month}${day}`);
}
