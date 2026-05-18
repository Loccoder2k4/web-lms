import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Layout,
  Menu,
  Typography,
  Card,
  Empty,
  Spin,
  Divider,
  message,
  Button,
  List,
  Space,
  Tabs,
  Modal,
  Form,
  Input,
  InputNumber,
  Upload,
  Popconfirm,
  Select,
  Switch,
} from 'antd';
import {
  PlayCircleOutlined,
  FileTextOutlined,
  PlusOutlined,
  UploadOutlined,
  DeleteOutlined,
  EditOutlined,
} from '@ant-design/icons';
import { api, getApiErrorMessage, getApiUrlValue } from '../../lib/api';
import { getStoredUser, isAdmin, isTeacher } from '../../lib/auth';
import DiscussionPanel from '../../components/DiscussionPanel';
import { useLanguage } from '../../i18n/LanguageContext';

const { Content, Sider } = Layout;
const { Title, Text, Paragraph } = Typography;

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const user = getStoredUser();
  const { locale } = useLanguage();

  const copy =
    locale === 'en'
      ? {
          fetchError: 'Unable to load course information',
          chapterUpdated: 'Chapter updated successfully',
          chapterCreated: 'Chapter created successfully',
          chapterSaveError: 'Failed to save chapter',
          lessonUpdated: 'Lesson updated successfully',
          lessonCreated: 'Lesson created successfully',
          lessonSaveError: 'Failed to save lesson',
          courseUpdated: 'Course information updated successfully',
          courseUpdateError: 'Failed to update course information',
          lessonDeleted: 'Lesson deleted',
          lessonDeleteError: 'Failed to delete lesson',
          chapterDeleted: 'Chapter deleted',
          chapterDeleteError: 'Failed to delete chapter',
          draftMode: 'Moved back to draft',
          publishSuccess: 'Course published successfully',
          statusUpdateError: 'Failed to update course status',
          courseNotFound: 'Course not found',
          courseContent: 'Course content',
          folderLabel: 'Folder',
          addLesson: 'Add lesson',
          addChapter: 'Add new chapter',
          tabContent: 'Lesson Content',
          tabSettings: 'Settings & Publish',
          lessonDiscussionTitle: 'Lesson discussion',
          lessonDiscussionPlaceholder: 'Ask a question about this lesson...',
          lessonDiscussionEmpty: 'No comments for this lesson yet.',
          lessonDiscussionLoadError: 'Unable to load lesson discussion',
          lessonDiscussionPostSuccess: 'Comment posted successfully',
          lessonDiscussionPostError: 'Unable to post lesson comment',
          noLessonSelected: 'No lesson available yet. Please select or create one.',
          noVideo: 'This lesson does not have a video',
          notesTitle: 'Lesson notes',
          notesEmpty: 'No lesson notes have been added yet.',
          resourceTitle: 'Attached resources',
          curriculumTitle: 'Lesson structure',
          curriculumDescription:
            'Add chapters, lessons, and uploaded resources here before publishing the course.',
          emptyChapters: 'No chapters have been added yet.',
          courseStatusTitle: 'Course status',
          published: 'Published',
          draft: 'Draft',
          unpublish: 'Unpublish',
          publishNow: 'Publish now',
          updateCourseTitle: 'Update course information',
          courseName: 'Course title',
          description: 'Description',
          credits: 'Credits',
          courseType: 'Course type',
          publicLabel: 'Shared course',
          privateLabel: 'Private course',
          assignClassrooms: 'Assign classes',
          assignClassroomsPlaceholder: 'Select one or more classes...',
          saveChanges: 'Save changes',
          editChapter: 'Edit chapter title',
          createChapter: 'Create a new chapter',
          chapterName: 'Chapter title',
          chapterRequired: 'Please enter the chapter title.',
          chapterPlaceholder: 'Example: Chapter 1...',
          cancel: 'Cancel',
          update: 'Update',
          saveChapter: 'Save chapter',
          editLesson: 'Edit lesson',
          createLesson: 'Add a new lesson',
          lessonName: 'Lesson title',
          lessonRequired: 'Please enter the lesson title.',
          lessonPlaceholder: 'Example: Lesson 1.1...',
          videoLabel: 'Video link (YouTube)',
          videoPlaceholder: 'Example: https://www.youtube.com/watch?v=xxxxx',
          noteLabel: 'Lesson notes',
          notePlaceholder: 'Enter important notes...',
          attachResource: 'Attach a new resource',
          pickFile: 'Choose a file from your device',
          updateLesson: 'Update lesson',
          saveLesson: 'Save lesson',
          deleteChapterConfirm: 'Delete this entire chapter?',
          deleteLessonConfirm: 'Delete this lesson?',
          noClassrooms: 'No course classes found',
        }
      : {
          fetchError: 'Không thể tải thông tin khóa học',
          chapterUpdated: 'Cập nhật chương thành công',
          chapterCreated: 'Thêm chương thành công',
          chapterSaveError: 'Lỗi khi lưu chương',
          lessonUpdated: 'Cập nhật bài học thành công',
          lessonCreated: 'Thêm bài học thành công',
          lessonSaveError: 'Lỗi khi lưu bài học',
          courseUpdated: 'Cập nhật thông tin môn học thành công',
          courseUpdateError: 'Lỗi khi cập nhật môn học',
          lessonDeleted: 'Đã xóa bài học',
          lessonDeleteError: 'Lỗi khi xóa bài học',
          chapterDeleted: 'Đã xóa chương',
          chapterDeleteError: 'Lỗi khi xóa chương',
          draftMode: 'Đã đưa về bản nháp',
          publishSuccess: 'Xuất bản thành công',
          statusUpdateError: 'Lỗi cập nhật trạng thái',
          courseNotFound: 'Không tìm thấy khóa học',
          courseContent: 'Nội dung bài giảng',
          folderLabel: 'Thư mục',
          addLesson: 'Thêm bài học',
          addChapter: 'Thêm chương mới',
          tabContent: 'Nội dung bài học',
          tabSettings: 'Cài đặt & Xuất bản',
          noLessonSelected: 'Chưa có bài học nào. Hãy chọn hoặc tạo bài học mới.',
          noVideo: 'Bài học này không có video',
          notesTitle: 'Ghi chú bài học',
          notesEmpty: 'Chưa có nội dung ghi chú cho bài học này.',
          resourceTitle: 'Tài liệu đính kèm',
          curriculumTitle: 'Cấu trúc bài học',
          curriculumDescription:
            'Thêm chương, bài học và tài liệu upload tại đây trước khi xuất bản khóa học.',
          emptyChapters: 'Chưa có chương nào.',
          courseStatusTitle: 'Trạng thái khóa học',
          published: 'Đã xuất bản',
          draft: 'Đang soạn thảo',
          unpublish: 'Hủy xuất bản',
          publishNow: 'Xuất bản ngay',
          updateCourseTitle: 'Cập nhật thông tin môn học',
          courseName: 'Tên môn học',
          description: 'Mô tả',
          credits: 'Số tín chỉ',
          courseType: 'Loại bài giảng',
          publicLabel: 'Khóa học chung',
          privateLabel: 'Khóa học riêng',
          assignClassrooms: 'Gán lớp học',
          assignClassroomsPlaceholder: 'Chọn một hoặc nhiều lớp...',
          saveChanges: 'Lưu thay đổi',
          editChapter: 'Sửa tên chương',
          createChapter: 'Tạo chương mới',
          chapterName: 'Tên chương',
          chapterRequired: 'Vui lòng nhập tên chương!',
          chapterPlaceholder: 'VD: Chương 1...',
          cancel: 'Hủy',
          update: 'Cập nhật',
          saveChapter: 'Lưu chương',
          editLesson: 'Sửa bài học',
          createLesson: 'Thêm bài học mới',
          lessonName: 'Tên bài học',
          lessonRequired: 'Vui lòng nhập tên bài học!',
          lessonPlaceholder: 'VD: Bài 1.1...',
          videoLabel: 'Link video (YouTube)',
          videoPlaceholder: 'VD: https://www.youtube.com/watch?v=xxxxx',
          noteLabel: 'Ghi chú bài học',
          notePlaceholder: 'Nhập các lưu ý quan trọng...',
          attachResource: 'Đính kèm tài liệu mới',
          pickFile: 'Chọn file từ máy tính',
          updateLesson: 'Cập nhật bài học',
          saveLesson: 'Lưu bài học',
          deleteChapterConfirm: 'Xóa toàn bộ chương này?',
          deleteLessonConfirm: 'Xóa bài học này?',
          noClassrooms: 'Không có lớp học nào',
        };

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [isChapterModalVisible, setIsChapterModalVisible] = useState(false);
  const [isLessonModalVisible, setIsLessonModalVisible] = useState(false);
  const [editingChapter, setEditingChapter] = useState(null);
  const [editingLesson, setEditingLesson] = useState(null);
  const [activeChapterId, setActiveChapterId] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [classroomList, setClassroomList] = useState([]);
  const [lessonComments, setLessonComments] = useState([]);
  const [lessonCommentsLoading, setLessonCommentsLoading] = useState(false);
  const [lessonCommentSubmitting, setLessonCommentSubmitting] = useState(false);

  const [chapterForm] = Form.useForm();
  const [lessonForm] = Form.useForm();
  const [courseForm] = Form.useForm();

  const canEditCourse =
    isAdmin(user)
    || (isTeacher(user) && course && course.teacher?.id === user?.id);
  const lessonDiscussionText =
    locale === 'en'
      ? {
          title: 'Lesson discussion',
          placeholder: 'Ask a question about this lesson...',
          empty: 'No comments for this lesson yet.',
          loadError: 'Unable to load lesson discussion',
          postSuccess: 'Comment posted successfully',
          postError: 'Unable to post lesson comment',
        }
      : {
          title: 'Thao luan bai hoc',
          placeholder: 'Dat cau hoi hoac de lai nhan xet ve bai hoc...',
          empty: 'Chua co binh luan nao cho bai hoc nay.',
          loadError: 'Khong the tai thao luan bai hoc',
          postSuccess: 'Dang binh luan thanh cong',
          postError: 'Khong the dang binh luan bai hoc',
        };
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetchCourseData();
    fetchClassrooms();
  }, [courseId]);

  useEffect(() => {
    if (!currentLesson?.id) {
      setLessonComments([]);
      return;
    }

    fetchLessonComments(currentLesson.id);
  }, [currentLesson?.id]);

  const fetchClassrooms = async () => {
    try {
      const data = await api.get('/api/classrooms');
      setClassroomList(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchCourseData = async () => {
    setLoading(true);

    try {
      const data = await api.get(`/api/courses/${courseId}`);
      setCourse(data);
      courseForm.setFieldsValue({
        ...data,
        classroomIds: data.classrooms?.map((classroom) => classroom.id) || [],
      });

      if (!currentLesson && data.chapters?.[0]?.lessons?.[0]) {
        setCurrentLesson(data.chapters[0].lessons[0]);
      } else if (currentLesson) {
        const updatedLesson = data.chapters
          ?.flatMap((chapter) => chapter.lessons || [])
          .find((lesson) => lesson.id === currentLesson.id);

        setCurrentLesson(updatedLesson || null);
      }
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.fetchError));
    } finally {
      setLoading(false);
    }
  };

  const fetchLessonComments = async (lessonId) => {
    setLessonCommentsLoading(true);

    try {
      const data = await api.get(`/api/comment-lessons/lesson/${lessonId}`);
      setLessonComments(Array.isArray(data) ? data : []);
    } catch (error) {
      message.error(getApiErrorMessage(error, lessonDiscussionText.loadError));
      setLessonComments([]);
    } finally {
      setLessonCommentsLoading(false);
    }
  };

  const closeChapterModal = () => {
    setIsChapterModalVisible(false);
    setEditingChapter(null);
    chapterForm.resetFields();
  };

  const closeLessonModal = () => {
    setIsLessonModalVisible(false);
    setEditingLesson(null);
    lessonForm.resetFields();
    setFileList([]);
  };

  const handleSaveChapter = async (values) => {
    setSubmitLoading(true);

    try {
      if (editingChapter) {
        await api.put(`/api/chapters/${editingChapter.id}`, values);
        message.success(copy.chapterUpdated);
      } else {
        await api.post(`/api/chapters/course/${courseId}`, values);
        message.success(copy.chapterCreated);
      }

      closeChapterModal();
      fetchCourseData();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.chapterSaveError));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleSaveLesson = async (values) => {
    setSubmitLoading(true);

    try {
      const lessonPayload = {
        title: values.title,
        videoUrl: values.videoUrl,
        content: values.content,
      };

      const savedLesson = editingLesson
        ? await api.put(`/api/lessons/${editingLesson.id}`, lessonPayload)
        : await api.post(
            `/api/lessons/chapter/${activeChapterId}`,
            lessonPayload,
          );

      if (fileList.length > 0) {
        const fileToUpload = fileList[0].originFileObj || fileList[0];
        const formData = new FormData();
        formData.append('file', fileToUpload);

        const uploadResponse = await api.upload('/api/files/upload', formData);
        const uploadedUrl = getApiUrlValue(uploadResponse);

        if (!uploadedUrl) {
          throw new Error('Khong nhan duoc duong dan tep tai len');
        }

        await api.post(`/api/resources/lesson/${savedLesson.id}`, {
          title: fileToUpload.name,
          url: uploadedUrl,
        });
      }

      message.success(
        editingLesson ? copy.lessonUpdated : copy.lessonCreated,
      );
      closeLessonModal();
      fetchCourseData();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.lessonSaveError));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleUpdateCourseInfo = async (values) => {
    try {
      await api.put(`/api/courses/${courseId}`, {
        ...values,
        classrooms: values.classroomIds?.map((id) => ({ id })) || [],
      });

      message.success(copy.courseUpdated);
      fetchCourseData();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.courseUpdateError));
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    try {
      await api.delete(`/api/lessons/${lessonId}`);
      if (currentLesson?.id === lessonId) {
        setCurrentLesson(null);
      }
      message.success(copy.lessonDeleted);
      fetchCourseData();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.lessonDeleteError));
    }
  };

  const handleDeleteChapter = async (chapterId) => {
    try {
      await api.delete(`/api/chapters/${chapterId}`);
      message.success(copy.chapterDeleted);
      fetchCourseData();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.chapterDeleteError));
    }
  };

  const togglePublished = async () => {
    try {
      await api.put(`/api/courses/${course.id}/settings`, {
        ...course,
        published: !course.published,
      });

      message.success(course.published ? copy.draftMode : copy.publishSuccess);
      fetchCourseData();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.statusUpdateError));
    }
  };

  const handleSubmitLessonComment = async ({ content, parentId }) => {
    if (!currentLesson?.id) {
      return;
    }

    setLessonCommentSubmitting(true);

    try {
      await api.post(
        `/api/comment-lessons/lesson/${currentLesson.id}`,
        { content },
        { params: { parentId } },
      );
      message.success(lessonDiscussionText.postSuccess);
      await fetchLessonComments(currentLesson.id);
    } catch (error) {
      message.error(getApiErrorMessage(error, lessonDiscussionText.postError));
      throw error;
    } finally {
      setLessonCommentSubmitting(false);
    }
  };

  const openEditChapter = (chapter, event) => {
    event.stopPropagation();
    setEditingChapter(chapter);
    chapterForm.setFieldsValue({ title: chapter.title });
    setIsChapterModalVisible(true);
  };

  const openEditLesson = (lesson, event) => {
    event.stopPropagation();
    setEditingLesson(lesson);
    lessonForm.setFieldsValue({
      title: lesson.title,
      videoUrl: lesson.videoUrl,
      content: lesson.content,
    });
    setIsLessonModalVisible(true);
  };

  const getEmbedUrl = (url) => {
    if (!url) {
      return '';
    }

    if (url.includes('watch?v=')) {
      return url.replace('watch?v=', 'embed/').split('&')[0];
    }

    if (url.includes('youtu.be/')) {
      return url.replace('youtu.be/', 'youtube.com/embed/');
    }

    return url;
  };

  if (loading) {
    return (
      <Spin
        size="large"
        style={{ display: 'block', margin: '100px auto', textAlign: 'center' }}
      />
    );
  }

  if (!course) {
    return <Empty description={copy.courseNotFound} style={{ marginTop: '100px' }} />;
  }

  const safeCourse = typeof course === 'object' && course !== null ? course : {};
  const chapters = Array.isArray(safeCourse.chapters) ? safeCourse.chapters : [];
  const selectedLessonKeys = currentLesson?.id ? [String(currentLesson.id)] : [];

  return (
    <Layout style={{ minHeight: 'calc(100vh - 80px)', background: '#fff' }}>
      <Sider
        width={350}
        theme="light"
        style={{ borderRight: '1px solid #f0f0f0', overflowY: 'auto' }}
      >
        <div
          style={{
            padding: '20px',
            borderBottom: '1px solid #f0f0f0',
            backgroundColor: '#fafafa',
          }}
        >
          <Title level={4} style={{ margin: 0, color: '#002140' }}>
            {safeCourse.title || copy.courseNotFound}
          </Title>
          <Text type="secondary">{copy.courseContent}</Text>
        </div>

        <Menu
          mode="inline"
          defaultOpenKeys={chapters.map((chapter) => `ch-${chapter.id}`)}
          selectedKeys={selectedLessonKeys}
          style={{ borderRight: 'none' }}
        >
          {chapters.map((chapter) => (
            <Menu.SubMenu
              key={`ch-${chapter.id}`}
              title={
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '100%',
                    paddingRight: '20px',
                  }}
                >
                  <Text strong>{copy.folderLabel} {chapter.title}</Text>
                </div>
              }
            >
              {(Array.isArray(chapter.lessons) ? chapter.lessons : []).map((lesson) => (
                <Menu.Item
                  key={lesson.id}
                  onClick={() => setCurrentLesson(lesson)}
                  style={{ paddingRight: '10px' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>
                      <PlayCircleOutlined /> {lesson.title}
                    </span>
                  </div>
                </Menu.Item>
              ))}
            </Menu.SubMenu>
          ))}
        </Menu>
      </Sider>

      <Content
        style={{
          padding: '30px',
          backgroundColor: '#f5f7fa',
          overflowY: 'auto',
        }}
      >
        <Tabs
          defaultActiveKey="1"
          items={[
            {
              key: '1',
              label: copy.tabContent,
              children: currentLesson ? (
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                  <Card
                    bordered={false}
                    style={{
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    }}
                  >
                    <Title level={3} style={{ marginTop: 0 }}>
                      {currentLesson.title}
                    </Title>

                    <div
                      style={{
                        position: 'relative',
                        paddingTop: '56.25%',
                        marginBottom: '24px',
                        backgroundColor: '#000',
                        borderRadius: '8px',
                        overflow: 'hidden',
                      }}
                    >
                      {currentLesson.videoUrl ? (
                        <iframe
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                          }}
                          src={getEmbedUrl(currentLesson.videoUrl)}
                          title={currentLesson.title}
                          frameBorder="0"
                          allowFullScreen
                        />
                      ) : (
                        <div
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column',
                            color: '#fff',
                          }}
                        >
                          <FileTextOutlined
                            style={{
                              fontSize: '48px',
                              opacity: 0.5,
                              marginBottom: '16px',
                            }}
                          />
                          <Text style={{ color: '#fff', fontSize: '16px' }}>
                            {copy.noVideo}
                          </Text>
                        </div>
                      )}
                    </div>

                    <Divider />

                    <Title level={5}>{copy.notesTitle}</Title>
                    <Paragraph
                      style={{
                        fontSize: '16px',
                        whiteSpace: 'pre-wrap',
                        color: '#595959',
                      }}
                    >
                      {currentLesson.content ||
                        copy.notesEmpty}
                    </Paragraph>

                    {currentLesson.resources?.length > 0 && (
                      <div
                        style={{
                          marginTop: '30px',
                          backgroundColor: '#e6f7ff',
                          padding: '20px',
                          borderRadius: '8px',
                          border: '1px solid #91d5ff',
                        }}
                      >
                        <Title
                          level={5}
                          style={{ marginTop: 0, marginBottom: '16px', color: '#0050b3' }}
                        >
                          {copy.resourceTitle}
                        </Title>
                        <List
                          itemLayout="horizontal"
                          dataSource={currentLesson.resources}
                          renderItem={(item) => (
                            <List.Item>
                              <List.Item.Meta
                                avatar={
                                  <FileTextOutlined
                                    style={{ fontSize: '28px', color: '#1890ff' }}
                                  />
                                }
                                title={
                                  <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ fontSize: '16px', color: '#1890ff' }}
                                  >
                                    {item.title}
                                  </a>
                                }
                              />
                            </List.Item>
                          )}
                        />
                      </div>
                    )}

                    <DiscussionPanel
                      title={lessonDiscussionText.title}
                      comments={lessonComments}
                      loading={lessonCommentsLoading}
                      onSubmit={handleSubmitLessonComment}
                      submitting={lessonCommentSubmitting}
                      emptyText={lessonDiscussionText.empty}
                      inputPlaceholder={lessonDiscussionText.placeholder}
                    />
                  </Card>
                </div>
              ) : (
                <Empty
                  description={copy.noLessonSelected}
                  style={{ marginTop: '100px' }}
                />
              ),
            },
            canEditCourse
              ? {
                  key: '2',
                  label: copy.tabSettings,
                  children: (
                    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                      <Card
                        bordered={false}
                        style={{
                          borderRadius: '12px',
                          marginBottom: '20px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <Title level={4} style={{ margin: 0 }}>
                              {copy.courseStatusTitle}
                            </Title>
                            <Text
                              type={course.published ? 'success' : 'warning'}
                              strong
                            >
                              {course.published
                                ? copy.published
                                : copy.draft}
                            </Text>
                          </div>
                          <Button
                            type={course.published ? 'default' : 'primary'}
                            size="large"
                            onClick={togglePublished}
                          >
                            {course.published ? copy.unpublish : copy.publishNow}
                          </Button>
                        </div>
                      </Card>

                      <Card
                        title={
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '16px',
                            }}
                          >
                            <span>{copy.curriculumTitle}</span>
                            <Button
                              type="primary"
                              ghost
                              icon={<PlusOutlined />}
                              onClick={() => {
                                setEditingChapter(null);
                                chapterForm.resetFields();
                                setIsChapterModalVisible(true);
                              }}
                            >
                              {copy.addChapter}
                            </Button>
                          </div>
                        }
                        style={{
                          borderRadius: '12px',
                          marginBottom: '20px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                        }}
                      >
                        <Paragraph type="secondary">
                          {copy.curriculumDescription}
                        </Paragraph>

                        {chapters.length > 0 ? (
                          <div>
                            {chapters.map((chapter) => {
                              const lessons = Array.isArray(chapter.lessons)
                                ? chapter.lessons
                                : [];

                              return (
                              <div
                                key={chapter.id}
                                style={{ display: 'block', padding: '12px 0' }}
                              >
                                <div
                                  style={{
                                    border: '1px solid #f0f0f0',
                                    borderRadius: '8px',
                                    background: '#fff',
                                  }}
                                >
                                  <div
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      gap: '16px',
                                      padding: '12px 16px',
                                      borderBottom: '1px solid #f0f0f0',
                                    }}
                                  >
                                    <Text strong>{copy.folderLabel} {chapter.title}</Text>
                                    <Space>
                                      <Button
                                        size="small"
                                        icon={<PlusOutlined />}
                                        onClick={() => {
                                          setActiveChapterId(chapter.id);
                                          setEditingLesson(null);
                                          lessonForm.resetFields();
                                          setIsLessonModalVisible(true);
                                        }}
                                      >
                                        {copy.addLesson}
                                      </Button>
                                      <Button
                                        type="text"
                                        icon={<EditOutlined style={{ color: '#1890ff' }} />}
                                        size="small"
                                        onClick={(event) => openEditChapter(chapter, event)}
                                      />
                                      <Popconfirm
                                        title={copy.deleteChapterConfirm}
                                        onConfirm={() => handleDeleteChapter(chapter.id)}
                                      >
                                        <Button
                                          type="text"
                                          danger
                                          icon={<DeleteOutlined />}
                                          size="small"
                                        />
                                      </Popconfirm>
                                    </Space>
                                  </div>

                                  <div style={{ padding: '8px 16px' }}>
                                  {lessons.length > 0 ? (
                                    <div>
                                      {lessons.map((lesson) => (
                                        <div
                                          key={lesson.id}
                                          style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            gap: '12px',
                                            padding: '10px 0',
                                            borderBottom: '1px solid #f5f5f5',
                                          }}
                                        >
                                          <Space align="start">
                                            <PlayCircleOutlined style={{ marginTop: '4px' }} />
                                            <div>
                                              <Text>{lesson.title}</Text>
                                              <div>
                                                <Text type="secondary">
                                                  {lesson.resources?.length > 0
                                                    ? `${copy.resourceTitle}: ${lesson.resources.length}`
                                                    : copy.notesEmpty}
                                                </Text>
                                              </div>
                                            </div>
                                          </Space>
                                          <Space>
                                            <Button
                                              type="text"
                                              icon={<EditOutlined style={{ color: '#1890ff' }} />}
                                              size="small"
                                              onClick={(event) => openEditLesson(lesson, event)}
                                            />
                                            <Popconfirm
                                              title={copy.deleteLessonConfirm}
                                              onConfirm={() => handleDeleteLesson(lesson.id)}
                                            >
                                              <Button
                                                type="text"
                                                danger
                                                icon={<DeleteOutlined />}
                                                size="small"
                                              />
                                            </Popconfirm>
                                          </Space>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <Empty
                                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                                      description={copy.noLessonSelected}
                                    />
                                  )}
                                  </div>
                                </div>
                              </div>
                              );
                            })}
                          </div>
                        ) : (
                          <Empty description={copy.emptyChapters} />
                        )}
                      </Card>

                      <Card
                        title={copy.updateCourseTitle}
                        style={{
                          borderRadius: '12px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                        }}
                      >
                        <Form
                          form={courseForm}
                          layout="vertical"
                          onFinish={handleUpdateCourseInfo}
                        >
                          <Form.Item
                            label={copy.courseName}
                            name="title"
                            rules={[{ required: true }]}
                          >
                            <Input size="large" />
                          </Form.Item>

                          <Form.Item label={copy.description} name="description">
                            <Input.TextArea rows={4} />
                          </Form.Item>

                          <Form.Item label={copy.credits} name="credits">
                            <InputNumber
                              min={1}
                              max={10}
                              size="large"
                              style={{ width: '100%' }}
                            />
                          </Form.Item>

                          <Form.Item
                            label={copy.courseType}
                            name="public"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren={copy.publicLabel}
                              unCheckedChildren={copy.privateLabel}
                            />
                          </Form.Item>

                          <Form.Item noStyle shouldUpdate>
                            {(form) =>
                              !form.getFieldValue('public') ? (
                                <Form.Item
                                  label={copy.assignClassrooms}
                                  name="classroomIds"
                                >
                                  <Select
                                    mode="multiple"
                                    size="large"
                                    placeholder={copy.assignClassroomsPlaceholder}
                                    options={classroomList.map((classroom) => ({
                                      label: classroom.name,
                                      value: classroom.id,
                                    }))}
                                    notFoundContent={copy.noClassrooms}
                                  />
                                </Form.Item>
                              ) : null
                            }
                          </Form.Item>

                          <Button type="primary" htmlType="submit" size="large">
                            {copy.saveChanges}
                          </Button>
                        </Form>
                      </Card>
                    </div>
                  ),
                }
              : null,
          ].filter(Boolean)}
        />
      </Content>

      <Modal
        title={editingChapter ? copy.editChapter : copy.createChapter}
        open={isChapterModalVisible}
        onCancel={closeChapterModal}
        footer={null}
        destroyOnClose
      >
        <Form
          form={chapterForm}
          layout="vertical"
          onFinish={handleSaveChapter}
          style={{ marginTop: '20px' }}
        >
          <Form.Item
            name="title"
            label={copy.chapterName}
            rules={[{ required: true, message: copy.chapterRequired }]}
          >
            <Input size="large" placeholder={copy.chapterPlaceholder} />
          </Form.Item>
          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Button onClick={closeChapterModal} style={{ marginRight: '10px' }}>
              {copy.cancel}
            </Button>
            <Button type="primary" htmlType="submit" loading={submitLoading}>
              {editingChapter ? copy.update : copy.saveChapter}
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={editingLesson ? copy.editLesson : copy.createLesson}
        open={isLessonModalVisible}
        onCancel={closeLessonModal}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={lessonForm}
          layout="vertical"
          onFinish={handleSaveLesson}
          style={{ marginTop: '20px' }}
        >
          <Form.Item
            name="title"
            label={copy.lessonName}
            rules={[{ required: true, message: copy.lessonRequired }]}
          >
            <Input size="large" placeholder={copy.lessonPlaceholder} />
          </Form.Item>
          <Form.Item name="videoUrl" label={copy.videoLabel}>
            <Input size="large" placeholder={copy.videoPlaceholder} />
          </Form.Item>
          <Form.Item name="content" label={copy.noteLabel}>
            <Input.TextArea rows={4} placeholder={copy.notePlaceholder} />
          </Form.Item>
          <Form.Item label={copy.attachResource}>
            <Upload
              beforeUpload={(file) => {
                setFileList([file]);
                return false;
              }}
              fileList={fileList}
              onRemove={() => setFileList([])}
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>{copy.pickFile}</Button>
            </Upload>
          </Form.Item>
          <Form.Item
            style={{ textAlign: 'right', marginBottom: 0, marginTop: '30px' }}
          >
            <Button onClick={closeLessonModal} style={{ marginRight: '10px' }}>
              {copy.cancel}
            </Button>
            <Button type="primary" htmlType="submit" loading={submitLoading}>
              {editingLesson ? copy.updateLesson : copy.saveLesson}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default CourseDetail;
