/**
 * Convierte un color hexadecimal a formato ARGB
 * @param hex Color en formato hexadecimal (con o sin #)
 * @returns Color en formato ARGB (FFRRGGBB)
 */
export function hexToArgb(hex: string): string {
    // Remover # si existe
    hex = hex.replace('#', '');
    
    // Si es un color de 3 dígitos, expandirlo a 6
    if (hex.length === 3) {
        hex = hex.split('').map(char => char + char).join('');
    }
    
    // Agregar FF al inicio para alpha (opaco)
    return 'FF' + hex.toUpperCase();
}