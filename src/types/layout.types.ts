export type Opcion = {
  Codigo: string | number;
  Descripcion: string;
};

export type Submodulo = {
  Descripcion: string;
  Opciones: Opcion[];
};

export type ModuloData = {
  MODULO: string;
  ABRMOD: string;
  DESCRP: string;
  SUBMODULOS: Submodulo[];
};

export type LayoutResult = {
  success: boolean;
  data?: ModuloData[];
  error?: string;
  count?: number;
};

export type RawLayoutRow = {
  MODULO: string;
  DESCRP: string;
  ABRMOD: string;
  SUBMODULOS: string | unknown;
};

export type RawSubmodulo = {
  Descripcion: string;
  Opciones: string | Opcion[] | unknown;
};
