import axios, { AxiosInstance, AxiosError } from 'axios';
import { message } from 'antd';

const ADMIN_KEY_STORAGE = 'ADMIN_KEY';

// 获取管理员密钥
export const getAdminKey = (): string | null => {
  return localStorage.getItem(ADMIN_KEY_STORAGE);
};

// 设置管理员密钥
export const setAdminKey = (key: string): void => {
  localStorage.setItem(ADMIN_KEY_STORAGE, key);
};

// 清除管理员密钥
export const clearAdminKey = (): void => {
  localStorage.removeItem(ADMIN_KEY_STORAGE);
};

// 获取 API 基础地址
const getApiBaseUrl = (): string => {
  const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
  // 开发环境下打印配置信息，方便调试
  if (import.meta.env.DEV) {
    console.log('🌐 HTTP 服务配置:');
    console.log('  - API Base URL:', baseURL);
    console.log('  - 环境变量 VITE_API_BASE_URL:', import.meta.env.VITE_API_BASE_URL);
  }
  return baseURL;
};

// 创建 axios 实例
const http: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器：自动添加 x-admin-key
http.interceptors.request.use(
  (config) => {
    const adminKey = getAdminKey();
    if (adminKey && config.headers) {
      (config.headers as Record<string, string>)['x-admin-key'] = adminKey;
    }
    // 开发环境下打印请求信息，方便调试
    if (import.meta.env.DEV) {
      console.log('📤 请求:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
        fullURL: `${config.baseURL}${config.url}`,
        hasAdminKey: !!adminKey,
      });
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// 响应拦截器：统一错误处理
http.interceptors.response.use(
  (response) => {
    const { data } = response;
    // 如果后端返回的 code 不为 0，视为错误
    if (data.code !== undefined && data.code !== 0) {
      // 对于批量导入接口的404错误，不显示错误提示，让调用方处理
      if (response.config.url?.includes('/bulk') && response.status === 404) {
        const error = new Error(data.message || '请求失败');
        (error as any).response = response;
        return Promise.reject(error);
      }
      message.error(data.message || '请求失败');
      return Promise.reject(new Error(data.message || '请求失败'));
    }
    return response;
  },
  (error: AxiosError) => {
    if (error.response) {
      const { status, data, config } = error.response;
      
      // 对于批量导入接口的404错误，不显示错误提示，让调用方处理降级逻辑
      if (status === 404 && config?.url?.includes('/bulk')) {
        console.log('批量导入接口404，不显示错误提示，交由调用方处理');
        return Promise.reject(error);
      }
      
      if (status === 401) {
        // 401 自动跳转到登录页
        clearAdminKey();
        message.error('登录已过期，请重新登录');
        window.location.href = '/login';
        return Promise.reject(error);
      }
      
      if (status === 403) {
        message.error('没有权限访问');
        return Promise.reject(error);
      }
      
      if (status >= 500) {
        message.error('服务器错误，请稍后重试');
        return Promise.reject(error);
      }
      
      // 其他错误（包括非bulk接口的404）
      const errorMessage = (data as any)?.message || error.message || '请求失败';
      message.error(errorMessage);
    } else if (error.request) {
      message.error('网络错误，请检查网络连接');
    } else {
      message.error('请求配置错误');
    }
    
    return Promise.reject(error);
  }
);

export default http;

