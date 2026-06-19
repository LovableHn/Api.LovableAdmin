import type { Opcion, Submodulo, ModuloData, RawSubmodulo, RawLayoutRow } from '../../types/layout.types';


function parseOpciones(opcionesInput: unknown): Opcion[] {
  if (!opcionesInput) {
    return [];
  }

  try {
    const opcionesParsed = typeof opcionesInput === 'string'
      ? JSON.parse(opcionesInput)
      : opcionesInput;

    const opcionesArray = Array.isArray(opcionesParsed)
      ? opcionesParsed
      : [opcionesParsed];

    return opcionesArray.map((opcion: Opcion) => ({
      Codigo: opcion.Codigo,
      Descripcion: opcion.Descripcion || '',
    }));
  } catch (error) {
    console.error('Error al parsear Opciones:', error);
    return [];
  }
}

function parseSubmodulos(submodulosInput: unknown): Submodulo[] {
  if (!submodulosInput) {
    return [];
  }

  try {
    const submodulosParsed = typeof submodulosInput === 'string'
      ? JSON.parse(submodulosInput)
      : submodulosInput;

    const submodulosArray = Array.isArray(submodulosParsed)
      ? submodulosParsed
      : [submodulosParsed];

    return submodulosArray.map((submodulo: RawSubmodulo) => ({
      Descripcion: submodulo.Descripcion || '',
      Opciones: parseOpciones(submodulo.Opciones),
    }));
  } catch (error) {
    console.error('Error al parsear SUBMODULOS:', error);
    return [];
  }
}

export function parseLayoutData(rawData: RawLayoutRow[]): ModuloData[] {
  return rawData.map((row) => ({
    MODULO: row.MODULO,
    ABRMOD: row.ABRMOD || '',
    DESCRP: row.DESCRP || '',
    SUBMODULOS: parseSubmodulos(row.SUBMODULOS),
  }));
}

