package com.lms.lms_backend.dto.quiz;

import com.lms.lms_backend.entity.QuizQuestionType;

import java.util.List;

public class QuizQuestionRequest {
    private String questionText;
    private QuizQuestionType questionType;
    private Double points;
    private Integer orderIndex;
    private List<QuizOptionRequest> options;

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public QuizQuestionType getQuestionType() {
        return questionType;
    }

    public void setQuestionType(QuizQuestionType questionType) {
        this.questionType = questionType;
    }

    public Double getPoints() {
        return points;
    }

    public void setPoints(Double points) {
        this.points = points;
    }

    public Integer getOrderIndex() {
        return orderIndex;
    }

    public void setOrderIndex(Integer orderIndex) {
        this.orderIndex = orderIndex;
    }

    public List<QuizOptionRequest> getOptions() {
        return options;
    }

    public void setOptions(List<QuizOptionRequest> options) {
        this.options = options;
    }
}
