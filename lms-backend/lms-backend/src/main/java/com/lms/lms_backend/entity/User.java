package com.lms.lms_backend.entity;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "users") // Tên bảng sẽ được tạo trong MySQL
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // Khóa chính, tự động tăng

    private String fullName;
    @Column(unique = true)
    private String email;
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;

    @Column(unique = true)
    private String studentCode; // Mã sinh viên hoặc STT (VD: SV001)

    // --- PHẦN ROLE ĐÃ CÓ ---
    @ManyToOne(fetch = FetchType.EAGER) // Thêm fetch = FetchType.EAGER vào đây
    @JoinColumn(name = "role_id")
    private Role role;

    // --- MỐI QUAN HỆ MỚI: Học viên thuộc Lớp hành chính nào? ---
    @ManyToOne
    @JoinColumn(name = "classroom_id")
    // THÊM DÒNG NÀY: Chặn đứng việc từ User quay ngược lại đào bới Classroom
    @JsonIgnoreProperties({"students", "courses"})
    private Classroom classroom;

    // --- CÁC HÀM GETTER VÀ SETTER ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    // --- GETTER VÀ SETTER MỚI ---
    public String getStudentCode() { return studentCode; }
    public void setStudentCode(String studentCode) { this.studentCode = studentCode; }

    public Classroom getClassroom() { return classroom; }
    public void setClassroom(Classroom classroom) { this.classroom = classroom; }
}
