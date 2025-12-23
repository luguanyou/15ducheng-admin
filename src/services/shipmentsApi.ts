import http from './http';
import type { Shipment, ShipmentQueryParams, ApiResponse, PaginationResponse, ImportResult } from '@/types';

// 获取运单列表
export const getShipments = async (params: ShipmentQueryParams): Promise<PaginationResponse<Shipment>> => {
  const response = await http.get<ApiResponse<PaginationResponse<Shipment>>>('/api/admin/shipments', { params });
  return response.data.data;
};

// 创建运单
export const createShipment = async (data: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Shipment> => {
  const response = await http.post<ApiResponse<Shipment>>('/api/admin/shipments', data);
  return response.data.data;
};

// 更新运单
export const updateShipment = async (id: string, data: Partial<Shipment>): Promise<Shipment> => {
  const response = await http.put<ApiResponse<Shipment>>(`/api/admin/shipments/${id}`, data);
  return response.data.data;
};

// 删除运单
export const deleteShipment = async (id: string): Promise<void> => {
  await http.delete<ApiResponse<void>>(`/api/admin/shipments/${id}`);
};

// 批量导入运单（优先使用）
export const bulkImportShipments = async (shipments: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<ImportResult> => {
  try {
    console.log('调用批量导入接口，数据量:', shipments.length);
    const response = await http.post<ApiResponse<ImportResult>>('/api/admin/shipments/bulk', { shipments });
    console.log('批量导入接口响应:', response.data);
    return response.data.data;
  } catch (error: any) {
    console.log('批量导入接口错误:', error);
    console.log('错误状态码:', error.response?.status);
    
    // 如果 bulk 接口不存在（404），抛出特殊错误以便降级处理
    if (error.response?.status === 404) {
      console.log('批量接口返回404，将降级到单条导入');
      const notFoundError = new Error('BULK_NOT_FOUND');
      (notFoundError as any).isBulkNotFound = true;
      (notFoundError as any).response = error.response; // 保留原始响应
      throw notFoundError;
    }
    
    // 如果是其他错误，也保留原始错误信息
    console.error('批量导入接口非404错误:', error);
    throw error;
  }
};

