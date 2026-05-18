package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.Semester;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SemesterRepository extends JpaRepository<Semester, Long> {

    // Thêm dòng này để Spring Boot biết cách tìm Học kỳ đang kích hoạt (Màu đỏ sẽ biến mất)
    List<Semester> findByIsActiveTrue();

}