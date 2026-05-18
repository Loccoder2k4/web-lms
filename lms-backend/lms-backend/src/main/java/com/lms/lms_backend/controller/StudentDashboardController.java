package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Course;
import com.lms.lms_backend.entity.Grade;
import com.lms.lms_backend.entity.Quiz;
import com.lms.lms_backend.entity.QuizAttempt;
import com.lms.lms_backend.entity.QuizAttemptStatus;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.CourseRepository;
import com.lms.lms_backend.repository.GradeRepository;
import com.lms.lms_backend.repository.QuizAttemptRepository;
import com.lms.lms_backend.repository.QuizRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.service.UserResponseMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student/me")
public class StudentDashboardController {

    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;
    private final UserResponseMapper userResponseMapper;
    private final CourseRepository courseRepository;
    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final GradeRepository gradeRepository;

    public StudentDashboardController(AuthenticatedUserService authenticatedUserService,
                                      CourseAccessService courseAccessService,
                                      UserResponseMapper userResponseMapper,
                                      CourseRepository courseRepository,
                                      QuizRepository quizRepository,
                                      QuizAttemptRepository quizAttemptRepository,
                                      GradeRepository gradeRepository) {
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
        this.userResponseMapper = userResponseMapper;
        this.courseRepository = courseRepository;
        this.quizRepository = quizRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.gradeRepository = gradeRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard() {
        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.isStudent(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Chi hoc vien moi duoc xem trang hoc tap ca nhan!");
        }

        List<Course> courses = getAccessibleCourses(currentUser);
        List<Long> courseIds = courses.stream().map(Course::getId).toList();
        List<Quiz> publishedQuizzes = courseIds.isEmpty()
                ? List.of()
                : quizRepository.findByIsPublishedTrueAndLesson_Chapter_Course_IdInOrderByCloseAtAsc(courseIds);
        List<QuizAttempt> submittedAttempts = quizAttemptRepository.findByStudentIdAndStatus(
                currentUser.getId(),
                QuizAttemptStatus.SUBMITTED
        );
        List<Grade> grades = gradeRepository.findByStudentId(currentUser.getId());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("user", userResponseMapper.toSafeUserResponse(currentUser));
        response.put("summary", buildSummary(courses, submittedAttempts, grades));
        response.put("courses", buildCourseCards(courses, publishedQuizzes, submittedAttempts));
        response.put("upcomingAssignments", List.of());
        response.put("upcomingQuizzes", buildUpcomingQuizzes(publishedQuizzes));
        response.put("gradeSummary", buildGradeSummary(grades));
        response.put("recentActivity", buildRecentActivity(quizAttemptRepository
                .findTop5ByStudentIdAndSubmittedAtIsNotNullOrderBySubmittedAtDesc(currentUser.getId())));

        return ResponseEntity.ok(response);
    }

    private List<Course> getAccessibleCourses(User student) {
        Map<Long, Course> coursesById = new LinkedHashMap<>();

        courseRepository.findByIsPublicTrue().stream()
                .filter((course) -> Boolean.TRUE.equals(course.isPublished()))
                .forEach((course) -> coursesById.put(course.getId(), course));

        if (student.getClassroom() != null) {
            courseRepository.findByClassrooms_IdAndIsPublicFalse(student.getClassroom().getId()).stream()
                    .filter((course) -> Boolean.TRUE.equals(course.isPublished()))
                    .forEach((course) -> coursesById.put(course.getId(), course));
        }

        return new ArrayList<>(coursesById.values());
    }

    private Map<String, Object> buildSummary(List<Course> courses,
                                             List<QuizAttempt> submittedAttempts,
                                             List<Grade> grades) {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("courseCount", courses.size());
        summary.put("completedQuizCount", submittedAttempts.size());
        summary.put("gradedItemCount", grades.size());
        summary.put("averageGrade", calculateAverageGrade(grades));
        return summary;
    }

    private List<Map<String, Object>> buildCourseCards(List<Course> courses,
                                                       List<Quiz> quizzes,
                                                       List<QuizAttempt> submittedAttempts) {
        Map<Long, Long> completedQuizCounts = new HashMap<>();
        for (QuizAttempt attempt : submittedAttempts) {
            Long courseId = getCourseId(attempt.getQuiz());
            if (courseId != null) {
                completedQuizCounts.put(courseId, completedQuizCounts.getOrDefault(courseId, 0L) + 1L);
            }
        }

        return courses.stream()
                .map((course) -> {
                    long totalPublishedQuizzes = quizzes.stream()
                            .filter((quiz) -> course.getId().equals(getCourseId(quiz)))
                            .count();
                    long completed = completedQuizCounts.getOrDefault(course.getId(), 0L);

                    Map<String, Object> card = new LinkedHashMap<>();
                    card.put("id", course.getId());
                    card.put("title", course.getTitle());
                    card.put("description", course.getDescription());
                    card.put("teacherName", course.getTeacher() != null ? course.getTeacher().getFullName() : null);
                    card.put("published", course.isPublished());
                    card.put("progressPercent", totalPublishedQuizzes == 0 ? 0 : Math.min(100, (int) ((completed * 100) / totalPublishedQuizzes)));
                    card.put("completedQuizCount", completed);
                    card.put("totalQuizCount", totalPublishedQuizzes);
                    return card;
                })
                .sorted(Comparator.comparing((Map<String, Object> course) -> (String) course.get("title"), String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    private List<Map<String, Object>> buildUpcomingQuizzes(List<Quiz> quizzes) {
        LocalDateTime now = LocalDateTime.now();

        return quizzes.stream()
                .filter((quiz) -> quiz.getCloseAt() != null && quiz.getCloseAt().isAfter(now))
                .sorted(Comparator.comparing(Quiz::getCloseAt))
                .limit(8)
                .map((quiz) -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", quiz.getId());
                    item.put("title", quiz.getTitle());
                    item.put("description", quiz.getDescription());
                    item.put("closeAt", quiz.getCloseAt());
                    item.put("lessonId", quiz.getLesson() != null ? quiz.getLesson().getId() : null);
                    item.put("lessonTitle", quiz.getLesson() != null ? quiz.getLesson().getTitle() : null);
                    item.put("courseId", getCourseId(quiz));
                    item.put("courseTitle", getCourseTitle(quiz));
                    item.put("timeLimitMinutes", quiz.getTimeLimitMinutes());
                    return item;
                })
                .toList();
    }

    private List<Map<String, Object>> buildGradeSummary(List<Grade> grades) {
        Map<Long, List<Grade>> gradesByCourse = new LinkedHashMap<>();

        for (Grade grade : grades) {
            if (grade.getCourse() != null) {
                gradesByCourse.computeIfAbsent(grade.getCourse().getId(), ignored -> new ArrayList<>()).add(grade);
            }
        }

        return gradesByCourse.values().stream()
                .map((courseGrades) -> {
                    Grade first = courseGrades.get(0);
                    double average = courseGrades.stream().mapToDouble(Grade::getScore).average().orElse(0.0);

                    Map<String, Object> summary = new LinkedHashMap<>();
                    summary.put("courseId", first.getCourse().getId());
                    summary.put("courseTitle", first.getCourse().getTitle());
                    summary.put("averageScore", Math.round(average * 100.0) / 100.0);
                    summary.put("items", courseGrades.stream()
                            .map((grade) -> {
                                Map<String, Object> item = new LinkedHashMap<>();
                                item.put("id", grade.getId());
                                item.put("gradeName", grade.getGradeName());
                                item.put("score", grade.getScore());
                                return item;
                            })
                            .toList());
                    return summary;
                })
                .sorted(Comparator.comparing((Map<String, Object> item) -> (String) item.get("courseTitle"), String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    private List<Map<String, Object>> buildRecentActivity(List<QuizAttempt> attempts) {
        return attempts.stream()
                .map((attempt) -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("type", "QUIZ_SUBMISSION");
                    item.put("quizId", attempt.getQuiz() != null ? attempt.getQuiz().getId() : null);
                    item.put("quizTitle", attempt.getQuiz() != null ? attempt.getQuiz().getTitle() : null);
                    item.put("courseId", attempt.getQuiz() != null ? getCourseId(attempt.getQuiz()) : null);
                    item.put("courseTitle", attempt.getQuiz() != null ? getCourseTitle(attempt.getQuiz()) : null);
                    item.put("score", attempt.getScore());
                    item.put("submittedAt", attempt.getSubmittedAt());
                    return item;
                })
                .toList();
    }

    private Double calculateAverageGrade(List<Grade> grades) {
        if (grades == null || grades.isEmpty()) {
            return null;
        }

        double average = grades.stream().mapToDouble(Grade::getScore).average().orElse(0.0);
        return Math.round(average * 100.0) / 100.0;
    }

    private Long getCourseId(Quiz quiz) {
        return quiz != null
                && quiz.getLesson() != null
                && quiz.getLesson().getChapter() != null
                && quiz.getLesson().getChapter().getCourse() != null
                ? quiz.getLesson().getChapter().getCourse().getId()
                : null;
    }

    private String getCourseTitle(Quiz quiz) {
        return quiz != null
                && quiz.getLesson() != null
                && quiz.getLesson().getChapter() != null
                && quiz.getLesson().getChapter().getCourse() != null
                ? quiz.getLesson().getChapter().getCourse().getTitle()
                : null;
    }
}
