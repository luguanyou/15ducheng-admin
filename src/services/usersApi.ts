import http from './http';
import type { User, UserQueryParams, ApiResponse, PaginationResponse } from '@/types';

// 获取用户列表
export const getUsers = async (params: UserQueryParams): Promise<PaginationResponse<User>> => {
  const response = await http.get<ApiResponse<PaginationResponse<User>>>('/api/admin/users', { params });
  return response.data.data;
};

// 创建用户
export const createUser = async (data: Omit<User, 'id' | 'createdAt'>): Promise<User> => {
  const response = await http.post<ApiResponse<User>>('/api/admin/users', data);
  return response.data.data;
};

// 更新用户
export const updateUser = async (id: string, data: Partial<User>): Promise<User> => {
  const response = await http.put<ApiResponse<User>>(`/api/admin/users/${id}`, data);
  return response.data.data;
};

// 更新用户状态
export const updateUserStatus = async (id: string, status: 'active' | 'disabled'): Promise<User> => {
  const response = await http.patch<ApiResponse<User>>(`/api/admin/users/${id}/status`, { status });
  return response.data.data;
};

// 删除用户
export const deleteUser = async (id: string): Promise<void> => {
  await http.delete<ApiResponse<void>>(`/api/admin/users/${id}`);
};

