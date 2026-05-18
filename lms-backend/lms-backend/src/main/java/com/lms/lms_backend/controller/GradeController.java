package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Classroom;
import com.lms.lms_backend.entity.Course;
import com.lms.lms_backend.entity.Grade;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.CourseClassRepository;
import com.lms.lms_backend.repository.CourseRepository;
import com.lms.lms_backend.repository.GradeRepository;
import com.lms.lms_backend.repository.UserRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@RestController
@RequestMapping("/api/grades")
public class GradeController {

    private final GradeRepository gradeRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final CourseClassRepository courseClassRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public GradeController(GradeRepository gradeRepository,
                           UserRepository userRepository,
                           CourseRepository courseRepository,
                           CourseClassRepository courseClassRepository,
                           AuthenticatedUserService authenticatedUserService) {
        this.gradeRepository = gradeRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.courseClassRepository = courseClassRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<?> getGradesByCourse(@PathVariable Long courseId) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Course course = courseRepository.findById(courseId).orElse(null);

        if (course == null) {
            return ApiResponses.badRequest("Du lieu khong hop le!");
        }

        String roleName = authenticatedUserService.getCurrentRoleName();
        if (canViewAllGrades(currentUser, course, roleName)) {
            return ResponseEntity.ok(gradeRepository.findByCourseId(courseId));
        }

        if (isStudent(roleName) && canStudentAccessCourse(currentUser, course)) {
            return ResponseEntity.ok(gradeRepository.findByCourseIdAndStudentId(courseId, currentUser.getId()));
        }

        return ApiResponses.forbidden("Ban khong co quyen xem bang diem nay!");
    }

    @PostMapping("/save")
    public ResponseEntity<?> saveGrade(@RequestParam(required = false) Long courseId,
                                       @RequestParam(required = false) Long studentId,
                                       @RequestParam(required = false) String gradeName,
                                       @RequestParam(required = false) Double score) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Course course = courseId != null ? courseRepository.findById(courseId).orElse(null) : null;
        User student = studentId != null ? userRepository.findById(studentId).orElse(null) : null;

        if (courseId == null || studentId == null || gradeName == null || gradeName.isBlank() || score == null) {
            return ApiResponses.badRequest("Du lieu khong hop le!");
        }

        if (score < 0 || score > 10) {
            return ApiResponses.badRequest("Diem phai nam trong khoang tu 0 den 10!");
        }

        if (course == null || student == null) {
            return ApiResponses.badRequest("Du lieu khong hop le!");
        }

        String roleName = authenticatedUserService.getCurrentRoleName();
        if (!canSaveGrades(currentUser, course, student, roleName)) {
            return ApiResponses.forbidden("Ban khong co quyen nhap diem cho sinh vien nay!");
        }

        String normalizedGradeName = gradeName.trim();
        List<Grade> existingGrades = gradeRepository.findByCourseIdAndStudentId(courseId, studentId);
        Optional<Grade> existingGrade = existingGrades.stream()
                .filter(grade -> grade.getGradeName().equalsIgnoreCase(normalizedGradeName))
                .findFirst();

        Grade grade;
        if (existingGrade.isPresent()) {
            grade = existingGrade.get();
            grade.setScore(score);
        } else {
            grade = new Grade();
            grade.setCourse(course);
            grade.setStudent(student);
            grade.setGradeName(normalizedGradeName);
            grade.setScore(score);
        }

        gradeRepository.save(grade);
        return ApiResponses.okMessage("Da luu diem thanh cong!");
    }

    private boolean canViewAllGrades(User currentUser, Course course, String roleName) {
        return isAdmin(roleName)
                || courseClassRepository.existsByCourseIdAndTeacherId(course.getId(), currentUser.getId())
                || (course.getTeacher() != null && course.getTeacher().getId().equals(currentUser.getId()));
    }

    private boolean canSaveGrades(User currentUser, Course course, User student, String roleName) {
        if (isAdmin(roleName)) {
            return true;
        }

        if (!isTeacher(roleName)) {
            return false;
        }

        if (course.getTeacher() != null && course.getTeacher().getId().equals(currentUser.getId())) {
            return isStudentEnrolledInCourse(student, course);
        }

        Classroom classroom = student.getClassroom();
        if (classroom == null) {
            return false;
        }

        return courseClassRepository.existsByCourseIdAndTeacherIdAndClassroomId(
                course.getId(),
                currentUser.getId(),
                classroom.getId()
        );
    }

    private boolean isStudentEnrolledInCourse(User student, Course course) {
        Classroom classroom = student.getClassroom();
        Set<Classroom> courseClassrooms = course.getClassrooms();

        if (classroom == null || courseClassrooms == null || courseClassrooms.isEmpty()) {
            return false;
        }

        return courseClassrooms.stream()
                .anyMatch(courseClassroom -> courseClassroom.getId().equals(classroom.getId()));
    }

    private boolean canStudentAccessCourse(User currentUser, Course course) {
        if (course.isPublic()) {
            return true;
        }

        Classroom classroom = currentUser.getClassroom();
        Set<Classroom> courseClassrooms = course.getClassrooms();

        if (classroom == null || courseClassrooms == null || courseClassrooms.isEmpty()) {
            return false;
        }

        return courseClassrooms.stream()
                .anyMatch(courseClassroom -> courseClassroom.getId().equals(classroom.getId()));
    }

    private boolean isAdmin(String roleName) {
        return "ROLE_ADMIN".equals(roleName);
    }

    private boolean isTeacher(String roleName) {
        return "ROLE_TEACHER".equals(roleName);
    }

    private boolean isStudent(String roleName) {
        return "ROLE_STUDENT".equals(roleName);
    }
}
