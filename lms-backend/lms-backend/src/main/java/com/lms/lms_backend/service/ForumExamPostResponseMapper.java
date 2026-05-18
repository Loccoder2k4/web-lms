package com.lms.lms_backend.service;

import com.lms.lms_backend.entity.Course;
import com.lms.lms_backend.entity.ForumExamPost;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class ForumExamPostResponseMapper {

    private final UserResponseMapper userResponseMapper;

    public ForumExamPostResponseMapper(UserResponseMapper userResponseMapper) {
        this.userResponseMapper = userResponseMapper;
    }

    public Map<String, Object> toResponse(ForumExamPost post) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", post.getId());
        response.put("title", post.getTitle());
        response.put("description", post.getDescription());
        response.put("fileUrl", post.getFileUrl());
        response.put("fileName", post.getFileName());
        response.put("status", post.getStatus());
        response.put("createdAt", post.getCreatedAt());
        response.put("reviewedAt", post.getReviewedAt());
        response.put("course", toCourseSummary(post.getCourse()));
        response.put("submittedBy", post.getSubmittedBy() != null
                ? userResponseMapper.toSafeUserResponse(post.getSubmittedBy())
                : null);
        response.put("reviewedBy", post.getReviewedBy() != null
                ? userResponseMapper.toSafeUserResponse(post.getReviewedBy())
                : null);
        return response;
    }

    private Map<String, Object> toCourseSummary(Course course) {
        if (course == null) {
            return null;
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", course.getId());
        response.put("title", course.getTitle());
        return response;
    }
}
