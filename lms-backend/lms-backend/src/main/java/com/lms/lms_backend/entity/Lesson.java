package com.lms.lms_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "lessons")
public class Lesson {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToMany(mappedBy = "lesson", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private List<Resource> resources;

    @OneToMany(mappedBy = "lesson", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private List<CommentLesson> commentLessons;

    @Column(nullable = false)
    private String title;

    private String videoUrl;

    @Column(columnDefinition = "TEXT")
    private String content;

    // Khóa ngoại: Bài học này nằm trong Chương nào?
    @ManyToOne
    @JoinColumn(name = "chapter_id")
    @JsonIgnore
    private Chapter chapter;

    // --- GETTER VÀ SETTER ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public Chapter getChapter() { return chapter; }
    public void setChapter(Chapter chapter) { this.chapter = chapter; }
    // Thêm vào dưới các thuộc tính hiện tại của Lesson


    // THÊM ĐOẠN NÀY VÀO ĐỂ XUẤT HIỆN FILE
    public List<Resource> getResources() {
        return resources;
    }

    public void setResources(List<Resource> resources) {
        this.resources = resources;
    }

    // Tiện tay thêm luôn Getter/Setter cho comment (nếu sau này cần dùng)
    public List<CommentLesson> getCommentLessons() {
        return commentLessons;
    }

    public void setCommentLessons(List<CommentLesson> commentLessons) {
        this.commentLessons = commentLessons;
    }
}