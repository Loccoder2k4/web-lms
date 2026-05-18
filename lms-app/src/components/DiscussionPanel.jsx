import React, { useState } from 'react';
import {
  Avatar,
  Button,
  Card,
  Empty,
  Input,
  List,
  Space,
  Spin,
  Typography,
  message,
} from 'antd';
import { MessageOutlined } from '@ant-design/icons';
import { useLanguage } from '../i18n/LanguageContext';

const { Text, Title } = Typography;
const { TextArea } = Input;

const formatDateTime = (value, locale) => {
  if (!value) {
    return '';
  }

  try {
    return new Date(value).toLocaleString(locale === 'en' ? 'en-US' : 'vi-VN');
  } catch {
    return value;
  }
};

const getAuthorLabel = (author, locale) => {
  if (!author) {
    return locale === 'en' ? 'Unknown user' : 'Nguoi dung';
  }

  return author.fullName || author.email || (locale === 'en' ? 'Unknown user' : 'Nguoi dung');
};

const getAuthorSecondary = (author) => author?.studentCode || author?.role?.name || '';

const CommentItem = ({
  comment,
  onSubmit,
  submitting,
  locale,
  copy,
  level = 0,
}) => {
  const [replyValue, setReplyValue] = useState('');
  const [showReply, setShowReply] = useState(false);

  const handleReply = async () => {
    if (!replyValue.trim()) {
      message.error(copy.emptyError);
      return;
    }

    try {
      await onSubmit({ content: replyValue.trim(), parentId: comment.id });
      setReplyValue('');
      setShowReply(false);
    } catch {
      // Parent handles request error messaging.
    }
  };

  return (
    <div
      style={{
        marginLeft: level > 0 ? 24 : 0,
        borderLeft: level > 0 ? '2px solid #f0f0f0' : 'none',
        paddingLeft: level > 0 ? 16 : 0,
      }}
    >
      <Card size="small" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <Avatar>{getAuthorLabel(comment.author, locale).charAt(0).toUpperCase()}</Avatar>
          <div style={{ flex: 1 }}>
            <Space direction="vertical" size={2} style={{ width: '100%' }}>
              <Space wrap>
                <Text strong>{getAuthorLabel(comment.author, locale)}</Text>
                {getAuthorSecondary(comment.author) && (
                  <Text type="secondary">{getAuthorSecondary(comment.author)}</Text>
                )}
                {comment.createdAt && (
                  <Text type="secondary">{formatDateTime(comment.createdAt, locale)}</Text>
                )}
              </Space>
              <Text style={{ whiteSpace: 'pre-wrap' }}>{comment.content}</Text>
              <Button
                type="link"
                size="small"
                icon={<MessageOutlined />}
                style={{ paddingInline: 0, width: 'fit-content' }}
                onClick={() => setShowReply((value) => !value)}
              >
                {copy.reply}
              </Button>
              {showReply && (
                <div style={{ marginTop: 8 }}>
                  <TextArea
                    rows={2}
                    value={replyValue}
                    onChange={(event) => setReplyValue(event.target.value)}
                    placeholder={copy.replyPlaceholder}
                    style={{ marginBottom: 8 }}
                  />
                  <Space>
                    <Button
                      type="primary"
                      size="small"
                      loading={submitting}
                      onClick={handleReply}
                    >
                      {copy.sendReply}
                    </Button>
                    <Button size="small" onClick={() => setShowReply(false)}>
                      {copy.cancel}
                    </Button>
                  </Space>
                </div>
              )}
            </Space>
          </div>
        </div>
      </Card>

      {comment.replies?.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          onSubmit={onSubmit}
          submitting={submitting}
          locale={locale}
          copy={copy}
          level={level + 1}
        />
      ))}
    </div>
  );
};

const DiscussionPanel = ({
  title,
  comments,
  loading,
  onSubmit,
  submitting,
  emptyText,
  inputPlaceholder,
}) => {
  const { locale } = useLanguage();
  const [value, setValue] = useState('');

  const copy =
    locale === 'en'
      ? {
          post: 'Post',
          reply: 'Reply',
          sendReply: 'Send reply',
          cancel: 'Cancel',
          emptyError: 'Please enter a comment.',
          replyPlaceholder: 'Write a reply...',
        }
      : {
          post: 'Dang',
          reply: 'Tra loi',
          sendReply: 'Gui tra loi',
          cancel: 'Huy',
          emptyError: 'Vui long nhap noi dung binh luan.',
          replyPlaceholder: 'Nhap noi dung tra loi...',
        };

  const handlePost = async () => {
    if (!value.trim()) {
      message.error(copy.emptyError);
      return;
    }

    try {
      await onSubmit({ content: value.trim() });
      setValue('');
    } catch {
      // Parent handles request error messaging.
    }
  };

  return (
    <Card title={<Title level={5} style={{ margin: 0 }}>{title}</Title>} style={{ marginTop: 24 }}>
      <TextArea
        rows={3}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={inputPlaceholder}
        style={{ marginBottom: 12 }}
      />
      <Button type="primary" onClick={handlePost} loading={submitting}>
        {copy.post}
      </Button>

      <div style={{ marginTop: 20 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <Spin />
          </div>
        ) : comments?.length ? (
          <List
            dataSource={comments}
            renderItem={(item) => (
              <CommentItem
                comment={item}
                onSubmit={onSubmit}
                submitting={submitting}
                locale={locale}
                copy={copy}
              />
            )}
          />
        ) : (
          <Empty description={emptyText} image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </div>
    </Card>
  );
};

export default DiscussionPanel;
