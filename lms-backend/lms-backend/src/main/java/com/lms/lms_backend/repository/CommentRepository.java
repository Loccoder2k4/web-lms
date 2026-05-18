package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    // Lấy tất cả comment của một khóa học mà KHÔNG CÓ cha (tức là các comment gốc)
    List<Comment> findByCourseIdAndParentIsNull(Long courseId);
}