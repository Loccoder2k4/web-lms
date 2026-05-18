import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Empty,
  Image,
  List,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { api, getApiErrorMessage } from '../../lib/api';
import { useLanguage } from '../../i18n/LanguageContext';

const { Paragraph, Text, Title } = Typography;

const isImageUrl = (url = '') => /\.(png|jpe?g|gif|webp|bmp)$/i.test(url.split('?')[0]);

const ForumExamReview = () => {
  const { locale } = useLanguage();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState(null);

  const copy =
    locale === 'en'
      ? {
          title: 'Past exam approvals',
          description:
            'Review student and lecturer submissions before they appear in the forum.',
          loadError: 'Unable to load pending posts',
          approve: 'Approve',
          reject: 'Reject',
          approveSuccess: 'Post approved',
          rejectSuccess: 'Post rejected',
          reviewError: 'Unable to update this post',
          empty: 'No posts waiting for review',
          file: 'Open file',
          course: 'Course',
          submittedBy: 'Submitted by',
          pending: 'Pending review',
        }
      : {
          title: 'Duyet de kiem tra cu',
          description:
            'Kiem tra bai hoc vien/giang vien gui len truoc khi hien thi tren dien dan.',
          loadError: 'Khong the tai danh sach cho duyet',
          approve: 'Duyet',
          reject: 'Tu choi',
          approveSuccess: 'Da duyet bai',
          rejectSuccess: 'Da tu choi bai',
          reviewError: 'Khong the cap nhat bai nay',
          empty: 'Khong co bai nao dang cho duyet',
          file: 'Mo file',
          course: 'Mon hoc',
          submittedBy: 'Nguoi gui',
          pending: 'Cho duyet',
        };

  const loadPosts = async () => {
    setLoading(true);

    try {
      const data = await api.get('/api/forum-exam-posts/pending');
      setPosts(Array.isArray(data) ? data : []);
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.loadError));
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const reviewPost = async (postId, action) => {
    setReviewingId(postId);

    try {
      await api.put(`/api/forum-exam-posts/${postId}/${action}`, {});
      message.success(action === 'approve' ? copy.approveSuccess : copy.rejectSuccess);
      await loadPosts();
    } catch (error) {
      message.error(getApiErrorMessage(error, copy.reviewError));
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <Card>
      <Title level={3} style={{ marginTop: 0 }}>{copy.title}</Title>
      <Paragraph type="secondary">{copy.description}</Paragraph>

      {posts.length > 0 ? (
        <List
          loading={loading}
          dataSource={posts}
          renderItem={(post) => (
            <List.Item
              actions={[
                <Button
                  key="open"
                  href={post.fileUrl}
                  target="_blank"
                >
                  {copy.file}
                </Button>,
                <Button
                  key="approve"
                  type="primary"
                  icon={<CheckOutlined />}
                  loading={reviewingId === post.id}
                  onClick={() => reviewPost(post.id, 'approve')}
                >
                  {copy.approve}
                </Button>,
                <Button
                  key="reject"
                  danger
                  icon={<CloseOutlined />}
                  loading={reviewingId === post.id}
                  onClick={() => reviewPost(post.id, 'reject')}
                >
                  {copy.reject}
                </Button>,
              ]}
            >
              <List.Item.Meta
                avatar={
                  isImageUrl(post.fileUrl) ? (
                    <Image
                      src={post.fileUrl}
                      width={72}
                      height={72}
                      style={{ objectFit: 'cover', borderRadius: 8 }}
                    />
                  ) : null
                }
                title={
                  <Space wrap>
                    <Text strong>{post.title}</Text>
                    <Tag color="gold">{copy.pending}</Tag>
                  </Space>
                }
                description={
                  <Space direction="vertical" size={2}>
                    {post.description && <Text>{post.description}</Text>}
                    <Text type="secondary">
                      {copy.course}: {post.course?.title || ''}
                    </Text>
                    <Text type="secondary">
                      {copy.submittedBy}: {post.submittedBy?.fullName || post.submittedBy?.email || ''}
                    </Text>
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      ) : (
        <Empty description={copy.empty} image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
    </Card>
  );
};

export default ForumExamReview;
