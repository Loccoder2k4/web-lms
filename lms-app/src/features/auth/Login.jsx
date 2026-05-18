import React, { useEffect } from 'react';
import { Form, Input, Button, Checkbox, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { Navigate, useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage } from '../../lib/api';
import {
  clearStoredAuth,
  consumeAuthNotice,
  getDefaultRouteForUser,
  getStoredUser,
  isAuthenticated,
  setStoredAuth,
} from '../../lib/auth';
import { useLanguage } from '../../i18n/LanguageContext';

const { Title } = Typography;

const isValidLoginResponse = (payload) =>
  payload &&
  typeof payload === 'object' &&
  typeof payload.token === 'string' &&
  payload.token &&
  payload.user &&
  typeof payload.user === 'object';

const Login = () => {
  const navigate = useNavigate();
  const currentUser = getStoredUser();
  const { locale } = useLanguage();

  const copy =
    locale === 'en'
      ? {
          title: 'LMS Platform',
          subtitle: 'Please sign in to continue',
          identifierPlaceholder: 'Student / lecturer email',
          passwordPlaceholder: 'Password',
          remember: 'Remember me',
          submit: 'Sign In',
          successPrefix: 'Signed in successfully! Welcome',
          invalidCredential: 'Incorrect email or password',
          networkError: 'Cannot connect to the server.',
          serverError: 'The server is temporarily unavailable.',
          invalidPayload: 'Unexpected login response from server.',
          expiredNotice: 'Your session has expired. Please sign in again.',
          emailRequired: 'Please enter your email.',
          emailInvalid: 'Invalid email format.',
          passwordRequired: 'Please enter your password.',
        }
      : {
          title: 'He thong LMS',
          subtitle: 'Vui long dang nhap de tiep tuc',
          identifierPlaceholder: 'Email hoc vien / giang vien',
          passwordPlaceholder: 'Mat khau',
          remember: 'Ghi nho dang nhap',
          submit: 'Dang nhap',
          successPrefix: 'Dang nhap thanh cong! Chao mung',
          invalidCredential: 'Sai email hoac mat khau',
          networkError: 'Khong the ket noi den may chu.',
          serverError: 'May chu dang tam thoi khong san sang.',
          invalidPayload: 'Phan hoi dang nhap tu may chu khong hop le.',
          expiredNotice: 'Phien dang nhap da het han. Vui long dang nhap lai.',
          emailRequired: 'Vui long nhap email.',
          emailInvalid: 'Email khong hop le.',
          passwordRequired: 'Vui long nhap mat khau.',
        };

  useEffect(() => {
    if (consumeAuthNotice() === 'session-expired') {
      message.warning(copy.expiredNotice);
    }
  }, [copy.expiredNotice]);

  if (currentUser && isAuthenticated()) {
    return <Navigate to={getDefaultRouteForUser(currentUser)} replace />;
  }

  const onFinish = async (values) => {
    try {
      const responseData = await api.post(
        '/api/users/login',
        {
          email: values.email,
          password: values.password,
        },
        { handle401: false },
      );

      if (!isValidLoginResponse(responseData)) {
        clearStoredAuth();
        message.error(copy.invalidPayload);
        return;
      }

      const { token, user } = responseData;
      const displayName = user.fullName || user.email;

      setStoredAuth({ token, user });
      message.success(
        displayName ? `${copy.successPrefix} ${displayName}.` : copy.successPrefix,
      );
      navigate(getDefaultRouteForUser(user), { replace: true });
    } catch (error) {
      if (error?.status === 400 || error?.status === 401) {
        message.error(getApiErrorMessage(error, copy.invalidCredential));
        return;
      }

      message.error(
        error?.status
          ? getApiErrorMessage(error, copy.serverError)
          : copy.networkError,
      );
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
          <Title level={2}>{copy.title}</Title>
          <p>{copy.subtitle}</p>
        </div>

        <Form
          name="login_form"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          layout="vertical"
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: copy.emailRequired },
              { type: 'email', message: copy.emailInvalid },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder={copy.identifierPlaceholder}
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: copy.passwordRequired }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder={copy.passwordPlaceholder}
              size="large"
            />
          </Form.Item>

          <Form.Item>
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox>{copy.remember}</Checkbox>
            </Form.Item>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              style={{ borderRadius: '5px' }}
            >
              {copy.submit}
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Login;
