import { Table, Button, Popconfirm, Space, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Shipment } from '@/types';
import dayjs from 'dayjs';

interface ShipmentsTableProps {
  data: Shipment[];
  loading: boolean;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
  };
  onPageChange: (page: number, pageSize: number) => void;
  onEdit: (record: Shipment) => void;
  onDelete: (id: string) => Promise<void>;
}

const ShipmentsTable = ({
  data,
  loading,
  pagination,
  onPageChange,
  onEdit,
  onDelete,
}: ShipmentsTableProps) => {
  const columns: ColumnsType<Shipment> = [
    {
      title: '收件人',
      dataIndex: 'recipientName',
      key: 'recipientName',
      width: 100,
    },
    {
      title: '收件人手机',
      dataIndex: 'recipientPhone',
      key: 'recipientPhone',
      width: 120,
    },
    {
      title: '收件人地址',
      dataIndex: 'recipientAddress',
      key: 'recipientAddress',
      width: 200,
      ellipsis: true,
    },
    {
      title: '商品信息',
      dataIndex: 'productInfo',
      key: 'productInfo',
      width: 150,
      ellipsis: true,
    },
    {
      title: '发货人',
      dataIndex: 'senderName',
      key: 'senderName',
      width: 100,
    },
    {
      title: '发货人手机',
      dataIndex: 'senderPhone',
      key: 'senderPhone',
      width: 120,
    },
    {
      title: '快递公司',
      dataIndex: 'courierCompany',
      key: 'courierCompany',
      width: 120,
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: '快递单号',
      dataIndex: 'trackingNo',
      key: 'trackingNo',
      width: 150,
      render: (text: string) => <Tag color="green">{text}</Tag>,
    },
    {
      title: '发货时间',
      dataIndex: 'shippedAt',
      key: 'shippedAt',
      width: 180,
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right' as const,
      render: (_: any, record: Shipment) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            onClick={() => onEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这条运单吗？"
            onConfirm={() => onDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={data}
      loading={loading}
      rowKey="id"
      scroll={{ x: 1500 }}
      pagination={{
        current: pagination.current,
        pageSize: pagination.pageSize,
        total: pagination.total,
        showSizeChanger: true,
        showTotal: (total) => `共 ${total} 条`,
        onChange: onPageChange,
        onShowSizeChange: onPageChange,
      }}
    />
  );
};

export default ShipmentsTable;

