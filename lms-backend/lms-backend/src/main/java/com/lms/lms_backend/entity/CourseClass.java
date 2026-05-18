package com.lms.lms_backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "course_classes")
public class CourseClass {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "course_id", nullable = false)
    private Course course; // Học môn gì (Toán, Tin)

    @ManyToOne
    @JoinColumn(name = "classroom_id", nullable = false)
    @JsonIgnoreProperties({"students"})
    private Classroom classroom; // Lớp nào học (B2D12)

    @ManyToOne
    @JoinColumn(name = "teacher_id", nullable = false)
    @JsonIgnoreProperties({"password", "role", "classroom"})
    private User teacher; // Giáo viên nào dạy

    @ManyToOne
    @JoinColumn(name = "semester_id", nullable = false)
    private Semester semester; // Học vào kỳ nào

    // Chuyển Chapters từ Course sang đây: Bài giảng chỉ dành riêng cho lớp này
    @OneToMany(mappedBy = "courseClass", cascade = CascadeType.ALL)
    @JsonIgnoreProperties("courseClass")
    private List<Chapter> chapters;

    // --- GETTERS & SETTERS ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public Classroom getClassroom() { return classroom; }
    public void setClassroom(Classroom classroom) { this.classroom = classroom; }
    public User getTeacher() { return teacher; }
    public void setTeacher(User teacher) { this.teacher = teacher; }
    public Semester getSemester() { return semester; }
    public void setSemester(Semester semester) { this.semester = semester; }
    public List<Chapter> getChapters() { return chapters; }
    public void setChapters(List<Chapter> chapters) { this.chapters = chapters; }
}