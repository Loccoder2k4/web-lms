package com.lms.lms_backend.controller;

import com.lms.lms_backend.config.UploadProperties;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.service.AuthenticatedUserService;
import com.lms.lms_backend.service.CourseAccessService;
import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/files")
public class FileUploadController {

    private static final String UPLOAD_DIR = "uploads";

    private final AuthenticatedUserService authenticatedUserService;
    private final CourseAccessService courseAccessService;
    private final UploadProperties uploadProperties;

    public FileUploadController(AuthenticatedUserService authenticatedUserService,
                                CourseAccessService courseAccessService,
                                UploadProperties uploadProperties) {
        this.authenticatedUserService = authenticatedUserService;
        this.courseAccessService = courseAccessService;
        this.uploadProperties = uploadProperties;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file) {
        User currentUser = authenticatedUserService.getCurrentUser();
        if (!courseAccessService.isAdmin(currentUser) && !courseAccessService.isTeacher(currentUser)) {
            return ApiResponses.forbidden("Ban khong co quyen tai tep len!");
        }

        if (file == null || file.isEmpty()) {
            return ApiResponses.badRequest("Tep tai len khong hop le!");
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
        if (!StringUtils.hasText(originalFilename)) {
            return ApiResponses.badRequest("Ten tep khong hop le!");
        }

        try {
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String fileName = UUID.randomUUID() + "_" + originalFilename;
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            String fileUrl = buildPublicFileUrl(fileName);

            Map<String, Object> data = new LinkedHashMap<>();
            data.put("url", fileUrl);
            data.put("fileName", fileName);
            return ApiResponses.ok("Tai tep len thanh cong!", data);
        } catch (IOException exception) {
            return ApiResponses.internalServerError("Loi khi tai file len, vui long thu lai sau.");
        }
    }

    private String buildPublicFileUrl(String fileName) {
        String configuredBaseUrl = uploadProperties.getPublicBaseUrl();

        if (StringUtils.hasText(configuredBaseUrl)) {
            return configuredBaseUrl.replaceAll("/+$", "") + "/uploads/" + fileName;
        }

        return ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/uploads/")
                .path(fileName)
                .toUriString();
    }
}
