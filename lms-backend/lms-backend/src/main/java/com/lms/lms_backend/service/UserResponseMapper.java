package com.lms.lms_backend.service;

import com.lms.lms_backend.entity.Role;
import com.lms.lms_backend.entity.User;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class UserResponseMapper {

    public Map<String, Object> toSafeUserResponse(User user) {
        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("fullName", user.getFullName());
        response.put("email", user.getEmail());
        response.put("studentCode", user.getStudentCode());
        response.put("role", toSafeRoleResponse(user.getRole()));
        return response;
    }

    public Map<String, Object> toSafeRoleResponse(Role role) {
        if (role == null) {
            return null;
        }

        Map<String, Object> roleData = new HashMap<>();
        roleData.put("id", role.getId());
        roleData.put("name", role.getName());
        return roleData;
    }
}
