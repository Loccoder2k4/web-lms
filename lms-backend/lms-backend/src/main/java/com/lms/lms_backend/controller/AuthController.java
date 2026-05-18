package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.UserRepository;
import com.lms.lms_backend.security.AuthUserPrincipal;
import com.lms.lms_backend.service.UserResponseMapper;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final UserResponseMapper userResponseMapper;

    public AuthController(UserRepository userRepository, UserResponseMapper userResponseMapper) {
        this.userRepository = userRepository;
        this.userResponseMapper = userResponseMapper;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal AuthUserPrincipal principal) {
        User user = userRepository.findById(principal.getId()).orElse(null);

        if (user == null) {
            return ApiResponses.unauthorized("Unauthorized");
        }

        return ResponseEntity.ok(userResponseMapper.toSafeUserResponse(user));
    }

    @GetMapping("/me/role")
    public ResponseEntity<?> getCurrentUserRole(@AuthenticationPrincipal AuthUserPrincipal principal) {
        User user = userRepository.findById(principal.getId()).orElse(null);

        if (user == null) {
            return ApiResponses.unauthorized("Unauthorized");
        }

        Map<String, Object> response = new HashMap<>();
        response.put("userId", user.getId());
        response.put("role", userResponseMapper.toSafeRoleResponse(user.getRole()));
        return ResponseEntity.ok(response);
    }
}
