import * as XLSX from 'xlsx';
import type { Shipment, ValidationError } from '@/types';
import dayjs from 'dayjs';

// Excel 列名映射（按实际表格列顺序）
export const EXCEL_COLUMNS = {
  recipientName: '收件人',
  recipientPhone: '收件人电话',
  recipientAddress: '收件详细地址',
  productInfo: '商品信息',
  courierCompany: '快递公司',
  trackingNo: '运单号',
  senderName: '发货人',
  senderPhone: '发货人电话',
  shippedAt: '发货时间', // 可选字段，如果Excel中没有则使用当前时间
} as const;

// 解析 Excel 文件
export const parseExcelFile = (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
        resolve(jsonData);
      } catch (error) {
        reject(new Error('Excel 文件解析失败'));
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsArrayBuffer(file);
  });
};

// 验证 Excel 数据行
export const validateExcelRow = (row: any, rowIndex: number): ValidationError[] => {
  const errors: ValidationError[] = [];
  const rowNum = rowIndex + 2; // Excel 行号（从2开始，第1行是表头）

  // 必填字段检查
  const requiredFields = [
    { key: 'recipientName', name: '收件人' },
    { key: 'recipientPhone', name: '收件人电话' },
    { key: 'recipientAddress', name: '收件详细地址' },
    { key: 'productInfo', name: '商品信息' },
    { key: 'courierCompany', name: '快递公司' },
    { key: 'trackingNo', name: '运单号' },
    { key: 'senderName', name: '发货人' },
    { key: 'senderPhone', name: '发货人电话' },
    // shippedAt 发货时间可选，如果为空则使用当前时间
  ];

  requiredFields.forEach(({ key, name }) => {
    const value = row[EXCEL_COLUMNS[key as keyof typeof EXCEL_COLUMNS]] || row[key];
    if (!value || String(value).trim() === '') {
      errors.push({
        row: rowNum,
        field: name,
        reason: `${name}不能为空`,
      });
    }
  });

  // 手机号验证（11位数字，但允许包含其他字符如"-"）
  const phoneFields = [
    { key: 'recipientPhone', name: '收件人电话' },
    { key: 'senderPhone', name: '发货人电话' },
  ];

  phoneFields.forEach(({ key, name }) => {
    const value = row[EXCEL_COLUMNS[key as keyof typeof EXCEL_COLUMNS]] || row[key];
    if (value) {
      const phoneStr = String(value).trim();
      // 允许11位数字，也允许包含"-"等分隔符（如：18400747615-2407）
      // 至少包含11位连续数字即可
      if (!/\d{11}/.test(phoneStr)) {
        errors.push({
          row: rowNum,
          field: name,
          reason: `${name}格式不正确，应包含11位数字`,
        });
      }
    }
  });

  // 发货时间不再在Excel中，统一使用上传时间，无需验证

  return errors;
};

// 将 Excel 数据转换为 Shipment 对象
// uploadTime: 上传时间，作为发货时间
export const convertExcelRowToShipment = (
  row: any,
  uploadTime: string
): Omit<Shipment, 'id' | 'createdAt' | 'updatedAt'> => {
  // 支持两种格式：中文列名或英文列名
  const getValue = (key: keyof typeof EXCEL_COLUMNS) => {
    return row[EXCEL_COLUMNS[key]] || row[key] || '';
  };

  // 发货时间统一使用上传时间
  const shippedAt = uploadTime;

  return {
    recipientName: String(getValue('recipientName')).trim(),
    recipientPhone: String(getValue('recipientPhone')).trim(),
    recipientAddress: String(getValue('recipientAddress')).trim(),
    productInfo: String(getValue('productInfo')).trim(),
    senderName: String(getValue('senderName')).trim(),
    senderPhone: String(getValue('senderPhone')).trim(),
    courierCompany: String(getValue('courierCompany')).trim(),
    trackingNo: String(getValue('trackingNo')).trim(),
    shippedAt: shippedAt,
  };
};

// 生成 Excel 模板（按实际表格列顺序，不包含发货时间，发货时间使用上传时间）
export const generateExcelTemplate = (): void => {
  // 按照实际表格的列顺序：收件人、收件人电话、收件详细地址、商品信息、快递公司、运单号、发货人、发货人电话
  // 注意：发货时间不在模板中，导入时统一使用上传时间
  const headers = [
    EXCEL_COLUMNS.recipientName,
    EXCEL_COLUMNS.recipientPhone,
    EXCEL_COLUMNS.recipientAddress,
    EXCEL_COLUMNS.productInfo,
    EXCEL_COLUMNS.courierCompany,
    EXCEL_COLUMNS.trackingNo,
    EXCEL_COLUMNS.senderName,
    EXCEL_COLUMNS.senderPhone,
  ];
  const worksheet = XLSX.utils.aoa_to_sheet([headers]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '运单数据');
  
  // 下载文件
  const fileName = `运单导入模板_${dayjs().format('YYYYMMDD')}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};

// 导出运单数据到 Excel（按实际表格列顺序）
export const exportShipmentsToExcel = (shipments: Shipment[]): void => {
  // 按照实际表格的列顺序：收件人、收件人电话、收件详细地址、商品信息、快递公司、运单号、发货人、发货人电话、发货时间
  const headers = [
    EXCEL_COLUMNS.recipientName,
    EXCEL_COLUMNS.recipientPhone,
    EXCEL_COLUMNS.recipientAddress,
    EXCEL_COLUMNS.productInfo,
    EXCEL_COLUMNS.courierCompany,
    EXCEL_COLUMNS.trackingNo,
    EXCEL_COLUMNS.senderName,
    EXCEL_COLUMNS.senderPhone,
    EXCEL_COLUMNS.shippedAt,
  ];
  const data = shipments.map(shipment => [
    shipment.recipientName,
    shipment.recipientPhone,
    shipment.recipientAddress,
    shipment.productInfo,
    shipment.courierCompany,
    shipment.trackingNo,
    shipment.senderName,
    shipment.senderPhone,
    dayjs(shipment.shippedAt).format('YYYY-MM-DD HH:mm'),
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...data]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '运单数据');
  
  // 下载文件
  const fileName = `shipments_${dayjs().format('YYYYMMDD_HHmm')}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};

