import React, { useEffect, useState } from 'react';
import { Table, InputNumber, Button, message, Space, Tag, Typography } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import { api } from '../../lib/api';
import { getStoredUser, isTeacherOrAdmin } from '../../lib/auth';
import { useLanguage } from '../../i18n/LanguageContext';

const { Text } = Typography;

const GradeBoard = ({ courseId }) => {
  const user = getStoredUser();
  const canEditGrades = isTeacherOrAdmin(user);
  const { locale } = useLanguage();

  const copy =
    locale === 'en'
      ? {
          fetchError: 'Unable to load grade data',
          saveSuccess: 'Grade saved successfully!',
          saveError: 'Failed to save grade',
          noScore: 'Not available',
          notAssigned: 'Not set',
          index: 'No.',
          studentCode: 'Student ID',
          fullName: 'Full Name',
          total: 'Average',
          gradeFields: [
            { key: 'midterm', label: 'Midterm', sourceLabel: 'Giua ky', weight: 0.3 },
            { key: 'final', label: 'Final', sourceLabel: 'Cuoi ky', weight: 0.7 },
          ],
        }
      : {
          fetchError: 'Không thể tải dữ liệu điểm',
          saveSuccess: 'Đã lưu điểm!',
          saveError: 'Lỗi lưu điểm',
          noScore: 'Chưa có',
          notAssigned: 'Chưa cấp',
          index: 'STT',
          studentCode: 'Mã HV',
          fullName: 'Họ và tên',
          total: 'Tổng kết',
          gradeFields: [
            { key: 'midterm', label: 'Giữa kỳ', sourceLabel: 'Giua ky', weight: 0.3 },
            { key: 'final', label: 'Cuối kỳ', sourceLabel: 'Cuoi ky', weight: 0.7 },
          ],
        };

  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingGrades, setEditingGrades] = useState({});

  useEffect(() => {
    fetchData();
  }, [courseId]);

  const fetchData = async () => {
    setLoading(true);

    try {
      const [studentData, gradeData] = await Promise.all([
        api.get(`/api/courses/${courseId}/students`),
        api.get(`/api/grades/course/${courseId}`),
      ]);

      setStudents(studentData);
      setGrades(gradeData);
    } catch (error) {
      message.error(copy.fetchError);
      setStudents([]);
      setGrades([]);
    } finally {
      setLoading(false);
    }
  };

  const handleScoreChange = (studentId, gradeName, value) => {
    setEditingGrades((previous) => ({
      ...previous,
      [`${studentId}-${gradeName}`]: value,
    }));
  };

  const saveGrade = async (studentId, gradeName) => {
    const score = editingGrades[`${studentId}-${gradeName}`];

    if (score === undefined || score === null) {
      return;
    }

    try {
      await api.post('/api/grades/save', undefined, {
        params: {
          courseId,
          studentId,
          gradeName,
          score,
        },
      });

      message.success(copy.saveSuccess);
      fetchData();
    } catch (error) {
      message.error(copy.saveError);
    }
  };

  const getScore = (studentId, gradeName) => {
    const grade = grades.find(
      (item) => item.student?.id === studentId && item.gradeName === gradeName,
    );

    return grade ? grade.score : null;
  };

  const columns = [
    {
      title: copy.index,
      key: 'stt',
      width: 70,
      render: (_, __, index) => index + 1,
    },
    {
      title: copy.studentCode,
      dataIndex: 'studentCode',
      key: 'studentCode',
      width: 120,
      render: (text) =>
        text ? <b>{text}</b> : <Text type="secondary">{copy.notAssigned}</Text>,
    },
    {
      title: copy.fullName,
      dataIndex: 'fullName',
      key: 'fullName',
    },
    ...copy.gradeFields.map((field) => ({
      title: field.label,
      key: field.key,
      render: (_, record) => {
        const currentScore = getScore(record.id, field.sourceLabel);

        if (canEditGrades) {
          return (
            <Space>
              <InputNumber
                min={0}
                max={10}
                step={0.5}
                defaultValue={currentScore}
                onChange={(value) =>
                  handleScoreChange(record.id, field.sourceLabel, value)
                }
              />
              <Button
                type="primary"
                size="small"
                icon={<SaveOutlined />}
                onClick={() => saveGrade(record.id, field.sourceLabel)}
              />
            </Space>
          );
        }

        return (
          <Tag
            color={
              currentScore >= 5 ? 'success' : currentScore ? 'error' : 'default'
            }
          >
            {currentScore !== null ? currentScore : copy.noScore}
          </Tag>
        );
      },
    })),
    {
      title: copy.total,
      key: 'total',
      render: (_, record) => {
        const midterm = getScore(record.id, copy.gradeFields[0].sourceLabel);
        const final = getScore(record.id, copy.gradeFields[1].sourceLabel);

        if (midterm !== null && final !== null) {
          const total = (
            midterm * copy.gradeFields[0].weight +
            final * copy.gradeFields[1].weight
          ).toFixed(1);

          return (
            <Text strong type={total >= 5 ? 'success' : 'danger'}>
              {total}
            </Text>
          );
        }

        return <Text type="secondary">-</Text>;
      },
    },
  ];

  return (
    <Table
      dataSource={students}
      columns={columns}
      rowKey="id"
      loading={loading}
      pagination={false}
      bordered
    />
  );
};

export default GradeBoard;
