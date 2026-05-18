package com.lms.lms_backend.entity;

import jakarta.persistence.*;
import java.util.List;
import java.util.Set;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "courses")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, columnDefinition = "int default 3")
    private Integer credits = 3;

    // THÊM MỚI: Phân biệt bài giảng chung và riêng
    @Column(nullable = false, columnDefinition = "boolean default true")
    private boolean isPublic = true;

    @ManyToOne
    @JoinColumn(name = "teacher_id")
    @JsonIgnoreProperties({"password", "classroom", "role"})
    private User teacher;

    // SỬA ĐỔI: Chuyển từ @ManyToOne sang @ManyToMany để 1 môn dạy được nhiều lớp (Học ghép)
    @ManyToMany
    @JoinTable(
            name = "course_classrooms",
            joinColumns = @JoinColumn(name = "course_id"),
            inverseJoinColumns = @JoinColumn(name = "classroom_id")
    )
    @JsonIgnoreProperties({"students", "courses"})
    private Set<Classroom> classrooms;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL)
    @JsonIgnoreProperties("course")
    private List<Chapter> chapters;

    // --- CÁC HÀM GETTER / SETTER HIỆN TẠI (Giữ nguyên) ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public User getTeacher() { return teacher; }
    public void setTeacher(User teacher) { this.teacher = teacher; }
    public List<Chapter> getChapters() { return chapters; }
    public void setChapters(List<Chapter> chapters) { this.chapters = chapters; }
    public Integer getCredits() { return credits; }
    public void setCredits(Integer credits) { this.credits = credits; }

    // --- THÊM GETTER/SETTER MỚI ---
    public boolean isPublic() { return isPublic; }
    public void setPublic(boolean isPublic) { this.isPublic = isPublic; }
    public Set<Classroom> getClassrooms() { return classrooms; }
    public void setClassrooms(Set<Classroom> classrooms) { this.classrooms = classrooms; }// 1. ĐỔI TỪ boolean (chữ thường) SANG Boolean (chữ B viết hoa)
    @Column(name = "is_published")
    private Boolean isPublished = false;

    // 2. SỬA LẠI GETTER: Nếu Database trả về null thì tự động hiểu là false
    public Boolean isPublished() {
        return isPublished != null ? isPublished : false;
    }

    // 3. SỬA LẠI SETTER
    public void setPublished(Boolean published) {
        this.isPublished = published;
    }
    // THÊM 3 ĐOẠN NÀY ĐỂ KÍCH HOẠT XÓA DÂY CHUYỀN (CASCADE DELETE)
    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("course")
    private List<CourseClass> courseClasses;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("course")
    private List<Grade> grades;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties("course")
    private List<Comment> comments;

    // --- GETTER / SETTER CHO CÁC THUỘC TÍNH MỚI THÊM ---
    public List<CourseClass> getCourseClasses() {
        return courseClasses;
    }
    public void setCourseClasses(List<CourseClass> courseClasses) {
        this.courseClasses = courseClasses;
    }

    public List<Grade> getGrades() {
        return grades;
    }
    public void setGrades(List<Grade> grades) {
        this.grades = grades;
    }

    public List<Comment> getComments() {
        return comments;
    }
    public void setComments(List<Comment> comments) {
        this.comments = comments;
    }
}