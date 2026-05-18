package com.lms.lms_backend.controller;

import com.lms.lms_backend.dto.quiz.QuizAnswerRequest;
import com.lms.lms_backend.dto.quiz.QuizOptionRequest;
import com.lms.lms_backend.dto.quiz.QuizQuestionRequest;
import com.lms.lms_backend.dto.quiz.QuizRequest;
import com.lms.lms_backend.dto.quiz.QuizSubmitRequest;
import com.lms.lms_backend.entity.Lesson;
import com.lms.lms_backend.entity.Quiz;
import com.lms.lms_backend.entity.QuizAnswer;
import com.lms.lms_backend.entity.QuizAttempt;
import com.lms.lms_backend.entity.QuizAttemptStatus;
import com.lms.lms_backend.entity.QuizOption;
import com.lms.lms_backend.entity.QuizQuestion;
import com.lms.lms_backend.entity.QuizQuestionType;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.LessonRepository;
import com.lms.lms_backend.repository.QuizAnswerRepository;
import com.lms.lms_backend.repository.QuizAttemptRepository;
import com.lms.lms_backend.repository.QuizOptionRepository;
import com.lms.lms_backend.repository.QuizQuestionRepository;
import com.lms.lms_backend.repository.QuizRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.service.QuizResponseMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/quizzes")
public class QuizController {

    private final QuizRepository quizRepository;
    private final LessonRepository lessonRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final QuizOptionRepository quizOptionRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final QuizAnswerRepository quizAnswerRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;
    private final QuizResponseMapper quizResponseMapper;

    public QuizController(QuizRepository quizRepository,
                          LessonRepository lessonRepository,
                          QuizQuestionRepository quizQuestionRepository,
                          QuizOptionRepository quizOptionRepository,
                          QuizAttemptRepository quizAttemptRepository,
                          QuizAnswerRepository quizAnswerRepository,
                          AuthenticatedUserService authenticatedUserService,
                          CourseAccessService courseAccessService,
                          QuizResponseMapper quizResponseMapper) {
        this.quizRepository = quizRepository;
        this.lessonRepository = lessonRepository;
        this.quizQuestionRepository = quizQuestionRepository;
        this.quizOptionRepository = quizOptionRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.quizAnswerRepository = quizAnswerRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
        this.quizResponseMapper = quizResponseMapper;
    }

    @GetMapping("/lesson/{lessonId}")
    public ResponseEntity<?> getLessonQuizzes(@PathVariable Long lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (lesson == null) {
            return ResponseEntity.badRequest().body("Khong tim thay bai hoc!");
        }

        if (!courseAccessService.canAccessLesson(currentUser, lesson)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen xem quiz cua bai hoc nay!");
        }

        boolean canManage = courseAccessService.canManageLesson(currentUser, lesson);

        return ResponseEntity.ok(quizRepository.findByLessonIdOrderByCreatedAtDesc(lessonId).stream()
                .filter((quiz) -> canManage || Boolean.TRUE.equals(quiz.getIsPublished()))
                .map((quiz) -> quizResponseMapper.toQuizSummary(quiz, canManage))
                .toList());
    }

    @PostMapping
    public ResponseEntity<?> createQuiz(@RequestBody(required = false) QuizRequest request) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Lesson lesson = request != null && request.getLessonId() != null
                ? lessonRepository.findById(request.getLessonId()).orElse(null)
                : null;

        if (lesson == null) {
            return ResponseEntity.badRequest().body("Khong tim thay bai hoc!");
        }

        if (!courseAccessService.canManageLesson(currentUser, lesson)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen tao quiz cho bai hoc nay!");
        }

        if (!hasText(request.getTitle())) {
            return ResponseEntity.badRequest().body("Tieu de quiz khong hop le!");
        }

        Quiz quiz = new Quiz();
        quiz.setLesson(lesson);
        applyQuizRequest(quiz, request);

        Quiz savedQuiz = quizRepository.save(quiz);
        return ResponseEntity.ok(quizResponseMapper.toQuizDetail(savedQuiz, true));
    }

    @PutMapping("/{quizId}")
    public ResponseEntity<?> updateQuiz(@PathVariable Long quizId,
                                        @RequestBody(required = false) QuizRequest request) {
        Quiz quiz = quizRepository.findById(quizId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (quiz == null) {
            return ResponseEntity.badRequest().body("Khong tim thay quiz!");
        }

        if (!courseAccessService.canManageQuiz(currentUser, quiz)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen cap nhat quiz nay!");
        }

        if (request == null || !hasText(request.getTitle())) {
            return ResponseEntity.badRequest().body("Du lieu quiz khong hop le!");
        }

        applyQuizRequest(quiz, request);
        Quiz savedQuiz = quizRepository.save(quiz);
        return ResponseEntity.ok(quizResponseMapper.toQuizDetail(savedQuiz, true));
    }

    @GetMapping("/{quizId}")
    public ResponseEntity<?> getQuizDetail(@PathVariable Long quizId) {
        Quiz quiz = quizRepository.findById(quizId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (quiz == null) {
            return ResponseEntity.badRequest().body("Khong tim thay quiz!");
        }

        if (!courseAccessService.canAccessQuiz(currentUser, quiz)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen xem quiz nay!");
        }

        boolean canManage = courseAccessService.canManageQuiz(currentUser, quiz);
        if (!canManage && !Boolean.TRUE.equals(quiz.getIsPublished())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Quiz nay chua duoc mo!");
        }

        return ResponseEntity.ok(quizResponseMapper.toQuizDetail(quiz, canManage));
    }

    @PostMapping("/{quizId}/questions")
    public ResponseEntity<?> addQuestion(@PathVariable Long quizId,
                                         @RequestBody(required = false) QuizQuestionRequest request) {
        Quiz quiz = quizRepository.findById(quizId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (quiz == null) {
            return ResponseEntity.badRequest().body("Khong tim thay quiz!");
        }

        if (!courseAccessService.canManageQuiz(currentUser, quiz)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen them cau hoi vao quiz nay!");
        }

        String validationError = validateQuestionRequest(request);
        if (validationError != null) {
            return ResponseEntity.badRequest().body(validationError);
        }

        QuizQuestion question = new QuizQuestion();
        question.setQuiz(quiz);
        applyQuestionRequest(question, request);

        QuizQuestion savedQuestion = quizQuestionRepository.save(question);
        Quiz refreshedQuiz = quizRepository.findById(savedQuestion.getQuiz().getId()).orElse(savedQuestion.getQuiz());
        return ResponseEntity.ok(quizResponseMapper.toQuizDetail(refreshedQuiz, true));
    }

    @PutMapping("/questions/{questionId}")
    public ResponseEntity<?> updateQuestion(@PathVariable Long questionId,
                                            @RequestBody(required = false) QuizQuestionRequest request) {
        QuizQuestion question = quizQuestionRepository.findById(questionId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (question == null) {
            return ResponseEntity.badRequest().body("Khong tim thay cau hoi!");
        }

        if (!courseAccessService.canManageQuiz(currentUser, question.getQuiz())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen cap nhat cau hoi nay!");
        }

        String validationError = validateQuestionRequest(request);
        if (validationError != null) {
            return ResponseEntity.badRequest().body(validationError);
        }

        applyQuestionRequest(question, request);
        QuizQuestion savedQuestion = quizQuestionRepository.save(question);
        Quiz refreshedQuiz = quizRepository.findById(savedQuestion.getQuiz().getId()).orElse(savedQuestion.getQuiz());
        return ResponseEntity.ok(quizResponseMapper.toQuizDetail(refreshedQuiz, true));
    }

    @DeleteMapping("/questions/{questionId}")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long questionId) {
        QuizQuestion question = quizQuestionRepository.findById(questionId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (question == null) {
            return ResponseEntity.badRequest().body("Khong tim thay cau hoi!");
        }

        if (!courseAccessService.canManageQuiz(currentUser, question.getQuiz())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen xoa cau hoi nay!");
        }

        Quiz quiz = question.getQuiz();
        quizQuestionRepository.delete(question);
        Quiz refreshedQuiz = quizRepository.findById(quiz.getId()).orElse(quiz);
        return ResponseEntity.ok(quizResponseMapper.toQuizDetail(refreshedQuiz, true));
    }

    @GetMapping("/{quizId}/attempts")
    public ResponseEntity<?> getQuizAttempts(@PathVariable Long quizId) {
        Quiz quiz = quizRepository.findById(quizId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (quiz == null) {
            return ResponseEntity.badRequest().body("Khong tim thay quiz!");
        }

        if (!courseAccessService.canManageQuiz(currentUser, quiz)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen xem ket qua quiz nay!");
        }

        return ResponseEntity.ok(quizAttemptRepository.findByQuizIdOrderByStartedAtDesc(quizId).stream()
                .map((attempt) -> quizResponseMapper.toAttemptResponse(attempt, true, true))
                .toList());
    }

    @PostMapping("/{quizId}/start")
    public ResponseEntity<?> startAttempt(@PathVariable Long quizId) {
        Quiz quiz = quizRepository.findById(quizId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (quiz == null) {
            return ResponseEntity.badRequest().body("Khong tim thay quiz!");
        }

        if (!courseAccessService.isStudent(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Chi hoc vien moi duoc lam quiz!");
        }

        if (!courseAccessService.canAccessQuiz(currentUser, quiz)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen lam quiz nay!");
        }

        if (!Boolean.TRUE.equals(quiz.getIsPublished())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Quiz nay chua duoc mo!");
        }

        if (isQuizClosed(quiz)) {
            return ResponseEntity.badRequest().body("Quiz da dong!");
        }

        QuizAttempt existingAttempt = quizAttemptRepository
                .findFirstByQuizIdAndStudentIdAndStatusOrderByStartedAtDesc(
                        quizId,
                        currentUser.getId(),
                        QuizAttemptStatus.IN_PROGRESS
                )
                .orElse(null);

        if (existingAttempt != null) {
            return ResponseEntity.ok(buildAttemptStartResponse(existingAttempt, quiz));
        }

        long attemptsMade = quizAttemptRepository.countByQuizIdAndStudentId(quizId, currentUser.getId());
        if (attemptsMade >= quiz.getMaxAttempts()) {
            return ResponseEntity.badRequest().body("Ban da het so lan lam quiz nay!");
        }

        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz);
        attempt.setStudent(currentUser);
        attempt.setAttemptNumber((int) attemptsMade + 1);
        attempt.setStatus(QuizAttemptStatus.IN_PROGRESS);
        attempt.setStartedAt(LocalDateTime.now());

        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);
        return ResponseEntity.ok(buildAttemptStartResponse(savedAttempt, quiz));
    }

    @PostMapping("/attempts/{attemptId}/submit")
    public ResponseEntity<?> submitAttempt(@PathVariable Long attemptId,
                                           @RequestBody(required = false) QuizSubmitRequest request) {
        QuizAttempt attempt = quizAttemptRepository.findById(attemptId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (attempt == null) {
            return ResponseEntity.badRequest().body("Khong tim thay luot lam bai!");
        }

        if (!courseAccessService.isStudent(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Chi hoc vien moi duoc nop bai quiz!");
        }

        if (!attempt.getStudent().getId().equals(currentUser.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen nop bai quiz nay!");
        }

        if (attempt.getStatus() != QuizAttemptStatus.IN_PROGRESS) {
            return ResponseEntity.badRequest().body("Luot lam bai nay da duoc nop!");
        }

        Quiz quiz = attempt.getQuiz();
        if (isQuizClosed(quiz)) {
            return ResponseEntity.badRequest().body("Quiz da dong!");
        }

        if (isTimeLimitExpired(attempt, quiz)) {
            return ResponseEntity.badRequest().body("Quiz da het thoi gian lam bai!");
        }

        List<QuizAnswerRequest> answerRequests = request != null && request.getAnswers() != null
                ? request.getAnswers()
                : List.of();
        Map<Long, Long> selectedOptionIdsByQuestion = new HashMap<>();
        for (QuizAnswerRequest answerRequest : answerRequests) {
            if (answerRequest.getQuestionId() != null) {
                selectedOptionIdsByQuestion.put(answerRequest.getQuestionId(), answerRequest.getSelectedOptionId());
            }
        }

        List<QuizAnswer> answers = new ArrayList<>();
        double totalScore = 0.0;

        for (QuizQuestion question : quiz.getQuestions()) {
            Long selectedOptionId = selectedOptionIdsByQuestion.get(question.getId());
            QuizOption selectedOption = null;

            if (selectedOptionId != null) {
                selectedOption = question.getOptions().stream()
                        .filter((option) -> option.getId().equals(selectedOptionId))
                        .findFirst()
                        .orElse(null);

                if (selectedOption == null) {
                    return ResponseEntity.badRequest().body("Lua chon dap an khong hop le!");
                }
            }

            boolean isCorrect = selectedOption != null && Boolean.TRUE.equals(selectedOption.getIsCorrect());
            double pointsAwarded = isCorrect ? safePoints(question.getPoints()) : 0.0;

            QuizAnswer answer = new QuizAnswer();
            answer.setAttempt(attempt);
            answer.setQuestion(question);
            answer.setSelectedOption(selectedOption);
            answer.setIsCorrect(isCorrect);
            answer.setPointsAwarded(pointsAwarded);
            answers.add(answer);
            totalScore += pointsAwarded;
        }

        attempt.setStatus(QuizAttemptStatus.SUBMITTED);
        attempt.setSubmittedAt(LocalDateTime.now());
        attempt.setScore(totalScore);
        attempt.setAnswers(answers);

        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);
        return ResponseEntity.ok(quizResponseMapper.toAttemptResponse(savedAttempt, true, false));
    }

    @GetMapping("/{quizId}/my-latest-attempt")
    public ResponseEntity<?> getMyLatestAttempt(@PathVariable Long quizId) {
        Quiz quiz = quizRepository.findById(quizId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (quiz == null) {
            return ResponseEntity.badRequest().body("Khong tim thay quiz!");
        }

        if (!courseAccessService.isStudent(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Chi hoc vien moi xem ket qua quiz!");
        }

        if (!courseAccessService.canAccessQuiz(currentUser, quiz)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Ban khong co quyen xem ket qua quiz nay!");
        }

        QuizAttempt latestAttempt = quizAttemptRepository.findFirstByQuizIdAndStudentIdOrderByStartedAtDesc(
                quizId,
                currentUser.getId()
        ).orElse(null);

        if (latestAttempt == null) {
            return ResponseEntity.ok().body(null);
        }

        boolean includeCorrectAnswers = latestAttempt.getStatus() == QuizAttemptStatus.SUBMITTED;
        return ResponseEntity.ok(quizResponseMapper.toAttemptResponse(latestAttempt, includeCorrectAnswers, false));
    }

    private Map<String, Object> buildAttemptStartResponse(QuizAttempt attempt, Quiz quiz) {
        Map<String, Object> response = new HashMap<>();
        response.put("attempt", quizResponseMapper.toAttemptResponse(attempt, false, false));
        response.put("quiz", quizResponseMapper.toQuizDetail(quiz, false));
        return response;
    }

    private void applyQuizRequest(Quiz quiz, QuizRequest request) {
        quiz.setTitle(request.getTitle().trim());
        quiz.setDescription(request.getDescription());
        quiz.setCloseAt(request.getCloseAt());
        quiz.setTimeLimitMinutes(request.getTimeLimitMinutes());
        quiz.setMaxAttempts(request.getMaxAttempts() == null || request.getMaxAttempts() < 1 ? 1 : request.getMaxAttempts());
        quiz.setIsPublished(Boolean.TRUE.equals(request.getIsPublished()));
    }

    private void applyQuestionRequest(QuizQuestion question, QuizQuestionRequest request) {
        question.setQuestionText(request.getQuestionText().trim());
        question.setQuestionType(request.getQuestionType());
        question.setPoints(safePoints(request.getPoints()));
        question.setOrderIndex(request.getOrderIndex() == null ? 0 : request.getOrderIndex());

        List<QuizOption> options = new ArrayList<>();
        for (int index = 0; index < request.getOptions().size(); index++) {
            QuizOptionRequest optionRequest = request.getOptions().get(index);
            QuizOption option = new QuizOption();
            option.setQuestion(question);
            option.setOptionText(optionRequest.getOptionText().trim());
            option.setIsCorrect(Boolean.TRUE.equals(optionRequest.getIsCorrect()));
            option.setOrderIndex(optionRequest.getOrderIndex() == null ? index : optionRequest.getOrderIndex());
            options.add(option);
        }

        question.setOptions(options);
    }

    private String validateQuestionRequest(QuizQuestionRequest request) {
        if (request == null || !hasText(request.getQuestionText()) || request.getQuestionType() == null) {
            return "Du lieu cau hoi khong hop le!";
        }

        if (request.getOptions() == null || request.getOptions().size() < 2) {
            return "Moi cau hoi phai co it nhat 2 dap an!";
        }

        long correctCount = request.getOptions().stream()
                .filter((option) -> option != null && Boolean.TRUE.equals(option.getIsCorrect()))
                .count();

        if (correctCount != 1) {
            return "Moi cau hoi chi duoc co duy nhat 1 dap an dung!";
        }

        boolean hasInvalidOption = request.getOptions().stream()
                .anyMatch((option) -> option == null || !hasText(option.getOptionText()));
        if (hasInvalidOption) {
            return "Noi dung dap an khong hop le!";
        }

        if (request.getQuestionType() == QuizQuestionType.TRUE_FALSE && request.getOptions().size() != 2) {
            return "Cau hoi dung/sai phai co dung 2 lua chon!";
        }

        return null;
    }

    private boolean isQuizClosed(Quiz quiz) {
        return quiz.getCloseAt() != null && LocalDateTime.now().isAfter(quiz.getCloseAt());
    }

    private boolean isTimeLimitExpired(QuizAttempt attempt, Quiz quiz) {
        return quiz.getTimeLimitMinutes() != null
                && quiz.getTimeLimitMinutes() > 0
                && attempt.getStartedAt() != null
                && LocalDateTime.now().isAfter(attempt.getStartedAt().plusMinutes(quiz.getTimeLimitMinutes()));
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private double safePoints(Double points) {
        return points == null || points < 0 ? 1.0 : points;
    }
}
