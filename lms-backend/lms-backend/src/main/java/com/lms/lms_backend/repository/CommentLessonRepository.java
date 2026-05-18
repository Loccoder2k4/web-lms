package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.CommentLesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentLessonRepository extends JpaRepository<CommentLesson, Long> {
    List<CommentLesson> findByLessonIdAndParentIsNullOrderByCreatedAtAsc(Long lessonId);
}
