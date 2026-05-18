import React, { useState } from 'react';
import {
  Form,
  Input,
  Button,
  Card,
  message,
  Divider,
  Collapse,
  Space,
  Upload,
} from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { api, getApiErrorMessage, getApiUrlValue } from '../../lib/api';
import { getStoredUser, isTeacherOrAdmin } from '../../lib/auth';

const { Panel } = Collapse;

const CreateCourse1 = () => {
  const [courseId, setCourseId] = useState(null);
  const [chapters, setChapters] = useState([]);
  const user = getStoredUser();

  const onFinishCourse = async (values) => {
    if (!user || !isTeacherOrAdmin(user)) {
      message.error('Vui long dang nhap bang tai khoan giang vien hoac quan tri vien!');
      return;
    }

    try {
      const course = await api.post('/api/courses', {
        ...values,
        public: false,
        published: false,
        teacher: user.role?.name === 'ROLE_TEACHER' ? { id: user.id } : undefined,
      });

      setCourseId(course.id);
      message.success('Da tao mon hoc! Bay gio hay them cac chuong.');
    } catch (error) {
      message.error(getApiErrorMessage(error, 'Loi tao mon hoc'));
    }
  };

  const onFinishChapter = async (values) => {
    try {
      const chapter = await api.post(`/api/chapters/course/${courseId}`, values);
      setChapters((previous) => [...previous, { ...chapter, lessons: [] }]);
      message.success('Da them chuong moi!');
    } catch (error) {
      message.error(getApiErrorMessage(error, 'Loi them chuong'));
    }
  };

  const onFinishLesson = async (chapterId, values) => {
    try {
      const lesson = await api.post(`/api/lessons/chapter/${chapterId}`, values);
      setChapters((previous) =>
        previous.map((chapter) =>
          chapter.id === chapterId
            ? { ...chapter, lessons: [...(chapter.lessons || []), lesson] }
            : chapter,
        ),
      );
      message.success('Da them bai hoc!');
    } catch (error) {
      message.error(getApiErrorMessage(error, 'Loi them bai hoc'));
    }
  };

  const handleFileUpload = async (options, lessonId) => {
    const { file, onSuccess, onError } = options;
    const formData = new FormData();
    formData.append('file', file);

    try {
      const uploadResponse = await api.upload('/api/files/upload', formData);
      const fileUrl = getApiUrlValue(uploadResponse);

      if (!fileUrl) {
        throw new Error('Khong nhan duoc duong dan tep tai len');
      }

      await api.post(`/api/resources/lesson/${lessonId}`, {
        title: file.name,
        url: fileUrl,
      });

      onSuccess('Ok');
      message.success(`${file.name} da duoc tai len va dinh kem thanh cong!`);
    } catch (error) {
      onError({ error });
      message.error(`Loi tai len: ${getApiErrorMessage(error, error.message)}`);
    }
  };

  if (!user || !isTeacherOrAdmin(user)) {
    return (
      <div style={{ padding: '50px', textAlign: 'center' }}>
        Vui long dang nhap bang tai khoan giang vien hoac quan tri vien de tao khoa hoc!
      </div>
    );
  }

  return (
    <div style={{ padding: '40px', maxWidth: '900px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '30px' }}>Trinh quan ly noi dung bai giang</h2>

      <Card title="Buoc 1: Thong tin mon hoc" style={{ marginBottom: '20px' }}>
        <Form onFinish={onFinishCourse} layout="vertical" disabled={courseId !== null}>
          <Form.Item
            name="title"
            label="Ten mon hoc"
            rules={[{ required: true, message: 'Vui long nhap ten mon!' }]}
          >
            <Input placeholder="Nhap ten mon hoc..." />
          </Form.Item>
          <Form.Item name="description" label="Mo ta">
            <Input.TextArea placeholder="Mo ta ngan gon ve mon nay..." />
          </Form.Item>
          <Button type="primary" htmlType="submit" disabled={courseId !== null}>
            Khoi tao mon hoc
          </Button>
        </Form>
      </Card>

      {courseId && (
        <div style={{ marginTop: '30px' }}>
          <Divider orientation="left">Buoc 2 & 3: Them Chuong va Bai giang</Divider>

          <Card title="Them chuong moi" style={{ marginBottom: '20px', border: '1px dashed #1890ff' }}>
            <Form onFinish={onFinishChapter} layout="inline">
              <Form.Item name="title" rules={[{ required: true, message: 'Nhap ten chuong!' }]}>
                <Input placeholder="Ten chuong..." style={{ width: '300px' }} />
              </Form.Item>
              <Button type="primary" ghost htmlType="submit">
                Them Chuong
              </Button>
            </Form>
          </Card>

          <Collapse accordion>
            {chapters.map((chapter) => (
              <Panel header={`Chuong: ${chapter.title}`} key={chapter.id}>
                <div style={{ marginBottom: '15px' }}>
                  {chapter.lessons && chapter.lessons.length > 0 ? (
                    chapter.lessons.map((lesson, index) => (
                      <div
                        key={lesson.id}
                        style={{
                          padding: '12px',
                          borderBottom: '1px solid #eee',
                          backgroundColor: '#fff',
                          marginBottom: '8px',
                          borderRadius: '4px',
                        }}
                      >
                        <div style={{ fontWeight: 'bold' }}>{index + 1}. {lesson.title}</div>

                        <div style={{ marginTop: '10px' }}>
                          <Upload
                            customRequest={(options) => handleFileUpload(options, lesson.id)}
                            showUploadList
                          >
                            <Button icon={<UploadOutlined />} size="small" type="dashed">
                              Tai tai lieu len (PDF, Word, Slide...)
                            </Button>
                          </Upload>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ color: '#999', marginBottom: '10px' }}>
                      Chua co bai hoc nao trong chuong nay.
                    </div>
                  )}
                </div>

                <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px' }}>
                  <Form onFinish={(values) => onFinishLesson(chapter.id, values)} layout="vertical">
                    <Space align="baseline">
                      <Form.Item
                        name="title"
                        rules={[{ required: true, message: 'Nhap ten bai hoc!' }]}
                      >
                        <Input placeholder="Ten bai hoc..." />
                      </Form.Item>
                      <Form.Item name="videoUrl">
                        <Input placeholder="Link Video (neu co)..." />
                      </Form.Item>
                      <Button type="dashed" htmlType="submit">
                        Them Bai hoc
                      </Button>
                    </Space>
                  </Form>
                </div>
              </Panel>
            ))}
          </Collapse>
        </div>
      )}
    </div>
  );
};

export default CreateCourse1;
