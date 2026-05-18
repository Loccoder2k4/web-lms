import React from 'react';
import { Button, Dropdown, Menu, Space, message } from 'antd';
import { DownOutlined, FlagFilled } from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logoTruong from '../assets/logo.JPG.jpg';
import {
  clearStoredAuth,
  getRoleLabel,
  getStoredUser,
  isAdmin,
  isAuthenticated,
  isStudent,
} from '../lib/auth';
import { useLanguage } from '../i18n/LanguageContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = getStoredUser();
  const hasSession = currentUser && isAuthenticated();
  const { locale, setLocale } = useLanguage();

  const copy =
    locale === 'en'
      ? {
          academy: 'ACADEMY OF SECURITY TECHNOLOGY',
          system: 'Learning Management System',
          home: 'Home',
          courses: 'Courses',
          forum: 'Past Exams',
          dashboard: 'My Learning',
          admin: 'Admin',
          login: 'Sign In',
          logout: 'Sign Out',
          logoutSuccess: 'Signed out successfully.',
          short: 'EN',
          english: 'English (en)',
          vietnamese: 'Vietnamese (vi)',
        }
      : {
          academy: 'HỌC VIỆN KỸ THUẬT VÀ CÔNG NGHỆ AN NINH',
          system: 'Hệ thống Quản lý Học tập',
          home: 'Trang chủ',
          courses: 'Bài giảng',
          forum: 'Kho de cu',
          dashboard: 'Học tập của tôi',
          admin: 'Trang quản trị',
          login: 'Đăng nhập',
          logout: 'Đăng xuất',
          logoutSuccess: 'Đăng xuất thành công.',
          short: 'VI',
          english: 'English (en)',
          vietnamese: 'Vietnamese (vi)',
        };

  const handleLogout = () => {
    clearStoredAuth();
    message.success(copy.logoutSuccess);
    navigate('/login', { replace: true });
  };

  let selectedKey = 'home';
  if (
    location.pathname.startsWith('/courses') ||
    location.pathname.startsWith('/course/')
  ) {
    selectedKey = 'courses';
  } else if (location.pathname.startsWith('/student/dashboard')) {
    selectedKey = 'dashboard';
  } else if (location.pathname.startsWith('/forum')) {
    selectedKey = 'forum';
  } else if (location.pathname.startsWith('/admin')) {
    selectedKey = 'admin';
  }

  return (
    <div className="site-nav-shell">
      <div className="site-nav">
        <div className="site-nav-brand" onClick={() => navigate('/')}>
          <img src={logoTruong} alt="Logo" className="site-nav-logo" />
          <div className="site-nav-brand-copy">
            <div className="site-nav-brand-title">{copy.academy}</div>
            <div className="site-nav-brand-subtitle">{copy.system}</div>
          </div>
        </div>

        {hasSession ? (
          <Menu
            className="site-nav-menu"
            mode="horizontal"
            selectedKeys={[selectedKey]}
            overflowedIndicator={<span className="site-nav-overflow">•••</span>}
            items={[
              { key: 'home', label: <Link to="/">{copy.home}</Link> },
              { key: 'courses', label: <Link to="/courses">{copy.courses}</Link> },
              { key: 'forum', label: <Link to="/forum">{copy.forum}</Link> },
              ...(isStudent(currentUser)
                ? [{ key: 'dashboard', label: <Link to="/student/dashboard">{copy.dashboard}</Link> }]
                : []),
              ...(isAdmin(currentUser)
                ? [{ key: 'admin', label: <Link to="/admin">{copy.admin}</Link> }]
                : []),
            ]}
          />
        ) : (
          <div className="site-nav-spacer" />
        )}

        <Space size="middle" className="site-nav-actions">
          <Dropdown
            menu={{
              items: [
                { key: 'en', label: copy.english },
                { key: 'vi', label: copy.vietnamese },
              ],
              selectedKeys: [locale],
              onClick: ({ key }) => setLocale(key),
            }}
            overlayClassName="site-nav-dropdown-overlay"
            trigger={['click']}
            placement="bottomRight"
          >
            <Button className="site-nav-language" size="large">
              <Space size={8}>
                <FlagFilled />
                {copy.short}
                <DownOutlined style={{ fontSize: 11 }} />
              </Space>
            </Button>
          </Dropdown>

          {hasSession ? (
            <>
              <div className="site-nav-user">
                <div className="site-nav-user-name">{currentUser.fullName}</div>
                <div className="site-nav-user-role">
                  {getRoleLabel(currentUser, locale)}
                </div>
              </div>

              <Button className="site-nav-ghost" size="large" onClick={handleLogout}>
                {copy.logout}
              </Button>
            </>
          ) : (
            <Button type="primary" size="large" onClick={() => navigate('/login')}>
              {copy.login}
            </Button>
          )}
        </Space>
      </div>
    </div>
  );
};

export default Navbar;
