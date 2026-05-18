package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByLessonIdOrderByCreatedAtDesc(Long lessonId);

    List<Quiz> findByIsPublishedTrueAndLesson_Chapter_Course_IdInOrderByCloseAtAsc(List<Long> courseIds);
}
