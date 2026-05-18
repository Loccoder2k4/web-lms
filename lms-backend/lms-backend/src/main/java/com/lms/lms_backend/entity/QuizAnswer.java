package com.lms.lms_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "quiz_answers")
public class QuizAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "attempt_id", nullable = false)
    @JsonIgnore
    private QuizAttempt attempt;

    @ManyToOne
    @JoinColumn(name = "question_id", nullable = false)
    private QuizQuestion question;

    @ManyToOne
    @JoinColumn(name = "selected_option_id")
    private QuizOption selectedOption;

    @Column(nullable = false)
    private Boolean isCorrect = false;

    @Column(nullable = false)
    private Double pointsAwarded = 0.0;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public QuizAttempt getAttempt() {
        return attempt;
    }

    public void setAttempt(QuizAttempt attempt) {
        this.attempt = attempt;
    }

    public QuizQuestion getQuestion() {
        return question;
    }

    public void setQuestion(QuizQuestion question) {
        this.question = question;
    }

    public QuizOption getSelectedOption() {
        return selectedOption;
    }

    public void setSelectedOption(QuizOption selectedOption) {
        this.selectedOption = selectedOption;
    }

    public Boolean getIsCorrect() {
        return isCorrect != null ? isCorrect : false;
    }

    public void setIsCorrect(Boolean correct) {
        isCorrect = correct;
    }

    public Double getPointsAwarded() {
        return pointsAwarded != null ? pointsAwarded : 0.0;
    }

    public void setPointsAwarded(Double pointsAwarded) {
        this.pointsAwarded = pointsAwarded;
    }
}
