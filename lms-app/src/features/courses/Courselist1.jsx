import React, { useEffect, useState } from 'react';
import {
  Card,
  Col,
  Row,
  Tag,
  Button,
  Typography,
  Divider,
  message,
  Empty,
  Popconfirm,
  Modal,
  Form,
  Input,
  InputNumber,
} from 'antd';
import {
  BookOutlined,
  UserOutlined,
  DeleteOutlined,
  PlusOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage } from '../../lib/api';
import {
  getStoredUser,
  isAdmin,
  isStudent,
  isTeacher,
} from '../../lib/auth';
import { useLanguage } from '../../i18n/LanguageContext';

const { Title, Text } = Typography;

const CourseList1 = () => {
  const [publicCourses, setPublicCourses] = useState([]);
  const [privateCourses, setPrivateCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  const navigate = useNavigate();
  const [form] = Form.useForm();
  const currentUser = getStoredUser();
  const { locale } = useLanguage();

  const copy =
    locale === 'en'
      ? {
          fetchError: 'Unable to load course list',
          deleteSuccess: 'Course deleted successfully',
          deleteError: 'Failed to delete course',
          createSuccess: 'Course created successfully',
          createError: 'An error occurred while creating the course',
          enter: 'Open',
          deleteConfirm: 'Delete this course?',
          credits: 'credits',
          published: 'Published',
          draft: 'Draft',
          publicCourse: 'Shared course',
          privateCourse: 'Private course',
          teacher: 'Lecturer',
          unassigned: 'Unassigned',
          classroom: 'Class',
          title: 'Course Library',
          createButton: 'Create new course',
          publicSection: '1. COURSE MATERIALS',
          adminSection: '2. COURSE MANAGEMENT FOR ALL CLASSES',
          teacherSection: '2. CLASSES YOU TEACH',
          studentSection: '2. MY COURSES',
          emptyPublic: 'No course materials yet',
          emptyPrivate: 'No private courses available',
          modalTitle: 'Create a new course',
          courseName: 'Course title',
          courseNameRequired: 'Please enter the course title.',
          courseNamePlaceholder: 'Example: Intro to Java Programming',
          description: 'Description',
          descriptionPlaceholder: 'Enter a short description...',
          creditsLabel: 'Credits',
          cancel: 'Cancel',
          add: 'Create',
        }
      : {
          fetchError: 'Không thể tải danh sách bài giảng',
          deleteSuccess: 'Đã xóa bài giảng thành công',
          deleteError: 'Lỗi khi xóa bài giảng',
          createSuccess: 'Thêm môn học thành công',
          createError: 'Có lỗi xảy ra khi thêm môn học',
          enter: 'Vào học',
          deleteConfirm: 'Xác nhận xóa bài giảng?',
          credits: 'tín chỉ',
          published: 'Đã xuất bản',
          draft: 'Đang soạn thảo',
          publicCourse: 'Học chung',
          privateCourse: 'Học riêng',
          teacher: 'GV',
          unassigned: 'Chưa gán',
          classroom: 'Lớp',
          title: 'Hệ thống bài giảng',
          createButton: 'Tạo bài giảng mới',
          publicSection: '1. GIÁO TRÌNH',
          adminSection: '2. QUẢN LÝ BÀI GIẢNG CÁC LỚP',
          teacherSection: '2. CÁC LỚP ĐANG DẠY',
          studentSection: '2. MÔN HỌC CỦA TÔI',
          emptyPublic: 'Chưa có giáo trình nào',
          emptyPrivate: 'Không có bài giảng riêng nào',
          modalTitle: 'Tạo mới',
          courseName: 'Tên bài giảng / Môn học',
          courseNameRequired: 'Vui lòng nhập tên bài giảng!',
          courseNamePlaceholder: 'VD: Lập trình Java cơ bản',
          description: 'Mô tả',
          descriptionPlaceholder: 'Nhập mô tả ngắn...',
          creditsLabel: 'Số tín chỉ',
          cancel: 'Hủy',
          add: 'Thêm',
        };

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    fetchClassifiedCourses();
  }, []);

  const fetchClassifiedCourses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/courses/classified/me');

      if (isStudent(currentUser)) {
        setPublicCourses(
          (response.publicCourses || []).filter(
            (course) => course.published === true,
          ),
        );
        setPrivateCourses(
          (response.privateCourses || []).filter(
            (course) => course.published === true,
          ),
        );
        return;
      }

      setPublicCourses(response.publicCourses || []);
      setPrivateCourses(response.privateCourses || []);
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.fetchError));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (courseId) => {
    try {
      await api.delete(`/api/courses/${courseId}`);
      message.success(copy.deleteSuccess);
      fetchClassifiedCourses();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.deleteError));
    }
  };

  const handleCreateCourse = async (values) => {
    setSubmitLoading(true);

    try {
      await api.post('/api/courses', {
        title: values.title,
        description: values.description,
        credits: values.credits,
        public: false,
        published: false,
        teacher: isTeacher(currentUser) ? { id: currentUser.id } : null,
      });

      message.success(copy.createSuccess);
      setIsModalVisible(false);
      form.resetFields();
      fetchClassifiedCourses();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.createError));
    } finally {
      setSubmitLoading(false);
    }
  };

  const canDeleteCourse = (course) =>
    isAdmin(currentUser)
    || (isTeacher(currentUser) && course?.teacher?.id === currentUser?.id);

  const renderCourseCard = (course) => (
    <Col xs={24} sm={12} md={8} lg={6} key={course.id}>
      <Card
        hoverable
        loading={loading}
        cover={(
          <div
            style={{
              height: '160px',
              background: '#e6f7ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BookOutlined style={{ fontSize: '60px', color: '#1890ff' }} />
          </div>
        )}
        actions={[
          <Button type="primary" onClick={() => navigate(`/course/${course.id}`)}>
            {copy.enter}
          </Button>,
          canDeleteCourse(course) && (
            <Popconfirm
              title={copy.deleteConfirm}
              onConfirm={() => handleDelete(course.id)}
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          ),
        ].filter(Boolean)}
      >
        <Card.Meta
          title={<Text strong style={{ fontSize: '18px' }}>{course.title}</Text>}
          description={(
            <>
              <div style={{ margin: '8px 0' }}>
                <Tag color="blue">
                  {course.credits} {copy.credits}
                </Tag>
                <Tag color={course.published ? 'green' : 'warning'}>
                  {course.published ? copy.published : copy.draft}
                </Tag>
                <Tag color={course.public ? 'gold' : 'cyan'}>
                  {course.public ? copy.publicCourse : copy.privateCourse}
                </Tag>
              </div>
              <div style={{ fontSize: '13px', color: '#595959' }}>
                <UserOutlined /> {copy.teacher}:{' '}
                {course.teacher?.fullName || copy.unassigned}
              </div>
              {!course.public && course.classrooms?.length > 0 && (
                <div
                  style={{
                    fontSize: '13px',
                    marginTop: '6px',
                    color: '#52c41a',
                    fontWeight: '500',
                  }}
                >
                  <TeamOutlined /> {copy.classroom}:{' '}
                  {course.classrooms.map((classroom) => classroom.name).join(', ')}
                </div>
              )}
            </>
          )}
        />
      </Card>
    </Col>
  );

  return (
    <div style={{ padding: '30px 50px', background: '#f0f2f5', minHeight: '100vh' }}>
      <div
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Title level={2}>{copy.title}</Title>

        {(isAdmin(currentUser) || isTeacher(currentUser)) && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => setIsModalVisible(true)}
          >
            {copy.createButton}
          </Button>
        )}
      </div>

      <Divider orientation="left" style={{ borderColor: '#1890ff' }}>
        <Title level={4} style={{ color: '#1890ff', margin: 0 }}>
          {copy.publicSection}
        </Title>
      </Divider>

      {publicCourses.length > 0 ? (
        <Row gutter={[24, 24]}>{publicCourses.map(renderCourseCard)}</Row>
      ) : (
        <Empty description={copy.emptyPublic} />
      )}

      <div style={{ marginTop: '50px' }} />

      <Divider orientation="left" style={{ borderColor: '#fa8c16' }}>
        <Title level={4} style={{ color: '#fa8c16', margin: 0 }}>
          {isAdmin(currentUser)
            ? copy.adminSection
            : isTeacher(currentUser)
              ? copy.teacherSection
              : copy.studentSection}
        </Title>
      </Divider>

      {privateCourses.length > 0 ? (
        <Row gutter={[24, 24]}>{privateCourses.map(renderCourseCard)}</Row>
      ) : (
        <Empty description={copy.emptyPrivate} />
      )}

      <Modal
        title={<Title level={3} style={{ margin: 0 }}>{copy.modalTitle}</Title>}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={500}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateCourse}
          initialValues={{ credits: 3 }}
          style={{ marginTop: '20px' }}
        >
          <Form.Item
            label={copy.courseName}
            name="title"
            rules={[{ required: true, message: copy.courseNameRequired }]}
          >
            <Input size="large" placeholder={copy.courseNamePlaceholder} />
          </Form.Item>

          <Form.Item label={copy.description} name="description">
            <Input.TextArea rows={3} placeholder={copy.descriptionPlaceholder} />
          </Form.Item>

          <Form.Item label={copy.creditsLabel} name="credits" rules={[{ required: true }]}>
            <InputNumber min={1} max={10} size="large" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            style={{ textAlign: 'right', marginTop: '20px', marginBottom: 0 }}
          >
            <Button onClick={() => setIsModalVisible(false)} style={{ marginRight: '10px' }}>
              {copy.cancel}
            </Button>
            <Button type="primary" htmlType="submit" loading={submitLoading}>
              {copy.add}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CourseList1;
