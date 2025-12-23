import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, message } from 'antd';
import { setAdminKey } from '@/services/http';

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: { adminKey: string }) => {
    if (!values.adminKey || values.adminKey.trim() === '') {
      message.error('请输入管理员密钥');
      return;
    }

    setLoading(true);
    try {
      // 保存密钥
      setAdminKey(values.adminKey.trim());
      message.success('登录成功');
      navigate('/shipments');
    } catch (error) {
      message.error('登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Card
        title="15度城 - 后台管理系统"
        style={{ width: 400 }}
        headStyle={{ textAlign: 'center', fontSize: 20 }}
      >
        <Form
          name="login"
          onFinish={handleSubmit}
          layout="vertical"
          autoComplete="off"
        >
          <Form.Item
            label="管理员密钥"
            name="adminKey"
            rules={[{ required: true, message: '请输入管理员密钥' }]}
          >
            <Input.Password
              placeholder="请输入管理员密钥"
              size="large"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              loading={loading}
            >
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Login;

