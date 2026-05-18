import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Form,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Tabs,
  Typography,
  message,
} from 'antd';
import { api, getApiErrorMessage } from '../../lib/api';
import { useLanguage } from '../../i18n/LanguageContext';

const { Password } = Input;
const { Paragraph, Text, Title } = Typography;

const ROLE_ORDER = ['ROLE_ADMIN', 'ROLE_TEACHER', 'ROLE_STUDENT'];

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [activeRole, setActiveRole] = useState('ALL');
  const [form] = Form.useForm();
  const { locale } = useLanguage();

  const copy =
    locale === 'en'
      ? {
          title: 'Users and account setup',
          subtitle:
            'Keep account creation and user lookup in one place so this area only handles people and permissions.',
          helper:
            'Recommended: create lecturers and students here first, then continue with course and enrollment operations.',
          refresh: 'Refresh data',
          createTitle: 'Create user account',
          createDescription:
            'Create accounts for administrators, lecturers, or students without mixing this workflow with courses or classes.',
          fullName: 'Full name',
          fullNamePlaceholder: 'Enter full name',
          email: 'Email',
          emailPlaceholder: 'Enter email address',
          password: 'Password',
          passwordPlaceholder: 'Enter password',
          role: 'Role',
          rolePlaceholder: 'Choose a role',
          studentCode: 'Student code',
          studentCodePlaceholder: 'Optional for lecturers/admins',
          createButton: 'Create account',
          fetchError: 'Unable to load user data',
          createSuccess: 'User account created successfully!',
          createError: 'Unable to create user account',
          totalUsers: 'Total users',
          admins: 'Administrators',
          teachers: 'Lecturers',
          students: 'Students',
          directoryTitle: 'User directory',
          searchPlaceholder: 'Search by name, email, or student code',
          empty: 'No users match the current filter',
          all: 'All',
          roleAdmin: 'Administrator',
          roleTeacher: 'Lecturer',
          roleStudent: 'Student',
          nameColumn: 'Name',
          emailColumn: 'Email',
          roleColumn: 'Role',
          studentCodeColumn: 'Student code',
          noStudentCode: 'Not assigned',
          missingRole: 'Role data is unavailable. Please make sure sample accounts exist for each role.',
        }
      : {
          title: 'Người dùng và tài khoản',
          subtitle:
            'Khu này chỉ xử lý con người và quyền truy cập: tạo tài khoản, tra cứu người dùng, tách hẳn khỏi lớp và môn học.',
          helper:
            'Nên tạo giảng viên và học viên ở đây trước, sau đó mới chuyển sang quản lý khóa học và ghi danh.',
          refresh: 'Tải lại dữ liệu',
          createTitle: 'Tạo tài khoản',
          createDescription:
            'Tạo tài khoản quản trị viên, giảng viên hoặc học viên trong một luồng riêng, không lẫn với nghiệp vụ học vụ.',
          fullName: 'Họ và tên',
          fullNamePlaceholder: 'Nhập họ và tên',
          email: 'Email',
          emailPlaceholder: 'Nhập địa chỉ email',
          password: 'Mật khẩu',
          passwordPlaceholder: 'Nhập mật khẩu',
          role: 'Vai trò',
          rolePlaceholder: 'Chọn vai trò',
          studentCode: 'Mã học viên',
          studentCodePlaceholder: 'Có thể bỏ trống với giảng viên/quản trị',
          createButton: 'Tạo tài khoản',
          fetchError: 'Không thể tải dữ liệu người dùng',
          createSuccess: 'Tạo tài khoản thành công!',
          createError: 'Không thể tạo tài khoản',
          totalUsers: 'Tổng người dùng',
          admins: 'Quản trị viên',
          teachers: 'Giảng viên',
          students: 'Học viên',
          directoryTitle: 'Danh sách người dùng',
          searchPlaceholder: 'Tìm theo tên, email hoặc mã học viên',
          empty: 'Không có người dùng phù hợp',
          all: 'Tất cả',
          roleAdmin: 'Quản trị viên',
          roleTeacher: 'Giảng viên',
          roleStudent: 'Học viên',
          nameColumn: 'Họ tên',
          emailColumn: 'Email',
          roleColumn: 'Vai trò',
          studentCodeColumn: 'Mã học viên',
          noStudentCode: 'Chưa có',
          missingRole:
            'Thiếu dữ liệu vai trò để tạo tài khoản. Hãy kiểm tra dữ liệu mẫu của các nhóm người dùng.',
        };

  const roleLabels = {
    ROLE_ADMIN: copy.roleAdmin,
    ROLE_TEACHER: copy.roleTeacher,
    ROLE_STUDENT: copy.roleStudent,
  };

  const loadUsers = useCallback(async () => {
    setLoading(true);

    try {
      const response = await api.get('/api/users/admin');
      setUsers(Array.isArray(response) ? response : []);
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.fetchError));
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [copy.fetchError]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const roleIdMap = useMemo(
    () =>
      users.reduce((result, user) => {
        const roleName = user?.role?.name;
        const roleId = user?.role?.id;

        if (roleName && roleId && !result[roleName]) {
          result[roleName] = roleId;
        }

        return result;
      }, {}),
    [users],
  );

  const counts = useMemo(
    () =>
      users.reduce(
        (result, user) => {
          const roleName = user?.role?.name;

          if (roleName === 'ROLE_ADMIN') {
            result.admins += 1;
          }

          if (roleName === 'ROLE_TEACHER') {
            result.teachers += 1;
          }

          if (roleName === 'ROLE_STUDENT') {
            result.students += 1;
          }

          return result;
        },
        { admins: 0, teachers: 0, students: 0 },
      ),
    [users],
  );

  const filteredUsers = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    return users.filter((user) => {
      const matchesRole =
        activeRole === 'ALL' ? true : user?.role?.name === activeRole;

      if (!matchesRole) {
        return false;
      }

      if (!normalizedKeyword) {
        return true;
      }

      return [user.fullName, user.email, user.studentCode]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedKeyword));
    });
  }, [activeRole, keyword, users]);

  const columns = [
    {
      title: copy.nameColumn,
      dataIndex: 'fullName',
      key: 'fullName',
      render: (value) => value || '-',
    },
    {
      title: copy.emailColumn,
      dataIndex: 'email',
      key: 'email',
      render: (value) => value || '-',
    },
    {
      title: copy.roleColumn,
      dataIndex: ['role', 'name'],
      key: 'role',
      render: (value) => {
        const colorMap = {
          ROLE_ADMIN: 'red',
          ROLE_TEACHER: 'gold',
          ROLE_STUDENT: 'blue',
        };

        return <Tag color={colorMap[value] || 'default'}>{roleLabels[value] || value}</Tag>;
      },
    },
    {
      title: copy.studentCodeColumn,
      dataIndex: 'studentCode',
      key: 'studentCode',
      render: (value) => value || <Text type="secondary">{copy.noStudentCode}</Text>,
    },
  ];

  const handleCreateUser = async (values) => {
    const selectedRoleId = roleIdMap[values.roleName];

    if (!selectedRoleId) {
      message.error(copy.missingRole);
      return;
    }

    setSubmitting(true);

    try {
      await api.post('/api/users/admin/create', {
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        ...(values.studentCode ? { studentCode: values.studentCode.trim() } : {}),
        role: {
          id: selectedRoleId,
          name: values.roleName,
        },
      });

      message.success(copy.createSuccess);
      form.resetFields();
      loadUsers();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.createError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-panel">
      <Card className="admin-surface admin-panel-intro" bordered={false}>
        <Space
          align="start"
          style={{ width: '100%', justifyContent: 'space-between', gap: 16 }}
          wrap
        >
          <div>
            <Tag color="magenta">{copy.role}</Tag>
            <Title level={3} style={{ margin: '14px 0 8px' }}>
              {copy.title}
            </Title>
            <Paragraph style={{ maxWidth: 780, marginBottom: 0 }}>
              {copy.subtitle}
            </Paragraph>
          </div>

          <Button onClick={loadUsers} loading={loading}>
            {copy.refresh}
          </Button>
        </Space>

        <Alert
          style={{ marginTop: 18 }}
          type="info"
          showIcon
          message={copy.helper}
        />
      </Card>

      <Row gutter={[16, 16]} style={{ marginTop: 18 }}>
        <Col xs={24} sm={12} xl={6}>
          <Card className="admin-surface admin-stat-card" bordered={false} loading={loading}>
            <Statistic title={copy.totalUsers} value={users.length} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className="admin-surface admin-stat-card" bordered={false} loading={loading}>
            <Statistic title={copy.admins} value={counts.admins} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className="admin-surface admin-stat-card" bordered={false} loading={loading}>
            <Statistic title={copy.teachers} value={counts.teachers} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className="admin-surface admin-stat-card" bordered={false} loading={loading}>
            <Statistic title={copy.students} value={counts.students} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 2 }}>
        <Col xs={24} xl={9}>
          <Card className="admin-surface admin-section-card" bordered={false}>
            <Text className="admin-section-kicker">{copy.createTitle}</Text>
            <Title level={4}>{copy.createTitle}</Title>
            <Paragraph>{copy.createDescription}</Paragraph>

            <Form form={form} layout="vertical" onFinish={handleCreateUser}>
              <Form.Item
                name="fullName"
                label={copy.fullName}
                rules={[{ required: true }]}
              >
                <Input placeholder={copy.fullNamePlaceholder} />
              </Form.Item>

              <Form.Item
                name="email"
                label={copy.email}
                rules={[{ required: true, type: 'email' }]}
              >
                <Input placeholder={copy.emailPlaceholder} />
              </Form.Item>

              <Form.Item
                name="password"
                label={copy.password}
                rules={[{ required: true, min: 6 }]}
              >
                <Password placeholder={copy.passwordPlaceholder} />
              </Form.Item>

              <Form.Item
                name="roleName"
                label={copy.role}
                rules={[{ required: true }]}
              >
                <Select placeholder={copy.rolePlaceholder}>
                  {ROLE_ORDER.map((roleName) => (
                    <Select.Option
                      key={roleName}
                      value={roleName}
                      disabled={!roleIdMap[roleName]}
                    >
                      {roleLabels[roleName]}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item name="studentCode" label={copy.studentCode}>
                <Input placeholder={copy.studentCodePlaceholder} />
              </Form.Item>

              <Button type="primary" htmlType="submit" block loading={submitting}>
                {copy.createButton}
              </Button>
            </Form>
          </Card>
        </Col>

        <Col xs={24} xl={15}>
          <Card className="admin-surface admin-section-card" bordered={false}>
            <Space
              align="start"
              style={{ width: '100%', justifyContent: 'space-between', gap: 16 }}
              wrap
            >
              <div>
                <Text className="admin-section-kicker">{copy.directoryTitle}</Text>
                <Title level={4} style={{ marginBottom: 4 }}>
                  {copy.directoryTitle}
                </Title>
              </div>

              <Input.Search
                className="admin-search"
                allowClear
                placeholder={copy.searchPlaceholder}
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
              />
            </Space>

            <Tabs
              className="admin-role-tabs"
              style={{ marginTop: 12 }}
              activeKey={activeRole}
              onChange={setActiveRole}
              items={[
                { key: 'ALL', label: `${copy.all} (${users.length})` },
                { key: 'ROLE_ADMIN', label: `${copy.roleAdmin} (${counts.admins})` },
                { key: 'ROLE_TEACHER', label: `${copy.roleTeacher} (${counts.teachers})` },
                { key: 'ROLE_STUDENT', label: `${copy.roleStudent} (${counts.students})` },
              ]}
            />

            <Table
              rowKey="id"
              className="admin-table"
              loading={loading}
              columns={columns}
              dataSource={filteredUsers}
              pagination={{ pageSize: 8, hideOnSinglePage: true }}
              locale={{ emptyText: copy.empty }}
              scroll={{ x: 720 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default UserManagement;
