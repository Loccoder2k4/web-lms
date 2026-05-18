package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Comment;
import com.lms.lms_backend.entity.Course;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.CommentRepository;
import com.lms.lms_backend.repository.CourseRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CommentResponseMapper;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentRepository commentRepository;
    private final CourseRepository courseRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;
    private final CommentResponseMapper commentResponseMapper;

    public CommentController(CommentRepository commentRepository,
                             CourseRepository courseRepository,
                             AuthenticatedUserService authenticatedUserService,
                             CourseAccessService courseAccessService,
                             CommentResponseMapper commentResponseMapper) {
        this.commentRepository = commentRepository;
        this.courseRepository = courseRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
        this.commentResponseMapper = commentResponseMapper;
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<?> getCommentsByCourse(@PathVariable Long courseId) {
        Course course = courseRepository.findById(courseId).orElse(null);
        if (course == null) {
            return ApiResponses.badRequest("Loi du lieu");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canAccessCourse(currentUser, course)) {
            return ApiResponses.forbidden("Ban khong co quyen xem thao luan nay!");
        }

        List<Comment> comments = commentRepository.findByCourseIdAndParentIsNull(courseId).stream()
                .sorted(Comparator.comparing(Comment::getCreatedAt))
                .toList();

        return ResponseEntity.ok(comments.stream()
                .map(commentResponseMapper::toCourseCommentResponse)
                .toList());
    }

    @PostMapping("/post")
    public ResponseEntity<?> postComment(@RequestParam Long courseId,
                                         @RequestParam(required = false) Long parentId,
                                         @RequestBody(required = false) Comment commentData) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Course course = courseRepository.findById(courseId).orElse(null);

        if (course == null || commentData == null || !hasText(commentData.getContent())) {
            return ApiResponses.badRequest("Loi du lieu");
        }

        if (!courseAccessService.canAccessCourse(currentUser, course)) {
            return ApiResponses.forbidden("Ban khong co quyen thao luan o khoa hoc nay!");
        }

        Comment newComment = new Comment();
        newComment.setContent(commentData.getContent().trim());
        newComment.setUser(currentUser);
        newComment.setCourse(course);

        if (parentId != null) {
            Comment parent = commentRepository.findById(parentId).orElse(null);
            if (parent == null || parent.getCourse() == null || !parent.getCourse().getId().equals(courseId)) {
                return ApiResponses.badRequest("Loi du lieu");
            }
            newComment.setParent(parent);
        }

        Comment savedComment = commentRepository.save(newComment);
        return ResponseEntity.ok(commentResponseMapper.toCourseCommentResponse(savedComment));
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
