package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Chapter;
import com.lms.lms_backend.entity.Course;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.ChapterRepository;
import com.lms.lms_backend.repository.CourseRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chapters")
public class ChapterController {

    private final ChapterRepository chapterRepository;
    private final CourseRepository courseRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;

    public ChapterController(ChapterRepository chapterRepository,
                             CourseRepository courseRepository,
                             AuthenticatedUserService authenticatedUserService,
                             CourseAccessService courseAccessService) {
        this.chapterRepository = chapterRepository;
        this.courseRepository = courseRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
    }

    @PostMapping("/course/{courseId}")
    public ResponseEntity<?> addChapter(@PathVariable Long courseId,
                                        @RequestBody(required = false) Chapter chapter) {
        Course course = courseRepository.findById(courseId).orElse(null);
        if (course == null) {
            return ApiResponses.badRequest("Khong tim thay khoa hoc!");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canManageCourse(currentUser, course)) {
            return ApiResponses.forbidden("Ban khong co quyen them chuong vao khoa hoc nay!");
        }

        if (chapter == null || !hasText(chapter.getTitle())) {
            return ApiResponses.badRequest("Du lieu chuong khong hop le!");
        }

        chapter.setCourse(course);
        chapter.setTitle(chapter.getTitle().trim());
        return ResponseEntity.ok(chapterRepository.save(chapter));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteChapter(@PathVariable Long id) {
        Chapter chapter = chapterRepository.findById(id).orElse(null);
        if (chapter == null) {
            return ApiResponses.badRequest("Khong tim thay chuong!");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canManageChapter(currentUser, chapter)) {
            return ApiResponses.forbidden("Ban khong co quyen xoa chuong nay!");
        }

        chapterRepository.delete(chapter);
        return ApiResponses.okMessage("Da xoa chuong");
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateChapter(@PathVariable Long id,
                                           @RequestBody(required = false) Chapter chapterDetails) {
        Chapter chapter = chapterRepository.findById(id).orElse(null);
        if (chapter == null) {
            return ApiResponses.badRequest("Khong tim thay chuong!");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canManageChapter(currentUser, chapter)) {
            return ApiResponses.forbidden("Ban khong co quyen cap nhat chuong nay!");
        }

        if (chapterDetails == null || !hasText(chapterDetails.getTitle())) {
            return ApiResponses.badRequest("Du lieu chuong khong hop le!");
        }

        chapter.setTitle(chapterDetails.getTitle().trim());
        return ResponseEntity.ok(chapterRepository.save(chapter));
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
