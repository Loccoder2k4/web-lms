import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Divider,
  Empty,
  Form,
  Image,
  Input,
  List,
  Space,
  Spin,
  Tag,
  Typography,
  Upload,
  message,
} from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { api, getApiErrorMessage, getApiUrlValue } from '../../lib/api';
import { getStoredUser } from '../../lib/auth';
import { useLanguage } from '../../i18n/LanguageContext';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

const isImageUrl = (url = '') => /\.(png|jpe?g|gif|webp|bmp)$/i.test(url.split('?')[0]);

const Forum = () => {
  const navigate = useNavigate();
  const currentUser = getStoredUser();
  const { locale } = useLanguage();
  const [examPosts, setExamPosts] = useState([]);
  const [myExamPosts, setMyExamPosts] = useState([]);
  const [loadingExamPosts, setLoadingExamPosts] = useState(false);
  const [submittingExamPost, setSubmittingExamPost] = useState(false);
  const [examFileList, setExamFileList] = useState([]);
  const [examForm] = Form.useForm();

  const copy =
    locale === 'en'
      ? {
          title: 'Past Exam Library',
          subtitle: 'Submit past exam images or files. Approved posts are visible to everyone.',
          examTitle: 'Past exam papers',
          examSubtitle: 'Share old tests, scanned papers, or images. Posts are visible after admin approval.',
          approvedExams: 'Approved papers',
          submitExam: 'Submit a past exam',
          submitExamHint: 'Your post will be pending until an administrator approves it.',
          examPostTitle: 'Title',
          examPostTitleRequired: 'Please enter a title.',
          examPostTitlePlaceholder: 'Example: Midterm exam 2024',
          examDescription: 'Description',
          examDescriptionPlaceholder: 'Add year, class, lecturer, or useful notes...',
          examFile: 'Exam image or file',
          examFileRequired: 'Please choose a file.',
          chooseFile: 'Choose file',
          sendForReview: 'Send for review',
          submitExamSuccess: 'Post sent for admin approval.',
          submitExamError: 'Unable to submit this post',
          loadExamError: 'Unable to load past exam posts',
          emptyExams: 'No approved past exams yet',
          mySubmissions: 'My submissions',
          pending: 'Pending review',
          approved: 'Approved',
          rejected: 'Rejected',
        }
      : {
          title: 'Kho de kiem tra cu',
          subtitle: 'Dang anh/file de kiem tra cac nam truoc. Bai da duyet se hien thi cho moi nguoi xem.',
          examTitle: 'Kho de kiem tra cu',
          examSubtitle: 'Chia se de kiem tra cac nam truoc bang anh scan hoac file. Bai se hien thi sau khi quan tri vien duyet.',
          approvedExams: 'De da duoc duyet',
          submitExam: 'Gui de kiem tra cu',
          submitExamHint: 'Bai cua ban se o trang thai cho duyet den khi quan tri vien xac nhan.',
          examPostTitle: 'Tieu de',
          examPostTitleRequired: 'Vui long nhap tieu de.',
          examPostTitlePlaceholder: 'VD: De giua ky nam 2024',
          examDescription: 'Mo ta',
          examDescriptionPlaceholder: 'Ghi nam, lop, giang vien hoac ghi chu huu ich...',
          examFile: 'Anh/file de kiem tra',
          examFileRequired: 'Vui long chon file.',
          chooseFile: 'Chon file',
          sendForReview: 'Gui cho quan tri vien duyet',
          submitExamSuccess: 'Da gui bai cho quan tri vien duyet.',
          submitExamError: 'Khong the gui bai',
          loadExamError: 'Khong the tai kho de kiem tra',
          emptyExams: 'Chua co de kiem tra nao duoc duyet',
          mySubmissions: 'Bai toi da gui',
          pending: 'Cho duyet',
          approved: 'Da duyet',
          rejected: 'Tu choi',
        };

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    loadExamPosts();
  }, []);

  const loadExamPosts = async () => {
    setLoadingExamPosts(true);

    try {
      const [approvedData, myData] = await Promise.all([
        api.get('/api/forum-exam-posts/approved'),
        api.get('/api/forum-exam-posts/my'),
      ]);
      setExamPosts(Array.isArray(approvedData) ? approvedData : []);
      setMyExamPosts(Array.isArray(myData) ? myData : []);
    } catch {
      message.error(copy.loadExamError);
      setExamPosts([]);
      setMyExamPosts([]);
    } finally {
      setLoadingExamPosts(false);
    }
  };

  const handleSubmitExamPost = async (values) => {
    if (examFileList.length === 0) {
      message.error(copy.examFileRequired);
      return;
    }

    setSubmittingExamPost(true);

    try {
      const fileToUpload = examFileList[0].originFileObj || examFileList[0];
      const formData = new FormData();
      formData.append('file', fileToUpload);

      const uploadResponse = await api.upload('/api/files/upload', formData);
      const fileUrl = getApiUrlValue(uploadResponse);

      if (!fileUrl) {
        throw new Error('Khong nhan duoc duong dan tep tai len');
      }

      await api.post(
        '/api/forum-exam-posts',
        {
          title: values.title,
          description: values.description,
          fileUrl,
          fileName: fileToUpload.name,
        },
      );

      message.success(copy.submitExamSuccess);
      examForm.resetFields();
      setExamFileList([]);
      await loadExamPosts();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.submitExamError));
    } finally {
      setSubmittingExamPost(false);
    }
  };

  const renderStatusTag = (status) => {
    if (status === 'APPROVED') {
      return <Tag color="green">{copy.approved}</Tag>;
    }

    if (status === 'REJECTED') {
      return <Tag color="red">{copy.rejected}</Tag>;
    }

    return <Tag color="gold">{copy.pending}</Tag>;
  };

  const renderExamPost = (post, showStatus = false) => (
    <List.Item
      actions={[
        <Button key="open" type="link" href={post.fileUrl} target="_blank">
          {post.fileName || copy.chooseFile}
        </Button>,
      ]}
    >
      <List.Item.Meta
        avatar={
          isImageUrl(post.fileUrl) ? (
            <Image
              src={post.fileUrl}
              width={64}
              height={64}
              style={{ objectFit: 'cover', borderRadius: 8 }}
            />
          ) : null
        }
        title={
          <Space wrap>
            <Text strong>{post.title}</Text>
            {showStatus && renderStatusTag(post.status)}
          </Space>
        }
        description={
          <Space direction="vertical" size={2}>
            {post.description && <Text>{post.description}</Text>}
            <Text type="secondary">
              {post.submittedBy?.fullName || post.submittedBy?.email || ''}
            </Text>
          </Space>
        }
      />
    </List.Item>
  );

  return (
    <div style={{ padding: '30px', maxWidth: '1100px', margin: '0 auto' }}>
      <Card
        title={<Title level={3} style={{ margin: 0 }}>{copy.title}</Title>}
      >
            <Paragraph type="secondary">{copy.subtitle}</Paragraph>
            <Paragraph type="secondary">{copy.examSubtitle}</Paragraph>

            <Title level={5}>{copy.approvedExams}</Title>
            {loadingExamPosts ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <Spin />
              </div>
            ) : examPosts.length > 0 ? (
              <List dataSource={examPosts} renderItem={(post) => renderExamPost(post)} />
            ) : (
              <Empty description={copy.emptyExams} image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}

            <Divider />

            <Title level={5}>{copy.submitExam}</Title>
            <Alert
              type="info"
              showIcon
              message={copy.submitExamHint}
              style={{ marginBottom: 16 }}
            />
            <Form form={examForm} layout="vertical" onFinish={handleSubmitExamPost}>
              <Form.Item
                name="title"
                label={copy.examPostTitle}
                rules={[{ required: true, message: copy.examPostTitleRequired }]}
              >
                <Input placeholder={copy.examPostTitlePlaceholder} />
              </Form.Item>
              <Form.Item name="description" label={copy.examDescription}>
                <TextArea rows={3} placeholder={copy.examDescriptionPlaceholder} />
              </Form.Item>
              <Form.Item
                label={copy.examFile}
                required
                validateStatus={examFileList.length === 0 ? undefined : 'success'}
              >
                <Upload
                  beforeUpload={(file) => {
                    setExamFileList([file]);
                    return false;
                  }}
                  fileList={examFileList}
                  onRemove={() => setExamFileList([])}
                  maxCount={1}
                >
                  <Button icon={<UploadOutlined />}>{copy.chooseFile}</Button>
                </Upload>
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={submittingExamPost}>
                {copy.sendForReview}
              </Button>
            </Form>

            {myExamPosts.length > 0 && (
              <>
                <Divider />
                <Title level={5}>{copy.mySubmissions}</Title>
                <List
                  dataSource={myExamPosts}
                  renderItem={(post) => renderExamPost(post, true)}
                />
              </>
            )}
      </Card>
    </div>
  );
};

export default Forum;
