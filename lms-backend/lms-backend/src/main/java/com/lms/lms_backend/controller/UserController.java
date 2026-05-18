package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Role;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.RoleRepository;
import com.lms.lms_backend.repository.UserRepository;
import com.lms.lms_backend.security.JwtService;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.service.UserResponseMapper;
import com.lms.lms_backend.util.ApiResponses;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private static final String INVALID_LOGIN_MESSAGE = "Sai email hoac mat khau";
    private static final String AUTH_DEBUG_VERSION = "auth-debug-2026-04-07";
    private static final Logger log = LoggerFactory.getLogger(UserController.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UserResponseMapper userResponseMapper;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;

    public UserController(UserRepository userRepository,
                          RoleRepository roleRepository,
                          PasswordEncoder passwordEncoder,
                          JwtService jwtService,
                          UserResponseMapper userResponseMapper,
                          AuthenticatedUserService authenticatedUserService,
                          CourseAccessService courseAccessService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.userResponseMapper = userResponseMapper;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
    }

    @GetMapping("/admin")
    public ResponseEntity<?> getAllUsersForAdmin() {
        User adminUser = authenticatedUserService.getCurrentUser();

        if (!courseAccessService.isAdmin(adminUser)) {
            return ApiResponses.forbidden("Tu choi truy cap: chi Quan tri vien moi co quyen lay du lieu nay!");
        }

        return ResponseEntity.ok(getSafeUsers());
    }

    @Deprecated
    @GetMapping("/admin/{callerId}")
    public ResponseEntity<?> getAllUsers(@PathVariable Long callerId) {
        return getAllUsersForAdmin();
    }

    @PostMapping("/admin/create")
    public ResponseEntity<?> createUserByAdmin(@RequestBody(required = false) User newUser) {
        try {
            User adminUser = authenticatedUserService.getCurrentUser();
            if (!courseAccessService.isAdmin(adminUser)) {
                return ApiResponses.forbidden("Loi bao mat: chi Quan tri vien moi duoc tao tai khoan!");
            }

            return createUserInternal(newUser);
        } catch (DataIntegrityViolationException exception) {
            return ApiResponses.badRequest("Email nay da duoc dang ky!");
        } catch (Exception exception) {
            log.error("Admin create user failed", exception);
            return ApiResponses.internalServerError("Tao tai khoan that bai do loi may chu.");
        }
    }

    @Deprecated
    @PostMapping("/create-by-admin/{adminId}")
    public ResponseEntity<?> createUserByAdmin(@PathVariable Long adminId,
                                               @RequestBody(required = false) User newUser) {
        return createUserByAdmin(newUser);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody(required = false) Map<String, String> loginRequest) {
        try {
            if (loginRequest == null) {
                return ApiResponses.badRequest(INVALID_LOGIN_MESSAGE);
            }

            String normalizedEmail = normalizeEmail(loginRequest.get("email"));
            String rawPassword = loginRequest.get("password");

            if (!hasText(normalizedEmail) || !hasText(rawPassword)) {
                return ApiResponses.badRequest(INVALID_LOGIN_MESSAGE);
            }

            User user = userRepository.findByEmailIgnoreCase(normalizedEmail);
            if (user == null || !hasText(user.getPassword())
                    || !passwordEncoder.matches(rawPassword, user.getPassword())) {
                return ApiResponses.badRequest(INVALID_LOGIN_MESSAGE);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("token", jwtService.generateToken(user));
            response.put("user", userResponseMapper.toSafeUserResponse(user));
            response.put("serverVersion", AUTH_DEBUG_VERSION);
            return ResponseEntity.ok()
                    .header("X-LMS-Backend-Version", AUTH_DEBUG_VERSION)
                    .body(response);
        } catch (Exception exception) {
            log.error("Login failed for request {}", loginRequest, exception);
            return ResponseEntity.internalServerError()
                    .header("X-LMS-Backend-Version", AUTH_DEBUG_VERSION)
                    .body(ApiResponses.messageBody(resolveLoginServerErrorMessage(exception)));
        }
    }

    private ResponseEntity<?> createUserInternal(User newUser) {
        if (newUser == null) {
            return ApiResponses.badRequest("Du lieu nguoi dung khong hop le!");
        }

        String normalizedEmail = normalizeEmail(newUser.getEmail());
        if (!hasText(normalizedEmail)) {
            return ApiResponses.badRequest("Email khong duoc de trong!");
        }

        if (!hasText(newUser.getPassword())) {
            return ApiResponses.badRequest("Mat khau khong duoc de trong!");
        }

        if (userRepository.findByEmailIgnoreCase(normalizedEmail) != null) {
            return ApiResponses.badRequest("Email nay da duoc dang ky!");
        }

        newUser.setEmail(normalizedEmail);
        newUser.setPassword(passwordEncoder.encode(newUser.getPassword()));

        if (newUser.getRole() == null) {
            Role defaultRole = roleRepository.findByName("ROLE_STUDENT");
            if (defaultRole == null) {
                return ApiResponses.internalServerError("Loi server: chua cai dat role mac dinh trong database.");
            }
            newUser.setRole(defaultRole);
        }

        User savedUser = userRepository.save(newUser);
        return ResponseEntity.ok(userResponseMapper.toSafeUserResponse(savedUser));
    }

    private List<Map<String, Object>> getSafeUsers() {
        return userRepository.findAll()
                .stream()
                .map(userResponseMapper::toSafeUserResponse)
                .toList();
    }

    private String normalizeEmail(String email) {
        if (email == null) {
            return null;
        }

        return email.trim().toLowerCase(Locale.ROOT);
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private String resolveLoginServerErrorMessage(Exception exception) {
        if (exception instanceof DataAccessException) {
            return "Dang nhap that bai: khong ket noi duoc co so du lieu.";
        }

        String message = exception.getMessage();
        if (message != null) {
            String normalizedMessage = message.toLowerCase(Locale.ROOT);
            if (normalizedMessage.contains("bcrypt")) {
                return "Dang nhap that bai: mat khau luu trong database khong dung dinh dang BCrypt.";
            }
            if (normalizedMessage.contains("jwt")
                    || normalizedMessage.contains("sign")
                    || normalizedMessage.contains("secret")
                    || normalizedMessage.contains("key")) {
                return "Dang nhap that bai: cau hinh JWT tren may chu dang loi.";
            }
        }

        Throwable rootCause = exception;
        while (rootCause.getCause() != null && rootCause.getCause() != rootCause) {
            rootCause = rootCause.getCause();
        }

        String rootMessage = rootCause.getMessage();
        if (hasText(rootMessage)) {
            return "Dang nhap that bai: "
                    + rootCause.getClass().getSimpleName()
                    + " - "
                    + rootMessage;
        }

        return "Dang nhap that bai: " + rootCause.getClass().getSimpleName();
    }
}
