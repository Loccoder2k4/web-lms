package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Classroom;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.ClassroomRepository;
import com.lms.lms_backend.repository.UserRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classrooms")
public class ClassroomController {

    private final ClassroomRepository classroomRepository;
    private final UserRepository userRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;

    public ClassroomController(ClassroomRepository classroomRepository,
                               UserRepository userRepository,
                               AuthenticatedUserService authenticatedUserService,
                               CourseAccessService courseAccessService) {
        this.classroomRepository = classroomRepository;
        this.userRepository = userRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
    }

    @GetMapping
    public List<Classroom> getAllClassrooms() {
        return classroomRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createClassroom(@RequestBody(required = false) Classroom classroom) {
        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.isAdmin(currentUser)) {
            return ApiResponses.forbidden("Chi Quan tri vien moi duoc tao lop!");
        }

        if (classroom == null || !hasText(classroom.getName())) {
            return ApiResponses.badRequest("Ten lop khong hop le!");
        }

        try {
            classroom.setName(classroom.getName().trim());
            return ResponseEntity.ok(classroomRepository.save(classroom));
        } catch (Exception exception) {
            return ApiResponses.badRequest("Ten lop da ton tai hoac du lieu khong hop le!");
        }
    }

    @PostMapping("/{classroomId}/add-student")
    public ResponseEntity<?> addStudentToClass(@PathVariable Long classroomId,
                                               @RequestParam(required = false) Long studentId,
                                               @RequestParam(required = false) String studentCode) {
        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.isAdmin(currentUser)) {
            return ApiResponses.forbidden("Chi Quan tri vien moi duoc phan lop cho hoc vien!");
        }

        if (studentId == null || !hasText(studentCode)) {
            return ApiResponses.badRequest("Du lieu phan lop khong hop le!");
        }

        Classroom classroom = classroomRepository.findById(classroomId).orElse(null);
        User student = userRepository.findById(studentId).orElse(null);

        if (classroom == null || student == null) {
            return ApiResponses.badRequest("Lop hoac hoc vien khong ton tai!");
        }

        if (!courseAccessService.isStudent(student)) {
            return ApiResponses.badRequest("Nguoi duoc phan lop khong phai hoc vien!");
        }

        student.setClassroom(classroom);
        student.setStudentCode(studentCode.trim());
        userRepository.save(student);
        return ApiResponses.okMessage("Da phan hoc vien vao lop thanh cong!");
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
