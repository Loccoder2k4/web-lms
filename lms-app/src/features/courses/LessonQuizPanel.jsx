import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import {
  Button,
  Card,
  DatePicker,
  Descriptions,
  Empty,
  Form,
  Input,
  InputNumber,
  List,
  Modal,
  Popconfirm,
  Radio,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { api, getApiErrorMessage } from '../../lib/api';
import { getStoredUser, isStudent } from '../../lib/auth';
import { useLanguage } from '../../i18n/LanguageContext';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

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

const LessonQuizPanel = ({ lesson, canManageQuiz }) => {
  const user = getStoredUser();
  const studentView = isStudent(user);
  const { locale } = useLanguage();
  const [quizList, setQuizList] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState(null);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [latestAttempt, setLatestAttempt] = useState(null);
  const [activeAttempt, setActiveAttempt] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [listLoading, setListLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [editingQuestion, setEditingQuestion] = useState(null);

  const [quizForm] = Form.useForm();
  const [questionForm] = Form.useForm();

  const copy =
    locale === 'en'
      ? {
          title: 'Lesson quizzes',
          description: 'Create quick objective quizzes for this lesson or take available quizzes.',
          createQuiz: 'Create quiz',
          editQuiz: 'Edit quiz',
          addQuestion: 'Add question',
          editQuestion: 'Edit question',
          deleteQuestion: 'Delete question?',
          loadError: 'Unable to load quizzes',
          detailError: 'Unable to load quiz detail',
          saveQuizSuccess: 'Quiz saved successfully',
          saveQuizError: 'Unable to save quiz',
          saveQuestionSuccess: 'Question saved successfully',
          saveQuestionError: 'Unable to save question',
          deleteQuestionSuccess: 'Question deleted',
          deleteQuestionError: 'Unable to delete question',
          attemptsError: 'Unable to load attempts',
          latestAttemptError: 'Unable to load latest result',
          startSuccess: 'Quiz started',
          startError: 'Unable to start quiz',
          submitSuccess: 'Quiz submitted successfully',
          submitError: 'Unable to submit quiz',
          noLesson: 'Select a lesson to work with quizzes.',
          noQuiz: 'No quizzes for this lesson yet.',
          quizTitle: 'Quiz title',
          quizTitleRequired: 'Please enter the quiz title.',
          quizDescription: 'Description',
          closeAt: 'Close at',
          timeLimit: 'Time limit (minutes)',
          maxAttempts: 'Max attempts',
          published: 'Published',
          draft: 'Draft',
          save: 'Save',
          cancel: 'Cancel',
          openQuiz: 'Open',
          attempts: 'Attempts',
          latestResult: 'Latest result',
          score: 'Score',
          status: 'Status',
          startedAt: 'Started at',
          submittedAt: 'Submitted at',
          noQuestions: 'No questions yet.',
          questionText: 'Question text',
          questionType: 'Question type',
          points: 'Points',
          options: 'Options',
          optionPlaceholder: 'Option text',
          correctOption: 'Correct option',
          trueLabel: 'True',
          falseLabel: 'False',
          startQuiz: 'Start attempt',
          submitQuiz: 'Submit quiz',
          yourAnswers: 'Your answers',
          resultEmpty: 'No attempt yet.',
          attemptNumber: 'Attempt',
          student: 'Student',
          inProgress: 'In progress',
          submitted: 'Submitted',
        }
      : {
          title: 'Quiz bai hoc',
          description: 'Tao quiz trac nghiem nhanh cho bai hoc hoac vao lam bai ngay tai day.',
          createQuiz: 'Tao quiz',
          editQuiz: 'Sua quiz',
          addQuestion: 'Them cau hoi',
          editQuestion: 'Sua cau hoi',
          deleteQuestion: 'Xoa cau hoi nay?',
          loadError: 'Khong the tai danh sach quiz',
          detailError: 'Khong the tai chi tiet quiz',
          saveQuizSuccess: 'Luu quiz thanh cong',
          saveQuizError: 'Khong the luu quiz',
          saveQuestionSuccess: 'Luu cau hoi thanh cong',
          saveQuestionError: 'Khong the luu cau hoi',
          deleteQuestionSuccess: 'Da xoa cau hoi',
          deleteQuestionError: 'Khong the xoa cau hoi',
          attemptsError: 'Khong the tai ket qua lam bai',
          latestAttemptError: 'Khong the tai ket qua gan nhat',
          startSuccess: 'Da bat dau lam quiz',
          startError: 'Khong the bat dau quiz',
          submitSuccess: 'Nop bai thanh cong',
          submitError: 'Khong the nop bai',
          noLesson: 'Hay chon bai hoc de lam viec voi quiz.',
          noQuiz: 'Chua co quiz nao cho bai hoc nay.',
          quizTitle: 'Tieu de quiz',
          quizTitleRequired: 'Vui long nhap tieu de quiz.',
          quizDescription: 'Mo ta',
          closeAt: 'Dong vao luc',
          timeLimit: 'Gioi han thoi gian (phut)',
          maxAttempts: 'So lan lam toi da',
          published: 'Da mo',
          draft: 'Ban nhap',
          save: 'Luu',
          cancel: 'Huy',
          openQuiz: 'Mo',
          attempts: 'Luot lam bai',
          latestResult: 'Ket qua gan nhat',
          score: 'Diem',
          status: 'Trang thai',
          startedAt: 'Bat dau luc',
          submittedAt: 'Nop luc',
          noQuestions: 'Chua co cau hoi nao.',
          questionText: 'Noi dung cau hoi',
          questionType: 'Loai cau hoi',
          points: 'So diem',
          options: 'Dap an',
          optionPlaceholder: 'Noi dung dap an',
          correctOption: 'Dap an dung',
          trueLabel: 'Dung',
          falseLabel: 'Sai',
          startQuiz: 'Bat dau lam',
          submitQuiz: 'Nop bai',
          yourAnswers: 'Cau tra loi cua ban',
          resultEmpty: 'Ban chua co luot lam nao.',
          attemptNumber: 'Lan lam',
          student: 'Hoc vien',
          inProgress: 'Dang lam',
          submitted: 'Da nop',
        };

  useEffect(() => {
    if (!lesson?.id) {
      setQuizList([]);
      setSelectedQuizId(null);
      setSelectedQuiz(null);
      setAttempts([]);
      setLatestAttempt(null);
      setActiveAttempt(null);
      setSelectedAnswers({});
      return;
    }

    loadQuizzes();
  }, [lesson?.id]);

  useEffect(() => {
    if (!selectedQuizId) {
      setSelectedQuiz(null);
      setAttempts([]);
      setLatestAttempt(null);
      setActiveAttempt(null);
      setSelectedAnswers({});
      return;
    }

    loadQuizDetail(selectedQuizId);
  }, [selectedQuizId]);

  const loadQuizzes = async () => {
    setListLoading(true);

    try {
      const data = await api.get(`/api/quizzes/lesson/${lesson.id}`);
      const list = Array.isArray(data) ? data : [];
      setQuizList(list);
      setSelectedQuizId((current) => {
        if (current && list.some((quiz) => quiz.id === current)) {
          return current;
        }
        return list[0]?.id ?? null;
      });
    } catch (error) {
      message.error(copy.loadError);
      setQuizList([]);
    } finally {
      setListLoading(false);
    }
  };

  const loadQuizDetail = async (quizId) => {
    setDetailLoading(true);

    try {
      const data = await api.get(`/api/quizzes/${quizId}`);
      setSelectedQuiz(data);

      if (canManageQuiz) {
        const attemptData = await api.get(`/api/quizzes/${quizId}/attempts`);
        setAttempts(Array.isArray(attemptData) ? attemptData : []);
        setLatestAttempt(null);
      } else if (studentView) {
        const latest = await api.get(`/api/quizzes/${quizId}/my-latest-attempt`);
        setLatestAttempt(latest || null);
        setAttempts([]);
      }
    } catch (error) {
      if (canManageQuiz) {
          message.error(getApiErrorMessage(error, copy.attemptsError));
      } else {
          message.error(getApiErrorMessage(error, copy.detailError));
      }
      setSelectedQuiz(null);
      setAttempts([]);
      setLatestAttempt(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const openCreateQuiz = () => {
    setEditingQuiz(null);
    quizForm.resetFields();
    quizForm.setFieldsValue({ maxAttempts: 1, isPublished: false });
    setQuizModalOpen(true);
  };

  const openEditQuiz = () => {
    if (!selectedQuiz) {
      return;
    }

    setEditingQuiz(selectedQuiz);
    quizForm.setFieldsValue({
      title: selectedQuiz.title,
      description: selectedQuiz.description,
      closeAt: selectedQuiz.closeAt ? dayjs(selectedQuiz.closeAt) : null,
      timeLimitMinutes: selectedQuiz.timeLimitMinutes,
      maxAttempts: selectedQuiz.maxAttempts,
      isPublished: selectedQuiz.isPublished,
    });
    setQuizModalOpen(true);
  };

  const handleSaveQuiz = async (values) => {
    setSubmitting(true);

    try {
      const payload = {
        lessonId: lesson.id,
        title: values.title,
        description: values.description,
        closeAt: values.closeAt ? values.closeAt.toISOString() : null,
        timeLimitMinutes: values.timeLimitMinutes,
        maxAttempts: values.maxAttempts,
        isPublished: values.isPublished,
      };

      const response = editingQuiz
        ? await api.put(`/api/quizzes/${editingQuiz.id}`, payload)
        : await api.post('/api/quizzes', payload);

      message.success(copy.saveQuizSuccess);
      setQuizModalOpen(false);
      setSelectedQuiz(response);
      setSelectedQuizId(response.id);
      await loadQuizzes();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.saveQuizError));
    } finally {
      setSubmitting(false);
    }
  };

  const openCreateQuestion = () => {
    setEditingQuestion(null);
    questionForm.resetFields();
    questionForm.setFieldsValue({
      questionType: 'SINGLE_CHOICE',
      points: 1,
      options: [{ optionText: '' }, { optionText: '' }],
      correctIndex: 0,
      trueFalseCorrect: 'true',
    });
    setQuestionModalOpen(true);
  };

  const openEditQuestion = (question) => {
    setEditingQuestion(question);
    const isTrueFalse = question.questionType === 'TRUE_FALSE';
    questionForm.setFieldsValue({
      questionText: question.questionText,
      questionType: question.questionType,
      points: question.points,
      orderIndex: question.orderIndex,
      options: isTrueFalse
        ? [{ optionText: copy.trueLabel }, { optionText: copy.falseLabel }]
        : question.options?.map((option) => ({ optionText: option.optionText })) || [],
      correctIndex: isTrueFalse
        ? undefined
        : question.options?.findIndex((option) => option.isCorrect) ?? 0,
      trueFalseCorrect: isTrueFalse
        ? (question.options?.find((option) => option.isCorrect)?.optionText?.toLowerCase() === 'false'
            || question.options?.find((option) => option.isCorrect)?.optionText === copy.falseLabel
          ? 'false'
          : 'true')
        : 'true',
    });
    setQuestionModalOpen(true);
  };

  const buildQuestionPayload = (values) => {
    if (values.questionType === 'TRUE_FALSE') {
      return {
        questionText: values.questionText,
        questionType: values.questionType,
        points: values.points,
        orderIndex: values.orderIndex,
        options: [
          { optionText: copy.trueLabel, isCorrect: values.trueFalseCorrect === 'true', orderIndex: 0 },
          { optionText: copy.falseLabel, isCorrect: values.trueFalseCorrect === 'false', orderIndex: 1 },
        ],
      };
    }

    return {
      questionText: values.questionText,
      questionType: values.questionType,
      points: values.points,
      orderIndex: values.orderIndex,
      options: (values.options || []).map((option, index) => ({
        optionText: option.optionText,
        isCorrect: values.correctIndex === index,
        orderIndex: index,
      })),
    };
  };

  const handleSaveQuestion = async (values) => {
    if (!selectedQuiz) {
      return;
    }

    setSubmitting(true);

    try {
      const payload = buildQuestionPayload(values);
      const response = editingQuestion
        ? await api.put(`/api/quizzes/questions/${editingQuestion.id}`, payload)
        : await api.post(`/api/quizzes/${selectedQuiz.id}/questions`, payload);

      message.success(copy.saveQuestionSuccess);
      setQuestionModalOpen(false);
      setSelectedQuiz(response);
      await loadQuizzes();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.saveQuestionError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    try {
      const response = await api.delete(`/api/quizzes/questions/${questionId}`);
      message.success(copy.deleteQuestionSuccess);
      setSelectedQuiz(response);
      await loadQuizzes();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.deleteQuestionError));
    }
  };

  const handleStartAttempt = async () => {
    if (!selectedQuizId) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post(`/api/quizzes/${selectedQuizId}/start`);
      setActiveAttempt(response.attempt);
      setSelectedQuiz(response.quiz);
      const answerMap = {};
      (response.attempt?.answers || []).forEach((answer) => {
        if (answer.questionId && answer.selectedOptionId) {
          answerMap[answer.questionId] = answer.selectedOptionId;
        }
      });
      setSelectedAnswers(answerMap);
      message.success(copy.startSuccess);
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.startError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitAttempt = async () => {
    if (!activeAttempt?.id || !selectedQuiz?.questions?.length) {
      return;
    }

    setSubmitting(true);

    try {
      const answers = selectedQuiz.questions.map((question) => ({
        questionId: question.id,
        selectedOptionId: selectedAnswers[question.id] || null,
      }));

      const response = await api.post(`/api/quizzes/attempts/${activeAttempt.id}/submit`, {
        answers,
      });

      setLatestAttempt(response);
      setActiveAttempt(null);
      setSelectedAnswers({});
      message.success(copy.submitSuccess);
      await loadQuizDetail(selectedQuizId);
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const renderQuestionOptions = (question) => (
    <List
      size="small"
      dataSource={question.options || []}
      renderItem={(option) => (
        <List.Item>
          <Space>
            <Text>{option.optionText}</Text>
            {canManageQuiz && option.isCorrect && <Tag color="green">Correct</Tag>}
          </Space>
        </List.Item>
      )}
    />
  );

  const renderAttemptSummary = (attempt) => (
    <Card size="small" style={{ marginTop: 16 }}>
      <Descriptions column={1} size="small">
        <Descriptions.Item label={copy.attemptNumber}>{attempt.attemptNumber}</Descriptions.Item>
        <Descriptions.Item label={copy.status}>
          {attempt.status === 'SUBMITTED' ? copy.submitted : copy.inProgress}
        </Descriptions.Item>
        <Descriptions.Item label={copy.score}>{attempt.score ?? 0}</Descriptions.Item>
        <Descriptions.Item label={copy.startedAt}>
          {formatDateTime(attempt.startedAt, locale)}
        </Descriptions.Item>
        <Descriptions.Item label={copy.submittedAt}>
          {formatDateTime(attempt.submittedAt, locale)}
        </Descriptions.Item>
      </Descriptions>

      {(attempt.answers || []).length > 0 && (
        <List
          header={<Text strong>{copy.yourAnswers}</Text>}
          dataSource={attempt.answers}
          renderItem={(answer) => (
            <List.Item>
              <Space direction="vertical" size={2} style={{ width: '100%' }}>
                <Text strong>{answer.questionText}</Text>
                <Text>
                  {answer.options?.find((option) => option.id === answer.selectedOptionId)?.optionText || '-'}
                </Text>
                {attempt.status === 'SUBMITTED' && (
                  <Space>
                    <Tag color={answer.isCorrect ? 'green' : 'red'}>
                      {answer.isCorrect ? 'Correct' : 'Incorrect'}
                    </Tag>
                    <Text type="secondary">{copy.score}: {answer.pointsAwarded ?? 0}</Text>
                  </Space>
                )}
              </Space>
            </List.Item>
          )}
        />
      )}
    </Card>
  );

  const columns = [
    {
      title: copy.student,
      dataIndex: ['student', 'fullName'],
      key: 'student',
      render: (_, record) => record.student?.fullName || '-',
    },
    {
      title: copy.attemptNumber,
      dataIndex: 'attemptNumber',
      key: 'attemptNumber',
      width: 90,
    },
    {
      title: copy.status,
      dataIndex: 'status',
      key: 'status',
      render: (value) => (
        <Tag color={value === 'SUBMITTED' ? 'green' : 'blue'}>
          {value === 'SUBMITTED' ? copy.submitted : copy.inProgress}
        </Tag>
      ),
    },
    {
      title: copy.score,
      dataIndex: 'score',
      key: 'score',
      width: 90,
    },
    {
      title: copy.submittedAt,
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: (value) => formatDateTime(value, locale),
    },
  ];

  if (!lesson?.id) {
    return <Empty description={copy.noLesson} />;
  }

  return (
    <div>
      <Card
        title={<Title level={5} style={{ margin: 0 }}>{copy.title}</Title>}
        extra={
          canManageQuiz ? (
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateQuiz}>
              {copy.createQuiz}
            </Button>
          ) : null
        }
      >
        <Paragraph type="secondary">{copy.description}</Paragraph>

        {quizList.length > 0 ? (
          <List
            loading={listLoading}
            dataSource={quizList}
            renderItem={(quiz) => (
              <List.Item
                actions={[
                  <Button type="link" onClick={() => setSelectedQuizId(quiz.id)}>
                    {copy.openQuiz}
                  </Button>,
                ]}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <Text strong>{quiz.title}</Text>
                      <Tag color={quiz.isPublished ? 'green' : 'default'}>
                        {quiz.isPublished ? copy.published : copy.draft}
                      </Tag>
                    </Space>
                  }
                  description={quiz.description || '-'}
                />
              </List.Item>
            )}
          />
        ) : (
          <Empty description={copy.noQuiz} image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </Card>

      {selectedQuiz && (
        <Card style={{ marginTop: 24 }} loading={detailLoading}>
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <Title level={4} style={{ margin: 0 }}>{selectedQuiz.title}</Title>
                <Paragraph style={{ marginBottom: 0 }}>{selectedQuiz.description || '-'}</Paragraph>
              </div>
              {canManageQuiz && (
                <Space>
                  <Button icon={<EditOutlined />} onClick={openEditQuiz}>
                    {copy.editQuiz}
                  </Button>
                  <Button type="primary" icon={<PlusOutlined />} onClick={openCreateQuestion}>
                    {copy.addQuestion}
                  </Button>
                </Space>
              )}
            </div>

            <Descriptions size="small" column={3}>
              <Descriptions.Item label={copy.closeAt}>
                {formatDateTime(selectedQuiz.closeAt, locale)}
              </Descriptions.Item>
              <Descriptions.Item label={copy.timeLimit}>
                {selectedQuiz.timeLimitMinutes || '-'}
              </Descriptions.Item>
              <Descriptions.Item label={copy.maxAttempts}>
                {selectedQuiz.maxAttempts}
              </Descriptions.Item>
            </Descriptions>

            <List
              header={<Text strong>{copy.questionText}</Text>}
              locale={{ emptyText: copy.noQuestions }}
              dataSource={selectedQuiz.questions || []}
              renderItem={(question) => (
                <List.Item
                  actions={
                    canManageQuiz
                      ? [
                          <Button type="link" onClick={() => openEditQuestion(question)}>
                            {copy.editQuestion}
                          </Button>,
                          <Popconfirm
                            title={copy.deleteQuestion}
                            onConfirm={() => handleDeleteQuestion(question.id)}
                          >
                            <Button type="link" danger icon={<DeleteOutlined />} />
                          </Popconfirm>,
                        ]
                      : []
                  }
                >
                  <List.Item.Meta
                    title={
                      <Space>
                        <Text strong>{question.orderIndex + 1}. {question.questionText}</Text>
                        <Tag>{question.questionType}</Tag>
                        <Tag color="blue">{question.points}</Tag>
                      </Space>
                    }
                    description={renderQuestionOptions(question)}
                  />
                </List.Item>
              )}
            />

            {!canManageQuiz && (
              <div>
                {activeAttempt ? (
                  <Card type="inner" title={copy.startQuiz}>
                    <List
                      dataSource={selectedQuiz.questions || []}
                      renderItem={(question) => (
                        <List.Item>
                          <Space direction="vertical" size={8} style={{ width: '100%' }}>
                            <Text strong>{question.orderIndex + 1}. {question.questionText}</Text>
                            <Radio.Group
                              value={selectedAnswers[question.id]}
                              onChange={(event) =>
                                setSelectedAnswers((previous) => ({
                                  ...previous,
                                  [question.id]: event.target.value,
                                }))
                              }
                            >
                              <Space direction="vertical">
                                {(question.options || []).map((option) => (
                                  <Radio key={option.id} value={option.id}>
                                    {option.optionText}
                                  </Radio>
                                ))}
                              </Space>
                            </Radio.Group>
                          </Space>
                        </List.Item>
                      )}
                    />
                    <Button type="primary" onClick={handleSubmitAttempt} loading={submitting}>
                      {copy.submitQuiz}
                    </Button>
                  </Card>
                ) : (
                  <Space direction="vertical" size={16} style={{ width: '100%' }}>
                    <Button
                      type="primary"
                      onClick={handleStartAttempt}
                      loading={submitting}
                      disabled={!selectedQuiz.questions?.length}
                    >
                      {copy.startQuiz}
                    </Button>
                    {latestAttempt ? renderAttemptSummary(latestAttempt) : (
                      <Empty description={copy.resultEmpty} image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    )}
                  </Space>
                )}
              </div>
            )}

            {canManageQuiz && (
              <Card type="inner" title={copy.attempts}>
                <Table
                  rowKey="id"
                  dataSource={attempts}
                  columns={columns}
                  pagination={false}
                  expandable={{
                    expandedRowRender: (record) => renderAttemptSummary(record),
                  }}
                />
              </Card>
            )}
          </Space>
        </Card>
      )}

      <Modal
        title={editingQuiz ? copy.editQuiz : copy.createQuiz}
        open={quizModalOpen}
        onCancel={() => setQuizModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={quizForm} layout="vertical" onFinish={handleSaveQuiz}>
          <Form.Item
            name="title"
            label={copy.quizTitle}
            rules={[{ required: true, message: copy.quizTitleRequired }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="description" label={copy.quizDescription}>
            <TextArea rows={3} />
          </Form.Item>
          <Form.Item name="closeAt" label={copy.closeAt}>
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="timeLimitMinutes" label={copy.timeLimit}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="maxAttempts" label={copy.maxAttempts}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="isPublished" label={copy.status}>
            <Select
              options={[
                { value: false, label: copy.draft },
                { value: true, label: copy.published },
              ]}
            />
          </Form.Item>
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => setQuizModalOpen(false)}>{copy.cancel}</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {copy.save}
            </Button>
          </Space>
        </Form>
      </Modal>

      <Modal
        title={editingQuestion ? copy.editQuestion : copy.addQuestion}
        open={questionModalOpen}
        onCancel={() => setQuestionModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={questionForm} layout="vertical" onFinish={handleSaveQuestion}>
          <Form.Item
            name="questionText"
            label={copy.questionText}
            rules={[{ required: true, message: copy.questionText }]}
          >
            <TextArea rows={3} />
          </Form.Item>
          <Form.Item
            name="questionType"
            label={copy.questionType}
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { value: 'SINGLE_CHOICE', label: 'SINGLE_CHOICE' },
                { value: 'TRUE_FALSE', label: 'TRUE_FALSE' },
              ]}
            />
          </Form.Item>
          <Form.Item name="points" label={copy.points} initialValue={1}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="orderIndex" label="Order">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item noStyle shouldUpdate>
            {({ getFieldValue }) => (
              getFieldValue('questionType') === 'TRUE_FALSE' ? (
                <Form.Item name="trueFalseCorrect" label={copy.correctOption} initialValue="true">
                  <Radio.Group>
                    <Radio value="true">{copy.trueLabel}</Radio>
                    <Radio value="false">{copy.falseLabel}</Radio>
                  </Radio.Group>
                </Form.Item>
              ) : (
                <>
                  <Form.List name="options">
                    {(fields, { add, remove }) => (
                      <>
                        {fields.map((field, index) => (
                          <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                            <Form.Item
                              {...field}
                              name={[field.name, 'optionText']}
                              label={index === 0 ? copy.options : ''}
                              rules={[{ required: true, message: copy.optionPlaceholder }]}
                            >
                              <Input placeholder={copy.optionPlaceholder} style={{ width: 280 }} />
                            </Form.Item>
                            {fields.length > 2 && (
                              <Button onClick={() => remove(field.name)} danger>
                                {copy.cancel}
                              </Button>
                            )}
                          </Space>
                        ))}
                        <Button onClick={() => add({ optionText: '' })}>{copy.addQuestion}</Button>
                      </>
                    )}
                  </Form.List>
                  <Form.Item name="correctIndex" label={copy.correctOption} initialValue={0}>
                    <Radio.Group>
                      <Space direction="vertical">
                        {(questionForm.getFieldValue('options') || []).map((option, index) => (
                          <Radio key={`correct-${index}`} value={index}>
                            {option?.optionText || `${copy.options} ${index + 1}`}
                          </Radio>
                        ))}
                      </Space>
                    </Radio.Group>
                  </Form.Item>
                </>
              )
            )}
          </Form.Item>

          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => setQuestionModalOpen(false)}>{copy.cancel}</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {copy.save}
            </Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
};

export default LessonQuizPanel;
