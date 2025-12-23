import { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Space,
  message,
} from 'antd';
import {
  PlusOutlined,
  UploadOutlined,
  DownloadOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import ShipmentsTable from './components/ShipmentsTable';
import ShipmentFormModal from './components/ShipmentFormModal';
import ExcelImportModal from './components/ExcelImportModal';
import {
  getShipments,
  createShipment,
  updateShipment,
  deleteShipment,
} from '@/services/shipmentsApi';
import { exportShipmentsToExcel } from '@/utils/excel';
import type { Shipment, ShipmentQueryParams } from '@/types';

const { RangePicker } = DatePicker;

const ShipmentsPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Shipment[]>([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [excelModalOpen, setExcelModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Shipment | null>(null);
  const [exporting, setExporting] = useState(false);
  const [queryParams, setQueryParams] = useState<ShipmentQueryParams>({
    page: 1,
    pageSize: 10,
  });

  // 获取快递公司列表（从现有数据中提取）
  const [companyOptions, setCompanyOptions] = useState<string[]>([]);

  // 加载数据
  const loadData = async (params: ShipmentQueryParams) => {
    setLoading(true);
    try {
      const result = await getShipments(params);
      setData(result.list);
      setPagination({
        current: params.page,
        pageSize: params.pageSize,
        total: result.total,
      });

      // 提取快递公司列表
      const companies = Array.from(
        new Set(result.list.map((item: Shipment) => item.courierCompany).filter(Boolean))
      ) as string[];
      setCompanyOptions(companies);
    } catch (error: any) {
      message.error(error.message || '加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(queryParams);
  }, [queryParams]);

  // 搜索
  const handleSearch = () => {
    const values = form.getFieldsValue();
    const params: ShipmentQueryParams = {
      page: 1,
      pageSize: pagination.pageSize,
      keyword: values.keyword?.trim() || undefined,
      company: values.company || undefined,
      dateFrom: values.dateRange?.[0]?.format('YYYY-MM-DD') || undefined,
      dateTo: values.dateRange?.[1]?.format('YYYY-MM-DD') || undefined,
    };
    setQueryParams(params);
  };

  // 重置
  const handleReset = () => {
    form.resetFields();
    const params: ShipmentQueryParams = {
      page: 1,
      pageSize: pagination.pageSize,
    };
    setQueryParams(params);
  };

  // 分页变化
  const handlePageChange = (page: number, pageSize: number) => {
    setQueryParams({
      ...queryParams,
      page,
      pageSize,
    });
  };

  // 新增
  const handleAdd = () => {
    setEditingRecord(null);
    setFormModalOpen(true);
  };

  // 编辑
  const handleEdit = (record: Shipment) => {
    setEditingRecord(record);
    setFormModalOpen(true);
  };

  // 保存（新增/编辑）
  const handleSave = async (values: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (editingRecord) {
        await updateShipment(editingRecord.id, values);
        message.success('更新成功');
      } else {
        await createShipment(values);
        message.success('创建成功');
      }
      setFormModalOpen(false);
      setEditingRecord(null);
      loadData(queryParams);
    } catch (error: any) {
      message.error(error.message || '保存失败');
    }
  };

  // 删除
  const handleDelete = async (id: string) => {
    try {
      await deleteShipment(id);
      message.success('删除成功');
      loadData(queryParams);
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  // Excel 导入成功回调
  const handleImportSuccess = () => {
    loadData(queryParams);
  };

  // Excel 导出
  const handleExport = async () => {
    if (exporting) return;

    setExporting(true);
    try {
      // 循环分页拉取所有数据
      const allData: Shipment[] = [];
      let page = 1;
      const pageSize = 1000;
      let hasMore = true;

      while (hasMore) {
        const params: ShipmentQueryParams = {
          ...queryParams,
          page,
          pageSize,
        };
        const result = await getShipments(params);
        allData.push(...result.list);

        if (result.list.length < pageSize || allData.length >= result.total) {
          hasMore = false;
        } else {
          page++;
        }
      }

      if (allData.length === 0) {
        message.warning('没有数据可导出');
        return;
      }

      exportShipmentsToExcel(allData);
      message.success(`成功导出 ${allData.length} 条数据`);
    } catch (error: any) {
      message.error(error.message || '导出失败');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <Card>
        <Form form={form} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item name="keyword">
            <Input
              placeholder="收件人/手机号/单号"
              prefix={<SearchOutlined />}
              style={{ width: 200 }}
              allowClear
            />
          </Form.Item>

          <Form.Item name="company">
            <Select
              placeholder="快递公司"
              style={{ width: 150 }}
              allowClear
              showSearch
            >
              {companyOptions.map((company) => (
                <Select.Option key={company} value={company}>
                  {company}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="dateRange">
            <RangePicker
              format="YYYY-MM-DD"
              placeholder={['开始日期', '结束日期']}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                搜索
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>

        <Space style={{ marginBottom: 16 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增运单
          </Button>
          <Button icon={<UploadOutlined />} onClick={() => setExcelModalOpen(true)}>
            上传数据
          </Button>
          <Button
            icon={<DownloadOutlined />}
            loading={exporting}
            onClick={handleExport}
          >
            下载数据
          </Button>
        </Space>

        <ShipmentsTable
          data={data}
          loading={loading}
          pagination={pagination}
          onPageChange={handlePageChange}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </Card>

      <ShipmentFormModal
        open={formModalOpen}
        onCancel={() => {
          setFormModalOpen(false);
          setEditingRecord(null);
        }}
        onOk={handleSave}
        initialValues={editingRecord}
      />

      <ExcelImportModal
        open={excelModalOpen}
        onCancel={() => setExcelModalOpen(false)}
        onSuccess={handleImportSuccess}
      />
    </div>
  );
};

export default ShipmentsPage;

