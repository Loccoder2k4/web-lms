package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;


@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {


    List<Course> findByIsPublicTrue();
    List<Course> findByIsPublicFalse();
    List<Course> findByTeacherIdAndIsPublicFalse(Long teacherId);
    List<Course> findByClassrooms_Id(Long classroomId);
    List<Course> findByClassrooms_IdAndIsPublicFalse(Long classroomId);
}
