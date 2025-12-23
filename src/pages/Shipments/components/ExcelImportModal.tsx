import { useState, useRef } from 'react';
import {
  Modal,
  Upload,
  Button,
  Table,
  Alert,
  Space,
  message,
  Typography,
  Divider,
} from 'antd';
import { UploadOutlined, DownloadOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd/es';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import {
  parseExcelFile,
  validateExcelRow,
  convertExcelRowToShipment,
  generateExcelTemplate,
  EXCEL_COLUMNS,
} from '@/utils/excel';
import type { ValidationError, ImportResult } from '@/types';
import { bulkImportShipments, createShipment } from '@/services/shipmentsApi';

const { Text } = Typography;

interface ExcelImportModalProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

interface PreviewRow {
  key: number;
  row: number;
  data: any;
  errors: ValidationError[];
}

const ExcelImportModal = ({ open, onCancel, onSuccess }: ExcelImportModalProps) => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewData, setPreviewData] = useState<PreviewRow[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const parsedDataRef = useRef<any[]>([]);

  // 预览表格列
  const previewColumns: ColumnsType<PreviewRow> = [
    {
      title: '行号',
      dataIndex: 'row',
      key: 'row',
      width: 80,
    },
    ...Object.values(EXCEL_COLUMNS).map((col) => ({
      title: col,
      dataIndex: ['data', col],
      key: col,
      width: 120,
      ellipsis: true,
    })),
    {
      title: '校验结果',
      key: 'errors',
      width: 200,
      render: (_: any, record: PreviewRow) => {
        if (record.errors.length === 0) {
          return <Text type="success">✓ 通过</Text>;
        }
        return (
          <div>
            {record.errors.map((err, idx) => (
              <div key={idx}>
                <Text type="danger">{err.reason}</Text>
              </div>
            ))}
          </div>
        );
      },
    },
  ];

  // 处理文件上传
  const handleFileChange = async (file: File) => {
    try {
      setFileList([{ uid: '-1', name: file.name, status: 'done' }]);
      const data = await parseExcelFile(file);
      parsedDataRef.current = data;

      // 验证数据
      const errors: ValidationError[] = [];
      const preview: PreviewRow[] = data.slice(0, 20).map((row: any, index: number) => {
        const rowErrors = validateExcelRow(row, index);
        errors.push(...rowErrors);
        return {
          key: index,
          row: index + 2, // Excel 行号
          data: row,
          errors: rowErrors,
        };
      });

      // 验证所有数据（不只是前20行）
      data.slice(20).forEach((row: any, index: number) => {
        const rowErrors = validateExcelRow(row, index + 20);
        errors.push(...rowErrors);
      });

      setPreviewData(preview);
      setValidationErrors(errors);
      setImportResult(null);

      if (errors.length > 0) {
        message.warning(`发现 ${errors.length} 个校验错误，请修正后重新上传`);
      } else {
        message.success('数据校验通过，可以导入');
      }
    } catch (error: any) {
      message.error(error.message || '文件解析失败');
      setFileList([]);
    }
    return false; // 阻止自动上传
  };

  // 下载模板
  const handleDownloadTemplate = () => {
    generateExcelTemplate();
    message.success('模板下载成功');
  };

  // 执行导入
  const handleImport = async () => {
    if (parsedDataRef.current.length === 0) {
      message.error('请先上传 Excel 文件');
      return;
    }

    if (validationErrors.length > 0) {
      message.error('存在校验错误，请修正后重新上传');
      return;
    }

    setImporting(true);
    setImportResult(null);

    try {
      // 记录上传时间（导入时的时间），作为发货时间
      // 后端要求格式：YYYY-MM-DD HH:mm:ss（空格分隔，不是 T）
      const uploadTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
      console.log('上传时间（作为发货时间）:', uploadTime);

      // 转换数据，传入上传时间作为发货时间
      const shipments = parsedDataRef.current.map((row) =>
        convertExcelRowToShipment(row, uploadTime)
      );
      console.log('准备导入的数据:', shipments.length, '条');
      console.log('第一条数据示例:', shipments[0]);

      let result: ImportResult = {
        success: 0,
        failed: 0,
        errors: [],
      };

      try {
        // 优先使用 bulk 接口
        console.log('尝试使用批量导入接口...');
        result = await bulkImportShipments(shipments);
        console.log('批量导入成功:', result);
      } catch (error: any) {
        console.log('批量导入失败，错误信息:', error);
        console.log('错误详情:', {
          message: error.message,
          response: error.response,
          status: error.response?.status,
          isBulkNotFound: error.isBulkNotFound,
        });

        // 如果 bulk 接口不存在（404），降级为循环调用
        if (
          error.isBulkNotFound ||
          error.message === 'BULK_NOT_FOUND' ||
          error.response?.status === 404
        ) {
          message.info('批量接口不可用，使用单条导入模式');
          console.log('降级到单条导入模式，共', shipments.length, '条数据');
          
          // 并发控制：每次处理 3 条
          const batchSize = 3;
          const batches: typeof shipments[] = [];
          for (let i = 0; i < shipments.length; i += batchSize) {
            batches.push(shipments.slice(i, i + batchSize));
          }

          console.log('分', batches.length, '批处理，每批', batchSize, '条');

          for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
            const batch = batches[batchIndex];
            console.log(`处理第 ${batchIndex + 1}/${batches.length} 批...`);
            
            const promises = batch.map(async (shipment, index) => {
              const rowNum = batchIndex * batchSize + index + 2;
              try {
                await createShipment(shipment);
                result.success++;
                console.log(`第 ${rowNum} 行导入成功`);
              } catch (err: any) {
                result.failed++;
                const errorMsg = err.response?.data?.message || err.message || '导入失败';
                console.error(`第 ${rowNum} 行导入失败:`, errorMsg, err);
                result.errors.push({
                  row: rowNum,
                  reason: errorMsg,
                });
              }
            });
            await Promise.all(promises);
          }

          console.log('单条导入完成:', result);
        } else {
          // 其他错误，直接抛出
          console.error('导入失败，非404错误:', error);
          throw error;
        }
      }

      setImportResult(result);

      // 统一显示导入结果提示
      if (result.failed === 0) {
        // 全部成功
        message.success(`✅ 成功导入 ${result.success} 条数据`);
        // 延迟关闭弹窗并刷新列表
        setTimeout(() => {
          handleCancel();
          onSuccess();
        }, 2000);
      } else if (result.success > 0) {
        // 部分成功
        message.warning(`⚠️ 导入完成：成功 ${result.success} 条，失败 ${result.failed} 条，请查看下方失败明细`);
        // 不自动关闭，让用户查看失败明细
      } else {
        // 全部失败
        message.error(`❌ 导入失败：共 ${result.failed} 条数据全部导入失败，请查看下方失败明细`);
        // 不自动关闭，让用户查看失败明细
      }
    } catch (error: any) {
      console.error('导入过程发生错误:', error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        '导入失败，请检查网络连接或联系管理员';
      
      // 显示详细的错误提示
      if (error.response?.data?.message) {
        message.error(`❌ 导入失败：${errorMessage}`);
      } else if (error.message) {
        message.error(`❌ 导入失败：${errorMessage}`);
      } else {
        message.error('❌ 导入失败：请检查网络连接或联系管理员');
      }
      
      console.error('错误堆栈:', error.stack);
      
      // 设置错误结果，让用户看到错误信息
      setImportResult({
        success: 0,
        failed: parsedDataRef.current.length || 0,
        errors: [{
          row: 0,
          reason: errorMessage,
        }],
      });
    } finally {
      setImporting(false);
    }
  };

  const handleCancel = () => {
    setFileList([]);
    setPreviewData([]);
    setValidationErrors([]);
    setImportResult(null);
    parsedDataRef.current = [];
    onCancel();
  };

  return (
    <Modal
      title="Excel 导入运单"
      open={open}
      onCancel={handleCancel}
      width={1200}
      footer={[
        <Button key="template" icon={<DownloadOutlined />} onClick={handleDownloadTemplate}>
          下载模板
        </Button>,
        <Button key="cancel" onClick={handleCancel}>
          取消
        </Button>,
        <Button
          key="import"
          type="primary"
          loading={importing}
          disabled={parsedDataRef.current.length === 0 || validationErrors.length > 0}
          onClick={handleImport}
        >
          确认导入
        </Button>,
      ]}
      destroyOnClose
    >
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <div>
          <Upload
            beforeUpload={handleFileChange}
            fileList={fileList}
            accept=".xlsx,.xls"
            maxCount={1}
          >
            <Button icon={<UploadOutlined />}>选择 Excel 文件</Button>
          </Upload>
          <Button
            type="link"
            icon={<DownloadOutlined />}
            onClick={handleDownloadTemplate}
            style={{ marginLeft: 8 }}
          >
            下载模板
          </Button>
        </div>

        {validationErrors.length > 0 && (
          <Alert
            message={`发现 ${validationErrors.length} 个校验错误`}
            type="warning"
            showIcon
            closable
          />
        )}

        {previewData.length > 0 && (
          <>
            <Divider orientation="left">数据预览（前 20 行）</Divider>
            <Table
              columns={previewColumns}
              dataSource={previewData}
              pagination={false}
              scroll={{ x: 1200, y: 400 }}
              size="small"
            />
          </>
        )}

        {importResult && (
          <>
            <Divider orientation="left">导入结果</Divider>
            <Alert
              message={`导入完成：成功 ${importResult.success} 条，失败 ${importResult.failed} 条`}
              type={importResult.failed === 0 ? 'success' : 'warning'}
              showIcon
            />
            {importResult.errors.length > 0 && (
              <div>
                <Text strong>失败明细（前 20 条）：</Text>
                <Table
                  columns={[
                    { title: '行号', dataIndex: 'row', key: 'row', width: 100 },
                    { title: '失败原因', dataIndex: 'reason', key: 'reason' },
                  ]}
                  dataSource={importResult.errors.slice(0, 20).map((err: { row: number; reason: string }, idx: number) => ({
                    key: idx,
                    row: err.row,
                    reason: err.reason,
                  }))}
                  pagination={false}
                  size="small"
                />
              </div>
            )}
          </>
        )}
      </Space>
    </Modal>
  );
};

export default ExcelImportModal;

