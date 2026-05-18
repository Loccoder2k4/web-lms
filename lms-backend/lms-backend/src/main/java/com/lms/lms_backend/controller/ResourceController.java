package com.lms.lms_backend.controller;

import com.lms.lms_backend.entity.Lesson;
import com.lms.lms_backend.entity.Resource;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.LessonRepository;
import com.lms.lms_backend.repository.ResourceRepository;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ResourceRepository resourceRepository;
    private final LessonRepository lessonRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;

    public ResourceController(ResourceRepository resourceRepository,
                              LessonRepository lessonRepository,
                              AuthenticatedUserService authenticatedUserService,
                              CourseAccessService courseAccessService) {
        this.resourceRepository = resourceRepository;
        this.lessonRepository = lessonRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
    }

    @PostMapping("/lesson/{lessonId}")
    public ResponseEntity<?> addResourceToLesson(@PathVariable Long lessonId,
                                                 @RequestBody(required = false) Resource resourceRequest) {
        Lesson lesson = lessonRepository.findById(lessonId).orElse(null);
        if (lesson == null) {
            return ResponseEntity.badRequest().body("Loi: Khong tim thay bai hoc nay!");
        }

        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.canManageLesson(currentUser, lesson)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Ban khong co quyen them tai lieu vao bai hoc nay!");
        }

        if (resourceRequest == null
                || !hasText(resourceRequest.getTitle())
                || !hasText(resourceRequest.getUrl())) {
            return ResponseEntity.badRequest().body("Loi: Du lieu tai lieu khong hop le!");
        }

        Resource newResource = new Resource();
        newResource.setTitle(resourceRequest.getTitle().trim());
        newResource.setUrl(resourceRequest.getUrl().trim());
        newResource.setLesson(lesson);

        resourceRepository.save(newResource);
        return ResponseEntity.ok(newResource);
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
