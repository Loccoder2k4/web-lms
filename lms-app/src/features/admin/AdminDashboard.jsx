import React, { useState } from 'react';
import {
  BookOutlined,
  FileDoneOutlined,
  LogoutOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Button, Layout, Menu, Tag, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { clearStoredAuth } from '../../lib/auth';
import { useLanguage } from '../../i18n/LanguageContext';
import CourseManagement from './CourseManagement';
import EnrollmentManager from './EnrollmentManager';
import ForumExamReview from './ForumExamReview';
import UserManagement from './UserManagement';
import './admin.css';

const { Header, Sider, Content } = Layout;
const { Paragraph, Text, Title } = Typography;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { locale } = useLanguage();
  const [activeSection, setActiveSection] = useState('users');

  const copy =
    locale === 'en'
      ? {
          brand: 'LMS Admin',
          brandCaption: 'Academic operations',
          workspaceTag: 'Admin workspace',
          logout: 'Sign Out',
          logoutSuccess: 'Signed out successfully.',
          users: 'User management',
          courses: 'Course management',
          forumReview: 'Past exam approvals',
          enrollment: 'Enrollment & class assignment',
          usersDescription:
            'Create accounts and keep lecturers, students, and administrators organized in one place.',
          coursesDescription:
            'Manage semesters, courses, and teaching assignments without mixing them into enrollment tasks.',
          forumReviewDescription:
            'Approve or reject past exam papers before they appear in the student forum.',
          enrollmentDescription:
            'Create classes, place students into classes, and complete enrollment in the right order.',
        }
      : {
          brand: 'LMS Admin',
          brandCaption: 'Dieu phoi hoc vu',
          workspaceTag: 'Khong gian quan tri',
          logout: 'Dang xuat',
          logoutSuccess: 'Dang xuat thanh cong.',
          users: 'Quan ly nguoi dung',
          courses: 'Quan ly khoa hoc',
          forumReview: 'Duyet de kiem tra cu',
          enrollment: 'Ghi danh va xep lop',
          usersDescription:
            'Tao tai khoan va quan ly tap trung giang vien, hoc vien, quan tri vien trong mot khu rieng.',
          coursesDescription:
            'Quan ly hoc ky, mon hoc va mo hoc phan/phan cong giang day, khong lan voi nghiep vu ghi danh.',
          forumReviewDescription:
            'Duyet hoac tu choi de kiem tra cu truoc khi hien thi tren dien dan.',
          enrollmentDescription:
            'Tao lop hanh chinh, phan hoc vien vao lop va ghi danh mon hoc theo dung thu tu thao tac.',
        };

  const sections = [
    {
      key: 'users',
      icon: <UserOutlined />,
      label: copy.users,
      description: copy.usersDescription,
    },
    {
      key: 'courses',
      icon: <BookOutlined />,
      label: copy.courses,
      description: copy.coursesDescription,
    },
    {
      key: 'forum-review',
      icon: <FileDoneOutlined />,
      label: copy.forumReview,
      description: copy.forumReviewDescription,
    },
    {
      key: 'enrollment',
      icon: <TeamOutlined />,
      label: copy.enrollment,
      description: copy.enrollmentDescription,
    },
  ];

  const activeItem =
    sections.find((section) => section.key === activeSection) ?? sections[0];

  const handleLogout = () => {
    clearStoredAuth();
    message.success(copy.logoutSuccess);
    navigate('/login', { replace: true });
  };

  return (
    <Layout className="admin-shell">
      <Sider
        className="admin-sider"
        width={288}
        breakpoint="lg"
        collapsedWidth="0"
        theme="dark"
      >
        <div className="admin-brand">
          <Text className="admin-brand-caption">{copy.brandCaption}</Text>
          <Title level={3} style={{ color: '#ffffff', margin: '10px 0 0' }}>
            {copy.brand}
          </Title>
        </div>

        <Menu
          className="admin-menu"
          theme="dark"
          mode="inline"
          selectedKeys={[activeSection]}
          onClick={({ key }) => setActiveSection(key)}
          items={sections.map((section) => ({
            key: section.key,
            icon: section.icon,
            label: section.label,
          }))}
        />
      </Sider>

      <Layout className="admin-main">
        <Header className="admin-header">
          <div>
            <Tag color="blue">{copy.workspaceTag}</Tag>
            <Title level={2} style={{ margin: '12px 0 8px' }}>
              {activeItem.label}
            </Title>
            <Paragraph style={{ maxWidth: 760, marginBottom: 8 }}>
              {activeItem.description}
            </Paragraph>
          </div>

          <Button
            danger
            type="primary"
            icon={<LogoutOutlined />}
            size="large"
            onClick={handleLogout}
          >
            {copy.logout}
          </Button>
        </Header>

        <Content className="admin-content">
          {activeSection === 'users' && <UserManagement />}
          {activeSection === 'courses' && <CourseManagement />}
          {activeSection === 'forum-review' && <ForumExamReview />}
          {activeSection === 'enrollment' && <EnrollmentManager />}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminDashboard;
