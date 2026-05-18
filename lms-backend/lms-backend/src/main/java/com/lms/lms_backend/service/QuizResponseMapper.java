package com.lms.lms_backend.service;

import com.lms.lms_backend.entity.Quiz;
import com.lms.lms_backend.entity.QuizAnswer;
import com.lms.lms_backend.entity.QuizAttempt;
import com.lms.lms_backend.entity.QuizOption;
import com.lms.lms_backend.entity.QuizQuestion;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class QuizResponseMapper {

    private final UserResponseMapper userResponseMapper;

    public QuizResponseMapper(UserResponseMapper userResponseMapper) {
        this.userResponseMapper = userResponseMapper;
    }

    public Map<String, Object> toQuizSummary(Quiz quiz, boolean includeManagement) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", quiz.getId());
        response.put("title", quiz.getTitle());
        response.put("description", quiz.getDescription());
        response.put("closeAt", quiz.getCloseAt());
        response.put("timeLimitMinutes", quiz.getTimeLimitMinutes());
        response.put("maxAttempts", quiz.getMaxAttempts());
        response.put("isPublished", quiz.getIsPublished());
        response.put("lessonId", quiz.getLesson() != null ? quiz.getLesson().getId() : null);
        response.put("questionCount", quiz.getQuestions() != null ? quiz.getQuestions().size() : 0);
        if (includeManagement) {
            response.put("createdAt", quiz.getCreatedAt());
            response.put("updatedAt", quiz.getUpdatedAt());
        }
        return response;
    }

    public Map<String, Object> toQuizDetail(Quiz quiz, boolean includeCorrectAnswers) {
        Map<String, Object> response = toQuizSummary(quiz, true);
        response.put("questions", getSortedQuestions(quiz, includeCorrectAnswers));
        return response;
    }

    public Map<String, Object> toAttemptResponse(QuizAttempt attempt,
                                                 boolean includeCorrectAnswers,
                                                 boolean includeStudent) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", attempt.getId());
        response.put("attemptNumber", attempt.getAttemptNumber());
        response.put("startedAt", attempt.getStartedAt());
        response.put("submittedAt", attempt.getSubmittedAt());
        response.put("status", attempt.getStatus());
        response.put("score", attempt.getScore());
        if (includeStudent) {
            response.put("student", userResponseMapper.toSafeUserResponse(attempt.getStudent()));
        }
        response.put("answers", getSortedAnswers(attempt, includeCorrectAnswers));
        return response;
    }

    private List<Map<String, Object>> getSortedQuestions(Quiz quiz, boolean includeCorrectAnswers) {
        if (quiz.getQuestions() == null || quiz.getQuestions().isEmpty()) {
            return List.of();
        }

        return quiz.getQuestions().stream()
                .sorted(Comparator.comparing(QuizQuestion::getOrderIndex))
                .map((question) -> toQuestionResponse(question, includeCorrectAnswers))
                .toList();
    }

    private Map<String, Object> toQuestionResponse(QuizQuestion question, boolean includeCorrectAnswers) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", question.getId());
        response.put("questionText", question.getQuestionText());
        response.put("questionType", question.getQuestionType());
        response.put("points", question.getPoints());
        response.put("orderIndex", question.getOrderIndex());
        response.put("options", getSortedOptions(question, includeCorrectAnswers));
        return response;
    }

    private List<Map<String, Object>> getSortedOptions(QuizQuestion question, boolean includeCorrectAnswers) {
        if (question.getOptions() == null || question.getOptions().isEmpty()) {
            return List.of();
        }

        return question.getOptions().stream()
                .sorted(Comparator.comparing(QuizOption::getOrderIndex))
                .map((option) -> toOptionResponse(option, includeCorrectAnswers))
                .toList();
    }

    private Map<String, Object> toOptionResponse(QuizOption option, boolean includeCorrectAnswers) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", option.getId());
        response.put("optionText", option.getOptionText());
        response.put("orderIndex", option.getOrderIndex());
        if (includeCorrectAnswers) {
            response.put("isCorrect", option.getIsCorrect());
        }
        return response;
    }

    private List<Map<String, Object>> getSortedAnswers(QuizAttempt attempt, boolean includeCorrectAnswers) {
        if (attempt.getAnswers() == null || attempt.getAnswers().isEmpty()) {
            return List.of();
        }

        return attempt.getAnswers().stream()
                .sorted(Comparator.comparing((QuizAnswer answer) -> answer.getQuestion().getOrderIndex()))
                .map((answer) -> toAnswerResponse(answer, includeCorrectAnswers))
                .toList();
    }

    private Map<String, Object> toAnswerResponse(QuizAnswer answer, boolean includeCorrectAnswers) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("questionId", answer.getQuestion().getId());
        response.put("questionText", answer.getQuestion().getQuestionText());
        response.put("questionType", answer.getQuestion().getQuestionType());
        response.put("selectedOptionId", answer.getSelectedOption() != null ? answer.getSelectedOption().getId() : null);
        response.put("pointsAwarded", answer.getPointsAwarded());
        response.put("options", getSortedOptions(answer.getQuestion(), includeCorrectAnswers));
        if (includeCorrectAnswers) {
            response.put("isCorrect", answer.getIsCorrect());
        }
        return response;
    }
}
