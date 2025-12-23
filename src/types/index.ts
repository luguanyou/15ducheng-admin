// 运单类型
export interface Shipment {
  id: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  productInfo: string;
  senderName: string;
  senderPhone: string;
  courierCompany: string;
  trackingNo: string;
  shippedAt: string;
  createdAt?: string;
  updatedAt?: string;
}

// 用户类型
export interface User {
  id: string;
  username: string;
  role: 'admin' | 'operator';
  status: 'active' | 'disabled';
  createdAt?: string;
}

// API 响应类型
export interface ApiResponse<T = any> {
  code: number;
  data: T;
  message?: string;
}

// 分页响应类型
export interface PaginationResponse<T> {
  list: T[];
  total: number;
}

// 分页请求参数
export interface PaginationParams {
  page: number;
  pageSize: number;
}

// 运单查询参数
export interface ShipmentQueryParams extends PaginationParams {
  keyword?: string;
  company?: string;
  dateFrom?: string;
  dateTo?: string;
}

// 用户查询参数
export interface UserQueryParams extends PaginationParams {
  keyword?: string;
}

// Excel 导入结果
export interface ImportResult {
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    reason: string;
  }>;
}

// Excel 验证错误
export interface ValidationError {
  row: number;
  field: string;
  reason: string;
}

