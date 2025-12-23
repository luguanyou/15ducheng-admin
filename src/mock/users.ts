import type { User, PaginationResponse } from '@/types';

// Mock 用户数据（如果后端接口暂时不可用，使用此数据）
const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    role: 'admin',
    status: 'active',
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    username: 'operator1',
    role: 'operator',
    status: 'active',
    createdAt: '2024-01-02T00:00:00Z',
  },
  {
    id: '3',
    username: 'operator2',
    role: 'operator',
    status: 'disabled',
    createdAt: '2024-01-03T00:00:00Z',
  },
];

// Mock 获取用户列表（模拟分页）
export const mockGetUsers = async (params: { page: number; pageSize: number; keyword?: string }): Promise<PaginationResponse<User>> => {
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 500));
  
  let filteredUsers = [...mockUsers];
  
  // 关键词过滤
  if (params.keyword) {
    const keyword = params.keyword.toLowerCase();
    filteredUsers = filteredUsers.filter(user => 
      user.username.toLowerCase().includes(keyword)
    );
  }
  
  // 分页
  const start = (params.page - 1) * params.pageSize;
  const end = start + params.pageSize;
  const list = filteredUsers.slice(start, end);
  
  return {
    list,
    total: filteredUsers.length,
  };
};

// Mock 创建用户
export const mockCreateUser = async (data: Omit<User, 'id' | 'createdAt'>): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const newUser: User = {
    id: String(mockUsers.length + 1),
    ...data,
    createdAt: new Date().toISOString(),
  };
  mockUsers.push(newUser);
  return newUser;
};

// Mock 更新用户
export const mockUpdateUser = async (id: string, data: Partial<User>): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const index = mockUsers.findIndex(u => u.id === id);
  if (index === -1) {
    throw new Error('用户不存在');
  }
  mockUsers[index] = { ...mockUsers[index], ...data };
  return mockUsers[index];
};

// Mock 更新用户状态
export const mockUpdateUserStatus = async (id: string, status: 'active' | 'disabled'): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const index = mockUsers.findIndex(u => u.id === id);
  if (index === -1) {
    throw new Error('用户不存在');
  }
  mockUsers[index].status = status;
  return mockUsers[index];
};

// Mock 删除用户
export const mockDeleteUser = async (id: string): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const index = mockUsers.findIndex(u => u.id === id);
  if (index === -1) {
    throw new Error('用户不存在');
  }
  mockUsers.splice(index, 1);
};

