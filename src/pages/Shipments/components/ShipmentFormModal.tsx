import { useEffect } from 'react';
import { Modal, Form, Input, DatePicker } from 'antd';
import type { Shipment } from '@/types';
import dayjs from 'dayjs';

interface ShipmentFormModalProps {
  open: boolean;
  onCancel: () => void;
  onOk: (values: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  initialValues?: Shipment | null;
}

const ShipmentFormModal = ({ open, onCancel, onOk, initialValues }: ShipmentFormModalProps) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      if (initialValues) {
        form.setFieldsValue({
          ...initialValues,
          shippedAt: dayjs(initialValues.shippedAt),
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, initialValues, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const shipmentData = {
        ...values,
        shippedAt: values.shippedAt.format('YYYY-MM-DDTHH:mm:ss'),
      };
      await onOk(shipmentData);
      form.resetFields();
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={initialValues ? '编辑运单' : '新增运单'}
      open={open}
      onOk={handleSubmit}
      onCancel={handleCancel}
      width={800}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        autoComplete="off"
      >
        <Form.Item
          label="收件人"
          name="recipientName"
          rules={[{ required: true, message: '请输入收件人' }]}
        >
          <Input placeholder="请输入收件人" />
        </Form.Item>

        <Form.Item
          label="收件人手机号"
          name="recipientPhone"
          rules={[
            { required: true, message: '请输入收件人手机号' },
            { pattern: /^\d{11}$/, message: '手机号必须是11位数字' },
          ]}
        >
          <Input placeholder="请输入收件人手机号" maxLength={11} />
        </Form.Item>

        <Form.Item
          label="收件人地址"
          name="recipientAddress"
          rules={[{ required: true, message: '请输入收件人地址' }]}
        >
          <Input.TextArea rows={2} placeholder="请输入收件人地址" />
        </Form.Item>

        <Form.Item
          label="商品信息"
          name="productInfo"
          rules={[{ required: true, message: '请输入商品信息' }]}
        >
          <Input.TextArea rows={2} placeholder="请输入商品信息" />
        </Form.Item>

        <Form.Item
          label="发货人"
          name="senderName"
          rules={[{ required: true, message: '请输入发货人' }]}
        >
          <Input placeholder="请输入发货人" />
        </Form.Item>

        <Form.Item
          label="发货人手机号"
          name="senderPhone"
          rules={[
            { required: true, message: '请输入发货人手机号' },
            { pattern: /^\d{11}$/, message: '手机号必须是11位数字' },
          ]}
        >
          <Input placeholder="请输入发货人手机号" maxLength={11} />
        </Form.Item>

        <Form.Item
          label="快递公司"
          name="courierCompany"
          rules={[{ required: true, message: '请输入快递公司' }]}
        >
          <Input placeholder="请输入快递公司" />
        </Form.Item>

        <Form.Item
          label="快递单号"
          name="trackingNo"
          rules={[{ required: true, message: '请输入快递单号' }]}
        >
          <Input placeholder="请输入快递单号" />
        </Form.Item>

        <Form.Item
          label="发货时间"
          name="shippedAt"
          rules={[{ required: true, message: '请选择发货时间' }]}
        >
          <DatePicker
            showTime
            format="YYYY-MM-DD HH:mm"
            style={{ width: '100%' }}
            placeholder="请选择发货时间"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ShipmentFormModal;

