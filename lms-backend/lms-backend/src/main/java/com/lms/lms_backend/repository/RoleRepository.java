package com.lms.lms_backend.repository;

import com.lms.lms_backend.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {
    Role findByName(String name); // Lệnh này giúp Spring Boot tìm đúng quyền Học viên
}
