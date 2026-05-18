package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Classroom;
import com.lms.lms_backend.entity.Course;
import com.lms.lms_backend.entity.CourseClass;
import com.lms.lms_backend.entity.Semester;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.ClassroomRepository;
import com.lms.lms_backend.repository.CourseClassRepository;
import com.lms.lms_backend.repository.CourseRepository;
import com.lms.lms_backend.repository.SemesterRepository;
import com.lms.lms_backend.repository.UserRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin/course-classes")
public class CourseClassController {

    private final CourseClassRepository courseClassRepository;
    private final CourseRepository courseRepository;
    private final ClassroomRepository classroomRepository;
    private final UserRepository userRepository;
    private final SemesterRepository semesterRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;

    public CourseClassController(CourseClassRepository courseClassRepository,
                                 CourseRepository courseRepository,
                                 ClassroomRepository classroomRepository,
                                 UserRepository userRepository,
                                 SemesterRepository semesterRepository,
                                 AuthenticatedUserService authenticatedUserService,
                                 CourseAccessService courseAccessService) {
        this.courseClassRepository = courseClassRepository;
        this.courseRepository = courseRepository;
        this.classroomRepository = classroomRepository;
        this.userRepository = userRepository;
        this.semesterRepository = semesterRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
    }

    @PostMapping("/assign")
    public ResponseEntity<?> assignCourseToClass(@RequestParam(required = false) Long courseId,
                                                 @RequestParam(required = false) Long classroomId,
                                                 @RequestParam(required = false) Long teacherId,
                                                 @RequestParam(required = false) Long semesterId) {
        if (!isAdminRequest()) {
            return ApiResponses.forbidden("Chi Quan tri vien moi duoc xep lich hoc cho lop!");
        }

        if (courseId == null || classroomId == null || teacherId == null || semesterId == null) {
            return ApiResponses.badRequest("Du lieu xep lich khong hop le!");
        }

        Optional<Course> courseOpt = courseRepository.findById(courseId);
        Optional<Classroom> classOpt = classroomRepository.findById(classroomId);
        Optional<User> teacherOpt = userRepository.findById(teacherId);
        Optional<Semester> semOpt = semesterRepository.findById(semesterId);

        if (courseOpt.isEmpty() || classOpt.isEmpty() || teacherOpt.isEmpty() || semOpt.isEmpty()) {
            return ApiResponses.badRequest("Loi: Du lieu dau vao (Mon, Lop, GV hoac Ky) khong ton tai!");
        }

        if (!courseAccessService.isTeacher(teacherOpt.get())) {
            return ApiResponses.badRequest("Nguoi duoc phan cong khong phai giang vien!");
        }

        CourseClass courseClass = new CourseClass();
        courseClass.setCourse(courseOpt.get());
        courseClass.setClassroom(classOpt.get());
        courseClass.setTeacher(teacherOpt.get());
        courseClass.setSemester(semOpt.get());

        courseClassRepository.save(courseClass);
        return ApiResponses.okMessage("Admin da xep lich hoc thanh cong cho lop!");
    }

    @GetMapping("/student/me")
    public ResponseEntity<?> getStudentCurrentCourses() {
        User currentUser = authenticatedUserService.getCurrentUser();

        if (!courseAccessService.isStudent(currentUser)) {
            return ApiResponses.forbidden("Ban khong co quyen xem danh sach lop hoc nay!");
        }

        try {
            return ResponseEntity.ok(getCurrentStudentClasses(currentUser));
        } catch (IllegalArgumentException exception) {
            return ApiResponses.badRequest(exception.getMessage());
        }
    }

    @Deprecated
    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getStudentCurrentCourses(@PathVariable Long studentId) {
        User currentUser = authenticatedUserService.getCurrentUser();

        if (!courseAccessService.isStudent(currentUser)) {
            return ApiResponses.forbidden("Ban khong co quyen xem danh sach lop hoc nay!");
        }

        try {
            // Legacy compatibility wrapper. Student identity now always comes from JWT.
            return ResponseEntity.ok(getCurrentStudentClasses(currentUser));
        } catch (IllegalArgumentException exception) {
            return ApiResponses.badRequest(exception.getMessage());
        }
    }

    @PostMapping("/semesters/create")
    public ResponseEntity<?> createSemester(@RequestBody(required = false) Semester semester) {
        if (!isAdminRequest()) {
            return ApiResponses.forbidden("Chi Quan tri vien moi duoc tao hoc ky!");
        }

        if (semester == null || !hasText(semester.getName())) {
            return ApiResponses.badRequest("Du lieu hoc ky khong hop le!");
        }

        semester.setName(semester.getName().trim());
        return ResponseEntity.ok(semesterRepository.save(semester));
    }

    @GetMapping("/semesters")
    public ResponseEntity<?> getAllSemesters() {
        if (!isAdminRequest()) {
            return ApiResponses.forbidden("Chi Quan tri vien moi duoc xem danh sach hoc ky!");
        }

        return ResponseEntity.ok(semesterRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCourseClassDetail(@PathVariable Long id) {
        return courseClassRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/teacher/me")
    public ResponseEntity<?> getTeacherCurrentClasses() {
        User currentUser = authenticatedUserService.getCurrentUser();

        if (!courseAccessService.isTeacher(currentUser) && !courseAccessService.isAdmin(currentUser)) {
            return ApiResponses.forbidden("Ban khong co quyen xem danh sach lop hoc nay!");
        }

        try {
            return ResponseEntity.ok(getCurrentTeacherClasses(currentUser));
        } catch (IllegalArgumentException exception) {
            return ApiResponses.badRequest(exception.getMessage());
        }
    }

    @Deprecated
    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<?> getTeacherCurrentClasses(@PathVariable Long teacherId) {
        User currentUser = authenticatedUserService.getCurrentUser();

        if (!courseAccessService.isTeacher(currentUser) && !courseAccessService.isAdmin(currentUser)) {
            return ApiResponses.forbidden("Ban khong co quyen xem danh sach lop hoc nay!");
        }

        try {
            // Legacy compatibility wrapper. Teacher identity now always comes from JWT.
            return ResponseEntity.ok(getCurrentTeacherClasses(currentUser));
        } catch (IllegalArgumentException exception) {
            return ApiResponses.badRequest(exception.getMessage());
        }
    }

    private List<CourseClass> getCurrentStudentClasses(User student) {
        if (student.getClassroom() == null) {
            throw new IllegalArgumentException("Hoc vien chua duoc phan vao lop hanh chinh!");
        }

        Semester currentSemester = getCurrentSemester();
        return courseClassRepository.findByClassroomIdAndSemesterId(
                student.getClassroom().getId(),
                currentSemester.getId()
        );
    }

    private List<CourseClass> getCurrentTeacherClasses(User teacher) {
        Semester currentSemester = getCurrentSemester();
        return courseClassRepository.findByTeacherIdAndSemesterId(teacher.getId(), currentSemester.getId());
    }

    private Semester getCurrentSemester() {
        List<Semester> activeSemesters = semesterRepository.findByIsActiveTrue();
        if (activeSemesters.isEmpty()) {
            throw new IllegalArgumentException("Hien tai chua co Hoc ky nao duoc mo!");
        }

        return activeSemesters.get(activeSemesters.size() - 1);
    }

    private boolean isAdminRequest() {
        return courseAccessService.isAdmin(authenticatedUserService.getCurrentUser());
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
