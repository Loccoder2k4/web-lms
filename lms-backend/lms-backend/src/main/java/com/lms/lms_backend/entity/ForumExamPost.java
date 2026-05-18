package com.lms.lms_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "forum_exam_posts")
public class ForumExamPost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String fileUrl;

    private String fileName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ForumExamPostStatus status = ForumExamPostStatus.PENDING;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime reviewedAt;

    @ManyToOne
    @JoinColumn(name = "course_id")
    @JsonIgnoreProperties({"chapters", "comments", "grades", "courseClasses"})
    private Course course;

    @ManyToOne
    @JoinColumn(name = "submitted_by_id")
    @JsonIgnoreProperties({"password", "classroom"})
    private User submittedBy;

    @ManyToOne
    @JoinColumn(name = "reviewed_by_id")
    @JsonIgnoreProperties({"password", "classroom"})
    private User reviewedBy;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getFileUrl() { return fileUrl; }
    public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }
    public ForumExamPostStatus getStatus() { return status; }
    public void setStatus(ForumExamPostStatus status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public User getSubmittedBy() { return submittedBy; }
    public void setSubmittedBy(User submittedBy) { this.submittedBy = submittedBy; }
    public User getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(User reviewedBy) { this.reviewedBy = reviewedBy; }
}
