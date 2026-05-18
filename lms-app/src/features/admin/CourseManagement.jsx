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
  Typography,
  message,
} from 'antd';
import { api, getApiErrorMessage } from '../../lib/api';
import { useLanguage } from '../../i18n/LanguageContext';

const { Paragraph, Text, Title } = Typography;

const CourseManagement = () => {
  const [classrooms, setClassrooms] = useState([]);
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState('');

  const [semesterForm] = Form.useForm();
  const [courseForm] = Form.useForm();
  const [assignmentForm] = Form.useForm();
  const { locale } = useLanguage();

  const copy =
    locale === 'en'
      ? {
          title: 'Courses, semesters, and teaching assignments',
          subtitle:
            'All curriculum-side tasks live here: academic terms, course definitions, and opening course offerings for a class and lecturer.',
          helper:
            'This area intentionally excludes student accounts and class assignment so the workflow does not overlap with enrollment.',
          refresh: 'Refresh data',
          fetchError: 'Unable to load course management data',
          semesters: 'Semesters',
          courses: 'Courses',
          teachers: 'Lecturers',
          classrooms: 'Classes',
          createSemesterTitle: 'Create semester',
          createSemesterDescription:
            'Open the academic term first so course offerings can be attached to the correct semester.',
          semesterLabel: 'Semester name',
          semesterPlaceholder: 'Enter semester name',
          createSemesterButton: 'Create semester',
          semesterSuccess: 'Semester created successfully!',
          semesterError: 'Failed to create semester',
          createCourseTitle: 'Create course',
          createCourseDescription:
            'Define the course before assigning it to a class, semester, and lecturer.',
          courseLabel: 'Course title',
          coursePlaceholder: 'Enter course title',
          descriptionLabel: 'Description',
          descriptionPlaceholder: 'Brief course description',
          createCourseButton: 'Create course',
          courseSuccess: 'Course created successfully!',
          courseError: 'Failed to create course',
          assignmentTitle: 'Open course offering',
          assignmentDescription:
            'Connect semester, course, class, and lecturer so teaching is organized as one offering.',
          semesterSelect: 'Semester',
          semesterSelectPlaceholder: 'Choose a semester',
          classroomSelect: 'Class',
          classroomSelectPlaceholder: 'Choose a class',
          courseSelect: 'Course',
          courseSelectPlaceholder: 'Choose a course',
          teacherSelect: 'Lecturer',
          teacherSelectPlaceholder: 'Choose a lecturer',
          assignmentButton: 'Save teaching assignment',
          assignmentSuccess: 'Teaching assignment saved successfully!',
          assignmentError: 'Failed to save teaching assignment',
          courseListTitle: 'Course catalog',
          courseNameColumn: 'Course',
          teacherColumn: 'Lecturer',
          visibilityColumn: 'Access',
          classroomsColumn: 'Classes',
          publicCourse: 'Public',
          privateCourse: 'Restricted',
          noTeacher: 'Not assigned',
          noClassrooms: 'No class yet',
          currentSemesters: 'Current semesters',
          active: 'Active',
        }
      : {
          title: 'Khóa học, học kỳ và phân công giảng dạy',
          subtitle:
            'Toàn bộ nghiệp vụ phía khóa học nằm ở đây: quản lý học kỳ, khai báo môn học và mở học phần cho lớp/giảng viên.',
          helper:
            'Khu này cố ý không chứa tạo tài khoản hay phân lớp học viên để tránh chồng chéo với phần ghi danh.',
          refresh: 'Tải lại dữ liệu',
          fetchError: 'Không thể tải dữ liệu quản lý khóa học',
          semesters: 'Học kỳ',
          courses: 'Môn học',
          teachers: 'Giảng viên',
          classrooms: 'Lớp',
          createSemesterTitle: 'Tạo học kỳ',
          createSemesterDescription:
            'Mở học kỳ trước để các học phần được gắn đúng kỳ đào tạo.',
          semesterLabel: 'Tên học kỳ',
          semesterPlaceholder: 'Nhập tên học kỳ',
          createSemesterButton: 'Tạo học kỳ',
          semesterSuccess: 'Tạo học kỳ thành công!',
          semesterError: 'Không thể tạo học kỳ',
          createCourseTitle: 'Tạo môn học',
          createCourseDescription:
            'Khai báo môn học trước khi mở học phần cho lớp và phân công giảng viên.',
          courseLabel: 'Tên môn học',
          coursePlaceholder: 'Nhập tên môn học',
          descriptionLabel: 'Mô tả',
          descriptionPlaceholder: 'Mô tả ngắn về môn học',
          createCourseButton: 'Tạo môn học',
          courseSuccess: 'Tạo môn học thành công!',
          courseError: 'Không thể tạo môn học',
          assignmentTitle: 'Mở học phần',
          assignmentDescription:
            'Liên kết học kỳ, môn học, lớp và giảng viên để tạo thành một đợt giảng dạy rõ ràng.',
          semesterSelect: 'Học kỳ',
          semesterSelectPlaceholder: 'Chọn học kỳ',
          classroomSelect: 'Lớp',
          classroomSelectPlaceholder: 'Chọn lớp',
          courseSelect: 'Môn học',
          courseSelectPlaceholder: 'Chọn môn học',
          teacherSelect: 'Giảng viên',
          teacherSelectPlaceholder: 'Chọn giảng viên',
          assignmentButton: 'Lưu phân công',
          assignmentSuccess: 'Lưu phân công giảng dạy thành công!',
          assignmentError: 'Không thể lưu phân công giảng dạy',
          courseListTitle: 'Danh mục môn học',
          courseNameColumn: 'Môn học',
          teacherColumn: 'Giảng viên',
          visibilityColumn: 'Quyền truy cập',
          classroomsColumn: 'Lớp',
          publicCourse: 'Công khai',
          privateCourse: 'Theo lớp',
          noTeacher: 'Chưa phân công',
          noClassrooms: 'Chưa gắn lớp',
          currentSemesters: 'Học kỳ hiện có',
          active: 'Đang dùng',
        };

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const [classData, courseData, semesterData, userData] = await Promise.all([
        api.get('/api/classrooms'),
        api.get('/api/courses'),
        api.get('/api/admin/course-classes/semesters'),
        api.get('/api/users/admin'),
      ]);

      const safeUsers = Array.isArray(userData) ? userData : [];

      setClassrooms(Array.isArray(classData) ? classData : []);
      setCourses(Array.isArray(courseData) ? courseData : []);
      setSemesters(Array.isArray(semesterData) ? semesterData : []);
      setTeachers(
        safeUsers.filter((user) => user.role?.name?.toUpperCase().includes('TEACHER')),
      );
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.fetchError));
      setClassrooms([]);
      setCourses([]);
      setSemesters([]);
      setTeachers([]);
    } finally {
      setLoading(false);
    }
  }, [copy.fetchError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const runSubmit = async (key, action) => {
    setSubmitting(key);

    try {
      await action();
    } finally {
      setSubmitting('');
    }
  };

  const handleCreateSemester = async (values) => {
    await runSubmit('semester', async () => {
      try {
        await api.post('/api/admin/course-classes/semesters/create', {
          name: values.semesterName,
          isActive: true,
        });
        message.success(copy.semesterSuccess);
        semesterForm.resetFields();
        loadData();
      } catch (error) {
        message.error(getApiErrorMessage(error, copy.semesterError));
      }
    });
  };

  const handleCreateCourse = async (values) => {
    await runSubmit('course', async () => {
      try {
        await api.post('/api/courses', {
          title: values.title,
          description: values.description,
        });
        message.success(copy.courseSuccess);
        courseForm.resetFields();
        loadData();
      } catch (error) {
        message.error(getApiErrorMessage(error, copy.courseError));
      }
    });
  };

  const handleAssignCourse = async (values) => {
    await runSubmit('assignment', async () => {
      try {
        await api.post('/api/admin/course-classes/assign', undefined, {
          params: {
            semesterId: values.semesterId,
            courseId: values.courseId,
            classroomId: values.classroomId,
            teacherId: values.teacherId,
          },
        });
        message.success(copy.assignmentSuccess);
        assignmentForm.resetFields();
      } catch (error) {
        message.error(getApiErrorMessage(error, copy.assignmentError));
      }
    });
  };

  const courseRows = useMemo(
    () =>
      courses.map((course) => ({
        ...course,
        key: course.id,
      })),
    [courses],
  );

  const columns = [
    {
      title: copy.courseNameColumn,
      dataIndex: 'title',
      key: 'title',
      render: (value) => value || '-',
    },
    {
      title: copy.teacherColumn,
      dataIndex: ['teacher', 'fullName'],
      key: 'teacher',
      render: (value) => value || <Text type="secondary">{copy.noTeacher}</Text>,
    },
    {
      title: copy.visibilityColumn,
      dataIndex: 'public',
      key: 'public',
      render: (_, record) => (
        <Tag color={record.public ? 'green' : 'blue'}>
          {record.public ? copy.publicCourse : copy.privateCourse}
        </Tag>
      ),
    },
    {
      title: copy.classroomsColumn,
      dataIndex: 'classrooms',
      key: 'classrooms',
      render: (value) => {
        if (!Array.isArray(value) || !value.length) {
          return <Text type="secondary">{copy.noClassrooms}</Text>;
        }

        return value.map((classroom) => classroom.name).join(', ');
      },
    },
  ];

  return (
    <div className="admin-panel">
      <Card className="admin-surface admin-panel-intro" bordered={false}>
        <Space
          align="start"
          style={{ width: '100%', justifyContent: 'space-between', gap: 16 }}
          wrap
        >
          <div>
            <Tag color="geekblue">{copy.courses}</Tag>
            <Title level={3} style={{ margin: '14px 0 8px' }}>
              {copy.title}
            </Title>
            <Paragraph style={{ maxWidth: 780, marginBottom: 0 }}>
              {copy.subtitle}
            </Paragraph>
          </div>

          <Button onClick={loadData} loading={loading}>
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
            <Statistic title={copy.semesters} value={semesters.length} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className="admin-surface admin-stat-card" bordered={false} loading={loading}>
            <Statistic title={copy.courses} value={courses.length} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className="admin-surface admin-stat-card" bordered={false} loading={loading}>
            <Statistic title={copy.teachers} value={teachers.length} />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className="admin-surface admin-stat-card" bordered={false} loading={loading}>
            <Statistic title={copy.classrooms} value={classrooms.length} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 2 }}>
        <Col xs={24} xl={9}>
          <Space direction="vertical" size={16} style={{ display: 'flex' }}>
            <Card className="admin-surface admin-section-card" bordered={false} loading={loading}>
              <Text className="admin-section-kicker">{copy.semesters}</Text>
              <Title level={4}>{copy.createSemesterTitle}</Title>
              <Paragraph>{copy.createSemesterDescription}</Paragraph>

              <Form form={semesterForm} layout="vertical" onFinish={handleCreateSemester}>
                <Form.Item
                  name="semesterName"
                  label={copy.semesterLabel}
                  rules={[{ required: true }]}
                >
                  <Input placeholder={copy.semesterPlaceholder} />
                </Form.Item>

                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  loading={submitting === 'semester'}
                >
                  {copy.createSemesterButton}
                </Button>
              </Form>

              <div className="admin-inline-data">
                <Text strong>{copy.currentSemesters}</Text>
                <div className="admin-tag-list">
                  {semesters.map((semester) => (
                    <Tag key={semester.id} color={semester.isActive ? 'blue' : undefined}>
                      {semester.name} {semester.isActive ? `(${copy.active})` : ''}
                    </Tag>
                  ))}
                </div>
              </div>
            </Card>

            <Card className="admin-surface admin-section-card" bordered={false} loading={loading}>
              <Text className="admin-section-kicker">{copy.courses}</Text>
              <Title level={4}>{copy.createCourseTitle}</Title>
              <Paragraph>{copy.createCourseDescription}</Paragraph>

              <Form form={courseForm} layout="vertical" onFinish={handleCreateCourse}>
                <Form.Item
                  name="title"
                  label={copy.courseLabel}
                  rules={[{ required: true }]}
                >
                  <Input placeholder={copy.coursePlaceholder} />
                </Form.Item>

                <Form.Item name="description" label={copy.descriptionLabel}>
                  <Input.TextArea rows={3} placeholder={copy.descriptionPlaceholder} />
                </Form.Item>

                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  loading={submitting === 'course'}
                >
                  {copy.createCourseButton}
                </Button>
              </Form>
            </Card>
          </Space>
        </Col>

        <Col xs={24} xl={15}>
          <Space direction="vertical" size={16} style={{ display: 'flex' }}>
            <Card className="admin-surface admin-section-card" bordered={false} loading={loading}>
              <Text className="admin-section-kicker">{copy.assignmentTitle}</Text>
              <Title level={4}>{copy.assignmentTitle}</Title>
              <Paragraph>{copy.assignmentDescription}</Paragraph>

              <Form form={assignmentForm} layout="vertical" onFinish={handleAssignCourse}>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="semesterId"
                      label={copy.semesterSelect}
                      rules={[{ required: true }]}
                    >
                      <Select placeholder={copy.semesterSelectPlaceholder}>
                        {semesters.map((semester) => (
                          <Select.Option key={semester.id} value={semester.id}>
                            {semester.name} {semester.isActive ? `(${copy.active})` : ''}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={12}>
                    <Form.Item
                      name="courseId"
                      label={copy.courseSelect}
                      rules={[{ required: true }]}
                    >
                      <Select placeholder={copy.courseSelectPlaceholder}>
                        {courses.map((course) => (
                          <Select.Option key={course.id} value={course.id}>
                            {course.title}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="classroomId"
                      label={copy.classroomSelect}
                      rules={[{ required: true }]}
                    >
                      <Select placeholder={copy.classroomSelectPlaceholder}>
                        {classrooms.map((classroom) => (
                          <Select.Option key={classroom.id} value={classroom.id}>
                            {classroom.name}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={12}>
                    <Form.Item
                      name="teacherId"
                      label={copy.teacherSelect}
                      rules={[{ required: true }]}
                    >
                      <Select placeholder={copy.teacherSelectPlaceholder}>
                        {teachers.map((teacher) => (
                          <Select.Option key={teacher.id} value={teacher.id}>
                            {teacher.fullName}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>

                <Button
                  type="primary"
                  htmlType="submit"
                  loading={submitting === 'assignment'}
                >
                  {copy.assignmentButton}
                </Button>
              </Form>
            </Card>

            <Card className="admin-surface admin-section-card" bordered={false} loading={loading}>
              <Text className="admin-section-kicker">{copy.courseListTitle}</Text>
              <Title level={4}>{copy.courseListTitle}</Title>

              <Table
                rowKey="id"
                className="admin-table"
                columns={columns}
                dataSource={courseRows}
                pagination={{ pageSize: 6, hideOnSinglePage: true }}
                scroll={{ x: 760 }}
              />
            </Card>
          </Space>
        </Col>
      </Row>
    </div>
  );
};

export default CourseManagement;
