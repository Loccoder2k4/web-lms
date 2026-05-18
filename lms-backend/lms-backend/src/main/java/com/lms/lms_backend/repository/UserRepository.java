package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Tìm người dùng theo Email (Dùng cho đăng nhập)
    User findByEmail(String email);
    User findByEmailIgnoreCase(String email);

    // MỚI: Lấy danh sách học viên của một lớp, sắp xếp theo Mã SV (Số thứ tự)
    List<User> findByClassroomIdOrderByStudentCodeAsc(Long classroomId);
}
