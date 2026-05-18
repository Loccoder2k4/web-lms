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

import java.util.LinkedHashSet;
import java.util.Set;

@RestController
@RequestMapping("/api/admin/enrollments")
public class AdminEnrollmentController {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;

    public AdminEnrollmentController(UserRepository userRepository,
                                     CourseRepository courseRepository,
                                     AuthenticatedUserService authenticatedUserService,
                                     CourseAccessService courseAccessService) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
    }

    @PostMapping("/add")
    public ResponseEntity<?> addEnrollment(@RequestParam(required = false) Long studentId,
                                           @RequestParam(required = false) Long courseId) {
        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.isAdmin(currentUser)) {
            return ApiResponses.forbidden("Chi Quan tri vien moi duoc ghi danh hoc vien!");
        }

        if (studentId == null || courseId == null) {
            return ApiResponses.badRequest("Du lieu ghi danh khong hop le!");
        }

        User student = userRepository.findById(studentId).orElse(null);
        Course course = courseRepository.findById(courseId).orElse(null);

        if (student == null || course == null) {
            return ApiResponses.badRequest("Hoc vien hoac mon hoc khong ton tai!");
        }

        if (!courseAccessService.isStudent(student)) {
            return ApiResponses.badRequest("Nguoi duoc ghi danh khong phai hoc vien!");
        }

        Classroom classroom = student.getClassroom();
        if (classroom == null) {
            return ApiResponses.badRequest("Hoc vien chua duoc xep lop hanh chinh!");
        }

        Set<Classroom> classrooms = course.getClassrooms() == null
                ? new LinkedHashSet<>()
                : new LinkedHashSet<>(course.getClassrooms());

        boolean alreadyAssigned = classrooms.stream()
                .anyMatch((existingClassroom) -> existingClassroom.getId().equals(classroom.getId()));

        if (alreadyAssigned) {
            return ApiResponses.ok("Hoc vien nay da co quyen vao mon hoc roi!", java.util.Map.of("alreadyEnrolled", true));
        }

        classrooms.add(classroom);
        course.setPublic(false);
        course.setClassrooms(classrooms);
        courseRepository.save(course);

        return ApiResponses.ok("Ghi danh hoc vien vao mon hoc thanh cong!", java.util.Map.of("alreadyEnrolled", false));
    }
}
