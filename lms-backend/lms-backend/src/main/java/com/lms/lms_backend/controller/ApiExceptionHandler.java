package com.lms.lms_backend.controller;

import com.lms.lms_backend.util.ApiResponses;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<?> handleResponseStatusException(ResponseStatusException exception) {
        String reason = exception.getReason();
        String message = reason == null || reason.isBlank() ? "Request failed" : reason;
        return ApiResponses.status((org.springframework.http.HttpStatus) exception.getStatusCode(), message);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<?> handleMethodArgumentTypeMismatchException(MethodArgumentTypeMismatchException exception) {
        return ApiResponses.badRequest("Du lieu dau vao khong hop le!");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleUnhandledException(Exception exception) {
        return ApiResponses.internalServerError("Loi may chu, vui long thu lai sau.");
    }
}
