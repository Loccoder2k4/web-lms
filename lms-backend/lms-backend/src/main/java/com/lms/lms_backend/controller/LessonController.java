package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Chapter;
import com.lms.lms_backend.entity.Lesson;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.ChapterRepository;
import com.lms.lms_backend.repository.LessonRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/lessons")
public class LessonController {

    private final LessonRepository lessonRepository;
    private final ChapterRepository chapterRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;

    public LessonController(LessonRepository lessonRepository,
                            ChapterRepository chapterRepository,
                            AuthenticatedUserService authenticatedUserService,
                            CourseAccessService courseAccessService) {
        this.lessonRepository = lessonRepository;
        this.chapterRepository = chapterRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
    }

    @PostMapping("/chapter/{chapterId}")
    public ResponseEntity<?> addLesson(@PathVariable Long chapterId,
                                       @RequestBody(required = false) Lesson lesson) {
        Chapter chapter = chapterRepository.findById(chapterId).orElse(null);
        if (chapter == null) {
            return ApiResponses.badRequest("Khong tim thay chuong hoc!");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canManageChapter(currentUser, chapter)) {
            return ApiResponses.forbidden("Ban khong co quyen them bai hoc vao khoa hoc nay!");
        }

        if (lesson == null || !hasText(lesson.getTitle())) {
            return ApiResponses.badRequest("Du lieu bai hoc khong hop le!");
        }

        lesson.setChapter(chapter);
        lesson.setTitle(lesson.getTitle().trim());
        return ResponseEntity.ok(lessonRepository.save(lesson));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteLesson(@PathVariable Long id) {
        Lesson lesson = lessonRepository.findById(id).orElse(null);
        if (lesson == null) {
            return ApiResponses.badRequest("Khong tim thay bai hoc!");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canManageLesson(currentUser, lesson)) {
            return ApiResponses.forbidden("Ban khong co quyen xoa bai hoc nay!");
        }

        lessonRepository.delete(lesson);
        return ApiResponses.okMessage("Da xoa bai hoc");
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateLesson(@PathVariable Long id,
                                          @RequestBody(required = false) Lesson lessonDetails) {
        Lesson lesson = lessonRepository.findById(id).orElse(null);
        if (lesson == null) {
            return ApiResponses.badRequest("Khong tim thay bai hoc!");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canManageLesson(currentUser, lesson)) {
            return ApiResponses.forbidden("Ban khong co quyen cap nhat bai hoc nay!");
        }

        if (lessonDetails == null || !hasText(lessonDetails.getTitle())) {
            return ApiResponses.badRequest("Du lieu bai hoc khong hop le!");
        }

        lesson.setTitle(lessonDetails.getTitle().trim());
        lesson.setVideoUrl(lessonDetails.getVideoUrl());
        lesson.setContent(lessonDetails.getContent());
        return ResponseEntity.ok(lessonRepository.save(lesson));
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
