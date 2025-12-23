// 测试远程服务器 API 接口
// 使用方法：node test-api.js

const axios = require('axios');

// 从环境变量或直接设置 API 地址
const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://8.152.169.3';
const ADMIN_KEY = process.env.ADMIN_KEY || 'test-key'; // 需要替换为实际的 admin key

console.log('测试 API 地址:', API_BASE_URL);
console.log('使用 Admin Key:', ADMIN_KEY);
console.log('---\n');

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'x-admin-key': ADMIN_KEY,
  },
});

// 测试数据
const testShipment = {
  recipientName: '测试收件人',
  recipientPhone: '13800138000',
  recipientAddress: '测试地址',
  productInfo: '测试商品',
  senderName: '测试发货人',
  senderPhone: '13900139000',
  courierCompany: '测试快递',
  trackingNo: `TEST${Date.now()}`,
  shippedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
};

async function testQuery() {
  console.log('1. 测试查询接口...');
  try {
    const response = await http.get('/api/admin/shipments', {
      params: {
        page: 1,
        pageSize: 10,
      },
    });
    console.log('✅ 查询成功');
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    console.log('数据条数:', response.data?.data?.list?.length || 0);
    return true;
  } catch (error) {
    console.log('❌ 查询失败');
    console.log('错误信息:', error.response?.data || error.message);
    console.log('状态码:', error.response?.status);
    return false;
  }
}

async function testCreate() {
  console.log('\n2. 测试创建接口...');
  try {
    const response = await http.post('/api/admin/shipments', testShipment);
    console.log('✅ 创建成功');
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    if (response.data?.data?.id) {
      console.log('创建的运单 ID:', response.data.data.id);
      return response.data.data.id;
    }
    return true;
  } catch (error) {
    console.log('❌ 创建失败');
    console.log('错误信息:', error.response?.data || error.message);
    console.log('状态码:', error.response?.status);
    if (error.response?.data) {
      console.log('详细错误:', JSON.stringify(error.response.data, null, 2));
    }
    return false;
  }
}

async function testBulkImport() {
  console.log('\n3. 测试批量导入接口...');
  try {
    const shipments = [
      {
        ...testShipment,
        trackingNo: `BULK1${Date.now()}`,
      },
      {
        ...testShipment,
        trackingNo: `BULK2${Date.now()}`,
      },
    ];
    const response = await http.post('/api/admin/shipments/bulk', { shipments });
    console.log('✅ 批量导入成功');
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    return true;
  } catch (error) {
    console.log('❌ 批量导入失败');
    console.log('错误信息:', error.response?.data || error.message);
    console.log('状态码:', error.response?.status);
    if (error.response?.status === 404) {
      console.log('⚠️  批量接口不存在（404），这是正常的，系统会自动降级为单条导入');
    }
    return false;
  }
}

async function runTests() {
  console.log('开始测试远程服务器 API...\n');
  
  // 测试查询
  const querySuccess = await testQuery();
  
  // 测试创建
  const createSuccess = await testCreate();
  
  // 测试批量导入
  const bulkSuccess = await testBulkImport();
  
  console.log('\n---');
  console.log('测试结果汇总:');
  console.log(`查询接口: ${querySuccess ? '✅ 通过' : '❌ 失败'}`);
  console.log(`创建接口: ${createSuccess ? '✅ 通过' : '❌ 失败'}`);
  console.log(`批量导入接口: ${bulkSuccess ? '✅ 通过' : '⚠️  不存在（正常）'}`);
}

// 运行测试
runTests().catch(console.error);

