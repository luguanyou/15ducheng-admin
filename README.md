# 15度城 - 后台管理系统

基于 React 19 + TypeScript + Ant Design 的后台管理系统。

## 技术栈

- **React 19** - UI 框架
- **TypeScript** - 类型系统
- **Ant Design 5** - UI 组件库
- **React Router 6** - 路由管理
- **Axios** - HTTP 请求
- **Vite** - 构建工具
- **XLSX** - Excel 导入/导出

## 功能特性

- ✅ 运单管理（增删改查）
- ✅ Excel 导入/导出（运单数据）
- ✅ 用户管理（增删改查、状态切换）
- ✅ 登录认证（基于 Admin Key）
- ✅ 路由守卫
- ✅ 响应式布局

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

复制 `.env.example` 文件为 `.env`：

```bash
# Windows PowerShell
Copy-Item .env.example .env

# Linux/Mac
cp .env.example .env
```

编辑 `.env` 文件，设置后端 API 地址：

```
VITE_API_BASE_URL=http://8.152.169.3
```

**注意**：如果 `.env` 文件不存在，请手动创建，或复制 `env.example.txt` 为 `.env`。

### 3. 启动开发服务器

```bash
pnpm run dev
```

项目将在 `http://localhost:3000` 启动。

## 项目结构

```
src/
├── components/          # 公共组件
│   └── Layout/          # 布局组件
├── pages/               # 页面组件
│   ├── Login/           # 登录页
│   ├── Shipments/       # 运单管理
│   │   └── components/  # 运单相关子组件
│   └── Users/           # 用户管理
│       └── components/  # 用户相关子组件
├── services/            # API 服务
│   ├── http.ts          # Axios 封装
│   ├── shipmentsApi.ts  # 运单 API
│   └── usersApi.ts      # 用户 API
├── types/               # TypeScript 类型定义
├── utils/               # 工具函数
│   └── excel.ts         # Excel 处理工具
├── mock/                # Mock 数据（可选）
├── router/              # 路由配置
└── main.tsx             # 入口文件
```

## 后端接口约定

### 认证方式

所有请求需要在请求头中携带管理员密钥：

```
x-admin-key: <管理员密钥>
```

### 运单接口

- `GET /api/admin/shipments` - 获取运单列表
- `POST /api/admin/shipments` - 创建运单
- `PUT /api/admin/shipments/:id` - 更新运单
- `DELETE /api/admin/shipments/:id` - 删除运单
- `POST /api/admin/shipments/bulk` - 批量导入（可选，如不存在会自动降级为单条导入）

### 用户接口

- `GET /api/admin/users` - 获取用户列表
- `POST /api/admin/users` - 创建用户
- `PUT /api/admin/users/:id` - 更新用户
- `PATCH /api/admin/users/:id/status` - 更新用户状态
- `DELETE /api/admin/users/:id` - 删除用户

### 响应格式

```typescript
{
  code: 0,  // 0 表示成功
  data: T,  // 数据
  message?: string  // 错误信息
}
```

## Excel 导入/导出

### 导入模板

Excel 文件应包含以下列（支持中文列名）：

- 收件人
- 收件人手机号
- 收件人地址
- 商品信息
- 发货人
- 发货人手机
- 快递公司
- 快递单号
- 发货时间（格式：YYYY-MM-DD 或 YYYY-MM-DD HH:mm）

### 使用步骤

1. **导入数据**：
   - 进入运单管理页面
   - 点击"上传数据"按钮
   - 选择 Excel 文件
   - 系统会自动校验数据并显示预览
   - 确认无误后点击"确认导入"

2. **导出数据**：
   - 在运单管理页面设置筛选条件（可选）
   - 点击"下载数据"按钮
   - 系统会导出当前筛选结果的所有数据

## 用户管理 Mock 数据

如果后端用户接口暂时不可用，可以在 `src/pages/Users/UsersPage.tsx` 中取消注释 mock 相关代码：

```typescript
// 取消注释这行
import { mockGetUsers, mockCreateUser, ... } from '@/mock/users';

// 在 loadData 中使用
const result = await mockGetUsers(params);
```

## 构建部署

```bash
# 构建生产版本
pnpm run build

# 预览构建结果
pnpm run preview
```

构建产物在 `dist` 目录。

## 注意事项

1. 确保后端 API 支持 CORS
2. 管理员密钥存储在 localStorage，退出登录会清除
3. Excel 导入支持批量接口降级，如果后端不支持 bulk 接口会自动使用单条导入
4. 所有日期时间使用 dayjs 处理，格式统一为 ISO 8601

## License

MIT

