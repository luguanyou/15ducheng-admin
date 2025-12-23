import { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Space,
  Table,
  Switch,
  Tag,
  message,
  Popconfirm,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import UserFormModal from './components/UserFormModal';
import {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
} from '@/services/usersApi';
// 如果后端接口暂时不可用，取消注释下面这行，并注释掉上面的导入
// import { mockGetUsers, mockCreateUser, mockUpdateUser, mockUpdateUserStatus, mockDeleteUser } from '@/mock/users';
import type { User, UserQueryParams } from '@/types';
import dayjs from 'dayjs';

const UsersPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<User[]>([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<User | null>(null);
  const [queryParams, setQueryParams] = useState<UserQueryParams>({
    page: 1,
    pageSize: 10,
  });

  // 加载数据
  const loadData = async (params: UserQueryParams) => {
    setLoading(true);
    try {
      // 如果后端接口暂时不可用，使用 mock 数据：
      // const result = await mockGetUsers(params);
      const result = await getUsers(params);
      setData(result.list);
      setPagination({
        current: params.page,
        pageSize: params.pageSize,
        total: result.total,
      });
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
    const params: UserQueryParams = {
      page: 1,
      pageSize: pagination.pageSize,
      keyword: values.keyword?.trim() || undefined,
    };
    setQueryParams(params);
  };

  // 重置
  const handleReset = () => {
    form.resetFields();
    const params: UserQueryParams = {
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
  const handleEdit = (record: User) => {
    setEditingRecord(record);
    setFormModalOpen(true);
  };

  // 保存（新增/编辑）
  const handleSave = async (values: Omit<User, 'id' | 'createdAt'> & { password?: string }) => {
    try {
      if (editingRecord) {
        // 如果后端接口暂时不可用，使用 mock：
        // await mockUpdateUser(editingRecord.id, values);
        await updateUser(editingRecord.id, values);
        message.success('更新成功');
      } else {
        // 如果后端接口暂时不可用，使用 mock：
        // await mockCreateUser(values);
        await createUser(values);
        message.success('创建成功');
      }
      setFormModalOpen(false);
      setEditingRecord(null);
      loadData(queryParams);
    } catch (error: any) {
      message.error(error.message || '保存失败');
    }
  };

  // 切换状态
  const handleStatusChange = async (id: string, checked: boolean) => {
    try {
      const status = checked ? 'active' : 'disabled';
      // 如果后端接口暂时不可用，使用 mock：
      // await mockUpdateUserStatus(id, status);
      await updateUserStatus(id, status);
      message.success('状态更新成功');
      loadData(queryParams);
    } catch (error: any) {
      message.error(error.message || '状态更新失败');
    }
  };

  // 删除
  const handleDelete = async (id: string) => {
    try {
      // 如果后端接口暂时不可用，使用 mock：
      // await mockDeleteUser(id);
      await deleteUser(id);
      message.success('删除成功');
      loadData(queryParams);
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const columns: ColumnsType<User> = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color={role === 'admin' ? 'red' : 'blue'}>
          {role === 'admin' ? '管理员' : '操作员'}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: User) => (
        <Switch
          checked={status === 'active'}
          onChange={(checked) => handleStatusChange(record.id, checked)}
        />
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm') : '-'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: User) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个用户吗？"
            onConfirm={() => handleDelete(record.id)}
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
    <div>
      <Card>
        <Form form={form} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item name="keyword">
            <Input
              placeholder="用户名"
              prefix={<SearchOutlined />}
              style={{ width: 200 }}
              allowClear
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
            新增用户
          </Button>
        </Space>

        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: handlePageChange,
            onShowSizeChange: handlePageChange,
          }}
        />
      </Card>

      <UserFormModal
        open={formModalOpen}
        onCancel={() => {
          setFormModalOpen(false);
          setEditingRecord(null);
        }}
        onOk={handleSave}
        initialValues={editingRecord}
      />
    </div>
  );
};

export default UsersPage;

