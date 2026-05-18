import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Card,
  Col,
  Empty,
  List,
  Progress,
  Row,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  BookOutlined,
  CheckCircleOutlined,
  FileDoneOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage } from '../../lib/api';
import { getStoredUser } from '../../lib/auth';
import { useLanguage } from '../../i18n/LanguageContext';

const { Title, Paragraph, Text } = Typography;

const formatDateTime = (value, locale) => {
  if (!value) {
    return '-';
  }

  try {
    return new Date(value).toLocaleString(locale === 'en' ? 'en-US' : 'vi-VN');
  } catch {
    return value;
  }
};

const StudentDashboard = () => {
  const navigate = useNavigate();
  const currentUser = getStoredUser();
  const { locale } = useLanguage();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const copy =
    locale === 'en'
      ? {
          title: 'My Learning',
          subtitle: 'Track courses, upcoming work, grades, and your recent progress in one place.',
          loadError: 'Unable to load your dashboard',
          welcome: 'Welcome back',
          studentCode: 'Student ID',
          summary: 'Quick summary',
          myCourses: 'My Courses',
          upcomingWork: 'Upcoming Work',
          myGrades: 'My Grades',
          recentActivity: 'Recent Activity',
          noCourses: 'No courses available yet',
          noUpcoming: 'No upcoming assignments or quizzes',
          noGrades: 'No grades available yet',
          noActivity: 'No recent activity yet',
          coursesCount: 'Courses',
          completedQuizzes: 'Completed quizzes',
          gradedItems: 'Graded items',
          averageGrade: 'Average grade',
          progress: 'Progress',
          quizzesCompleted: 'Completed quizzes',
          upcomingQuiz: 'Quiz',
          upcomingAssignment: 'Assignment',
          closeAt: 'Closes at',
          dueAt: 'Due at',
          openCourse: 'Open course',
          score: 'Score',
          status: 'Status',
          latestItems: 'Latest graded items',
          activityQuizSubmitted: 'Submitted quiz',
          course: 'Course',
          item: 'Item',
          type: 'Type',
        }
      : {
          title: 'Hoc tap cua toi',
          subtitle: 'Theo doi mon hoc, cong viec sap toi, diem so va tien do hoc tap tai mot noi.',
          loadError: 'Khong the tai dashboard hoc vien',
          welcome: 'Chao mung tro lai',
          studentCode: 'Ma hoc vien',
          summary: 'Tong quan nhanh',
          myCourses: 'Mon hoc cua toi',
          upcomingWork: 'Cong viec sap toi',
          myGrades: 'Diem so cua toi',
          recentActivity: 'Hoat dong gan day',
          noCourses: 'Chua co mon hoc nao',
          noUpcoming: 'Khong co assignment hoac quiz sap toi',
          noGrades: 'Chua co diem nao',
          noActivity: 'Chua co hoat dong gan day',
          coursesCount: 'Mon hoc',
          completedQuizzes: 'Quiz da hoan thanh',
          gradedItems: 'Cot diem',
          averageGrade: 'Diem trung binh',
          progress: 'Tien do',
          quizzesCompleted: 'Quiz da lam',
          upcomingQuiz: 'Quiz',
          upcomingAssignment: 'Assignment',
          closeAt: 'Dong luc',
          dueAt: 'Han nop',
          openCourse: 'Vao khoa hoc',
          score: 'Diem',
          status: 'Trang thai',
          latestItems: 'Tong hop diem',
          activityQuizSubmitted: 'Da nop quiz',
          course: 'Mon hoc',
          item: 'Muc',
          type: 'Loai',
        };

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);

    try {
      const data = await api.get('/api/student/me/dashboard');
      setDashboard(data);
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.loadError));
      setDashboard(null);
    } finally {
      setLoading(false);
    }
  };

  const upcomingItems = useMemo(() => {
    if (!dashboard) {
      return [];
    }

    const assignments = (dashboard.upcomingAssignments || []).map((item) => ({
      ...item,
      type: 'ASSIGNMENT',
      sortDate: item.dueAt || item.closeAt || null,
    }));
    const quizzes = (dashboard.upcomingQuizzes || []).map((item) => ({
      ...item,
      type: 'QUIZ',
      sortDate: item.closeAt || null,
    }));

    return [...assignments, ...quizzes].sort((left, right) => {
      if (!left.sortDate) {
        return 1;
      }
      if (!right.sortDate) {
        return -1;
      }
      return new Date(left.sortDate).getTime() - new Date(right.sortDate).getTime();
    });
  }, [dashboard]);

  const gradeRows = useMemo(() => {
    if (!dashboard?.gradeSummary) {
      return [];
    }

    return dashboard.gradeSummary.map((course) => ({
      key: course.courseId,
      courseTitle: course.courseTitle,
      averageScore: course.averageScore,
      items: course.items || [],
    }));
  }, [dashboard]);

  const gradeColumns = [
    {
      title: copy.course,
      dataIndex: 'courseTitle',
      key: 'courseTitle',
    },
    {
      title: copy.averageGrade,
      dataIndex: 'averageScore',
      key: 'averageScore',
      width: 140,
      render: (value) => value ?? '-',
    },
    {
      title: copy.latestItems,
      dataIndex: 'items',
      key: 'items',
      render: (items) => (
        <Space wrap>
          {(items || []).map((item) => (
            <Tag key={item.id}>
              {item.gradeName}: {item.score}
            </Tag>
          ))}
        </Space>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ padding: '60px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div style={{ padding: '30px 40px' }}>
        <Alert type="error" message={copy.loadError} showIcon />
      </div>
    );
  }

  const student = dashboard.user || currentUser;
  const summary = dashboard.summary || {};

  return (
    <div style={{ padding: '30px 40px', maxWidth: '1280px', margin: '0 auto' }}>
      <Card
        style={{
          marginBottom: 24,
          borderRadius: 16,
          background: 'linear-gradient(135deg, #e6f4ff 0%, #fffbe6 100%)',
        }}
      >
        <Title level={2} style={{ marginTop: 0 }}>
          {copy.welcome}, {student?.fullName || '-'}
        </Title>
        <Paragraph style={{ marginBottom: 8 }}>{copy.subtitle}</Paragraph>
        <Space wrap size="large">
          {student?.studentCode && (
            <Text strong>
              {copy.studentCode}: {student.studentCode}
            </Text>
          )}
          <Text type="secondary">{copy.title}</Text>
        </Space>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={copy.coursesCount}
              value={summary.courseCount || 0}
              prefix={<BookOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={copy.completedQuizzes}
              value={summary.completedQuizCount || 0}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={copy.gradedItems}
              value={summary.gradedItemCount || 0}
              prefix={<FileDoneOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title={copy.averageGrade}
              value={summary.averageGrade}
              precision={2}
              prefix={<TrophyOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} xl={14}>
          <Card title={copy.myCourses} style={{ height: '100%' }}>
            {(dashboard.courses || []).length > 0 ? (
              <List
                dataSource={dashboard.courses}
                renderItem={(course) => (
                  <List.Item
                    actions={[
                      <a key="open" onClick={() => navigate(`/course/${course.id}`)}>
                        {copy.openCourse}
                      </a>,
                    ]}
                  >
                    <List.Item.Meta
                      title={course.title}
                      description={
                        <Space direction="vertical" size={4} style={{ width: '100%' }}>
                          <Text type="secondary">{course.description || '-'}</Text>
                          <Text type="secondary">
                            {course.teacherName || '-'}
                          </Text>
                          <Progress
                            percent={course.progressPercent || 0}
                            size="small"
                            status="active"
                          />
                          <Text type="secondary">
                            {copy.quizzesCompleted}: {course.completedQuizCount || 0}/{course.totalQuizCount || 0}
                          </Text>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty description={copy.noCourses} image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>

        <Col xs={24} xl={10}>
          <Card title={copy.upcomingWork} style={{ height: '100%' }}>
            {upcomingItems.length > 0 ? (
              <List
                dataSource={upcomingItems}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={
                        <Space wrap>
                          <Tag color={item.type === 'QUIZ' ? 'blue' : 'gold'}>
                            {item.type === 'QUIZ' ? copy.upcomingQuiz : copy.upcomingAssignment}
                          </Tag>
                          <Text strong>{item.title}</Text>
                        </Space>
                      }
                      description={
                        <Space direction="vertical" size={2}>
                          <Text type="secondary">{item.courseTitle || '-'}</Text>
                          <Text type="secondary">
                            {item.type === 'QUIZ' ? copy.closeAt : copy.dueAt}: {formatDateTime(item.sortDate, locale)}
                          </Text>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty description={copy.noUpcoming} image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>

        <Col xs={24} xl={14}>
          <Card title={copy.myGrades}>
            {gradeRows.length > 0 ? (
              <Table
                rowKey="key"
                columns={gradeColumns}
                dataSource={gradeRows}
                pagination={false}
              />
            ) : (
              <Empty description={copy.noGrades} image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>

        <Col xs={24} xl={10}>
          <Card title={copy.recentActivity}>
            {(dashboard.recentActivity || []).length > 0 ? (
              <List
                dataSource={dashboard.recentActivity}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={
                        <Space wrap>
                          <Tag color="purple">{copy.activityQuizSubmitted}</Tag>
                          <Text strong>{item.quizTitle || '-'}</Text>
                        </Space>
                      }
                      description={
                        <Space direction="vertical" size={2}>
                          <Text type="secondary">{item.courseTitle || '-'}</Text>
                          <Text type="secondary">
                            {copy.score}: {item.score ?? 0}
                          </Text>
                          <Text type="secondary">
                            {formatDateTime(item.submittedAt, locale)}
                          </Text>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty description={copy.noActivity} image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default StudentDashboard;
