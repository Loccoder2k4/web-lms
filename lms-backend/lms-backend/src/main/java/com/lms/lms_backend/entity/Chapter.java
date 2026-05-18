package com.lms.lms_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "chapters")
public class Chapter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    // 1. KHOÁ NGOẠI CHO BÀI GIẢNG CHUNG (Gắn với Course)
    @ManyToOne
    @JoinColumn(name = "course_id")
    @JsonIgnore
    private Course course;

    // 2. KHOÁ NGOẠI CHO BÀI GIẢNG RIÊNG (Gắn với CourseClass)
    @ManyToOne
    @JoinColumn(name = "course_class_id")
    @JsonIgnore
    private CourseClass courseClass;

    @OneToMany(mappedBy = "chapter", cascade = CascadeType.ALL)
    private List<Lesson> lessons;

    // --- GETTER VÀ SETTER ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    // Getter/Setter cho Course (Bài chung)
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }

    // Getter/Setter cho CourseClass (Bài riêng)
    public CourseClass getCourseClass() { return courseClass; }
    public void setCourseClass(CourseClass courseClass) { this.courseClass = courseClass; }

    public List<Lesson> getLessons() { return lessons; }
    public void setLessons(List<Lesson> lessons) { this.lessons = lessons; }
}