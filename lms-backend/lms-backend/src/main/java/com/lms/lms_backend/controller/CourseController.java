package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Classroom;
import com.lms.lms_backend.entity.Course;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.CourseRepository;
import com.lms.lms_backend.repository.UserRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;

    public CourseController(CourseRepository courseRepository,
                            UserRepository userRepository,
                            AuthenticatedUserService authenticatedUserService,
                            CourseAccessService courseAccessService) {
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
    }

    @GetMapping("/classified/me")
    public ResponseEntity<?> getMyClassifiedCourses() {
        User currentUser = authenticatedUserService.getCurrentUser();
        return ResponseEntity.ok(buildClassifiedCoursesResponse(currentUser));
    }

    @Deprecated
    @GetMapping("/classified/{userId}")
    public ResponseEntity<?> getClassifiedCourses(@PathVariable Long userId) {
        User currentUser = authenticatedUserService.getCurrentUser();
        // Legacy compatibility wrapper. Caller identity now always comes from JWT.
        return ResponseEntity.ok(buildClassifiedCoursesResponse(currentUser));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Course> getCourseDetail(@PathVariable Long id) {
        return courseRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/students")
    public ResponseEntity<?> getCourseStudents(@PathVariable Long id) {
        Course course = courseRepository.findById(id).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (course == null) {
            return ApiResponses.badRequest("Invalid course");
        }

        if (courseAccessService.isStudent(currentUser)) {
            if (!courseAccessService.canAccessCourse(currentUser, course)) {
                return ApiResponses.forbidden("Ban khong co quyen xem danh sach hoc vien");
            }

            return ResponseEntity.ok(List.of(currentUser));
        }

        if (!courseAccessService.canViewAllStudents(currentUser, course)) {
            return ApiResponses.forbidden("Ban khong co quyen xem danh sach hoc vien");
        }

        if (course.getClassrooms() == null || course.getClassrooms().isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        Map<Long, User> uniqueStudents = new LinkedHashMap<>();
        course.getClassrooms().forEach((classroom) ->
                userRepository.findByClassroomIdOrderByStudentCodeAsc(classroom.getId())
                        .forEach((student) -> uniqueStudents.put(student.getId(), student))
        );

        return ResponseEntity.ok(new ArrayList<>(uniqueStudents.values()));
    }

    @PostMapping
    public ResponseEntity<?> createCourse(@RequestBody(required = false) Course course) {
        User currentUser = authenticatedUserService.getCurrentUser();

        if (!courseAccessService.isAdmin(currentUser) && !courseAccessService.isTeacher(currentUser)) {
            return ApiResponses.forbidden("Ban khong co quyen tao khoa hoc!");
        }

        if (course == null || !hasText(course.getTitle())) {
            return ApiResponses.badRequest("Du lieu khoa hoc khong hop le!");
        }

        if (courseAccessService.isTeacher(currentUser)) {
            if (course.getTeacher() != null
                    && course.getTeacher().getId() != null
                    && !currentUser.getId().equals(course.getTeacher().getId())) {
                return ApiResponses.forbidden("Ban khong the tao khoa hoc cho giang vien khac!");
            }

            course.setTeacher(currentUser);
        } else if (course.getTeacher() != null && course.getTeacher().getId() != null) {
            User teacher = userRepository.findById(course.getTeacher().getId()).orElse(null);
            if (teacher == null) {
                return ApiResponses.badRequest("Giang vien khong ton tai!");
            }
            course.setTeacher(teacher);
        }

        return ResponseEntity.ok(courseRepository.save(course));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        Course course = courseRepository.findById(id).orElse(null);
        if (course == null) {
            return ApiResponses.notFound("Khong tim thay khoa hoc!");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canManageCourse(currentUser, course)) {
            return ApiResponses.forbidden("Ban khong co quyen xoa khoa hoc nay!");
        }

        courseRepository.delete(course);
        return ApiResponses.okMessage("Da xoa khoa hoc thanh cong!");
    }

    @GetMapping
    public ResponseEntity<List<Course>> getAllCourses() {
        return ResponseEntity.ok(courseRepository.findAll());
    }

    @PutMapping("/{id}/settings")
    public ResponseEntity<?> updateCourseSettings(@PathVariable Long id, @RequestBody(required = false) Course settings) {
        Course existing = courseRepository.findById(id).orElse(null);
        if (existing == null) {
            return ApiResponses.notFound("Khong tim thay khoa hoc!");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canManageCourse(currentUser, existing)) {
            return ApiResponses.forbidden("Ban khong co quyen cap nhat cai dat khoa hoc nay!");
        }

        if (settings == null) {
            return ApiResponses.badRequest("Du lieu khoa hoc khong hop le!");
        }

        existing.setPublic(settings.isPublic());
        existing.setPublished(settings.isPublished());

        if (settings.getTeacher() != null && settings.getTeacher().getId() != null) {
            if (!courseAccessService.isAdmin(currentUser)
                    && !currentUser.getId().equals(settings.getTeacher().getId())) {
                return ApiResponses.forbidden("Ban khong co quyen thay doi giang vien phu trach!");
            }

            User teacher = userRepository.findById(settings.getTeacher().getId()).orElse(null);
            if (teacher == null) {
                return ApiResponses.badRequest("Giang vien khong ton tai!");
            }
            existing.setTeacher(teacher);
        }

        if (settings.getClassrooms() != null) {
            existing.setClassrooms(settings.getClassrooms());
        }

        return ResponseEntity.ok(courseRepository.save(existing));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCourseInfo(@PathVariable Long id, @RequestBody(required = false) Course courseDetails) {
        Course course = courseRepository.findById(id).orElse(null);
        if (course == null) {
            return ApiResponses.notFound("Khong tim thay khoa hoc!");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canManageCourse(currentUser, course)) {
            return ApiResponses.forbidden("Ban khong co quyen cap nhat khoa hoc nay!");
        }

        if (courseDetails == null || !hasText(courseDetails.getTitle())) {
            return ApiResponses.badRequest("Du lieu khoa hoc khong hop le!");
        }

        course.setTitle(courseDetails.getTitle().trim());
        course.setDescription(courseDetails.getDescription());
        course.setCredits(courseDetails.getCredits());
        course.setPublic(courseDetails.isPublic());

        if (courseDetails.isPublic()) {
            course.setClassrooms(null);
        } else if (courseDetails.getClassrooms() != null) {
            course.setClassrooms(courseDetails.getClassrooms());
        }

        return ResponseEntity.ok(courseRepository.save(course));
    }

    private Map<String, Object> buildClassifiedCoursesResponse(User currentUser) {
        Map<String, Object> response = new HashMap<>();
        response.put("publicCourses", courseRepository.findByIsPublicTrue());

        if (courseAccessService.isAdmin(currentUser)) {
            response.put("privateCourses", courseRepository.findByIsPublicFalse());
        } else if (courseAccessService.isTeacher(currentUser)) {
            response.put("privateCourses", courseRepository.findByTeacherIdAndIsPublicFalse(currentUser.getId()));
        } else if (courseAccessService.isStudent(currentUser) && currentUser.getClassroom() != null) {
            response.put(
                    "privateCourses",
                    courseRepository.findByClassrooms_IdAndIsPublicFalse(currentUser.getClassroom().getId())
            );
        } else {
            response.put("privateCourses", List.of());
        }

        return response;
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
