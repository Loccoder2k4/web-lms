import React, { useCallback, useEffect, useState } from 'react';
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
  Tag,
  Typography,
  message,
} from 'antd';
import { api, getApiErrorMessage, getApiMessage } from '../../lib/api';
import { useLanguage } from '../../i18n/LanguageContext';

const { Paragraph, Text, Title } = Typography;

const EnrollmentManager = () => {
  const [classrooms, setClassrooms] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState('');

  const [classroomForm] = Form.useForm();
  const [classAssignmentForm] = Form.useForm();
  const [enrollmentForm] = Form.useForm();
  const { locale } = useLanguage();

  const copy =
    locale === 'en'
      ? {
          title: 'Enrollment and class assignment',
          subtitle:
            'This area handles only class placement and course enrollment so the workflow stays operational and easy to follow.',
          helper:
            'Recommended order: create the class, place the student into the class, then complete course enrollment.',
          refresh: 'Refresh data',
          fetchError: 'Unable to load enrollment data',
          classrooms: 'Classes',
          students: 'Students',
          courses: 'Courses',
          createClassTitle: 'Create homeroom class',
          createClassDescription:
            'Create the administrative class before placing students and enrolling them into courses.',
          classLabel: 'Class name',
          classPlaceholder: 'Enter class name',
          createClassButton: 'Create class',
          classSuccess: 'Class created successfully!',
          classError: 'Failed to create class',
          assignTitle: 'Assign student to class',
          assignDescription:
            'Place each student into the correct homeroom class before granting course access.',
          selectClass: 'Select class',
          selectClassPlaceholder: 'Choose a class',
          selectStudent: 'Select student',
          selectStudentPlaceholder: 'Choose a student',
          studentCode: 'Student code / roll number',
          studentCodePlaceholder: 'Example: SV001 or 01',
          assignButton: 'Assign to class',
          assignSuccess: 'Student assigned to class successfully!',
          assignError: 'Failed to assign student',
          enrollTitle: 'Enroll student into course',
          enrollDescription:
            'Complete the final enrollment step only after the student already belongs to the correct class.',
          selectCourse: 'Select course',
          selectCoursePlaceholder: 'Choose a course',
          enrollButton: 'Enroll student',
          enrollSuccess: 'Enrollment completed successfully!',
          enrollError: 'Unable to enroll student',
          availableClasses: 'Available classes',
        }
      : {
          title: 'Ghi danh và xếp lớp',
          subtitle:
            'Khu này chỉ xử lý nghiệp vụ vận hành: tạo lớp hành chính, phân học viên vào lớp và ghi danh môn học.',
          helper:
            'Thứ tự hợp lý là: tạo lớp trước, phân học viên vào lớp, rồi mới ghi danh môn học.',
          refresh: 'Tải lại dữ liệu',
          fetchError: 'Không thể tải dữ liệu ghi danh và xếp lớp',
          classrooms: 'Lớp',
          students: 'Học viên',
          courses: 'Môn học',
          createClassTitle: 'Tạo lớp hành chính',
          createClassDescription:
            'Tạo lớp hành chính trước khi phân học viên và ghi danh vào môn học.',
          classLabel: 'Tên lớp',
          classPlaceholder: 'Nhập tên lớp',
          createClassButton: 'Tạo lớp',
          classSuccess: 'Tạo lớp thành công!',
          classError: 'Không thể tạo lớp',
          assignTitle: 'Phân học viên vào lớp',
          assignDescription:
            'Đưa mỗi học viên vào đúng lớp hành chính trước khi cấp quyền học môn.',
          selectClass: 'Chọn lớp',
          selectClassPlaceholder: 'Chọn lớp',
          selectStudent: 'Chọn học viên',
          selectStudentPlaceholder: 'Chọn học viên',
          studentCode: 'Mã học viên / số thứ tự',
          studentCodePlaceholder: 'Ví dụ: HV001 hoặc 01',
          assignButton: 'Phân vào lớp',
          assignSuccess: 'Đã phân học viên vào lớp!',
          assignError: 'Không thể phân học viên',
          enrollTitle: 'Ghi danh môn học',
          enrollDescription:
            'Chỉ ghi danh sau khi học viên đã thuộc đúng lớp để tránh cấp quyền sai.',
          selectCourse: 'Chọn môn học',
          selectCoursePlaceholder: 'Chọn môn học',
          enrollButton: 'Ghi danh học viên',
          enrollSuccess: 'Ghi danh học viên thành công!',
          enrollError: 'Không thể ghi danh học viên',
          availableClasses: 'Lớp hiện có',
        };

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const [classData, courseData, userData] = await Promise.all([
        api.get('/api/classrooms'),
        api.get('/api/courses'),
        api.get('/api/users/admin'),
      ]);

      const safeUsers = Array.isArray(userData) ? userData : [];

      setClassrooms(Array.isArray(classData) ? classData : []);
      setCourses(Array.isArray(courseData) ? courseData : []);
      setStudents(
        safeUsers.filter((user) => user.role?.name?.toUpperCase().includes('STUDENT')),
      );
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.fetchError));
      setClassrooms([]);
      setCourses([]);
      setStudents([]);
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

  const handleCreateClassroom = async (values) => {
    await runSubmit('classroom', async () => {
      try {
        await api.post('/api/classrooms', { name: values.className });
        message.success(copy.classSuccess);
        classroomForm.resetFields();
        loadData();
      } catch (error) {
        message.error(getApiErrorMessage(error, copy.classError));
      }
    });
  };

  const handleAssignStudent = async (values) => {
    await runSubmit('assign', async () => {
      try {
        await api.post(`/api/classrooms/${values.classroomId}/add-student`, undefined, {
          params: {
            studentId: values.studentId,
            studentCode: values.studentCode,
          },
        });

        message.success(copy.assignSuccess);
        classAssignmentForm.resetFields(['studentId', 'studentCode']);
      } catch (error) {
        message.error(getApiErrorMessage(error, copy.assignError));
      }
    });
  };

  const handleEnroll = async (values) => {
    await runSubmit('enroll', async () => {
      try {
        const response = await api.post('/api/admin/enrollments/add', undefined, {
          params: {
            studentId: values.studentId,
            courseId: values.courseId,
          },
        });

        message.success(getApiMessage(response, copy.enrollSuccess));
        enrollmentForm.resetFields(['studentId', 'courseId']);
      } catch (error) {
        message.error(getApiErrorMessage(error, copy.enrollError));
      }
    });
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
            <Tag color="cyan">{copy.title}</Tag>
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
        <Col xs={24} sm={8}>
          <Card className="admin-surface admin-stat-card" bordered={false} loading={loading}>
            <Statistic title={copy.classrooms} value={classrooms.length} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="admin-surface admin-stat-card" bordered={false} loading={loading}>
            <Statistic title={copy.students} value={students.length} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="admin-surface admin-stat-card" bordered={false} loading={loading}>
            <Statistic title={copy.courses} value={courses.length} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 2 }}>
        <Col xs={24} xl={8}>
          <Card className="admin-surface admin-section-card" bordered={false} loading={loading}>
            <Text className="admin-section-kicker">{copy.createClassTitle}</Text>
            <Title level={4}>{copy.createClassTitle}</Title>
            <Paragraph>{copy.createClassDescription}</Paragraph>

            <Form form={classroomForm} layout="vertical" onFinish={handleCreateClassroom}>
              <Form.Item
                name="className"
                label={copy.classLabel}
                rules={[{ required: true }]}
              >
                <Input placeholder={copy.classPlaceholder} />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                block
                loading={submitting === 'classroom'}
              >
                {copy.createClassButton}
              </Button>
            </Form>

            <div className="admin-inline-data">
              <Text strong>{copy.availableClasses}</Text>
              <div className="admin-tag-list">
                {classrooms.map((classroom) => (
                  <Tag key={classroom.id}>{classroom.name}</Tag>
                ))}
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} xl={8}>
          <Card className="admin-surface admin-section-card" bordered={false} loading={loading}>
            <Text className="admin-section-kicker">{copy.assignTitle}</Text>
            <Title level={4}>{copy.assignTitle}</Title>
            <Paragraph>{copy.assignDescription}</Paragraph>

            <Form form={classAssignmentForm} layout="vertical" onFinish={handleAssignStudent}>
              <Form.Item
                name="classroomId"
                label={copy.selectClass}
                rules={[{ required: true }]}
              >
                <Select placeholder={copy.selectClassPlaceholder} showSearch optionFilterProp="children">
                  {classrooms.map((classroom) => (
                    <Select.Option key={classroom.id} value={classroom.id}>
                      {classroom.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="studentId"
                label={copy.selectStudent}
                rules={[{ required: true }]}
              >
                <Select placeholder={copy.selectStudentPlaceholder} showSearch optionFilterProp="children">
                  {students.map((student) => (
                    <Select.Option key={student.id} value={student.id}>
                      {student.fullName} ({student.email})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="studentCode"
                label={copy.studentCode}
                rules={[{ required: true }]}
              >
                <Input placeholder={copy.studentCodePlaceholder} />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                loading={submitting === 'assign'}
              >
                {copy.assignButton}
              </Button>
            </Form>
          </Card>
        </Col>

        <Col xs={24} xl={8}>
          <Card className="admin-surface admin-section-card" bordered={false} loading={loading}>
            <Text className="admin-section-kicker">{copy.enrollTitle}</Text>
            <Title level={4}>{copy.enrollTitle}</Title>
            <Paragraph>{copy.enrollDescription}</Paragraph>

            <Form form={enrollmentForm} layout="vertical" onFinish={handleEnroll}>
              <Form.Item
                name="courseId"
                label={copy.selectCourse}
                rules={[{ required: true }]}
              >
                <Select placeholder={copy.selectCoursePlaceholder} showSearch optionFilterProp="children">
                  {courses.map((course) => (
                    <Select.Option key={course.id} value={course.id}>
                      {course.title}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="studentId"
                label={copy.selectStudent}
                rules={[{ required: true }]}
              >
                <Select placeholder={copy.selectStudentPlaceholder} showSearch optionFilterProp="children">
                  {students.map((student) => (
                    <Select.Option key={student.id} value={student.id}>
                      {student.fullName} ({student.email})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                loading={submitting === 'enroll'}
              >
                {copy.enrollButton}
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default EnrollmentManager;
