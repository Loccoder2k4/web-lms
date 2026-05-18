package com.lms.lms_backend.dto.quiz;

import java.util.List;

public class QuizSubmitRequest {
    private List<QuizAnswerRequest> answers;

    public List<QuizAnswerRequest> getAnswers() {
        return answers;
    }

    public void setAnswers(List<QuizAnswerRequest> answers) {
        this.answers = answers;
    }
}
