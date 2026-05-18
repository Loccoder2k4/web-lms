import React, { Component, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import {
  ApartmentOutlined,
  EnvironmentOutlined,
  FacebookFilled,
  FlagOutlined,
  GlobalOutlined,
  ReadOutlined,
  RocketOutlined,
} from '@ant-design/icons';
import { Card, Col, ConfigProvider, Layout, Row, Space, Tag, Typography } from 'antd';
import campusHome from './assets/campus-home.jpg';
import logoTruong from './assets/logo.JPG.jpg';
import Navbar from './components/Navbar';
import AdminRoute from './components/AdminRoute';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './features/auth/Login';
import AdminDashboard from './features/admin/AdminDashboard';
import CourseDetail from './features/courses/CourseDetail';
import Courselist1 from './features/courses/Courselist1';
import Forum from './features/forum/Forum';
import StudentDashboard from './features/student/StudentDashboard';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import './index.css';

const { Content, Footer } = Layout;
const { Paragraph, Title } = Typography;

const RouteEffects = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  return <div key={location.pathname} className="route-progress is-active" />;
};

const PageTransition = ({ children }) => {
  const location = useLocation();

  return (
    <div key={location.pathname} className="page-transition">
      {children}
    </div>
  );
};

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error('Route render failed:', error);
  }

  render() {
    if (this.state.error) {
      return (
        <Card style={{ margin: '32px auto', maxWidth: 760 }}>
          <Title level={3}>Khong the hien thi trang</Title>
          <Paragraph>
            Trang nay dang gap loi hien thi. Hay tai lai trang sau khi ban cap nhat ma nguon.
          </Paragraph>
          <Paragraph code copyable>
            {this.state.error.message}
          </Paragraph>
        </Card>
      );
    }

    return this.props.children;
  }
}

const Home = () => {
  const { locale } = useLanguage();

  const copy =
    locale === 'en'
      ? {
          imageCaption: 'Main campus block',
          introTitle: 'Introduction',
          introText:
            'The online learning management system of the Academy of Security Technology is a software platform supporting teaching and learning activities for lecturers and cadets. The system effectively applies information technology in education to improve training quality, strengthen interaction in the learning process, and optimize resources across the Academy.',
          missionTitle: 'Mission',
          missionText:
            'Train high-quality human resources in technical operations, science, technology, and logistics for the People’s Public Security, meeting the requirements of building a clean, strong, revolutionary, regular, elite, and modern force.',
          visionTitle: 'Vision',
          visionText:
            'Develop the Academy of Security Technology into an advanced higher-education institution and a center for scientific research, innovation, and deep expertise in key strategic technologies by 2030, with a vision toward 2045.',
          valuesTitle: 'Core Cultural Values',
          philosophyTitle: 'Educational Philosophy',
          philosophyText:
            'The Academy trains technical and logistics officers for the People’s Public Security with strong political courage, integrity, professional mastery, solid expertise, and proactive international integration to serve national security, social order, and crime prevention.',
          values: [
            'Quality - Effectiveness',
            'Science - Creativity',
            'Discipline - Responsibility',
            'Comprehensiveness - Integration',
          ],
          sectionKicker: 'Core orientation',
          sectionTitle: 'Four foundational pillars shaping the Academy’s educational identity',
          directionLabel: 'Development orientation',
          directionTitle: 'Vision for modern and strategic development',
          directionText:
            'The Academy is oriented toward advanced higher education, scientific research, innovation, and deep expertise in strategic technologies.',
          year2030: 'Strategic milestone by 2030',
          year2045: 'Long-term vision toward 2045',
        }
      : {
          imageCaption: 'Không gian Học viện',
          introTitle: 'Giới thiệu',
          introText:
            'Hệ thống quản lý học tập trực tuyến của Học Viện Kỹ Thuật và Công Nghệ An Ninh là một nền tảng phần mềm hỗ trợ công tác giảng dạy và học tập dành cho giảng viên và học viên. Hệ thống khai thác hiệu quả các ứng dụng của công nghệ thông tin trong giáo dục, nhằm nâng cao chất lượng đào tạo, tăng cường sự tương tác trong quá trình học tập và giảng dạy, đồng thời tối ưu hóa nguồn lực trong nhà trường.',
          missionTitle: 'Sứ mạng',
          missionText:
            'Đào tạo nguồn nhân lực chất lượng cao các ngành nghề thuộc lĩnh vực kỹ thuật nghiệp vụ, khoa học công nghệ và hậu cần CAND, đáp ứng yêu cầu xây dựng lực lượng CAND trong sạch, vững mạnh, cách mạng, chính quy, tinh nhuệ, hiện đại.',
          visionTitle: 'Tầm nhìn',
          visionText:
            'Phát triển Học viện Kỹ thuật và Công nghệ an ninh thành cơ sở giáo dục đại học tiên tiến, trung tâm nghiên cứu khoa học, đổi mới sáng tạo, chuyên sâu về kỹ thuật và công nghệ then chốt, chiến lược đến năm 2030, tầm nhìn đến năm 2045.',
          valuesTitle: 'Giá trị văn hóa cốt lõi',
          philosophyTitle: 'Triết lý giáo dục',
          philosophyText:
            'Học viện Kỹ thuật và Công nghệ an ninh đào tạo cán bộ kỹ thuật, hậu cần CAND có bản lĩnh chính trị vững vàng, đạo đức trong sáng, tinh thông nghiệp vụ, vững vàng chuyên môn, chủ động hội nhập quốc tế phục vụ sự nghiệp bảo vệ an ninh quốc gia, bảo đảm trật tự an toàn xã hội, đấu tranh phòng, chống tội phạm.',
          values: [
            'Chất lượng - hiệu quả',
            'Khoa học - sáng tạo',
            'Kỷ cương - trách nhiệm',
            'Toàn diện - hội nhập',
          ],
          sectionKicker: 'Định hướng cốt lõi',
          sectionTitle: 'Bốn nền tảng định hình bản sắc giáo dục của Học viện',
          directionLabel: 'Định hướng phát triển',
          directionTitle: 'Tầm nhìn phát triển theo chiều sâu và hiện đại',
          directionText:
            'Phát triển Học viện thành cơ sở giáo dục đại học tiên tiến, gắn đào tạo với nghiên cứu, đổi mới sáng tạo và chuyên sâu về kỹ thuật, công nghệ then chốt.',
          year2030: 'Mốc chiến lược đến năm 2030',
          year2045: 'Tầm nhìn phát triển đến năm 2045',
        };

  return (
    <div className="home-page">
      <section className="home-hero home-hero-academy">
        <div className="home-hero-panel home-hero-media-panel">
          <div className="home-hero-media">
            <img src={campusHome} alt={copy.imageCaption} className="home-hero-image" />
          </div>
        </div>
      </section>

      <section className="academy-introduction">
        <div className="academy-section-head">
          <span className="academy-section-kicker">{copy.introTitle}</span>
          <Title level={2} className="academy-section-title">
            {copy.introTitle}
          </Title>
        </div>
        <Paragraph className="academy-introduction-body">{copy.introText}</Paragraph>
      </section>

      <section className="home-features academy-sections">
        <div className="academy-section-head">
          <span className="academy-section-kicker">{copy.sectionKicker}</span>
          <Title level={2} className="academy-section-title">
            {copy.sectionTitle}
          </Title>
        </div>

        <Row gutter={[20, 20]}>
          <Col xs={24} lg={12}>
            <Card className="feature-card feature-card-large feature-card-accent" bordered={false}>
              <div className="feature-icon">
                <FlagOutlined />
              </div>
              <Title level={4}>{copy.missionTitle}</Title>
              <Paragraph>{copy.missionText}</Paragraph>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card className="feature-card feature-card-large feature-card-accent" bordered={false}>
              <div className="feature-icon">
                <RocketOutlined />
              </div>
              <Title level={4}>{copy.visionTitle}</Title>
              <Paragraph>{copy.visionText}</Paragraph>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card className="feature-card feature-card-value" bordered={false}>
              <div className="feature-icon">
                <ApartmentOutlined />
              </div>
              <Title level={4}>{copy.valuesTitle}</Title>
              <div className="values-chip-grid">
                {copy.values.map((value) => (
                  <Tag key={value} className="value-chip">
                    {value}
                  </Tag>
                ))}
              </div>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card className="feature-card" bordered={false}>
              <div className="feature-icon">
                <ReadOutlined />
              </div>
              <Title level={4}>{copy.philosophyTitle}</Title>
              <Paragraph>{copy.philosophyText}</Paragraph>
            </Card>
          </Col>
        </Row>
      </section>
    </div>
  );
};

const MainLayoutWrapper = ({ children }) => {
  const { locale } = useLanguage();

  const copy =
    locale === 'en'
      ? {
          academy: 'Academy of Security Technology',
          system: 'Learning Management System',
          connect: 'Official channels',
          website: 'Academy website',
          facebook: 'Facebook page',
          campuses: 'Campuses',
          campusOne: 'Campus 1: Hoa Lac Commune, Hanoi.',
          campusTwo: 'Campus 2: Thuan Thanh Ward, Bac Ninh Province.',
          footerCopy: 'Copyright © 2026 Academy of Security Technology. All Rights Reserved.',
        }
      : {
          academy: 'Học viện Kỹ thuật và Công nghệ An ninh',
          system: 'Hệ thống Quản lý Học tập',
          connect: 'Kênh chính thức',
          website: 'Trang web của trường',
          facebook: 'Facebook của trường',
          campuses: 'Cơ sở đào tạo',
          campusOne: 'Cơ sở 1: Xã Hòa Lạc, TP. Hà Nội.',
          campusTwo: 'Cơ sở 2: Phường Thuận Thành, tỉnh Bắc Ninh.',
          footerCopy: 'Copyright © 2026 Học viện Kỹ thuật và Công nghệ An ninh. All Rights Reserved.',
        };

  return (
    <Layout className="site-layout">
      <div className="site-orb site-orb-one" />
      <div className="site-orb site-orb-two" />
      <Navbar />
      <Content className="site-content">
        <RouteErrorBoundary>
          <PageTransition>{children}</PageTransition>
        </RouteErrorBoundary>
      </Content>
      <Footer className="site-footer">
        <div className="site-footer-top">
          <div className="site-footer-brand">
            <img src={logoTruong} alt="Logo" className="site-footer-logo" />
            <div>
              <strong>{copy.academy}</strong>
              <span>{copy.system}</span>
            </div>
          </div>

          <div className="site-footer-column">
            <h4>{copy.connect}</h4>
            <a
              href="https://hvktcnan.bocongan.gov.vn/TrangChu/"
              target="_blank"
              rel="noreferrer"
            >
              <GlobalOutlined />
              <span>{copy.website}</span>
            </a>
            <a
              href="https://www.facebook.com/dhkthc"
              target="_blank"
              rel="noreferrer"
            >
              <FacebookFilled />
              <span>{copy.facebook}</span>
            </a>
          </div>

          <div className="site-footer-column">
            <h4>{copy.campuses}</h4>
            <div className="site-footer-address">
              <EnvironmentOutlined />
              <span>{copy.campusOne}</span>
            </div>
            <div className="site-footer-address">
              <EnvironmentOutlined />
              <span>{copy.campusTwo}</span>
            </div>
          </div>
        </div>

        <div className="site-footer-bottom">
          <span>{copy.footerCopy}</span>
          <Space size={14}>
            <a
              href="https://www.facebook.com/dhkthc"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
            >
              <FacebookFilled />
            </a>
            <a
              href="https://hvktcnan.bocongan.gov.vn/TrangChu/"
              target="_blank"
              rel="noreferrer"
              aria-label="Website"
            >
              <GlobalOutlined />
            </a>
          </Space>
        </div>
      </Footer>
    </Layout>
  );
};

const AppRoutes = () => (
  <BrowserRouter>
    <RouteEffects />
    <Routes>
      <Route
        path="/"
        element={
          <MainLayoutWrapper>
            <Home />
          </MainLayoutWrapper>
        }
      />
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
            <MainLayoutWrapper>
              <StudentDashboard />
            </MainLayoutWrapper>
          </ProtectedRoute>
        }
      />
      <Route
        path="/courses"
        element={
          <ProtectedRoute>
            <MainLayoutWrapper>
              <Courselist1 />
            </MainLayoutWrapper>
          </ProtectedRoute>
        }
      />
      <Route
        path="/forum"
        element={
          <ProtectedRoute>
            <MainLayoutWrapper>
              <Forum />
            </MainLayoutWrapper>
          </ProtectedRoute>
        }
      />
      <Route
        path="/login"
        element={
          <MainLayoutWrapper>
            <Login />
          </MainLayoutWrapper>
        }
      />
      <Route
        path="/course/:courseId"
        element={
          <ProtectedRoute>
            <MainLayoutWrapper>
              <CourseDetail />
            </MainLayoutWrapper>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/*"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />
    </Routes>
  </BrowserRouter>
);

const appTheme = {
  token: {
    colorPrimary: '#0f8cc8',
    colorInfo: '#0f8cc8',
    colorLink: '#0f8cc8',
    colorSuccess: '#16a34a',
    colorWarning: '#f59e0b',
    colorError: '#ef3340',
    borderRadius: 16,
    borderRadiusLG: 24,
    wireframe: false,
    fontFamily: "'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif",
    colorText: '#123049',
    colorTextSecondary: '#506b84',
    colorBgLayout: '#f8fbfd',
    colorBgContainer: 'rgba(255,255,255,0.9)',
    boxShadowSecondary: '0 22px 54px rgba(10, 47, 73, 0.08)',
  },
  components: {
    Button: {
      borderRadius: 999,
      controlHeight: 44,
      fontWeight: 700,
      paddingInline: 22,
      primaryShadow: '0 14px 30px rgba(15, 140, 200, 0.22)',
    },
    Card: {
      borderRadiusLG: 24,
      paddingLG: 24,
    },
    Input: {
      controlHeight: 44,
    },
    Select: {
      controlHeight: 44,
    },
    Menu: {
      itemBorderRadius: 14,
      darkItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(255,255,255,0.12)',
      darkItemHoverBg: 'rgba(255,255,255,0.06)',
    },
    Table: {
      headerBg: 'rgba(20, 146, 207, 0.08)',
      rowHoverBg: 'rgba(20, 146, 207, 0.04)',
    },
  },
};

const App = () => (
  <LanguageProvider>
    <ConfigProvider theme={appTheme}>
      <AppRoutes />
    </ConfigProvider>
  </LanguageProvider>
);

export default App;
