import React from 'react';
import { Card, Col, Row, Tag, Button } from 'antd';
import { BookOutlined, UserOutlined } from '@ant-design/icons';

const { Meta } = Card;

// Dữ liệu mẫu (Sau này sẽ lấy từ Database MySQL qua Spring Boot)
const sampleCourses = [
  {
    id: 1,
    title: 'An toàn thông tin cơ bản',
    teacher: 'Thầy Nguyễn Đức Lộc',
    image: 'https://api.dicebear.com/7.x/shapes/svg?seed=security',
    tag: 'Mật mã học'
  },
  {
    id: 2,
    title: 'Lập trình React.js xịn xò',
    teacher: 'Gemini AI',
    image: 'https://api.dicebear.com/7.x/shapes/svg?seed=react',
    tag: 'Frontend'
  },
  {
    id: 3,
    title: 'Cơ sở dữ liệu MySQL',
    teacher: 'Admin LMS',
    image: 'https://api.dicebear.com/7.x/shapes/svg?seed=database',
    tag: 'Backend'
  }
];

const CourseList = () => {
  return (
    <div style={{ padding: '30px' }}>
      <h2 style={{ marginBottom: '20px' }}><BookOutlined /> Danh sách khóa học hiện có</h2>
      <Row gutter={[16, 24]}>
        {sampleCourses.map(course => (
          <Col xs={24} sm={12} md={8} key={course.id}>
            <Card
              hoverable
              cover={<img alt="course" src={course.image} style={{ height: 150, objectFit: 'cover' }} />}
              actions={[
                <Button type="primary">Vào học ngay</Button>
              ]}
            >
              <Tag color="blue" style={{ marginBottom: '10px' }}>{course.tag}</Tag>
              <Meta 
                title={course.title} 
                description={<span><UserOutlined /> Giảng viên: {course.teacher}</span>} 
              />
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default CourseList;