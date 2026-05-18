package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.ForumExamPost;
import com.lms.lms_backend.entity.ForumExamPostStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ForumExamPostRepository extends JpaRepository<ForumExamPost, Long> {
    List<ForumExamPost> findByStatusOrderByCreatedAtDesc(ForumExamPostStatus status);
    List<ForumExamPost> findByCourseIdAndStatusOrderByCreatedAtDesc(Long courseId, ForumExamPostStatus status);
    List<ForumExamPost> findByStatusOrderByCreatedAtAsc(ForumExamPostStatus status);
    List<ForumExamPost> findBySubmittedByIdOrderByCreatedAtDesc(Long submittedById);
}
