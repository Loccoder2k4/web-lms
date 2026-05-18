package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.QuizAttempt;
import com.lms.lms_backend.entity.QuizAttemptStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByQuizIdOrderByStartedAtDesc(Long quizId);

    List<QuizAttempt> findByQuizIdAndStudentIdOrderByStartedAtDesc(Long quizId, Long studentId);

    Optional<QuizAttempt> findFirstByQuizIdAndStudentIdAndStatusOrderByStartedAtDesc(
            Long quizId,
            Long studentId,
            QuizAttemptStatus status
    );

    Optional<QuizAttempt> findFirstByQuizIdAndStudentIdOrderByStartedAtDesc(Long quizId, Long studentId);

    long countByQuizIdAndStudentId(Long quizId, Long studentId);

    long countByStudentIdAndStatus(Long studentId, QuizAttemptStatus status);

    List<QuizAttempt> findTop5ByStudentIdAndSubmittedAtIsNotNullOrderBySubmittedAtDesc(Long studentId);

    List<QuizAttempt> findByStudentIdAndStatus(Long studentId, QuizAttemptStatus status);
}
