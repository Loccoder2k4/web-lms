import React from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { api } from '../../lib/api';

const { Title } = Typography;

const Register = () => {
  const onFinish = async (values) => {
    try {
      await api.post('/api/users/register', {
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });

      message.success('Tai khoan da duoc tao thanh cong');
    } catch (error) {
      message.error(error.message || 'Khong the ket noi den backend');
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        backgroundColor: '#f0f2f5',
      }}
    >
      <Card
        style={{
          width: 400,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          borderRadius: '10px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <Title level={2}>Dang ky tai khoan</Title>
        </div>

        <Form name="register_form" onFinish={onFinish} layout="vertical">
          <Form.Item
            name="fullName"
            rules={[{ required: true, message: 'Vui long nhap ho va ten!' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Ho va ten" size="large" />
          </Form.Item>

          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Vui long nhap email!' },
              { type: 'email', message: 'Email khong hop le!' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="Email" size="large" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: 'Vui long nhap mat khau!' },
              { min: 6, message: 'Mat khau phai tu 6 ky tu!' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Mat khau"
              size="large"
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" size="large" block>
              Tao tai khoan
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Register;
