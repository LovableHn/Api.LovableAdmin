export interface ProductListRequest {
  draw?: number | string;
  start?: number | string;
  length?: number | string;
  columns?: any[];
  order?: any[];
  viewType: number | string;
  enLinea?: string | null;
  esExistente?: string | null;
}
