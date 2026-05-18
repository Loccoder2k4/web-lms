package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.CommentLesson;
import com.lms.lms_backend.entity.Lesson;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.CommentLessonRepository;
import com.lms.lms_backend.repository.LessonRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CommentResponseMapper;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/comment-lessons")
public class CommentLessonController {

    private final CommentLessonRepository commentLessonRepository;
    private final LessonRepository lessonRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;
    private final CommentResponseMapper commentResponseMapper;

    public CommentLessonController(CommentLessonRepository commentLessonRepository,
                                   LessonRepository lessonRepository,
                                   AuthenticatedUserService authenticatedUserService,
                                   CourseAccessService courseAccessService,
                                   CommentResponseMapper commentResponseMapper) {
        this.commentLessonRepository = commentLessonRepository;
        this.lessonRepository = lessonRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
        this.commentResponseMapper = commentResponseMapper;
    }

    @GetMapping("/lesson/{lessonId}")
    public ResponseEntity<?> getComments(@PathVariable Long lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (lesson == null) {
            return ApiResponses.badRequest("Loi: Khong tim thay bai hoc!");
        }

        if (!courseAccessService.canAccessLesson(currentUser, lesson)) {
            return ApiResponses.forbidden("Ban khong co quyen xem thao luan bai hoc nay!");
        }

        return ResponseEntity.ok(commentLessonRepository.findByLessonIdAndParentIsNullOrderByCreatedAtAsc(lessonId)
                .stream()
                .map(commentResponseMapper::toLessonCommentResponse)
                .toList());
    }

    @PostMapping("/lesson/{lessonId}")
    public ResponseEntity<?> addComment(@PathVariable Long lessonId,
                                        @RequestParam(required = false) Long parentId,
                                        @RequestBody(required = false) CommentLesson commentRequest) {
        return addCommentInternal(lessonId, parentId, commentRequest);
    }

    @Deprecated
    @PostMapping("/lesson/{lessonId}/user/{userId}")
    public ResponseEntity<?> addCommentDeprecated(@PathVariable Long lessonId,
                                                  @PathVariable Long userId,
                                                  @RequestParam(required = false) Long parentId,
                                                  @RequestBody(required = false) CommentLesson commentRequest) {
        // Legacy compatibility wrapper. Comment author now always comes from JWT.
        return addCommentInternal(lessonId, parentId, commentRequest);
    }

    private ResponseEntity<?> addCommentInternal(Long lessonId,
                                                 Long parentId,
                                                 CommentLesson commentRequest) {
        Lesson lesson = lessonRepository.findById(lessonId).orElse(null);
        User currentUser = authenticatedUserService.getCurrentUser();

        if (lesson == null || commentRequest == null || !hasText(commentRequest.getContent())) {
            return ApiResponses.badRequest("Loi: Du lieu khong hop le!");
        }

        if (!courseAccessService.canAccessLesson(currentUser, lesson)) {
            return ApiResponses.forbidden("Ban khong co quyen binh luan bai hoc nay!");
        }

        CommentLesson newComment = new CommentLesson();
        newComment.setContent(commentRequest.getContent().trim());
        newComment.setLesson(lesson);
        newComment.setUser(currentUser);

        if (parentId != null) {
            CommentLesson parent = commentLessonRepository.findById(parentId).orElse(null);
            if (parent == null || parent.getLesson() == null || !parent.getLesson().getId().equals(lessonId)) {
                return ApiResponses.badRequest("Loi: Du lieu khong hop le!");
            }
            newComment.setParent(parent);
        }

        CommentLesson savedComment = commentLessonRepository.save(newComment);
        return ResponseEntity.ok(commentResponseMapper.toLessonCommentResponse(savedComment));
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
