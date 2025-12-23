import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // 加载环境变量
  const env = loadEnv(mode, process.cwd(), '')
  const apiBaseUrl = env.VITE_API_BASE_URL || 'http://localhost:3001'
  
  console.log('🔧 Vite 配置加载:')
  console.log('  - 模式:', mode)
  console.log('  - API 地址:', apiBaseUrl)
  
  return {
    plugins: [react()],
    base: "/15ducheng-admin/", // 关键：静态资源 & 路由基础路径
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 3000,
      open: true,
      // 代理配置：如果遇到 CORS 跨域问题，可以启用代理
      // 启用后，前端请求 /api/* 会被代理到远程服务器
      proxy: {
        '/api': {
          target: apiBaseUrl,
          changeOrigin: true, // 改变请求头中的 origin
          // secure: false, // 如果是 https，可能需要设置为 false
          // rewrite: (path) => path, // 不重写路径，直接转发
        },
      },
    },
    // 定义环境变量，确保在客户端可以访问
    define: {
      'import.meta.env.VITE_API_BASE_URL': JSON.stringify(apiBaseUrl),
    },
  }
})

