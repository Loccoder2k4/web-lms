package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.CourseClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseClassRepository extends JpaRepository<CourseClass, Long> {
    List<CourseClass> findByClassroomIdAndSemesterId(Long classroomId, Long semesterId);
    List<CourseClass> findByTeacherIdAndSemesterId(Long teacherId, Long semesterId);
    boolean existsByCourseIdAndTeacherId(Long courseId, Long teacherId);
    boolean existsByCourseIdAndTeacherIdAndClassroomId(Long courseId, Long teacherId, Long classroomId);
}
