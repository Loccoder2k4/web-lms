package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Course;
import com.lms.lms_backend.entity.ForumExamPost;
import com.lms.lms_backend.entity.ForumExamPostStatus;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.CourseRepository;
import com.lms.lms_backend.repository.ForumExamPostRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.service.ForumExamPostResponseMapper;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/forum-exam-posts")
public class ForumExamPostController {

    private final ForumExamPostRepository forumExamPostRepository;
    private final CourseRepository courseRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;
    private final ForumExamPostResponseMapper forumExamPostResponseMapper;

    public ForumExamPostController(ForumExamPostRepository forumExamPostRepository,
                                   CourseRepository courseRepository,
                                   AuthenticatedUserService authenticatedUserService,
                                   CourseAccessService courseAccessService,
                                   ForumExamPostResponseMapper forumExamPostResponseMapper) {
        this.forumExamPostRepository = forumExamPostRepository;
        this.courseRepository = courseRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
        this.forumExamPostResponseMapper = forumExamPostResponseMapper;
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<?> getApprovedByCourse(@PathVariable Long courseId) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Course course = courseRepository.findById(courseId).orElse(null);

        if (course == null) {
            return ApiResponses.badRequest("Loi du lieu");
        }

        if (!courseAccessService.canAccessCourse(currentUser, course)) {
            return ApiResponses.forbidden("Ban khong co quyen xem tai lieu cua mon hoc nay!");
        }

        return ResponseEntity.ok(forumExamPostRepository
                .findByCourseIdAndStatusOrderByCreatedAtDesc(courseId, ForumExamPostStatus.APPROVED)
                .stream()
                .map(forumExamPostResponseMapper::toResponse)
                .toList());
    }

    @GetMapping("/approved")
    public ResponseEntity<?> getApprovedPosts() {
        return ResponseEntity.ok(forumExamPostRepository
                .findByStatusOrderByCreatedAtDesc(ForumExamPostStatus.APPROVED)
                .stream()
                .map(forumExamPostResponseMapper::toResponse)
                .toList());
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyPosts() {
        User currentUser = authenticatedUserService.getCurrentUser();

        return ResponseEntity.ok(forumExamPostRepository
                .findBySubmittedByIdOrderByCreatedAtDesc(currentUser.getId())
                .stream()
                .map(forumExamPostResponseMapper::toResponse)
                .toList());
    }

    @GetMapping("/pending")
    public ResponseEntity<?> getPendingPosts() {
        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.isAdmin(currentUser)) {
            return ApiResponses.forbidden("Chi quan tri vien moi duoc duyet bai!");
        }

        return ResponseEntity.ok(forumExamPostRepository
                .findByStatusOrderByCreatedAtAsc(ForumExamPostStatus.PENDING)
                .stream()
                .map(forumExamPostResponseMapper::toResponse)
                .toList());
    }

    @PostMapping
    public ResponseEntity<?> createPost(@RequestParam(required = false) Long courseId,
                                        @RequestBody(required = false) ForumExamPost request) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Course course = courseId != null ? courseRepository.findById(courseId).orElse(null) : null;

        if (request == null
                || !hasText(request.getTitle())
                || !hasText(request.getFileUrl())) {
            return ApiResponses.badRequest("Vui long nhap tieu de va tai file de kiem tra.");
        }

        if (courseId != null && course == null) {
            return ApiResponses.badRequest("Loi du lieu");
        }

        if (course != null && !courseAccessService.canAccessCourse(currentUser, course)) {
            return ApiResponses.forbidden("Ban khong co quyen dang tai lieu cho mon hoc nay!");
        }

        ForumExamPost post = new ForumExamPost();
        post.setTitle(request.getTitle().trim());
        post.setDescription(hasText(request.getDescription()) ? request.getDescription().trim() : null);
        post.setFileUrl(request.getFileUrl().trim());
        post.setFileName(hasText(request.getFileName()) ? request.getFileName().trim() : null);
        post.setCourse(course);
        post.setSubmittedBy(currentUser);
        post.setStatus(ForumExamPostStatus.PENDING);

        return ResponseEntity.ok(forumExamPostResponseMapper.toResponse(forumExamPostRepository.save(post)));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approvePost(@PathVariable Long id) {
        return reviewPost(id, ForumExamPostStatus.APPROVED);
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<?> rejectPost(@PathVariable Long id) {
        return reviewPost(id, ForumExamPostStatus.REJECTED);
    }

    private ResponseEntity<?> reviewPost(Long id, ForumExamPostStatus status) {
        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.isAdmin(currentUser)) {
            return ApiResponses.forbidden("Chi quan tri vien moi duoc duyet bai!");
        }

        ForumExamPost post = forumExamPostRepository.findById(id).orElse(null);
        if (post == null) {
            return ApiResponses.badRequest("Khong tim thay bai dang.");
        }

        post.setStatus(status);
        post.setReviewedBy(currentUser);
        post.setReviewedAt(LocalDateTime.now());

        return ResponseEntity.ok(forumExamPostResponseMapper.toResponse(forumExamPostRepository.save(post)));
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
