package com.lms.lms_backend.service;

import com.lms.lms_backend.entity.Comment;
import com.lms.lms_backend.entity.CommentLesson;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class CommentResponseMapper {

    private final UserResponseMapper userResponseMapper;

    public CommentResponseMapper(UserResponseMapper userResponseMapper) {
        this.userResponseMapper = userResponseMapper;
    }

    public Map<String, Object> toCourseCommentResponse(Comment comment) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", comment.getId());
        response.put("content", comment.getContent());
        response.put("createdAt", comment.getCreatedAt());
        response.put("author", toSafeAuthor(comment.getUser()));
        response.put("replies", getSortedCourseReplies(comment));
        return response;
    }

    public Map<String, Object> toLessonCommentResponse(CommentLesson comment) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", comment.getId());
        response.put("content", comment.getContent());
        response.put("createdAt", comment.getCreatedAt());
        response.put("author", toSafeAuthor(comment.getUser()));
        response.put("replies", getSortedLessonReplies(comment));
        return response;
    }

    private List<Map<String, Object>> getSortedCourseReplies(Comment comment) {
        if (comment.getReplies() == null || comment.getReplies().isEmpty()) {
            return List.of();
        }

        return comment.getReplies().stream()
                .sorted(Comparator.comparing(Comment::getCreatedAt))
                .map(this::toCourseCommentResponse)
                .toList();
    }

    private List<Map<String, Object>> getSortedLessonReplies(CommentLesson comment) {
        if (comment.getReplies() == null || comment.getReplies().isEmpty()) {
            return List.of();
        }

        return comment.getReplies().stream()
                .sorted(Comparator.comparing(CommentLesson::getCreatedAt))
                .map(this::toLessonCommentResponse)
                .toList();
    }

    private Map<String, Object> toSafeAuthor(com.lms.lms_backend.entity.User user) {
        return user == null ? null : userResponseMapper.toSafeUserResponse(user);
    }
}
