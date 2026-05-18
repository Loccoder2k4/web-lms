package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.Grade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GradeRepository extends JpaRepository<Grade, Long> {
    List<Grade> findByCourseIdAndStudentId(Long courseId, Long studentId);

    List<Grade> findByCourseId(Long courseId);

    List<Grade> findByStudentId(Long studentId);
}
